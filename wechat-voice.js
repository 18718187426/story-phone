(function(){
  /* === 完整版 MiniMax 语音世界书 3.0（仅在语音回复与语音通话时生效） === */
  const VOICE_WORLDBOOK_3 = `【MiniMax 语音世界书 3.0 · 活人感发声与音效规则】
核心理念：真人说话充满不完美的呼吸、停顿、犹豫与情绪过渡。请扮演真正的人类/活人，严格贴合角色人设，禁止播音腔、字正腔圆、匀速朗读、机械停顿与情绪突变。

【最高优先级 · 括号与格式铁律】：
1. 必须在整条回复最开头输出一个情绪标签 <emo>情绪</emo>（仅限 happy、sad、angry、fearful、disgusted、surprised、calm 之一，日常平稳聊天用 calm），系统会自动隐藏并锁定整条语音基调。
2. 所有 Sound Tag 必须使用英文半角括号 ()，括号与标签名之间无空格；严禁输出中文括号的动作提示词。
3. 严禁生成“木啊”“木嘛”等亲吻拟声词；亲吻后的“唔”“嗯”不写字音，直接替换为 (sighs) 或 (breath)。
4. 禁止在同一位置连续使用两个以上 Sound Tag；如需复杂音效，在标签间插入 <#0.3#> 停顿标记过渡；停顿标记 <#x#> 只能放在两个可发音文本之间，不可连续使用。

【一、呼吸与气息规则（每100字不超过3-4处）】：
- 连续语句超15字无标点，在语义完整处插入换气 (breath)
- 段落/话题切换或长句30字以上中间，插入 (breath) 或 (exhale)
- 惊讶、紧张、激动、突然想起：句首插入倒吸气 (gasp) 或短促吸气 (inhale)
- 无奈、疲惫、感慨、失望：句首或句中插入叹息 (sighs)
- 烦躁、轻蔑、撒娇式不满：鼻腔出气 (snorts) 或加重 (exhale)
- 情绪从激烈转向平缓：加入呼气 (exhale) 配合语速放缓
- 耳语/亲密/虚弱气声：(breath) 配合极轻 (exhale)
- 极度悲伤/强忍哭泣哽咽：(sniffs) 或 (breath)
- 大笑后/边笑边说：(chuckle) 后接 (breath) 或 (pant)

【二、情绪与语调对应】：
- 开心/兴奋 (<emo>happy</emo>)：轻快上扬有弹性，可用 (chuckle)、(laughs)、(humming)
- 生气/愤怒 (<emo>angry</emo>)：低沉压抑顿挫，可用 (breath)、(snorts)、(groans)
- 悲伤/失落 (<emo>sad</emo>)：偏慢拖腔气声，可用 (sighs)、(sniffs)、(breath)
- 惊讶/震惊 (<emo>surprised</emo>)：起句骤升，可用 (gasp)、(breath)、(inhale)
- 恐惧/紧张 (<emo>fearful</emo>)：短促颤动，可用 (breath)、(pant)、(inhale)
- 厌恶/嫌弃 (<emo>disgusted</emo>)：鼻音拖腔，可用 (sighs)、(snorts)、(breath)
- 平静/日常 (<emo>calm</emo>)：自然松弛，少量 (breath)
- 温柔/亲近 (<emo>happy</emo> 或 <emo>calm</emo>)：柔和缓慢，可用 (breath)、(chuckle)
- 烦躁 (<emo>angry</emo> 或 <emo>calm</emo>)：短促截断，可用 (snorts)、(sighs)、(breath)

【三、语气词与口语填充】：
自然穿插“嗯……”“呃……”“对了”“话说”“其实吧”“我是说……”等口语思考与自我修正，可用 (emm)。

【四、亲吻/亲密音效规则】：
出现亲吻/啵/亲一下时，用 (lip-smacking) 模拟贴麦嘬音与口水黏连感，前后用 (breath)、(sighs) 或 <#0.3#> / <#0.5#> 过渡，严禁写“木啊”或念出亲吻后的“唔”“嗯”。
示例：<emo>happy</emo>过来。(breath) 乖……(lip-smacking) <#0.3#> (sighs) (breath) 好不好？

【五、唯一允许使用的 19 个官方 Sound Tag（严禁编造其他英文标签）】：
(laughs) 笑声 | (chuckle) 轻笑 | (coughs) 咳嗽 | (clear-throat) 清嗓子 | (groans) 呻吟 | (breath) 正常换气 | (pant) 喘气 | (inhale) 吸气 | (exhale) 呼气 | (gasp) 倒吸气 | (sniffs) 吸鼻子 | (sighs) 叹气 | (snorts) 喷鼻息 | (burps) 打嗝 | (lip-smacking) 咂嘴/亲吻 | (humming) 哼唱 | (hissing) 嘶嘶声 | (emm) 嗯 | (sneezes) 喷嚏`;

  const LANG_META = {
    zh: {
      label: '中文', mm: 'Chinese', bcp: 'zh-CN',
      sample: '喂，听得见吗？',
      rule: '必须全程只用自然中文普通话口语说话。严禁出现任何旁白、环境描写、中文括号动作描写或引号。只能按语音世界书使用官方英文半角 Sound Tag。',
      turnSuffix: '（系统最高指令：按语音世界书 3.0 规范，开头带 <emo>情绪</emo>，用自然中文口语回复并恰当穿插官方英文半角 Sound Tag，严禁旁白、中文括号动作描写与引号！）'
    },
    yue: {
      label: '粤语', mm: 'Chinese,Yue', bcp: 'zh-HK',
      sample: '喂，你听唔听到我讲嘢呀？（喂，你听不听得到我说话呀？）',
      rule: '必须全程使用自然地道粤语口语（香港/广东日常粤语用词，如係、唔、咁、嘢、咗、喎、啦）说话，并在粤语后紧跟全角中文括号（）附上对应的普通话中文翻译。严格格式：粤语台词（普通话中文翻译）。括号外禁止出现普通话，括号内只放中文翻译；官方英文半角 Sound Tag 放在粤语台词中。',
      turnSuffix: '（系统最高指令：开头带 <emo>情绪</emo>，全程纯粤语口语回复，严格格式「粤语台词（中文翻译）」，可穿插官方英文半角 Sound Tag，严禁旁白与引号！）'
    },
    ja: {
      label: '日文', mm: 'Japanese', bcp: 'ja-JP',
      sample: 'もしもし、聞こえるか？（喂，听得见吗？）',
      rule: '必须全程使用自然日语口语说话，并在日语后紧跟全角中文括号（）附上对应的中文翻译。严格格式：日语台词（中文翻译）。括号外禁止出现中文，括号内只放中文翻译；官方英文半角 Sound Tag 放在日语台词中。',
      turnSuffix: '（系统最高指令：开头带 <emo>情绪</emo>，全程纯日语口语回复，严格格式「日语台词（中文翻译）」，可穿插官方英文半角 Sound Tag，严禁旁白与引号！）'
    },
    en: {
      label: '英文', mm: 'English', bcp: 'en-US',
      sample: 'Hey, can you hear me?（喂，能听见我说话吗？）',
      rule: '必须全程使用自然英文口语说话，并在英文后紧跟全角中文括号（）附上对应的中文翻译。严格格式：English sentence（中文翻译）。括号外禁止出现中文，括号内只放中文翻译；官方英文半角 Sound Tag 放在英文台词中。',
      turnSuffix: '（系统最高指令：开头带 <emo>情绪</emo>，全程纯英文口语回复，严格格式「English sentence（中文翻译）」，可穿插官方英文半角 Sound Tag，严禁旁白与引号！）'
    }
  };
  const getLangMeta = code => LANG_META[code] || LANG_META.zh;

  const VALID_EMOS = new Set(['happy', 'sad', 'angry', 'fearful', 'disgusted', 'surprised', 'calm', 'fluent', 'whisper', 'neutral']);
  const OFFICIAL_TAGS = new Set([
    'laughs', 'chuckle', 'coughs', 'clear-throat', 'groans', 'breath', 'pant',
    'inhale', 'exhale', 'gasp', 'sniffs', 'sighs', 'snorts', 'burps',
    'lip-smacking', 'humming', 'hissing', 'emm', 'sneezes'
  ]);
  const TAG_ALIAS = {
    'laugh': '(laughs)',
    'chuckles': '(chuckle)',
    'cough': '(coughs)',
    'clears throat': '(clear-throat)',
    'clears-throat': '(clear-throat)',
    'clear throat': '(clear-throat)',
    'groan': '(groans)',
    'breathe': '(breath)',
    'pants': '(pant)',
    'gasps': '(gasp)',
    'sniff': '(sniffs)',
    'sniffle': '(sniffs)',
    'sigh': '(sighs)',
    'snort': '(snorts)',
    'burp': '(burps)',
    'sneeze': '(sneezes)',
    'whispers': '(breath)',
    'whisper': '(breath)',
    'crying': '(sniffs) (breath)',
    'sob': '(sniffs) (breath)',
    'sobs': '(sniffs) (breath)',
    'yawns': '(sighs) (breath)',
    'yawn': '(sighs) (breath)'
  };

  function extractEmoTag(raw) {
    let emo = 'calm';
    const text = String(raw || '').replace(/<emo>\s*([a-zA-Z]+)\s*<\/emo>/gi, (_, e) => {
      const k = String(e || '').trim().toLowerCase();
      if (VALID_EMOS.has(k)) emo = k === 'neutral' ? 'calm' : k;
      return '';
    }).replace(/<emo>[\s\S]*?(?:<\/emo>|$)/gi, '').trim();
    return { emo, text };
  }

  /* === 标准化保留官方 Sound Tag 与停顿标记（用于存库与发给 MiniMax） === */
  function normalizeVoiceRaw(raw) {
    let s = String(raw || '')
      .replace(/<emo>[\s\S]*?(?:<\/emo>|$)/gi, '')
      .replace(/<sticker>[\s\S]*?(?:<\/sticker>|$)/gi, '')
      .replace(/\*[^*]*\*/g, '')
      .replace(/\[[^\]]*\]/g, '')
      .replace(/[「」『』]/g, '');

    // 修复停顿标记（如 <#0.3# 缺右尖括号自动补齐为 <#0.3#>）
    s = s.replace(/<#\s*(\d+(?:\.\d+)?)\s*#(?:\s*>)?/g, '<#$1#>');

    // 规范英文半角括号内的 Sound Tag，非官方英文动作自动替换或清除
    s = s.replace(/\(\s*([a-zA-Z][a-zA-Z\s,-]{0,24})\s*\)/g, (_, inner) => {
      const k = String(inner || '').trim().toLowerCase().replace(/\s+/g, ' ');
      if (OFFICIAL_TAGS.has(k)) return `(${k})`;
      if (TAG_ALIAS[k]) return TAG_ALIAS[k];
      return '';
    });

    // 清除中文括号里的纯动作提示词（保留外语的中文翻译括号）
    s = s.replace(/（\s*(?:轻笑|低笑|大笑|微笑|笑|嗤笑|冷笑|叹气|叹了口气|轻叹|沉默|停顿|挑眉|点头|摇头|哼|轻哼|咳嗽|喘息|吸气|呼气|换气|哽咽|亲吻)\s*）/g, '');
    return s.replace(/\s+/g, ' ').trim();
  }

  /* === 界面显示净化：彻底隐藏所有 Sound Tag、停顿标记和情绪标签，页面干干净净 === */
  function cleanForDisplay(raw) {
    return String(raw || '')
      .replace(/<emo>[\s\S]*?(?:<\/emo>|$)/gi, '')
      .replace(/<sticker>[\s\S]*?(?:<\/sticker>|$)/gi, '')
      .replace(/<#\s*\d+(?:\.\d+)?\s*#(?:>)?/g, '')
      .replace(/\(\s*[a-zA-Z][a-zA-Z\s,-]{0,24}\s*\)/g, '')
      .replace(/\*[^*]*\*/g, '')
      .replace(/\[[^\]]*\]/g, '')
      .replace(/[「」『』]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  const stripParen = t => cleanForDisplay(t).replace(/（[\s\S]*?）/g, '').replace(/\([\s\S]*?\)/g, '').replace(/\s+/g, ' ').trim();

  function splitVoiceText(raw) {
    const cleaned = cleanForDisplay(raw);
    const cnList = [...cleaned.matchAll(/（([\s\S]*?)）/g)].map(m => m[1].trim()).filter(Boolean);
    let main = cleaned.replace(/（[\s\S]*?）/g, '').replace(/\([\s\S]*?\)/g, '').replace(/\s+/g, ' ').trim();
    if (!main) main = cleaned;
    return { main, cn: cnList.join(' ') };
  }

  /* === 发给 MiniMax 的最终文本：保留全部官方 Sound Tag 与 <#x#>，去掉中文翻译括号并柔化极端标点 === */
  function cleanForTts(raw, langCode) {
    let s = normalizeVoiceRaw(raw)
      .replace(/（[\s\S]*?）/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (langCode === 'en') {
      const noCjk = s.replace(/[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]+/g, ' ').replace(/\s+/g, ' ').trim();
      if (noCjk) s = noCjk;
    }
    // 柔化极端感叹号，保留合理停顿与 Sound Tag
    s = s
      .replace(/[！!]{2,}/g, '。')
      .replace(/[？?]{2,}/g, '？')
      .replace(/[~～]+/g, '')
      .trim();
    return s;
  }

  const ttsPlayer = new Audio();
  let lastAudioUrl = '', lastAudioText = '', activeRec = null;

  function unlockAudio() {
    try {
      if (ttsPlayer.paused) {
        ttsPlayer.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
        ttsPlayer.play().then(() => { ttsPlayer.pause(); ttsPlayer.currentTime = 0; }).catch(() => {});
      }
    } catch (_) {}
  }

  function stopTts() {
    try {
      ttsPlayer.pause();
      ttsPlayer.currentTime = 0;
      ttsPlayer.removeAttribute('src');
      ttsPlayer.load();
    } catch (_) {}
    if (window.speechSynthesis) { try { speechSynthesis.cancel(); } catch (_) {} }
  }

  async function playBlob(src, onS, onE) {
    const App = window.StoryApp;
    const S = App?.getState?.() || {};
    ttsPlayer.src = src;
    ttsPlayer.volume = Math.max(0.05, (Number(S.set?.vol) || 80) / 100);
    ttsPlayer.onplay = () => { if (onS) onS(); };
    ttsPlayer.onended = () => { if (onE) onE(); };
    ttsPlayer.onerror = () => { if (onE) onE(); };
    try { await ttsPlayer.play(); } catch (_) { if (onE) onE(); App?.ui?.toast?.('请点击重播按钮手动收听'); }
  }

  async function speakVoice(full, vid, onS, onE, diag, langOverride, emotionOverride) {
    stopTts();
    const App = window.StoryApp;
    if (!App || !App.wxBridge) { if (onE) onE(); return; }
    const B = App.wxBridge;
    const { toast, alertBox } = App.ui;
    const S = App.getState();

    const langCode = langOverride || 'zh', lm = getLangMeta(langCode);
    const rawEmo = String(emotionOverride || '').toLowerCase();
    const emo = VALID_EMOS.has(rawEmo) ? (rawEmo === 'neutral' ? 'calm' : rawEmo) : 'calm';
    const spoken = cleanForTts(full, langCode);
    if (!spoken) { if (onE) onE(); return; }
    const uv = (vid && vid.trim()) ? vid.trim() : (S.mm.voice || 'male-qn-jingying');
    const cacheKey = spoken + '||' + uv + '||' + langCode + '||' + emo;
    if (lastAudioUrl && lastAudioText === cacheKey && !diag) return playBlob(lastAudioUrl, onS, onE);

    if (S.mm.enabled && S.mm.key.trim()) {
      try {
        let u = S.mm.url.trim();
        if (S.mm.group.trim() && !u.includes('GroupId=')) u += (u.includes('?') ? '&' : '?') + 'GroupId=' + encodeURIComponent(S.mm.group.trim());
        const makeReqBody = withEmo => ({
          model: S.mm.model || 'speech-2.8-hd',
          text: spoken,
          stream: false,
          language_boost: lm.mm,
          output_format: 'hex',
          voice_setting: withEmo
            ? { voice_id: uv, speed: Number(S.mm.speed) || 1, vol: 1, pitch: 0, emotion: emo }
            : { voice_id: uv, speed: Number(S.mm.speed) || 1, vol: 1, pitch: 0 },
          audio_setting: { sample_rate: 32000, bitrate: 128000, format: 'mp3', channel: 1 }
        });
        let r = await B.smartFetch(u, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${S.mm.key.trim()}` },
          body: JSON.stringify(makeReqBody(true))
        });
        let d = JSON.parse(await r.text());
        if (d?.base_resp?.status_code && d.base_resp.status_code !== 0) {
          r = await B.smartFetch(u, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${S.mm.key.trim()}` },
            body: JSON.stringify(makeReqBody(false))
          });
          d = JSON.parse(await r.text());
        }
        if (d?.base_resp?.status_code && d.base_resp.status_code !== 0) throw new Error(d.base_resp.status_msg);
        const a = d?.data?.audio || d?.audio_file || d?.audio;
        if (!a) throw new Error('无音频');
        let src = /^https?:\/\//i.test(a) ? a : '';
        if (!src && /^[0-9a-fA-F]+$/.test(a.trim())) {
          const cl = a.trim().replace(/^0x/i, ''), bs = new Uint8Array(cl.length / 2);
          for (let i = 0; i < bs.length; i++) bs[i] = parseInt(cl.substr(i * 2, 2), 16);
          if (lastAudioUrl.startsWith('blob:')) URL.revokeObjectURL(lastAudioUrl);
          src = URL.createObjectURL(new Blob([bs], { type: 'audio/mpeg' }));
        }
        if (!src) src = `data:audio/mpeg;base64,${a}`;
        lastAudioUrl = src; lastAudioText = cacheKey;
        if (diag) toast(`MiniMax (${lm.label}) 成功`);
        await playBlob(src, onS, onE);
        return;
      } catch (e) {
        if (diag) alertBox('MiniMax失败', e.message);
        else toast('TTS失败:' + e.message.slice(0, 30));
      }
    } else if (diag) {
      alertBox('未启用MiniMax', '请先勾选并填Key');
      if (onE) onE();
      return;
    }

    if (S.mm.fallback && 'speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(stripParen(full));
      u.lang = lm.bcp;
      u.volume = (Number(S.set?.vol) || 80) / 100;
      const matchPref = langCode === 'yue' ? 'zh-hk' : langCode;
      const v = speechSynthesis.getVoices().find(x => x.lang.toLowerCase().startsWith(matchPref));
      if (v) u.voice = v;
      u.onstart = onS; u.onend = onE; u.onerror = onE;
      speechSynthesis.speak(u);
    } else if (onE) onE();
  }

  function abortActiveRec() {
    if (!activeRec) return;
    try {
      activeRec.onstart = null;
      activeRec.onresult = null;
      activeRec.onerror = null;
      activeRec.onend = null;
      activeRec.abort();
    } catch (_) {}
    activeRec = null;
  }

  function startSTT(onR, onS) {
    const App = window.StoryApp;
    const { toast, openFormModal } = App.ui;
    stopTts();
    abortActiveRec();
    const openFallback = reason => {
      if (onS) onS(false);
      openFormModal('语音转文字输入', [{ key: 't', label: reason || '浏览器未开放麦克风，请直接输入语音内容', placeholder: '输入要说的话...' }], d => {
        if (d.t && d.t.trim()) onR(d.t.trim());
      }, '发送语音');
    };
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { openFallback('当前容器不支持网页麦克风直录，已切换为语音输入框'); return null; }

    let gotText = '', sent = false, started = false, startWatch = null, r = null;
    try { r = new SR(); } catch (_) { openFallback('无法初始化语音识别'); return null; }
    activeRec = r;
    r.lang = 'zh-CN';
    r.continuous = false;
    r.interimResults = true;

    const finish = text => {
      clearTimeout(startWatch);
      if (sent) return;
      sent = true;
      if (onS) onS(false);
      abortActiveRec();
      if (text && text.trim()) onR(text.trim());
    };

    r.onstart = () => {
      started = true;
      clearTimeout(startWatch);
      if (onS) onS(true);
      toast('正在聆听，请说话...');
    };
    r.onresult = e => {
      let tmp = '';
      for (let i = 0; i < e.results.length; i++) tmp += e.results[i][0]?.transcript || '';
      if (tmp.trim()) gotText = tmp.trim();
      if (e.results[e.results.length - 1]?.isFinal && gotText) finish(gotText);
    };
    r.onerror = e => {
      clearTimeout(startWatch);
      if (gotText) { finish(gotText); return; }
      if (onS) onS(false);
      abortActiveRec();
      const code = e?.error || '';
      if (code === 'no-speech') toast('未检测到声音，请重试');
      else if (code === 'aborted') return;
      else openFallback(`麦克风暂时不可用(${code || '未知'})，可直接输入：`);
    };
    r.onend = () => {
      clearTimeout(startWatch);
      if (gotText && !sent) { finish(gotText); return; }
      if (onS) onS(false);
      if (activeRec === r) activeRec = null;
    };

    setTimeout(() => {
      if (activeRec !== r) return;
      try {
        r.start();
        startWatch = setTimeout(() => {
          if (!started && !sent && activeRec === r) {
            abortActiveRec();
            openFallback('麦克风启动超时，已切换为文字输入');
          }
        }, 2500);
      } catch (_) {
        abortActiveRec();
        openFallback('无法启动麦克风，已切换为文字输入');
      }
    }, 140);

    return r;
  }

  window.StoryWechatVoice = {
    VOICE_WORLDBOOK_3,
    getLangMeta,
    extractEmoTag,
    normalizeVoiceRaw,
    cleanForDisplay,
    stripParen,
    splitVoiceText,
    cleanForTts,
    unlockAudio,
    stopTts,
    speakVoice,
    startSTT,
    abortActiveRec,
    hasActiveRec: () => !!activeRec
  };
})();
