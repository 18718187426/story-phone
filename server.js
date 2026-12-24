const http = require('http');
const fs = require('fs');
const path = require('path');
const { Readable } = require('stream');
const cryptoMod = require('crypto');
const webcrypto = globalThis.crypto || cryptoMod.webcrypto;

const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

process.on('uncaughtException', err => console.error('[uncaughtException]', err?.message || err));
process.on('unhandledRejection', err => console.error('[unhandledRejection]', err?.message || err));

const KV_FILE = path.join(DATA_DIR, 'kv_store.json');
let kvStore = {};
try {
  if (fs.existsSync(KV_FILE)) kvStore = JSON.parse(fs.readFileSync(KV_FILE, 'utf8') || '{}');
} catch (_) { kvStore = {}; }

let kvSaveTimer = null;
function flushKvNow() {
  try {
    const now = Date.now();
    for (const k of Object.keys(kvStore)) {
      if (kvStore[k]?.exp && kvStore[k].exp < now) delete kvStore[k];
    }
    const tmp = KV_FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(kvStore), 'utf8');
    fs.renameSync(tmp, KV_FILE);
  } catch (e) { console.error('[kv save err]', e.message); }
}
function scheduleKvSave() {
  clearTimeout(kvSaveTimer);
  kvSaveTimer = setTimeout(flushKvNow, 300);
}

const KV = {
  async get(key, type) {
    const item = kvStore[key];
    if (!item) return null;
    if (item.exp && item.exp < Date.now()) { delete kvStore[key]; scheduleKvSave(); return null; }
    if (type === 'json') {
      try { return typeof item.v === 'string' ? JSON.parse(item.v) : item.v; } catch (_) { return null; }
    }
    return item.v;
  },
  async put(key, val, opts) {
    const exp = opts?.expirationTtl ? (Date.now() + Number(opts.expirationTtl) * 1000) : 0;
    kvStore[key] = { v: val, exp };
    scheduleKvSave();
  },
  async delete(key) {
    if (key in kvStore) { delete kvStore[key]; scheduleKvSave(); }
  },
  async list({ prefix = '', limit = 1000 } = {}) {
    const now = Date.now();
    const keys = Object.keys(kvStore)
      .filter(k => k.startsWith(prefix) && (!kvStore[k]?.exp || kvStore[k].exp >= now))
      .slice(0, limit)
      .map(name => ({ name }));
    return { keys };
  }
};

