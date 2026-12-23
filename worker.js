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

async function generateAndPushForUser(env, uid, cfg) {
  if (!cfg.subscription || !cfg.api?.key || !cfg.api?.base || !Array.isArray(cfg.contacts) || !cfg.contacts.length) {
    return { skipped: '配置不完整或未开启任何主动发消息的角色' };
  }
  const ct = cfg.contacts[Math.floor(Math.random() * cfg.contacts.length)];
  const ownerName = cfg.ownerName || '你';
  const sysParts = [];
  if (cfg.storySummary) sysParts.push(`【主剧情背景】：\n${cfg.storySummary}`);
  if (ct.prompt) sysParts.push(`【你的角色设定】：\n${ct.prompt}`);
  sysParts.push(`你正在用手机微信主动给「${ownerName}」发一条简短自然的日常中文微信（15~55字），符合你的人设，不要加旁白、不要加动作描写、不要加引号，直接输出微信文字本身。`);

  const msgs = [{ role: 'system', content: sysParts.join('\n\n') }];
  (ct.recentMsgs || []).slice(-6).forEach(m => {
    if (m && m.content) msgs.push({ role: m.role === 'user' ? 'user' : 'assistant', content: String(m.content) });
  });
  msgs.push({ role: 'user', content: '（此刻你突然想起对方，请主动发一条微信问候或搭话）' });

  const url = buildApiUrl(cfg.api.base, cfg.api.path);
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${cfg.api.key.trim()}`
    },
    body: JSON.stringify({ model: cfg.api.model || 'deepseek-chat', messages: msgs, temperature: 0.95 })
  });
  if (!res.ok) {
    const t = await res.text().catch(() => '');
    throw new Error(`模型接口 HTTP ${res.status}: ${t.slice(0, 100)}`);
  }
  const data = await res.json();
  const reply = String(data?.choices?.[0]?.message?.content || '').trim();
  if (!reply) throw new Error('模型返回为空');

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

    if (p === '/api/story/start' && request.method === 'POST') {
      try {
        const body = await request.json();
        const uid = String(body.uid || 'anon').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
        const targetUrl = String(body.url || '').trim();
        if (!/^https?:\/\//i.test(targetUrl)) return jsonRes({ ok: false, error: '无效的模型接口地址' }, 400);

        const jobId = 'job_' + Date.now() + '_' + Math.floor(Math.random() * 9999);
        const jKey = `j:${uid}:${jobId}`;
        await env.KV.put(jKey, JSON.stringify({ status: 'running', ts: Date.now() }), { expirationTtl: 1800 });

        ctx.waitUntil((async () => {
          try {
            const payload = { ...(body.payload || {}), stream: false };
            const res = await fetch(targetUrl, {
              method: 'POST',
              headers: body.headers || { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
            });
            if (!res.ok) {
              const t = await res.text().catch(() => '');
              throw new Error(`HTTP ${res.status}: ${t.slice(0, 140)}`);
            }
            const d = await res.json();
            const text = body.isClaude
              ? (d?.content?.map(x => x.text || '').join('') || '')
              : (d?.choices?.[0]?.message?.content || '');
            if (!text) throw new Error('模型返回为空');
            await env.KV.put(jKey, JSON.stringify({ status: 'done', text, ts: Date.now() }), { expirationTtl: 1800 });

            // 若用户开启了锁屏推送，顺手发一条完成横幅
            if (uid && uid !== 'anon') {
              const uCfg = await env.KV.get('u:' + uid, 'json');
              if (uCfg && uCfg.enabled && uCfg.subscription) {
                await sendWebPush(env, uCfg.subscription, {
                  title: `${body.sessTitle || '主剧情'} · 已生成完毕`,
                  body: text.replace(/<[^>]+>/g, '').trim().slice(0, 60) || '点击返回查看最新剧情',
                  cid: ''
                }).catch(() => {});
              }
            }
          } catch (err) {
            await env.KV.put(jKey, JSON.stringify({ status: 'error', error: err.message || '云端生成失败', ts: Date.now() }), { expirationTtl: 1800 });
          }
        })());

        return jsonRes({ ok: true, jobId });
      } catch (e) {
        return jsonRes({ ok: false, error: e.message }, 500);
      }
    }

    if (p === '/api/story/poll' && request.method === 'POST') {
      try {
        const body = await request.json();
        const uid = String(body.uid || 'anon').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
        const jobId = String(body.jobId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
        if (!jobId) return jsonRes({ ok: false, status: 'not_found' }, 400);
        const jKey = `j:${uid}:${jobId}`;
        const job = await env.KV.get(jKey, 'json');
        if (!job) return jsonRes({ ok: false, status: 'not_found' });
        if (job.status === 'done' || job.status === 'error') {
          await env.KV.delete(jKey);
        }
        return jsonRes({ ok: true, ...job });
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
        if (!cfg || !cfg.enabled || !cfg.subscription || !cfg.api?.key || !cfg.contacts?.length) continue;
        if (isInDnd(cfg)) continue;
        const intervalMs = Math.max(10, Number(cfg.intervalMin) || 45) * 60000;
        if (Date.now() - (cfg.lastPushTs || 0) < intervalMs) continue;
        const uid = k.name.slice(2);
        await generateAndPushForUser(env, uid, cfg);
      } catch (_) {}
    }
  }
};
