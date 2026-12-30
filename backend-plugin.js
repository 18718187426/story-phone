(function(){
  function initBackendPlugin(){
    const App=window.StoryApp;
    if(!App||!App.core)return;
    const C=App.core;
    const $=C.$;
    const {ic,escHtml,toast,alertBox,confirmBox,openFormModal}=App.ui;

    const drawerScrollMem={wbList:0,wbEntries:{},cardList:0};
    $('storyDrawerBody').addEventListener('scroll',()=>{
      const b=$('storyDrawerBody'),k=b.dataset.memKey;
      if(k)drawerScrollMem[k]=b.scrollTop;
    },{passive:true});

    function calcStats(sess){
      const S=App.getState();
      const maxT=Math.max(2,Number(S.story.api.maxTurns)||500),all=sess.messages||[],visible=all.filter(m=>!m.hiddenFromAi),hiddenCnt=all.length-visible.length,sent=visible.slice(-maxT);
      const rounds=Math.max(all.filter(m=>m.role==='user').length,all.filter(m=>m.role==='assistant').length);
      const sysTk=C.estTokens(sess.sysPrompt||''),histObjs=sent.map(m=>({role:m.role,content:m.content}));
      const trigCards=C.getMatchedCards(sess,histObjs,''),cBlk=trigCards.map(C.formatCardWithMemories).join('\n\n---\n\n');
      const cardTk=C.estTokens(cBlk),isPh=sess.id===S.phoneLinkedSessionId,phTk=C.estTokens(isPh?C.collectPhoneMem(sess):'');
      const lmTk=C.estTokens((sess.longMemories||[]).filter(m=>m.enabled!==false).map(m=>m.text).join('\n'));
      const mat=C.getMatchedWb(sess,(sess.sysPrompt||'')+'\n'+cBlk,histObjs,'',true);
      const wbTrTk=mat.reduce((s,e)=>s+C.estTokens(`[${e.comment}]\n${e.content}`),0);
      let wbAllTk=0,wbAllCnt=0;
      C.getActiveBooksForSess(sess).forEach(bk=>{
        (bk.entries||[]).forEach(e=>{
          if(!e.disable&&e.content.trim()){wbAllCnt++;wbAllTk+=C.estTokens(`[${e.comment}]\n${e.content}`);}
        });
      });
      const hSentTk=sent.reduce((s,m)=>s+C.estTokens(m.content)+4,0);
      let attTk=0,attFiles=0,attImgs=0;const sLen=sent.length;
      sent.forEach((m,idx)=>{
        const csw=m.swipes?.[m.swipeIdx||0];
        const atts=Array.isArray(csw?.attachments)?csw.attachments:(Array.isArray(m.attachments)?m.attachments:[]);
        atts.forEach(a=>{
          if(a.type==='file'&&a.text){attFiles++;attTk+=C.estTokens(`【附件文件：${a.name}】\n${a.text}`);}
          else if(a.type==='image'&&a.data){attImgs++;if(sLen-idx<=6)attTk+=850;}
        });
      });
      const tot=sysTk+lmTk+cardTk+wbTrTk+phTk+hSentTk+attTk;
      return{rounds,totalMsgs:all.length,hiddenCnt,sentCnt:sent.length,maxT,sysTk,lmTk,cardTk,trigCardCnt:trigCards.length,boundCardCnt:C.getBoundCardsForSess(sess).length,isPh,phTk,wbTrCnt:mat.length,wbTrTk,wbAllCnt,wbAllTk,hSentTk,attTk,attFiles,attImgs,tot,pct:Math.min(100,(tot/C.MAX_CTX)*100),rem:Math.max(0,C.MAX_CTX-tot)};
    }

    function openCtxInfoDrawer(){
      const sess=C.getCurSess(),st=calcStats(sess),b=$('storyDrawerBody');
      b.dataset.memKey='';
      App.setDrawerHead(`上下文容量 (1M) · ${sess.title}`,null);
      const lmCnt=(sess.longMemories||[]).filter(m=>m.enabled!==false).length;
      b.innerHTML=`<div class="card" style="border-color:var(--gold);"><div style="display:flex;justify-content:space-between;align-items:baseline;"><b style="color:var(--gold);font-size:15px;">已用 ${C.fmtNum(st.tot)} / 1,000,000</b><span style="font-size:12px;color:var(--gold);font-weight:700;">${st.pct.toFixed(2)}%</span></div><div class="ctx-track"><div class="ctx-fill" style="width:${Math.max(st.tot>0?1:0,st.pct)}%;"></div></div><div style="display:flex;justify-content:space-between;font-size:11px;color:var(--sub);"><span>剩余：${st.rem.toLocaleString()} tk</span><span>当前对话：<b>${st.rounds} 轮</b>（${st.totalMsgs} 条${st.hiddenCnt?` · 已隐藏 ${st.hiddenCnt} 条`:''}）</span></div>${st.hiddenCnt?`<div style="font-size:11px;color:var(--ok);margin-top:5px;">已有 ${st.hiddenCnt} 条旧楼层隐藏，本轮未发送（不计入 Token）</div>`:''}</div><div class="card"><div class="ctitle"><b style="color:var(--gold);">当前窗口上下文构成</b></div><div class="ctx-row"><span>系统提示词</span><b>${st.sysTk.toLocaleString()} tk</b></div><div class="ctx-row"><span>窗口长期记忆 (${lmCnt}条 · 冻结缓存区)</span><b>${st.lmTk.toLocaleString()} tk</b></div><div class="ctx-row"><span>本次触发世界书 (${st.wbTrCnt}条)</span><b>${st.wbTrTk.toLocaleString()} tk</b></div><div class="ctx-row"><span style="color:var(--sub);font-size:11.5px;">　↳ 本窗已勾选世界书 (${C.getActiveBooksForSess(sess).length}本/${st.wbAllCnt}条)</span><span style="color:var(--sub);font-size:11.5px;">${st.wbAllTk.toLocaleString()} tk</span></div><div class="ctx-row"><span>本次触发角色卡 (${st.trigCardCnt}/${st.boundCardCnt}张)</span><b>${st.cardTk.toLocaleString()} tk</b></div><div class="ctx-row"><span>小手机同步记忆 ${st.isPh?'<span style="color:var(--ok);font-size:10px;">(已绑定)</span>':'<span style="color:var(--sub);font-size:10px;">(未绑定)</span>'}</span><b>${st.phTk.toLocaleString()} tk</b></div><div class="ctx-row"><span>剧情对话 (实发 ${st.sentCnt}/${st.totalMsgs} 条${st.hiddenCnt?` · 藏${st.hiddenCnt}`:''})</span><b>${st.hSentTk.toLocaleString()} tk</b></div><div class="ctx-row"><span>附件占用 (${st.attFiles}文件 / ${st.attImgs}图)</span><b>${st.attTk.toLocaleString()} tk</b></div></div>`;
    }

    function openSessSidebar(){
      const S=App.getState(),body=$('sessDrawerBody'),curS=C.getCurSess(),phS=C.getPhoneSess();
      const listHtml=S.sessions.map(ss=>{
        const isC=ss.id===curS.id,isP=ss.id===phS.id,isRun=C.isSessBusy(ss.id),st=calcStats(ss);
        const wbCnt=C.getActiveBooksForSess(ss).length;
        return `<div class="sess-item ${isC?'active':''}" data-sid="${ss.id}"><div style="font-weight:700;font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(ss.title)}${isC?'<span class="sess-badge cur">当前</span>':''}${isP?'<span class="sess-badge ph">手机源</span>':''}${isRun?'<span class="sess-badge run">生成中</span>':''}</div><div style="font-size:11px;color:var(--sub);margin-top:5px;">${st.rounds} 轮 · ${ss.stream===false?'非流式':'流式'} · ${ss.statusCardEnabled===false?'无状态卡':'状态卡开'} · ${wbCnt}书</div><div style="display:flex;gap:6px;margin-top:9px;flex-wrap:wrap;">${!isP?`<button class="bmini s-bind-ph" data-sid="${ss.id}">绑给手机</button>`:''}<button class="bmini s-ren" data-sid="${ss.id}">改名</button>${S.sessions.length>1?`<button class="bmini danger s-rm" data-sid="${ss.id}">删除</button>`:''}</div></div>`;
      }).join('');
      body.innerHTML=`<div id="pluginSidebarTop"></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:12px;"><button class="btn" id="btnNewBlank" style="padding:9px 6px;font-size:12px;">新开空白窗口</button><button class="bmini" id="btnNewClone" style="padding:9px 6px;font-size:11.5px;">复制配置新开</button></div><div class="card" style="border-color:rgba(82,196,26,.45);padding:10px 12px;margin-bottom:12px;"><div style="font-size:11px;color:#389e0d;font-weight:700;">小手机记忆绑定源 · 支持多窗口同时生成</div><div style="font-size:12px;margin-top:3px;">当前锁定：<b>${escHtml(phS.title)}</b></div></div><div style="font-size:11.5px;color:var(--sub);margin:0 2px 8px;">全部窗口 (${S.sessions.length}个)</div>${listHtml}`;
      const topSlot=body.querySelector('#pluginSidebarTop');
      C.pluginHooks.onSidebarTop.forEach(fn=>{try{fn(topSlot);}catch(_){}});
      body.querySelector('#btnNewBlank').onclick=()=>{const ns=App.makeSess(`窗口 ${S.sessions.length+1}`);S.sessions.unshift(ns);S.activeSessionId=ns.id;App.saveState(true);$('sessDrawer').classList.remove('show');C.syncQuickModelBar();C.syncSendBtn();C.renderTopLoc();C.renderStory(false);toast('已新开：'+ns.title);};
      body.querySelector('#btnNewClone').onclick=()=>{const ns=App.makeSess(`窗口 ${S.sessions.length+1}`,C.getCurSess());S.sessions.unshift(ns);S.activeSessionId=ns.id;App.saveState(true);$('sessDrawer').classList.remove('show');C.syncQuickModelBar();C.syncSendBtn();C.renderTopLoc();C.renderStory(false);toast('已复制配置新开：'+ns.title);};
      body.querySelectorAll('.sess-item').forEach(el=>el.onclick=e=>{if(e.target.closest('button'))return;S.activeSessionId=el.dataset.sid;App.saveState(true);$('sessDrawer').classList.remove('show');$('searchInput').value='';C.runSearch();C.syncQuickModelBar();C.syncSendBtn();C.renderTopLoc();C.renderStory(false);toast('已切换至：'+C.getCurSess().title);});
      body.querySelectorAll('.s-bind-ph').forEach(b=>b.onclick=()=>{S.phoneLinkedSessionId=b.dataset.sid;App.saveState(true);openSessSidebar();toast('小手机已绑定：'+C.getPhoneSess().title);});
      body.querySelectorAll('.s-ren').forEach(b=>b.onclick=()=>{const s=S.sessions.find(x=>x.id===b.dataset.sid);if(!s)return;openFormModal('重命名窗口',[{key:'t',label:'新窗口名称',value:s.title}],d=>{if(d.t&&d.t.trim()){s.title=d.t.trim();App.saveState(true);openSessSidebar();}});});
      body.querySelectorAll('.s-rm').forEach(b=>b.onclick=()=>{if(S.sessions.length<=1)return;const s=S.sessions.find(x=>x.id===b.dataset.sid);if(!s)return;confirmBox('删除窗口',`确定删除【${escHtml(s.title)}】？`,()=>{C.stopStoryGen(s.id);S.sessions=S.sessions.filter(x=>x.id!==s.id);if(S.activeSessionId===s.id)S.activeSessionId=S.sessions[0].id;if(S.phoneLinkedSessionId===s.id)S.phoneLinkedSessionId=S.sessions[0].id;App.saveState(true);C.syncQuickModelBar();C.syncSendBtn();C.renderTopLoc();C.renderStory(false);openSessSidebar();});});
      $('sessDrawer').classList.add('show');
    }

    function openWindowSetDrawer(){
      const S=App.getState(),cfg=S.story.api,sess=C.getCurSess(),b=$('storyDrawerBody'),curSp=C.getSessStoryProv(sess),curIp=C.getSessImgProv(sess);
      b.dataset.memKey='';
      App.setDrawerHead(`当前窗口设置 · ${sess.title}`,null);
      const wbHtml=S.worldBooks.length?S.worldBooks.map(bk=>{
        const chk=(sess.boundWbIds||[]).includes(bk.id)?'checked':'';
        return `<label style="display:flex;align-items:center;justify-content:space-between;padding:4px 0;font-size:12.5px;"><span style="display:flex;align-items:center;gap:7px;overflow:hidden;"><input type="checkbox" class="ws-wb" value="${bk.id}" ${chk} style="accent-color:var(--gold);"><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(bk.name)}</span></span><span style="font-size:10px;color:var(--sub);">${bk.entries.length}条</span></label>`;
      }).join(''):'<div style="font-size:11px;color:var(--sub);">请先在后台全局设置中添加</div>';

      const ccHtml=S.cards.length?S.cards.map(k=>{
        const chk=(sess.boundCardIds||[]).includes(k.id)?'checked':'';
        return `<label style="display:flex;align-items:center;justify-content:space-between;padding:4px 0;font-size:12.5px;"><span style="display:flex;align-items:center;gap:7px;"><input type="checkbox" class="ws-cc" value="${k.id}" ${chk} style="accent-color:var(--gold);"><span class="bdot ${k.triggerMode==='constant'?'const':'key'}" style="margin:0;"></span><span>${escHtml(k.name)}</span></span><span style="font-size:10px;color:var(--gold);">${k.triggerMode==='constant'?'常驻':'关键词'}</span></label>`;
      }).join(''):'<div style="font-size:11px;color:var(--sub);">暂无角色卡</div>';

      const rgHtml=S.mapRegions.length?S.mapRegions.map(r=>{
        const chk=(sess.boundRegionIds||[]).includes(r.id)?'checked':'';
        const plCnt=(r.places||[]).length;
        return `<label style="display:flex;align-items:center;justify-content:space-between;padding:4px 0;font-size:12.5px;"><span style="display:flex;align-items:center;gap:7px;"><input type="checkbox" class="ws-rg" value="${r.id}" ${chk} style="accent-color:var(--gold);"><span>${escHtml(r.name)}</span></span><span style="font-size:10px;color:var(--sub);">${plCnt}地点</span></label>`;
      }).join(''):'<div style="font-size:11px;color:var(--sub);">暂无地图地区</div>';

      const sdHtml=S.statDefs.map(sd=>{
        const chk=(sess.boundStatIds||[]).includes(sd.id)?'checked':'';
        return `<label style="display:flex;align-items:center;justify-content:space-between;padding:4px 0;font-size:12.5px;"><span style="display:flex;align-items:center;gap:7px;"><input type="checkbox" class="ws-sd" value="${sd.id}" ${chk} style="accent-color:var(--gold);"><span>${escHtml(sd.name)}</span></span><span style="font-size:10px;color:var(--sub);">上限${sd.max}</span></label>`;
      }).join('');

      b.innerHTML=`
        <div style="font-size:11px;color:var(--ok);margin:0 2px 8px;">所有修改实时自动保存生效，无需手动点击保存</div>
        <div class="card"><div class="ctitle">窗口名称</div><input class="inp" id="wsTitle" value="${escHtml(sess.title)}"></div>
        <div class="card" style="border-color:rgba(82,196,26,.5);"><div class="ctitle"><b style="color:#389e0d;">小手机记忆绑定窗口</b></div><select class="sel" id="wsPB">${S.sessions.map(x=>`<option value="${x.id}" ${x.id===S.phoneLinkedSessionId?'selected':''}>${escHtml(x.title)}（${calcStats(x).rounds}轮）</option>`).join('')}</select></div>

        <div class="card" style="border-color:var(--b-gold);">
          <div class="ctitle"><b style="color:var(--gold);">本窗口剧情 API 线路与模型</b></div>
          <select class="sel" id="wsSp" style="margin-bottom:7px;">${S.storyProviders.map(p=>`<option value="${p.id}" ${p.id===curSp.id?'selected':''}>${escHtml(p.name)} (${p.vendor})</option>`).join('')}</select>
          <select class="sel" id="wsSm" style="margin-bottom:8px;"></select>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:7px;margin-bottom:8px;">
            <div><div style="font-size:10.5px;color:var(--sub);">温度</div><input type="number" step="0.05" min="0" max="2" class="inp" id="wsTp" value="${cfg.temp}" style="padding:6px;"></div>
            <div><div style="font-size:10.5px;color:var(--sub);">Top_P</div><input type="number" step="0.05" min="0" max="1" class="inp" id="wsPP" value="${cfg.topP}" style="padding:6px;"></div>
            <div><div style="font-size:10.5px;color:var(--sub);">携带条数</div><input type="number" min="4" max="2000" class="inp" id="wsTr" value="${cfg.maxTurns}" style="padding:6px;"></div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
            <span style="font-size:12.5px;">输出方式</span>
            <select class="sel" id="wsStrMode" style="width:175px;padding:6px;font-size:12px;">
              <option value="1" ${sess.stream!==false?'selected':''}>流式输出（打字机）</option>
              <option value="0" ${sess.stream===false?'selected':''}>非流式输出（整段一次出）</option>
            </select>
          </div>
          <label style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;padding:6px 0;border-top:1px solid var(--b-light);"><span>开启状态卡渲染（自动识别世界书栏目）</span><input type="checkbox" id="wsStCard" ${sess.statusCardEnabled!==false?'checked':''} style="width:18px;height:18px;accent-color:var(--gold);"></label>
          <label style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;padding:6px 0;border-top:1px solid var(--b-light);"><span>开启剧情行动选项渲染（含 CG 剧场）</span><input type="checkbox" id="wsChEn" ${sess.choicesEnabled!==false?'checked':''} style="width:18px;height:18px;accent-color:var(--gold);"></label>
          <label style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;padding-top:6px;border-top:1px solid var(--b-light);"><span>允许本窗口使用 MCP 调用手机与AI编写</span><input type="checkbox" id="wsMcp" ${sess.mcpEnabled!==false?'checked':''} style="width:18px;height:18px;accent-color:var(--ok);"></label>
        </div>

        <div id="wsRouteLockSlot"></div>

        <div class="card" style="border-color:rgba(249,140,180,.42);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><b style="color:#d84b82;">本窗口生图设置（默认 9:16 竖屏）</b><input type="checkbox" id="wsIgEn" ${sess.imgEnabled?'checked':''} style="width:18px;height:18px;accent-color:#f98cb4;"></div>
          <select class="sel" id="wsIp" style="margin-bottom:7px;">${S.imgProviders.map(p=>`<option value="${p.id}" ${p.id===curIp.id?'selected':''}>${escHtml(p.name)}</option>`).join('')}</select>
          <select class="sel" id="wsIm" style="margin-bottom:8px;"></select>
          <div class="ctitle" style="margin-bottom:4px;"><span style="font-size:11px;color:var(--sub);">生图系统提示词 / 画面风格要求</span><button class="bmini" id="wsIgSysBig">${ic('expand',11)} 放大</button></div>
          <textarea class="txt" id="wsIgSys" style="min-height:62px;font-size:12px;margin-bottom:7px;">${escHtml(sess.imgSysPrompt||'')}</textarea>
          <label style="display:flex;justify-content:space-between;align-items:center;font-size:12px;"><span>自动提炼并脱敏英文绘画 Prompt</span><input type="checkbox" id="wsIgP" ${sess.imgUsePromptLLM!==false?'checked':''} style="width:17px;height:17px;accent-color:#f98cb4;"></label>
        </div>

        <div class="card"><div class="ctitle"><span>本窗口系统提示词</span><button class="bmini" id="wsSysBig">${ic('expand',12)} 放大</button></div><textarea class="txt" id="wsSys" style="min-height:80px;">${escHtml(sess.sysPrompt||'')}</textarea></div>
        <div class="card"><div class="ctitle"><b>勾选世界书</b><span style="font-size:11px;color:var(--sub);">深度<input type="number" id="wsDepth" value="${sess.wbScanDepth||6}" style="width:42px;margin-left:4px;background:var(--inp-bg);border:1px solid var(--b-gold);border-radius:5px;color:var(--text);text-align:center;"></span></div>${wbHtml}</div>
        <div class="card"><div class="ctitle"><b>勾选角色卡</b></div>${ccHtml}</div>
        <div class="card"><div class="ctitle"><b>勾选地图地区</b></div>${rgHtml}</div>
        <div class="card"><div class="ctitle"><b>勾选角色数值维度</b></div>${sdHtml}</div>

        <div class="card" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <button class="bmini" id="wsExpChat" style="padding:9px;">导出本窗口对话</button>
          <button class="bmini" id="wsImpChat" style="padding:9px;">导入对话JSON</button>
        </div>
        <div style="margin-bottom:14px;"><button class="bmini danger" id="wsClr" style="width:100%;padding:10px;">清空本窗口</button></div>`;
      b.scrollTop=0;
      window.StoryRouteLock?.mountWindowSetting(b.querySelector('#wsRouteLockSlot'),sess);
      C.bindBigEdit(b,'#wsSysBig','#wsSys',`${sess.title} · 系统提示词`);
      C.bindBigEdit(b,'#wsIgSysBig','#wsIgSys',`${sess.title} · 生图系统提示词`);

      const fillSpModels=(pid,pref)=>{
        const p=S.storyProviders.find(x=>x.id===pid)||S.storyProviders[0];
        const ms=C.getProvActiveModels(p);
        const cur=pref&&ms.includes(pref)?pref:(ms.includes(p.model)?p.model:ms[0]);
        b.querySelector('#wsSm').innerHTML=ms.map(m=>`<option value="${m}" ${m===cur?'selected':''}>${m}</option>`).join('');
      };
      const fillIpModels=(pid,pref)=>{
        const p=S.imgProviders.find(x=>x.id===pid)||S.imgProviders[0];
        const ms=C.getProvActiveModels(p);
        const cur=pref&&ms.includes(pref)?pref:(ms.includes(p.model)?p.model:ms[0]);
        b.querySelector('#wsIm').innerHTML=ms.map(m=>`<option value="${m}" ${m===cur?'selected':''}>${m}</option>`).join('');
      };
      fillSpModels(curSp.id,sess.storyModel);
      fillIpModels(curIp.id,sess.imgModel);

      const syncWindowSet=(reRender=false)=>{
        sess.title=b.querySelector('#wsTitle').value.trim()||sess.title;
        $('storyDrawerTitle').textContent=`当前窗口设置 · ${sess.title}`;
        S.phoneLinkedSessionId=b.querySelector('#wsPB').value;
        sess.storyProviderId=b.querySelector('#wsSp').value;
        sess.storyModel=b.querySelector('#wsSm').value;
        const sp=C.getSessStoryProv(sess);if(sp)sp.model=sess.storyModel;
        const tpV=Number(b.querySelector('#wsTp').value);if(Number.isFinite(tpV))cfg.temp=tpV;
        const ppV=Number(b.querySelector('#wsPP').value);if(Number.isFinite(ppV))cfg.topP=ppV;
        cfg.maxTurns=Math.max(4,parseInt(b.querySelector('#wsTr').value)||500);
        sess.stream=b.querySelector('#wsStrMode').value==='1';
        sess.statusCardEnabled=b.querySelector('#wsStCard').checked;
        sess.choicesEnabled=b.querySelector('#wsChEn').checked;
        sess.mcpEnabled=b.querySelector('#wsMcp').checked;
        sess.imgEnabled=b.querySelector('#wsIgEn').checked;
        sess.imgProviderId=b.querySelector('#wsIp').value;
        sess.imgModel=b.querySelector('#wsIm').value;
        sess.imgSysPrompt=b.querySelector('#wsIgSys').value.trim();
        sess.imgUsePromptLLM=b.querySelector('#wsIgP').checked;
        sess.sysPrompt=b.querySelector('#wsSys').value.trim();
        sess.wbScanDepth=Math.max(1,parseInt(b.querySelector('#wsDepth').value)||6);
        sess.boundWbIds=Array.from(b.querySelectorAll('.ws-wb:checked')).map(x=>x.value);
        sess.boundCardIds=Array.from(b.querySelectorAll('.ws-cc:checked')).map(x=>x.value);
        sess.boundRegionIds=Array.from(b.querySelectorAll('.ws-rg:checked')).map(x=>x.value);
        sess.boundStatIds=Array.from(b.querySelectorAll('.ws-sd:checked')).map(x=>x.value);
        if(sess.curLoc&&!sess.boundRegionIds.includes(sess.curLoc.regionId))sess.curLoc=null;
        C.syncQuickModelBar();
        App.saveState(true);
        C.renderTopLoc();
        if(reRender)C.renderStory(true);
      };

      b.querySelector('#wsSp').onchange=e=>{fillSpModels(e.target.value,'');syncWindowSet(false);};
      b.querySelector('#wsIp').onchange=e=>{fillIpModels(e.target.value,'');syncWindowSet(false);};
      ['#wsPB','#wsSm','#wsStrMode','#wsStCard','#wsChEn','#wsMcp','#wsIgEn','#wsIm','#wsIgP'].forEach(sel=>{
        const el=b.querySelector(sel);if(el)el.onchange=()=>syncWindowSet(sel==='#wsStCard'||sel==='#wsChEn');
      });
      b.querySelectorAll('.ws-wb,.ws-cc,.ws-rg,.ws-sd').forEach(el=>el.onchange=()=>syncWindowSet(false));
      ['#wsTitle','#wsTp','#wsPP','#wsTr','#wsIgSys','#wsSys','#wsDepth'].forEach(sel=>{
        const el=b.querySelector(sel);if(el)el.oninput=()=>syncWindowSet(false);
      });

      b.querySelector('#wsExpChat').onclick=()=>{
        const exp={version:1,type:'chat_history',title:sess.title,exportedAt:Date.now(),messages:sess.messages.map(m=>({role:m.role,content:m.content,ts:m.ts||Date.now(),swipes:m.swipes,swipeIdx:m.swipeIdx,hiddenFromAi:!!m.hiddenFromAi}))};
        const a=document.createElement('a');
        a.href=URL.createObjectURL(new Blob([JSON.stringify(exp,null,2)],{type:'application/json'}));
        a.download=`${sess.title}_chat_${new Date().toISOString().slice(0,10)}.json`;
        a.click();
        toast('已导出本窗口对话 JSON');
      };
      b.querySelector('#wsImpChat').onclick=()=>{
        C.pickJson(o=>{
          const arr=Array.isArray(o)?o:(Array.isArray(o?.messages)?o.messages:(Array.isArray(o?.data?.messages)?o.data.messages:null));
          if(!arr||!arr.length){alertBox('导入失败','未识别到有效的对话 messages 数组');return;}
          sess.messages=arr.map((m,i)=>{
            const txt=typeof m.content==='string'?m.content:(Array.isArray(m.parts)?m.parts.map(p=>p.text||'').join(''):String(m.text||''));
            const role=(m.role==='user'||m.role==='human')?'user':'assistant';
            const sw=Array.isArray(m.swipes)&&m.swipes.length?m.swipes:[{text:txt,model:'导入记录',ts:m.ts||Date.now()}];
            return{id:'imp_'+Date.now()+'_'+i,role,content:txt,swipes:sw,swipeIdx:Math.min(sw.length-1,Number(m.swipeIdx)||0),ts:m.ts||Date.now(),hiddenFromAi:!!m.hiddenFromAi};
          });
          App.saveState(true);C.renderStory(false);$('storyDrawer').classList.remove('show');
          toast(`已导入 ${sess.messages.length} 条对话`);
        });
      };
      b.querySelector('#wsClr').onclick=()=>confirmBox('清空本窗口',`确定清空【${escHtml(sess.title)}】的全部剧情和数值？`,()=>{
        C.stopStoryGen(sess.id);sess.messages=[];sess.charStats={};sess.curLoc=null;
        App.saveState(true);C.renderTopLoc();C.renderStory(false);$('storyDrawer').classList.remove('show');
      });
    }

    function openBackendHub(){
      $('sessDrawer').classList.remove('show');
      const S=App.getState(),b=$('storyDrawerBody');
      const mcpOnCnt=Object.values(S.mcp?.builtin||{}).filter(Boolean).length+(S.mcp?.servers||[]).filter(s=>s.enabled).length;
      b.dataset.memKey='';
      App.setDrawerHead('后台全局设置',null);
      const mkRow=(id,icon,title,val)=>`<div class="set-row" id="${id}"><span class="set-row-ic">${ic(icon,17)}</span><span class="set-row-t">${escHtml(title)}</span>${val?`<span class="set-row-v">${escHtml(val)}</span>`:''}<span class="set-row-arr">${ic('chevron',15)}</span></div>`;
      const pluginItems=[];
      C.pluginHooks.onBackendHub.forEach(fn=>{try{fn((icon,title,val,onClick)=>pluginItems.push({icon,title,val,onClick}));}catch(_){}});
      b.innerHTML=`
        <div class="set-sec-lbl">通用设置</div>
        <div class="set-group">
          ${mkRow('hbTheme','palette','外观与全局美化','当前存档独立')}
          ${mkRow('hbApps','grid','小手机自定义软件',`${S.customApps.length} 款`)}
        </div>

        <div class="set-sec-lbl">模型与服务</div>
        <div class="set-group">
          ${pluginItems.map((it,i)=>mkRow(`hbPlg_${i}`,it.icon,it.title,it.val)).join('')}
          ${mkRow('hbStoryApi','globe','剧情 API 线路',`${S.storyProviders.length} 条线路`)}
          ${mkRow('hbImgApi','image','生图 API 线路',`${S.imgProviders.length} 条线路`)}
          ${mkRow('hbCgApi','film','动态 CG API',S.cgApi?.model||'I2V-01-live')}
          ${mkRow('hbMcp','terminal','MCP 工具与 AI 编写',S.mcp?.enabled?`${mcpOnCnt} 项启用`:'已关闭')}
        </div>

        <div class="set-sec-lbl">世界观与数据</div>
        <div class="set-group">
          ${mkRow('hbWb','book','世界书库',`${S.worldBooks.length} 本`)}
          ${mkRow('hbCards','card','角色卡库',`${S.cards.length} 张`)}
          ${mkRow('hbMap','map','地图地区库',`${S.mapRegions.length} 个地区`)}
          ${mkRow('hbStats','chart','角色数值维度库',`${S.statDefs.length} 项`)}
        </div>

        <div class="set-sec-lbl">全量存档（全局配置 + 全部平行存档 + 日历等全部插件）</div>
        <div class="set-group">
          ${mkRow('hbExp','upload','导出全部存档','含全部存档与插件')}
          ${mkRow('hbImp','download','导入全量存档','还原全部/单存档')}
        </div>
        <div style="font-size:11px;color:var(--sub);padding:0 6px 10px;">存储引擎：${C.getPR()?'Aru 原生持久化':'浏览器 IndexedDB'}</div>`;
      b.scrollTop=0;
      pluginItems.forEach((it,i)=>{const el=b.querySelector(`#hbPlg_${i}`);if(el&&it.onClick)el.onclick=it.onClick;});
      b.querySelector('#hbStoryApi').onclick=openBackendStoryApi;
      b.querySelector('#hbImgApi').onclick=openBackendImgApi;
      b.querySelector('#hbMcp').onclick=openBackendMcp;
      b.querySelector('#hbApps').onclick=openBackendCustomApps;
      b.querySelector('#hbCgApi').onclick=openBackendCgApi;
      b.querySelector('#hbWb').onclick=()=>openBackendWb();
      b.querySelector('#hbCards').onclick=()=>openBackendCards();
      b.querySelector('#hbMap').onclick=openBackendMap;
      b.querySelector('#hbStats').onclick=openBackendStats;
      b.querySelector('#hbTheme').onclick=openBackendTheme;
      b.querySelector('#hbExp').onclick=async()=>{
        toast('正在打包全部平行存档与插件数据...');
        let allSlots=null,pluginBackups=null;
        if(window.StorySlots&&typeof window.StorySlots.exportAllSlots==='function'){
          try{allSlots=await window.StorySlots.exportAllSlots();}catch(_){}
        }
        if(typeof App.exportAllPluginBackups==='function'){
          try{pluginBackups=await App.exportAllPluginBackups();}catch(_){}
        }
        const expObj={...App.getState()};
        if(allSlots)expObj.__allSlotsBundle=allSlots;
        if(pluginBackups&&Object.keys(pluginBackups).length)expObj.__pluginBackups=pluginBackups;
        const cnt=allSlots?.meta?.slots?.length||1;
        const a=document.createElement('a');
        a.href=URL.createObjectURL(new Blob([JSON.stringify(expObj,null,2)],{type:'application/json'}));
        a.download=`backup_all_${cnt}slots_${new Date().toISOString().slice(0,10)}.json`;
        a.click();
        toast(`已导出全量存档（共 ${cnt} 个平行存档 + 全部插件）`);
      };
      b.querySelector('#hbImp').onclick=()=>{
        C.pickJson(async o=>{
          if(!o||!o.story){alertBox('格式不对','请选全量存档JSON');return;}
          const bundle=o.__allSlotsBundle||null;
          const pluginBackups=o.__pluginBackups||o.pluginData||null;
          const clean={...o};delete clean.__allSlotsBundle;delete clean.__pluginBackups;
          const defMcp=App.defaults.MCP();
          const nextS={...App.defaults.S,...clean,uiTheme:{...App.defaults.UI,...(clean.uiTheme||{})},browser:{...App.defaults.BROWSER,...(clean.browser||{})},stickers:Array.isArray(clean.stickers)?clean.stickers:[],mcp:{...defMcp,...(clean.mcp||{}),builtin:{...defMcp.builtin,...(clean.mcp?.builtin||{})}},cgApi:{...App.defaults.CG_API(),...(clean.cgApi||{})},forum:{...App.defaults.FORUM,...(clean.forum||{}),profile:{...App.defaults.FORUM.profile,...(clean.forum?.profile||{})}},pluginData:{...(clean.pluginData||{})}};
          if(!nextS.owner.pin||nextS.owner.pin==='0501')nextS.owner.pin='1224';
          App.setState(nextS);
          App.normalizeData();
          let restoredCnt=1;
          if(bundle&&window.StorySlots&&typeof window.StorySlots.importAllSlots==='function'){
            try{const ok=await window.StorySlots.importAllSlots(bundle);if(ok)restoredCnt=bundle.meta?.slots?.length||1;}catch(_){}
          }else if(window.StorySlots&&typeof window.StorySlots.syncNow==='function'){
            try{await window.StorySlots.syncNow();}catch(_){}
          }
          if(pluginBackups&&typeof App.importAllPluginBackups==='function'){
            try{await App.importAllPluginBackups(pluginBackups);}catch(_){}
          }
          App.normalizeData();App.refreshAllUI();App.saveState(true);
          $('storyDrawer').classList.remove('show');
          toast(bundle?`已恢复全部 ${restoredCnt} 个平行存档与插件数据`:'存档与插件数据已恢复');
        });
      };
    }

    function openBackendCustomApps(){
      const S=App.getState(),b=$('storyDrawerBody'),inject=window.StoryExtra?.injectBridgeHtml||(h=>h);
      b.dataset.memKey='';App.setDrawerHead(`小手机自定义软件 (${S.customApps.length}款)`,openBackendHub);
      b.innerHTML=`
        <div class="card" style="border-color:rgba(64,169,255,.5);">
          <div style="font-size:12px;color:var(--sub);line-height:1.6;margin-bottom:8px;">已内置 StoryBridge 数据桥梁：AI 创建的软件可直接读取钱包余额、角色好感度，支持发送锁屏弹窗与定时 AI 惊喜。</div>
          <button class="btn" id="caNew">手动新建自定义软件</button>
        </div>
        ${S.customApps.length?S.customApps.map((a,i)=>`<div class="card"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><div style="display:flex;align-items:center;gap:10px;"><div style="width:38px;height:38px;border-radius:10px;background:rgba(212,175,55,.16);border:1px solid var(--b-gold);display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:700;">${escHtml(a.icon||a.name.slice(0,1)||'A')}</div><div><b>${escHtml(a.name)}</b><div style="font-size:10.5px;color:var(--sub);">ID: ${escHtml(a.id)} · ${(a.html||'').length} 字符</div></div></div><div style="display:flex;gap:5px;"><button class="bmini ca-pv" data-i="${i}">${ic('eye',13)}</button><button class="bmini ca-ed" data-i="${i}">源码</button><button class="bmini danger ca-dl" data-i="${i}">删</button></div></div></div>`).join(''):'<div class="card" style="text-align:center;color:var(--sub);padding:24px;">暂未安装自定义软件</div>'}`;
      b.querySelector('#caNew').onclick=()=>openFormModal('新建小手机自定义软件',[{key:'name',label:'软件名称（4字内最佳）',placeholder:'例如：每日运势'},{key:'icon',label:'图标单字（1~2字）',value:'运'},{key:'html',label:'完整 HTML 源码',type:'textarea',value:'<!DOCTYPE html><html><body style="font-family:sans-serif;padding:20px;"><h2>我的新软件</h2><button onclick="StoryBridge.getWallet().then(w=>alert(\'余额:\'+w.bal))">读取钱包</button></body></html>'}],d=>{
        if(!d.name||!d.name.trim())return;
        S.customApps.push({id:'app_'+Date.now(),name:d.name.trim(),icon:(d.icon||d.name.trim().slice(0,1)).trim().slice(0,2),html:d.html||'',updatedAt:Date.now()});
        App.saveState(true);C.renderPhoneHome();openBackendCustomApps();toast('已安装至小手机桌面');
      },'安装');
      b.querySelectorAll('.ca-pv').forEach(btn=>btn.onclick=()=>{const a=S.customApps[Number(btn.dataset.i)];if(a)C.openHtmlPreview(inject(a.html));});
      b.querySelectorAll('.ca-ed').forEach(btn=>btn.onclick=()=>{const a=S.customApps[Number(btn.dataset.i)];if(!a)return;C.openEditModal(`编辑【${a.name}】HTML 源码`,a.html,nv=>{a.html=nv;a.updatedAt=Date.now();App.saveState(true);openBackendCustomApps();toast('源码已更新');},true);});
      b.querySelectorAll('.ca-dl').forEach(btn=>btn.onclick=()=>{const a=S.customApps[Number(btn.dataset.i)];if(!a)return;confirmBox('卸载软件',`确定卸载【${escHtml(a.name)}】？`,()=>{S.customApps.splice(Number(btn.dataset.i),1);App.saveState(true);C.renderPhoneHome();openBackendCustomApps();toast('已卸载');});});
    }

    function openBackendMcp(){
      const S=App.getState(),b=$('storyDrawerBody'),m=S.mcp;
      b.dataset.memKey='';
      App.setDrawerHead('MCP 工具与 AI 编写后台库',openBackendHub);
      b.innerHTML=`
        <div class="card" style="border-color:rgba(82,196,26,.55);display:flex;justify-content:space-between;align-items:center;">
          <div><b style="color:#389e0d;">启用全局 MCP 工具调用</b><div style="font-size:11px;color:var(--sub);margin-top:2px;">支持操作手机软件 + AI编写世界书/角色卡/地图/数值/软件</div></div>
          <input type="checkbox" id="mcpEn" ${m.enabled?'checked':''} style="width:20px;height:20px;accent-color:var(--ok);">
        </div>
        <div class="card" style="border-color:var(--b-gold);">
          <div class="ctitle"><b style="color:var(--gold);">内置工具（后台写入项均强制弹窗确认）</b></div>
          ${C.BUILTIN_MCP_DEFS.map(d=>`
            <label style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;padding:7px 0;border-top:1px solid var(--b-light);cursor:pointer;">
              <div style="flex:1;"><b style="font-size:12.5px;">${escHtml(d.name)}</b> <code style="font-size:10px;color:var(--gold);">${d.id}</code><div style="font-size:11px;color:var(--sub);margin-top:2px;">${escHtml(d.desc)}</div></div>
              <input type="checkbox" class="mcp-bi" data-id="${d.id}" ${m.builtin[d.id]?'checked':''} style="width:18px;height:18px;accent-color:var(--gold);margin-top:2px;">
            </label>`).join('')}
        </div>
        <div class="card">
          <div class="ctitle"><b style="color:var(--gold);">外部 MCP 服务器 (HTTP JSON-RPC)</b><button class="bmini" id="mcpAddSrv">添加服务器</button></div>
          ${(m.servers||[]).length?(m.servers||[]).map((srv,i)=>`<div style="border-top:1px solid var(--b-light);padding:9px 0;"><div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:5px;"><label style="display:flex;align-items:center;gap:6px;font-weight:700;font-size:12.5px;"><input type="checkbox" class="mcp-se" data-i="${i}" ${srv.enabled?'checked':''} style="accent-color:var(--gold);"><span>${escHtml(srv.name)}</span></label><div style="display:flex;gap:5px;"><button class="bmini mcp-ft" data-i="${i}">拉取工具</button><button class="bmini danger mcp-dl" data-i="${i}">删</button></div></div><div style="font-size:11px;color:var(--sub);word-break:break-all;margin-bottom:5px;">${escHtml(srv.url)}</div><div style="font-size:11px;color:var(--gold);">已发现工具：${(srv.tools||[]).length} 个</div></div>`).join(''):'<div style="font-size:11.5px;color:var(--sub);padding:6px 0;">暂无外部 MCP 服务器</div>'}
        </div>`;
      b.querySelector('#mcpEn').onchange=e=>{m.enabled=e.target.checked;App.saveState(true);};
      b.querySelectorAll('.mcp-bi').forEach(el=>el.onchange=()=>{m.builtin[el.dataset.id]=el.checked;App.saveState(true);});
      b.querySelectorAll('.mcp-se').forEach(el=>el.onchange=()=>{const s=m.servers[Number(el.dataset.i)];if(s){s.enabled=el.checked;App.saveState(true);}});
      b.querySelectorAll('.mcp-dl').forEach(btn=>btn.onclick=()=>{m.servers.splice(Number(btn.dataset.i),1);App.saveState(true);openBackendMcp();});
      b.querySelector('#mcpAddSrv').onclick=()=>openFormModal('添加外部 MCP 服务器',[{key:'name',label:'服务器名称'},{key:'url',label:'MCP HTTP Endpoint URL',placeholder:'https://example.com/mcp'},{key:'auth',label:'Authorization Header（可选）'}],d=>{if(!d.url||!d.url.trim()){toast('请填写 URL');return;}m.servers.push({id:'mcp_'+Date.now(),name:(d.name||'').trim()||'外部MCP',url:d.url.trim(),auth:(d.auth||'').trim(),enabled:true,tools:[]});App.saveState(true);openBackendMcp();},'添加');
      b.querySelectorAll('.mcp-ft').forEach(btn=>btn.onclick=async()=>{const srv=m.servers[Number(btn.dataset.i)];if(!srv)return;toast('正在拉取工具...');try{const res=await window.StoryExtra.callExternalMcpRpc(srv,'tools/list',{});const tls=res?.result?.tools||res?.tools||[];if(!Array.isArray(tls))throw new Error('未返回 tools 列表');srv.tools=tls.map(t=>({name:t.name,description:t.description||'',enabled:true}));App.saveState(true);openBackendMcp();alertBox('拉取成功',`共发现 ${srv.tools.length} 个 MCP 工具`);}catch(e){alertBox('拉取失败',e.message);}});
    }

    /* === 动态 CG API：默认 MiniMax，支持任意中转站、拉取模型与手动添加模型 === */
    function openBackendCgApi(){
      const S=App.getState(),defCg=App.defaults.CG_API();
      if(!S.cgApi||typeof S.cgApi!=='object')S.cgApi=defCg;
      if(!Array.isArray(S.cgApi.models)||!S.cgApi.models.length)S.cgApi.models=[S.cgApi.model||'I2V-01-live','MiniMax-Hailuo-02','video-01'];
      const cfg=S.cgApi,b=$('storyDrawerBody');
      b.dataset.memKey='';App.setDrawerHead('动态 CG API（支持中转站与自定义模型）',openBackendHub);
      const ms=cfg.models.includes(cfg.model)?cfg.models:[cfg.model,...cfg.models];
      b.innerHTML=`
        <div class="card" style="border-color:var(--gold);"><div style="font-size:12px;color:var(--sub);line-height:1.6;">默认对接 MiniMax 二次元微动模型 <b>I2V-01-live</b>，也可直接填任意兼容视频接口的中转站网址并自定义模型。</div></div>
        <div class="card"><div class="ctitle">API Key</div><input class="inp" id="cgKey" type="password" value="${escHtml(cfg.key||'')}" placeholder="留空自动复用小手机 MiniMax Key"></div>
        <div class="card"><div class="ctitle"><span>Base URL / 中转站网址</span><span><span class="bmini" id="cgCn">MiniMax国内</span> <span class="bmini" id="cgIo">海外</span></span></div><input class="inp" id="cgBase" value="${escHtml(cfg.base||'https://api.minimaxi.com')}" placeholder="https://..."></div>
        <div class="card">
          <div class="ctitle"><span>视频模型</span><button class="bmini" id="cgFetch">拉取模型</button></div>
          <select class="sel" id="cgModSel" style="margin-bottom:7px;">${ms.map(m=>`<option value="${escHtml(m)}" ${m===cfg.model?'selected':''}>${escHtml(m)}</option>`).join('')}</select>
          <div style="display:flex;gap:6px;"><input class="inp" id="cgModAdd" placeholder="手动输入或添加任意模型名..." style="padding:7px;font-size:12px;"><button class="bmini" id="cgModAddBtn">添加</button></div>
        </div>
        <div class="card"><div class="ctitle">动态 CG 系统提示词</div><textarea class="txt" id="cgSys" style="min-height:105px;font-size:12px;">${escHtml(cfg.sysPrompt||defCg.sysPrompt)}</textarea></div>
        <button class="btn" id="cgSave">保存动态 CG 配置</button>`;
      b.querySelector('#cgCn').onclick=()=>b.querySelector('#cgBase').value='https://api.minimaxi.com';
      b.querySelector('#cgIo').onclick=()=>b.querySelector('#cgBase').value='https://api.minimax.io';
      b.querySelector('#cgModAddBtn').onclick=()=>{
        const m=b.querySelector('#cgModAdd').value.trim();if(!m)return;
        if(!cfg.models.includes(m))cfg.models.unshift(m);
        cfg.model=m;App.saveState(true);openBackendCgApi();toast('已添加模型：'+m);
      };
      b.querySelector('#cgFetch').onclick=async()=>{
        const bs=b.querySelector('#cgBase').value.trim().replace(/\/+$/,'');
        const ky=b.querySelector('#cgKey').value.trim()||(S.mm?.key||'').trim();
        if(!bs||!ky){toast('请先填网址和 Key');return;}
        toast('正在拉取模型...');
        try{
          const ls=await C.fetchModelsForProvider(bs,ky,'openai');
          cfg.models=[...new Set([...ls,...cfg.models])];
          cfg.model=ls[0]||cfg.model;
          cfg.base=bs;cfg.key=b.querySelector('#cgKey').value.trim();
          App.saveState(true);openBackendCgApi();alertBox('拉取成功',`共拉取 ${ls.length} 个模型`);
        }catch(e){alertBox('拉取失败',e.message);}
      };
      b.querySelector('#cgSave').onclick=()=>{
        const man=b.querySelector('#cgModAdd').value.trim();
        const selM=b.querySelector('#cgModSel').value;
        const finalM=man||selM||'I2V-01-live';
        if(man&&!cfg.models.includes(man))cfg.models.unshift(man);
        S.cgApi={
          key:b.querySelector('#cgKey').value.trim(),
          base:b.querySelector('#cgBase').value.trim().replace(/\/+$/,'')||'https://api.minimaxi.com',
          model:finalM,
          models:cfg.models,
          sysPrompt:b.querySelector('#cgSys').value.trim()||defCg.sysPrompt
        };
        App.saveState(true);toast('动态 CG 配置已保存');
      };
    }

    function renderModelPickerHtml(p,i,prefix){
      const all=p.models||[],enSet=new Set(C.getProvActiveModels(p));
      return `<div style="display:flex;gap:5px;align-items:center;margin-bottom:5px;"><input class="inp ${prefix}-flt" data-i="${i}" placeholder="筛选模型名..." style="padding:5px 8px;font-size:11.5px;flex:1;"><button class="bmini ${prefix}-all" data-i="${i}" style="padding:4px 7px;">全选</button><button class="bmini ${prefix}-clr" data-i="${i}" style="padding:4px 7px;">清空</button></div><div class="model-pick-box ${prefix}-box" data-i="${i}">${all.map(m=>`<label class="model-pick-row" data-m="${escHtml(m.toLowerCase())}"><input type="checkbox" class="${prefix}-chk" data-i="${i}" value="${escHtml(m)}" ${enSet.has(m)?'checked':''} style="accent-color:var(--gold);"><span>${escHtml(m)}</span></label>`).join('')}</div>`;
    }
    function bindModelPickerEvents(b,list,prefix,onSync){
      b.querySelectorAll(`.${prefix}-flt`).forEach(inp=>inp.oninput=()=>{const i=inp.dataset.i,q=inp.value.trim().toLowerCase(),box=b.querySelector(`.${prefix}-box[data-i="${i}"]`);if(!box)return;box.querySelectorAll('.model-pick-row').forEach(r=>{r.style.display=!q||r.dataset.m.includes(q)?'flex':'none';});});
      const syncOne=i=>{const p=list[i],chks=Array.from(b.querySelectorAll(`.${prefix}-chk[data-i="${i}"]:checked`)).map(x=>x.value);p.enabledModels=chks.length?chks:[p.models[0]];if(!p.enabledModels.includes(p.model))p.model=p.enabledModels[0];const cntEl=b.querySelector(`.${prefix}-cnt[data-i="${i}"]`);if(cntEl)cntEl.textContent=`已勾选 ${p.enabledModels.length}/${p.models.length}`;if(onSync)onSync();};
      b.querySelectorAll(`.${prefix}-chk`).forEach(el=>el.onchange=()=>syncOne(Number(el.dataset.i)));
      b.querySelectorAll(`.${prefix}-all`).forEach(btn=>btn.onclick=()=>{const i=Number(btn.dataset.i);b.querySelectorAll(`.${prefix}-chk[data-i="${i}"]`).forEach(x=>{if(x.closest('.model-pick-row').style.display!=='none')x.checked=true;});syncOne(i);});
      b.querySelectorAll(`.${prefix}-clr`).forEach(btn=>btn.onclick=()=>{const i=Number(btn.dataset.i);b.querySelectorAll(`.${prefix}-chk[data-i="${i}"]`).forEach(x=>{x.checked=false;});list[i].enabledModels=[];const cntEl=b.querySelector(`.${prefix}-cnt[data-i="${i}"]`);if(cntEl)cntEl.textContent=`已勾选 0/${list[i].models.length}`;App.saveState(true);});
    }

    function openBackendStoryApi(){
      const S=App.getState(),b=$('storyDrawerBody');b.dataset.memKey='';App.setDrawerHead('剧情 API 线路管理',openBackendHub);
      b.innerHTML=`<button class="btn" id="spAdd" style="margin-bottom:12px;">添加新剧情 API 线路</button>${S.storyProviders.map((p,i)=>`<div class="card" style="border-color:var(--b-gold);"><div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;"><input class="inp sp-nm" data-i="${i}" value="${escHtml(p.name)}" placeholder="线路名称" style="padding:6px 8px;font-weight:700;flex:1;">${S.storyProviders.length>1?`<button class="bmini danger sp-del" data-i="${i}">删</button>`:''}</div><div style="display:grid;grid-template-columns:1fr 1.2fr;gap:6px;margin-bottom:7px;"><select class="sel sp-vd" data-i="${i}" style="padding:7px;font-size:12px;"><option value="openai" ${p.vendor==='openai'?'selected':''}>OpenAI 兼容</option><option value="claude" ${p.vendor==='claude'?'selected':''}>Claude 原生</option><option value="custom" ${p.vendor==='custom'?'selected':''}>自定义 OpenAI</option></select><input class="inp sp-pt" data-i="${i}" value="${escHtml(p.path)}" placeholder="路径" style="padding:7px;font-size:12px;"></div><input class="inp sp-bs" data-i="${i}" value="${escHtml(p.base)}" placeholder="Base URL" style="margin-bottom:7px;padding:7px 9px;font-size:12px;"><input class="inp sp-ky" data-i="${i}" type="password" value="${escHtml(p.key)}" placeholder="API Key (sk-...)" style="margin-bottom:8px;padding:7px 9px;font-size:12px;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;font-size:11.5px;"><span class="sp-cnt" data-i="${i}" style="color:var(--gold);">已勾选 ${C.getProvActiveModels(p).length}/${(p.models||[]).length}</span><button class="bmini sp-ft" data-i="${i}">拉取模型</button></div>${renderModelPickerHtml(p,i,'sp')}<div style="display:flex;gap:6px;"><input class="inp sp-am" data-i="${i}" placeholder="手动添加模型名..." style="padding:6px 8px;font-size:12px;"><button class="bmini sp-ab" data-i="${i}">添加</button></div></div>`).join('')}<button class="btn" id="spSave">保存全部剧情线路</button>`;
      const collect=()=>{S.storyProviders.forEach((p,i)=>{p.name=b.querySelector(`.sp-nm[data-i="${i}"]`).value.trim()||`线路 ${i+1}`;p.vendor=b.querySelector(`.sp-vd[data-i="${i}"]`).value;p.path=b.querySelector(`.sp-pt[data-i="${i}"]`).value.trim()||(p.vendor==='claude'?'/v1/messages':'/v1/chat/completions');p.base=b.querySelector(`.sp-bs[data-i="${i}"]`).value.trim().replace(/\/+$/,'');p.key=b.querySelector(`.sp-ky[data-i="${i}"]`).value.trim();const chks=Array.from(b.querySelectorAll(`.sp-chk[data-i="${i}"]:checked`)).map(x=>x.value);if(chks.length){p.enabledModels=chks;if(!chks.includes(p.model))p.model=chks[0];}});C.syncQuickModelBar();App.saveState(true);};
      bindModelPickerEvents(b,S.storyProviders,'sp',()=>{C.syncQuickModelBar();App.saveState(true);});
      b.querySelectorAll('.sp-vd').forEach(sel=>sel.onchange=()=>{const i=Number(sel.dataset.i),pt=b.querySelector(`.sp-pt[data-i="${i}"]`);if(sel.value==='claude')pt.value='/v1/messages';else if(sel.value==='openai')pt.value='/v1/chat/completions';});
      b.querySelector('#spAdd').onclick=()=>{collect();S.storyProviders.push({id:'sp_'+Date.now(),name:`线路 ${S.storyProviders.length+1}`,vendor:'openai',key:'',base:'https://api.openai.com',path:'/v1/chat/completions',models:['gpt-4o'],enabledModels:['gpt-4o'],model:'gpt-4o'});App.saveState(true);openBackendStoryApi();};
      b.querySelectorAll('.sp-del').forEach(btn=>btn.onclick=()=>{collect();const rm=S.storyProviders.splice(Number(btn.dataset.i),1)[0];S.sessions.forEach(ss=>{if(rm&&ss.storyProviderId===rm.id)ss.storyProviderId=S.storyProviders[0].id;});App.saveState(true);C.syncQuickModelBar();openBackendStoryApi();});
      b.querySelectorAll('.sp-ab').forEach(btn=>btn.onclick=()=>{collect();const i=Number(btn.dataset.i),m=b.querySelector(`.sp-am[data-i="${i}"]`).value.trim();if(!m)return;const p=S.storyProviders[i];if(!p.models.includes(m))p.models.unshift(m);if(!p.enabledModels.includes(m))p.enabledModels.unshift(m);p.model=m;App.saveState(true);C.syncQuickModelBar();openBackendStoryApi();toast('已添加：'+m);});
      b.querySelectorAll('.sp-ft').forEach(btn=>btn.onclick=async()=>{collect();const i=Number(btn.dataset.i),p=S.storyProviders[i];toast('正在拉取模型...');try{const ls=await C.fetchModelsForProvider(p.base,p.key,p.vendor);p.models=ls;const kept=(p.enabledModels||[]).filter(m=>ls.includes(m));p.enabledModels=kept.length?kept:ls.slice(0,8);p.model=p.enabledModels[0]||ls[0];App.saveState(true);C.syncQuickModelBar();openBackendStoryApi();alertBox('拉取成功',`共拉取 ${ls.length} 个模型`);}catch(e){alertBox('拉取失败',e.message);}});
      b.querySelector('#spSave').onclick=()=>{collect();toast('全部剧情线路已保存');};
    }

    function openBackendImgApi(){
      const S=App.getState(),b=$('storyDrawerBody');b.dataset.memKey='';App.setDrawerHead('生图 API 线路管理',openBackendHub);
      b.innerHTML=`<button class="btn" id="ipAdd" style="margin-bottom:12px;">添加新生图 API 线路</button>${S.imgProviders.map((p,i)=>`<div class="card" style="border-color:rgba(249,140,180,.45);"><div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;"><input class="inp ip-nm" data-i="${i}" value="${escHtml(p.name)}" placeholder="线路名称" style="padding:6px 8px;font-weight:700;flex:1;">${S.imgProviders.length>1?`<button class="bmini danger ip-del" data-i="${i}">删</button>`:''}</div><div style="display:grid;grid-template-columns:1.1fr 1fr;gap:6px;margin-bottom:7px;"><select class="sel ip-md" data-i="${i}" style="padding:7px;font-size:12px;"><option value="images" ${p.mode!=='chat'?'selected':''}>标准生图接口</option><option value="chat" ${p.mode==='chat'?'selected':''}>对话式生图接口</option></select><input class="inp ip-pt" data-i="${i}" value="${escHtml(p.path)}" placeholder="路径" style="padding:7px;font-size:12px;"></div><input class="inp ip-bs" data-i="${i}" value="${escHtml(p.base)}" placeholder="Base URL" style="margin-bottom:7px;padding:7px 9px;font-size:12px;"><input class="inp ip-ky" data-i="${i}" type="password" value="${escHtml(p.key)}" placeholder="生图 API Key（留空复用剧情 Key）" style="margin-bottom:8px;padding:7px 9px;font-size:12px;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;font-size:11.5px;"><span class="ip-cnt" data-i="${i}" style="color:#d84b82;">已勾选 ${C.getProvActiveModels(p).length}/${(p.models||[]).length}</span><div style="display:flex;gap:5px;"><select class="sel ip-sz" data-i="${i}" style="padding:4px;font-size:11px;width:92px;">${['1024x1792','768x1344','768x1024','1024x1024','1792x1024'].map(s=>`<option value="${s}" ${s===(p.size||'1024x1792')?'selected':''}>${s}</option>`).join('')}</select><button class="bmini ip-ft" data-i="${i}">拉取</button></div></div>${renderModelPickerHtml(p,i,'ip')}<div style="display:flex;gap:6px;"><input class="inp ip-am" data-i="${i}" placeholder="手动添加生图模型名..." style="padding:6px 8px;font-size:12px;"><button class="bmini ip-ab" data-i="${i}">添加</button></div></div>`).join('')}<button class="btn" id="ipSave">保存全部生图线路</button>`;
      const collect=()=>{S.imgProviders.forEach((p,i)=>{p.name=b.querySelector(`.ip-nm[data-i="${i}"]`).value.trim()||`生图线路 ${i+1}`;p.mode=b.querySelector(`.ip-md[data-i="${i}"]`).value;p.path=b.querySelector(`.ip-pt[data-i="${i}"]`).value.trim()||(p.mode==='chat'?'/v1/chat/completions':'/v1/images/generations');p.base=b.querySelector(`.ip-bs[data-i="${i}"]`).value.trim().replace(/\/+$/,'');p.key=b.querySelector(`.ip-ky[data-i="${i}"]`).value.trim();p.size=b.querySelector(`.ip-sz[data-i="${i}"]`).value||'1024x1792';const chks=Array.from(b.querySelectorAll(`.ip-chk[data-i="${i}"]:checked`)).map(x=>x.value);if(chks.length){p.enabledModels=chks;if(!chks.includes(p.model))p.model=chks[0];}});App.saveState(true);};
      bindModelPickerEvents(b,S.imgProviders,'ip',()=>App.saveState(true));
      b.querySelectorAll('.ip-md').forEach(sel=>sel.onchange=()=>{const i=Number(sel.dataset.i);b.querySelector(`.ip-pt[data-i="${i}"]`).value=sel.value==='chat'?'/v1/chat/completions':'/v1/images/generations';});
      b.querySelector('#ipAdd').onclick=()=>{collect();S.imgProviders.push({id:'ip_'+Date.now(),name:`生图线路 ${S.imgProviders.length+1}`,mode:'images',key:'',base:'https://api.openai.com',path:'/v1/images/generations',models:['dall-e-3'],enabledModels:['dall-e-3'],model:'dall-e-3',size:'1024x1792'});App.saveState(true);openBackendImgApi();};
      b.querySelectorAll('.ip-del').forEach(btn=>btn.onclick=()=>{collect();const rm=S.imgProviders.splice(Number(btn.dataset.i),1)[0];S.sessions.forEach(ss=>{if(rm&&ss.imgProviderId===rm.id)ss.imgProviderId=S.imgProviders[0].id;});App.saveState(true);openBackendImgApi();});
      b.querySelectorAll('.ip-ab').forEach(btn=>btn.onclick=()=>{collect();const i=Number(btn.dataset.i),m=b.querySelector(`.ip-am[data-i="${i}"]`).value.trim();if(!m)return;const p=S.imgProviders[i];if(!p.models.includes(m))p.models.unshift(m);if(!p.enabledModels.includes(m))p.enabledModels.unshift(m);p.model=m;App.saveState(true);openBackendImgApi();toast('已添加：'+m);});
      b.querySelectorAll('.ip-ft').forEach(btn=>btn.onclick=async()=>{collect();const i=Number(btn.dataset.i),p=S.imgProviders[i];const key=p.key||C.getSessStoryProv(C.getCurSess())?.key||'';toast('正在拉取模型...');try{const ls=await C.fetchModelsForProvider(p.base,key,'openai');p.models=ls;const kept=(p.enabledModels||[]).filter(m=>ls.includes(m));p.enabledModels=kept.length?kept:ls.slice(0,8);p.model=p.enabledModels[0]||ls[0];App.saveState(true);openBackendImgApi();alertBox('拉取成功',`共拉取 ${ls.length} 个模型`);}catch(e){alertBox('拉取失败',e.message);}});
      b.querySelector('#ipSave').onclick=()=>{collect();toast('全部生图线路已保存');};
    }

    function openBackendWb(){
      const S=App.getState(),b=$('storyDrawerBody');App.setDrawerHead('后台世界书库',openBackendHub);
      b.dataset.memKey='wbList';
      const tot=S.worldBooks.reduce((s,bk)=>s+(bk.entries||[]).length,0);
      b.innerHTML=`
        <div class="card" style="border-color:var(--b-gold);">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;"><button class="btn" id="bwIF" style="padding:8px;font-size:12px;">导入 JSON</button><button class="bmini" id="bwIP" style="padding:8px;font-size:12px;">粘贴 JSON</button></div>
          <button class="bmini" id="bwN" style="width:100%;padding:7px;">新建世界书</button>
        </div>
        <div style="font-size:11.5px;color:var(--sub);margin:0 2px 9px;">共 ${S.worldBooks.length} 本 (${tot} 条)</div>
        ${S.worldBooks.length?S.worldBooks.map(bk=>`<div class="card"><div style="display:flex;justify-content:space-between;align-items:center;gap:6px;"><div class="bw-o" data-id="${bk.id}" style="flex:1;cursor:pointer;overflow:hidden;"><b style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;">${escHtml(bk.name)}</b><span style="font-size:11px;color:var(--gold);">${bk.entries.length} 条（常驻 ${bk.entries.filter(x=>x.constant&&!x.disable).length}）</span></div><button class="bmini bw-rn" data-id="${bk.id}">改名</button><button class="bmini bw-o" data-id="${bk.id}">条目 ›</button><button class="bmini danger bw-d" data-id="${bk.id}">删</button></div></div>`).join(''):'<div class="card" style="text-align:center;color:var(--sub);padding:24px;">暂无世界书</div>'}`;
      const addB=(o,n)=>{const es=C.parseEntries(o);if(!es.length){alertBox('失败','无有效条目');return;}es.sort((a,b)=>(Number(b.order)||0)-(Number(a.order)||0));const bkName=o?.data?.name||n;const bk={id:'bk_'+Date.now()+'_'+Math.floor(Math.random()*999),name:bkName,entries:es};S.worldBooks.unshift(bk);const ss=C.getCurSess();if(!ss.boundWbIds.includes(bk.id))ss.boundWbIds.push(bk.id);App.saveState(true);toast(`已导入【${bkName}】(${es.length}条)`);openBackendWb();};
      b.querySelector('#bwIF').onclick=()=>C.pickJson(addB);
      b.querySelector('#bwIP').onclick=()=>C.openPaste('粘贴世界书 JSON',addB);
      b.querySelector('#bwN').onclick=()=>openFormModal('新建世界书',[{key:'n',label:'世界书名称',value:'新世界书'}],d=>{if(d.n&&d.n.trim()){const bk={id:'bk_'+Date.now(),name:d.n.trim(),entries:[]};S.worldBooks.unshift(bk);C.getCurSess().boundWbIds.push(bk.id);App.saveState(true);openBackendWbEntries(bk);}});
      b.querySelectorAll('.bw-rn').forEach(el=>el.onclick=()=>{drawerScrollMem.wbList=b.scrollTop;const bk=S.worldBooks.find(x=>x.id===el.dataset.id);if(!bk)return;openFormModal('修改世界书名称',[{key:'n',label:'世界书名称',value:bk.name}],d=>{if(d.n&&d.n.trim()){bk.name=d.n.trim();App.saveState(true);openBackendWb();toast('世界书名称已更新');}});});
      b.querySelectorAll('.bw-o').forEach(el=>el.onclick=()=>{drawerScrollMem.wbList=b.scrollTop;const bk=S.worldBooks.find(x=>x.id===el.dataset.id);if(bk)openBackendWbEntries(bk);});
      b.querySelectorAll('.bw-d').forEach(el=>el.onclick=()=>{drawerScrollMem.wbList=b.scrollTop;confirmBox('删除世界书','确定从后台永久删除此世界书？',()=>{const id=el.dataset.id;S.worldBooks=S.worldBooks.filter(x=>x.id!==id);S.sessions.forEach(x=>{x.boundWbIds=(x.boundWbIds||[]).filter(k=>k!==id);});App.saveState(true);openBackendWb();});});
      requestAnimationFrame(()=>{b.scrollTop=drawerScrollMem.wbList||0;});
    }

    function openBackendWbEntries(bk){
      const b=$('storyDrawerBody');App.setDrawerHead(`${bk.name} (${bk.entries.length}条)`,openBackendWb);
      const mk='wbEntries_'+bk.id;b.dataset.memKey=mk;
      b.innerHTML=`
        <div style="display:flex;gap:6px;margin-bottom:10px;"><button class="btn" id="bweAdd" style="flex:1;padding:8px;font-size:12px;">新增条目</button><button class="bmini" id="bweRn">改书名</button><button class="bmini" id="bweSo">排序</button><button class="bmini" id="bweEx">导出</button></div>
        ${bk.entries.map(e=>`<div class="card" style="padding:10px;${!e.disable?'':'opacity:.5;'}"><div style="display:flex;justify-content:space-between;align-items:center;gap:6px;"><div class="bwe-ed" data-id="${e.id}" style="display:flex;align-items:center;flex:1;overflow:hidden;cursor:pointer;"><span class="bdot ${e.disable?'off':(e.constant?'const':'key')}"></span><span style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(e.comment)}</span></div><span style="font-size:10px;color:var(--gold);">P:${e.order}</span><input type="checkbox" class="bwe-tg" data-id="${e.id}" ${!e.disable?'checked':''} style="width:16px;height:16px;accent-color:var(--gold);"></div><div style="font-size:11px;color:var(--sub);margin-top:4px;">${e.constant?'常驻':'关键词: '+(e.key||[]).slice(0,3).join(',')}</div><div style="display:flex;justify-content:flex-end;gap:6px;margin-top:6px;"><button class="bmini bwe-ed" data-id="${e.id}">编辑</button><button class="bmini danger bwe-dl" data-id="${e.id}">删</button></div></div>`).join('')}`;
      b.querySelector('#bweAdd').onclick=()=>{drawerScrollMem[mk]=b.scrollTop;const ne={uid:bk.entries.length,id:'e_'+Date.now(),comment:'新条目',key:[],keysecondary:[],content:'',constant:true,selective:false,order:100,position:0,disable:false,probability:100,useProbability:true,depth:4};bk.entries.unshift(ne);App.saveState(true);openBackendWbEdit(bk,ne);};
      b.querySelector('#bweRn').onclick=()=>{drawerScrollMem[mk]=b.scrollTop;openFormModal('修改世界书名称',[{key:'n',label:'世界书名称',value:bk.name}],d=>{if(d.n&&d.n.trim()){bk.name=d.n.trim();App.saveState(true);openBackendWbEntries(bk);toast('世界书名称已更新');}});};
      b.querySelector('#bweSo').onclick=()=>{drawerScrollMem[mk]=b.scrollTop;bk.entries.sort((a,b)=>(!b.disable?1:0)-(!a.disable?1:0)||(Number(b.order)||0)-(Number(a.order)||0));App.saveState(true);openBackendWbEntries(bk);};
      b.querySelector('#bweEx').onclick=()=>{const out={entries:{}};bk.entries.forEach((e,i)=>out.entries[String(i)]={uid:i,key:e.key,keysecondary:e.keysecondary,comment:e.comment,content:e.content,constant:e.constant,selective:e.selective,order:e.order,position:e.position,disable:e.disable,probability:e.probability,useProbability:e.useProbability,depth:e.depth});const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(out,null,2)],{type:'application/json'}));a.download=bk.name+'.json';a.click();};
      b.querySelectorAll('.bwe-tg').forEach(el=>el.onchange=ev=>{drawerScrollMem[mk]=b.scrollTop;const it=bk.entries.find(x=>x.id===el.dataset.id);if(it){it.disable=!ev.target.checked;App.saveState(true);openBackendWbEntries(bk);}});
      b.querySelectorAll('.bwe-dl').forEach(el=>el.onclick=()=>{drawerScrollMem[mk]=b.scrollTop;bk.entries=bk.entries.filter(x=>x.id!==el.dataset.id);App.saveState(true);openBackendWbEntries(bk);});
      b.querySelectorAll('.bwe-ed').forEach(el=>el.onclick=()=>{drawerScrollMem[mk]=b.scrollTop;const it=bk.entries.find(x=>x.id===el.dataset.id);if(it)openBackendWbEdit(bk,it);});
      requestAnimationFrame(()=>{b.scrollTop=drawerScrollMem[mk]||0;});
    }

    function openBackendWbEdit(bk,e){
      const b=$('storyDrawerBody');b.dataset.memKey='';App.setDrawerHead('编辑条目',()=>openBackendWbEntries(bk));
      b.innerHTML=`<div class="card"><div class="ctitle">标题</div><input class="inp" id="ec" value="${escHtml(e.comment)}"></div><div class="card" style="display:flex;justify-content:space-between;"><span>常驻注入</span><input type="checkbox" id="ekc" ${e.constant?'checked':''} style="width:19px;height:19px;accent-color:var(--blue);"></div><div class="card"><div class="ctitle">关键词</div><input class="inp" id="ekk" value="${escHtml((e.key||[]).join(', '))}"></div><div class="card"><div class="ctitle">位置</div><select class="sel" id="ep"><option value="0" ${e.position===0||e.position==='before_char'?'selected':''}>0·角色前</option><option value="1" ${e.position===1||e.position==='after_char'?'selected':''}>1·角色后</option><option value="4" ${e.position===4||e.position==='at_depth_system'?'selected':''}>4·@D深度</option></select></div><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;"><div class="card"><div class="ctitle">优先级</div><input type="number" class="inp" id="eo" value="${e.order}"></div><div class="card"><div class="ctitle">深度</div><input type="number" class="inp" id="ed" value="${e.depth}"></div><div class="card"><div class="ctitle">概率%</div><input type="number" class="inp" id="epr" value="${e.probability}"></div></div><div class="card"><div class="ctitle"><span>内容</span><button class="bmini" id="etBig">${ic('expand',12)} 放大</button></div><textarea class="txt" id="et" style="min-height:170px;">${escHtml(e.content)}</textarea></div><button class="btn" id="esv">保存条目</button>`;
      b.scrollTop=0;
      C.bindBigEdit(b,'#etBig','#et','编辑条目内容 · '+(e.comment||'条目'));
      b.querySelector('#esv').onclick=()=>{e.comment=b.querySelector('#ec').value.trim()||'条目';e.constant=b.querySelector('#ekc').checked;e.key=b.querySelector('#ekk').value.split(/[,，]/).map(s=>s.trim()).filter(Boolean);const pv=b.querySelector('#ep').value;e.position=/^\d+$/.test(pv)?Number(pv):pv;e.order=Number(b.querySelector('#eo').value)||100;e.depth=parseInt(b.querySelector('#ed').value)||0;e.probability=Math.max(0,Math.min(100,Number(b.querySelector('#epr').value)||100));e.content=b.querySelector('#et').value.trim();App.saveState(true);toast('已保存');openBackendWbEntries(bk);};
    }

    function openBackendCards(){
      const S=App.getState(),b=$('storyDrawerBody');App.setDrawerHead(`后台角色卡库 (${S.cards.length}张)`,openBackendHub);
      b.dataset.memKey='cardList';
      b.innerHTML=`
        <div class="card" style="border-color:var(--b-gold);">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;"><button class="btn" id="bcF" style="padding:8px;font-size:12px;">导入 JSON</button><button class="bmini" id="bcP" style="padding:8px;font-size:12px;">粘贴 JSON</button></div>
          <button class="bmini" id="bcN" style="width:100%;padding:7px;">手动新建角色卡</button>
        </div>
        ${S.cards.length?S.cards.map(k=>{const isC=k.triggerMode==='constant';return `<div class="card"><div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;"><div class="av bc-av" data-id="${k.id}" style="width:44px;height:44px;border-radius:10px;cursor:pointer;${C.avStyle(k.avImg)}">${k.avImg?'':escHtml(k.name.slice(0,1))}</div><div style="flex:1;min-width:0;"><div style="display:flex;align-items:center;gap:5px;"><span class="bdot ${isC?'const':'key'}" style="margin:0;"></span><b>${escHtml(k.name)}</b></div><div style="font-size:11px;color:var(--sub);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${isC?'常驻':'关键词: '+(k.keys||[]).slice(0,3).join(',')} · 记忆 ${(k.memories||[]).filter(m=>m.enabled!==false).length}</div></div></div><div style="display:flex;justify-content:space-between;gap:5px;flex-wrap:wrap;"><div style="display:flex;gap:5px;"><button class="bmini bc-av" data-id="${k.id}">头像</button><button class="bmini bc-md" data-id="${k.id}">${isC?'切关键词':'切常驻'}</button><button class="bmini bc-fr" data-id="${k.id}">+微信</button></div><div style="display:flex;gap:5px;"><button class="btn bc-ed" data-id="${k.id}" style="width:auto;padding:5px 10px;font-size:11px;">详细设定</button><button class="bmini danger bc-dl" data-id="${k.id}">删</button></div></div></div>`;}).join(''):'<div class="card" style="text-align:center;color:var(--sub);padding:24px;">暂无角色卡</div>'}`;
      const onI=(o,n)=>{const k=C.impCard(o,n);if(!k){alertBox('失败','非有效角色卡');return;}toast('已导入：'+k.name);openBackendCards();};
      b.querySelector('#bcF').onclick=()=>C.pickJson(onI);
      b.querySelector('#bcP').onclick=()=>C.openPaste('粘贴角色卡 JSON',onI);
      b.querySelector('#bcN').onclick=()=>{drawerScrollMem.cardList=b.scrollTop;const nk={id:'cd_'+Date.now(),name:'新角色',avImg:'',triggerMode:'keyword',keys:['新角色'],description:'',personality:'',scenario:'',system_prompt:'',mes_example:'',first_mes:'',memories:[],boundId:null};S.cards.unshift(nk);C.getCurSess().boundCardIds.push(nk.id);App.saveState(true);openBackendCardEdit(nk);};
      b.querySelectorAll('.bc-av').forEach(el=>el.onclick=()=>{drawerScrollMem.cardList=b.scrollTop;const k=S.cards.find(x=>x.id===el.dataset.id);if(k)C.pickImage(d=>{k.avImg=d;App.saveState(true);toast('头像已同步更新');openBackendCards();},240);});
      b.querySelectorAll('.bc-md').forEach(el=>el.onclick=()=>{drawerScrollMem.cardList=b.scrollTop;const k=S.cards.find(x=>x.id===el.dataset.id);if(!k)return;k.triggerMode=k.triggerMode==='constant'?'keyword':'constant';if(!k.keys||!k.keys.length)k.keys=C.autoKeys(k.name);App.saveState(true);openBackendCards();});
      b.querySelectorAll('.bc-fr').forEach(el=>el.onclick=()=>{const k=S.cards.find(x=>x.id===el.dataset.id);if(!k)return;if(S.contacts.some(x=>x.cardId===k.id)){toast('已是微信好友');return;}C.addFrCard(k,'');toast('已添加至微信好友：'+k.name);});
      b.querySelectorAll('.bc-ed').forEach(el=>el.onclick=()=>{drawerScrollMem.cardList=b.scrollTop;const k=S.cards.find(x=>x.id===el.dataset.id);if(k)openBackendCardEdit(k);});
      b.querySelectorAll('.bc-dl').forEach(el=>el.onclick=()=>{drawerScrollMem.cardList=b.scrollTop;confirmBox('删除角色卡','确定从后台删除该角色卡？',()=>{S.contacts.forEach(ct=>{if(ct.cardId===el.dataset.id)ct.cardId=null;});S.sessions.forEach(x=>{x.boundCardIds=(x.boundCardIds||[]).filter(id=>id!==el.dataset.id);});S.cards=S.cards.filter(x=>x.id!==el.dataset.id);App.saveState(true);openBackendCards();});});
      requestAnimationFrame(()=>{b.scrollTop=drawerScrollMem.cardList||0;});
    }

    function openBackendCardEdit(k,keepScroll){
      if(!Array.isArray(k.memories))k.memories=[];if(!Array.isArray(k.keys)||!k.keys.length)k.keys=C.autoKeys(k.name);
      const b=$('storyDrawerBody'),prevTop=keepScroll?b.scrollTop:0;
      b.dataset.memKey='';App.setDrawerHead(`角色卡详情 · ${k.name}`,openBackendCards);
      b.innerHTML=`
        <div class="card" style="border-color:var(--b-gold);display:flex;align-items:center;gap:12px;"><div class="av" style="width:54px;height:54px;border-radius:12px;font-size:20px;${C.avStyle(k.avImg)}">${k.avImg?'':escHtml(k.name.slice(0,1))}</div><div style="flex:1;"><div style="font-size:12px;color:var(--gold);font-weight:700;margin-bottom:6px;">全局同步头像</div><div style="display:flex;gap:6px;"><button class="bmini" id="ceUpAv">上传</button><button class="bmini danger" id="ceClrAv">清除</button></div></div></div>
        <div class="card"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><span>常驻注入（关则为关键词触发）</span><input type="checkbox" id="ceConst" ${k.triggerMode==='constant'?'checked':''} style="width:19px;height:19px;accent-color:var(--blue);"></div><input class="inp" id="ceKeys" value="${escHtml((k.keys||[]).join(', '))}" placeholder="关键词（逗号分隔）"></div>
        <div class="card" style="border-color:var(--gold);"><div class="ctitle"><b style="color:var(--gold);">当前存档专属记忆 (${k.memories.length})</b></div>${k.memories.map((m,i)=>`<div class="mem-item"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;"><label style="font-size:11px;color:var(--gold);"><input type="checkbox" class="mc" data-i="${i}" ${m.enabled!==false?'checked':''}> 记忆#${i+1}</label><div style="display:flex;gap:4px;"><button class="bmini mt-big" data-i="${i}" style="padding:2px 6px;">${ic('expand',11)} 放大</button><button class="bmini danger md" data-i="${i}" style="padding:2px 6px;">删</button></div></div><textarea class="txt mt" data-i="${i}" style="min-height:46px;font-size:12px;">${escHtml(m.text||'')}</textarea></div>`).join('')}<div style="display:flex;gap:6px;margin-top:6px;"><input class="inp" id="nmI" placeholder="新增长期记忆..." style="padding:7px;font-size:12px;"><button class="bmini" id="nmB">添加</button></div></div>
        <div class="card"><div class="ctitle">全名</div><input class="inp" id="ceN" value="${escHtml(k.name)}"></div>
        <div class="card"><div class="ctitle"><span>设定 (Description)</span><button class="bmini" id="ceDBig">${ic('expand',12)} 放大</button></div><textarea class="txt" id="ceD" style="min-height:110px;">${escHtml(k.description||'')}</textarea></div>
        <div class="card"><div class="ctitle"><span>性格 (Personality)</span><button class="bmini" id="cePBig">${ic('expand',12)} 放大</button></div><textarea class="txt" id="ceP" style="min-height:90px;">${escHtml(k.personality||'')}</textarea></div>
        <div class="card"><div class="ctitle"><span>背景 (Scenario)</span><button class="bmini" id="ceSBig">${ic('expand',12)} 放大</button></div><textarea class="txt" id="ceS" style="min-height:66px;">${escHtml(k.scenario||'')}</textarea></div>
        <div class="card"><div class="ctitle"><span>专属指令</span><button class="bmini" id="ceSyBig">${ic('expand',12)} 放大</button></div><textarea class="txt" id="ceSy" style="min-height:66px;">${escHtml(k.system_prompt||'')}</textarea></div>
        <button class="btn" id="ceSv">保存角色卡</button>`;
      b.scrollTop=prevTop;
      C.bindBigEdit(b,'#ceDBig','#ceD',`${k.name} · 设定 (Description)`);
      C.bindBigEdit(b,'#cePBig','#ceP',`${k.name} · 性格 (Personality)`);
      C.bindBigEdit(b,'#ceSBig','#ceS',`${k.name} · 背景 (Scenario)`);
      C.bindBigEdit(b,'#ceSyBig','#ceSy',`${k.name} · 专属指令`);
      b.querySelectorAll('.mt-big').forEach(btn=>btn.onclick=()=>{const i=btn.dataset.i,ta=b.querySelector(`.mt[data-i="${i}"]`);if(ta)C.openEditModal(`${k.name} · 记忆#${Number(i)+1}`,ta.value,nv=>{ta.value=nv;},true);});
      const sync=()=>{b.querySelectorAll('.mt').forEach(el=>{if(k.memories[Number(el.dataset.i)])k.memories[Number(el.dataset.i)].text=el.value.trim();});b.querySelectorAll('.mc').forEach(el=>{if(k.memories[Number(el.dataset.i)])k.memories[Number(el.dataset.i)].enabled=el.checked;});k.name=b.querySelector('#ceN').value.trim()||'角色';k.triggerMode=b.querySelector('#ceConst').checked?'constant':'keyword';const ks=b.querySelector('#ceKeys').value.split(/[,，]/).map(s=>s.trim()).filter(Boolean);k.keys=ks.length?ks:C.autoKeys(k.name);k.description=b.querySelector('#ceD').value.trim();k.personality=b.querySelector('#ceP').value.trim();k.scenario=b.querySelector('#ceS').value.trim();k.system_prompt=b.querySelector('#ceSy').value.trim();};
      b.querySelector('#ceUpAv').onclick=()=>{sync();C.pickImage(d=>{k.avImg=d;App.saveState(true);toast('头像已更新');openBackendCardEdit(k,true);},240);};
      b.querySelector('#ceClrAv').onclick=()=>{sync();k.avImg='';App.saveState(true);openBackendCardEdit(k,true);};
      b.querySelector('#nmB').onclick=()=>{const v=b.querySelector('#nmI').value.trim();if(!v)return;sync();k.memories.push({id:'m_'+Date.now(),text:v,enabled:true});App.saveState(true);openBackendCardEdit(k,true);};
      b.querySelectorAll('.md').forEach(btn=>btn.onclick=()=>{sync();k.memories.splice(Number(btn.dataset.i),1);App.saveState(true);openBackendCardEdit(k,true);});
      b.querySelector('#ceSv').onclick=()=>{sync();k.memories=k.memories.filter(m=>m.text&&m.text.trim());if(k.boundId)C.bindCard(k,k.boundId);else App.saveState(true);toast('已保存');openBackendCards();};
    }

    function openBackendMap(){
      const S=App.getState(),b=$('storyDrawerBody');b.dataset.memKey='';App.setDrawerHead('后台地图地区库',openBackendHub);
      b.innerHTML=`
        <div class="card" style="border-color:var(--b-gold);">
          <div style="font-size:11.5px;color:var(--sub);margin-bottom:8px;">每个地区在地图里独立占一页，创建后可在各窗口设置中勾选加载。</div>
          <div style="display:flex;gap:6px;"><input class="inp" id="mmNewReg" placeholder="新地区名称（如：冰帝学园 / 东京商圈）" style="padding:7px 9px;font-size:12px;"><button class="btn" id="mmAddReg" style="width:auto;padding:7px 12px;white-space:nowrap;">创建地区</button></div>
        </div>
        ${S.mapRegions.length?S.mapRegions.map(reg=>`
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><b>${escHtml(reg.name)} <span style="font-size:11px;color:var(--gold);font-weight:400;">(${(reg.places||[]).length}地点)</span></b><button class="bmini danger mm-del-reg" data-rid="${reg.id}" style="padding:2px 6px;">删地区</button></div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
              ${(reg.places||[]).length?(reg.places||[]).map(pl=>`<span style="display:inline-flex;align-items:center;gap:5px;background:var(--glass-sub);border:1px solid var(--b-light);border-radius:8px;padding:4px 8px;font-size:12px;"><span>${escHtml(pl.name)}${pl.desc?` <small style="color:var(--sub);">(${escHtml(pl.desc)})</small>`:''}</span><span class="mm-del-pl" data-rid="${reg.id}" data-pid="${pl.id}" style="color:#e04347;cursor:pointer;font-weight:700;">×</span></span>`).join(''):'<span style="font-size:11px;color:var(--sub);">暂无小地点</span>'}
            </div>
            <div style="display:grid;grid-template-columns:1.1fr 1.2fr auto;gap:5px;">
              <input class="inp mm-pl-nm" data-rid="${reg.id}" placeholder="小地点名" style="padding:6px 8px;font-size:12px;">
              <input class="inp mm-pl-ds" data-rid="${reg.id}" placeholder="简短备注(选填)" style="padding:6px 8px;font-size:12px;">
              <button class="bmini mm-add-pl" data-rid="${reg.id}">加地点</button>
            </div>
          </div>`).join(''):'<div class="card" style="text-align:center;color:var(--sub);padding:24px;">暂无地区</div>'}`;
      b.querySelector('#mmAddReg').onclick=()=>{const nm=b.querySelector('#mmNewReg').value.trim();if(!nm){toast('请输入地区名');return;}const reg={id:'reg_'+Date.now()+'_'+Math.floor(Math.random()*999),name:nm,places:[]};S.mapRegions.push(reg);C.getCurSess().boundRegionIds.push(reg.id);App.saveState(true);toast('已创建并加载进当前窗口');openBackendMap();};
      b.querySelectorAll('.mm-del-reg').forEach(btn=>btn.onclick=()=>{const id=btn.dataset.rid;S.mapRegions=S.mapRegions.filter(x=>x.id!==id);S.sessions.forEach(x=>{x.boundRegionIds=(x.boundRegionIds||[]).filter(k=>k!==id);if(x.curLoc&&x.curLoc.regionId===id)x.curLoc=null;});App.saveState(true);C.renderTopLoc();openBackendMap();});
      b.querySelectorAll('.mm-add-pl').forEach(btn=>btn.onclick=()=>{const rid=btn.dataset.rid,reg=S.mapRegions.find(x=>x.id===rid);if(!reg)return;const nm=b.querySelector(`.mm-pl-nm[data-rid="${rid}"]`).value.trim(),ds=b.querySelector(`.mm-pl-ds[data-rid="${rid}"]`).value.trim();if(!nm){toast('请填小地点名');return;}reg.places=reg.places||[];reg.places.push({id:'pl_'+Date.now()+'_'+Math.floor(Math.random()*999),name:nm,desc:ds});App.saveState(true);openBackendMap();});
      b.querySelectorAll('.mm-del-pl').forEach(sp=>sp.onclick=()=>{const reg=S.mapRegions.find(x=>x.id===sp.dataset.rid);if(!reg)return;reg.places=(reg.places||[]).filter(p=>p.id!==sp.dataset.pid);S.sessions.forEach(x=>{if(x.curLoc&&x.curLoc.placeId===sp.dataset.pid)x.curLoc=null;});App.saveState(true);C.renderTopLoc();openBackendMap();});
    }

    function openBackendStats(){
      const S=App.getState(),b=$('storyDrawerBody');b.dataset.memKey='';App.setDrawerHead('后台角色数值维度库',openBackendHub);
      b.innerHTML=`
        <div class="card" style="border-color:var(--b-gold);">
          <div style="font-size:11.5px;color:var(--sub);margin-bottom:8px;">在此新增数值维度后，可在各窗口设置中自由勾选是否启用。</div>
          ${S.statDefs.map((sd,idx)=>`<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 0;border-top:1px solid var(--b-light);"><div style="flex:1;"><b>${escHtml(sd.name)}</b> <span style="font-size:11px;color:var(--gold);">上限 ${sd.max}</span><div style="font-size:11px;color:var(--sub);margin-top:2px;">${escHtml(sd.desc||'')}</div></div><button class="bmini danger sd-del" data-i="${idx}" style="padding:2px 6px;">删</button></div>`).join('')}
        </div>
        <div class="card">
          <div class="ctitle"><b style="color:var(--gold);">新建数值维度</b></div>
          <div style="display:grid;grid-template-columns:1.6fr 1fr;gap:8px;margin-bottom:8px;"><input class="inp" id="sdNm" placeholder="如：黑化值 / 信任度"><input type="number" class="inp" id="sdMx" value="100" placeholder="上限"></div>
          <input class="inp" id="sdDs" placeholder="规则说明（给AI参考，可选）" style="margin-bottom:8px;">
          <button class="btn" id="sdAdd">创建到后台库</button>
        </div>`;
      b.querySelectorAll('.sd-del').forEach(btn=>btn.onclick=()=>{if(S.statDefs.length<=1){toast('至少保留1项');return;}const rm=S.statDefs.splice(Number(btn.dataset.i),1)[0];if(rm)S.sessions.forEach(x=>{x.boundStatIds=(x.boundStatIds||[]).filter(k=>k!==rm.id);});App.saveState(true);openBackendStats();});
      b.querySelector('#sdAdd').onclick=()=>{const nm=b.querySelector('#sdNm').value.trim();if(!nm){toast('请填名称');return;}if(S.statDefs.some(x=>x.name===nm)){toast('已存在');return;}const obj={id:'st_'+Date.now(),name:nm,max:Math.max(1,Number(b.querySelector('#sdMx').value)||100),desc:b.querySelector('#sdDs').value.trim()};S.statDefs.push(obj);C.getCurSess().boundStatIds.push(obj.id);App.saveState(true);toast('已创建并加载进当前窗口');openBackendStats();};
    }

    function openBackendTheme(){
      const S=App.getState(),u=S.uiTheme,b=$('storyDrawerBody');b.dataset.memKey='';App.setDrawerHead('外观与全局美化（当前存档独立）',openBackendHub);
      b.innerHTML=`
        <div class="card" style="border-color:var(--gold);">
          <div class="ctitle"><b style="color:var(--gold);">整体默认背景色（一键同步全站）</b></div>
          <div class="color-row"><input type="color" id="uiAppBg" value="${u.appBgColor||'#0b0c10'}"><span style="font-size:12px;color:var(--sub);">自选颜色或点下方一键配色：</span></div>
          <div class="preset-dots">
            <span class="pdot app-pd" data-c="#0b0c10" data-txt="#eceef2" data-ai="#14161e" data-pt="#ffffff" data-bc1="#1e202a" data-bc2="#14161e" data-bt="#f2f3f7" style="background:#0b0c10;color:#fff;">曜石黑</span>
            <span class="pdot app-pd" data-c="#f6f1e7" data-txt="#3a2f27" data-ai="#ffffff" data-pt="#3a2f27" data-bc1="#faf4e8" data-bc2="#efe6d5" data-bt="#3a2f27" style="background:#f6f1e7;color:#3a2f27;">暖米白</span>
            <span class="pdot app-pd" data-c="#fdf2f6" data-txt="#3b2830" data-ai="#ffffff" data-pt="#3b2830" data-bc1="#fff5f8" data-bc2="#f8e6ee" data-bt="#3b2830" style="background:#fdf2f6;color:#3b2830;">樱花奶粉</span>
            <span class="pdot app-pd" data-c="#edf3f8" data-txt="#233242" data-ai="#ffffff" data-pt="#233242" data-bc1="#f2f7fc" data-bc2="#e3edf6" data-bt="#233242" style="background:#edf3f8;color:#233242;">雾霾海盐</span>
            <span class="pdot app-pd" data-c="#1b1f2b" data-txt="#e8ebf4" data-ai="#222736" data-pt="#ffffff" data-bc1="#252b3b" data-bc2="#1b1f2b" data-bt="#e8ebf4" style="background:#1b1f2b;color:#fff;">深海蓝灰</span>
          </div>
        </div>
        <div class="card" style="border-color:var(--b-gold);">
          <div class="ctitle"><b style="color:var(--gold);">主剧情正文顶部羽化渐隐高度</b><span id="uiFadeV">${u.stTopFade??36}px</span></div>
          <input type="range" id="uiFade" min="0" max="120" step="2" value="${u.stTopFade??36}" style="width:100%;">
        </div>
        <div class="card" style="display:flex;justify-content:space-between;align-items:center;border-color:var(--b-gold);"><div><b style="color:var(--gold);">HTML / Markdown 渲染与实时预览</b></div><input type="checkbox" id="uiRH" ${u.stRenderHtml?'checked':''} style="width:20px;height:20px;accent-color:var(--gold);"></div>
        <div class="card"><div class="ctitle"><span>底部悬浮输入卡配色 / 文字色 / 不透明</span><span id="uiBAV">${u.stBarAlpha??82}%</span></div><div class="color-row"><input type="color" id="uiBC1" value="${u.stBarCol1||'#1e202a'}"><input type="color" id="uiBC2" value="${u.stBarCol2||'#14161e'}"><input type="color" id="uiBT" value="${u.stBarText||'#f2f3f7'}"><input type="range" id="uiBA" min="0" max="100" value="${u.stBarAlpha??82}" style="flex:1;"></div></div>
        <div class="card"><div class="ctitle"><span>主剧情背景图与专属底色</span><button class="bmini danger" id="uiCSB">清图</button></div><div style="display:flex;gap:8px;align-items:center;"><button class="bmini" id="uiUSB" style="flex:1;padding:8px;">上传背景图</button><input type="color" id="uiSBC" value="${u.stBgColor}" style="width:42px;height:34px;border:1px solid var(--b-gold);border-radius:8px;background:none;"></div></div>
        <div class="card"><div class="ctitle"><span>用户气泡颜色&透明度（0%为完全透明）</span><span id="uiUAV">${u.stUserAlpha}%</span></div><div class="color-row"><input type="color" id="uiUC" value="${u.stUserColor}"><input type="range" id="uiUA" min="0" max="100" value="${u.stUserAlpha}" style="flex:1;"></div></div>
        <div class="card"><div class="ctitle"><span>AI气泡颜色&透明度（0%为完全透明）</span><span id="uiAAV">${u.stAiAlpha}%</span></div><div class="color-row"><input type="color" id="uiAC" value="${u.stAiColor}"><input type="range" id="uiAA" min="0" max="100" value="${u.stAiAlpha}" style="flex:1;"></div></div>
        <div class="card"><div class="ctitle"><span>正文文字色（AI与用户同步）&字号</span><span id="uiSFV">${u.stFontSize}px</span></div><div class="color-row"><input type="color" id="uiST" value="${u.stTextColor}"><input type="range" id="uiSF" min="12" max="20" step="0.5" value="${u.stFontSize}" style="flex:1;"></div></div>
        <div class="card"><div class="ctitle">自定义剧情页 CSS</div><textarea class="txt" id="uiSC" style="min-height:66px;font-family:monospace;font-size:11px;">${escHtml(u.stCustomCss||'')}</textarea></div>
        <div style="display:flex;gap:8px;margin-bottom:14px;"><button class="bmini danger" id="uiSR" style="flex:1;padding:10px;">恢复默认</button><button class="btn" id="uiSS" style="flex:2;">保存并应用</button></div>`;
      const lv=()=>{
        u.appBgColor=b.querySelector('#uiAppBg').value;
        u.stTopFade=Number(b.querySelector('#uiFade').value);
        u.stRenderHtml=b.querySelector('#uiRH').checked;
        u.stBarCol1=b.querySelector('#uiBC1').value;
        u.stBarCol2=b.querySelector('#uiBC2').value;
        u.stBarText=b.querySelector('#uiBT').value;
        u.stBarAlpha=Number(b.querySelector('#uiBA').value);
        u.stBgColor=b.querySelector('#uiSBC').value;
        u.stUserColor=b.querySelector('#uiUC').value;
        u.stUserAlpha=Number(b.querySelector('#uiUA').value);
        u.stAiColor=b.querySelector('#uiAC').value;
        u.stAiAlpha=Number(b.querySelector('#uiAA').value);
        u.stTextColor=b.querySelector('#uiST').value;
        u.stFontSize=Number(b.querySelector('#uiSF').value);
        u.stCustomCss=b.querySelector('#uiSC').value;
        b.querySelector('#uiFadeV').textContent=u.stTopFade+'px';
        b.querySelector('#uiBAV').textContent=u.stBarAlpha+'%';
        b.querySelector('#uiUAV').textContent=u.stUserAlpha+'%';
        b.querySelector('#uiAAV').textContent=u.stAiAlpha+'%';
        b.querySelector('#uiSFV').textContent=u.stFontSize+'px';
        C.applyUiTheme();
      };
      b.querySelector('#uiAppBg').oninput=e=>{
        const c=e.target.value;
        u.appBgColor=c;u.stBgColor=c;u.wcBgColor=c;u.stBarCol1=c;u.stBarCol2=c;
        u.stBarText=C.isLightHex(c)?'#352a24':'#f2f3f7';
        b.querySelector('#uiSBC').value=c;b.querySelector('#uiBC1').value=c;
        b.querySelector('#uiBC2').value=c;b.querySelector('#uiBT').value=u.stBarText;
        C.applyUiTheme();
      };
      b.querySelectorAll('.app-pd').forEach(p=>p.onclick=()=>{
        const c=p.dataset.c,t=p.dataset.txt,ai=p.dataset.ai,pt=p.dataset.pt;
        u.appBgColor=c;u.stBgColor=c;u.wcBgColor=c;u.stTextColor=t;u.stAiColor=ai;u.phoneTextColor=pt;
        u.stBarCol1=p.dataset.bc1;u.stBarCol2=p.dataset.bc2;u.stBarText=p.dataset.bt;
        b.querySelector('#uiAppBg').value=c;b.querySelector('#uiSBC').value=c;b.querySelector('#uiST').value=t;
        b.querySelector('#uiAC').value=ai;b.querySelector('#uiBC1').value=p.dataset.bc1;
        b.querySelector('#uiBC2').value=p.dataset.bc2;b.querySelector('#uiBT').value=p.dataset.bt;
        C.applyUiTheme();App.saveState(true);toast('已一键同步全站同色系');
      });
      ['#uiFade','#uiBC1','#uiBC2','#uiBT','#uiBA','#uiSBC','#uiUC','#uiUA','#uiAC','#uiAA','#uiST','#uiSF'].forEach(s=>b.querySelector(s).oninput=lv);
      b.querySelector('#uiRH').onchange=()=>{lv();C.renderStory(true);};
      b.querySelector('#uiUSB').onclick=()=>C.pickImage(d=>{u.stBgImg=d;C.applyUiTheme();App.saveState(true);toast('背景已更新');});
      b.querySelector('#uiCSB').onclick=()=>{u.stBgImg='';C.applyUiTheme();App.saveState(true);};
      b.querySelector('#uiSR').onclick=()=>{Object.assign(u,JSON.parse(JSON.stringify(App.defaults.UI)));C.applyUiTheme();App.saveState(true);C.renderStory(true);openBackendTheme();toast('已恢复默认');};
      b.querySelector('#uiSS').onclick=()=>{lv();App.saveState(true);C.renderStory(true);toast('已保存并应用');};
    }

    window.StoryBackend={
      openBackendHub,
      openBackendMap,
      openSessSidebar,
      openWindowSetDrawer,
      openCtxInfoDrawer
    };
  }

  if(window.StoryApp)initBackendPlugin();
  else window.addEventListener('StoryAppReady',initBackendPlugin,{once:true});
})();