const enc = new TextEncoder();
function concatBytes(...arrs) {
  const len = arrs.reduce((s, a) => s + a.length, 0);
  const out = new Uint8Array(len);
  let off = 0;
  for (const a of arrs) { out.set(a, off); off += a.length; }
  return out;
}
function bufToB64u(buf) {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  return Buffer.from(bytes).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function b64uToBuf(str) {
  const s = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
  const pad = s + '='.repeat((4 - s.length % 4) % 4);
  return new Uint8Array(Buffer.from(pad, 'base64'));
}
function cleanWxText(t) {
  return String(t || '').replace(/（[\s\S]*?）/g, '').replace(/\([\s\S]*?\)/g, '').replace(/\*[^*]*\*/g, '').replace(/[「」『』]/g, '').replace(/\s+/g, ' ').trim();
}
function extractHtmlFromLLM(raw) {
  const s = String(raw || '').trim();
  const m = s.match(/```(?:html|htm)?\s*\n([\s\S]*?)```/i);
  if (m && /<html|<!doctype|<canvas|<body|<script/i.test(m[1])) return m[1].trim();
  const idx = s.search(/<!doctype\s+html|<html[\s>]/i);
  if (idx >= 0) {
    const end = s.toLowerCase().lastIndexOf('</html>');
    return (end > idx ? s.slice(idx, end + 7) : s.slice(idx)).trim();
  }
  if (/<canvas[\s>]/i.test(s) && /<script[\s>]/i.test(s)) {
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>${s}</body></html>`;
  }
  return '';
}

async function getVapidKeys() {
  let saved = await KV.get('sys:vapid', 'json');
  if (saved && saved.pub && saved.privJwk) return saved;
  const kp = await webcrypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const pubRaw = await webcrypto.subtle.exportKey('raw', kp.publicKey);
  const privJwk = await webcrypto.subtle.exportKey('jwk', kp.privateKey);
  saved = { pub: bufToB64u(pubRaw), privJwk };
  await KV.put('sys:vapid', JSON.stringify(saved));
  return saved;
}

async function makeVapidAuth(endpoint, vapid) {
  const aud = new URL(endpoint).origin;
  const hdr = bufToB64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const pld = bufToB64u(enc.encode(JSON.stringify({
    aud,
    exp: Math.floor(Date.now() / 1000) + 43200,
    sub: 'mailto:push@story-phone.app'
  })));
  const signInput = enc.encode(`${hdr}.${pld}`);
  const privKey = await webcrypto.subtle.importKey('jwk', vapid.privJwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = await webcrypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, privKey, signInput);
  return `vapid t=${hdr}.${pld}.${bufToB64u(sig)}, k=${vapid.pub}`;
}

async function encryptPushPayload(subscription, payloadObj) {
  const uaPubRaw = b64uToBuf(subscription.keys.p256dh);
  const authSecret = b64uToBuf(subscription.keys.auth);

  const asKp = await webcrypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPubRaw = new Uint8Array(await webcrypto.subtle.exportKey('raw', asKp.publicKey));
  const uaPubKey = await webcrypto.subtle.importKey('raw', uaPubRaw, { name: 'ECDH', namedCurve: 'P-256' }, false, []);

  const ecdhSecret = new Uint8Array(await webcrypto.subtle.deriveBits({ name: 'ECDH', public: uaPubKey }, asKp.privateKey, 256));
  const keyInfo = concatBytes(enc.encode('WebPush: info\0'), uaPubRaw, asPubRaw);
  const ecdhKey = await webcrypto.subtle.importKey('raw', ecdhSecret, 'HKDF', false, ['deriveBits']);
  const ikm = new Uint8Array(await webcrypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: authSecret, info: keyInfo }, ecdhKey, 256));

  const salt = webcrypto.getRandomValues(new Uint8Array(16));
  const ikmKey = await webcrypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  const cekBits = await webcrypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info: enc.encode('Content-Encoding: aes128gcm\0') }, ikmKey, 128);
  const nonceBits = await webcrypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info: enc.encode('Content-Encoding: nonce\0') }, ikmKey, 96);

  const aesKey = await webcrypto.subtle.importKey('raw', cekBits, 'AES-GCM', false, ['encrypt']);
  const plain = concatBytes(enc.encode(JSON.stringify(payloadObj)), new Uint8Array([0x02]));
  const cipher = new Uint8Array(await webcrypto.subtle.encrypt({ name: 'AES-GCM', iv: new Uint8Array(nonceBits) }, aesKey, plain));

  const rs = Math.max(4096, plain.length + 128);
  const rsBytes = new Uint8Array(4);
  new DataView(rsBytes.buffer).setUint32(0, rs, false);

  return concatBytes(salt, rsBytes, new Uint8Array([asPubRaw.length]), asPubRaw, cipher);
}

async function sendWebPush(subscription, payloadObj) {
  if (!subscription || !subscription.endpoint || !subscription.keys?.p256dh || !subscription.keys?.auth) {
    throw new Error('推送订阅信息不完整');
  }
  const vapid = await getVapidKeys();
  const authHeader = await makeVapidAuth(subscription.endpoint, vapid);
  const body = await encryptPushPayload(subscription, payloadObj);
  const res = await fetch(subscription.endpoint, {
    method: 'POST',
    headers: {
      'Authorization': authHeader,
      'Content-Encoding': 'aes128gcm',
      'Content-Type': 'application/octet-stream',
      'TTL': '86400',
      'Urgency': 'high'
    },
    body
  });
  if (res.status === 404 || res.status === 410) return { expired: true, status: res.status };
  if (!res.ok) {
    const t = await res.text().catch(() => '');
    throw new Error(`Push HTTP ${res.status}: ${t.slice(0, 120)}`);
  }
  return { ok: true, status: res.status };
}

function buildApiUrl(base, p) {
  let b = String(base || '').trim().replace(/\/+$/, '');
  let pp = String(p || '/v1/chat/completions').trim();
  if (!pp.startsWith('/')) pp = '/' + pp;
  if (b.endsWith('/v1') && pp.startsWith('/v1/')) pp = pp.slice(3);
  return b + pp;
}

async function callSimpleLLM(apiCfg, messages, temp = 0.9) {
  if (!apiCfg?.key || !apiCfg?.base) throw new Error('未配置模型 API');
  const url = buildApiUrl(apiCfg.base, apiCfg.path);
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiCfg.key.trim()}` },
    body: JSON.stringify({ model: apiCfg.model || 'deepseek-chat', messages, temperature: temp })
  });
  if (!res.ok) {
    const t = await res.text().catch(() => '');
    throw new Error(`模型接口 HTTP ${res.status}: ${t.slice(0, 120)}`);
  }
  const data = await res.json();
  const reply = String(data?.choices?.[0]?.message?.content || '').trim();
  if (!reply) throw new Error('模型返回为空');
  return reply;
}

