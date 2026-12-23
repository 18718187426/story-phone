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
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64uToBuf(str) {
  const s = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
  const pad = s + '='.repeat((4 - s.length % 4) % 4);
  const bin = atob(pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function cleanWxText(t) {
  return String(t || '').replace(/（[\s\S]*?）/g, '').replace(/\([\s\S]*?\)/g, '').replace(/\*[^*]*\*/g, '').replace(/[「」『』]/g, '').replace(/\s+/g, ' ').trim();
}

async function getVapidKeys(env) {
  let saved = await env.KV.get('sys:vapid', 'json');
  if (saved && saved.pub && saved.privJwk) return saved;
  const kp = await crypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' },
    true,
    ['sign', 'verify']
  );
  const pubRaw = await crypto.subtle.exportKey('raw', kp.publicKey);
  const privJwk = await crypto.subtle.exportKey('jwk', kp.privateKey);
  saved = { pub: bufToB64u(pubRaw), privJwk };
  await env.KV.put('sys:vapid', JSON.stringify(saved));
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
  const privKey = await crypto.subtle.importKey(
    'jwk',
    vapid.privJwk,
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, privKey, signInput);
  return `vapid t=${hdr}.${pld}.${bufToB64u(sig)}, k=${vapid.pub}`;
}

async function encryptPushPayload(subscription, payloadObj) {
  const uaPubRaw = b64uToBuf(subscription.keys.p256dh);
  const authSecret = b64uToBuf(subscription.keys.auth);

  const asKp = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPubRaw = new Uint8Array(await crypto.subtle.exportKey('raw', asKp.publicKey));
  const uaPubKey = await crypto.subtle.importKey('raw', uaPubRaw, { name: 'ECDH', namedCurve: 'P-256' }, false, []);

  const ecdhSecret = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaPubKey }, asKp.privateKey, 256));
  const keyInfo = concatBytes(enc.encode('WebPush: info\0'), uaPubRaw, asPubRaw);
  const ecdhKey = await crypto.subtle.importKey('raw', ecdhSecret, 'HKDF', false, ['deriveBits']);
  const ikm = new Uint8Array(await crypto.subtle.deriveBits(
    { name: 'HKDF', hash: 'SHA-256', salt: authSecret, info: keyInfo },
    ecdhKey,
    256
  ));

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const ikmKey = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  const cekBits = await crypto.subtle.deriveBits(
    { name: 'HKDF', hash: 'SHA-256', salt, info: enc.encode('Content-Encoding: aes128gcm\0') },
    ikmKey,
    128
  );
  const nonceBits = await crypto.subtle.deriveBits(
    { name: 'HKDF', hash: 'SHA-256', salt, info: enc.encode('Content-Encoding: nonce\0') },
    ikmKey,
    96
  );

  const aesKey = await crypto.subtle.importKey('raw', cekBits, 'AES-GCM', false, ['encrypt']);
  const plain = concatBytes(enc.encode(JSON.stringify(payloadObj)), new Uint8Array([0x02]));
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: new Uint8Array(nonceBits) }, aesKey, plain));

  const rs = Math.max(4096, plain.length + 128);
  const rsBytes = new Uint8Array(4);
  new DataView(rsBytes.buffer).setUint32(0, rs, false);

  return concatBytes(salt, rsBytes, new Uint8Array([asPubRaw.length]), asPubRaw, cipher);
}

