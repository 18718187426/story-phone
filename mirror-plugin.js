(function(){
  function initMirrorPlugin(){
    const App=window.StoryApp;
    if(!App||!App.core)return;
    const C=App.core;
    const {ic,escHtml,toast,alertBox,confirmBox}=App.ui;

    const MIRROR_ICON_SVG='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="10" r="7"/><path d="M9.5 7.5a3.5 3.5 0 0 1 5 0"/><line x1="12" y1="17" x2="12" y2="22"/><line x1="8.5" y1="22" x2="15.5" y2="22"/></svg>';
    const LS_JOBS_KEY='mirror_pending_jobs_v1';

    /* === 独立样式 === */
    if(!document.getElementById('mirrorPluginStyle')){
      const st=document.createElement('style');
      st.id='mirrorPluginStyle';
      st.textContent=`
        #mirrorWin{position:absolute;inset:0;z-index:95;display:none;flex-direction:column;background:var(--bg,var(--app-bg,#f5f1e8));color:var(--text,#2c2a26);overflow:hidden;}
        #mirrorWin.open{display:flex;}
        .mr-head{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:1px solid var(--b-light,rgba(128,128,128,.16));background:var(--glass-sub,rgba(255,255,255,.55));flex-shrink:0;}
        .mr-title{font-size:15px;font-weight:700;letter-spacing:.5px;color:var(--gold,#b8922a);}
        .mr-charbar{display:flex;gap:8px;overflow-x:auto;padding:10px 12px 8px;border-bottom:1px solid var(--b-light,rgba(128,128,128,.16));flex-shrink:0;scrollbar-width:none;}
        .mr-charbar::-webkit-scrollbar{display:none;}
        .mr-chip{display:flex;align-items:center;gap:6px;padding:5px 10px 5px 5px;border-radius:99px;border:1px solid var(--b-light,rgba(128,128,128,.22));background:var(--glass-sub,rgba(128,128,128,.06));cursor:pointer;flex-shrink:0;transition:all .18s;position:relative;}
        .mr-chip.active{border-color:var(--gold,#b8922a);background:rgba(212,175,55,.18);}
        .mr-chip-av{width:24px;height:24px;border-radius:50%;background:rgba(212,175,55,.22);background-size:cover;background-position:center;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:var(--gold,#b8922a);}
        .mr-chip-nm{font-size:12px;font-weight:600;max-width:74px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
        .mr-dot{width:7px;height:7px;border-radius:50%;background:var(--gold,#d4af37);animation:mrPulse 1.2s infinite;flex-shrink:0;}
        @keyframes mrPulse{0%,100%{opacity:.35;transform:scale(.85);}50%{opacity:1;transform:scale(1.15);}}
        .mr-body{flex:1;overflow-y:auto;padding:12px;-webkit-overflow-scrolling:touch;}
        .mr-card{background:var(--glass-sub,rgba(128,128,128,.06));border:1px solid var(--b-light,rgba(128,128,128,.16));border-radius:14px;padding:12px 13px;margin-bottom:11px;}
        .mr-card.gold{border-color:var(--b-gold,rgba(212,175,55,.45));}
        .mr-obs-meta{display:flex;justify-content:space-between;align-items:center;font-size:11px;color:var(--sub,#7c7a74);margin-bottom:7px;gap:6px;}
        .mr-obs-txt{font-size:13.5px;line-height:1.78;white-space:pre-wrap;word-break:break-word;}
        .mr-anom-box{margin-top:10px;padding:10px 11px;border-radius:11px;background:rgba(212,175,55,.1);border:1px dashed var(--b-gold,rgba(212,175,55,.6));}
        .mr-anom-tag{font-size:11px;font-weight:700;color:var(--gold,#b8922a);margin-bottom:4px;display:flex;justify-content:space-between;align-items:center;}
        .mr-anom-sent{font-size:12.5px;color:var(--gold,#b8922a);padding:5px 8px;background:rgba(128,128,128,.1);border-radius:8px;margin-bottom:7px;word-break:break-word;}
        .mr-bar{padding:9px 11px;border-top:1px solid var(--b-light,rgba(128,128,128,.16));background:var(--glass-sub,rgba(128,128,128,.06));display:flex;flex-direction:column;gap:7px;flex-shrink:0;}
        .mr-mode-row{display:flex;gap:6px;align-items:center;}
        .mr-mode-pill{font-size:11.5px;padding:4px 10px;border-radius:99px;border:1px solid var(--b-light,rgba(128,128,128,.22));background:transparent;color:var(--sub,#7c7a74);cursor:pointer;}
        .mr-mode-pill.active{border-color:var(--gold,#b8922a);background:rgba(212,175,55,.18);color:var(--gold,#b8922a);font-weight:700;}
        .mr-inp-row{display:flex;gap:7px;align-items:center;}
        .mr-tabs{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid var(--b-light,rgba(128,128,128,.16));background:var(--glass-sub,rgba(128,128,128,.08));padding-bottom:max(8px,env(safe-area-inset-bottom));flex-shrink:0;}
        .mr-tab{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:8px 4px;font-size:11px;color:var(--sub,#7c7a74);cursor:pointer;}
        .mr-tab.active{color:var(--gold,#b8922a);font-weight:700;}
        .mr-sec-hd{font-size:12px;font-weight:700;color:var(--gold,#b8922a);margin:2px 0 8px;display:flex;justify-content:space-between;align-items:center;}
        .mr-kv{padding:7px 0;border-top:1px solid var(--b-light,rgba(128,128,128,.14));font-size:12.5px;line-height:1.6;}
        .mr-kv:first-of-type{border-top:none;}
        .mr-search-item{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 9px;border-radius:9px;background:rgba(128,128,128,.08);margin-bottom:6px;font-size:12.5px;}
        .mr-cart-item{padding:8px 10px;border-radius:10px;background:rgba(128,128,128,.08);margin-bottom:7px;font-size:12.5px;}
        .mr-post{background:var(--glass-sub,rgba(128,128,128,.06));border:1px solid var(--b-light,rgba(128,128,128,.16));border-radius:14px;padding:12px;margin-bottom:10px;}
        .mr-post-ttl{font-size:14px;font-weight:700;margin-bottom:5px;line-height:1.45;}
        .mr-post-meta{display:flex;justify-content:space-between;align-items:center;font-size:11px;color:var(--sub,#7c7a74);margin-bottom:7px;flex-wrap:wrap;gap:6px;}
        .mr-real-tag{font-size:10px;padding:1px 6px;border-radius:5px;background:rgba(212,175,55,.2);color:var(--gold,#b8922a);border:1px solid var(--b-gold,rgba(212,175,55,.4));margin-left:5px;}
        .mr-rep-box{margin-top:9px;padding-top:8px;border-top:1px solid var(--b-light,rgba(128,128,128,.14));display:flex;flex-direction:column;gap:7px;}
        .mr-rep-it{font-size:12.5px;line-height:1.6;padding:7px 9px;border-radius:9px;background:rgba(128,128,128,.08);}
        .mr-rep-it.anom{background:rgba(212,175,55,.12);border:1px dashed var(--b-gold,rgba(212,175,55,.5));}
        .mr-empty{text-align:center;color:var(--sub,#7c7a74);font-size:12.5px;padding:34px 16px;line-height:1.8;}
        .mr-layer{position:absolute;inset:0;z-index:20;background:inherit;display:none;flex-direction:column;}
        .mr-layer.open{display:flex;}
        .mr-wb-item{display:flex;align-items:center;gap:8px;padding:7px 9px;border-radius:9px;background:rgba(128,128,128,.08);margin-bottom:6px;font-size:12.5px;cursor:pointer;}
        .mr-run-banner{display:flex;align-items:center;gap:8px;padding:9px 11px;border-radius:11px;background:rgba(212,175,55,.12);border:1px solid var(--b-gold,rgba(212,175,55,.45));font-size:12px;color:var(--gold,#b8922a);margin-bottom:10px;}
      `;
      document.head.appendChild(st);
    }

    /* === 同步持久化 pendingJobs 到 localStorage（防杀后台丢任务单） === */
    function loadLsJobs(){
      try{
        const arr=JSON.parse(localStorage.getItem(LS_JOBS_KEY)||'[]');
        return Array.isArray(arr)?arr:[];
      }catch(_){return [];}
    }
    function saveLsJobs(list){
      try{localStorage.setItem(LS_JOBS_KEY,JSON.stringify(list||[]));}catch(_){}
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
          wbMode:'follow',
          customWbIds:[],
          byChar:{},
          forum:[],
          pendingJobs:[]
        };
      }
      const d=S.pluginData.mirror;
      if(!d.byChar||typeof d.byChar!=='object')d.byChar={};
      if(!Array.isArray(d.forum))d.forum=[];
      if(!Array.isArray(d.customWbIds))d.customWbIds=[];
      if(!Array.isArray(d.pendingJobs))d.pendingJobs=[];
      if(!d.wbMode)d.wbMode='follow';
      return d;
    }

    // 启动时把 localStorage 里未完成的云端任务单合并回来
    (function mergeLsJobsOnBoot(){
      const md=getData(),ls=loadLsJobs();
      if(!ls.length)return;
      ls.forEach(j=>{
        if(j&&j.jobId&&!j.local&&!md.pendingJobs.some(x=>x.jobId===j.jobId)){
          md.pendingJobs.push(j);
        }
      });
    })();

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

    /* === 次元镜专属云端标识（绝不与推送插件冲突报 403） === */
    function getCloudCreds(){
      let uid='',token='';
      try{
        uid=localStorage.getItem('mirror_cloud_uid_v2')||'';
        token=localStorage.getItem('mirror_cloud_tok_v2')||'';
      }catch(_){}
      if(!uid){
        uid='mr_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,8);
        try{localStorage.setItem('mirror_cloud_uid_v2',uid);}catch(_){}
      }
      if(!token){
        token='mtk_'+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2);
        try{localStorage.setItem('mirror_cloud_tok_v2',token);}catch(_){}
      }
      return {uid,token};
    }

    /* === 世界书读取 === */
    function getAllWorldbooks(){
      const S=App.getState();
      return Array.isArray(S.worldBooks)?S.worldBooks:[];
    }

    function getActiveWorldbooks(){
      const md=getData(),all=getAllWorldbooks();
      if(!all.length)return [];
      if(md.wbMode==='custom'){
        const set=new Set(md.customWbIds||[]);
        return all.filter(b=>set.has(b.id));
      }
      return C.getActiveBooksForSess(C.getCurSess())||[];
    }

    function formatWorldbooksText(){
      const active=getActiveWorldbooks();
      if(!active.length)return '';
      const blocks=[];
      active.forEach(wb=>{
        const title=wb.name||'未命名世界书';
        const parts=[];
        (wb.entries||[]).forEach(e=>{
          if(!e||e.disable||!String(e.content||'').trim())return;
          parts.push(e.comment?`[${e.comment}]\n${String(e.content).trim()}`:String(e.content).trim());
        });
        if(parts.length)blocks.push(`《${title}》\n${parts.join('\n\n')}`);
      });
      return blocks.length?`【已启用的世界书设定】：\n${blocks.join('\n\n')}`:'';
    }

    /* === 角色卡基础人设（不含主线记忆） === */
    function formatCardPurePersona(card){
      if(!card)return '';
      const lines=[`姓名：${card.name||'未命名'}`];
      const fields=[
        ['设定/外貌',card.description],
        ['性格特征',card.personality],
        ['背景设定',card.scenario],
        ['说话风格/示例',card.mes_example],
        ['补充设定',card.system_prompt]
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
      return extra?`名字：${nm}\n设定与印象：${extra}`:`名字：${nm}`;
    }

    /* === 番外内部全量记忆整理 === */
    function formatFullCharObservations(cardId){
      const box=getCharBox(cardId);
      if(!box.observations.length)return '';
      return box.observations.map((o,i)=>{
        const head=`[番外记录 #${i+1}${o.sceneHint?` · ${o.sceneHint}`:''} · ${C.fmtMsgTime(o.ts)}]`;
        const anoms=(o.anomalies||[]).map((a,ai)=>`  ↳ [你隔屏发出的回应 #${ai+1} (${C.fmtMsgTime(a.ts)})] 「${a.sent}」\n  ↳ [角色当时反应] ${a.reaction}`).join('\n');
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
        lines.push('珍藏的关于你的片段：\n'+pd.memories.map((m,i)=>`  ${i+1}. ${m.text}${m.note?`（心声：${m.note}）`:''}`).join('\n'));
      }
      if((pd.searches||[]).length){
        lines.push('搜索记录：\n'+pd.searches.map(s=>`  - ${s.query}${s.time?` (${s.time})`:''}`).join('\n'));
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
            seg.push('楼内互动：\n'+p.replies.map(r=>`  - ${r.alias}${r.authorName===cardName?'[即本人]':(r.isUserAnomaly?'[神秘ID]':'')}：${r.text}`).join('\n'));
          }
          hits.push(seg.join('\n'));
        }
      });
      return hits.join('\n\n');
    }

    /* === 构建请求参数 === */
    function buildMirrorRequestSpec(staticSysPrompt,contextBlock,userTask,temp=0.95){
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
        if(contextBlock&&contextBlock.trim())userParts.push({type:'text',text:contextBlock,cache_control:{type:'ephemeral'}});
        userParts.push({type:'text',text:userTask});
        bodyObj={model,max_tokens:4096,stream:false,system:sysBlocks,messages:[{role:'user',content:userParts}],temperature:Math.min(1,Math.max(0,temp))};
      }else{
        const fullUser=contextBlock&&contextBlock.trim()?`${contextBlock}\n\n${userTask}`:userTask;
        bodyObj={model,stream:false,messages:[{role:'system',content:staticSysPrompt},{role:'user',content:fullUser}],temperature:temp};
      }
      return {url,headers,bodyObj,isClaude};
    }

    /* === 云端后台任务队列（锁屏/切出/杀后台 100% 恢复） === */
    const activePollTimers={};
    const inFlightPolls=new Set();

    function hasPendingJob(matchFn){
      return getData().pendingJobs.some(matchFn);
    }

    function applyCompletedJob(job,rawOut){
      const md=getData();
      try{
        if(job.kind==='observe'){
          const box=getCharBox(job.cardId);
          box.observations.push({id:'obs_'+Date.now(),ts:Date.now(),sceneHint:job.sceneHint||'',content:rawOut.trim(),anomalies:[]});
          toast(`次元镜 · ${job.label||'日常'} 已生成`);
        }else if(job.kind==='anomaly'){
          const box=getCharBox(job.cardId);
          const target=box.observations.find(x=>x.id===job.obsId)||box.observations[box.observations.length-1];
          if(target){
            target.anomalies=Array.isArray(target.anomalies)?target.anomalies:[];
            target.anomalies.push({ts:Date.now(),sent:job.sent||'',reaction:rawOut.trim()});
          }
          toast(`次元镜 · ${job.label||'隔屏回应'} 已生成`);
        }else if(job.kind==='phone'){
          const box=getCharBox(job.cardId);
          const parsed=C.extractJson(rawOut);
          box.phoneData={
            updatedAt:Date.now(),
            cardTitle:String(parsed.cardTitle||'关于你'),
            cardDesc:String(parsed.cardDesc||''),
            cardPrompt:String(parsed.cardPrompt||''),
            memories:Array.isArray(parsed.memories)?parsed.memories:[],
            searches:Array.isArray(parsed.searches)?parsed.searches:[],
            cart:Array.isArray(parsed.cart)?parsed.cart:[]
          };
          toast(`次元镜 · ${job.label||'手机记录'} 已更新`);
        }else if(job.kind==='forum_new'){
          const parsed=C.extractJson(rawOut);
          const cards=App.getState().cards||[];
          md.forum.unshift({
            id:'mp_'+Date.now(),
            ts:Date.now(),
            authorName:String(parsed.authorName||cards[0]?.name||''),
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
          toast('次元镜 · 匿名树洞有新帖');
        }else if(job.kind==='forum_follow'){
          const post=md.forum.find(p=>p.id===job.postId);
          const arr=C.extractJson(rawOut);
          if(post&&Array.isArray(arr)){
            arr.forEach(r=>{
              if(!r||!r.text)return;
              post.replies.push({
                authorName:String(r.authorName||''),
                alias:String(r.alias||'匿名用户'),
                isUserAnomaly:false,
                text:String(r.text)
              });
            });
          }
          toast('次元镜 · 树洞后续评论已刷新');
        }
        App.saveState(true);
      }catch(e){
        alertBox('解析后台结果失败',e.message);
      }
    }

    function removePendingJob(jobId){
      const md=getData();
      md.pendingJobs=md.pendingJobs.filter(j=>j.jobId!==jobId);
      saveLsJobs(md.pendingJobs.filter(j=>!j.local));
      clearTimeout(activePollTimers[jobId]);
      delete activePollTimers[jobId];
      inFlightPolls.delete(jobId);
      App.saveState(true);
      if(document.getElementById('mirrorWin')?.classList.contains('open'))renderAll();
    }

    function pollCloudJob(job,forceNow=false){
      if(!job||!job.jobId||job.local)return;
      if(forceNow&&activePollTimers[job.jobId]){
        clearTimeout(activePollTimers[job.jobId]);
        delete activePollTimers[job.jobId];
      }
      if(activePollTimers[job.jobId]||inFlightPolls.has(job.jobId))return;

      const runCheck=async()=>{
        delete activePollTimers[job.jobId];
        const stillThere=getData().pendingJobs.find(x=>x.jobId===job.jobId);
        if(!stillThere)return;
        inFlightPolls.add(job.jobId);
        try{
          const r=await fetch('/api/push/story_poll',{
            method:'POST',
            headers:{'Content-Type':'application/json'},
            body:JSON.stringify({uid:job.uid,token:job.token,jobId:job.jobId,ack:false})
          });
          const d=await r.json().catch(()=>null);
          inFlightPolls.delete(job.jobId);
          if(!d||d.status==='missing'){
            if(Date.now()-(job.ts||0)>120000)removePendingJob(job.jobId);
            else activePollTimers[job.jobId]=setTimeout(runCheck,3000);
            return;
          }
          if(d.status==='done'){
            fetch('/api/push/story_poll',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({uid:job.uid,token:job.token,jobId:job.jobId,ack:true})}).catch(()=>{});
            removePendingJob(job.jobId);
            applyCompletedJob(job,String(d.text||''));
            if(document.getElementById('mirrorWin')?.classList.contains('open'))renderAll();
            return;
          }
          if(d.status==='error'||d.status==='aborted'){
            fetch('/api/push/story_poll',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({uid:job.uid,token:job.token,jobId:job.jobId,ack:true})}).catch(()=>{});
            removePendingJob(job.jobId);
            if(d.status==='error')alertBox(`次元镜后台报错 (${job.label||''})`,d.error||'生成失败');
            return;
          }
          activePollTimers[job.jobId]=setTimeout(runCheck,2000);
        }catch(_){
          inFlightPolls.delete(job.jobId);
          activePollTimers[job.jobId]=setTimeout(runCheck,3000);
        }
      };
      runCheck();
    }

    function resumeAllPendingJobs(forceNow=false){
      const md=getData();
      const ls=loadLsJobs();
      ls.forEach(j=>{
        if(j&&j.jobId&&!j.local&&!md.pendingJobs.some(x=>x.jobId===j.jobId)){
          md.pendingJobs.push(j);
        }
      });
      (md.pendingJobs||[]).forEach(j=>pollCloudJob(j,forceNow));
    }

    async function submitMirrorJob(jobMeta,staticSys,ctxBlock,userTask,temp=0.95){
      const spec=buildMirrorRequestSpec(staticSys,ctxBlock,userTask,temp);
      const {uid,token}=getCloudCreds();
      const jobId='mr_'+Date.now()+'_'+Math.floor(Math.random()*9999);

      let cloudErr='';
      try{
        const r=await fetch('/api/push/story_run',{
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify({
            uid,token,jobId,
            url:spec.url,
            headers:spec.headers,
            bodyObj:spec.bodyObj,
            isClaude:spec.isClaude,
            sessionTitle:`次元镜 · ${jobMeta.label||'番外'}`
          })
        });
        const d=await r.json().catch(()=>null);
        if(r.ok&&d&&d.ok){
          const job={...jobMeta,jobId,uid,token,ts:Date.now()};
          const md=getData();
          md.pendingJobs.push(job);
          saveLsJobs(md.pendingJobs.filter(j=>!j.local));
          App.saveState(true);
          renderAll();
          toast('已交由阿里云后台生成，可随时切屏/锁屏');
          pollCloudJob(job,true);
          return;
        }
        cloudErr=`HTTP ${r.status} ${d?.error||''}`.trim();
      }catch(e){
        cloudErr=e.message||'网络异常';
      }

      toast(`云端后台未接通(${cloudErr})，改为当前页生成`);
      const fakeJob={...jobMeta,jobId,ts:Date.now(),local:true};
      getData().pendingJobs.push(fakeJob);
      renderAll();
      try{
        const r=await C.smartFetch(spec.url,{method:'POST',headers:spec.headers,body:JSON.stringify(spec.bodyObj)},spec.isClaude);
        const rawTxt=await r.text().catch(()=>'');
        if(!r.ok)throw new Error(`HTTP ${r.status}: ${rawTxt.slice(0,200)}`);
        const d=JSON.parse(rawTxt);
        const out=spec.isClaude?(d?.content?.map(x=>x.text||'').join('')||''):(d?.choices?.[0]?.message?.content||'');
        if(!out.trim())throw new Error('模型返回为空');
        removePendingJob(jobId);
        applyCompletedJob(fakeJob,out);
        if(document.getElementById('mirrorWin')?.classList.contains('open'))renderAll();
      }catch(e){
        removePendingJob(jobId);
        alertBox('生成失败',e.message);
      }
    }

    /* === 状态与界面 === */
    let activeTab='observe';
    let inputMode='observe';

    function syncMirrorLayout(){
      const dev=document.getElementById('device');
      const w=document.getElementById('mirrorWin');
      if(!dev||!w)return;
      const refEl=document.getElementById('win')||dev;
      const bgCol=getComputedStyle(refEl).backgroundColor;
      if(bgCol&&bgCol!=='rgba(0, 0, 0, 0)'&&bgCol!=='transparent')w.style.backgroundColor=bgCol;
      let topOffset=54;
      const devRect=dev.getBoundingClientRect();
      const sbar=dev.querySelector('.sbar');
      if(sbar&&sbar.offsetHeight>0){
        const r=sbar.getBoundingClientRect();
        topOffset=Math.max(44,Math.ceil(r.bottom-devRect.top));
      }
      w.style.paddingTop=topOffset+'px';
      const setLayer=w.querySelector('#mrSetLayer');
      if(setLayer)setLayer.style.paddingTop=topOffset+'px';
    }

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
          <div class="mr-tab active" data-t="observe">${ic('eye',17)}<span>日常偷看</span></div>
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

      const backStoryBtn=document.getElementById('btnBackStory');
      if(backStoryBtn&&!backStoryBtn.dataset.mrHooked){
        backStoryBtn.dataset.mrHooked='1';
        backStoryBtn.addEventListener('click',()=>closeMirrorApp(),true);
      }

      new MutationObserver(()=>{
        if(!dev.classList.contains('app-open')&&w.classList.contains('open')){
          w.querySelector('#mrSetLayer')?.classList.remove('open');
          w.classList.remove('open');
        }
      }).observe(dev,{attributes:true,attributeFilter:['class']});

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
      syncMirrorLayout();
      resumeAllPendingJobs(true);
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
      bar.innerHTML=cards.map(k=>{
        const running=hasPendingJob(j=>j.cardId===k.id);
        return `<div class="mr-chip ${cur&&cur.id===k.id?'active':''}" data-kid="${k.id}">
          <div class="mr-chip-av" style="${C.avStyle(k.avImg)}">${k.avImg?'':escHtml(k.name.slice(0,1))}</div>
          <span class="mr-chip-nm">${escHtml(k.name)}</span>
          ${running?'<span class="mr-dot" title="后台生成中"></span>':''}
        </div>`;
      }).join('');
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

    /* === 模块 1 & 3：日常偷看 + 隔屏回应 === */
    function renderObserveTab(){
      const w=document.getElementById('mirrorWin');if(!w)return;
      const body=w.querySelector('#mrBody'),bar=w.querySelector('#mrBar');
      const card=getSelectedCard();
      if(!card){
        bar.style.display='none';
        body.innerHTML='<div class="mr-empty">还没有角色卡。<br>请先到主界面的「后台全局设置 → 角色卡库」添加角色。</div>';
        return;
      }
      const box=getCharBox(card.id),list=box.observations;
      const charBusy=hasPendingJob(j=>j.cardId===card.id&&(j.kind==='observe'||j.kind==='anomaly'));
      if(!list.length)inputMode='observe';

      const runBanner=charBusy?`<div class="mr-run-banner"><span class="mr-dot"></span><span>${escHtml(card.name)} 正在阿里云后台生成中，可随时切去别的角色或锁屏...</span></div>`:'';
      body.innerHTML=runBanner+(list.length?list.map((ob,idx)=>`
        <div class="mr-card ${idx===list.length-1?'gold':''}">
          <div class="mr-obs-meta">
            <span>日常片段 #${idx+1}${ob.sceneHint?` · ${escHtml(ob.sceneHint)}`:''} · ${C.fmtMsgTime(ob.ts)}</span>
            <div style="display:flex;gap:5px;">
              <button class="bmini mr-cp-obs" data-i="${idx}" style="padding:2px 6px;font-size:10px;">复制</button>
              <button class="bmini danger mr-dl-obs" data-i="${idx}" style="padding:2px 6px;font-size:10px;">删</button>
            </div>
          </div>
          <div class="mr-obs-txt">${escHtml(ob.content)}</div>
          ${(ob.anomalies||[]).map(an=>`
            <div class="mr-anom-box">
              <div class="mr-anom-tag"><span>打破次元壁 · 你隔屏发出了回应</span><span>${C.fmtMsgTime(an.ts)}</span></div>
              <div class="mr-anom-sent">${escHtml(an.sent)}</div>
              <div class="mr-obs-txt">${escHtml(an.reaction)}</div>
            </div>`).join('')}
        </div>`).join('')
        :`<div class="mr-empty">这是一个身份互换的平行番外。<br>在 <b style="color:var(--gold);">${escHtml(card.name)}</b> 所在的真实世界里，根本没有「你」这个人。<br>你对他来说，只是一个虚构的纸片人/虚拟角色。<br><br>点下方「看看ta」，偷看他私下为了虚拟的你做了什么。</div>`);

      body.querySelectorAll('.mr-cp-obs').forEach(b=>b.onclick=()=>{
        const ob=list[Number(b.dataset.i)];if(!ob)return;
        const full=[ob.content,...(ob.anomalies||[]).map(a=>`\n[隔屏回应：${a.sent}]\n${a.reaction}`)].join('\n');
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
          <button class="mr-mode-pill ${inputMode==='observe'?'active':''}" id="mrModeObs">安静偷看</button>
          <button class="mr-mode-pill ${inputMode==='anomaly'?'active':''}" id="mrModeAnom" ${list.length?'':'disabled style="opacity:.4;"'}>隔屏回应他</button>
          <span style="margin-left:auto;font-size:10.5px;color:var(--sub);">${inputMode==='observe'?'ta以为你只是虚拟角色':'打破次元壁'}</span>
        </div>
        <div class="mr-inp-row">
          <input class="inp" id="mrObsInp" placeholder="${inputMode==='observe'?'可留空直接看，或填时间/场景（如：第二天晚上）...':'输入你想隔着屏幕对ta说的话...'}" style="padding:8px 10px;font-size:12.5px;">
          <button class="btn" id="mrObsGo" style="width:78px;padding:8px 0;font-size:12.5px;flex-shrink:0;" ${charBusy?'disabled':''}>${charBusy?'后台中':(inputMode==='observe'?'看看ta':'发送')}</button>
        </div>`;

      bar.querySelector('#mrModeObs').onclick=()=>{inputMode='observe';renderObserveTab();};
      bar.querySelector('#mrModeAnom').onclick=()=>{if(!list.length)return;inputMode='anomaly';renderObserveTab();};
      const goFn=()=>inputMode==='observe'?runObservation(card,bar.querySelector('#mrObsInp').value.trim()):runAnomaly(card,bar.querySelector('#mrObsInp').value.trim());
      bar.querySelector('#mrObsGo').onclick=goFn;
      bar.querySelector('#mrObsInp').onkeydown=e=>{if(e.key==='Enter')goFn();};
    }

    async function runObservation(card,hint){
      if(hasPendingJob(j=>j.cardId===card.id&&(j.kind==='observe'||j.kind==='anomaly')))return;
      const wbText=formatWorldbooksText();
      const obsHist=formatFullCharObservations(card.id);
      const phoneMem=formatCharPhoneMemory(card.id);
      const forumMem=formatCharForumMemory(card.name);

      const staticSys=`你正在写一篇「身份互换」设定的独立平行番外。
【核心前提（务必准确理解，切勿跑偏成科幻/灵异！）】：
1. 这是一个与主线无关的平行番外。在「${card.name}」生活的正常现实世界里，根本没有用户这个真人。
2. 对「${card.name}」来说，用户就是一个**虚构的虚拟角色 / 纸片人**（就像现实生活中人们喜欢二次元角色、游戏角色、小说角色或聊天软件里的虚拟恋人一样）。
3. 严禁把用户写成外星人、电子幽灵、高维观测者或超自然数据流！用户就是一个普通但并不存在于现实世界的虚拟人物；「${card.name}」深知用户是虚构的，却依然真心喜欢着用户，并且完全不知道此刻屏幕外真的有人在看自己。

【创作原则】：
1. 用自然、生活化、有画面感的第三人称，写出「${card.name}」在自己现实生活中的一个私下片段。
2. 严禁套用任何固定套路！在没有用户的世界里，ta 会因为喜欢这个虚拟角色而私下做什么、怎么表达、怎么相处，完全由你根据「${card.name}」的性格、身份、日常习惯与世界书设定自由发挥。
3. 必须严格承接下方【番外完整时间线记忆】：ta 之前做过的事、手机里的记录、树洞里发过的话，ta 都清清楚楚地记得，并在此基础上顺着时间线自然往下演。
4. 直接输出故事正文，不要任何标题、分析或多余说明。

${wbText?wbText+'\n\n':''}【角色基础档案（不含主线记忆）】：
${formatCardPurePersona(card)}

【在 ta 的世界里，作为虚拟角色的你】：
${getUserVirtualBrief()}`;

      const ctxParts=[];
      if(obsHist)ctxParts.push(`【本番外此前已发生的全部时间线（请牢记并自然承接）】：\n${obsHist}`);
      if(phoneMem)ctxParts.push(`【ta 手机/私下已存在的关于你的记录】：\n${phoneMem}`);
      if(forumMem)ctxParts.push(`【ta 曾在匿名树洞里发过/回过的内容】：\n${forumMem}`);
      const userTask=`${hint?`【本次片段的时间/场景线索】：${hint}\n`:''}请写出此刻「${card.name}」在没有你的现实生活里，私下正做着什么。`;

      try{
        await submitMirrorJob({kind:'observe',cardId:card.id,sceneHint:hint,label:`${card.name}日常`},staticSys,ctxParts.join('\n\n====================\n\n'),userTask,0.95);
      }catch(e){alertBox('提交失败',e.message);}
    }

    async function runAnomaly(card,sentText){
      if(hasPendingJob(j=>j.cardId===card.id&&(j.kind==='observe'||j.kind==='anomaly')))return;
      const txt=String(sentText||'').trim();
      if(!txt){toast('请先输入你想隔着屏幕对ta说的话');return;}
      const box=getCharBox(card.id);
      const lastObs=box.observations[box.observations.length-1];
      if(!lastObs){toast('请先看一个日常片段');return;}

      const wbText=formatWorldbooksText();
      const obsHist=formatFullCharObservations(card.id);
      const phoneMem=formatCharPhoneMemory(card.id);

      const staticSys=`你正在续写「身份互换」平行番外中“打破次元壁”的一刻。
【核心前提】：
在「${card.name}」的认知里，用户只是个虚构的纸片人/虚拟角色，绝不可能真的有自我意识、也不可能知道他在现实里正做什么。
但就在此刻，用户在他的手机/电脑/屏幕里，突然发出了下面这句完全超出常理、仿佛真的在看着他本人的真实回应。

【创作原则】：
1. 紧接着最新片段无缝续写，真实细腻地刻画「${card.name}」看到这句话时的第一反应、震惊、怀疑、失神或试探。
2. 牢记此前所有时间线（若之前已经发生过类似的事，ta 的心境应自然递进）。
3. 严禁写成科幻外星人降临，保持人类面对“自己深爱的虚拟角色好像真的活了”时的真实情感冲击；具体反应完全按「${card.name}」的性格自由发挥。
4. 直接输出续写正文，不要任何元解释。

${wbText?wbText+'\n\n':''}【角色基础档案（不含主线记忆）】：
${formatCardPurePersona(card)}

【作为虚拟角色的你】：
${getUserVirtualBrief()}`;

      const ctxParts=[];
      if(obsHist)ctxParts.push(`【截至目前的全部番外时间线与刚刚正在发生的场景】：\n${obsHist}`);
      if(phoneMem)ctxParts.push(`【ta 手机里已有的关于你的记录】：\n${phoneMem}`);
      const userTask=`【此刻，屏幕里的你突然向「${card.name}」发出了这句真实回应】：\n${txt}\n\n请紧接此处，写出「${card.name}」的实时反应。`;

      try{
        await submitMirrorJob({kind:'anomaly',cardId:card.id,obsId:lastObs.id,sent:txt,label:`${card.name}隔屏回应`},staticSys,ctxParts.join('\n\n====================\n\n'),userTask,0.95);
      }catch(e){alertBox('提交失败',e.message);}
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
      const phoneBusy=hasPendingJob(j=>j.cardId===card.id&&j.kind==='phone');
      const runBanner=phoneBusy?`<div class="mr-run-banner"><span class="mr-dot"></span><span>正在阿里云后台同步 ${escHtml(card.name)} 的手机记录，可切屏或锁屏...</span></div>`:'';

      if(!pd){
        body.innerHTML=runBanner+`
          <div class="mr-empty">
            还没有翻看过 <b style="color:var(--gold);">${escHtml(card.name)}</b> 的手机。<br>
            看看在这个没有你的世界里，他是怎么记录虚拟的你、偷偷搜索了什么、又为你花过什么心思。<br><br>
            <button class="btn" id="mrPeekGo" style="width:auto;padding:10px 22px;" ${phoneBusy?'disabled':''}>${phoneBusy?'后台读取中...':'偷看他的手机记录'}</button>
          </div>`;
        body.querySelector('#mrPeekGo').onclick=()=>runPeekPhone(card);
        return;
      }
      body.innerHTML=runBanner+`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;padding:0 2px;">
          <span style="font-size:11.5px;color:var(--sub);">上次同步：${C.fmtMsgTime(pd.updatedAt)}</span>
          <button class="bmini" id="mrPeekRef" ${phoneBusy?'disabled':''}>${phoneBusy?'后台同步中...':'同步最新记录'}</button>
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
          <div class="mr-sec-hd"><span>他的搜索记录</span></div>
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
      if(hasPendingJob(j=>j.cardId===card.id&&j.kind==='phone'))return;
      const wbText=formatWorldbooksText();
      const obsHist=formatFullCharObservations(card.id);
      const prevPhone=formatCharPhoneMemory(card.id);
      const forumMem=formatCharForumMemory(card.name);

      const staticSys=`你是「身份互换」平行番外的手机记录生成器。
【核心前提（切勿写成科幻或外星人！）】：
这是一个独立平行番外。在「${card.name}」的正常现实生活里，用户并不真实存在，只是「${card.name}」深深喜欢着的一个**虚构的纸片人 / 虚拟角色**（就像现实中人们喜欢二次元或虚拟恋人一样）。
严禁把用户写成外星人、电子幽灵、神秘数据流或高维观测者！
现在我们要偷看「${card.name}」自己手机里关于用户的私密记录。

【自由发挥与连续性铁律】：
1. 所有条目内容必须生活化、真实、完全贴合「${card.name}」的性格、身份背景与世界书设定，由你自由构思，绝不套模板。
2. 若下方存在【上一次读取到的记录】或【番外时间线】，必须在保留原有核心记录的基础上自然更新与追加，绝不失忆。

【严格只输出合法 JSON，不要其他解释】：
{
  "cardTitle": "他给这份关于你的档案/备忘录起的标题",
  "cardDesc": "在他眼里，你这个虚拟角色是什么样的（结合他的语气）",
  "cardPrompt": "他私下为你写下的备注、愿望或偏心设定",
  "memories": [{"text": "他郑重存下来的关于你的某件事或某句话", "note": "他私下附的一句心声"}],
  "searches": [{"query": "他私下在手机里搜索过的关键词", "time": "时间点"}],
  "cart": [{"item": "物品或花费项目", "price": "价格", "note": "备注或心理活动"}]
}

${wbText?wbText+'\n\n':''}【角色基础档案（不含主线记忆）】：
${formatCardPurePersona(card)}

【作为虚拟角色的你】：
${getUserVirtualBrief()}`;

      const ctxParts=[];
      if(obsHist)ctxParts.push(`【本番外已发生的全部日常与互动记录】：\n${obsHist}`);
      if(prevPhone)ctxParts.push(`【上一次读取到的手机记录（请在此基础上保留并自然更新）】：\n${prevPhone}`);
      if(forumMem)ctxParts.push(`【ta 在匿名树洞里说过的话】：\n${forumMem}`);
      const userTask=prevPhone
        ?`请结合最新番外进展，同步更新「${card.name}」手机里的最新记录 JSON。`
        :`请生成「${card.name}」手机里关于用户的私密记录 JSON（memories、searches、cart 各 3~5 条）。`;

      try{
        await submitMirrorJob({kind:'phone',cardId:card.id,label:`${card.name}的手机`},staticSys,ctxParts.join('\n\n====================\n\n'),userTask,0.95);
      }catch(e){alertBox('提交失败',e.message);}
    }

    /* === 模块 4：匿名树洞 === */
    function renderForumTab(){
      const w=document.getElementById('mirrorWin');if(!w)return;
      const body=w.querySelector('#mrBody'),bar=w.querySelector('#mrBar');
      bar.style.display='none';
      const S=App.getState(),md=getData(),cards=S.cards||[],posts=md.forum;
      if(!cards.length){
        body.innerHTML='<div class="mr-empty">请先在后台「角色卡库」添加角色卡，树洞里才会出现他们的匿名帖子。</div>';
        return;
      }
      const forumBusy=hasPendingJob(j=>j.kind==='forum_new'||j.kind==='forum_follow');
      const runBanner=forumBusy?`<div class="mr-run-banner"><span class="mr-dot"></span><span>匿名树洞正在阿里云后台刷新中，可随时切屏或锁屏...</span></div>`:'';

      body.innerHTML=runBanner+`
        <div class="mr-card gold" style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;">
          <label style="display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;">
            <input type="checkbox" id="mrRevealChk" ${md.revealRealNames?'checked':''} style="accent-color:var(--gold);width:16px;height:16px;">
            <span>上帝透视真名</span>
          </label>
          <button class="btn" id="mrNewPost" style="width:auto;padding:7px 14px;font-size:12px;" ${forumBusy?'disabled':''}>${forumBusy?'后台中...':'刷新一条匿名帖'}</button>
        </div>
        ${posts.length?posts.map((p,pi)=>`
          <div class="mr-post">
            <div class="mr-post-ttl">${escHtml(p.title)}</div>
            <div class="mr-post-meta">
              <span><b>${escHtml(p.alias)}</b>${md.revealRealNames&&p.authorName?`<span class="mr-real-tag">${escHtml(p.authorName)}</span>`:''} · ${C.fmtMsgTime(p.ts)}</span>
              <div style="display:flex;gap:5px;">
                <button class="bmini mr-f-more" data-i="${pi}" ${forumBusy?'disabled':''} style="padding:2px 7px;font-size:10.5px;">蹲后续</button>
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
              <input class="inp mr-f-inp" data-i="${pi}" placeholder="以「神秘ID」亲自下场回复..." style="padding:7px 9px;font-size:12px;">
              <button class="bmini mr-f-send" data-i="${pi}" ${forumBusy?'disabled':''} style="flex-shrink:0;padding:6px 10px;">发送</button>
            </div>
          </div>`).join('')
          :'<div class="mr-empty">他们彼此都不知道对方的真实身份，却都在匿名树洞里提起同一个不存在于现实的人。<br><br>点右上角「刷新一条匿名帖」看看谁先忍不住发了帖。</div>'}`;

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
          ?`\n[该角色在本番外私下已经发生过的事]：\n${box.observations.map((o,i)=>`${i+1}. ${o.content.slice(0,260)}${(o.anomalies||[]).length?`（曾收到隔屏回应：${o.anomalies.map(a=>a.sent).join('；')}）`:''}`).join('\n')}`
          :'';
        return `【角色：${k.name}】\n${pure}${obsNote}`;
      }).join('\n\n---\n\n');

      const posts=getData().forum||[];
      const oldPosts=posts.length
        ?`【树洞里此前发过的帖子（请记住大家用过的匿名马甲与聊过的事）】：\n`+
          posts.map((p,idx)=>`${idx+1}. 楼主 ${p.alias}(${p.authorName})：《${p.title}》 - ${p.content.slice(0,160)}`).join('\n')
        :'';
      return {roster,oldPosts};
    }

    async function runNewForumPost(){
      if(hasPendingJob(j=>j.kind==='forum_new'||j.kind==='forum_follow'))return;
      const cards=App.getState().cards||[];
      if(!cards.length)return;
      const wbText=formatWorldbooksText();
      const {roster,oldPosts}=buildForumRosterAndMirrorCtx();

      const staticSys=`你是「身份互换」平行番外的匿名树洞论坛生成引擎。
【核心设定（生活化，勿写科幻灵异）】：
以下角色都生活在同一个现实世界里（不含主线记忆），他们彼此不知道对方在网上的匿名马甲，却都不约而同地喜欢上了同一个**虚构的纸片人 / 虚拟角色**（用户）。
请挑选 1 位角色匿名发帖，并让其他 1~4 位角色（或楼主本人）在评论区以匿名马甲互动。

【自由发挥与连续性铁律】：
1. 绝不套模板！发帖动机、内容和楼内互动完全按各自性格与番外经历自由发挥。
2. 每个角色使用符合风格的匿名网名（不写真名），在 JSON 的 authorName 字段填角色卡原名。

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

${wbText?wbText+'\n\n':''}【参与角色基础档案与番外经历】：
${roster}

【他们共同喜欢的虚拟角色】：
${getUserVirtualBrief()}`;

      try{
        await submitMirrorJob({kind:'forum_new',label:'匿名树洞新帖'},staticSys,oldPosts,'生成一条全新的匿名树洞帖子及初始评论区互动。',0.95);
      }catch(e){alertBox('提交失败',e.message);}
    }

    async function runForumFollowup(postIdx,userAnomalyText){
      if(hasPendingJob(j=>j.kind==='forum_new'||j.kind==='forum_follow'))return;
      const md=getData(),post=md.forum[postIdx];
      if(!post)return;
      if(userAnomalyText){
        post.replies.push({authorName:'',alias:'[神秘ID]',isUserAnomaly:true,text:userAnomalyText});
        App.saveState(true);
      }
      const wbText=formatWorldbooksText();
      const {roster}=buildForumRosterAndMirrorCtx();
      const histText=`【标题】：${post.title}\n【楼主 ${post.alias}(真名:${post.authorName})】：${post.content}\n【完整楼内评论】：\n`+
        (post.replies||[]).map(r=>`- ${r.alias}${r.authorName?`(真名:${r.authorName})`:''}: ${r.text}`).join('\n');

      const staticSys=`你是「身份互换」平行番外匿名树洞的评论区续写引擎。
根据本帖与已有评论，让名单中的 2~3 位角色继续用各自的匿名马甲回复（之前出现过的角色沿用原马甲）。
${userAnomalyText?'【特别注意】：刚才楼里出现了一个「[神秘ID]」的回复，口吻和内容像极了他们共同喜欢的那个“本不该真实存在的虚拟角色”本人！请按每个角色的性格写出他们看到这条回复后的真实反应（怀疑是恶作剧、心头一震、追问等，完全自由发挥）。':'请自然推进楼里的交流或暗自较劲，完全按角色性格自由发挥。'}

【严格只输出合法 JSON 数组】：
[{"authorName":"角色卡原名","alias":"匿名网名","text":"回复内容"}]

${wbText?wbText+'\n\n':''}【参与角色基础档案与番外经历】：
${roster}

【作为虚拟角色的你】：
${getUserVirtualBrief()}`;

      try{
        await submitMirrorJob({kind:'forum_follow',postId:post.id,label:'树洞后续'},staticSys,histText,'请生成后续评论 JSON 数组。',0.95);
      }catch(e){alertBox('提交失败',e.message);}
    }

    /* === 次元镜独立设置 === */
    function openMirrorSettings(){
      const w=document.getElementById('mirrorWin');if(!w)return;
      const S=App.getState(),md=getData(),sb=w.querySelector('#mrSetBody');
      const spList=S.storyProviders||[];
      const curProv=spList.find(p=>p.id===md.providerId)||C.getSessStoryProv(C.getCurSess())||spList[0];
      const allWbs=getAllWorldbooks();
      const activeWbs=getActiveWorldbooks();

      sb.innerHTML=`
        <div class="mr-card gold">
          <div class="mr-sec-hd"><span>使用的模型线路（支持阿里云后台代跑）</span></div>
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
          <div class="mr-sec-hd"><span>世界书读取（已启用 ${activeWbs.length} 本）</span></div>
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
                <span style="flex:1;">${escHtml(wb.name||'未命名世界书')}</span>
              </label>`).join('')
              :'<div style="font-size:12px;color:var(--sub);">后台暂未创建世界书</div>'}
          </div>
        </div>

        <div class="mr-card">
          <div class="mr-sec-hd"><span>在他们眼里，「虚拟的你」是什么样？</span></div>
          <div style="font-size:11px;color:var(--sub);margin-bottom:6px;line-height:1.5;">选填。比如你的性格、外貌印象，或者你是某个游戏/番剧/聊天软件里的虚拟角色；留空则只读取你的昵称与签名。</div>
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
      sb.querySelector('#mrClearAll').onclick=()=>confirmBox('清空次元镜','确定清空所有日常记录、手机记录、匿名树洞和进行中的后台任务吗？',()=>{
        md.byChar={};md.forum=[];md.pendingJobs=[];
        saveLsJobs([]);
        Object.keys(activePollTimers).forEach(k=>{clearTimeout(activePollTimers[k]);delete activePollTimers[k];});
        inFlightPolls.clear();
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

    // 切回前台 / 解锁 / 页面恢复时，强制立刻拉取阿里云后台任务
    document.addEventListener('visibilitychange',()=>{
      if(document.visibilityState==='visible')resumeAllPendingJobs(true);
    });
    window.addEventListener('pageshow',()=>resumeAllPendingJobs(true));
    window.addEventListener('focus',()=>resumeAllPendingJobs(true));
    setTimeout(()=>resumeAllPendingJobs(true),800);

    window.StoryMirror={open:openMirrorApp,close:closeMirrorApp};
  }

  if(window.StoryApp)initMirrorPlugin();
  else window.addEventListener('StoryAppReady',initMirrorPlugin,{once:true});
})();
