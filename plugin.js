/* === 小手机官方扩展插件 · 极简线条增强版 (plugin.js) === */
(function () {
  function initPlugin(API) {
    if (window.__SP_PLUGIN_LOADED__) return;
    window.__SP_PLUGIN_LOADED__ = true;

    const {
      S, saveState, getCurSess, getPhoneSess, callPhoneLLM, extractJson,
      toast, alertBox, openFormModal, openEditModal, pickImage, escHtml,
      openImgView
    } = API;
    const $ = id => document.getElementById(id);

    // 极简线条 SVG 图标
    const ICO = {
      mem: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
      search: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
      refresh: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>',
      meme: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>',
      edit: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
      del: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>'
    };

    if (!Array.isArray(S.hotSearch)) S.hotSearch = [];
    if (!Array.isArray(S.wikiHist)) S.wikiHist = [];
    if (!Array.isArray(S.memes)) S.memes = [];
    S.memes = S.memes.filter(m => m && m.img);

    /* =========================================================
       1. AI 自建小手机软件（iframe）数据桥梁
       ========================================================= */
    window.addEventListener('message', e => {
      const d = e.data;
      if (!d || typeof d !== 'object' || !d.spAction) return;
      if (d.spAction === 'get_state') {
        const sess = getPhoneSess();
        e.source?.postMessage({
          spReply: 'state',
          wallet: S.wallet?.bal || 0,
          owner: S.owner?.name || '我',
          charStats: sess?.charStats || {},
          contacts: (S.contacts || []).map(c => ({ id: c.id, name: c.name }))
        }, '*');
      } else if (d.spAction === 'send_story' && d.text) {
        const inp = $('storyInput'), btn = $('btnStorySend');
        if (inp && btn) {
          $('phoneOverlay')?.classList.remove('open');
          inp.value = String(d.text);
          btn.click();
        }
      } else if (d.spAction === 'wallet_add' && !isNaN(Number(d.amount))) {
        const amt = Number(d.amount);
        S.wallet.bal = (S.wallet.bal || 0) + amt;
        S.wallet.tx.unshift({ t: String(d.title || '应用交易'), a: amt, time: '刚刚' });
        saveState(true);
        toast(`余额变动：${amt >= 0 ? '+' : ''}${amt}`);
      } else if (d.spAction === 'toast' && d.text) {
        toast(String(d.text));
      }
    });

    /* =========================================================
       2. 当前窗口「长期记忆」后台管理（自动注入 + 总结 + 改删）
       ========================================================= */
    function syncSessLongMem(sess) {
      if (!sess) return;
      if (!Array.isArray(sess.longMemories)) sess.longMemories = [];
      const wbId = 'wb_ltm_' + sess.id;
      let bk = S.worldBooks.find(b => b.id === wbId);
      const activeList = sess.longMemories.filter(m => m.enabled !== false && String(m.text || '').trim());

      if (!activeList.length) {
        if (bk) bk.entries = [];
        saveState(true);
        return;
      }
      if (!bk) {
        bk = { id: wbId, name: `[窗口长期记忆] ${sess.title}`, entries: [] };
        S.worldBooks.push(bk);
      } else {
        bk.name = `[窗口长期记忆] ${sess.title}`;
      }
      bk.entries = activeList.map((m, idx) => ({
        uid: idx, id: 'ltm_' + m.id, comment: m.title || `长期记忆 #${idx + 1}`,
        key: [], keysecondary: [], content: m.text.trim(),
        constant: true, selective: false, order: 999 - idx,
        position: 0, disable: false, probability: 100, useProbability: true, depth: 4
      }));
      if (!Array.isArray(sess.boundWbIds)) sess.boundWbIds = [];
      if (!sess.boundWbIds.includes(wbId)) sess.boundWbIds.push(wbId);
      saveState(true);
    }

    function openLongMemPanel() {
      const sess = getCurSess();
      if (!Array.isArray(sess.longMemories)) sess.longMemories = [];
      let mask = $('spLtmMask');
      if (!mask) {
        mask = document.createElement('div');
        mask.id = 'spLtmMask';
        mask.className = 'drawer';
        mask.style.zIndex = '2540';
        mask.innerHTML = `
          <div class="drawer-panel">
            <div class="drawer-head">
              <span id="spLtmTitle">窗口长期记忆</span>
              <div style="display:flex;gap:6px;">
                <button class="bmini" id="spLtmAi">AI 总结</button>
                <button class="bmini" id="spLtmAdd">+ 手动添加</button>
                <button class="bmini danger" id="spLtmClose">关闭</button>
              </div>
            </div>
            <div class="drawer-body" id="spLtmBody"></div>
          </div>`;
        document.body.appendChild(mask);
        mask.querySelector('#spLtmClose').onclick = () => mask.classList.remove('show');
        mask.onclick = e => { if (e.target === mask) mask.classList.remove('show'); };
      }

      const draw = () => {
        const cur = getCurSess();
        if (!Array.isArray(cur.longMemories)) cur.longMemories = [];
        $('spLtmTitle').textContent = `长期记忆 · ${cur.title}`;
        const bd = $('spLtmBody'), list = cur.longMemories;

        bd.innerHTML = `
          <div style="font-size:11.5px;color:var(--sub);margin:0 2px 10px;line-height:1.5;">
            已勾选的记忆会自动常驻注入当前窗口上下文（共 ${list.filter(x => x.enabled !== false).length}/${list.length} 条生效）。
          </div>
          ${list.length ? list.map((m, i) => `
            <div class="card" style="${m.enabled === false ? 'opacity:.5;' : 'border-color:var(--b-gold);'}">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
                <label style="display:flex;align-items:center;gap:7px;font-size:12.5px;font-weight:700;cursor:pointer;flex:1;min-width:0;">
                  <input type="checkbox" class="ltm-tg" data-i="${i}" ${m.enabled !== false ? 'checked' : ''} style="width:16px;height:16px;accent-color:var(--gold);flex-shrink:0;">
                  <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(m.title || '剧情记忆')}</span>
                </label>
                <div style="display:flex;gap:5px;flex-shrink:0;">
                  <button class="bmini ltm-ed" data-i="${i}" style="display:inline-flex;align-items:center;gap:3px;">${ICO.edit} 编辑</button>
                  <button class="bmini danger ltm-dl" data-i="${i}" style="display:inline-flex;align-items:center;">${ICO.del}</button>
                </div>
              </div>
              <div style="font-size:12.5px;line-height:1.6;white-space:pre-wrap;color:var(--text);">${escHtml(m.text)}</div>
              <div style="font-size:10.5px;color:var(--sub);margin-top:6px;">${escHtml(m.time || '')}</div>
            </div>`).join('') : '<div class="card" style="text-align:center;color:var(--sub);padding:28px 14px;line-height:1.7;">暂无窗口长期记忆<br>可点击上方「AI 总结」自动浓缩剧情，或「+ 手动添加」</div>'}`;

        bd.querySelectorAll('.ltm-tg').forEach(el => el.onchange = () => {
          const item = cur.longMemories[Number(el.dataset.i)];
          if (item) { item.enabled = el.checked; syncSessLongMem(cur); draw(); }
        });
        bd.querySelectorAll('.ltm-ed').forEach(b => b.onclick = () => {
          const item = cur.longMemories[Number(b.dataset.i)];
          if (!item) return;
          openEditModal(`编辑记忆 · ${item.title || ''}`, item.text, nv => {
            if (nv.trim()) { item.text = nv.trim(); syncSessLongMem(cur); draw(); toast('已更新长期记忆'); }
          });
        });
        bd.querySelectorAll('.ltm-dl').forEach(b => b.onclick = () => {
          cur.longMemories.splice(Number(b.dataset.i), 1);
          syncSessLongMem(cur); draw(); toast('已删除该条记忆');
        });
      };

      mask.querySelector('#spLtmAdd').onclick = () => {
        const cur = getCurSess();
        openFormModal('添加窗口长期记忆', [
          { key: 'title', label: '记忆标题', placeholder: '例如：天台约定 / 阶段总结' },
          { key: 'text', label: '记忆内容', type: 'textarea', placeholder: '输入希望 AI 长期记住的剧情要点...' }
        ], d => {
          if (!d.text || !d.text.trim()) return;
          cur.longMemories.unshift({
            id: Date.now() + '_' + Math.floor(Math.random() * 999),
            title: (d.title || '').trim() || `剧情记忆 (${new Date().toLocaleDateString()})`,
            text: d.text.trim(), enabled: true, time: new Date().toLocaleString()
          });
          syncSessLongMem(cur); draw(); toast('已存入窗口长期记忆');
        }, '保存');
      };

      mask.querySelector('#spLtmAi').onclick = () => {
        const cur = getCurSess(), ms = cur.messages || [];
        if (!ms.length) { toast('当前窗口暂无剧情可总结'); return; }
        openFormModal('AI 自动总结剧情', [
          { key: 'cnt', label: `总结最近多少条消息（当前共 ${ms.length} 条）`, type: 'number', value: String(Math.min(20, ms.length)) },
          { key: 'title', label: '记忆标题（选填）', placeholder: `留空默认：阶段总结 (${new Date().toLocaleDateString()})` }
        ], async d => {
          const n = Math.max(2, Math.min(ms.length, Number(d.cnt) || 20));
          const slice = ms.slice(-n).map(m => `${m.role === 'user' ? S.owner.name : '剧情'}: ${String(m.content || '').slice(0, 600)}`).join('\n\n');
          toast('正在调用手机模型总结剧情...');
          try {
            const sum = await callPhoneLLM(
              '你是剧情长期记忆整理助手。请将以下互动剧情浓缩成 150~280 字的客观摘要，保留关键事件、人物关系变化、重要约定与伏笔。直接输出正文，不要标题或多余前缀。',
              [{ role: 'user', content: slice }], '剧情总结'
            );
            openEditModal('确认并存入窗口长期记忆', sum.trim(), finalTxt => {
              if (!finalTxt.trim()) return;
              cur.longMemories.unshift({
                id: Date.now() + '_' + Math.floor(Math.random() * 999),
                title: (d.title || '').trim() || `阶段总结 (${new Date().toLocaleDateString()})`,
                text: finalTxt.trim(), enabled: true, time: new Date().toLocaleString()
              });
              syncSessLongMem(cur); draw(); toast('已存入当前窗口长期记忆');
            });
          } catch (err) { alertBox('总结失败', err.message); }
        }, '开始总结');
      };

      draw();
      mask.classList.add('show');
    }

    const hbtns = document.querySelector('.story-hbtns');
    if (hbtns && !$('btnStoryMem')) {
      const memBtn = document.createElement('button');
      memBtn.className = 'bmini';
      memBtn.id = 'btnStoryMem';
      memBtn.title = '当前窗口长期记忆与总结';
      memBtn.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;';
      memBtn.innerHTML = ICO.mem;
      memBtn.onclick = openLongMemPanel;
      hbtns.insertBefore(memBtn, hbtns.firstChild);
    }

    /* =========================================================
       3. 浏览器升级：世界热搜榜 + 词条百科（无 Emoji 线条风）
       ========================================================= */
    function renderHotBrowser(c) {
      let busy = false;
      const getCtx = () => {
        const ph = getPhoneSess();
        const rec = (ph.messages || []).slice(-6).map(m => `${m.role === 'user' ? '用户' : '剧情'}: ${String(m.content || '').slice(0, 350)}`).join('\n');
        return `【窗口】：${ph.title}\n【背景】：${(ph.sysPrompt || '').slice(0, 200)}\n【最新剧情】：\n${rec || '无'}`;
      };

      const draw = () => {
        c.innerHTML = `
          <div style="padding:14px;">
            <div class="card" style="border-color:var(--b-gold);padding:10px 12px;">
              <div style="display:flex;gap:6px;align-items:center;">
                <input class="inp" id="brQ" placeholder="搜索角色、事件、地点百科..." style="padding:7px 10px;font-size:12.5px;">
                <button class="btn" id="brGo" style="width:64px;padding:7px 0;display:inline-flex;align-items:center;justify-content:center;gap:4px;">${ICO.search} 搜</button>
              </div>
            </div>
            <div class="card" style="border-color:var(--b-gold);">
              <div class="ctitle">
                <b style="color:var(--gold);">今日世界热搜</b>
                <button class="bmini" id="brRef" style="display:inline-flex;align-items:center;gap:4px;">${ICO.refresh} 刷新</button>
              </div>
              ${S.hotSearch.length ? S.hotSearch.map((h, i) => `
                <div class="br-hot" data-i="${i}" style="padding:8px 4px;border-top:1px solid var(--b-light);cursor:pointer;">
                  <div style="display:flex;align-items:center;gap:6px;">
                    <span style="font-weight:800;font-size:12px;color:${i < 3 ? '#ff4d4f' : 'var(--gold)'};width:16px;">${i + 1}</span>
                    <span style="flex:1;font-size:13px;font-weight:600;">${escHtml(h.title)}</span>
                    ${h.tag ? `<span style="font-size:10px;padding:1px 5px;border-radius:4px;background:rgba(255,77,79,.16);color:#ff4d4f;">${escHtml(h.tag)}</span>` : ''}
                  </div>
                  <div style="font-size:11.5px;color:var(--sub);margin:3px 0 0 22px;line-height:1.45;">${escHtml(h.desc || '')}</div>
                </div>`).join('') : '<div style="font-size:12px;color:var(--sub);text-align:center;padding:14px 0;">点击右上角刷新，根据当前剧情生成热点新闻</div>'}
            </div>
            ${S.wikiHist.length ? `
              <div class="ctitle" style="padding:0 4px;"><b style="color:var(--gold);">词条与新闻记录</b><button class="bmini danger" id="brClr">清空</button></div>
              ${S.wikiHist.map(w => `
                <div class="card">
                  <div style="display:flex;justify-content:space-between;margin-bottom:5px;">
                    <b style="color:var(--gold);font-size:13.5px;">${escHtml(w.q)}</b>
                    <span style="font-size:10.5px;color:var(--sub);">${escHtml(w.time || '')}</span>
                  </div>
                  <div style="font-size:12.5px;line-height:1.65;white-space:pre-wrap;">${escHtml(w.a)}</div>
                </div>`).join('')}` : ''}
          </div>`;

        const doSearch = async q => {
          const kw = String(q || '').trim();
          if (!kw || busy) return;
          busy = true; toast(`正在检索「${kw}」...`);
          try {
            const ans = await callPhoneLLM(
              '你是世界百科与新闻搜索引擎。请结合当前剧情和世界观，以客观的百科词条或新闻快讯口吻，用 120~250 字介绍用户搜索的关键词。',
              [{ role: 'user', content: `${getCtx()}\n\n请检索关键词：${kw}` }], kw
            );
            S.wikiHist.unshift({ q: kw, a: ans.trim(), time: new Date().toTimeString().slice(0, 5) });
            S.wikiHist = S.wikiHist.slice(0, 20);
            saveState(true); draw();
          } catch (e) { alertBox('搜索失败', e.message); }
          finally { busy = false; }
        };

        c.querySelector('#brGo').onclick = () => doSearch(c.querySelector('#brQ').value);
        c.querySelector('#brQ').onkeydown = e => { if (e.key === 'Enter') doSearch(e.target.value); };
        c.querySelectorAll('.br-hot').forEach(el => el.onclick = () => {
          const h = S.hotSearch[Number(el.dataset.i)];
          if (h) doSearch(h.title);
        });
        c.querySelector('#brRef').onclick = async () => {
          if (busy) return;
          busy = true; toast('正在刷新今日热搜...');
          try {
            const raw = await callPhoneLLM(
              '你是世界热搜榜引擎。请紧贴当前剧情背景，生成 5 条生动有趣的校园八卦、城市新闻或热点话题。只输出 JSON 数组：[{"title":"热搜标题","tag":"热/爆/新","desc":"20~40字简短导语"}]',
              [{ role: 'user', content: getCtx() }], '热搜'
            );
            const arr = extractJson(raw);
            if (!Array.isArray(arr) || !arr.length) throw new Error('未返回有效热搜');
            S.hotSearch = arr.slice(0, 6);
            saveState(true); draw(); toast('热搜已刷新');
          } catch (e) { alertBox('刷新失败', e.message); }
          finally { busy = false; }
        };
        const clr = c.querySelector('#brClr');
        if (clr) clr.onclick = () => { S.wikiHist = []; saveState(true); draw(); };
      };
      draw();
    }

    /* =========================================================
       4. 微信模式强隔离（文字/语音/通话不串台）+ 粤语 + 双向表情包
       ========================================================= */
    const VOICE_LANG_RULES = {
      ja: '【最高优先级·日文语音铁律】：必须只用自然日语口语说话，并把中文翻译放在全角中文括号（）内，括号外严禁出现任何中文！',
      en: '【最高优先级·英文语音铁律】：必须只用自然英文口语说话，并把中文翻译放在全角中文括号（）内，括号外严禁出现任何中文！',
      zh: '【最高优先级·中文语音铁律】：必须直接用自然普通话中文口语说话，不需要任何括号翻译，严禁夹杂日语或英语！',
      yue: '【最高优先级·粤语语音铁律】：必须直接用自然地道的粤语口语说话（如：唔该、咁样、好挂住你、做咩呀等纯正粤语表达），不需要普通话括号翻译，严禁使用日语或英语！'
    };

    const origFetch = window.fetch.bind(window);
    window.fetch = function (url, opts) {
      try {
        const uStr = String(url || '');

        // A. 拦截 MiniMax 语音请求：如果当前选了粤语，自动切换为 Chinese,Yue
        if (uStr.includes('t2a_v2') && opts && typeof opts.body === 'string' && S.wcSet?.voiceLang === 'yue') {
          const b = JSON.parse(opts.body);
          b.language_boost = 'Chinese,Yue';
          opts = { ...opts, body: JSON.stringify(b) };
        }

        // B. 拦截微信对话请求：强隔离三种模式 + 注入表情包协议
        if (opts && typeof opts.body === 'string' && uStr.includes('/chat/completions')) {
          const bodyObj = JSON.parse(opts.body);
          if (Array.isArray(bodyObj.messages) && bodyObj.messages[0]?.role === 'system') {
            let sys = String(bodyObj.messages[0].content || '');
            let modified = false;

            const isWxText = sys.includes('普通微信文字聊天');
            const isWxVoice = sys.includes('发微信【语音消息】');
            const isWxCall = sys.includes('微信语音电话') || sys.includes('微信语音通话');
            const isWxGroup = sys.includes('微信群聊');

            if (isWxText) {
              sys += '\n\n【最高优先级·纯文字模式铁律】：当前已切换为纯中文文字聊天！请彻底忽略历史记录中此前的语音、通话、外语、粤语、括号翻译或(chuckle)拟声标签！必须严格只用自然日常中文回复，连续发 1~3 条短消息并用 ||| 分隔，严禁出现外语或（）括号翻译！';
              modified = true;
            } else if (isWxVoice) {
              const lang = S.wcSet?.voiceLang || 'ja';
              sys = sys.replace(/可以连续发1~2条短语音，用 \|\|\| 分隔，不要序号。/g, '只能回复 1 条语音消息，严禁使用 ||| 分隔！');
              sys += `\n\n${VOICE_LANG_RULES[lang] || VOICE_LANG_RULES.ja}\n【条数铁律】：当前为单条语音回复模式，只允许回复 1 条完整语音，严禁使用 ||| 拆分成多条！`;
              modified = true;
            } else if (isWxCall) {
              const lang = S.wcSet?.voiceLang || 'ja';
              sys += `\n\n${VOICE_LANG_RULES[lang] || VOICE_LANG_RULES.ja}\n【通话铁律】：只说 1 句自然连贯的通话台词，严禁使用 ||| 拆分！`;
              modified = true;
            }

            // 仅在微信文字聊天/群聊中注入表情包斗图协议
            if ((isWxText || isWxGroup) && S.memes.length && !sys.includes('【表情包斗图协议】')) {
              const tags = S.memes.map(m => m.t).filter(Boolean);
              if (tags.length) {
                sys += `\n\n【表情包斗图协议】：你可使用以下表情包情绪标签：[${tags.join('、')}]。聊天气氛合适时，可在回复中穿插 [表情:标签名]（例如 [表情:${tags[0]}]），前端会自动渲染为对应图片，严禁编造名单外标签。`;
                modified = true;
              }
            }

            if (modified) {
              bodyObj.messages[0].content = sys;
              opts = { ...opts, body: JSON.stringify(bodyObj) };
            }
          }
        }
      } catch (_) {}
      return origFetch(url, opts);
    };

    // 永久将聊天框内所有 [表情:标签] 与 [发送了表情包：标签] 渲染为图片
    function renderMemesInChat() {
      const box = $('rMsgs');
      if (!box || !S.memes.length) return;
      box.querySelectorAll('.bb:not([data-meme-done])').forEach(bb => {
        bb.setAttribute('data-meme-done', '1');
        const txt = bb.textContent || '';
        if (!/\[(?:表情|发送了表情包)[：:]/.test(txt)) return;
        let html = bb.innerHTML;
        html = html.replace(/\[(?:表情|发送了表情包)[：:]\s*([^\]]+?)\]/g, (full, tag) => {
          const t = tag.trim();
          const m = S.memes.find(x => x.t === t) || S.memes.find(x => x.t.includes(t) || t.includes(x.t));
          if (!m || !m.img) return full;
          return `<img class="wx-msg-img sp-meme-img" src="${m.img}" title="${escHtml(m.t)}" style="max-width:128px;max-height:128px;border-radius:10px;display:block;margin:4px 0;cursor:pointer;">`;
        });
        bb.innerHTML = html;
        bb.querySelectorAll('.sp-meme-img').forEach(img => img.onclick = () => openImgView(img.src));
      });
    }

    function openMemePicker() {
      let mask = $('spMemeMask');
      if (!mask) {
        mask = document.createElement('div');
        mask.id = 'spMemeMask';
        mask.className = 'drawer';
        mask.style.zIndex = '2550';
        mask.innerHTML = `
          <div class="drawer-panel">
            <div class="drawer-head">
              <span>表情包图库</span>
              <div style="display:flex;gap:6px;">
                <button class="bmini" id="spMemeImg">+ 上传图片</button>
                <button class="bmini danger" id="spMemeClose">关闭</button>
              </div>
            </div>
            <div class="drawer-body" id="spMemeBody"></div>
          </div>`;
        document.body.appendChild(mask);
        mask.querySelector('#spMemeClose').onclick = () => mask.classList.remove('show');
        mask.onclick = e => { if (e.target === mask) mask.classList.remove('show'); };
        mask.querySelector('#spMemeImg').onclick = () => {
          pickImage(dataUrl => {
            openFormModal('标注情绪标签', [{
              key: 't',
              label: '情绪词（AI 会按这个词理解并主动调用此表情包）',
              placeholder: '例如：委屈 / 贴贴 / 无语 / 哼'
            }], d => {
              const t = (d.t || '').trim() || '表情';
              S.memes.unshift({ img: dataUrl, t });
              saveState(true); drawMemes(); toast('已存入表情包图库');
            });
          }, 360);
        };
      }

      function drawMemes() {
        const bd = $('spMemeBody');
        if (!S.memes.length) {
          bd.innerHTML = '<div class="card" style="text-align:center;color:var(--sub);padding:30px 14px;line-height:1.7;">暂无表情包<br>点击右上角「+ 上传图片」并标注情绪词，即可与角色双向斗图</div>';
          return;
        }
        bd.innerHTML = `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;">
          ${S.memes.map((m, i) => `
            <div class="card sp-meme-card" data-i="${i}" style="margin:0;padding:10px 6px;text-align:center;cursor:pointer;position:relative;">
              <button class="sp-meme-del" data-i="${i}" style="position:absolute;top:4px;right:4px;border:none;background:rgba(0,0,0,.42);color:#fff;border-radius:50%;width:18px;height:18px;font-size:11px;cursor:pointer;line-height:18px;">×</button>
              <img src="${m.img}" style="width:72px;height:72px;object-fit:cover;border-radius:10px;display:block;margin:0 auto;">
              <div style="font-size:11.5px;color:var(--sub);margin-top:6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(m.t)}</div>
            </div>`).join('')}
        </div>`;

        bd.querySelectorAll('.sp-meme-del').forEach(b => b.onclick = e => {
          e.stopPropagation();
          S.memes.splice(Number(b.dataset.i), 1);
          saveState(true); drawMemes();
        });
        bd.querySelectorAll('.sp-meme-card').forEach(el => el.onclick = () => {
          const m = S.memes[Number(el.dataset.i)];
          if (!m) return;
          mask.classList.remove('show');
          const rInp = $('rInp'), rSend = $('rSend');
          if (!rInp || !rSend) return;
          rInp.value = `[表情:${m.t}]`;
          rSend.click();
        });
      }
      drawMemes();
      mask.classList.add('show');
    }

    // 监听小手机界面变化：注入浏览器、表情包按钮、粤语选项，并实时渲染表情包图片
    const wBody = $('wBody');
    if (wBody) {
      new MutationObserver(() => {
        if ($('wTitle')?.textContent === '浏览器' && !wBody.querySelector('#brQ')) {
          renderHotBrowser(wBody);
        }
        const plus = $('wPlusPanel');
        if (plus && !$('wpMeme')) {
          const item = document.createElement('div');
          item.className = 'wx-p-item';
          item.id = 'wpMeme';
          item.innerHTML = `<div class="wx-p-ic">${ICO.meme}</div><span class="wx-p-lbl">表情包</span>`;
          item.onclick = () => { plus.classList.remove('show'); openMemePicker(); };
          plus.appendChild(item);
        }
        // 自动给微信设置的语音语言下拉框补上「粤语」选项
        const vlSel = $('wsVL');
        if (vlSel && !vlSel.querySelector('option[value="yue"]')) {
          const opt = document.createElement('option');
          opt.value = 'yue';
          opt.textContent = '粤语';
          vlSel.appendChild(opt);
          vlSel.value = S.wcSet?.voiceLang || 'ja';
        }
        renderMemesInChat();
      }).observe(wBody, { childList: true, subtree: true });
    }
  }

  if (window.SP_API) initPlugin(window.SP_API);
  else window.addEventListener('sp-ready', () => initPlugin(window.SP_API));
})();
