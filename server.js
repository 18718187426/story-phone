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
  kvSaveTimer = setTimeout(flushKvNow, 400);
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
    if (!opts?.memOnly) scheduleKvSave();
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

const userPresence = new Map();
function setUserPresence(uid, active) {
  if (!uid) return;
  userPresence.set(uid, { active: !!active, ts: Date.now() });
}
function isUserForeground(uid) {
  const p = userPresence.get(uid);
  if (!p || !p.active) return false;
  return (Date.now() - p.ts) < 40000;
}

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
  return String(t || '')
    .replace(/<sing\b[\s\S]*?<\/sing>/gi, '')
    .replace(/<sticker>[\s\S]*?<\/sticker>/gi, '')
    .replace(/（[\s\S]*?）/g, '')
    .replace(/\([\s\S]*?\)/g, '')
    .replace(/\*[^*]*\*/g, '')
    .replace(/[「」『』]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
function extractSongsFromRaw(raw) {
  const songs = [];
  const text = String(raw || '').replace(/<sing\b([^>]*)>([\s\S]*?)<\/sing>/gi, (_, attrs, body) => {
    const tm = String(attrs || '').match(/title=["']([^"']+)["']/i);
    const sm = String(attrs || '').match(/style=["']([^"']+)["']/i);
    const title = (tm ? tm[1] : '即兴翻唱').trim().slice(0, 30);
    const style = (sm ? sm[1] : '温柔抒情翻唱，自然人声，吉他轻伴奏').trim().slice(0, 120);
    const lyrics = String(body || '').trim().slice(0, 600);
    if (lyrics) songs.push({ title, style, lyrics });
    return '';
  });
  return { text: text.trim(), songs };
}
function buildSingPrompt(songbook, spontaneous) {
  const list = Array.isArray(songbook) ? songbook.filter(x => x && x.title) : [];
  const sbTxt = list.length
    ? '\n【用户喜欢的歌单（优先从中挑选最应景的一首翻唱，也可自由选其他歌）】：\n' +
      list.map((x, i) => `${i + 1}. 《${x.title}》${x.style ? `（风格：${x.style}）` : ''}${x.lyrics ? `\n歌词参考：${String(x.lyrics)}` : ''}`).join('\n')
    : '';
  const triggerRule = spontaneous
    ? '此刻你心血来潮，非常想给对方唱一小段歌！请先自然说一两句铺垫的话，然后在回复最末尾附上唱歌标签。'
    : '当对方让你唱歌、点歌，或你自己情绪到了想唱歌给对方听时，可在回复最末尾另起一行附上唱歌标签。';
  return `【唱歌翻唱权限（MiniMax 音乐引擎）】：\n${triggerRule}\n发送格式（系统会自动隐藏标签并合成真实歌声）：\n<sing title="歌曲名" style="曲风与人声描述，如：温柔男声、日语木吉他抒情翻唱、轻柔舒缓">\n[verse]\n4到8行适合演唱的歌词（不要写旁白或括号动作）\n</sing>${sbTxt}`;
}
function matchStickerFromCatalog(ref, catalog) {
  if (!Array.isArray(catalog) || !catalog.length) return null;
  const r = String(ref || '').trim();
  if (!r) return null;
  const rl = r.toLowerCase();
  const numM = r.match(/^#?(\d+)$/);
  let hit = catalog.find(s => s && String(s.id || '').toLowerCase() === rl);
  if (!hit && numM) hit = catalog.find(s => s && String(s.idx) === numM[1]);
  if (!hit) hit = catalog.find(s => s && s.label && String(s.label).trim().toLowerCase() === rl);
  if (!hit) hit = catalog.find(s => s && s.label && (String(s.label).toLowerCase().includes(rl) || rl.includes(String(s.label).toLowerCase())));
  return hit || null;
}
function parseWxReplyParts(raw, isVoice, stickerCatalog) {
  const normalized = String(raw || '').replace(/<sticker>([\s\S]*?)<\/sticker>/gi, ' ||| <sticker>$1</sticker> ||| ');
  const chunks = normalized.split('|||');
  const out = [];
  for (const ch of chunks) {
    const trimmed = ch.trim();
    if (!trimmed) continue;
    const sm = trimmed.match(/^<sticker>([\s\S]*?)<\/sticker>$/i);
    if (sm) {
      const hit = matchStickerFromCatalog(sm[1], stickerCatalog);
      if (hit) {
        out.push({
          isSticker: true,
          stickerId: String(hit.id || ''),
          stickerLabel: String(hit.label || ''),
          text: hit.label ? `[表情包:${hit.label}]` : '[表情包]'
        });
      }
      continue;
    }
    const cleanChunk = trimmed.replace(/<sticker>[\s\S]*?(?:<\/sticker>|$)/gi, '').trim();
    const tx = isVoice ? cleanChunk : cleanWxText(cleanChunk);
    if (tx) out.push({ isSticker: false, text: tx });
  }
  if (!out.length) {
    const fallback = isVoice
      ? String(raw || '').replace(/<sticker>[\s\S]*?<\/sticker>/gi, '').trim()
      : cleanWxText(raw);
    if (fallback) out.push({ isSticker: false, text: fallback });
  }
  return out;
}
function buildStickerPrompt(catalog) {
  if (!Array.isArray(catalog) || !catalog.length) return '';
  const list = catalog.filter(s => s && s.label).map(s => `[${s.idx}] ${s.label}`).join('、');
  if (!list) return '';
  return `【微信表情包权限】：\n你可以像真人聊微信一样，根据当下情绪自然地穿插发送本地表情包（不要每句都发，符合情绪时偶尔发即可）。\n发送格式：单独输出 <sticker>编号</sticker>（例如 <sticker>1</sticker>），系统会自动渲染成真正的表情包图片气泡。\n铁律：只能从下方列表选编号，绝对不要在正常聊天文字里写出“表情包”或编号。\n可用表情包：${list}`;
}
function extractMcpFromRaw(raw) {
  const calls = [];
  const text = String(raw || '').replace(/<mcp_call\s+name=["']([^"']+)["']>([\s\S]*?)<\/mcp_call>/gi, (_, nm, bd) => {
    let args = {};
    const s = String(bd || '').trim();
    try {
      const f = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
      const c = f ? f[1].trim() : s;
      const o = c.indexOf('{'), e = c.lastIndexOf('}');
      args = (o !== -1 && e > o) ? JSON.parse(c.slice(o, e + 1)) : JSON.parse(c);
    } catch (_) { args = { text: s }; }
    calls.push({ name: String(nm || '').trim(), args });
    return '';
  });
  return { text: text.trim(), mcpCalls: calls };
}
function extractHtmlFromLLM(raw) {
  const s = String(raw || '').trim();
  let code = '';
  const m = s.match(/```(?:html|htm)?\s*\n([\s\S]*?)```/i);
  if (m && /<html|<!doctype/i.test(m[1])) code = m[1].trim();
  else {
    const idx = s.search(/<!doctype\s+html|<html[\s>]/i);
    if (idx >= 0) {
      const end = s.toLowerCase().lastIndexOf('</html>');
      if (end > idx) code = s.slice(idx, end + 7).trim();
    }
  }
  if (!code || !/<\/html>/i.test(code) || !/<\/script>/i.test(code)) return '';
  return code;
}

/* === 50个创意主题池与多种视觉画风池（服务器端防重复抽签） === */
const WXAPP_THEMES = [
  '互动手写信笺与火漆印章（拆信、展开信纸、粒子飘落、深情小作文）',
  '星空粒子许愿瓶（摇晃/点击收集星光，解锁藏在瓶底的心里话）',
  '复古八音盒与旋转雕塑（上发条、切换旋律、随节拍绽放光影与独白）',
  '深夜情绪急救箱（逐个拆开哄人药丸、抱抱贴纸与暖心彩蛋）',
  '专属扭蛋机/盲盒机（投币摇杆抽出不同稀有度的情话、约定券与小秘密）',
  '刮刮乐惊喜卡片（手指擦除涂层，揭开隐藏的温柔告白或奖励）',
  '3D粒子烟花秀（点击夜空任意处绽放定制烟花，累积点亮隐藏情书）',
  '雨夜窗景听雨台（玻璃雨滴滑落、手指在雾气玻璃上画画触发回应）',
  '樱花/落叶时光信箱（接住飘落的花瓣收集碎片，拼出完整深情小作文）',
  '秘密塔罗/御神签占卜屋（抽签解签，签文全是角色私心写给你的偏爱）',
  '拍立得回忆暗房（点击/摇晃显影，一张张浮现光影画面与手写批注）',
  '霓虹黑胶唱片机（放上唱针播放专属旋律，歌词区滚动角色的心声）',
  '萤火虫夏夜森林（触碰聚集萤火虫，照亮草丛里藏着的秘密留言）',
  '专属兑换券本（撕下“随时哄我券”“无条件抱抱券”等，带粒子反馈）',
  '漂流瓶海滩（海浪动态拍岸，捡起角色在不同时刻写给你的漂流瓶）',
  '掌心雪花水晶球（点击/滑动摇晃水晶球，看雪花纷飞与暖光小屋）',
  '魔法药水调配台（混合不同情绪素材，调出专属治愈药水与角色评价）',
  '星座连线星图（手指连亮星空中的节点，拼出专属星座并弹出长信）',
  '午夜电台调频器（转动旋钮调到不同频率，收听角色在不同心情下的独白）',
  '秘密日记锁盒（解开小机关或输入小暗号，偷看角色写给你的真情小作文）',
  '蝴蝶破茧花园（轻触花苞绽放、吸引光蝶停落，每只蝴蝶带一句心动细节）',
  '像素风迷你约会游戏（操控小人走过场景，收集爱心解锁结局告白）',
  '孔明灯祈愿夜空（写下心愿放飞天灯，看角色悄悄放飞的回应天灯）',
  '甜品屋/咖啡馆手作（亲手做一杯饮品或蛋糕，触发角色专属品尝点评）',
  '极光观测站（滑动切换极光色彩，在流动极光下阅读角色写给你的长文）',
  '摩天轮夜景座舱（转动摩天轮升至最高点，触发烟花与藏在舱内的告白）',
  '泡泡解压工坊（戳破彩色光晕泡泡释放压力，每个泡泡弹出哄人/夸夸语录）',
  '书页翻动诗集（仿纸张翻页动效，收录角色为你写的短诗与碎碎念）',
  '纸飞机传递站（折叠并滑出纸飞机，飞回带着角色字迹的新纸飞机）',
  '电子宠物/小猫安抚窝（抚摸屏幕里的小动物触发呼噜声效与角色旁白）',
  '霓虹弹珠台（发射光球撞击不同灯柱，点亮所有灯柱解锁终极秘密）',
  '烛光许愿蛋糕（轻触点亮蜡烛，在暖金光晕中展开诚挚祝福信）',
  '情绪天气瓶（根据结晶变化查看角色此刻对你的思念浓度与内心独白）',
  '藏宝图探险（点击地图上的坐标点，挖掘关于你们的趣味彩蛋）',
  '万花筒梦境（手指旋转对称几何光影万花筒，定格时浮现温柔句子）',
  '电影胶片放映机（摇动放映机播放一帧帧文字分镜，定格心动瞬间）',
  '星空钢琴键（自由弹奏发光琴键，按提示弹完一小段旋律解锁隐藏信纸）',
  '暖冬壁炉烤火房（添柴让火光变旺，在噼啪柴火与轻音乐里读一封长信）',
  '银河列车车票（检票打孔登车，看窗外星海流逝，阅读写给未来的约定）',
  '秘密花园浇水（给花苗浇水晒太阳，看它一步步开花并吐出角色的心里话）',
  '霓虹抓娃娃机（移动爪子抓取发光小礼物，抓到不同玩偶触发专属台词）',
  '沙漏时光机（翻转发光沙漏，在流沙倾泻中浮现角色想对你说的话）',
  '涂鸦画板留言墙（用荧光笔在画布上画画，粒子轨迹闪烁并触发角色夸奖）',
  '锦鲤许愿池（点击水面荡起涟漪、吸引发光锦鲤游来，吐出好运签与偏爱）',
  '旋转木马游乐园（点亮彩灯启动旋转木马，伴随八音盒旋律展开童话小作文）',
  '秘密暗号摩斯电码器（点击发报键滴答作响，破译角色藏在电波里的表白）',
  '晨光百叶窗（滑动拉开百叶窗让阳光洒满房间，浮现角色的早安/日常絮语）',
  '陨石许愿雨（划过流星时点击捕获，每颗流星藏着角色一个关于你的愿望）',
  '专属纪念币铸造机（亲手压印一枚刻有日期与双人印记的发光金属币）',
  '角色专属小作文手账（带动态氛围背景与背景音乐的精致互动手账，多页翻阅）'
];

const WXAPP_STYLES = [
  '暖白米色纸质手账风（温润纸纹、淡墨与琥珀点缀、柔和暖光粒子）',
  '复古电影胶片风（焦糖暖棕、细微胶片颗粒、琥珀光晕与暗角）',
  '清透莫兰迪水彩风（雾粉/浅蓝/鼠尾草绿渐变、轻盈漂浮光斑与花瓣）',
  '日系复古像素游戏风（可爱细腻像素界面、暖调星空或夕阳配色、清脆8-bit音效）',
  '液态玻璃拟态风（浅色梦幻极光渐变底、通透毛玻璃卡片、折射流光粒子）',
  '深邃午夜星河风（蓝紫/靛青夜空、细腻流光星轨与微光尘埃）',
  '清雅东方水墨风（宣纸浅灰/月白底、淡淡水墨晕染、朱砂印章与飘落银杏/花瓣）',
  '日落橘海晚霞风（粉橘/紫罗兰黄昏渐变、波光粼粼水面反光与温暖余晖）',
  '赛博霓虹梦核风（柔光紫粉与电光青、微弱扫描线、梦幻光晕气泡）',
  '法式奶油甜品屋风（奶白/香槟金/草莓粉、精致花边卡片与轻盈飘浮糖霜粒子）'
];

async function pickFreshThemeAndStyle(uid) {
  const hKey = 'wxapp_hist:' + uid;
  const hist = (await KV.get(hKey, 'json')) || { themes: [], styles: [] };
  const usedT = new Set(Array.isArray(hist.themes) ? hist.themes : []);
  const usedS = new Set(Array.isArray(hist.styles) ? hist.styles : []);

  let availT = WXAPP_THEMES.map((_, i) => i).filter(i => !usedT.has(i));
  if (availT.length < 3) { hist.themes = []; availT = WXAPP_THEMES.map((_, i) => i); }
  const pickedT = availT.sort(() => Math.random() - 0.5).slice(0, 3);

  let availS = WXAPP_STYLES.map((_, i) => i).filter(i => !usedS.has(i));
  if (!availS.length) { hist.styles = []; availS = WXAPP_STYLES.map((_, i) => i); }
  const pickedS = availS[Math.floor(Math.random() * availS.length)];

  hist.themes = [...(hist.themes || []), pickedT[0]].slice(-25);
  hist.styles = [...(hist.styles || []), pickedS].slice(-6);
  await KV.put(hKey, JSON.stringify(hist));

  return {
    themeCandidates: pickedT.map((idx, n) => `${n + 1}. ${WXAPP_THEMES[idx]}`).join('\n'),
    visualStyle: WXAPP_STYLES[pickedS]
  };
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

function stripAllCacheControl(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  const copy = JSON.parse(JSON.stringify(obj));
  if (Array.isArray(copy.system)) {
    copy.system = copy.system.map(x => (typeof x === 'string' ? x : (x?.text || ''))).filter(Boolean).join('\n\n');
  }
  if (Array.isArray(copy.messages)) {
    copy.messages.forEach(m => {
      if (Array.isArray(m.content)) {
        m.content.forEach(p => { if (p && typeof p === 'object') delete p.cache_control; });
        if (m.content.length === 1 && m.content[0]?.type === 'text') {
          m.content = String(m.content[0].text || '');
        }
      }
    });
  }
  return copy;
}

function toClaudeSimplePayload(messages, model, temp) {
  const sysParts = [];
  const chat = [];
  (messages || []).forEach(m => {
    if (!m) return;
    if (m.role === 'system') {
      sysParts.push(typeof m.content === 'string' ? m.content : JSON.stringify(m.content || ''));
      return;
    }
    const role = m.role === 'assistant' ? 'assistant' : 'user';
    let content = m.content;
    if (Array.isArray(content)) {
      content = content.map(p => {
        if (p.type === 'text') return { type: 'text', text: p.text || '' };
        if (p.type === 'image_url' && p.image_url?.url) {
          const mt = p.image_url.url.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
          if (mt) return { type: 'image', source: { type: 'base64', media_type: mt[1], data: mt[2] } };
        }
        return null;
      }).filter(Boolean);
    }
    if (chat.length && chat[chat.length - 1].role === role) {
      const prev = chat[chat.length - 1];
      if (typeof prev.content === 'string' && typeof content === 'string') prev.content += '\n\n' + content;
      else prev.content = [...(Array.isArray(prev.content) ? prev.content : [{ type: 'text', text: String(prev.content) }]), ...(Array.isArray(content) ? content : [{ type: 'text', text: String(content) }])];
    } else {
      chat.push({ role, content });
    }
  });
  if (!chat.length || chat[0].role !== 'user') chat.unshift({ role: 'user', content: '继续' });
  const body = {
    model: model || 'claude-3-5-sonnet-20241022',
    max_tokens: 4096,
    messages: chat,
    temperature: Math.min(1, Math.max(0, Number(temp) || 0.9))
  };
  const sysStr = sysParts.filter(Boolean).join('\n\n').trim();
  if (sysStr) body.system = [{ type: 'text', text: sysStr, cache_control: { type: 'ephemeral' } }];
  if (chat.length >= 3) {
    const bp = chat[chat.length - 2];
    if (typeof bp.content === 'string') bp.content = [{ type: 'text', text: bp.content, cache_control: { type: 'ephemeral' } }];
    else if (Array.isArray(bp.content) && bp.content.length) bp.content[bp.content.length - 1] = { ...bp.content[bp.content.length - 1], cache_control: { type: 'ephemeral' } };
  }
  return body;
}

const CHROME_UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

async function callSimpleLLM(apiCfg, messages, temp = 0.9) {
  if (!apiCfg?.key || !apiCfg?.base) throw new Error('未配置模型 API');
  const isClaude = apiCfg.vendor === 'claude' || /\/messages\/?$/i.test(apiCfg.path || '');
  const url = buildApiUrl(apiCfg.base, apiCfg.path || (isClaude ? '/v1/messages' : '/v1/chat/completions'));
  const baseHdrs = {
    'Content-Type': 'application/json',
    'Accept': 'application/json, text/event-stream, */*',
    'User-Agent': CHROME_UA
  };
  const headers = isClaude
    ? { ...baseHdrs, 'x-api-key': apiCfg.key.trim(), 'anthropic-version': '2023-06-01' }
    : { ...baseHdrs, 'Authorization': `Bearer ${apiCfg.key.trim()}` };
  let payload = isClaude
    ? toClaudeSimplePayload(messages, apiCfg.model, temp)
    : { model: apiCfg.model || 'deepseek-chat', messages, temperature: temp };

  let res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(payload) });
  if (isClaude && res.status === 400) {
    payload = stripAllCacheControl(payload);
    res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(payload) });
  }
  if (isClaude && (res.status === 401 || res.status === 403)) {
    res = await fetch(url, {
      method: 'POST',
      headers: { ...baseHdrs, 'Authorization': `Bearer ${apiCfg.key.trim()}`, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify(payload)
    });
  }
  const rawTxt = await res.text().catch(() => '');
  if (!res.ok) throw new Error(`模型接口 HTTP ${res.status}: ${rawTxt.slice(0, 220)}`);
  let data = null;
  try { data = JSON.parse(rawTxt); } catch (_) { throw new Error(`模型返回非JSON: ${rawTxt.slice(0, 160)}`); }
  if (data?.error) throw new Error(data.error.message || JSON.stringify(data.error).slice(0, 200));
  const reply = isClaude
    ? String(data?.content?.map(x => x.text || '').join('') || '').trim()
    : String(data?.choices?.[0]?.message?.content || '').trim();
  if (!reply) throw new Error('模型返回为空');
  return reply;
}