async function runCalHtmlSpec(spec) {
  if (!spec || !spec.url || !spec.headers || !spec.bodyObj) throw new Error('缺少日历模型请求参数');
  let bodyObj = { ...spec.bodyObj, stream: false };
  let r = await fetch(spec.url, {
    method: 'POST',
    headers: spec.headers,
    body: JSON.stringify(bodyObj)
  });
  if (r.status === 400 && !spec.isClaude && 'temperature' in bodyObj) {
    const fallbackBody = { ...bodyObj };
    delete fallbackBody.temperature;
    r = await fetch(spec.url, {
      method: 'POST',
      headers: spec.headers,
      body: JSON.stringify(fallbackBody)
    });
  }
  if (!r.ok) {
    const tx = await r.text().catch(() => '');
    throw new Error(`HTTP ${r.status}: ${tx.slice(0, 140)}`);
  }
  const d = await r.json();
  const out = spec.isClaude
    ? (d?.content?.map(x => x.text || '').join('') || '')
    : (d?.choices?.[0]?.message?.content || '');
  const html = extractHtmlFromLLM(out);
  if (!html) throw new Error('模型未返回有效 HTML 代码');
  return html;
}

async function generateAndPushForUser(uid, cfg) {
  if (!cfg.subscription || !cfg.api?.key || !cfg.api?.base || !Array.isArray(cfg.contacts) || !cfg.contacts.length) {
    return { skipped: '配置不完整或未开启任何主动发消息的角色' };
  }
  const ct = cfg.contacts[Math.floor(Math.random() * cfg.contacts.length)];
  const ownerName = cfg.ownerName || '你';
  const sysParts = [
    '【最高优先级·微信格式铁律】：你现在是在手机微信上给对方发文字消息！严禁出现任何旁白、环境描写、动作/心理描写、括号（）以及引号「」『』！直接输出1~2句自然日常中文微信口语，字数15~55字。'
  ];
  if (cfg.storySummary) sysParts.push(`【主剧情背景】：\n${cfg.storySummary}`);
  if (ct.prompt) sysParts.push(`【你的角色设定】：\n${ct.prompt}`);

  const msgs = [{ role: 'system', content: sysParts.join('\n\n') }];
  (ct.recentMsgs || []).slice(-6).forEach(m => {
    if (m && m.content) msgs.push({ role: m.role === 'user' ? 'user' : 'assistant', content: String(m.content) });
  });
  msgs.push({ role: 'user', content: `（此刻你突然想起${ownerName}，请主动发一条微信问候或搭话，严禁旁白和括号）` });

  const raw = await callSimpleLLM(cfg.api, msgs, 0.95);
  const reply = cleanWxText(raw) || raw.trim();
  const msgObj = {
    id: 'pm_' + Date.now() + '_' + Math.floor(Math.random() * 999),
    cid: ct.id,
    fromName: ct.name,
    text: reply,
    ts: Date.now()
  };

  const qKey = 'q:' + uid;
  const queue = (await KV.get(qKey, 'json')) || [];
  queue.push(msgObj);
  await KV.put(qKey, JSON.stringify(queue.slice(-50)));

  const pushRes = await sendWebPush(cfg.subscription, { title: ct.name, body: reply, cid: ct.id });
  cfg.lastPushTs = Date.now();
  if (pushRes.expired) cfg.enabled = false;
  await KV.put('u:' + uid, JSON.stringify(cfg));
  return { ok: true, msg: msgObj, expired: !!pushRes.expired };
}

/* === 后台巡检：日历 3D HTML 惊喜自动生成 + 到点准时锁屏推送 === */
const calBusyUids = new Set();
async function processUserCalJobs(uid, cfgArg) {
  if (calBusyUids.has(uid)) return;
  calBusyUids.add(uid);
  try {
    const jKey = 'caljobs:' + uid;
    const jobs = (await KV.get(jKey, 'json')) || [];
    if (!jobs.length) return;
    const cfg = cfgArg || (await KV.get('u:' + uid, 'json'));
    let changed = false;

    for (const job of jobs) {
      if (job.notified) continue;
      const unlockAt = Number(job.unlockAt) || Date.now();
      const genAt = Number(job.genAt) || (unlockAt - 2 * 3600 * 1000);

      if (job.running && Date.now() - (Number(job.runningSince) || 0) > 180000) {
        job.running = false;
        changed = true;
      }

      if (!job.html && !job.running && (job.retryCount || 0) < 3 && Date.now() >= genAt) {
        job.running = true;
        job.runningSince = Date.now();
        job.error = '';
        await KV.put(jKey, JSON.stringify(jobs));
        console.log(`[cal] start generating ${job.id} (${job.evTitle} / ${job.charName})`);
        try {
          const html = await runCalHtmlSpec(job.spec);
          job.html = html;
          job.generatedAt = Date.now();
          job.error = '';
          console.log(`[cal] generated ok ${job.id}, len=${html.length}`);
        } catch (e) {
          job.error = e.message || '生成失败';
          job.retryCount = (job.retryCount || 0) + 1;
          console.error(`[cal] gen fail ${job.id} (#${job.retryCount}):`, job.error);
        } finally {
          job.running = false;
          changed = true;
          await KV.put(jKey, JSON.stringify(jobs));
        }
      }

      const nowAfter = Date.now();
      if (job.html && !job.notified && nowAfter >= unlockAt) {
        job.notified = true;
        job.deliveredAt = nowAfter;
        changed = true;
        const gKey = 'calgifts:' + uid;
        const ready = (await KV.get(gKey, 'json')) || [];
        ready.unshift({
          id: 'cgf_' + Date.now() + '_' + Math.floor(Math.random() * 999),
          evId: job.evId,
          evTitle: job.evTitle,
          year: job.year,
          charName: job.charName,
          unlockAt,
          html: job.html,
          autoInstall: job.autoInstall !== false,
          ts: nowAfter
        });
        await KV.put(gKey, JSON.stringify(ready.slice(0, 20)));
        if (cfg?.subscription && cfg?.enabled !== false) {
          await sendWebPush(cfg.subscription, {
            title: `${job.evTitle} · 特别惊喜已送达`,
            body: `${job.charName}已为你备好「${job.evTitle}」专属 3D 惊喜，点击查收！`,
            cid: ''
          }).catch(e => console.error('[cal push err]', e.message));
        }
        console.log(`[cal] delivered & pushed ${job.id}`);
      } else if (!job.html && (job.retryCount || 0) >= 3 && !job.notified && nowAfter >= unlockAt) {
        job.notified = true;
        changed = true;
        if (cfg?.subscription && cfg?.enabled !== false) {
          await sendWebPush(cfg.subscription, {
            title: `${job.evTitle} · 惊喜生成失败`,
            body: `后台多次尝试失败：${String(job.error || '请检查日历API配置').slice(0, 60)}`,
            cid: ''
          }).catch(() => {});
        }
      }
    }

    if (changed) {
      const kept = jobs.filter(j => !j.notified || (Date.now() - (j.deliveredAt || j.generatedAt || Date.now()) < 7 * 86400 * 1000));
      await KV.put(jKey, JSON.stringify(kept.slice(-30)));
    }
  } finally {
    calBusyUids.delete(uid);
  }
}

