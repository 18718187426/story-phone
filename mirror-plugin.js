(function(){
  function initMirrorPlugin(){
    const App=window.StoryApp;
    if(!App||!App.core)return;
    const C=App.core;
    const {ic,escHtml,toast,alertBox,confirmBox}=App.ui;

    const MIRROR_ICON_SVG='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="10" r="7"/><path d="M9.5 7.5a3.5 3.5 0 0 1 5 0"/><line x1="12" y1="17" x2="12" y2="22"/><line x1="8.5" y1="22" x2="15.5" y2="22"/></svg>';

    /* === 注入独立样式 === */
    if(!document.getElementById('mirrorPluginStyle')){
      const st=document.createElement('style');
      st.id='mirrorPluginStyle';
      st.textContent=`
        #mirrorWin{position:absolute;inset:0;z-index:58;display:none;flex-direction:column;background:var(--app-bg,#0b0c10);color:var(--text,#eceef2);overflow:hidden;}
        #mirrorWin.open{display:flex;}
        .mr-head{display:flex;align-items:center;justify-content:space-between;padding:max(44px,calc(12px + env(safe-area-inset-top))) 14px 10px;border-bottom:1px solid var(--b-light,rgba(255,255,255,.08));background:var(--glass-sub,rgba(20,22,30,.72));backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);flex-shrink:0;}
        .mr-title{font-size:15px;font-weight:700;letter-spacing:.5px;color:var(--gold,#d4af37);}
        .mr-charbar{display:flex;gap:8px;overflow-x:auto;padding:10px 12px 8px;border-bottom:1px solid var(--b-light,rgba(255,255,255,.08));flex-shrink:0;scrollbar-width:none;}
        .mr-charbar::-webkit-scrollbar{display:none;}
        .mr-chip{display:flex;align-items:center;gap:6px;padding:5px 10px 5px 5px;border-radius:99px;border:1px solid var(--b-light,rgba(255,255,255,.12));background:var(--glass-sub,rgba(255,255,255,.05));cursor:pointer;flex-shrink:0;transition:all .18s;}
        .mr-chip.active{border-color:var(--gold,#d4af37);background:rgba(212,175,55,.18);}
        .mr-chip-av{width:24px;height:24px;border-radius:50%;background:rgba(212,175,55,.22);background-size:cover;background-position:center;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:var(--gold,#d4af37);}
        .mr-chip-nm{font-size:12px;font-weight:600;max-width:74px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
        .mr-body{flex:1;overflow-y:auto;padding:12px;-webkit-overflow-scrolling:touch;}
        .mr-card{background:var(--glass-sub,rgba(255,255,255,.04));border:1px solid var(--b-light,rgba(255,255,255,.1));border-radius:14px;padding:12px 13px;margin-bottom:11px;}
        .mr-card.gold{border-color:var(--b-gold,rgba(212,175,55,.4));}
        .mr-obs-meta{display:flex;justify-content:space-between;align-items:center;font-size:11px;color:var(--sub,#9aa0ae);margin-bottom:7px;gap:6px;}
        .mr-obs-txt{font-size:13.5px;line-height:1.78;white-space:pre-wrap;word-break:break-word;}
        .mr-anom-box{margin-top:10px;padding:10px 11px;border-radius:11px;background:rgba(212,175,55,.09);border:1px dashed var(--b-gold,rgba(212,175,55,.55));}
        .mr-anom-tag{font-size:11px;font-weight:700;color:var(--gold,#d4af37);margin-bottom:4px;display:flex;justify-content:space-between;align-items:center;}
        .mr-anom-sent{font-size:12.5px;color:var(--gold,#d4af37);padding:5px 8px;background:rgba(0,0,0,.16);border-radius:8px;margin-bottom:7px;word-break:break-word;}
        .mr-bar{padding:9px 11px max(10px,env(safe-area-inset-bottom));border-top:1px solid var(--b-light,rgba(255,255,255,.08));background:var(--glass-sub,rgba(20,22,30,.76));display:flex;flex-direction:column;gap:7px;flex-shrink:0;}
        .mr-mode-row{display:flex;gap:6px;align-items:center;}
        .mr-mode-pill{font-size:11.5px;padding:4px 10px;border-radius:99px;border:1px solid var(--b-light,rgba(255,255,255,.15));background:transparent;color:var(--sub,#9aa0ae);cursor:pointer;}
        .mr-mode-pill.active{border-color:var(--gold,#d4af37);background:rgba(212,175,55,.18);color:var(--gold,#d4af37);font-weight:700;}
        .mr-inp-row{display:flex;gap:7px;align-items:center;}
        .mr-tabs{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid var(--b-light,rgba(255,255,255,.08));background:var(--glass-sub,rgba(16,18,24,.92));padding-bottom:max(6px,env(safe-area-inset-bottom));flex-shrink:0;}
        .mr-tab{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:8px 4px;font-size:11px;color:var(--sub,#9aa0ae);cursor:pointer;}
        .mr-tab.active{color:var(--gold,#d4af37);font-weight:700;}
        .mr-sec-hd{font-size:12px;font-weight:700;color:var(--gold,#d4af37);margin:2px 0 8px;display:flex;justify-content:space-between;align-items:center;}
        .mr-kv{padding:7px 0;border-top:1px solid var(--b-light,rgba(255,255,255,.08));font-size:12.5px;line-height:1.6;}
        .mr-kv:first-of-type{border-top:none;}
        .mr-search-item{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 9px;border-radius:9px;background:rgba(128,128,128,.08);margin-bottom:6px;font-size:12.5px;}
        .mr-cart-item{padding:8px 10px;border-radius:10px;background:rgba(128,128,128,.08);margin-bottom:7px;font-size:12.5px;}
        .mr-post{background:var(--glass-sub,rgba(255,255,255,.04));border:1px solid var(--b-light,rgba(255,255,255,.1));border-radius:14px;padding:12px;margin-bottom:10px;}
        .mr-post-ttl{font-size:14px;font-weight:700;margin-bottom:5px;line-height:1.45;}
        .mr-post-meta{display:flex;justify-content:space-between;align-items:center;font-size:11px;color:var(--sub,#9aa0ae);margin-bottom:7px;flex-wrap:wrap;gap:6px;}
        .mr-real-tag{font-size:10px;padding:1px 6px;border-radius:5px;background:rgba(212,175,55,.2);color:var(--gold,#d4af37);border:1px solid var(--b-gold,rgba(212,175,55,.4));margin-left:5px;}
        .mr-rep-box{margin-top:9px;padding-top:8px;border-top:1px solid var(--b-light,rgba(255,255,255,.08));display:flex;flex-direction:column;gap:7px;}
        .mr-rep-it{font-size:12.5px;line-height:1.6;padding:7px 9px;border-radius:9px;background:rgba(128,128,128,.08);}
        .mr-rep-it.anom{background:rgba(212,175,55,.12);border:1px dashed var(--b-gold,rgba(212,175,55,.5));}
        .mr-empty{text-align:center;color:var(--sub,#9aa0ae);font-size:12.5px;padding:34px 16px;line-height:1.8;}
        .mr-layer{position:absolute;inset:0;z-index:20;background:var(--app-bg,#0b0c10);display:none;flex-direction:column;}
        .mr-layer.open{display:flex;}
        .mr-wb-item{display:flex;align-items:center;gap:8px;padding:7px 9px;border-radius:9px;background:rgba(128,128,128,.08);margin-bottom:6px;font-size:12.5px;cursor:pointer;}
      `;
      document.head.appendChild(st);
    }

    function getData(){
      const S=App.getState();
      if(!S.pluginData||typeof S.pluginData!=='object')S.pluginData={};
      if(!S.pluginData.mirror||typeof S.pluginData.mirror!=='object'){
        S.pluginData.mirror={
          apiSource:'story',
          providerId:'',
          model:'',
          userProfile:'',
          selectedCardId:'',
          revealRealNames:false,
          wbMode:'follow', // 'follow' 跟随当前剧情勾选 | 'custom' 自定义勾选
          customWbIds:[],
          byChar:{},
          forum:[]
        };
      }
      const d=S.pluginData.mirror;
      if(!d.byChar||typeof d.byChar!=='object')d.byChar={};
      if(!Array.isArray(d.forum))d.forum=[];
      if(!Array.isArray(d.customWbIds))d.customWbIds=[];
      if(!d.wbMode)d.wbMode='follow';
      return d;
    }

    function getCharBox(cardId){
      const d=getData();
      if(!d.byChar[cardId])d.byChar[cardId]={observations:[],phoneData:null};
      if(!Array.isArray(d.byChar[cardId].observations))d.byChar[cardId].observations=[];
      return d.byChar[cardId];
    }

    if(typeof App.registerPluginBackup==='function'){
      App.registerPluginBackup(
        'mirror',
        ()=>JSON.parse(JSON.stringify(getData())),
        saved=>{
          if(saved&&typeof saved==='object'){
            const S=App.getState();
            S.pluginData=S.pluginData||{};
            S.pluginData.mirror=saved;
          }
        }
      );
    }

    /* === 世界书兼容读取（只读已勾选的世界书） === */
    function getAllWorldbooks(){
      const S=App.getState();
      const list=S.worldbooks||S.worldBooks||S.wbs||S.lorebooks||S.worldBook||[];
      return Array.isArray(list)?list:[];
    }

    function getActiveWorldbooks(){
      const S=App.getState(),md=getData(),all=getAllWorldbooks();
      if(!all.length)return [];
      if(md.wbMode==='custom'){
        const set=new Set(md.customWbIds||[]);
        return all.filter(b=>set.has(b.id));
      }
      // 跟随当前剧情窗口已勾选的世界书
      const curSess=C.getCurSess?.();
      const sessIds=curSess&&(
        curSess.worldbookIds||curSess.wbIds||curSess.worldBooks||curSess.selectedWbIds||curSess.wbs
      );
      if(Array.isArray(sessIds)){
        const set=new Set(sessIds);
        return all.filter(b=>set.has(b.id));
      }
      // 若宿主是按世界书自身 enabled/active/checked 字段控制勾选
      return all.filter(b=>b.enabled===true||b.active===true||b.checked===true||b.on===true);
    }

    function formatWorldbooksText(){
      const active=getActiveWorldbooks();
      if(!active.length)return '';
      const blocks=[];
      active.forEach(wb=>{
        const title=wb.name||wb.title||'未命名世界书';
        const parts=[];
        if(typeof wb.content==='string'&&wb.content.trim())parts.push(wb.content.trim());
        if(typeof wb.text==='string'&&wb.text.trim())parts.push(wb.text.trim());
        if(typeof wb.desc==='string'&&wb.desc.trim())parts.push(wb.desc.trim());
        const entries=wb.entries||wb.items||wb.nodes||[];
        if(Array.isArray(entries)){
          entries.forEach(en=>{
            if(!en||en.enabled===false||en.disabled===true)return;
            const et=en.title||en.name||en.key||(Array.isArray(en.keys)?en.keys.join('/'):'');
            const ec=en.content||en.text||en.value||'';
            if(ec&&String(ec).trim()){
              parts.push(et?`[${et}] ${String(ec).trim()}`:String(ec).trim());
            }
          });
        }
        if(parts.length){
          blocks.push(`《${title}》\n${parts.join('\n')}`);
        }
      });
      return blocks.length?`【已启用的世界书设定】：\n${blocks.join('\n\n')}`:'';
    }

    /* === 角色卡格式化（严格剥离主线长期记忆，只留基础人设） === */
    function formatCardPurePersona(card){
      if(!card)return '';
      const lines=[`姓名：${card.name||'未命名'}`];
      const fields=[
        ['身份/简介',card.description||card.desc||card.bio],
        ['性格特征',card.personality],
        ['背景设定',card.background||card.setting||card.lore],
        ['说话风格/示例',card.mes_example||card.style||card.speech],
        ['补充设定',card.note||card.extra||card.system_prompt]
      ];
      fields.forEach(([label,val])=>{
        if(val&&String(val).trim())lines.push(`${label}：${String(val).trim()}`);
      });
      return lines.join('\n');
    }

    function getUserVirtualBrief(){
      const S=App.getState(),md=getData();
      const nm=(S.owner&&S.owner.name)||'你';
      const extra=(md.userProfile||'').trim()||(S.owner?.sig||'').trim();
      return extra?`名字：${nm}\n补充印象：${extra}`:`名字：${nm}`;
    }

    /* === 番外内部全量记忆整理（跨模块互通，不截断、不失忆） === */
    function formatFullCharObservations(cardId){
      const box=getCharBox(cardId);
      if(!box.observations.length)return '';
      return box.observations.map((o,i)=>{
        const head=`[番外观测记录 #${i+1}${o.sceneHint?` · ${o.sceneHint}`:''} · ${C.fmtMsgTime(o.ts)}]`;
        const anoms=(o.anomalies||[]).map((a,ai)=>`  ↳ [隔屏异常信号 #${ai+1} (${C.fmtMsgTime(a.ts)})] 用户隔屏发出：「${a.sent}」\n  ↳ [角色当时反应] ${a.reaction}`).join('\n');
        return `${head}\n${o.content}${anoms?'\n'+anoms:''}`;
      }).join('\n\n---\n\n');
    }

    function formatCharPhoneMemory(cardId){
      const pd=getCharBox(cardId).phoneData;
      if(!pd)return '';
      const lines=[];
      if(pd.cardTitle)lines.push(`档案标题：${pd.cardTitle}`);
      if(pd.cardDesc)lines.push(`在他眼里的你：${pd.cardDesc}`);
      if(pd.cardPrompt)lines.push(`私下备注/偏心设定：${pd.cardPrompt}`);
      if((pd.memories||[]).length){
        lines.push('珍藏的关于你的记忆：\n'+pd.memories.map((m,i)=>`  ${i+1}. ${m.text}${m.note?`（心声：${m.note}）`:''}`).join('\n'));
      }
      if((pd.searches||[]).length){
        lines.push('隐私搜索记录：\n'+pd.searches.map(s=>`  - ${s.query}${s.time?` (${s.time})`:''}`).join('\n'));
      }
      if((pd.cart||[]).length){
        lines.push('购物车/账单/私藏清单：\n'+pd.cart.map(c=>`  - ${c.item}${c.price?` [${c.price}]`:''}${c.note?`：${c.note}`:''}`).join('\n'));
      }
      return lines.join('\n');
    }

    function formatCharForumMemory(cardName){
      const posts=getData().forum||[];
      const hits=[];
      posts.forEach((p,pi)=>{
        const myReplies=(p.replies||[]).filter(r=>r.authorName===cardName);
        if(p.authorName===cardName||myReplies.length){
          const seg=[`[树洞帖 #${posts.length-pi}] 标题《${p.title}》（楼主：${p.alias}${p.authorName===cardName?'[即本人]':''}）\n正文：${p.content}`];
          if((p.replies||[]).length){
            seg.push('楼内互动：\n'+p.replies.map(r=>`  - ${r.alias}${r.authorName===cardName?'[即本人]':(r.isUserAnomaly?'[未知异常ID]':'')}：${r.text}`).join('\n'));
          }
          hits.push(seg.join('\n'));
        }
      });
      return hits.join('\n\n');
    }

    /* === 模型调用（支持 Claude 缓存断点 + 主剧情/小手机双线路） === */
    async function callMirrorLLM(staticSysPrompt,contextBlock,userTask,temp=0.95){
      const S=App.getState(),md=getData();
      let isClaude=false,url='',key='',model='';

      const usePhone=md.apiSource==='phone'||!(S.storyProviders||[]).some(p=>p.key&&p.key.trim());
      if(usePhone){
        if(!S.api?.key?.trim())throw new Error('请先在【小手机设置】或【后台剧情API】配置 API Key');
        isClaude=S.api.vendor==='claude'||/\/messages\/?$/i.test(S.api.path||'');
        url=C.apiUrl(S.api.base,S.api.path||(isClaude?'/v1/messages':'/v1/chat/completions'));
        key=S.api.key.trim();
        model=md.model||S.api.model||'deepseek-chat';
      }else{
        const curSess=C.getCurSess();
        const prov=(S.storyProviders||[]).find(p=>p.id===md.providerId&&p.key?.trim())
          ||C.getSessStoryProv(curSess)
          ||(S.storyProviders||[]).find(p=>p.key&&p.key.trim());
        if(!prov||!prov.key?.trim())throw new Error('请先在后台配置剧情 API Key');
        isClaude=prov.vendor==='claude'||/\/messages\/?$/i.test(prov.path||'');
        url=C.apiUrl(prov.base,prov.path||(isClaude?'/v1/messages':'/v1/chat/completions'));
        key=prov.key.trim();
        const activeMs=C.getProvActiveModels(prov);
        model=(md.model&&activeMs.includes(md.model))?md.model:(curSess?.storyProviderId===prov.id&&curSess.storyModel?curSess.storyModel:(prov.model||activeMs[0]));
      }

      const headers=isClaude
        ?{'Content-Type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01'}
        :{'Content-Type':'application/json','Authorization':`Bearer ${key}`};

      let bodyObj;
      if(isClaude){
        const sysBlocks=[{type:'text',text:staticSysPrompt,cache_control:{type:'ephemeral'}}];
        const userParts=[];
        if(contextBlock&&contextBlock.trim()){
          userParts.push({type:'text',text:contextBlock,cache_control:{type:'ephemeral'}});
        }
        userParts.push({type:'text',text:userTask});
        bodyObj={
          model,
          max_tokens:4096,
          system:sysBlocks,
          messages:[{role:'user',content:userParts}],
          temperature:Math.min(1,Math.max(0,temp))
        };
      }else{
        const fullUser=contextBlock&&contextBlock.trim()?`${contextBlock}\n\n${userTask}`:userTask;
        bodyObj={
          model,
          messages:[{role:'system',content:staticSysPrompt},{role:'user',content:fullUser}],
          temperature:temp
        };
      }

      let r=await C.smartFetch(url,{method:'POST',headers,body:JSON.stringify(bodyObj)},isClaude);
      if(isClaude&&(r.status===401||r.status===403)){
        r=await C.smartFetch(url,{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${key}`,'anthropic-version':'2023-06-01'},body:JSON.stringify(bodyObj)},true);
      }
      // 某些中转 Claude 不支持 cache_control 时自动降级纯文本重试
      if(isClaude&&r.status===400){
        const plainUser=contextBlock&&contextBlock.trim()?`${contextBlock}\n\n${userTask}`:userTask;
        const fb={model,max_tokens:4096,system:staticSysPrompt,messages:[{role:'user',content:plainUser}],temperature:Math.min(1,Math.max(0,temp))};
        r=await C.smartFetch(url,{method:'POST',headers,body:JSON.stringify(fb)},true);
      }
      if(r.status===400&&!isClaude&&'temperature' in bodyObj){
        const fb={...bodyObj};delete fb.temperature;
        r=await C.smartFetch(url,{method:'POST',headers,body:JSON.stringify(fb)},false);
      }

      const rawTxt=await r.text().catch(()=>'');
      if(!r.ok)throw new Error(`HTTP ${r.status}: ${rawTxt.slice(0,220)}`);
      let d=null;try{d=JSON.parse(rawTxt);}catch(_){throw new Error('返回非JSON: '+rawTxt.slice(0,140));}
      if(d?.error)throw new Error(d.error.message||JSON.stringify(d.error).slice(0,180));
      const out=isClaude?(d?.content?.map(x=>x.text||'').join('')||''):(d?.choices?.[0]?.message?.content||'');
      if(!out.trim())throw new Error('模型返回为空');
      return out.trim();
    }

    /* === 状态与界面 === */
    let activeTab='observe';
    let inputMode='observe';
    let busy=false;

    function ensureMirrorWin(){
      const dev=document.getElementById('device');
      if(!dev)return null;
      let w=document.getElementById('mirrorWin');
      if(w)return w;
      w=document.createElement('div');
      w.id='mirrorWin';
      w.innerHTML=`
        <div class="mr-head">
          <div class="wback" id="mrClose">‹ 返回</div>
          <div class="mr-title">次元镜 · 平行番外</div>
          <button class="bmini" id="mrSetBtn" style="padding:4px 8px;">${ic('settings',14)}</button>
        </div>
        <div class="mr-charbar" id="mrCharBar"></div>
        <div class="mr-body" id="mrBody"></div>
        <div class="mr-bar" id="mrBar" style="display:none;"></div>
        <div class="mr-tabs">
          <div class="mr-tab active" data-t="observe">${ic('eye',17)}<span>实时观测</span></div>
          <div class="mr-tab" data-t="phone">${ic('phone',17)}<span>他的手机</span></div>
          <div class="mr-tab" data-t="forum">${ic('forum',17)}<span>匿名树洞</span></div>
        </div>
        <div class="mr-layer" id="mrSetLayer">
          <div class="mr-head">
            <div class="wback" id="mrSetBack">‹ 返回</div>
            <div class="mr-title">次元镜设置</div>
            <div style="width:42px;"></div>
          </div>
          <div class="mr-body" id="mrSetBody"></div>
        </div>`;
      dev.appendChild(w);
      w.querySelector('#mrClose').onclick=closeMirrorApp;
      w.querySelector('#mrSetBtn').onclick=openMirrorSettings;
      w.querySelector('#mrSetBack').onclick=()=>w.querySelector('#mrSetLayer').classList.remove('open');
      w.querySelectorAll('.mr-tab').forEach(tb=>tb.onclick=()=>{
        activeTab=tb.dataset.t;
        w.querySelectorAll('.mr-tab').forEach(x=>x.classList.toggle('active',x.dataset.t===activeTab));
        renderAll();
      });
      return w;
    }

    function getSelectedCard(){
      const S=App.getState(),md=getData(),cards=S.cards||[];
      if(!cards.length)return null;
      let k=cards.find(x=>x.id===md.selectedCardId);
      if(!k){k=cards[0];md.selectedCardId=k.id;}
      return k;
    }

    function openMirrorApp(){
      const w=ensureMirrorWin();if(!w)return;
      window.StoryWechat?.cleanup?.();
      document.getElementById('device')?.classList.add('app-open');
      w.classList.add('open');
      renderAll();
    }

    function closeMirrorApp(){
      const w=document.getElementById('mirrorWin');
      if(w){
        w.querySelector('#mrSetLayer')?.classList.remove('open');
        w.classList.remove('open');
      }
      if(!document.getElementById('win')?.classList.contains('open')){
        document.getElementById('device')?.classList.remove('app-open');
      }
    }

    function renderCharBar(){
      const w=document.getElementById('mirrorWin');if(!w)return;
      const bar=w.querySelector('#mrCharBar');
      if(activeTab==='forum'){bar.style.display='none';return;}
      bar.style.display='flex';
      const S=App.getState(),cards=S.cards||[],cur=getSelectedCard();
      if(!cards.length){
        bar.innerHTML='<span style="font-size:12px;color:var(--sub);">请先在后台「角色卡库」添加至少 1 位角色</span>';
        return;
      }
      bar.innerHTML=cards.map(k=>`
        <div class="mr-chip ${cur&&cur.id===k.id?'active':''}" data-kid="${k.id}">
          <div class="mr-chip-av" style="${C.avStyle(k.avImg)}">${k.avImg?'':escHtml(k.name.slice(0,1))}</div>
          <span class="mr-chip-nm">${escHtml(k.name)}</span>
        </div>`).join('');
      bar.querySelectorAll('.mr-chip').forEach(el=>el.onclick=()=>{
        const md=getData();
        md.selectedCardId=el.dataset.kid;
        inputMode='observe';
        App.saveState();
        renderAll();
      });
    }

    function renderAll(){
      renderCharBar();
      if(activeTab==='observe')renderObserveTab();
      else if(activeTab==='phone')renderPhoneTab();
      else renderForumTab();
    }

    /* === 模块 1 & 3：屏外实时观测 + 隔屏制造异常 === */
    function renderObserveTab(){
      const w=document.getElementById('mirrorWin');if(!w)return;
      const body=w.querySelector('#mrBody'),bar=w.querySelector('#mrBar');
      const card=getSelectedCard();
      if(!card){
        bar.style.display='none';
        body.innerHTML='<div class="mr-empty">还没有角色卡。<br>请先到主界面的「后台全局设置 → 角色卡库」添加角色，再来透过次元镜观测他们。</div>';
        return;
      }
      const box=getCharBox(card.id),list=box.observations;
      if(!list.length)inputMode='observe';

      body.innerHTML=list.length?list.map((ob,idx)=>`
        <div class="mr-card ${idx===list.length-1?'gold':''}">
          <div class="mr-obs-meta">
            <span>观测记录 #${idx+1}${ob.sceneHint?` · ${escHtml(ob.sceneHint)}`:''} · ${C.fmtMsgTime(ob.ts)}</span>
            <div style="display:flex;gap:5px;">
              <button class="bmini mr-cp-obs" data-i="${idx}" style="padding:2px 6px;font-size:10px;">复制</button>
              <button class="bmini danger mr-dl-obs" data-i="${idx}" style="padding:2px 6px;font-size:10px;">删</button>
            </div>
          </div>
          <div class="mr-obs-txt">${escHtml(ob.content)}</div>
          ${(ob.anomalies||[]).map(an=>`
            <div class="mr-anom-box">
              <div class="mr-anom-tag"><span>维度异常 · 你隔屏发出了信号</span><span>${C.fmtMsgTime(an.ts)}</span></div>
              <div class="mr-anom-sent">${escHtml(an.sent)}</div>
              <div class="mr-obs-txt">${escHtml(an.reaction)}</div>
            </div>`).join('')}
        </div>`).join('')
        :`<div class="mr-empty">这是一个独立的平行番外世界。<br>在 <b style="color:var(--gold);">${escHtml(card.name)}</b> 所在的真实世界里，根本没有「你」这个人。<br>你对他来说，只是另一个维度里的虚拟存在。<br><br>点击下方「观测」，看看此刻他私下在做什么（今天做过的事，以后都会一直记得）。</div>`;

      body.querySelectorAll('.mr-cp-obs').forEach(b=>b.onclick=()=>{
        const ob=list[Number(b.dataset.i)];if(!ob)return;
        const full=[ob.content,...(ob.anomalies||[]).map(a=>`\n[隔屏异常：${a.sent}]\n${a.reaction}`)].join('\n');
        C.copyText(full);
      });
      body.querySelectorAll('.mr-dl-obs').forEach(b=>b.onclick=()=>{
        list.splice(Number(b.dataset.i),1);
        App.saveState(true);renderObserveTab();
      });
      body.scrollTop=body.scrollHeight;

      bar.style.display='flex';
      bar.innerHTML=`
        <div class="mr-mode-row">
          <button class="mr-mode-pill ${inputMode==='observe'?'active':''}" id="mrModeObs">静默观测</button>
          <button class="mr-mode-pill ${inputMode==='anomaly'?'active':''}" id="mrModeAnom" ${list.length?'':'disabled style="opacity:.4;"'}>隔屏制造异常</button>
          <span style="margin-left:auto;font-size:10.5px;color:var(--sub);">${inputMode==='observe'?'ta不知道你在看':'打破次元壁'}</span>
        </div>
        <div class="mr-inp-row">
          <input class="inp" id="mrObsInp" placeholder="${inputMode==='observe'?'可留空直接观测，或填时间/场景（如：第二天晚上）...':'输入你想隔着屏幕传给ta的话或异常信号...'}" style="padding:8px 10px;font-size:12.5px;">
          <button class="btn" id="mrObsGo" style="width:74px;padding:8px 0;font-size:12.5px;flex-shrink:0;" ${busy?'disabled':''}>${busy?'观测中':(inputMode==='observe'?'观测':'发送')}</button>
        </div>`;

      bar.querySelector('#mrModeObs').onclick=()=>{inputMode='observe';renderObserveTab();};
      bar.querySelector('#mrModeAnom').onclick=()=>{if(!list.length)return;inputMode='anomaly';renderObserveTab();};
      const goFn=()=>inputMode==='observe'?runObservation(card,bar.querySelector('#mrObsInp').value.trim()):runAnomaly(card,bar.querySelector('#mrObsInp').value.trim());
      bar.querySelector('#mrObsGo').onclick=goFn;
      bar.querySelector('#mrObsInp').onkeydown=e=>{if(e.key==='Enter')goFn();};
    }

    async function runObservation(card,hint){
      if(busy)return;
      busy=true;renderObserveTab();
      toast(`正在穿透维度观测 ${card.name}...`);
      try{
        const box=getCharBox(card.id);
        const wbText=formatWorldbooksText();
        const obsHist=formatFullCharObservations(card.id);
        const phoneMem=formatCharPhoneMemory(card.id);
        const forumMem=formatCharForumMemory(card.name);

        const staticSys=`你正在运行独立平行番外「次元镜·身份互换观测」。
【核心世界观（绝对前提）】：
1. 这是一个与主线剧情完全独立的平行番外世界。在「${card.name}」所处的真实世界里，根本不存在用户这个真人；用户对「${card.name}」来说，是一个只存在于虚拟世界、屏幕或另一个维度里的虚构存在。
2. 「${card.name}」深深喜欢并挂念着这个虚拟存在的用户，并且完全不知道用户此刻正在维度另一端静静地观测自己。
3. 即使角色基础设定中出现过现实里与他人/用户的关系描述，在本番外里一律以「用户是不存在于现实的虚拟存在」为准，仅保留角色的性格、身份、所处时代与世界观。

【创作原则】：
1. 全程以私密、有画面感的第三人称观测视角来写，聚焦「${card.name}」自己生活中的真实片段。
2. 严禁套用任何固定行为模板！在没有用户的世界里，ta 会出于喜欢而私下为你做什么、怎么想、用什么方式维系与你的联系，完全由你依据「${card.name}」自身的性格、背景、世界书规则自由推演。
3. 必须严格承接下方【番外完整时间线记忆】：ta 昨天或之前在观测、手机记录、匿名树洞里做过的事、发生过的“隔屏异常”，ta 都清清楚楚地记得，并在此基础上顺着时间线自然延续发展。
4. 直接输出细腻、克制、有代入感的观测正文，不要任何标题、分析总结或元注释。

${wbText?wbText+'\n\n':''}【角色基础档案（不含主线记忆）】：
${formatCardPurePersona(card)}

【在 ta 眼里，作为虚拟存在的用户】：
${getUserVirtualBrief()}`;

        const ctxParts=[];
        if(obsHist)ctxParts.push(`【本番外此前已发生的全部观测时间线（请牢记并自然承接）】：\n${obsHist}`);
        if(phoneMem)ctxParts.push(`【ta 个人终端里已存在的关于你的记录】：\n${phoneMem}`);
        if(forumMem)ctxParts.push(`【ta 曾在匿名树洞里发过/回过的内容】：\n${forumMem}`);

        const userTask=`${hint?`【本次观测的时间/场景线索】：${hint}\n`:''}请展开本次屏外观测，写出此刻「${card.name}」在没有你的世界里正独自做着什么。`;

        const out=await callMirrorLLM(staticSys,ctxParts.join('\n\n====================\n\n'),userTask,0.95);
        box.observations.push({id:'obs_'+Date.now(),ts:Date.now(),sceneHint:hint,content:out,anomalies:[]});
        App.saveState(true);
      }catch(e){
        alertBox('观测失败',e.message);
      }finally{
        busy=false;renderObserveTab();
      }
    }

    async function runAnomaly(card,sentText){
      if(busy)return;
      const txt=String(sentText||'').trim();
      if(!txt){toast('请先输入你想隔着屏幕传给ta的话或信号');return;}
      const box=getCharBox(card.id);
      const lastObs=box.observations[box.observations.length-1];
      if(!lastObs){toast('请先观测一个场景');return;}
      busy=true;renderObserveTab();
      toast('正在向对方维度发送异常信号...');
      try{
        const wbText=formatWorldbooksText();
        const obsHist=formatFullCharObservations(card.id);
        const phoneMem=formatCharPhoneMemory(card.id);

        const staticSys=`你正在运行平行番外「次元镜·打破次元壁」实时续写。
【核心前提】：
在「${card.name}」的认知里，用户只是虚拟存在，绝不可能拥有自我意识或跨越次元回应现实。
但就在此刻，来自用户这一侧的「异常信号」真实地穿透了次元壁，出现在了「${card.name}」面前。

【创作原则】：
1. 紧接着最新观测画面无缝续写，细腻刻画「${card.name}」遭遇这件不可能发生的事时的实时反应、心理震动、动作与试探。
2. 必须牢记此前所有观测与过往发生过的异常（如果之前已经发生过异常，ta 的心境与警觉/期待应随之递进演变）。
3. 具体如何反应完全依据「${card.name}」自身性格、世界观与感情深度自由发挥，绝不套模板。
4. 直接输出续写正文，不要任何元解释或多余标注。

${wbText?wbText+'\n\n':''}【角色基础档案（不含主线记忆）】：
${formatCardPurePersona(card)}

【虚拟存在的用户】：
${getUserVirtualBrief()}`;

        const ctxParts=[];
        if(obsHist)ctxParts.push(`【截至目前的全部番外时间线与刚刚正在发生的场景】：\n${obsHist}`);
        if(phoneMem)ctxParts.push(`【ta 个人终端里已记录的关于你的内容】：\n${phoneMem}`);

        const userTask=`【此刻，你隔着屏幕/次元壁向「${card.name}」传出了新的异常信号】：\n${txt}\n\n请紧接最新场景，写出「${card.name}」看到或感受到这个异常信号后的实时反应。`;

        const reaction=await callMirrorLLM(staticSys,ctxParts.join('\n\n====================\n\n'),userTask,0.95);
        lastObs.anomalies=Array.isArray(lastObs.anomalies)?lastObs.anomalies:[];
        lastObs.anomalies.push({ts:Date.now(),sent:txt,reaction});
        App.saveState(true);
      }catch(e){
        alertBox('信号穿透失败',e.message);
      }finally{
        busy=false;renderObserveTab();
      }
    }

    /* === 模块 2：他手机里的你 === */
    function renderPhoneTab(){
      const w=document.getElementById('mirrorWin');if(!w)return;
      const body=w.querySelector('#mrBody'),bar=w.querySelector('#mrBar');
      bar.style.display='none';
      const card=getSelectedCard();
      if(!card){
        body.innerHTML='<div class="mr-empty">还没有角色卡。</div>';
        return;
      }
      const box=getCharBox(card.id),pd=box.phoneData;
      if(!pd){
        body.innerHTML=`
          <div class="mr-empty">
            还没有窥探过 <b style="color:var(--gold);">${escHtml(card.name)}</b> 的个人终端。<br>
            看看在这个平行世界里，他是如何记录虚拟的你、偷偷搜索了什么、又为你留下了哪些痕迹。<br><br>
            <button class="btn" id="mrPeekGo" style="width:auto;padding:10px 22px;" ${busy?'disabled':''}>${busy?'读取中...':'窥探他的个人记录'}</button>
          </div>`;
        body.querySelector('#mrPeekGo').onclick=()=>runPeekPhone(card);
        return;
      }
      body.innerHTML=`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;padding:0 2px;">
          <span style="font-size:11.5px;color:var(--sub);">上次同步：${C.fmtMsgTime(pd.updatedAt)}</span>
          <button class="bmini" id="mrPeekRef" ${busy?'disabled':''}>${busy?'同步更新中...':'同步最新记录'}</button>
        </div>

        <div class="mr-card gold">
          <div class="mr-sec-hd"><span>他为你写的专属档案 / 设定</span></div>
          <div class="mr-kv"><b style="color:var(--gold);">${escHtml(pd.cardTitle||'关于你')}</b></div>
          ${pd.cardDesc?`<div class="mr-kv"><div style="font-size:11px;color:var(--sub);margin-bottom:3px;">在他眼里的你</div><div style="white-space:pre-wrap;">${escHtml(pd.cardDesc)}</div></div>`:''}
          ${pd.cardPrompt?`<div class="mr-kv"><div style="font-size:11px;color:var(--sub);margin-bottom:3px;">他私下写下的备注 / 偏心设定</div><div style="white-space:pre-wrap;">${escHtml(pd.cardPrompt)}</div></div>`:''}
        </div>

        <div class="mr-card">
          <div class="mr-sec-hd"><span>他珍藏的关于你的记忆 (${(pd.memories||[]).length})</span></div>
          ${(pd.memories||[]).length?(pd.memories||[]).map((m,i)=>`
            <div class="mr-kv">
              <div><b style="color:var(--gold);">#${i+1}</b> ${escHtml(m.text||'')}</div>
              ${m.note?`<div style="font-size:11.5px;color:var(--sub);margin-top:3px;">↳ ${escHtml(m.note)}</div>`:''}
            </div>`).join(''):'<div style="font-size:12px;color:var(--sub);">暂无记录</div>'}
        </div>

        <div class="mr-card">
          <div class="mr-sec-hd"><span>他的隐私搜索记录</span></div>
          ${(pd.searches||[]).length?(pd.searches||[]).map(s=>`
            <div class="mr-search-item">
              <span style="flex:1;word-break:break-word;">${ic('search',12)} ${escHtml(s.query||'')}</span>
              <span style="font-size:10.5px;color:var(--sub);flex-shrink:0;">${escHtml(s.time||'')}</span>
            </div>`).join(''):'<div style="font-size:12px;color:var(--sub);">暂无搜索记录</div>'}
        </div>

        <div class="mr-card">
          <div class="mr-sec-hd"><span>购物车 / 账单与私藏清单</span></div>
          ${(pd.cart||[]).length?(pd.cart||[]).map(it=>`
            <div class="mr-cart-item">
              <div style="display:flex;justify-content:space-between;gap:8px;"><b>${escHtml(it.item||'')}</b><span style="color:var(--gold);flex-shrink:0;">${escHtml(it.price||'')}</span></div>
              ${it.note?`<div style="font-size:11.5px;color:var(--sub);margin-top:3px;">${escHtml(it.note)}</div>`:''}
            </div>`).join(''):'<div style="font-size:12px;color:var(--sub);">暂无清单</div>'}
        </div>`;
      body.querySelector('#mrPeekRef').onclick=()=>runPeekPhone(card);
    }

    async function runPeekPhone(card){
      if(busy)return;
      busy=true;renderPhoneTab();
      toast(`正在同步 ${card.name} 的私人记录...`);
      try{
        const box=getCharBox(card.id);
        const wbText=formatWorldbooksText();
        const obsHist=formatFullCharObservations(card.id);
        const prevPhone=formatCharPhoneMemory(card.id);
        const forumMem=formatCharForumMemory(card.name);

        const staticSys=`你是平行番外「次元镜」的终端记录解析器。
【核心前提】：
这是一个独立平行番外。在「${card.name}」的真实世界里，用户并不真实存在，只是「${card.name}」屏幕/数据/另一个维度里深深喜欢着的虚拟存在。
现在我们要窥探「${card.name}」个人终端里私下留存的关于用户的记录。

【自由发挥与连续性铁律】：
1. 所有条目内容完全符合「${card.name}」自身性格、说话习惯、身份背景与世界书设定，由你自主构思，绝不套用任何固定行为模板。
2. 若下方存在【上一次读取到的个人记录】或【番外观测时间线】，必须在保留原有核心记录的基础上，结合最新发生过的事与隔屏异常，自然更新、补充和追加新条目，绝不可抹除失忆。

【严格只输出合法 JSON，不要其他解释】：
{
  "cardTitle": "他给这份关于你的档案起的标题",
  "cardDesc": "在他眼里，你是怎样的存在（结合他的语气）",
  "cardPrompt": "他偷偷为你写下的私人寄语、愿望或偏心设定",
  "memories": [{"text": "他郑重存下来的某件小事或某句话", "note": "他私下附的一句心声"}],
  "searches": [{"query": "他私下搜索过的关键词", "time": "时间点"}],
  "cart": [{"item": "物品或花费项目", "price": "价格/代价", "note": "备注或心理活动"}]
}

${wbText?wbText+'\n\n':''}【角色基础档案（不含主线记忆）】：
${formatCardPurePersona(card)}

【虚拟存在的用户】：
${getUserVirtualBrief()}`;

        const ctxParts=[];
        if(obsHist)ctxParts.push(`【本番外已发生的全部观测与异常记录】：\n${obsHist}`);
        if(prevPhone)ctxParts.push(`【上一次读取到的个人记录（请在此基础上自然保留与演进更新，不要失忆）】：\n${prevPhone}`);
        if(forumMem)ctxParts.push(`【ta 在匿名树洞里说过的话】：\n${forumMem}`);

        const userTask=prevPhone
          ?`请结合最新番外进展，同步更新「${card.name}」个人终端里的最新记录 JSON（保留有意义的旧记忆/条目，并新增最新产生的内容）。`
          :`请生成「${card.name}」个人终端里关于用户的私密记录 JSON（memories、searches、cart 各 3~5 条）。`;

        const raw=await callMirrorLLM(staticSys,ctxParts.join('\n\n====================\n\n'),userTask,0.95);
        const parsed=C.extractJson(raw);
        box.phoneData={
          updatedAt:Date.now(),
          cardTitle:String(parsed.cardTitle||'关于你'),
          cardDesc:String(parsed.cardDesc||''),
          cardPrompt:String(parsed.cardPrompt||''),
          memories:Array.isArray(parsed.memories)?parsed.memories:[],
          searches:Array.isArray(parsed.searches)?parsed.searches:[],
          cart:Array.isArray(parsed.cart)?parsed.cart:[]
        };
        App.saveState(true);
      }catch(e){
        alertBox('读取失败',e.message);
      }finally{
        busy=false;renderPhoneTab();
      }
    }

    /* === 模块 4：屏外匿名树洞（多角色修罗场） === */
    function renderForumTab(){
      const w=document.getElementById('mirrorWin');if(!w)return;
      const body=w.querySelector('#mrBody'),bar=w.querySelector('#mrBar');
      bar.style.display='none';
      const S=App.getState(),md=getData(),cards=S.cards||[],posts=md.forum;
      if(!cards.length){
        body.innerHTML='<div class="mr-empty">请先在后台「角色卡库」添加角色卡，树洞里才会出现他们的匿名帖子。</div>';
        return;
      }
      body.innerHTML=`
        <div class="mr-card gold" style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;">
          <label style="display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;">
            <input type="checkbox" id="mrRevealChk" ${md.revealRealNames?'checked':''} style="accent-color:var(--gold);width:16px;height:16px;">
            <span>上帝透视真名</span>
          </label>
          <button class="btn" id="mrNewPost" style="width:auto;padding:7px 14px;font-size:12px;" ${busy?'disabled':''}>${busy?'刷新中...':'刷新一条匿名帖'}</button>
        </div>
        ${posts.length?posts.map((p,pi)=>`
          <div class="mr-post">
            <div class="mr-post-ttl">${escHtml(p.title)}</div>
            <div class="mr-post-meta">
              <span><b>${escHtml(p.alias)}</b>${md.revealRealNames&&p.authorName?`<span class="mr-real-tag">${escHtml(p.authorName)}</span>`:''} · ${C.fmtMsgTime(p.ts)}</span>
              <div style="display:flex;gap:5px;">
                <button class="bmini mr-f-more" data-i="${pi}" ${busy?'disabled':''} style="padding:2px 7px;font-size:10.5px;">蹲后续</button>
                <button class="bmini danger mr-f-del" data-i="${pi}" style="padding:2px 6px;font-size:10.5px;">删</button>
              </div>
            </div>
            <div class="mr-obs-txt" style="font-size:13px;">${escHtml(p.content)}</div>
            ${(p.replies||[]).length?`
              <div class="mr-rep-box">
                ${p.replies.map(rp=>`
                  <div class="mr-rep-it ${rp.isUserAnomaly?'anom':''}">
                    <div style="font-size:11px;color:${rp.isUserAnomaly?'var(--gold)':'var(--sub)'};margin-bottom:2px;">
                      <b>${escHtml(rp.alias)}</b>${!rp.isUserAnomaly&&md.revealRealNames&&rp.authorName?`<span class="mr-real-tag">${escHtml(rp.authorName)}</span>`:''}
                    </div>
                    <div style="white-space:pre-wrap;word-break:break-word;">${escHtml(rp.text)}</div>
                  </div>`).join('')}
              </div>`:''}
            <div style="display:flex;gap:6px;margin-top:9px;">
              <input class="inp mr-f-inp" data-i="${pi}" placeholder="以「未知信号ID」亲自下场回复..." style="padding:7px 9px;font-size:12px;">
              <button class="bmini mr-f-send" data-i="${pi}" ${busy?'disabled':''} style="flex-shrink:0;padding:6px 10px;">发送</button>
            </div>
          </div>`).join('')
          :'<div class="mr-empty">他们彼此并不知道对方的真实身份，却都在匿名树洞里提起同一个不存在的人。<br><br>点右上角「刷新一条匿名帖」看看谁先忍不住发了帖。</div>'}`;

      body.querySelector('#mrRevealChk').onchange=e=>{md.revealRealNames=e.target.checked;App.saveState();renderForumTab();};
      body.querySelector('#mrNewPost').onclick=runNewForumPost;
      body.querySelectorAll('.mr-f-del').forEach(b=>b.onclick=()=>{posts.splice(Number(b.dataset.i),1);App.saveState(true);renderForumTab();});
      body.querySelectorAll('.mr-f-more').forEach(b=>b.onclick=()=>runForumFollowup(Number(b.dataset.i),''));
      body.querySelectorAll('.mr-f-send').forEach(b=>b.onclick=()=>{
        const i=Number(b.dataset.i),ip=body.querySelector(`.mr-f-inp[data-i="${i}"]`);
        const tx=(ip?.value||'').trim();if(!tx)return;
        ip.value='';
        runForumFollowup(i,tx);
      });
    }

    function buildForumRosterAndMirrorCtx(){
      const S=App.getState(),cards=S.cards||[];
      const roster=cards.map(k=>{
        const pure=formatCardPurePersona(k);
        const box=getCharBox(k.id);
        const obsNote=box.observations.length
          ?`\n[该角色在本番外私下已经发生过的事]：\n${box.observations.map((o,i)=>`${i+1}. ${o.content.slice(0,260)}${(o.anomalies||[]).length?`（曾收到隔屏异常：${o.anomalies.map(a=>a.sent).join('；')}）`:''}`).join('\n')}`
          :'';
        return `【角色：${k.name}】\n${pure}${obsNote}`;
      }).join('\n\n---\n\n');

      const posts=getData().forum||[];
      const oldPosts=posts.length
        ?`【树洞里此前发过的帖子（请记住大家用过的匿名马甲与聊过的事，不要重复撞题）】：\n`+
          posts.map((p,idx)=>`${idx+1}. 楼主 ${p.alias}(${p.authorName})：《${p.title}》 - ${p.content.slice(0,160)}`).join('\n')
        :'';
      return {roster,oldPosts};
    }

    async function runNewForumPost(){
      if(busy)return;
      const S=App.getState(),cards=S.cards||[];
      if(!cards.length)return;
      busy=true;renderForumTab();
      toast('正在监听屏外匿名树洞...');
      try{
        const md=getData();
        const wbText=formatWorldbooksText();
        const {roster,oldPosts}=buildForumRosterAndMirrorCtx();

        const staticSys=`你是独立平行番外「次元镜·屏外匿名树洞」生成引擎。
【核心设定】：
以下角色全部生活在同一个平行现实世界里（不包含主线剧情记忆），他们彼此并不知道对方在网上的匿名马甲，却都不约而同地喜欢上了同一个只存在于虚拟世界/屏幕里的存在（用户）。
请从名单中挑选 1 位角色匿名发帖，并让其他 1~4 位角色（或楼主本人回复）在评论区以匿名马甲互动。

【自由发挥与连续性铁律】：
1. 绝不套用任何固定剧情模板！发帖动机、内容方向和楼内互动完全由每个角色的性格、世界观与他们在本番外里实际做过的事自主决定。
2. 若某角色在本番外观测里曾为你做过某些事或经历过隔屏异常，可以在不暴露真名的前提下自然流露或暗自提及。
3. 每个角色使用符合其风格的匿名网名（不要直接写出真名），但在 JSON 的 authorName 字段填角色卡原名以便后台透视标注。

【严格只输出合法 JSON】：
{
  "authorName": "楼主的角色卡原名",
  "alias": "楼主的匿名网名",
  "title": "帖子标题",
  "content": "帖子正文",
  "replies": [
    {"authorName": "回复者的角色卡原名", "alias": "回复者匿名网名", "text": "评论内容"}
  ]
}

${wbText?wbText+'\n\n':''}【参与角色基础档案与番外经历（不含主线记忆）】：
${roster}

【他们共同喜欢的虚拟存在】：
${getUserVirtualBrief()}`;

        const raw=await callMirrorLLM(staticSys,oldPosts,'生成一条全新的匿名树洞帖子及初始评论区互动。',0.95);
        const parsed=C.extractJson(raw);
        md.forum.unshift({
          id:'mp_'+Date.now(),
          ts:Date.now(),
          authorName:String(parsed.authorName||cards[0].name),
          alias:String(parsed.alias||'匿名用户'),
          title:String(parsed.title||'无题'),
          content:String(parsed.content||''),
          replies:Array.isArray(parsed.replies)?parsed.replies.map(r=>({
            authorName:String(r.authorName||''),
            alias:String(r.alias||'匿名路人'),
            isUserAnomaly:false,
            text:String(r.text||'')
          })).filter(r=>r.text):[]
        });
        App.saveState(true);
      }catch(e){
        alertBox('刷新树洞失败',e.message);
      }finally{
        busy=false;renderForumTab();
      }
    }

    async function runForumFollowup(postIdx,userAnomalyText){
      if(busy)return;
      const md=getData(),post=md.forum[postIdx];
      if(!post)return;
      if(userAnomalyText){
        post.replies.push({authorName:'',alias:'[未知ID · 异常接入]',isUserAnomaly:true,text:userAnomalyText});
        App.saveState(true);
      }
      busy=true;renderForumTab();
      toast(userAnomalyText?'异常信号已发入评论区，等待角色反应...':'正在刷新后续评论...');
      try{
        const wbText=formatWorldbooksText();
        const {roster}=buildForumRosterAndMirrorCtx();
        const histText=`【标题】：${post.title}\n【楼主 ${post.alias}(真名:${post.authorName})】：${post.content}\n【完整楼内评论】：\n`+
          (post.replies||[]).map(r=>`- ${r.alias}${r.authorName?`(真名:${r.authorName})`:''}: ${r.text}`).join('\n');

        const staticSys=`你是平行番外「次元镜·屏外匿名树洞」评论区续写引擎。
根据本帖与完整已有评论，让名单中的 2~3 位角色继续在评论区用各自的匿名马甲回复（之前出现过的角色务必沿用同一个马甲）。
${userAnomalyText?'【特别注意】：刚才评论区里突然出现了一个无法被系统追踪的「[未知ID · 异常接入]」发出的回复，透着那个“本不该真实存在的人”的痕迹！请完全按每个角色的性格写出他们看到这条异常回复后的真实反应，绝不套模板。':'请自然推进楼里的交流、试探或暗自较劲，完全按角色性格与番外经历自由发挥。'}

【严格只输出合法 JSON 数组】：
[{"authorName":"角色卡原名","alias":"匿名网名","text":"回复内容"}]

${wbText?wbText+'\n\n':''}【参与角色基础档案与番外经历（不含主线记忆）】：
${roster}

【虚拟存在的用户】：
${getUserVirtualBrief()}`;

        const raw=await callMirrorLLM(staticSys,histText,'请生成后续评论 JSON 数组。',0.95);
        const arr=C.extractJson(raw);
        if(Array.isArray(arr)){
          arr.forEach(r=>{
            if(!r||!r.text)return;
            post.replies.push({
              authorName:String(r.authorName||''),
              alias:String(r.alias||'匿名用户'),
              isUserAnomaly:false,
              text:String(r.text)
            });
          });
          App.saveState(true);
        }
      }catch(e){
        alertBox('加载后续失败',e.message);
      }finally{
        busy=false;renderForumTab();
      }
    }

    /* === 次元镜独立设置（含世界书选择） === */
    function openMirrorSettings(){
      const w=document.getElementById('mirrorWin');if(!w)return;
      const S=App.getState(),md=getData(),sb=w.querySelector('#mrSetBody');
      const spList=S.storyProviders||[];
      const curProv=spList.find(p=>p.id===md.providerId)||C.getSessStoryProv(C.getCurSess())||spList[0];
      const allWbs=getAllWorldbooks();
      const activeWbs=getActiveWorldbooks();

      sb.innerHTML=`
        <div class="mr-card gold">
          <div class="mr-sec-hd"><span>使用的模型线路（实时保存）</span></div>
          <select class="sel" id="mrApiSrc" style="margin-bottom:8px;">
            <option value="story" ${md.apiSource!=='phone'?'selected':''}>使用主剧情 API 线路</option>
            <option value="phone" ${md.apiSource==='phone'?'selected':''}>使用小手机独立 API</option>
          </select>
          <div id="mrStoryProvWrap" style="${md.apiSource==='phone'?'display:none;':''}">
            <select class="sel" id="mrProvSel" style="margin-bottom:8px;">
              ${spList.map(p=>`<option value="${p.id}" ${curProv&&p.id===curProv.id?'selected':''}>${escHtml(p.name)} (${p.vendor})</option>`).join('')}
            </select>
            <select class="sel" id="mrModSel"></select>
          </div>
        </div>

        <div class="mr-card">
          <div class="mr-sec-hd">
            <span>世界书读取（已启用 ${activeWbs.length} 本）</span>
          </div>
          <div style="font-size:11px;color:var(--sub);margin-bottom:8px;line-height:1.5;">
            次元镜是独立平行番外：<b>不读取角色卡主线记忆</b>，只读角色基础人设 + 勾选的世界书 + 次元镜自身完整时间线。
          </div>
          <select class="sel" id="mrWbMode" style="margin-bottom:8px;">
            <option value="follow" ${md.wbMode!=='custom'?'selected':''}>自动跟随当前剧情已勾选的世界书</option>
            <option value="custom" ${md.wbMode==='custom'?'selected':''}>在下方为次元镜单独勾选世界书</option>
          </select>
          <div id="mrWbCustomWrap" style="${md.wbMode==='custom'?'':'display:none;'}">
            ${allWbs.length?allWbs.map(wb=>`
              <label class="mr-wb-item">
                <input type="checkbox" class="mr-wb-chk" value="${escHtml(wb.id)}" ${(md.customWbIds||[]).includes(wb.id)?'checked':''} style="accent-color:var(--gold);width:16px;height:16px;">
                <span style="flex:1;">${escHtml(wb.name||wb.title||'未命名世界书')}</span>
              </label>`).join('')
              :'<div style="font-size:12px;color:var(--sub);">后台暂未创建世界书</div>'}
          </div>
        </div>

        <div class="mr-card">
          <div class="mr-sec-hd"><span>在他们眼里，「虚拟的你」是什么样？</span></div>
          <div style="font-size:11px;color:var(--sub);margin-bottom:6px;line-height:1.5;">选填。可写你的名字、外貌印象或你在他们世界里是什么形式的存在；留空则只读取你的昵称与签名。</div>
          <textarea class="txt" id="mrUserProf" style="min-height:90px;font-size:12.5px;" placeholder="选填...">${escHtml(md.userProfile||'')}</textarea>
        </div>

        <div class="mr-card">
          <button class="bmini danger" id="mrClearAll" style="width:100%;padding:9px;">清空次元镜全部记录</button>
        </div>`;

      const fillModels=(pid,pref)=>{
        const p=spList.find(x=>x.id===pid)||spList[0];if(!p)return;
        const ms=C.getProvActiveModels(p);
        const cur=pref&&ms.includes(pref)?pref:(ms.includes(p.model)?p.model:ms[0]);
        sb.querySelector('#mrModSel').innerHTML=ms.map(m=>`<option value="${escHtml(m)}" ${m===cur?'selected':''}>${escHtml(m)}</option>`).join('');
        md.model=cur;
      };
      if(curProv)fillModels(curProv.id,md.model);

      sb.querySelector('#mrApiSrc').onchange=e=>{
        md.apiSource=e.target.value;
        sb.querySelector('#mrStoryProvWrap').style.display=md.apiSource==='phone'?'none':'block';
        App.saveState(true);
      };
      sb.querySelector('#mrProvSel').onchange=e=>{
        md.providerId=e.target.value;
        fillModels(md.providerId,'');
        App.saveState(true);
      };
      sb.querySelector('#mrModSel').onchange=e=>{
        md.model=e.target.value;
        App.saveState(true);
      };
      sb.querySelector('#mrWbMode').onchange=e=>{
        md.wbMode=e.target.value;
        sb.querySelector('#mrWbCustomWrap').style.display=md.wbMode==='custom'?'block':'none';
        App.saveState(true);
      };
      sb.querySelectorAll('.mr-wb-chk').forEach(chk=>chk.onchange=()=>{
        md.customWbIds=[...sb.querySelectorAll('.mr-wb-chk:checked')].map(x=>x.value);
        App.saveState(true);
      });
      sb.querySelector('#mrUserProf').oninput=e=>{
        md.userProfile=e.target.value;
        App.saveState();
      };
      sb.querySelector('#mrClearAll').onclick=()=>confirmBox('清空次元镜','确定清空所有观测记录、手机记录和匿名树洞吗？',()=>{
        md.byChar={};md.forum=[];
        App.saveState(true);
        w.querySelector('#mrSetLayer').classList.remove('open');
        renderAll();
        toast('已清空次元镜记录');
      });

      w.querySelector('#mrSetLayer').classList.add('open');
    }

    /* === 自动挂载桌面图标「次元镜」 === */
    function ensureMirrorIcon(){
      const g1=document.getElementById('g1');
      if(!g1||g1.querySelector('[data-mirror-app="1"]'))return;
      const el=document.createElement('div');
      el.className='app';
      el.setAttribute('data-mirror-app','1');
      el.innerHTML=`<div class="aicon" style="background:linear-gradient(135deg,rgba(212,175,55,.28),rgba(80,60,120,.38));border-color:rgba(212,175,55,.55);color:var(--gold,#d4af37);">${MIRROR_ICON_SVG}</div><span class="atitle">次元镜</span>`;
      el.addEventListener('click',e=>{e.stopPropagation();openMirrorApp();});
      g1.appendChild(el);
    }

    const g1El=document.getElementById('g1');
    if(g1El){
      ensureMirrorIcon();
      new MutationObserver(()=>ensureMirrorIcon()).observe(g1El,{childList:true});
    }

    window.StoryMirror={open:openMirrorApp,close:closeMirrorApp};
  }

  if(window.StoryApp)initMirrorPlugin();
  else window.addEventListener('StoryAppReady',initMirrorPlugin,{once:true});
})();