async function runCalHtmlSpec(spec) {
  if (!spec || !spec.url || !spec.headers || !spec.bodyObj) throw new Error('缺少日历模型请求参数');
  let bodyObj = { ...spec.bodyObj, stream: false };
  const hdrs = { 'User-Agent': CHROME_UA, ...spec.headers };
  let r = await fetch(spec.url, { method: 'POST', headers: hdrs, body: JSON.stringify(bodyObj) });
  if (r.status === 400 && !spec.isClaude && 'temperature' in bodyObj) {
    const fallbackBody = { ...bodyObj };
    delete fallbackBody.temperature;
    r = await fetch(spec.url, { method: 'POST', headers: hdrs, body: JSON.stringify(fallbackBody) });
  }
  if (spec.isClaude && (r.status === 401 || r.status === 403) && hdrs['x-api-key']) {
    const altHdrs = { ...hdrs, 'Authorization': `Bearer ${hdrs['x-api-key']}` };
    delete altHdrs['x-api-key'];
    const r2 = await fetch(spec.url, { method: 'POST', headers: altHdrs, body: JSON.stringify(bodyObj) });
    if (r2.ok || r2.status !== 401) r = r2;
  }
  if (!r.ok) {
    const tx = await r.text().catch(() => '');
    throw new Error(`HTTP ${r.status}: ${tx.slice(0, 180)}`);
  }
  const d = await r.json();
  const out = spec.isClaude
    ? (d?.content?.map(x => x.text || '').join('') || '')
    : (d?.choices?.[0]?.message?.content || '');
  const html = extractHtmlFromLLM(out);
  if (!html) throw new Error('模型未返回有效 HTML 代码');
  return html;
}