async function processUserEvents(uid, cfg) {
  const evKey = 'ev:' + uid;
  const events = (await KV.get(evKey, 'json')) || [];
  if (!events.length) return;
  const now = Date.now();
  let changed = false, ran = 0;

  for (const ev of events) {
    if (ev.done || Number(ev.runAt) > now || ran >= 2) continue;
    ran++;
    ev.done = true;
    changed = true;
    try {
      let text = String(ev.body || '你设定的特别日程时间到啦！');
      if (ev.mode === 'ai_surprise' && cfg?.api?.key) {
        const sys = '你是特别纪念日惊喜策划助手。请严格按照用户设定的角色人设与要求，写一段温暖走心、贴合角色性格的惊喜文案（80~260字），直接输出正文，不要多余解释。';
        const usr = `${cfg.storySummary ? '【背景】：\n' + cfg.storySummary + '\n\n' : ''}【日程标题】：${ev.title || '特别的日子'}\n【惊喜要求】：${ev.prompt || ev.body || '给对方准备一份惊喜祝福'}`;
        text = await callSimpleLLM(cfg.api, [{ role: 'system', content: sys }, { role: 'user', content: usr }], 0.95);
      }
      const resKey = 'evres:' + uid;
      const results = (await KV.get(resKey, 'json')) || [];
      results.unshift({ id: ev.id, appId: ev.appId || '', title: ev.title || '特别惊喜', text, imgUrl: '', ts: Date.now() });
      await KV.put(resKey, JSON.stringify(results.slice(0, 30)));
      if (cfg?.subscription && cfg?.enabled !== false) {
        await sendWebPush(cfg.subscription, { title: ev.title || '特别惊喜提醒', body: text.slice(0, 90), cid: '' });
      }
    } catch (_) {}
  }

  if (changed) await KV.put(evKey, JSON.stringify(events.slice(-40)));
}

function isInDnd(cfg) {
  const start = Number(cfg.dndStart ?? 23);
  const end = Number(cfg.dndEnd ?? 8);
  if (start === end) return false;
  const tz = Number(cfg.tzOffset ?? -480);
  const localHour = new Date(Date.now() - tz * 60000).getUTCHours();
  return start < end ? (localHour >= start && localHour < end) : (localHour >= start || localHour < end);
}

/* === 每 30 秒巡检日历惊喜与定时事件（精准到分钟，不漏任何用户） === */
setInterval(async () => {
  try {
    const calList = await KV.list({ prefix: 'caljobs:', limit: 300 });
    for (const k of calList.keys) {
      const uid = k.name.slice(8);
      processUserCalJobs(uid, null).catch(() => {});
    }
    const evList = await KV.list({ prefix: 'ev:', limit: 300 });
    for (const k of evList.keys) {
      const uid = k.name.slice(3);
      const cfg = await KV.get('u:' + uid, 'json');
      if (cfg) processUserEvents(uid, cfg).catch(() => {});
    }
  } catch (_) {}
}, 30 * 1000);