async function sendWebPush(env, subscription, payloadObj) {
  if (!subscription || !subscription.endpoint || !subscription.keys?.p256dh || !subscription.keys?.auth) {
    throw new Error('推送订阅信息不完整');
  }
  const vapid = await getVapidKeys(env);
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

function buildApiUrl(base, path) {
  let b = String(base || '').trim().replace(/\/+$/, '');
  let p = String(path || '/v1/chat/completions').trim();
  if (!p.startsWith('/')) p = '/' + p;
  if (b.endsWith('/v1') && p.startsWith('/v1/')) p = p.slice(3);
  return b + p;
}

async function callSimpleLLM(apiCfg, messages, temp = 0.9) {
  if (!apiCfg?.key || !apiCfg?.base) throw new Error('未配置模型 API');
  const url = buildApiUrl(apiCfg.base, apiCfg.path);
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiCfg.key.trim()}`
    },
    body: JSON.stringify({ model: apiCfg.model || 'deepseek-chat', messages, temperature: temp })
  });
  if (!res.ok) {
    const t = await res.text().catch(() => '');
    throw new Error(`模型接口 HTTP ${res.status}: ${t.slice(0, 100)}`);
  }
  const data = await res.json();
  const reply = String(data?.choices?.[0]?.message?.content || '').trim();
  if (!reply) throw new Error('模型返回为空');
  return reply;
}

async function callSimpleImage(imgCfg, prompt) {
  if (!imgCfg?.key || !imgCfg?.base) return '';
  const url = buildApiUrl(imgCfg.base, imgCfg.path || (imgCfg.mode === 'chat' ? '/v1/chat/completions' : '/v1/images/generations'));
  if (imgCfg.mode === 'chat') {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${imgCfg.key.trim()}` },
      body: JSON.stringify({ model: imgCfg.model || 'gpt-image-1', messages: [{ role: 'user', content: `Generate a vertical illustration image based on:\n${prompt}` }] })
    });
    if (!r.ok) return '';
    const d = await r.json();
    const msg = d?.choices?.[0]?.message;
    if (msg?.images?.[0]?.image_url?.url) return msg.images[0].image_url.url;
    if (typeof msg?.content === 'string') {
      const m = msg.content.match(/https?:\/\/[^\s)"'<>]+/);
      if (m) return m[0];
    }
    return '';
  }
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${imgCfg.key.trim()}` },
    body: JSON.stringify({ model: imgCfg.model || 'dall-e-3', prompt, n: 1, size: imgCfg.size || '1024x1792' })
  });
  if (!r.ok) return '';
  const d = await r.json();
  const item = d?.data?.[0] || d?.images?.[0] || d;
  if (item?.url) return item.url;
  if (item?.b64_json) return `data:image/png;base64,${item.b64_json}`;
  return '';
}

async function generateAndPushForUser(env, uid, cfg) {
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
  const queue = (await env.KV.get(qKey, 'json')) || [];
  queue.push(msgObj);
  await env.KV.put(qKey, JSON.stringify(queue.slice(-50)));

  const pushRes = await sendWebPush(env, cfg.subscription, {
    title: ct.name,
    body: reply,
    cid: ct.id
  });

  cfg.lastPushTs = Date.now();
  if (pushRes.expired) cfg.enabled = false;
  await env.KV.put('u:' + uid, JSON.stringify(cfg));
  return { ok: true, msg: msgObj, expired: !!pushRes.expired };
}

async function processUserEvents(env, uid, cfg) {
  const evKey = 'ev:' + uid;
  const events = (await env.KV.get(evKey, 'json')) || [];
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
      let imgUrl = '';
      if (ev.mode === 'ai_surprise' && cfg.api?.key) {
        const sys = `你是特别纪念日惊喜策划助手。请严格按照用户设定的角色人设与要求，写一段温暖走心、贴合角色性格的惊喜文案（80~260字），直接输出正文，不要多余解释。`;
        const usr = `${cfg.storySummary ? '【背景】：\n' + cfg.storySummary + '\n\n' : ''}【日程标题】：${ev.title || '特别的日子'}\n【惊喜要求】：${ev.prompt || ev.body || '给对方准备一份惊喜祝福'}`;
        text = await callSimpleLLM(cfg.api, [{ role: 'system', content: sys }, { role: 'user', content: usr }], 0.95);
        if (ev.withImage && cfg.imgApi?.key) {
          try {
            const imgPrompt = `anime illustration, romantic warm festive atmosphere, ${ev.prompt || ev.title || 'special celebration gift'}`;
            imgUrl = await callSimpleImage(cfg.imgApi, imgPrompt);
          } catch (_) {}
        }
      }
      const resKey = 'evres:' + uid;
      const results = (await env.KV.get(resKey, 'json')) || [];
      results.unshift({
        id: ev.id,
        appId: ev.appId || '',
        title: ev.title || '特别惊喜',
        text,
        imgUrl,
        ts: Date.now()
      });
      await env.KV.put(resKey, JSON.stringify(results.slice(0, 30)));

      if (cfg.subscription) {
        await sendWebPush(env, cfg.subscription, {
          title: ev.title || '特别惊喜提醒',
          body: text.slice(0, 90),
          cid: ''
        });
      }
    } catch (_) {}
  }

  if (changed) {
    await env.KV.put(evKey, JSON.stringify(events.slice(-40)));
  }
}

function isInDnd(cfg) {
  const start = Number(cfg.dndStart ?? 23);
  const end = Number(cfg.dndEnd ?? 8);
  if (start === end) return false;
  const tz = Number(cfg.tzOffset ?? -480);
  const localHour = new Date(Date.now() - tz * 60000).getUTCHours();
  return start < end ? (localHour >= start && localHour < end) : (localHour >= start || localHour < end);
}

const jsonRes = (obj, status = 200) => new Response(JSON.stringify(obj), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8' }
});

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const p = url.pathname;

    if (p === '/api/push/vapid' && request.method === 'GET') {
      try {
        const vapid = await getVapidKeys(env);
        return jsonRes({ ok: true, publicKey: vapid.pub });
      } catch (e) {
        return jsonRes({ ok: false, error: e.message }, 500);
      }
    }

    if (p.startsWith('/api/push/') && request.method === 'POST') {
      try {
        const body = await request.json();
        const uid = String(body.uid || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
        const token = String(body.token || '').slice(0, 80);
        if (!uid || !token) return jsonRes({ ok: false, error: '缺少设备标识' }, 400);

        const uKey = 'u:' + uid;
        const exist = await env.KV.get(uKey, 'json');
        if (exist && exist.token && exist.token !== token) {
          return jsonRes({ ok: false, error: '设备令牌校验失败' }, 403);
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
          await env.KV.put(uKey, JSON.stringify(next));
          return jsonRes({ ok: true });
        }

        if (p === '/api/push/disable') {
          if (exist) {
            exist.enabled = false;
            await env.KV.put(uKey, JSON.stringify(exist));
          }
          return jsonRes({ ok: true });
        }

        if (p === '/api/push/pull') {
          const qKey = 'q:' + uid;
          const msgs = await env.KV.get(qKey, 'json');
          if (Array.isArray(msgs) && msgs.length) {
            await env.KV.delete(qKey);
            return jsonRes({ ok: true, messages: msgs });
          }
          return jsonRes({ ok: true, messages: [] });
        }

        if (p === '/api/push/test') {
          const sub = body.subscription || exist?.subscription;
          const r = await sendWebPush(env, sub, {
            title: '联动手机 · 推送测试成功',
            body: '太好了！现在锁屏或刷别的软件时，角色也能主动给你弹微信通知啦。',
            cid: ''
          });
          return jsonRes({ ok: !r.expired, expired: !!r.expired });
        }

        if (p === '/api/push/trigger') {
          if (!exist) return jsonRes({ ok: false, error: '请先开启并同步云端推送' }, 400);
          const r = await generateAndPushForUser(env, uid, exist);
          return jsonRes(r);
        }

        if (p === '/api/push/notify') {
          const sub = body.subscription || exist?.subscription;
          if (!sub) return jsonRes({ ok: false, error: '尚未开启云端推送' }, 400);
          const r = await sendWebPush(env, sub, {
            title: String(body.title || '联动手机提醒').slice(0, 50),
            body: String(body.body || '').slice(0, 160),
            cid: String(body.cid || '')
          });
          return jsonRes({ ok: !r.expired, expired: !!r.expired });
        }

        if (p === '/api/push/event/add') {
          const evKey = 'ev:' + uid;
          const list = (await env.KV.get(evKey, 'json')) || [];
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
          if (idx >= 0) list[idx] = ev;
          else list.push(ev);
          await env.KV.put(evKey, JSON.stringify(list.slice(-40)));
          return jsonRes({ ok: true, event: ev });
        }

        if (p === '/api/push/event/list') {
          const events = (await env.KV.get('ev:' + uid, 'json')) || [];
          const results = (await env.KV.get('evres:' + uid, 'json')) || [];
          const appId = String(body.appId || '');
          return jsonRes({
            ok: true,
            events: appId ? events.filter(x => !x.appId || x.appId === appId) : events,
            results: appId ? results.filter(x => !x.appId || x.appId === appId) : results
          });
        }

        if (p === '/api/push/event/del') {
          const evKey = 'ev:' + uid;
          const list = (await env.KV.get(evKey, 'json')) || [];
          await env.KV.put(evKey, JSON.stringify(list.filter(x => x.id !== body.id)));
          return jsonRes({ ok: true });
        }

        if (p === '/api/push/wechat_reply') {
          const jobId = String(body.jobId || ('wx_' + Date.now())).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
          const jKey = `sj:${uid}:${jobId}`;
          await env.KV.put(jKey, JSON.stringify({ status: 'running', ts: Date.now() }), { expirationTtl: 1800 });

          ctx.waitUntil((async () => {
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
              const queue = (await env.KV.get(qKey, 'json')) || [];
              queue.push(...msgObjs);
              await env.KV.put(qKey, JSON.stringify(queue.slice(-50)));
              await env.KV.put(jKey, JSON.stringify({ status: 'done', messages: msgObjs, ts: Date.now() }), { expirationTtl: 1800 });

              if (exist?.subscription && exist?.enabled) {
                await sendWebPush(env, exist.subscription, {
                  title: String(body.fromName || '微信新消息'),
                  body: list.join(' '),
                  cid: String(body.cid || '')
                }).catch(() => {});
              }
            } catch (err) {
              await env.KV.put(jKey, JSON.stringify({ status: 'error', error: err.message || '云端回复失败', ts: Date.now() }), { expirationTtl: 1800 });
            }
          })());

          return jsonRes({ ok: true, jobId });
        }

        if (p === '/api/push/story_run') {
          const jobId = String(body.jobId || ('sj_' + Date.now())).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
          const jKey = `sj:${uid}:${jobId}`;
          await env.KV.put(jKey, JSON.stringify({ status: 'running', ts: Date.now() }), { expirationTtl: 3600 });

          ctx.waitUntil((async () => {
            try {
              const reqUrl = String(body.url || '');
              const headers = body.headers || {};
              const payload = body.bodyObj || {};
              const isClaude = !!body.isClaude;
              const r = await fetch(reqUrl, {
                method: 'POST',
                headers,
                body: JSON.stringify(payload)
              });
              if (!r.ok) {
                const tx = await r.text().catch(() => '');
                throw new Error(`HTTP ${r.status}: ${tx.slice(0, 140)}`);
              }
              const d = await r.json();
              const text = isClaude
                ? (d?.content?.map(x => x.text || '').join('') || '')
                : (d?.choices?.[0]?.message?.content || '');
              if (!text) throw new Error('模型返回为空');
              await env.KV.put(jKey, JSON.stringify({ status: 'done', text, ts: Date.now() }), { expirationTtl: 3600 });

              if (exist?.subscription && exist?.enabled) {
                const pm = text.match(/<phone_msg\s+from=["']([^"']+)["']>([\s\S]*?)<\/phone_msg>/i);
                if (pm) {
                  await sendWebPush(env, exist.subscription, {
                    title: pm[1].trim(),
                    body: cleanWxText(pm[2]) || pm[2].trim(),
                    cid: ''
                  }).catch(() => {});
                } else {
                  await sendWebPush(env, exist.subscription, {
                    title: '剧情回复已生成',
                    body: `【${String(body.sessionTitle || '剧情窗口').slice(0, 20)}】已写好，点击回来看。`,
                    cid: ''
                  }).catch(() => {});
                }
              }
            } catch (err) {
              await env.KV.put(jKey, JSON.stringify({ status: 'error', error: err.message || '云端生成失败', ts: Date.now() }), { expirationTtl: 3600 });
            }
          })());

          return jsonRes({ ok: true, jobId });
        }

        if (p === '/api/push/story_poll') {
          const jobId = String(body.jobId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
          const jKey = `sj:${uid}:${jobId}`;
          const data = await env.KV.get(jKey, 'json');
          if (!data) return jsonRes({ ok: false, status: 'missing' });
          if (body.ack && (data.status === 'done' || data.status === 'error')) {
            await env.KV.delete(jKey);
          }
          return jsonRes({ ok: true, ...data });
        }

        return jsonRes({ ok: false, error: '未知接口' }, 404);
      } catch (e) {
        return jsonRes({ ok: false, error: e.message }, 500);
      }
    }

    return env.ASSETS.fetch(request);
  },

  async scheduled(event, env) {
    const listed = await env.KV.list({ prefix: 'u:', limit: 100 });
    for (const k of listed.keys) {
      try {
        const cfg = await env.KV.get(k.name, 'json');
        if (!cfg) continue;
        const uid = k.name.slice(2);
        await processUserEvents(env, uid, cfg);
        if (!cfg.enabled || !cfg.subscription || !cfg.api?.key || !cfg.contacts?.length) continue;
        if (isInDnd(cfg)) continue;
        const intervalMs = Math.max(10, Number(cfg.intervalMin) || 45) * 60000;
        if (Date.now() - (cfg.lastPushTs || 0) < intervalMs) continue;
        await generateAndPushForUser(env, uid, cfg);
      } catch (_) {}
    }
  }
};