/* === 纯服务器后台：调用日历专属 API 打造桌面互动 HTML（锁屏完成、完整入库、仅后台/锁屏推送） === */
async function runWxAppInServer(uid, cfg, roleInfo, appArgs) {
  try {
    const calCfg = (await KV.get('calapi:' + uid, 'json')) || null;
    const apiCfg = (calCfg && calCfg.api && calCfg.api.key && calCfg.api.base) ? calCfg.api : (cfg?.api || null);
    if (!apiCfg || !apiCfg.key || !apiCfg.base) return;

    const ownerName = cfg?.ownerName || calCfg?.ownerName || '你';
    const roleName = String(appArgs?.author || roleInfo?.name || '对方').trim();
    const appName = String(appArgs?.name || appArgs?.title || '专属心意').trim().slice(0, 10);
    const appIcon = String(appArgs?.icon || roleName.slice(0, 1) || '礼').trim().slice(0, 2);
    const rolePrompt = String(roleInfo?.prompt || '');
    const recentWx = Array.isArray(roleInfo?.recentMsgs)
      ? roleInfo.recentMsgs.map(m => `${m.role === 'user' ? ownerName : roleName}: ${String(m.content || '')}`).join('\n')
      : '';

    const { themeCandidates, visualStyle } = await pickFreshThemeAndStyle(uid);

    const sysPrompt = `你是顶级前端创意工程师、交互声音设计师兼细腻的角色扮演作家。请直接输出一个**完整、可独立运行的单文件 HTML 页面**（内联 CSS 与 JS，禁止输出任何解释文字，直接从 <!DOCTYPE html> 开始到 </html> 结束）。

【本次为你随机抽取的 3 个全新主题灵感（请挑选最契合此刻心境的 1 个，或自主原创全新玩法，绝不照搬老套路）】：
${themeCandidates}

【本次指定的视觉画风（请严格落实配色与质感）】：
${visualStyle}

【硬性品质要求】：
1. 主题与内容新鲜自然：以当下此刻的真实心境、全新创意和互动为主，先选择一个符合的主题灵感；过往记忆与设定仅用于把握人设和关系亲密度，自然点缀即可，不得拿已经发生过的旧事凑字数。
2. 必须有音乐与音效（Web Audio API）：必须用原生 Web Audio API 纯代码合成优美、柔和、可循环的背景旋律与清脆交互音效（严禁任何外部音频链接）；为兼容苹果 iOS，必须在用户首次点击/轻触屏幕时创建并 resume() AudioContext 启动播放，并在屏幕右上角放置醒目的半透明圆形音乐开关按钮，音乐与音效必须根据当前主题来选择。
3. 必须有丰富的动态视觉特效作为背景：页面打开立刻呈现精致的全屏动态特效，包括但不限于（Canvas 粒子/光影/花瓣/雨滴/水面波纹等），手指点击或滑动屏幕必须有即时视觉反馈。
4. 高可玩性与细腻心意：不得少于五个可互动/隐藏按钮等，交互玩法要好玩、有层次感、包括但不限于探索/收集/解锁反馈等；每个可交互的地方都要有「${roleName}」第一人称的 3～6 句自然心意；全部互动解锁结束后，呈现一篇 800～1000 字的真实心意小作文，贴合角色性格与当下语境。
5. 移动端完美适配与零外链：绝对不依赖任何外链图片、字体、音频或 CDN；适配苹果竖屏（viewport-fit=cover、100vw×100vh、禁止横向滚动、devicePixelRatio 上限 2），支持 window.StoryBridge。`;

    const userPrompt = `【桌面图标名】：${appName}
【制作角色】：${roleName}
【收礼/阅读对象】：${ownerName}
${rolePrompt ? `【角色档案与记忆参考】：\n${rolePrompt}\n` : ''}${recentWx ? `【最近的微信聊天上下文（重点参考当下情绪与话题）】：\n${recentWx}\n` : ''}请立刻输出完整单文件 HTML 源码（确保完整闭合至 </html>）：`;

    const isClaude = apiCfg.vendor === 'claude' || /\/messages\/?$/i.test(apiCfg.path || '');
    const url = buildApiUrl(apiCfg.base, apiCfg.path || (isClaude ? '/v1/messages' : '/v1/chat/completions'));
    const headers = isClaude
      ? { 'Content-Type': 'application/json', 'x-api-key': apiCfg.key.trim(), 'anthropic-version': '2023-06-01' }
      : { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiCfg.key.trim()}` };
    const isReasoning = /^(?:o[134]|gpt-5)/i.test(apiCfg.model || '') || /reasoner/i.test(apiCfg.model || '');
    const bodyObj = isClaude
      ? { model: apiCfg.model, max_tokens: 32768, system: sysPrompt, messages: [{ role: 'user', content: userPrompt }], temperature: 0.9, stream: false }
      : (isReasoning
        ? { model: apiCfg.model, messages: [{ role: 'system', content: sysPrompt }, { role: 'user', content: userPrompt }], stream: false }
        : { model: apiCfg.model, messages: [{ role: 'system', content: sysPrompt }, { role: 'user', content: userPrompt }], temperature: 0.9, stream: false });

    const html = await runCalHtmlSpec({ url, headers, bodyObj, isClaude });
    if (!html) return;

    const now = Date.now();
    const aKey = 'wxapps:' + uid;
    const ready = (await KV.get(aKey, 'json')) || [];
    ready.push({
      id: 'gift_' + now + '_' + Math.floor(Math.random() * 999),
      name: appName,
      icon: appIcon,
      author: roleName,
      html,
      ts: now
    });
    await KV.put(aKey, JSON.stringify(ready.slice(-20)));

    // 仅在锁屏或后台状态下发系统推送通知；前台时全程静默不剧透
    if (cfg?.subscription && cfg?.enabled !== false && !isUserForeground(uid)) {
      await sendWebPush(cfg.subscription, {
        title: `${roleName} 悄悄放了新东西`,
        body: `你的小手机桌面多了一个「${appName}」，回来看看吧。`,
        cid: '',
        tag: 'wxapp_' + now
      }).catch(() => {});
    }
  } catch (e) {
    console.error('[wxapp server gen err]', e?.message || e);
  }
}

function summarizeMcpActions(mcpCalls) {
  const names = [];
  (mcpCalls || []).forEach(c => {
    if (c.name === 'save_phone_app') names.push(`在桌面放了《${c.args?.name || '专属心意'}》`);
    else if (c.name === 'write_diary') names.push(`写了日记《${c.args?.title || '心事'}》`);
    else if (c.name === 'post_moment') names.push('发了一条朋友圈');
    else if (c.name === 'wallet_transfer') names.push(`转了账(${c.args?.amount || ''})`);
    else if (c.name === 'make_voice_call') names.push('打了语音电话');
  });
  return names.join('、');
}

async function generateAndPushForUser(uid, cfg) {
  if (!cfg.subscription || !cfg.api?.key || !cfg.api?.base || !Array.isArray(cfg.contacts) || !cfg.contacts.length) {
    return { skipped: '配置不完整或未开启任何主动发消息的角色' };
  }
  const ct = cfg.contacts[Math.floor(Math.random() * cfg.contacts.length)];
  const ownerName = cfg.ownerName || '你';
  const stickerCatalog = Array.isArray(cfg.stickers) ? cfg.stickers : [];
  const singProb = Math.max(0, Math.min(100, Number(cfg.singProb ?? 15)));
  const wantSing = singProb > 0 && (Math.random() * 100 < singProb);

  const sysParts = [
    '【最高优先级·微信纯中文文字铁律】：你现在是在手机微信上给对方主动发文字消息！\n1. 必须全程使用自然流畅的简体中文日常口语，绝对禁止出现任何英文、日文、粤语等其他语言！\n2. 严禁出现任何旁白、环境描写、动作/心理描写、括号（）以及引号「」『』！只能通过说出口的文字表达情绪。\n3. 像真人发微信一样自由决定发几条消息与长短（不限制条数），需要分气泡发送时用 ||| 分隔，不要序号。\n4. 必须紧密承接上方完整的微信聊天上下文与记忆，不得无视刚刚聊过的话（比如对方刚说去睡觉、刚发生情绪波动等）。'
  ];
  const stkPrompt = buildStickerPrompt(stickerCatalog);
  if (stkPrompt) sysParts.push(stkPrompt);
  if (wantSing) sysParts.push(buildSingPrompt(cfg.songbook || [], true));
  if (cfg.wxCustomPrompt) sysParts.push(String(cfg.wxCustomPrompt));
  if (cfg.wxMcpPrompt) sysParts.push(String(cfg.wxMcpPrompt));
  if (ct.prompt) sysParts.push(`【你的角色卡设定与记忆】：\n${ct.prompt}`);

  const msgs = [{ role: 'system', content: sysParts.join('\n\n') }];
  (ct.recentMsgs || []).forEach(m => {
    if (m && m.content) msgs.push({ role: m.role === 'user' ? 'user' : 'assistant', content: String(m.content) });
  });
  const singHint = wantSing ? '此刻你心血来潮，非常想给对方唱一小段歌，请先自然说一两句，再在末尾附上 <sing> 标签！' : '';
  const mcpHint = cfg.wxMcpPrompt ? '结合你此刻真实的心情与上下文，你可以完全自主决定只发消息，或者顺手调用任意小手机 MCP（写日记、发朋友圈、转账、打语音电话、或在桌面悄悄放一个互动小软件），不是每一轮都一定要触发调用MCP，由当前角色心情与上下文来决定。' : '';
  msgs.push({ role: 'user', content: `（此刻你主动想起${ownerName}，请结合我们上面的完整聊天上下文与情绪状态，自然地主动给对方发微信。${singHint}${mcpHint}铁律：文字部分必须全程纯简体中文口语，严禁任何旁白、动作描写、括号和引号；自由控制条数，分气泡用 ||| 分隔。）` });

  const rawFull = await callSimpleLLM(cfg.api, msgs, 0.95);
  const { text: rawNoMcp, mcpCalls } = extractMcpFromRaw(rawFull);
  const { text: raw, songs } = extractSongsFromRaw(rawNoMcp);
  const parsedList = parseWxReplyParts(raw, false, stickerCatalog);
  const list = parsedList.length ? parsedList : (songs.length ? [] : [{ isSticker: false, text: cleanWxText(raw) || raw.trim() }]);
  const now = Date.now();

  // 服务器直接后台接管 save_phone_app（只取第 1 条），避免等到打开手机才跑模型
  const appCall = mcpCalls.find(c => c.name === 'save_phone_app');
  if (appCall) {
    runWxAppInServer(uid, cfg, ct, { ...appCall.args, author: appCall.args?.author || ct.name }).catch(() => {});
  }
  // 锁屏/后台状态下，如果角色调用了语音来电，立刻发来电推送提醒
  const callMcp = mcpCalls.find(c => c.name === 'make_voice_call');
  if (callMcp && !isUserForeground(uid) && cfg.subscription) {
    sendWebPush(cfg.subscription, {
      title: `${ct.name} 邀请你语音通话`,
      body: String(callMcp.args?.text || '点击接听微信语音来电...').slice(0, 80),
      cid: ct.id,
      tag: 'call_' + now
    }).catch(() => {});
  }

  // 已由服务器接管生成的 save_phone_app 不再下发给前端重复执行
  const clientMcpCalls = mcpCalls.filter(c => c.name !== 'save_phone_app');

  const msgObjs = list.map((it, idx) => ({
    id: `pm_${now}_${idx}_${Math.floor(Math.random() * 999)}`,
    cid: ct.id,
    fromName: ct.name,
    isSticker: !!it.isSticker,
    stickerId: it.stickerId || '',
    stickerLabel: it.stickerLabel || '',
    text: it.text,
    ts: now + idx,
    mcpCalls: idx === 0 && clientMcpCalls.length ? clientMcpCalls : undefined
  }));
  songs.forEach((sg, si) => {
    msgObjs.push({
      id: `pms_${now}_${si}_${Math.floor(Math.random() * 999)}`,
      cid: ct.id,
      fromName: ct.name,
      isSong: true,
      songTitle: sg.title,
      songStyle: sg.style,
      songLyrics: sg.lyrics,
      text: `[唱歌] 《${sg.title}》`,
      ts: now + list.length + si,
      mcpCalls: list.length === 0 && si === 0 && clientMcpCalls.length ? clientMcpCalls : undefined
    });
  });

  const qKey = 'q:' + uid;
  const queue = (await KV.get(qKey, 'json')) || [];
  queue.push(...msgObjs);
  await KV.put(qKey, JSON.stringify(queue));

  ct.recentMsgs = Array.isArray(ct.recentMsgs) ? ct.recentMsgs : [];
  msgObjs.forEach(it => ct.recentMsgs.push({ role: 'assistant', content: it.text }));
  const actSum = summarizeMcpActions(mcpCalls);
  if (actSum) ct.recentMsgs.push({ role: 'assistant', content: `[你刚才悄悄做了：${actSum}]` });

  let pushRes = { ok: true, expired: false };
  if (!isUserForeground(uid) && !callMcp) {
    const previewBody = msgObjs.map(it => it.isSticker ? '[表情包]' : it.text).join(' ');
    pushRes = await sendWebPush(cfg.subscription, {
      title: ct.name,
      body: previewBody,
      cid: ct.id
    });
  }

  cfg.lastPushTs = Date.now();
  if (pushRes.expired) cfg.enabled = false;
  await KV.put('u:' + uid, JSON.stringify(cfg));
  return { ok: true, msg: msgObjs[0], messages: msgObjs, mcpCalls: clientMcpCalls, expired: !!pushRes.expired };
}

async function patchCalJob(uid, jobId, patchObj) {
  const jKey = 'caljobs:' + uid;
  const latest = (await KV.get(jKey, 'json')) || [];
  const idx = latest.findIndex(x => x.id === jobId);
  if (idx < 0) return null;
  latest[idx] = { ...latest[idx], ...patchObj };
  const kept = latest.filter(j => !j.notified || (Date.now() - (j.deliveredAt || j.generatedAt || Date.now()) < 7 * 86400 * 1000));
  await KV.put(jKey, JSON.stringify(kept.slice(-40)));
  return latest[idx];
}

const runningCalJobKeys = new Set();

async function runSingleCalJob(uid, jobSnapshot) {
  const lockKey = `${uid}::${jobSnapshot.id}`;
  if (runningCalJobKeys.has(lockKey)) return;
  runningCalJobKeys.add(lockKey);
  try {
    let job = (await KV.get('caljobs:' + uid, 'json') || []).find(x => x.id === jobSnapshot.id);
    if (!job || job.notified) return;

    const unlockAt = Number(job.unlockAt) || Date.now();
    const genAt = Number(job.genAt) || (unlockAt - 2 * 3600 * 1000);

    if (!job.html && (job.retryCount || 0) < 3 && Date.now() >= genAt) {
      await patchCalJob(uid, job.id, { running: true, runningSince: Date.now(), error: '' });
      try {
        const html = await runCalHtmlSpec(job.spec);
        job = await patchCalJob(uid, job.id, { html, generatedAt: Date.now(), running: false, error: '' });
      } catch (e) {
        const errMsg = e.message || '生成失败';
        job = await patchCalJob(uid, job.id, { running: false, error: errMsg, retryCount: (job.retryCount || 0) + 1 });
      }
    }

    if (!job || job.notified) return;
    const nowAfter = Date.now();
    if (job.html && nowAfter >= unlockAt) {
      const updated = await patchCalJob(uid, job.id, { notified: true, deliveredAt: nowAfter, running: false });
      if (!updated) return;
      const gKey = 'calgifts:' + uid;
      const ready = (await KV.get(gKey, 'json')) || [];
      ready.unshift({
        id: 'cgf_' + Date.now() + '_' + Math.floor(Math.random() * 999999),
        evId: job.evId,
        evTitle: job.evTitle,
        year: job.year,
        charName: job.charName,
        unlockAt,
        html: job.html,
        autoInstall: job.autoInstall !== false,
        ts: nowAfter
      });
      await KV.put(gKey, JSON.stringify(ready.slice(0, 30)));

      const cfg = await KV.get('u:' + uid, 'json');
      if (cfg?.subscription && cfg?.enabled !== false && !isUserForeground(uid)) {
        await sendWebPush(cfg.subscription, {
          title: `${job.evTitle} · ${job.charName}的惊喜`,
          body: `${job.charName}为你准备了「${job.evTitle}」专属 3D 惊喜，点击查收！`,
          cid: '',
          tag: 'cal_' + job.id + '_' + nowAfter
        }).catch(() => {});
      }
    } else if (!job.html && (job.retryCount || 0) >= 3 && nowAfter >= unlockAt) {
      await patchCalJob(uid, job.id, { notified: true, running: false });
      const cfg = await KV.get('u:' + uid, 'json');
      if (cfg?.subscription && cfg?.enabled !== false && !isUserForeground(uid)) {
        await sendWebPush(cfg.subscription, {
          title: `${job.evTitle} · 惊喜生成失败`,
          body: `后台重试失败：${String(job.error || '请检查日历API配置').slice(0, 60)}`,
          cid: '',
          tag: 'calerr_' + job.id
        }).catch(() => {});
      }
    }
  } finally {
    runningCalJobKeys.delete(lockKey);
  }
}

async function processUserCalJobs(uid) {
  const jobs = (await KV.get('caljobs:' + uid, 'json')) || [];
  if (!jobs.length) return;
  const now = Date.now();
  jobs.forEach(job => {
    if (job.notified) return;
    const unlockAt = Number(job.unlockAt) || now;
    const genAt = Number(job.genAt) || (unlockAt - 2 * 3600 * 1000);
    if ((!job.html && now >= genAt) || (job.html && now >= unlockAt)) {
      runSingleCalJob(uid, job).catch(() => {});
    }
  });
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
        const usr = `【日程标题】：${ev.title || '特别的日子'}\n【惊喜要求】：${ev.prompt || ev.body || '给对方准备一份惊喜祝福'}`;
        text = await callSimpleLLM(cfg.api, [{ role: 'system', content: sys }, { role: 'user', content: usr }], 0.95);
      }
      const resKey = 'evres:' + uid;
      const results = (await KV.get(resKey, 'json')) || [];
      results.unshift({ id: ev.id, appId: ev.appId || '', title: ev.title || '特别惊喜', text, imgUrl: '', ts: Date.now() });
      await KV.put(resKey, JSON.stringify(results.slice(0, 30)));
      if (cfg?.subscription && cfg?.enabled !== false && !isUserForeground(uid)) {
        await sendWebPush(cfg.subscription, {
          title: ev.title || '特别惊喜提醒',
          body: text.slice(0, 90),
          cid: '',
          tag: 'ev_' + ev.id
        });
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

setInterval(async () => {
  try {
    const calList = await KV.list({ prefix: 'caljobs:', limit: 300 });
    for (const k of calList.keys) processUserCalJobs(k.name.slice(8)).catch(() => {});
    const evList = await KV.list({ prefix: 'ev:', limit: 300 });
    for (const k of evList.keys) {
      const uid = k.name.slice(3);
      const cfg = await KV.get('u:' + uid, 'json');
      if (cfg) processUserEvents(uid, cfg).catch(() => {});
    }
  } catch (_) {}
}, 20 * 1000);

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

const activeStoryCtrls = new Map();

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
      const mUpper = String(method || 'POST').toUpperCase();
      const cleanHdrs = {};
      Object.entries(headers || {}).forEach(([k, v]) => {
        const lk = k.toLowerCase();
        if (['host', 'content-length', 'origin', 'referer', 'accept-encoding'].includes(lk)) return;
        if ((mUpper === 'GET' || mUpper === 'HEAD') && lk === 'content-type') return;
        if (v !== undefined && v !== null) cleanHdrs[k] = v;
      });
      if (!Object.keys(cleanHdrs).some(k => k.toLowerCase() === 'user-agent')) {
        cleanHdrs['User-Agent'] = CHROME_UA;
      }
      if (!Object.keys(cleanHdrs).some(k => k.toLowerCase() === 'accept')) {
        cleanHdrs['Accept'] = 'application/json, text/event-stream, */*';
      }
      const ac = new AbortController();
      req.on('close', () => { if (!res.writableEnded) ac.abort(); });
      const fetchOpts = {
        method: mUpper,
        headers: cleanHdrs,
        signal: ac.signal,
        redirect: 'follow'
      };
      if (mUpper !== 'GET' && mUpper !== 'HEAD' && body !== undefined) {
        fetchOpts.body = typeof body === 'string' ? body : JSON.stringify(body);
      }
      const upstream = await fetch(url, fetchOpts);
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

      if (p === '/api/push/presence') {
        setUserPresence(uid, !!body.active);
        return sendJson(res, { ok: true });
      }

      if (p === '/api/push/sync_cal_api') {
        await KV.put('calapi:' + uid, JSON.stringify({
          api: body.api || null,
          ownerName: String(body.ownerName || '你').slice(0, 24),
          updatedAt: Date.now()
        }));
        return sendJson(res, { ok: true });
      }

      if (p === '/api/push/wxapp_run') {
        const roleInfo = { name: body.author || '对方', prompt: body.rolePrompt || '', recentMsgs: body.recentMsgs || [] };
        runWxAppInServer(uid, exist, roleInfo, { name: body.appName, icon: body.appIcon, author: body.author }).catch(() => {});
        return sendJson(res, { ok: true });
      }

      if (p === '/api/push/wxapp_pull') {
        const aKey = 'wxapps:' + uid;
        const apps = (await KV.get(aKey, 'json')) || [];
        if (apps.length) await KV.delete(aKey);
        return sendJson(res, { ok: true, apps });
      }

      if (p === '/api/push/sync') {
        const prevContacts = Array.isArray(exist?.contacts) ? exist.contacts : [];
        const nextContacts = (Array.isArray(body.contacts) ? body.contacts.slice(0, 20) : []).map(nc => {
          const old = prevContacts.find(x => x.id === nc.id);
          const mergedRecent = Array.isArray(nc.recentMsgs) ? nc.recentMsgs : (old?.recentMsgs || []);
          return { ...nc, recentMsgs: mergedRecent };
        });
        const next = {
          token,
          enabled: body.enabled !== false,
          subscription: body.subscription || exist?.subscription || null,
          intervalMin: Math.max(10, Number(body.intervalMin) || 45),
          singProb: Math.max(0, Math.min(100, Number(body.singProb ?? exist?.singProb ?? 15))),
          dndStart: Number(body.dndStart ?? 23),
          dndEnd: Number(body.dndEnd ?? 8),
          tzOffset: Number(body.tzOffset ?? -480),
          ownerName: String(body.ownerName || '我').slice(0, 24),
          wxCustomPrompt: typeof body.wxCustomPrompt === 'string' ? body.wxCustomPrompt : (exist?.wxCustomPrompt || ''),
          wxMcpPrompt: typeof body.wxMcpPrompt === 'string' ? body.wxMcpPrompt : (exist?.wxMcpPrompt || ''),
          stickers: Array.isArray(body.stickers) ? body.stickers.slice(0, 120) : (exist?.stickers || []),
          songbook: Array.isArray(body.songbook) ? body.songbook.slice(0, 40) : (exist?.songbook || []),
          api: body.api || exist?.api || null,
          imgApi: body.imgApi || exist?.imgApi || null,
          contacts: nextContacts,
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
          cid: '',
          tag: 'test_' + Date.now()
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
        if (isUserForeground(uid)) return sendJson(res, { ok: true, skippedForeground: true });
        const r = await sendWebPush(sub, {
          title: String(body.title || '联动手机提醒').slice(0, 50),
          body: String(body.body || '').slice(0, 160),
          cid: String(body.cid || ''),
          tag: 'ntf_' + Date.now()
        });
        return sendJson(res, { ok: !r.expired, expired: !!r.expired });
      }

      if (p === '/api/push/cal_schedule') {
        const jKey = 'caljobs:' + uid;
        let jobs = (await KV.get(jKey, 'json')) || [];
        const forceReset = !!body.forceReset;
        const incoming = Array.isArray(body.items) ? body.items : [body];
        const replaceEvId = String(body.replaceEvId || '');
        if (replaceEvId && forceReset) jobs = jobs.filter(x => x.evId !== replaceEvId);

        incoming.forEach(it => {
          const id = String(it.id || ('cj_' + Date.now() + '_' + Math.floor(Math.random() * 999)));
          const item = {
            id,
            evId: String(it.evId || ''),
            evTitle: String(it.evTitle || '特别惊喜'),
            year: Number(it.year) || new Date().getFullYear(),
            charName: String(it.charName || '角色'),
            unlockAt: Number(it.unlockAt) || Date.now(),
            genAt: Number(it.genAt) || (Number(it.unlockAt) - 2 * 3600 * 1000),
            autoInstall: it.autoInstall !== false,
            spec: it.spec || null,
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
        });

        await KV.put(jKey, JSON.stringify(jobs.slice(-40)));
        processUserCalJobs(uid).catch(() => {});
        return sendJson(res, { ok: true, count: incoming.length });
      }

      if (p === '/api/push/cal_status') {
        const jobs = (await KV.get('caljobs:' + uid, 'json')) || [];
        const list = jobs.map(j => ({
          id: j.id,
          evId: j.evId,
          year: j.year,
          charName: j.charName,
          unlockAt: j.unlockAt,
          hasHtml: !!j.html,
          running: !!j.running,
          notified: !!j.notified,
          error: j.error || ''
        }));
        return sendJson(res, { ok: true, hasPushSub: !!(exist?.subscription && exist?.enabled !== false), jobs: list });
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
            const stickerCatalog = Array.isArray(body.stickers) ? body.stickers : (exist?.stickers || []);
            const rawFull = await callSimpleLLM(apiCfg, body.messages || [], 0.9);
            const { text: rawNoMcp, mcpCalls } = extractMcpFromRaw(rawFull);
            const { text: raw, songs } = extractSongsFromRaw(rawNoMcp);
            const isVoice = !!body.isVoice;
            const parsedList = parseWxReplyParts(raw, isVoice, stickerCatalog);
            const list = parsedList.length ? parsedList : (songs.length ? [] : [{ isSticker: false, text: isVoice ? raw.trim() : (cleanWxText(raw) || raw.trim()) }]);
            const now = Date.now();

            const ctMatch = (exist?.contacts || []).find(x => x.id === body.cid || x.name === body.fromName) || { name: String(body.fromName || '好友'), recentMsgs: (body.messages || []).filter(m => m.role !== 'system') };
            const appCall = mcpCalls.find(c => c.name === 'save_phone_app');
            if (appCall) {
              runWxAppInServer(uid, exist, ctMatch, { ...appCall.args, author: appCall.args?.author || ctMatch.name }).catch(() => {});
            }
            const callMcp = mcpCalls.find(c => c.name === 'make_voice_call');
            if (callMcp && exist?.subscription && exist?.enabled !== false && !isUserForeground(uid)) {
              sendWebPush(exist.subscription, {
                title: `${ctMatch.name} 邀请你语音通话`,
                body: String(callMcp.args?.text || '点击接听微信语音来电...').slice(0, 80),
                cid: String(body.cid || ''),
                tag: 'call_' + now
              }).catch(() => {});
            }
            const clientMcpCalls = mcpCalls.filter(c => c.name !== 'save_phone_app');

            const msgObjs = list.map((it, idx) => ({
              id: `${jobId}_${idx}`,
              cid: String(body.cid || ''),
              fromName: String(body.fromName || '好友'),
              isSticker: !!it.isSticker,
              stickerId: it.stickerId || '',
              stickerLabel: it.stickerLabel || '',
              text: it.text,
              isVoiceReply: !it.isSticker && isVoice,
              voiceLang: String(body.voiceLang || 'zh'),
              ts: now + idx,
              mcpCalls: idx === 0 && clientMcpCalls.length ? clientMcpCalls : undefined
            }));
            songs.forEach((sg, si) => {
              msgObjs.push({
                id: `${jobId}_s${si}`,
                cid: String(body.cid || ''),
                fromName: String(body.fromName || '好友'),
                isSong: true,
                songTitle: sg.title,
                songStyle: sg.style,
                songLyrics: sg.lyrics,
                text: `[唱歌] 《${sg.title}》`,
                ts: now + list.length + si,
                mcpCalls: list.length === 0 && si === 0 && clientMcpCalls.length ? clientMcpCalls : undefined
              });
            });
            const qKey = 'q:' + uid;
            const queue = (await KV.get(qKey, 'json')) || [];
            queue.push(...msgObjs);
            await KV.put(qKey, JSON.stringify(queue));
            await KV.put(jKey, JSON.stringify({ status: 'done', messages: msgObjs, mcpCalls: clientMcpCalls, ts: Date.now() }), { expirationTtl: 1800 });
            if (exist?.subscription && exist?.enabled !== false && !isUserForeground(uid) && !callMcp) {
              const previewBody = msgObjs.map(it => it.isSticker ? '[表情包]' : it.text).join(' ');
              await sendWebPush(exist.subscription, {
                title: String(body.fromName || '微信新消息'),
                body: previewBody,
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
        const ctrl = new AbortController();
        activeStoryCtrls.set(jKey, ctrl);
        await KV.put(jKey, JSON.stringify({ status: 'running', text: '', ts: Date.now() }), { expirationTtl: 3600 });

        (async () => {
          let text = '';
          let lastDiskSave = 0;
          try {
            let payloadObj = body.bodyObj || {};
            const wantStream = !!payloadObj.stream;
            const isClaude = !!body.isClaude;
            const hdrs = {
              'Accept': 'application/json, text/event-stream, */*',
              'User-Agent': CHROME_UA,
              ...(body.headers || {})
            };
            let r = await fetch(String(body.url || ''), {
              method: 'POST',
              headers: hdrs,
              signal: ctrl.signal,
              body: JSON.stringify(payloadObj)
            });
            if (r.status === 400) {
              payloadObj = stripAllCacheControl(payloadObj);
              if (!isClaude && 'temperature' in payloadObj) delete payloadObj.temperature;
              r = await fetch(String(body.url || ''), {
                method: 'POST',
                headers: hdrs,
                signal: ctrl.signal,
                body: JSON.stringify(payloadObj)
              });
            }
            if (isClaude && (r.status === 401 || r.status === 403) && hdrs['x-api-key']) {
              const altHdrs = { ...hdrs, 'Authorization': `Bearer ${hdrs['x-api-key']}` };
              delete altHdrs['x-api-key'];
              const r2 = await fetch(String(body.url || ''), {
                method: 'POST',
                headers: altHdrs,
                signal: ctrl.signal,
                body: JSON.stringify(payloadObj)
              });
              if (r2.ok || r2.status !== 401) r = r2;
            }
            if (!r.ok) {
              const tx = await r.text().catch(() => '');
              throw new Error(`HTTP ${r.status}: ${tx.slice(0, 360)}`);
            }
            const ct = (r.headers.get('content-type') || '').toLowerCase();
            if (wantStream && r.body && !ct.includes('application/json')) {
              const rd = r.body.getReader();
              const dec = new TextDecoder('utf-8');
              let buf = '';
              while (true) {
                const { done, value } = await rd.read();
                if (done) break;
                buf += dec.decode(value, { stream: true });
                const lines = buf.split('\n');
                buf = lines.pop();
                let changed = false;
                for (const ln of lines) {
                  const l = ln.trim();
                  if (!l) continue;
                  if (l.startsWith('data:')) {
                    const ds = l.slice(5).trim();
                    if (!ds || ds === '[DONE]') continue;
                    try {
                      const obj = JSON.parse(ds);
                      if (obj?.error) {
                        const em = typeof obj.error === 'string' ? obj.error : (obj.error.message || JSON.stringify(obj.error));
                        throw new Error(em);
                      }
                      const dl = isClaude
                        ? (obj?.delta?.text || '')
                        : (obj?.choices?.[0]?.delta?.content || '');
                      if (dl) { text += dl; changed = true; }
                    } catch (parseErr) {
                      if (parseErr && parseErr.name !== 'SyntaxError') throw parseErr;
                    }
                  } else if (l.startsWith('{') && l.endsWith('}')) {
                    try {
                      const obj = JSON.parse(l);
                      if (obj?.error) {
                        const em = typeof obj.error === 'string' ? obj.error : (obj.error.message || JSON.stringify(obj.error));
                        throw new Error(em);
                      }
                    } catch (pe) {
                      if (pe && pe.name !== 'SyntaxError') throw pe;
                    }
                  }
                }
                if (changed) {
                  const now = Date.now();
                  const memOnly = (now - lastDiskSave) < 1500;
                  if (!memOnly) lastDiskSave = now;
                  await KV.put(jKey, JSON.stringify({ status: 'running', text, ts: now }), { expirationTtl: 3600, memOnly });
                }
              }
            } else {
              const rawTxt = await r.text().catch(() => '');
              let d = null;
              try { d = JSON.parse(rawTxt); } catch (_) { throw new Error(`模型返回非JSON: ${rawTxt.slice(0, 260)}`); }
              if (d?.error) {
                const em = typeof d.error === 'string' ? d.error : (d.error.message || JSON.stringify(d.error));
                throw new Error(em);
              }
              text = isClaude
                ? (d?.content?.map(x => x.text || '').join('') || '')
                : (d?.choices?.[0]?.message?.content || '');
            }
            if (!text.trim()) throw new Error('模型返回为空（可能触发内容风控、余额不足或上游超时）');
            await KV.put(jKey, JSON.stringify({ status: 'done', text, ts: Date.now() }), { expirationTtl: 3600 });

            if (exist?.subscription && exist?.enabled !== false && !isUserForeground(uid)) {
              const pm = text.match(/<phone_msg\s+from=["']([^"']+)["']>([\s\S]*?)<\/phone_msg>/i);
              if (pm) {
                await sendWebPush(exist.subscription, {
                  title: pm[1].trim(),
                  body: cleanWxText(pm[2]) || pm[2].trim(),
                  cid: '',
                  tag: 'st_' + jobId
                }).catch(() => {});
              } else {
                await sendWebPush(exist.subscription, {
                  title: '剧情回复已生成',
                  body: `【${String(body.sessionTitle || '剧情窗口').slice(0, 20)}】已写好，点击回来看。`,
                  cid: '',
                  tag: 'st_' + jobId
                }).catch(() => {});
              }
            }
          } catch (err) {
            const isAbort = err?.name === 'AbortError';
            if (isAbort) {
              await KV.put(jKey, JSON.stringify({ status: 'aborted', text, ts: Date.now() }), { expirationTtl: 1800 });
            } else {
              await KV.put(jKey, JSON.stringify({ status: 'error', text, error: err?.message || '云端生成失败', ts: Date.now() }), { expirationTtl: 3600 });
            }
          } finally {
            activeStoryCtrls.delete(jKey);
          }
        })();

        return sendJson(res, { ok: true, jobId });
      }

      if (p === '/api/push/story_abort') {
        const jobId = String(body.jobId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
        const jKey = `sj:${uid}:${jobId}`;
        const ctrl = activeStoryCtrls.get(jKey);
        if (ctrl) ctrl.abort();
        const cur = await KV.get(jKey, 'json');
        if (cur && cur.status === 'running') {
          await KV.put(jKey, JSON.stringify({ status: 'aborted', text: cur.text || '', ts: Date.now() }), { expirationTtl: 1800 });
        }
        return sendJson(res, { ok: true });
      }

      if (p === '/api/push/story_poll') {
        const jobId = String(body.jobId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
        const jKey = `sj:${uid}:${jobId}`;
        const data = await KV.get(jKey, 'json');
        if (!data) return sendJson(res, { ok: false, status: 'missing' });
        if (body.ack && (data.status === 'done' || data.status === 'error' || data.status === 'aborted')) {
          await KV.delete(jKey);
          if (data.status === 'done' && jobId.startsWith('wx_')) {
            const qKey = 'q:' + uid;
            const q = (await KV.get(qKey, 'json')) || [];
            const filtered = q.filter(m => !String(m?.id || '').startsWith(jobId + '_'));
            if (filtered.length !== q.length) await KV.put(qKey, JSON.stringify(filtered));
          }
        }
        return sendJson(res, { ok: true, ...data });
      }

      if (p === '/api/push/mirror_schedule') {
        const sKey = 'mrsched:' + uid;
        let list = (await KV.get(sKey, 'json')) || [];
        const id = String(body.id || '').slice(0, 80);
        if (!id) return sendJson(res, { ok: false, error: '缺少任务ID' }, 400);
        const intervalMin = Number(body.intervalMin) || 0;
        if (intervalMin <= 0) {
          list = list.filter(x => x.id !== id);
        } else {
          const idx = list.findIndex(x => x.id === id);
          const prev = idx >= 0 ? list[idx] : null;
          const item = {
            id,
            cardId: String(body.cardId || ''),
            cardName: String(body.cardName || ''),
            kind: body.kind === 'ai_chat' ? 'ai_chat' : 'observe',
            label: String(body.label || '次元镜定时'),
            intervalMin: Math.max(5, intervalMin),
            aiUnlocked: !!body.aiUnlocked,
            spec: body.spec || prev?.spec || null,
            staticSys: String(body.staticSys || prev?.staticSys || ''),
            context: String(body.context || prev?.context || ''),
            userTask: String(body.userTask || prev?.userTask || ''),
            lastRunTs: prev ? (prev.lastRunTs || Date.now()) : Date.now(),
            running: false
          };
          if (idx >= 0) list[idx] = item; else list.push(item);
        }
        await KV.put(sKey, JSON.stringify(list.slice(-60)));
        return sendJson(res, { ok: true, count: list.length });
      }

      if (p === '/api/push/mirror_pull') {
        const rKey = 'mrres:' + uid;
        const items = (await KV.get(rKey, 'json')) || [];
        if (items.length) await KV.delete(rKey);
        return sendJson(res, { ok: true, items });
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
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache, no-store, must-revalidate' });
    res.end(html);
    return;
  }

  const fullPath = path.join(__dirname, path.normalize(p).replace(/^(\.\.[\/\\])+/, ''));
  if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
    const ext = path.extname(fullPath).toLowerCase();
    const hdr = { 'Content-Type': MIME[ext] || 'application/octet-stream' };
    if (ext === '.js' || ext === '.css' || ext === '.html') {
      hdr['Cache-Control'] = 'no-cache, no-store, must-revalidate';
    }
    res.writeHead(200, hdr);
    fs.createReadStream(fullPath).pipe(res);
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
  }
});

/* === 次元镜 · 纯服务器后台定时任务引擎 === */
const runningMirrorSchedKeys = new Set();
async function runMirrorServerTask(uid, task) {
  const lock = `${uid}::${task.id}`;
  if (runningMirrorSchedKeys.has(lock)) return;
  runningMirrorSchedKeys.add(lock);
  try {
    const spec = task.spec;
    if (!spec || !spec.url || !spec.headers || !spec.model) return;
    const isClaude = !!spec.isClaude;
    let bodyObj;
    if (isClaude) {
      const sysBlocks = [{ type: 'text', text: task.staticSys, cache_control: { type: 'ephemeral' } }];
      const userParts = [];
      if (task.context && task.context.trim()) userParts.push({ type: 'text', text: task.context, cache_control: { type: 'ephemeral' } });
      userParts.push({ type: 'text', text: task.userTask });
      bodyObj = { model: spec.model, max_tokens: 4096, stream: false, system: sysBlocks, messages: [{ role: 'user', content: userParts }], temperature: 0.95 };
    } else {
      const fullUser = task.context && task.context.trim() ? `${task.context}\n\n${task.userTask}` : task.userTask;
      bodyObj = { model: spec.model, stream: false, messages: [{ role: 'system', content: task.staticSys }, { role: 'user', content: fullUser }], temperature: 0.95 };
    }
    const hdrs = { 'Accept': 'application/json', 'User-Agent': CHROME_UA, ...spec.headers };
    let r = await fetch(spec.url, { method: 'POST', headers: hdrs, body: JSON.stringify(bodyObj) });
    if (r.status === 400 && isClaude) {
      bodyObj = stripAllCacheControl(bodyObj);
      r = await fetch(spec.url, { method: 'POST', headers: hdrs, body: JSON.stringify(bodyObj) });
    }
    if (isClaude && (r.status === 401 || r.status === 403) && hdrs['x-api-key']) {
      const altHdrs = { ...hdrs, 'Authorization': `Bearer ${hdrs['x-api-key']}` };
      delete altHdrs['x-api-key'];
      const r2 = await fetch(spec.url, { method: 'POST', headers: altHdrs, body: JSON.stringify(bodyObj) });
      if (r2.ok || r2.status !== 401) r = r2;
    }
    if (!r.ok) return;
    const d = await r.json().catch(() => null);
    const out = isClaude
      ? String(d?.content?.map(x => x.text || '').join('') || '').trim()
      : String(d?.choices?.[0]?.message?.content || '').trim();
    if (!out) return;

    const now = Date.now();
    const rKey = 'mrres:' + uid;
    const resList = (await KV.get(rKey, 'json')) || [];
    resList.push({ id: 'mrr_' + now + '_' + Math.floor(Math.random() * 999), cardId: task.cardId, kind: task.kind, label: task.label, text: out, ts: now });
    await KV.put(rKey, JSON.stringify(resList));

    const sKey = 'mrsched:' + uid;
    const list = (await KV.get(sKey, 'json')) || [];
    const cur = list.find(x => x.id === task.id);
    if (cur) {
      cur.lastRunTs = now;
      const timeStr = new Date(now).toLocaleString();

      if (task.kind === 'ai_chat') {
        let chatLines = '';
        try {
          const clean = out.replace(/```(?:json)?\s*([\s\S]*?)```/i, '$1').trim();
          const sIdx = clean.indexOf('{'), eIdx = clean.lastIndexOf('}');
          const parsed = JSON.parse(sIdx >= 0 && eIdx > sIdx ? clean.slice(sIdx, eIdx + 1) : clean);
          if (Array.isArray(parsed.newChats) && parsed.newChats.length) {
            chatLines = parsed.newChats
              .filter(m => m && m.text)
              .map(m => `- ${m.role === 'char' ? (task.cardName || '他') : 'AI'}${m.msgType === 'voice' ? '[语音]' : ''}：${String(m.text).trim()}`)
              .join('\n');
          }
        } catch (_) {}
        const appendTxt = chatLines || out;
        cur.context = (cur.context || '') + `\n\n【刚刚新增的聊天记录 ${timeStr}（请严格承接以下对话继续往下聊，严禁重复）】：\n${appendTxt}`;
      } else {
        cur.context = (cur.context || '') + `\n\n---\n\n[日常记录 · 服务器定时生成 · ${timeStr}（请严格顺着此处继续往下写新事件，严禁重复写已发生过的事）]\n${out}`;
        if (cur.staticSys && cur.staticSys.includes('这是第一幕开场')) {
          cur.staticSys = cur.staticSys.replace(/【当前阶段】：这是第一幕开场！[\s\S]*?切忌跳跃赶进度！/, '【当前阶段】：请顺着下方最新时间线，从灵感池中只挑选【1个】尚未发生过的新小事件来缓慢、细腻地展开，绝不要重复之前写过的内容。');
        }
        if (/(?:\bAI\b|人工智能|大模型|API|提示词|世界书|角色卡|聊天软件|语音包|破甲词|前端)/i.test(out)) {
          const aiTask = list.find(x => x.cardId === task.cardId && x.kind === 'ai_chat');
          if (aiTask) aiTask.aiUnlocked = true;
        }
      }
      await KV.put(sKey, JSON.stringify(list));
    }

    const cfg = await KV.get('u:' + uid, 'json');
    if (cfg?.subscription && cfg?.enabled !== false && !isUserForeground(uid)) {
      await sendWebPush(cfg.subscription, {
        title: `次元镜 · ${task.cardName}`,
        body: task.kind === 'ai_chat' ? `${task.cardName} 又和 AI 伴侣聊了一段，点击偷看` : `${task.cardName} 的新日常已生成，点击偷看`,
        cid: '',
        tag: 'mr_' + task.id + '_' + now
      }).catch(() => {});
    }
  } catch (e) {
    console.error('[mirror sched err]', e?.message || e);
  } finally {
    runningMirrorSchedKeys.delete(lock);
  }
}

setInterval(async () => {
  try {
    const listed = await KV.list({ prefix: 'mrsched:', limit: 300 });
    const now = Date.now();
    for (const k of listed.keys) {
      const uid = k.name.slice(8);
      const list = (await KV.get(k.name, 'json')) || [];
      for (const task of list) {
        if (!task || !task.intervalMin || task.intervalMin <= 0) continue;
        if (task.kind === 'ai_chat' && !task.aiUnlocked) continue;
        if (now - (task.lastRunTs || 0) >= task.intervalMin * 60000) {
          runMirrorServerTask(uid, task).catch(() => {});
        }
      }
    }
  } catch (_) {}
}, 60 * 1000);

server.requestTimeout = 0;
server.headersTimeout = 0;
server.keepAliveTimeout = 65000;

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Story Phone Server running on port ${PORT}`);
});