/* === 每 2 分钟巡检微信主动发消息 === */
setInterval(async () => {
  try {
    const listed = await KV.list({ prefix: 'u:', limit: 200 });
    for (const k of listed.keys) {
      try {
        const cfg = await KV.get(k.name, 'json');
        if (!cfg || !cfg.enabled || !cfg.subscription || !cfg.api?.key || !cfg.contacts?.length) continue;
        if (isInDnd(cfg)) continue;
        const intervalMs = Math.max(10, Number(cfg.intervalMin) || 45) * 60000;
        if (Date.now() - (cfg.lastPushTs || 0) < intervalMs) continue;
        await generateAndPushForUser(k.name.slice(2), cfg);
      } catch (_) {}
    }
  } catch (_) {}
}, 2 * 60 * 1000);

function safeRoom(raw) {
  const s = String(raw || 'default').replace(/[^a-zA-Z0-9_\-\u4e00-\u9fa5]/g, '');
  return s.slice(0, 40) || 'default';
}
function readBody(req, maxBytes = 50 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', chunk => {
      size += chunk.length;
      if (size > maxBytes) { reject(new Error('Payload too large')); req.destroy(); return; }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}
function sendJson(res, obj, status = 200) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(obj));
}

const CLOUD_INJECT = `
<link rel="manifest" href="/manifest.json">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="联动手机">
<script>
(function(){
  if (window.PolarisRoom) return;
  var room = new URLSearchParams(location.search).get('room') || localStorage.getItem('cloud_room_id') || '';
  if (!room) return;
  localStorage.setItem('cloud_room_id', room);
  var latest = null;
  window.PolarisRoom = {
    async whenReady() {
      try {
        var r = await fetch('/api/state?room=' + encodeURIComponent(room));
        if (r.ok) {
          var d = await r.json();
          if (d && typeof d === 'object') return { storyPhoneState: d };
        }
      } catch (e) {}
      return {};
    },
    patchState(obj) { if (obj && obj.storyPhoneState) latest = obj.storyPhoneState; },
    save() {
      if (!latest) return;
      fetch('/api/state?room=' + encodeURIComponent(room), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(latest),
        keepalive: true
      }).catch(function(){});
    }
  };
})();
</script>
`;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml'
};

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-api-key, anthropic-version');
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const p = urlObj.pathname;

  if (p === '/api/state' && req.method === 'GET') {
    const room = safeRoom(urlObj.searchParams.get('room'));
    const file = path.join(DATA_DIR, `state_${room}.json`);
    if (!fs.existsSync(file)) { res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' }); res.end('null'); return; }
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    fs.createReadStream(file).pipe(res);
    return;
  }
  if (p === '/api/state' && req.method === 'POST') {
    try {
      const room = safeRoom(urlObj.searchParams.get('room'));
      const body = await readBody(req);
      JSON.parse(body);
      const file = path.join(DATA_DIR, `state_${room}.json`);
      const tmp = file + '.tmp';
      fs.writeFileSync(tmp, body, 'utf8');
      fs.renameSync(tmp, file);
      return sendJson(res, { ok: true, room });
    } catch (e) { return sendJson(res, { ok: false, error: e.message }, 400); }
  }

  if (p === '/api/proxy' && req.method === 'POST') {
    try {
      const { url, method = 'POST', headers = {}, body } = JSON.parse(await readBody(req));
      if (!url || !/^https?:\/\//i.test(url)) throw new Error('Invalid target URL');
      const cleanHdrs = { ...headers };
      delete cleanHdrs.host;
      delete cleanHdrs['content-length'];
      const ac = new AbortController();
      req.on('close', () => { if (!res.writableEnded) ac.abort(); });
      const upstream = await fetch(url, {
        method,
        headers: cleanHdrs,
        signal: ac.signal,
        body: body === undefined ? undefined : (typeof body === 'string' ? body : JSON.stringify(body))
      });
      const ct = upstream.headers.get('content-type') || 'application/json; charset=utf-8';
      res.writeHead(upstream.status, {
        'Content-Type': ct,
        'Cache-Control': 'no-cache, no-transform',
        'X-Accel-Buffering': 'no'
      });
      if (upstream.body) {
        const nodeStream = Readable.fromWeb(upstream.body);
        nodeStream.on('error', () => { if (!res.writableEnded) res.end(); });
        nodeStream.pipe(res);
      } else res.end();
    } catch (e) {
      if (!res.headersSent) sendJson(res, { error: e.message }, 500);
      else if (!res.writableEnded) res.end();
    }
    return;
  }

  if (p === '/api/push/vapid' && req.method === 'GET') {
    try {
      const vapid = await getVapidKeys();
      return sendJson(res, { ok: true, publicKey: vapid.pub });
    } catch (e) { return sendJson(res, { ok: false, error: e.message }, 500); }
  }

  if (p.startsWith('/api/push/') && req.method === 'POST') {
    try {
      const body = JSON.parse(await readBody(req));
      const uid = String(body.uid || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
      const token = String(body.token || '').slice(0, 80);
      if (!uid || !token) return sendJson(res, { ok: false, error: '缺少设备标识' }, 400);

      const uKey = 'u:' + uid;
      const exist = await KV.get(uKey, 'json');
      if (exist && exist.token && exist.token !== token) {
        return sendJson(res, { ok: false, error: '设备令牌校验失败' }, 403);
      }

      if (p === '/api/push/sync') {
        const next = {
          token,
          enabled: body.enabled !== false,
          subscription: body.subscription || exist?.subscription || null,
          intervalMin: Math.max(10, Number(body.intervalMin) || 45),
          dndStart: Number(body.dndStart ?? 23),
          dndEnd: Number(body.dndEnd ?? 8),
          tzOffset: Number(body.tzOffset ?? -480),
          ownerName: String(body.ownerName || '我').slice(0, 24),
          api: body.api || exist?.api || null,
          imgApi: body.imgApi || exist?.imgApi || null,
          storySummary: String(body.storySummary || '').slice(0, 900),
          contacts: Array.isArray(body.contacts) ? body.contacts.slice(0, 12) : [],
          lastPushTs: exist?.lastPushTs || 0,
          updatedAt: Date.now()
        };
        await KV.put(uKey, JSON.stringify(next));
        return sendJson(res, { ok: true });
      }

      if (p === '/api/push/disable') {
        if (exist) { exist.enabled = false; await KV.put(uKey, JSON.stringify(exist)); }
        return sendJson(res, { ok: true });
      }

      if (p === '/api/push/pull') {
        const qKey = 'q:' + uid;
        const msgs = await KV.get(qKey, 'json');
        if (Array.isArray(msgs) && msgs.length) {
          await KV.delete(qKey);
          return sendJson(res, { ok: true, messages: msgs });
        }
        return sendJson(res, { ok: true, messages: [] });
      }

      if (p === '/api/push/test') {
        const sub = body.subscription || exist?.subscription;
        const r = await sendWebPush(sub, {
          title: '联动手机 · 服务器推送测试成功',
          body: '太好了！锁屏或刷别的软件时，剧情、微信和日历惊喜都会稳稳在后台跑完并通知你。',
          cid: ''
        });
        return sendJson(res, { ok: !r.expired, expired: !!r.expired });
      }

      if (p === '/api/push/trigger') {
        if (!exist) return sendJson(res, { ok: false, error: '请先开启并同步云端推送' }, 400);
        return sendJson(res, await generateAndPushForUser(uid, exist));
      }

      if (p === '/api/push/notify') {
        const sub = body.subscription || exist?.subscription;
        if (!sub) return sendJson(res, { ok: false, error: '尚未开启云端推送' }, 400);
        const r = await sendWebPush(sub, {
          title: String(body.title || '联动手机提醒').slice(0, 50),
          body: String(body.body || '').slice(0, 160),
          cid: String(body.cid || '')
        });
        return sendJson(res, { ok: !r.expired, expired: !!r.expired });
      }

      /* 日历 3D 惊喜：登记定时后台生成任务（锁屏/关机照常跑） */
      if (p === '/api/push/cal_schedule') {
        const jKey = 'caljobs:' + uid;
        const jobs = (await KV.get(jKey, 'json')) || [];
        const id = String(body.id || ('cj_' + Date.now()));
        const forceReset = !!body.forceReset;
        const item = {
          id,
          evId: String(body.evId || ''),
          evTitle: String(body.evTitle || '特别惊喜'),
          year: Number(body.year) || new Date().getFullYear(),
          charName: String(body.charName || '角色'),
          unlockAt: Number(body.unlockAt) || Date.now(),
          genAt: Number(body.genAt) || (Number(body.unlockAt) - 2 * 3600 * 1000),
          autoInstall: body.autoInstall !== false,
          spec: body.spec || null,
          html: '',
          running: false,
          runningSince: 0,
          notified: false,
          error: '',
          retryCount: 0
        };
        const idx = jobs.findIndex(x => x.id === id);
        if (idx >= 0) {
          if (!forceReset && jobs[idx].html && jobs[idx].unlockAt === item.unlockAt) {
            item.html = jobs[idx].html;
            item.generatedAt = jobs[idx].generatedAt;
            item.notified = jobs[idx].notified;
          }
          jobs[idx] = item;
        } else jobs.push(item);
        await KV.put(jKey, JSON.stringify(jobs.slice(-30)));
        processUserCalJobs(uid, exist).catch(() => {});
        return sendJson(res, { ok: true, id });
      }

      /* 日历 3D 惊喜：查询服务器真实任务状态（供日历界面实时展示） */
      if (p === '/api/push/cal_status') {
        const jobs = (await KV.get('caljobs:' + uid, 'json')) || [];
        const list = jobs.map(j => ({
          id: j.id,
          evId: j.evId,
          year: j.year,
          charName: j.charName,
          unlockAt: j.unlockAt,
          genAt: j.genAt,
          hasHtml: !!j.html,
          running: !!j.running,
          notified: !!j.notified,
          error: j.error || '',
          retryCount: j.retryCount || 0
        }));
        return sendJson(res, { ok: true, hasPushSub: !!(exist?.subscription && exist?.enabled !== false), jobs: list });
      }

      /* 日历 3D 惊喜：立刻在后台生成（提交后可马上锁屏） */
      if (p === '/api/push/cal_run_now') {
        const jobId = String(body.jobId || ('calnow_' + Date.now())).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
        const jKey = `sj:${uid}:${jobId}`;
        await KV.put(jKey, JSON.stringify({ status: 'running', ts: Date.now() }), { expirationTtl: 3600 });
        (async () => {
          try {
            const html = await runCalHtmlSpec(body.spec);
            const gKey = 'calgifts:' + uid;
            const ready = (await KV.get(gKey, 'json')) || [];
            const gift = {
              id: 'cgf_' + Date.now() + '_' + Math.floor(Math.random() * 999),
              evId: String(body.evId || ''),
              evTitle: String(body.evTitle || '特别惊喜'),
              year: Number(body.year) || new Date().getFullYear(),
              charName: String(body.charName || '角色'),
              unlockAt: Number(body.unlockAt) || Date.now(),
              html,
              autoInstall: body.autoInstall !== false,
              ts: Date.now()
            };
            ready.unshift(gift);
            await KV.put(gKey, JSON.stringify(ready.slice(0, 20)));
            await KV.put(jKey, JSON.stringify({ status: 'done', gift, ts: Date.now() }), { expirationTtl: 3600 });
            if (exist?.subscription && exist?.enabled !== false) {
              await sendWebPush(exist.subscription, {
                title: `${gift.evTitle} · 惊喜已做好`,
                body: `${gift.charName}的「${gift.evTitle}」3D 动画惊喜已放到小手机桌面，点击查收！`,
                cid: ''
              }).catch(() => {});
            }
          } catch (err) {
            await KV.put(jKey, JSON.stringify({ status: 'error', error: err.message || '生成失败', ts: Date.now() }), { expirationTtl: 3600 });
          }
        })();
        return sendJson(res, { ok: true, jobId });
      }

      if (p === '/api/push/cal_pull') {
        const gKey = 'calgifts:' + uid;
        const gifts = (await KV.get(gKey, 'json')) || [];
        if (gifts.length) await KV.delete(gKey);
        return sendJson(res, { ok: true, gifts });
      }

      if (p === '/api/push/event/add') {
        const evKey = 'ev:' + uid;
        const list = (await KV.get(evKey, 'json')) || [];
        const ev = {
          id: String(body.id || ('ev_' + Date.now() + '_' + Math.floor(Math.random() * 999))),
          appId: String(body.appId || ''),
          title: String(body.title || '定时提醒').slice(0, 60),
          runAt: Number(body.runAt) || (Date.now() + 600000),
          mode: body.mode === 'ai_surprise' ? 'ai_surprise' : 'text',
          body: String(body.body || '').slice(0, 300),
          prompt: String(body.prompt || '').slice(0, 800),
          withImage: !!body.withImage,
          done: false,
          createdAt: Date.now()
        };
        const idx = list.findIndex(x => x.id === ev.id);
        if (idx >= 0) list[idx] = ev; else list.push(ev);
        await KV.put(evKey, JSON.stringify(list.slice(-40)));
        return sendJson(res, { ok: true, event: ev });
      }

      if (p === '/api/push/event/list') {
        const events = (await KV.get('ev:' + uid, 'json')) || [];
        const results = (await KV.get('evres:' + uid, 'json')) || [];
        const appId = String(body.appId || '');
        return sendJson(res, {
          ok: true,
          events: appId ? events.filter(x => !x.appId || x.appId === appId) : events,
          results: appId ? results.filter(x => !x.appId || x.appId === appId) : results
        });
      }

      if (p === '/api/push/event/del') {
        const evKey = 'ev:' + uid;
        const list = (await KV.get(evKey, 'json')) || [];
        await KV.put(evKey, JSON.stringify(list.filter(x => x.id !== body.id)));
        const jKey = 'caljobs:' + uid;
        const jobs = (await KV.get(jKey, 'json')) || [];
        await KV.put(jKey, JSON.stringify(jobs.filter(x => x.evId !== body.id && x.id !== body.id)));
        return sendJson(res, { ok: true });
      }

      if (p === '/api/push/wechat_reply') {
        const jobId = String(body.jobId || ('wx_' + Date.now())).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
        const jKey = `sj:${uid}:${jobId}`;
        await KV.put(jKey, JSON.stringify({ status: 'running', ts: Date.now() }), { expirationTtl: 1800 });

        (async () => {
          try {
            const apiCfg = body.api || exist?.api;
            const raw = await callSimpleLLM(apiCfg, body.messages || [], 0.9);
            const isVoice = !!body.isVoice;
            const parts = raw.split('|||').map(s => isVoice ? s.trim() : cleanWxText(s)).filter(Boolean).slice(0, 3);
            const list = parts.length ? parts : [isVoice ? raw.trim() : (cleanWxText(raw) || raw.trim())];
            const now = Date.now();
            const msgObjs = list.map((tx, idx) => ({
              id: `${jobId}_${idx}`,
              cid: String(body.cid || ''),
              fromName: String(body.fromName || '好友'),
              text: tx,
              isVoiceReply: isVoice,
              voiceLang: String(body.voiceLang || 'zh'),
              ts: now + idx
            }));
            const qKey = 'q:' + uid;
            const queue = (await KV.get(qKey, 'json')) || [];
            queue.push(...msgObjs);
            await KV.put(qKey, JSON.stringify(queue.slice(-50)));
            await KV.put(jKey, JSON.stringify({ status: 'done', messages: msgObjs, ts: Date.now() }), { expirationTtl: 1800 });
            if (exist?.subscription && exist?.enabled !== false) {
              await sendWebPush(exist.subscription, {
                title: String(body.fromName || '微信新消息'),
                body: list.join(' '),
                cid: String(body.cid || '')
              }).catch(() => {});
            }
          } catch (err) {
            await KV.put(jKey, JSON.stringify({ status: 'error', error: err.message || '云端回复失败', ts: Date.now() }), { expirationTtl: 1800 });
          }
        })();

        return sendJson(res, { ok: true, jobId });
      }

      if (p === '/api/push/story_run') {
        const jobId = String(body.jobId || ('sj_' + Date.now())).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
        const jKey = `sj:${uid}:${jobId}`;
        await KV.put(jKey, JSON.stringify({ status: 'running', ts: Date.now() }), { expirationTtl: 3600 });

        (async () => {
          try {
            const r = await fetch(String(body.url || ''), {
              method: 'POST',
              headers: body.headers || {},
              body: JSON.stringify(body.bodyObj || {})
            });
            if (!r.ok) {
              const tx = await r.text().catch(() => '');
              throw new Error(`HTTP ${r.status}: ${tx.slice(0, 180)}`);
            }
            const d = await r.json();
            const text = body.isClaude
              ? (d?.content?.map(x => x.text || '').join('') || '')
              : (d?.choices?.[0]?.message?.content || '');
            if (!text) throw new Error('模型返回为空');
            await KV.put(jKey, JSON.stringify({ status: 'done', text, ts: Date.now() }), { expirationTtl: 3600 });

            if (exist?.subscription && exist?.enabled !== false) {
              const pm = text.match(/<phone_msg\s+from=["']([^"']+)["']>([\s\S]*?)<\/phone_msg>/i);
              if (pm) {
                await sendWebPush(exist.subscription, {
                  title: pm[1].trim(),
                  body: cleanWxText(pm[2]) || pm[2].trim(),
                  cid: ''
                }).catch(() => {});
              } else {
                await sendWebPush(exist.subscription, {
                  title: '剧情回复已生成',
                  body: `【${String(body.sessionTitle || '剧情窗口').slice(0, 20)}】已写好，点击回来看。`,
                  cid: ''
                }).catch(() => {});
              }
            }
          } catch (err) {
            await KV.put(jKey, JSON.stringify({ status: 'error', error: err.message || '云端生成失败', ts: Date.now() }), { expirationTtl: 3600 });
          }
        })();

        return sendJson(res, { ok: true, jobId });
      }

      if (p === '/api/push/story_poll') {
        const jobId = String(body.jobId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
        const jKey = `sj:${uid}:${jobId}`;
        const data = await KV.get(jKey, 'json');
        if (!data) return sendJson(res, { ok: false, status: 'missing' });
        if (body.ack && (data.status === 'done' || data.status === 'error')) {
          await KV.delete(jKey);
        }
        return sendJson(res, { ok: true, ...data });
      }

      return sendJson(res, { ok: false, error: '未知接口' }, 404);
    } catch (e) {
      return sendJson(res, { ok: false, error: e.message }, 500);
    }
  }

  if (p === '/' || p === '/index.html') {
    const htmlPath = path.join(__dirname, 'index.html');
    if (!fs.existsSync(htmlPath)) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('index.html not found'); return; }
    let html = fs.readFileSync(htmlPath, 'utf8');
    html = html.includes('</head>') ? html.replace('</head>', CLOUD_INJECT + '\n</head>') : (CLOUD_INJECT + html);
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
    return;
  }

  const fullPath = path.join(__dirname, path.normalize(p).replace(/^(\.\.[\/\\])+/, ''));
  if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(fullPath).pipe(res);
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
  }
});

server.requestTimeout = 0;
server.headersTimeout = 0;
server.keepAliveTimeout = 65000;

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Story Phone Server running on port ${PORT}`);
});
