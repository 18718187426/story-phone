(function(){
  const VOICE_WORLDBOOK_3 = `【语音发声规则 · 温柔平缓活人感】
核心理念：真人日常聊天是松弛、柔和、平缓的。请始终保持温柔、自然、从容的说话节奏，严禁情绪突然亢奋、大喊大叫、音调骤升或播音腔。

【最高优先级 · 格式铁律】：
1. 整段语音保持平稳、柔和、亲近的日常语调，少用感叹号，多用自然停顿。
2. 严禁输出中文括号的动作提示词，严禁旁白与引号。
3. 如使用 MiniMax，可轻量使用英文半角官方标签：(breath)、(exhale)、(sighs)、(chuckle)、(emm)、(lip-smacking)（每100字最多1~2处）。`;

  const LANG_META = {
    zh: {
      label: '中文', mm: 'Chinese', bcp: 'zh-CN',
      sample: '喂，听得见吗？',
      rule: '必须全程只用自然中文普通话口语说话。语气温柔平缓，严禁出现任何旁白、环境描写、中文括号动作描写或引号。',
      turnSuffix: '（系统最高指令：用温柔平缓的自然中文口语回复，严禁旁白、中文括号动作描写与引号！）'
    },
    yue: {
      label: '粤语', mm: 'Chinese,Yue', bcp: 'zh-HK',
      sample: '喂，你听唔听到我讲嘢呀？（喂，你听不听得到我说话呀？）',
      rule: '必须全程使用自然地道粤语口语（香港/广东日常粤语用词，如係、唔、咁、嘢、咗、喎、啦）说话，并在粤语后紧跟全角中文括号（）附上对应的普通话中文翻译。严格格式：粤语台词（普通话中文翻译）。括号外禁止出现普通话，括号内只放中文翻译；语气温柔平缓。',
      turnSuffix: '（系统最高指令：全程纯粤语温柔平缓口语回复，严格格式「粤语台词（中文翻译）」，严禁旁白与引号！）'
    },
    ja: {
      label: '日文', mm: 'Japanese', bcp: 'ja-JP',
      sample: 'もしもし、聞こえる？（喂，听得见吗？）',
      rule: '必须全程使用自然温柔的日语日常口语说话，并在日语后紧跟全角中文括号（）附上对应的中文翻译。严格格式：日语台词（中文翻译）。括号外禁止出现中文，括号内只放中文翻译；语气温柔平缓、不要激动。',
      turnSuffix: '（系统最高指令：全程纯日语温柔平缓口语回复，严格格式「日语台词（中文翻译）」，严禁旁白与引号！）'
    },
    en: {
      label: '英文', mm: 'English', bcp: 'en-US',
      sample: 'Hey, can you hear me?（喂，能听见我说话吗？）',
      rule: '必须全程使用自然温柔的英文口语说话，并在英文后紧跟全角中文括号（）附上对应的中文翻译。严格格式：English sentence（中文翻译）。括号外禁止出现中文，括号内只放中文翻译；语气温柔平缓。',
      turnSuffix: '（系统最高指令：全程纯英文温柔平缓口语回复，严格格式「English sentence（中文翻译）」，严禁旁白与引号！）'
    }
  };
  const getLangMeta = code => LANG_META[code] || LANG_META.zh;

  const OFFICIAL_TAGS = new Set([
    'laughs', 'chuckle', 'coughs', 'clear-throat', 'groans', 'breath', 'pant',
    'inhale', 'exhale', 'gasp', 'sniffs', 'sighs', 'snorts', 'burps',
    'lip-smacking', 'humming', 'hissing', 'emm', 'sneezes'
  ]);
  const TAG_ALIAS = {
    'laugh': '(chuckle)', 'laughs': '(chuckle)', 'chuckles': '(chuckle)',
    'cough': '(coughs)', 'clears throat': '(clear-throat)', 'clears-throat': '(clear-throat)', 'clear throat': '(clear-throat)',
    'groan': '(sighs)', 'breathe': '(breath)', 'pants': '(breath)', 'gasps': '(breath)', 'gasp': '(breath)',
    'sniff': '(sniffs)', 'sniffle': '(sniffs)', 'sigh': '(sighs)', 'snort': '(exhale)', 'snorts': '(exhale)',
    'burp': '(burps)', 'sneeze': '(sneezes)', 'whispers': '(breath)', 'whisper': '(breath)',
    'crying': '(sniffs) (breath)', 'sob': '(sniffs) (breath)', 'sobs': '(sniffs) (breath)',
    'yawns': '(sighs) (breath)', 'yawn': '(sighs) (breath)'
  };

  function extractEmoTag(raw) {
    const text = String(raw || '').replace(/<emo>[\s\S]*?(?:<\/emo>|$)/gi, '').trim();
    return { emo: 'calm', text };
  }

  function normalizeVoiceRaw(raw) {
    let s = String(raw || '')
      .replace(/<emo>[\s\S]*?(?:<\/emo>|$)/gi, '')
      .replace(/<sticker>[\s\S]*?(?:<\/sticker>|$)/gi, '')
      .replace(/\*[^*]*\*/g, '')
      .replace(/\[[^\]]*\]/g, '')
      .replace(/[「」『』]/g, '');
    s = s.replace(/<#\s*(\d+(?:\.\d+)?)\s*#(?:\s*>)?/g, '<#$1#>');
    s = s.replace(/\(\s*([a-zA-Z][a-zA-Z\s,-]{0,24})\s*\)/g, (_, inner) => {
      const k = String(inner || '').trim().toLowerCase().replace(/\s+/g, ' ');
      if (TAG_ALIAS[k]) return TAG_ALIAS[k];
      if (OFFICIAL_TAGS.has(k)) return `(${k})`;
      return '';
    });
    s = s.replace(/（\s*(?:轻笑|低笑|大笑|微笑|笑|嗤笑|冷笑|叹气|叹了口气|轻叹|沉默|停顿|挑眉|点头|摇头|哼|轻哼|咳嗽|喘息|吸气|呼气|换气|哽咽|亲吻)\s*）/g, '');
    return s.replace(/\s+/g, ' ').trim();
  }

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

  function cleanForTts(raw, langCode, isFish) {
    let s = isFish
      ? stripParen(raw)
      : normalizeVoiceRaw(raw).replace(/（[\s\S]*?）/g, '').replace(/\s+/g, ' ').trim();
    if (langCode === 'en') {
      const noCjk = s.replace(/[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]+/g, ' ').replace(/\s+/g, ' ').trim();
      if (noCjk) s = noCjk;
    }
    s = s
      .replace(/[！!]+/g, '。')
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

  async function speakVoice(full, vid, onS, onE, diag, langOverride) {
    stopTts();
    const App = window.StoryApp;
    if (!App || !App.wxBridge) { if (onE) onE(); return; }
    const B = App.wxBridge;
    const { toast, alertBox } = App.ui;
    const S = App.getState();

    const langCode = langOverride || 'zh', lm = getLangMeta(langCode);
    const isFish = S.mm?.provider === 'fish' || /fish\.audio/i.test(String(S.mm?.url || ''));
    const spoken = cleanForTts(full, langCode, isFish);
    if (!spoken) { if (onE) onE(); return; }

    /* === Fish Audio 语音引擎（内置官网地址 + 无额度自动切 s2.1-pro-free 免费模型） === */
    if (isFish) {
      const fishKey = String(S.mm?.fishKey || S.mm?.key || '').trim();
      let fishVid = '';
      if (vid && /^[0-9a-f]{32}$/i.test(String(vid).trim())) {
        fishVid = String(vid).trim();
      } else if (vid) {
        const matchedCt = (S.contacts || []).find(x => x.fishVoice === vid || x.voice === vid);
        if (matchedCt && matchedCt.fishVoice) fishVid = String(matchedCt.fishVoice).trim();
      }
      if (!fishVid) fishVid = String(S.mm?.fishVoice || '').trim();

      const cacheKey = 'fish||' + spoken + '||' + fishVid + '||' + langCode;
      if (lastAudioUrl && lastAudioText === cacheKey && !diag) return playBlob(lastAudioUrl, onS, onE);

      if (S.mm.enabled && fishKey) {
        try {
          const fishModel = String(S.mm?.fishModel || 's1').trim() || 's1';
          const bodyObj = {
            text: spoken,
            format: 'mp3',
            mp3_bitrate: 128,
            normalize: true
          };
          if (fishVid) bodyObj.reference_id = fishVid;

          const callFish = mdl => B.smartFetch('https://api.fish.audio/v1/tts', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'audio/mpeg, */*',
              'Authorization': `Bearer ${fishKey}`,
              'model': mdl
            },
            body: JSON.stringify(bodyObj)
          }, true);

          let r = await callFish(fishModel);
          if (r.status === 402 && fishModel !== 's2.1-pro-free') {
            r = await callFish('s2.1-pro-free');
          }
          if (!r.ok) {
            const errTx = await r.text().catch(() => '');
            throw new Error(`HTTP ${r.status}: ${errTx.slice(0, 160)}`);
          }
          const blob = await r.blob();
          if (!blob || blob.size < 100) throw new Error('返回音频为空');
          if (lastAudioUrl.startsWith('blob:')) URL.revokeObjectURL(lastAudioUrl);
          const src = URL.createObjectURL(blob);
          lastAudioUrl = src; lastAudioText = cacheKey;
          if (diag) toast(`Fish Audio (${lm.label}) 成功`);
          await playBlob(src, onS, onE);
          return;
        } catch (e) {
          if (diag) alertBox('Fish Audio 失败', e.message);
          else toast('Fish TTS失败:' + e.message.slice(0, 30));
        }
      } else if (diag) {
        alertBox('未启用 Fish Audio', '请先勾选启用语音并填写 Fish Audio API Key');
        if (onE) onE();
        return;
      }
    } else {
      /* === MiniMax 语音引擎 === */
      const uv = (vid && vid.trim()) ? vid.trim() : (S.mm.voice || 'male-qn-jingying');
      const cacheKey = 'mm||' + spoken + '||' + uv + '||' + langCode;
      if (lastAudioUrl && lastAudioText === cacheKey && !diag) return playBlob(lastAudioUrl, onS, onE);

      if (S.mm.enabled && S.mm.key.trim()) {
        try {
          let u = String(S.mm.url || '').trim() || 'https://api.minimaxi.com/v1/t2a_v2';
          if (S.mm.group.trim() && !u.includes('GroupId=')) u += (u.includes('?') ? '&' : '?') + 'GroupId=' + encodeURIComponent(S.mm.group.trim());
          const makeReqBody = withEmo => ({
            model: S.mm.model || 'speech-2.8-hd',
            text: spoken,
            stream: false,
            language_boost: lm.mm,
            output_format: 'hex',
            voice_setting: withEmo
              ? { voice_id: uv, speed: Number(S.mm.speed) || 1, vol: 1, pitch: 0, emotion: 'calm' }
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

    r.onstart = () => { started = true; clearTimeout(startWatch); if (onS) onS(true); toast('正在聆听，请说话...'); };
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
