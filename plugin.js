/* === 小手机官方扩展插件 · 彻底修复与全站去Emoji版 (plugin.js) === */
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

    const svg = (paths, sz = 16, sw = 1.9) =>
      `<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:middle;">${paths}</svg>`;

    const ICO = {
      mem: svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>', 14),
      map: svg('<polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/>', 14),
      chart: svg('<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>', 14),
      search: svg('<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>', 14),
      gear: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>', 14),
      copy: svg('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>', 13),
      edit: svg('<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>', 13),
      eye: svg('<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>', 13),
      img: svg('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>', 13),
      refresh: svg('<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>', 13),
      play: svg('<polygon points="5 3 19 12 5 21 5 3"/>', 13),
      pause: svg('<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>', 13),
      del: svg('<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>', 13),
      mic: svg('<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/>', 16),
      meme: svg('<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>', 22),
      app_wechat: svg('<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>', 24, 1.7),
      app_forum: svg('<path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-6h6v6"/>', 24, 1.7),
      app_collection: svg('<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>', 24, 1.7),
      app_notes: svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>', 24, 1.7),
      app_album: svg('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>', 24, 1.7),
      app_diary: svg('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>', 24, 1.7),
      app_shopping: svg('<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>', 24, 1.7),
      app_wallet: svg('<rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/>', 24, 1.7),
      app_theme: svg('<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/>', 24, 1.7),
      app_settings: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>', 24, 1.7),
      app_phone: svg('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>', 22, 1.7),
      app_browser: svg('<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>', 22, 1.7),
      app_contacts: svg('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', 22, 1.7),
      tab_chat: svg('<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>', 17),
      tab_mom: svg('<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/>', 17),
      tab_me: svg('<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>', 17)
    };

    /* =========================================================
       0. 插件数据独立双保险（防导出/导入存档后丢失）
       ========================================================= */
    const PLUG_KEY = 'sp_plugin_store_v2';
    let plugBackup = {};
    try { plugBackup = JSON.parse(localStorage.getItem(PLUG_KEY) || '{}') || {}; } catch (_) {}

    if (!Array.isArray(S.hotSearch) || !S.hotSearch.length) S.hotSearch = Array.isArray(plugBackup.hotSearch) ? plugBackup.hotSearch : [];
    if (!Array.isArray(S.wikiHist) || !S.wikiHist.length) S.wikiHist = Array.isArray(plugBackup.wikiHist) ? plugBackup.wikiHist : [];
    if (!Array.isArray(S.memes) || !S.memes.length) S.memes = Array.isArray(plugBackup.memes) ? plugBackup.memes : [];
    S.memes = S.memes.filter(m => m && m.img);

    function savePluginData() {
      try {
        localStorage.setItem(PLUG_KEY, JSON.stringify({ memes: S.memes, hotSearch: S.hotSearch, wikiHist: S.wikiHist }));
      } catch (_) {}
      saveState(true);
    }

    /* =========================================================
       1. 全站彻底去 Emoji（图标换线条 + 界面文本自动清除 Emoji）
       ========================================================= */
    const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu;

    function cleanUiTextEmojis() {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
      let node;
      while ((node = walker.nextNode())) {
        const val = node.nodeValue;
        if (!val || !EMOJI_RE.test(val)) continue;
        const p = node.parentElement;
        if (!p) continue;
        // 保护聊天正文、输入框、论坛正文、日记正文，只清理 UI 界面文字
        if (p.closest('.s-bubble, .bb, .f-pbody, .f-cmts, .cmts, .cream-thought, textarea, input, pre, code')) continue;
        const cleaned = val.replace(EMOJI_RE, '').replace(/^\s+/, '');
        if (cleaned !== val) node.nodeValue = cleaned;
      }
    }

    function stripEmojisToLineIcons() {
      const mapBtn = $('btnStoryMap');
      if (mapBtn && !mapBtn.dataset.icoDone) {
        mapBtn.dataset.icoDone = '1';
        const sp = mapBtn.querySelector('span:first-child');
        if (sp) sp.innerHTML = ICO.map;
      }
      const headMap = { btnCtxInfo: ICO.chart, btnStorySearch: ICO.search, btnStorySet: ICO.gear };
      Object.entries(headMap).forEach(([id, icon]) => {
        const el = $(id);
        if (el && !el.dataset.icoDone) { el.dataset.icoDone = '1'; el.innerHTML = icon; }
      });

      const actMap = [
        ['.s-copy', ICO.copy], ['.s-edit', ICO.edit], ['.s-eye', ICO.eye],
        ['.s-genimg', ICO.img], ['.s-roll', ICO.refresh], ['.s-uroll', ICO.refresh],
        ['.s-cont', ICO.play], ['.s-stop', ICO.pause], ['.s-del', ICO.del], ['.s-opt-cp', ICO.copy]
      ];
      actMap.forEach(([sel, icon]) => {
        document.querySelectorAll(`${sel}:not([data-ico-done])`).forEach(el => {
          el.dataset.icoDone = '1';
          el.innerHTML = icon;
        });
      });

      document.querySelectorAll('.app[data-id]:not([data-custom="1"]):not([data-ico-done])').forEach(el => {
        const icon = ICO['app_' + el.dataset.id];
        if (icon) {
          el.dataset.icoDone = '1';
          const box = el.querySelector('.aicon');
          if (box) box.innerHTML = icon;
        }
      });

      const tabMap = { tChat: ICO.tab_chat, tMom: ICO.tab_mom, tMe: ICO.tab_me };
      Object.entries(tabMap).forEach(([id, icon]) => {
        const el = $(id);
        if (el && !el.dataset.icoDone) {
          el.dataset.icoDone = '1';
          const sp = el.querySelector('span:first-child');
          if (sp) sp.innerHTML = icon;
        }
      });

      const rMic = $('rMic');
      if (rMic && !rMic.dataset.icoDone) { rMic.dataset.icoDone = '1'; rMic.innerHTML = ICO.mic; }

      // 隐藏后台中心卡片上的大号 Emoji 图标
      document.querySelectorAll('.hub-ic').forEach(el => { el.style.display = 'none'; });

      cleanUiTextEmojis();
    }

    /* =========================================================
       2. AI 自建小手机软件（iframe）数据桥梁
       ========================================================= */
    window.addEventListener('message', e => {
      const d = e.data;
      if (!d || typeof d !== 'object' || !d.spAction) return;
      if (d.spAction === 'get_state') {
        const sess = getPhoneSess();
        e.source?.postMessage({
          spReply: 'state', wallet: S.wallet?.bal || 0, owner: S.owner?.name || '我',
          charStats: sess?.charStats || {}, contacts: (S.contacts || []).map(c => ({ id: c.id, name: c.name }))
        }, '*');
      } else if (d.spAction === 'send_story' && d.text) {
        const inp = $('storyInput'), btn = $('btnStorySend');
        if (inp && btn) { $('phoneOverlay')?.classList.remove('open'); inp.value = String(d.text); btn.click(); }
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
       3. 当前窗口「长期记忆」后台管理（自动注入 + 总结 + 改删）
       ========================================================= */
    function syncSessLongMem(sess) {
      if (!sess) return;
      if (!Array.isArray(sess.longMemories)) sess.longMemories = [];
      const wbId = 'wb_ltm_' + sess.id;
      let bk = S.worldBooks.find(b => b.id === wbId);
      const activeList = sess.longMemories.filter(m => m.enabled !== false && String(m.text || '').trim());
      if (!activeList.length) { if (bk) bk.entries = []; saveState(true); return; }
      if (!bk) { bk = { id: wbId, name: `[窗口长期记忆] ${sess.title}`, entries: [] }; S.worldBooks.push(bk); }
      else bk.name = `[窗口长期记忆] ${sess.title}`;
      bk.entries = activeList.map((m, idx) => ({
        uid: idx, id: 'ltm_' + m.id, comment: m.title || `长期记忆 #${idx + 1}`,
        key: [], keysecondary: [], content: m.text.trim(), constant: true, selective: false,
        order: 999 - idx, position: 0, disable: false, probability: 100, useProbability: true, depth: 4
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
        mask.id = 'spLtmMask'; mask.className = 'drawer'; mask.style.zIndex = '2540';
        mask.innerHTML = `<div class="drawer-panel"><div class="drawer-head"><span id="spLtmTitle">窗口长期记忆</span><div style="display:flex;gap:6px;"><button class="bmini" id="spLtmAi">AI 总结</button><button class="bmini" id="spLtmAdd">+ 添加</button><button class="bmini danger" id="spLtmClose">关闭</button></div></div><div class="drawer-body" id="spLtmBody"></div></div>`;
        document.body.appendChild(mask);
        mask.querySelector('#spLtmClose').onclick = () => mask.classList.remove('show');
        mask.onclick = e => { if (e.target === mask) mask.classList.remove('show'); };
      }
      const draw = () => {
        const cur = getCurSess();
        if (!Array.isArray(cur.longMemories)) cur.longMemories = [];
        $('spLtmTitle').textContent = `长期记忆 · ${cur.title}`;
        const bd = $('spLtmBody'), list = cur.longMemories;
        bd.innerHTML = `<div style="font-size:11.5px;color:var(--sub);margin:0 2px 10px;">已勾选记忆自动常驻注入当前窗口（${list.filter(x => x.enabled !== false).length}/${list.length} 条生效）。</div>${list.length ? list.map((m, i) => `<div class="card" style="${m.enabled === false ? 'opacity:.5;' : 'border-color:var(--b-gold);'}"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;"><label style="display:flex;align-items:center;gap:7px;font-size:12.5px;font-weight:700;cursor:pointer;flex:1;min-width:0;"><input type="checkbox" class="ltm-tg" data-i="${i}" ${m.enabled !== false ? 'checked' : ''} style="width:16px;height:16px;accent-color:var(--gold);flex-shrink:0;"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(m.title || '剧情记忆')}</span></label><div style="display:flex;gap:5px;flex-shrink:0;"><button class="bmini ltm-ed" data-i="${i}">${ICO.edit}</button><button class="bmini danger ltm-dl" data-i="${i}">${ICO.del}</button></div></div><div style="font-size:12.5px;line-height:1.6;white-space:pre-wrap;color:var(--text);">${escHtml(m.text)}</div><div style="font-size:10.5px;color:var(--sub);margin-top:6px;">${escHtml(m.time || '')}</div></div>`).join('') : '<div class="card" style="text-align:center;color:var(--sub);padding:28px 14px;">暂无窗口长期记忆</div>'}`;
        bd.querySelectorAll('.ltm-tg').forEach(el => el.onchange = () => { const it = cur.longMemories[Number(el.dataset.i)]; if (it) { it.enabled = el.checked; syncSessLongMem(cur); draw(); } });
        bd.querySelectorAll('.ltm-ed').forEach(b => b.onclick = () => { const it = cur.longMemories[Number(b.dataset.i)]; if (it) openEditModal(`编辑记忆 · ${it.title || ''}`, it.text, nv => { if (nv.trim()) { it.text = nv.trim(); syncSessLongMem(cur); draw(); toast('已更新'); } }); });
        bd.querySelectorAll('.ltm-dl').forEach(b => b.onclick = () => { cur.longMemories.splice(Number(b.dataset.i), 1); syncSessLongMem(cur); draw(); toast('已删除'); });
      };
      mask.querySelector('#spLtmAdd').onclick = () => {
        const cur = getCurSess();
        openFormModal('添加窗口长期记忆', [{ key: 'title', label: '记忆标题' }, { key: 'text', label: '记忆内容', type: 'textarea' }], d => {
          if (!d.text?.trim()) return;
          cur.longMemories.unshift({ id: Date.now() + '_' + Math.floor(Math.random() * 999), title: (d.title || '').trim() || `剧情记忆 (${new Date().toLocaleDateString()})`, text: d.text.trim(), enabled: true, time: new Date().toLocaleString() });
          syncSessLongMem(cur); draw(); toast('已存入');
        }, '保存');
      };
      mask.querySelector('#spLtmAi').onclick = () => {
        const cur = getCurSess(), ms = cur.messages || [];
        if (!ms.length) { toast('当前窗口暂无剧情'); return; }
        openFormModal('AI 自动总结剧情', [{ key: 'cnt', label: `总结最近多少条（共 ${ms.length} 条）`, type: 'number', value: String(Math.min(20, ms.length)) }, { key: 'title', label: '记忆标题（选填）' }], async d => {
          const n = Math.max(2, Math.min(ms.length, Number(d.cnt) || 20));
          const slice = ms.slice(-n).map(m => `${m.role === 'user' ? S.owner.name : '剧情'}: ${String(m.content || '').slice(0, 600)}`).join('\n\n');
          toast('正在总结剧情...');
          try {
            const sum = await callPhoneLLM('你是剧情长期记忆整理助手。请将以下互动剧情浓缩成 150~280 字的客观摘要，保留关键事件、人物关系变化、重要约定与伏笔。直接输出正文。', [{ role: 'user', content: slice }], '剧情总结');
            openEditModal('确认存入长期记忆', sum.trim(), finalTxt => {
              if (!finalTxt.trim()) return;
              cur.longMemories.unshift({ id: Date.now() + '_' + Math.floor(Math.random() * 999), title: (d.title || '').trim() || `阶段总结 (${new Date().toLocaleDateString()})`, text: finalTxt.trim(), enabled: true, time: new Date().toLocaleString() });
              syncSessLongMem(cur); draw(); toast('已存入长期记忆');
            });
          } catch (err) { alertBox('总结失败', err.message); }
        }, '开始总结');
      };
      draw(); mask.classList.add('show');
    }

    const hbtns = document.querySelector('.story-hbtns');
    if (hbtns && !$('btnStoryMem')) {
      const memBtn = document.createElement('button');
      memBtn.className = 'bmini'; memBtn.id = 'btnStoryMem'; memBtn.title = '当前窗口长期记忆与总结';
      memBtn.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;';
      memBtn.innerHTML = ICO.mem; memBtn.onclick = openLongMemPanel;
      hbtns.insertBefore(memBtn, hbtns.firstChild);
    }

    /* =========================================================
       4. 浏览器升级：世界热搜 + 词条新闻 + 评论区（3~5条评论/用户评论/刷新）
       ========================================================= */
    function renderHotBrowser(c) {
      let busy = false;
      const getCtx = () => {
        const ph = getPhoneSess();
        const rec = (ph.messages || []).slice(-6).map(m => `${m.role === 'user' ? '用户' : '剧情'}: ${String(m.content || '').slice(0, 350)}`).join('\n');
        const chars = S.cards.filter(k => (ph.boundCardIds || []).includes(k.id)).map(k => `${k.name}(${(k.personality || k.description || '').slice(0, 50)})`).join('、');
        return `【窗口】：${ph.title}\n【登场角色】：${chars || '无'}\n【最新剧情】：\n${rec || '无'}`;
      };

      const draw = () => {
        c.innerHTML = `
          <div style="padding:14px;">
            <div class="card" style="border-color:var(--b-gold);padding:10px 12px;">
              <div style="display:flex;gap:6px;align-items:center;">
                <input class="inp" id="brQ" placeholder="搜索角色、事件、地点百科..." style="padding:7px 10px;font-size:12.5px;">
                <button class="btn" id="brGo" style="width:62px;padding:7px 0;display:inline-flex;align-items:center;justify-content:center;gap:4px;">${ICO.search} 搜</button>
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
              <div class="ctitle" style="padding:0 4px;"><b style="color:var(--gold);">词条与新闻报道</b><button class="bmini danger" id="brClr">清空</button></div>
              ${S.wikiHist.map((w, wi) => `
                <div class="card">
                  <div style="display:flex;justify-content:space-between;margin-bottom:5px;">
                    <b style="color:var(--gold);font-size:13.5px;">${escHtml(w.q)}</b>
                    <span style="font-size:10.5px;color:var(--sub);">${escHtml(w.time || '')}</span>
                  </div>
                  <div style="font-size:12.5px;line-height:1.65;white-space:pre-wrap;margin-bottom:8px;">${escHtml(w.a)}</div>
                  ${Array.isArray(w.cmts) && w.cmts.length ? `
                    <div class="cmts" style="margin-bottom:8px;">
                      ${w.cmts.map((cm, ci) => `<div><span style="color:var(--sub);font-size:10px;">#${ci + 1}</span> <b style="color:var(--gold);">${escHtml(cm.author)}:</b> ${escHtml(cm.text)}</div>`).join('')}
                    </div>` : ''}
                  <div style="display:flex;gap:6px;margin-bottom:7px;">
                    <input class="inp br-ci" data-wi="${wi}" placeholder="发表你的评论..." style="padding:6px 9px;font-size:12px;">
                    <button class="bmini br-cg" data-wi="${wi}">评论</button>
                  </div>
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <button class="bmini br-rc" data-wi="${wi}" style="display:inline-flex;align-items:center;gap:4px;">${ICO.refresh} 刷新评论 (${(w.cmts || []).length})</button>
                    <button class="bmini danger br-dw" data-wi="${wi}">${ICO.del}</button>
                  </div>
                </div>`).join('')}` : ''}
          </div>`;

        const refreshWikiCmts = async wi => {
          const w = S.wikiHist[wi];
          if (!w || busy) return;
          busy = true; toast('正在刷新 3~5 条评论...');
          try {
            const oldC = (w.cmts || []).slice(-8).map(x => `${x.author}: ${x.text}`).join('\n');
            const raw = await callPhoneLLM(
              '你是新闻评论区引擎。请根据新闻内容和剧情背景，生成 3~5 条自然生动的网友/角色评论。原著角色也可以潜伏评论，但必须根据性格爱好自取贴合人设的网名（不用真名，用语气体现身份）。只输出 JSON 数组：[{"author":"网名","text":"评论内容"}]',
              [{ role: 'user', content: `${getCtx()}\n【新闻标题】：${w.q}\n【新闻正文】：${w.a}\n【已有评论】：\n${oldC || '无'}` }], w.q
            );
            const arr = extractJson(raw);
            if (!Array.isArray(arr) || !arr.length) throw new Error('未返回有效评论');
            w.cmts = Array.isArray(w.cmts) ? w.cmts : [];
            arr.slice(0, 5).forEach(cm => { if (cm?.text) w.cmts.push({ author: String(cm.author || '路人网友'), text: String(cm.text).trim() }); });
            savePluginData(); draw(); toast(`新增 ${Math.min(5, arr.length)} 条评论`);
          } catch (e) { alertBox('刷新评论失败', e.message); }
          finally { busy = false; }
        };

        const doSearch = async q => {
          const kw = String(q || '').trim();
          if (!kw || busy) return;
          busy = true; toast(`正在检索「${kw}」...`);
          try {
            const raw = await callPhoneLLM(
              '你是世界百科与新闻搜索引擎。请结合当前剧情，以新闻报道或词条口吻介绍该关键词，并附带 3~5 条网友/角色评论（角色按性格自取网名）。只输出 JSON：{"article":"120~220字正文","comments":[{"author":"网名","text":"评论"}]}',
              [{ role: 'user', content: `${getCtx()}\n\n请检索关键词：${kw}` }], kw
            );
            let article = raw.trim(), cmts = [];
            try {
              const obj = extractJson(raw);
              if (obj && obj.article) {
                article = String(obj.article).trim();
                if (Array.isArray(obj.comments)) cmts = obj.comments.slice(0, 5).map(x => ({ author: String(x.author || '网友'), text: String(x.text || '').trim() })).filter(x => x.text);
              }
            } catch (_) {}
            S.wikiHist.unshift({ q: kw, a: article, cmts, time: new Date().toTimeString().slice(0, 5) });
            S.wikiHist = S.wikiHist.slice(0, 20);
            savePluginData(); draw();
          } catch (e) { alertBox('搜索失败', e.message); }
          finally { busy = false; }
        };

        c.querySelector('#brGo').onclick = () => doSearch(c.querySelector('#brQ').value);
        c.querySelector('#brQ').onkeydown = e => { if (e.key === 'Enter') doSearch(e.target.value); };
        c.querySelectorAll('.br-hot').forEach(el => el.onclick = () => { const h = S.hotSearch[Number(el.dataset.i)]; if (h) doSearch(h.title); });
        c.querySelectorAll('.br-rc').forEach(b => b.onclick = () => refreshWikiCmts(Number(b.dataset.wi)));
        c.querySelectorAll('.br-dw').forEach(b => b.onclick = () => { S.wikiHist.splice(Number(b.dataset.wi), 1); savePluginData(); draw(); });
        c.querySelectorAll('.br-cg').forEach(b => b.onclick = async () => {
          const wi = Number(b.dataset.wi), w = S.wikiHist[wi], inp = c.querySelector(`.br-ci[data-wi="${wi}"]`), tx = (inp?.value || '').trim();
          if (!w || !tx) return;
          w.cmts = Array.isArray(w.cmts) ? w.cmts : [];
          w.cmts.push({ author: S.owner?.name || '我', text: tx, isUser: true });
          inp.value = ''; savePluginData(); draw();
          await refreshWikiCmts(wi);
        });
        c.querySelector('#brRef').onclick = async () => {
          if (busy) return; busy = true; toast('正在刷新今日热搜...');
          try {
            const raw = await callPhoneLLM('你是世界热搜榜引擎。请紧贴当前剧情背景，生成 5 条生动有趣的校园八卦、城市新闻或热点话题。只输出 JSON 数组：[{"title":"热搜标题","tag":"热/爆/新","desc":"20~40字简短导语"}]', [{ role: 'user', content: getCtx() }], '热搜');
            const arr = extractJson(raw);
            if (!Array.isArray(arr) || !arr.length) throw new Error('未返回有效热搜');
            S.hotSearch = arr.slice(0, 6);
            savePluginData(); draw(); toast('热搜已刷新');
          } catch (e) { alertBox('刷新失败', e.message); }
          finally { busy = false; }
        };
        const clr = c.querySelector('#brClr');
        if (clr) clr.onclick = () => { S.wikiHist = []; savePluginData(); draw(); };
      };
      draw();
    }

    /* =========================================================
       5. 微信单角色独立设置 vs 全局设置 + 语音/通话/文字彻底不串台
       ========================================================= */
    let activeContactId = null;
    function getActiveContact() {
      if (activeContactId) {
        const hit = S.contacts.find(x => x.id === activeContactId);
        if (hit) return hit;
      }
      // 兜底：通过当前聊天室标题反查好友
      const rTitle = $('rTitle')?.textContent?.trim();
      if (rTitle && $('wRoom')?.classList.contains('active')) {
        return S.contacts.find(x => x.name === rTitle) || null;
      }
      return null;
    }

    function syncContactVoiceToWcSet(ct) {
      if (!ct) return;
      if (ct.voiceReply === undefined) ct.voiceReply = false;
      if (!ct.voiceLang) ct.voiceLang = 'ja';
      S.wcSet.voiceReply = !!ct.voiceReply;
      S.wcSet.voiceLang = ct.voiceLang;
    }

    document.addEventListener('click', e => {
      const row = e.target.closest?.('.wc-row[data-cid]');
      if (row) {
        activeContactId = row.dataset.cid;
        syncContactVoiceToWcSet(getActiveContact());
      } else if (e.target.closest?.('#rBack') || e.target.closest?.('.wc-row[data-gid]')) {
        activeContactId = null;
      }
    }, true);

    const LANG_NAMES = { zh: '中文', yue: '粤语', en: '英文', ja: '日文' };
    const VOICE_LANG_RULES = {
      ja: '【唯一语言铁律·日文】：本轮必须 100% 只用自然日语口语说话，并把中文翻译放在全角中文括号（）内，括号外严禁出现任何中文或英文！',
      en: '【唯一语言铁律·英文】：本轮必须 100% 只用自然英文口语说话，并把中文翻译放在全角中文括号（）内，括号外严禁出现任何中文或日语！',
      zh: '【唯一语言铁律·中文】：本轮必须 100% 只用自然普通话中文口语说话，不需要任何括号翻译，严禁夹杂任何日语、英文或粤语！',
      yue: '【唯一语言铁律·粤语】：本轮必须 100% 只用自然地道的粤语口语说话（例如：唔该、咁样、好挂住你、做咩呀），不需要普通话括号翻译，严禁夹杂任何日语或英文！'
    };

    const origFetch = window.fetch.bind(window);
    window.fetch = function (url, opts) {
      try {
        const uStr = String(url || '');
        const ct = getActiveContact();
        const curLang = (ct && ct.voiceLang) || S.wcSet?.voiceLang || 'ja';

        // A. MiniMax 语音请求：严格按当前角色语种修正 language_boost
        if (uStr.includes('t2a_v2') && opts && typeof opts.body === 'string') {
          const b = JSON.parse(opts.body);
          if (curLang === 'yue') b.language_boost = 'Chinese,Yue';
          else if (curLang === 'zh') b.language_boost = 'Chinese';
          else if (curLang === 'en') b.language_boost = 'English';
          else b.language_boost = 'Japanese';
          opts = { ...opts, body: JSON.stringify(b) };
        }

        // B. 微信对话请求：先清除原代码冲突指令，再注入唯一铁律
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
              sys += '\n\n【最高优先级·纯文字模式铁律】：当前为纯中文文字聊天！彻底忽略历史记录中此前的语音、通话、日语、英语、粤语或括号翻译！必须只用自然日常中文回复，连续发 1~3 条短消息并用 ||| 分隔！';
              modified = true;
            } else if (isWxVoice || isWxCall) {
              // 彻底抹掉原代码注入的旧语言铁律，防止和插件打架
              sys = sys.replace(/【语音(?:语言)?铁律】：[^\n]+/g, '');
              sys = sys.replace(/可以连续发1~2条短语音，用 \|\|\| 分隔，不要序号。/g, '只能回复 1 条完整语音，严禁使用 ||| 分隔！');
              sys += `\n\n${VOICE_LANG_RULES[curLang] || VOICE_LANG_RULES.ja}\n【条数铁律】：只允许回复 1 条连贯口语，严禁使用 ||| 拆分，彻底忽略历史记录中其他语言的干扰！`;

              // 同步修正通话开场白里的提示语种
              const lastMsg = bodyObj.messages[bodyObj.messages.length - 1];
              if (lastMsg && lastMsg.role === 'user' && typeof lastMsg.content === 'string' && lastMsg.content.includes('拨通了语音电话')) {
                lastMsg.content = `（${S.owner?.name || '我'}拨通了语音电话，请严格只用${LANG_NAMES[curLang] || '日文'}开口打招呼）`;
              }
              modified = true;
            }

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

    // 彻底拆分「单角色设置」与「微信全局设置」（用内部标记确保每次打开都生效）
    function refineWechatSettingsPanel() {
      const sBody = $('sBody');
      if (!sBody || !sBody.children.length || sBody.querySelector('.sp-set-done')) return;

      const marker = document.createElement('div');
      marker.className = 'sp-set-done';
      marker.style.display = 'none';
      sBody.appendChild(marker);

      const inRoom = $('wRoom')?.classList.contains('active');
      const ct = inRoom ? getActiveContact() : null;

      const cardOf = sel => sBody.querySelector(sel)?.closest('.card');
      const voiceCard = cardOf('#wsVR');
      const psCard = cardOf('#wPS');
      const themeCard = cardOf('#wcUB');
      const proCard = cardOf('#wsP');
      const multiCard = cardOf('#wsM');
      const voiceInCard = cardOf('#wsV');
      const apiBtn = sBody.querySelector('#wsGA');

      if (inRoom && ct) {
        // 单人聊天设置：隐藏所有全局重复项，只留该角色专属项
        [voiceCard, psCard, themeCard, proCard, multiCard, voiceInCard, apiBtn].forEach(el => { if (el) el.style.display = 'none'; });

        syncContactVoiceToWcSet(ct);
        const charCard = document.createElement('div');
        charCard.className = 'card';
        charCard.style.borderColor = 'var(--gold)';
        charCard.innerHTML = `
          <div class="ctitle"><b style="color:var(--gold);">角色独立语音与互动</b></div>
          <label style="display:flex;justify-content:space-between;align-items:center;padding:5px 0 9px;border-bottom:1px solid var(--b-light);font-size:13px;">
            <span>允许该角色发语音回复（单条）</span>
            <input type="checkbox" id="spCharVR" ${ct.voiceReply ? 'checked' : ''} style="width:19px;height:19px;accent-color:var(--gold);">
          </label>
          <div style="margin:9px 0;padding-bottom:9px;border-bottom:1px solid var(--b-light);display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <span style="font-size:12.5px;">该角色语音 / 通话语言</span>
            <select class="sel" id="spCharVL" style="width:110px;padding:6px;font-size:12px;">
              <option value="zh" ${ct.voiceLang === 'zh' ? 'selected' : ''}>中文</option>
              <option value="yue" ${ct.voiceLang === 'yue' ? 'selected' : ''}>粤语</option>
              <option value="en" ${ct.voiceLang === 'en' ? 'selected' : ''}>英文</option>
              <option value="ja" ${ct.voiceLang === 'ja' ? 'selected' : ''}>日文</option>
            </select>
          </div>
          <label style="display:flex;justify-content:space-between;align-items:center;padding-top:2px;font-size:13px;">
            <span>允许该角色主动发消息</span>
            <input type="checkbox" id="spCharPro" ${ct.proactive ? 'checked' : ''} style="width:19px;height:19px;accent-color:var(--gold);">
          </label>`;

        const firstCard = sBody.querySelector('.card');
        if (firstCard && firstCard.nextSibling) sBody.insertBefore(charCard, firstCard.nextSibling);
        else sBody.appendChild(charCard);

        charCard.querySelector('#spCharVR').onchange = e => {
          ct.voiceReply = e.target.checked;
          syncContactVoiceToWcSet(ct);
          saveState(true);
          toast(ct.voiceReply ? '已开启该角色语音回复' : '已切回中文文字回复');
        };
        charCard.querySelector('#spCharVL').onchange = e => {
          ct.voiceLang = e.target.value;
          syncContactVoiceToWcSet(ct);
          saveState(true);
          toast(`该角色语音/通话语言已设为：${LANG_NAMES[ct.voiceLang] || ct.voiceLang}`);
        };
        charCard.querySelector('#spCharPro').onchange = e => {
          ct.proactive = e.target.checked;
          saveState(true);
        };
      } else {
        // 微信全局设置：彻底隐藏语音语言和主动发消息，只保留全局美化、记忆源、API
        if (voiceCard) voiceCard.style.display = 'none';
        if (proCard) proCard.style.display = 'none';
      }
    }

    function renderMemesInChat() {
      const box = $('rMsgs');
      if (!box || !S.memes.length) return;
      box.querySelectorAll('.bb:not([data-meme-done])').forEach(bb => {
        bb.setAttribute('data-meme-done', '1');
        if (!/\[(?:表情|发送了表情包)[：:]/.test(bb.textContent || '')) return;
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
        mask.id = 'spMemeMask'; mask.className = 'drawer'; mask.style.zIndex = '2550';
        mask.innerHTML = `<div class="drawer-panel"><div class="drawer-head"><span>表情包图库</span><div style="display:flex;gap:6px;"><button class="bmini" id="spMemeImg">+ 上传图片</button><button class="bmini danger" id="spMemeClose">关闭</button></div></div><div class="drawer-body" id="spMemeBody"></div></div>`;
        document.body.appendChild(mask);
        mask.querySelector('#spMemeClose').onclick = () => mask.classList.remove('show');
        mask.onclick = e => { if (e.target === mask) mask.classList.remove('show'); };
        mask.querySelector('#spMemeImg').onclick = () => {
          pickImage(dataUrl => {
            openFormModal('标注情绪标签', [{ key: 't', label: '情绪词（AI 会按这个词理解并主动调用）', placeholder: '例如：委屈 / 贴贴 / 无语 / 哼' }], d => {
              const t = (d.t || '').trim() || '表情';
              S.memes.unshift({ img: dataUrl, t });
              savePluginData(); drawMemes(); toast('已存入表情包图库');
            });
          }, 360);
        };
      }
      function drawMemes() {
        const bd = $('spMemeBody');
        if (!S.memes.length) {
          bd.innerHTML = '<div class="card" style="text-align:center;color:var(--sub);padding:30px 14px;line-height:1.7;">暂无表情包<br>点击右上角「+ 上传图片」并标注情绪词</div>';
          return;
        }
        bd.innerHTML = `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;">${S.memes.map((m, i) => `<div class="card sp-meme-card" data-i="${i}" style="margin:0;padding:10px 6px;text-align:center;cursor:pointer;position:relative;"><button class="sp-meme-del" data-i="${i}" style="position:absolute;top:4px;right:4px;border:none;background:rgba(0,0,0,.42);color:#fff;border-radius:50%;width:18px;height:18px;font-size:11px;cursor:pointer;line-height:18px;">×</button><img src="${m.img}" style="width:72px;height:72px;object-fit:cover;border-radius:10px;display:block;margin:0 auto;"><div style="font-size:11.5px;color:var(--sub);margin-top:6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(m.t)}</div></div>`).join('')}</div>`;
        bd.querySelectorAll('.sp-meme-del').forEach(b => b.onclick = e => { e.stopPropagation(); S.memes.splice(Number(b.dataset.i), 1); savePluginData(); drawMemes(); });
        bd.querySelectorAll('.sp-meme-card').forEach(el => el.onclick = () => {
          const m = S.memes[Number(el.dataset.i)]; if (!m) return;
          mask.classList.remove('show');
          const rInp = $('rInp'), rSend = $('rSend');
          if (rInp && rSend) { rInp.value = `[表情:${m.t}]`; rSend.click(); }
        });
      }
      drawMemes(); mask.classList.add('show');
    }

    stripEmojisToLineIcons();
    new MutationObserver(() => {
      stripEmojisToLineIcons();
      const wBody = $('wBody');
      if (wBody) {
        if ($('wTitle')?.textContent === '浏览器' && !wBody.querySelector('#brQ')) renderHotBrowser(wBody);
        const plus = $('wPlusPanel');
        if (plus && !$('wpMeme')) {
          const item = document.createElement('div');
          item.className = 'wx-p-item'; item.id = 'wpMeme';
          item.innerHTML = `<div class="wx-p-ic">${ICO.meme}</div><span class="wx-p-lbl">表情包</span>`;
          item.onclick = () => { plus.classList.remove('show'); openMemePicker(); };
          plus.appendChild(item);
        }
        renderMemesInChat();
        refineWechatSettingsPanel();
      }
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (window.SP_API) initPlugin(window.SP_API);
  else window.addEventListener('sp-ready', () => initPlugin(window.SP_API));
})();
