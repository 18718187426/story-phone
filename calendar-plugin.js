(function(){
  const CAL_DB='StoryPhoneCalDB',CAL_STORE='kv',CFG_KEY='cal_cfg_v1',API_KEY='cal_api_v1',AUTH_KEY='story_push_auth_v1';

  const calDB={
    open(){
      return new Promise((res,rej)=>{
        if(!window.indexedDB)return rej(new Error('no idb'));
        const r=indexedDB.open(CAL_DB,1);
        r.onupgradeneeded=e=>{if(!e.target.result.objectStoreNames.contains(CAL_STORE))e.target.result.createObjectStore(CAL_STORE);};
        r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);
      });
    },
    async get(k){
      try{
        const db=await this.open();
        return await new Promise((res,rej)=>{
          const r=db.transaction(CAL_STORE,'readonly').objectStore(CAL_STORE).get(k);
          r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);
        });
      }catch(_){return null;}
    },
    async put(k,v){
      try{
        const db=await this.open();
        await new Promise((res,rej)=>{
          const tx=db.transaction(CAL_STORE,'readwrite');
          tx.objectStore(CAL_STORE).put(v,k);
          tx.oncomplete=()=>res(true);tx.onerror=()=>rej(tx.error);
        });
      }catch(_){}
    }
  };

  const VISUAL_PRESETS={
    auto:'根据节日氛围与角色性格，自主设计最契合的 3D 粒子/星光交互场景与可点击核心元素。',
    tree:'【3D 粒子螺旋圣诞树】：初始为冷调蓝紫与金色散落星河，点击屏幕后粒子缓动汇聚为螺旋上升的翠绿/墨绿彩灯圣诞树并缓慢自转，背景飘落雪花；树顶有脉冲发光五角星，点击五角星弹出信纸。',
    firework:'【夜空 3D 粒子烟花】：深邃夜空与城市剪影，初始为漂浮星尘，点击屏幕后升空绽放多层次金色/玫瑰金/流光粒子烟花与飘落金箔；夜空中央悬停一枚脉冲发光祈愿灯笼，点击灯笼弹出信纸。',
    cake:'【星空粒子生日蛋糕】：星河微粒汇聚成 3D 立体旋转多层粒子蛋糕与摇曳暖金烛火，周围飘散星雨与光点；点击顶部发光烛火/皇冠弹出信纸。',
    rose:'【星河粒子玫瑰】：暗夜星尘汇聚成缓慢旋转的 3D 粒子玫瑰与飘落花瓣，柔和粉金与酒红微光；点击中心发光花蕊弹出信纸。',
    moon:'【雪夜明月星尘】：深蓝雪夜中轻盈飘雪与暖光微粒，点击屏幕汇聚成银白与暖金交织的发光满月与星环；点击发光明月弹出信纸。'
  };

  const DEFAULT_EVENTS=()=>[
    {id:'cal_ny',title:'元旦',type:'holiday',md:'01-01',time:'00:00',repeat:true,targetMode:'min_aff',charName:'',minAff:60,preset:'firework',customPrompt:'',autoInstall:true,enabled:true},
    {id:'cal_val',title:'情人节',type:'holiday',md:'02-14',time:'00:00',repeat:true,targetMode:'min_aff',charName:'',minAff:100,preset:'rose',customPrompt:'',autoInstall:true,enabled:true},
    {id:'cal_qixi',title:'七夕',type:'holiday',md:'08-22',time:'00:00',repeat:true,targetMode:'min_aff',charName:'',minAff:100,preset:'rose',customPrompt:'',autoInstall:true,enabled:true},
    {id:'cal_sol',title:'冬至',type:'holiday',md:'12-21',time:'00:00',repeat:true,targetMode:'min_aff',charName:'',minAff:60,preset:'moon',customPrompt:'',autoInstall:true,enabled:true},
    {id:'cal_eve',title:'平安夜',type:'holiday',md:'12-24',time:'20:00',repeat:true,targetMode:'min_aff',charName:'',minAff:80,preset:'moon',customPrompt:'',autoInstall:true,enabled:true},
    {id:'cal_xmas',title:'圣诞节',type:'holiday',md:'12-25',time:'00:00',repeat:true,targetMode:'min_aff',charName:'',minAff:80,preset:'tree',customPrompt:'',autoInstall:true,enabled:true}
  ];

  const DEFAULT_API=()=>({useStoryApi:true,vendor:'openai',base:'https://api.deepseek.com',path:'/v1/chat/completions',key:'',model:'deepseek-chat',models:['deepseek-chat','gpt-4o','claude-3-5-sonnet-20241022','gemini-2.5-pro']});

  function pad2(n){return String(n).padStart(2,'0');}
  function apiUrl(b,p){b=String(b||'').trim().replace(/\/+$/,'');p=String(p||'').trim();if(!p.startsWith('/'))p='/'+p;if(b.endsWith('/v1')&&p.startsWith('/v1/'))p=p.slice(3);return b+p;}
  function getPushAuth(){try{return JSON.parse(localStorage.getItem(AUTH_KEY)||'null');}catch(_){return null;}}

  function getNextTriggerTs(ev,nowMs){
    const now=new Date(nowMs||Date.now());
    const [hh,mm]=String(ev.time||'00:00').split(':').map(x=>parseInt(x,10)||0);
    if(ev.repeat){
      const [m,d]=String(ev.md||'01-01').split('-').map(x=>parseInt(x,10)||1);
      const tThis=new Date(now.getFullYear(),m-1,d,hh,mm,0,0).getTime();
      const dayEnd=new Date(now.getFullYear(),m-1,d,23,59,59,999).getTime();
      if(nowMs<=dayEnd)return{ts:tThis,year:now.getFullYear()};
      return{ts:new Date(now.getFullYear()+1,m-1,d,hh,mm,0,0).getTime(),year:now.getFullYear()+1};
    }
    const [y,m,d]=String(ev.date||`${now.getFullYear()}-01-01`).split('-').map(x=>parseInt(x,10)||1);
    return{ts:new Date(y,m-1,d,hh,mm,0,0).getTime(),year:y};
  }

  async function initCalendarPlugin(){
    const App=window.StoryApp;
    if(!App)return;
    const {escHtml,toast,alertBox,confirmBox,openFormModal}=App.ui;

    let calData=await calDB.get(CFG_KEY);
    if(!calData||typeof calData!=='object')calData={events:DEFAULT_EVENTS(),gifts:[]};
    if(!Array.isArray(calData.events))calData.events=DEFAULT_EVENTS();
    if(!Array.isArray(calData.gifts))calData.gifts=[];

    let calApi=await calDB.get(API_KEY);
    if(!calApi||typeof calApi!=='object')calApi=DEFAULT_API();
    else calApi={...DEFAULT_API(),...calApi};

    const saveCal=()=>calDB.put(CFG_KEY,calData);
    const saveApi=()=>calDB.put(API_KEY,calApi);
    let activeRenderCal=null,generating=false,serverJobsMap={},serverHasPush=false,pollTimer=null;

    function getActivePhoneSess(){
      const S=App.getState();
      return (S.sessions||[]).find(x=>x.id===S.phoneLinkedSessionId)||(S.sessions||[])[0];
    }
    function getBoundCards(){
      const S=App.getState(),sess=getActivePhoneSess();
      const ids=Array.isArray(sess?.boundCardIds)?sess.boundCardIds:[];
      return (S.cards||[]).filter(k=>ids.includes(k.id));
    }
    function getCharAff(sess,name){
      const st=sess?.charStats?.[name]?.stats;
      if(!st)return 0;
      const firstKey=Object.keys(st)[0];
      const v=st['好感度']?.val ?? (firstKey?st[firstKey]?.val:0);
      return Number(v)||0;
    }
    function resolveTargetChars(ev){
      const sess=getActivePhoneSess(),bound=getBoundCards();
      if(!bound.length)return [];
      if(ev.targetMode==='char'&&ev.charName){
        const c=bound.find(x=>x.name===ev.charName);
        return c?[c]:[];
      }
      const minA=Number(ev.minAff)||0;
      return bound.filter(k=>getCharAff(sess,k.name)>=minA).slice(0,3);
    }

    function getCalendarRequestSpec(sysPrompt,userPrompt){
      const S=App.getState(),sess=getActivePhoneSess();
      let vendor=calApi.vendor||'openai',base=calApi.base,path=calApi.path,key=calApi.key,model=calApi.model;
      if(calApi.useStoryApi){
        const sp=(S.storyProviders||[]).find(p=>p.id===sess?.storyProviderId&&p.key?.trim())
          ||(S.storyProviders||[]).find(p=>p.key?.trim())
          ||(S.storyProviders||[])[0];
        if(!sp||!sp.key?.trim())throw new Error('未配置剧情 API Key，请先填写或到日历 API 配独立 Key');
        vendor=sp.vendor||'openai';base=sp.base;path=sp.path;key=sp.key;model=sess?.storyModel||sp.model;
      }
      if(!key||!key.trim())throw new Error('请先在「后台全局设置 -> 日历惊喜专属 API」填写 API Key');
      const isClaude=vendor==='claude';
      const url=apiUrl(base,path||(isClaude?'/v1/messages':'/v1/chat/completions'));
      const headers=isClaude
        ?{'Content-Type':'application/json','x-api-key':key.trim(),'anthropic-version':'2023-06-01'}
        :{'Content-Type':'application/json','Authorization':`Bearer ${key.trim()}`};
      const isReasoning=/^(?:o[134]|gpt-5)/i.test(model)||/reasoner/i.test(model);
      const bodyObj=isClaude
        ?{model,max_tokens:8192,system:sysPrompt,messages:[{role:'user',content:userPrompt}],temperature:0.85,stream:false}
        :(isReasoning
          ?{model,messages:[{role:'system',content:sysPrompt},{role:'user',content:userPrompt}],stream:false}
          :{model,messages:[{role:'system',content:sysPrompt},{role:'user',content:userPrompt}],temperature:0.85,stream:false});
      return{url,headers,bodyObj,isClaude};
    }

    function buildSurprisePrompts(ev,card){
      const S=App.getState(),sess=getActivePhoneSess();
      const ownerName=(S.owner&&S.owner.name)||'你';
      const aff=getCharAff(sess,card.name);
      const statSummary=sess?.charStats?.[card.name]?.stats
        ?Object.entries(sess.charStats[card.name].stats).map(([k,o])=>`${k}:${o.val===null?'未解锁':o.val}${o.label?`(${o.label})`:''}`).join('，')
        :`当前好感度:${aff}`;
      const mems=(card.memories||[]).filter(m=>m.enabled!==false&&m.text).slice(-8).map((m,i)=>`${i+1}. ${m.text}`).join('\n');
      const recentStory=((sess&&sess.messages)||[]).slice(-6).map(m=>`${m.role==='user'?ownerName:'剧情'}: ${String(m.content||'').slice(0,200)}`).join('\n');
      const ct=(S.contacts||[]).find(x=>x.cardId===card.id||x.name===card.name);
      const recentWx=ct?((S.chats&&S.chats[ct.id])||[]).filter(m=>!m.isCallEnd&&m.text).slice(-6).map(m=>`${m.from==='me'?ownerName:card.name}: ${m.text}`).join('\n'):'';

      const visualGuide=(ev.customPrompt&&ev.customPrompt.trim())
        ?`【用户指定的专属视觉与互动美化指令（最高优先级严格执行）】：\n${ev.customPrompt.trim()}`
        :`【视觉与互动场景要求】：\n${VISUAL_PRESETS[ev.preset]||VISUAL_PRESETS.auto}\n【通用动画与交互流程】：\n1. 加载后立即呈现唯美粒子散沙/星尘状态，屏幕中央/底部有轻柔呼吸提示“轻触屏幕，点亮惊喜”；\n2. 用户点击后，粒子用缓动动画在 2.5~4 秒内汇聚成主题 3D 造型并缓慢自转，支持手指触摸拖动旋转；\n3. 造型最核心位置有一个明显脉冲发光的可点击元素（热区≥44px），点击后从底部滑出半透明精致信纸弹窗（可滚动、带“再读一遍”与“收好”按钮）。`;

      const typeMap={user_bday:'用户的生日',char_bday:`${card.name}的生日`,holiday:'节日',custom:'特别纪念日'};
      const sysPrompt=`你是顶级前端创意工程师兼角色扮演作家。请直接输出一个**完整、可独立运行的单文件 HTML 页面**（内联 CSS 与 JS，禁止输出任何解释文字，直接从 <!DOCTYPE html> 开始到 </html> 结束）。
【铁律】：
1. 优先使用纯 Canvas 2D 手动实现透视投影伪 3D 粒子效果，绝对不依赖可能加载失败的外链图片或 CDN，保证手机打开 100% 流畅不白屏；
2. 必须完美适配苹果手机竖屏：viewport-fit=cover、禁止横向滚动、全屏 canvas 响应 resize、devicePixelRatio 上限 2、触屏事件使用 pointer/touch、弹窗最大高度 80vh 且底部留 env(safe-area-inset-bottom)；
3. 弹窗中的祝福长信必须**严格以「${card.name}」的第一人称视角**写给「${ownerName}」，严禁 OOC，严禁空喊口号，自然融入下方提供的共同记忆与日常细节，字数饱满动人（800~1500字），开头“To: ${ownerName}”，结尾署名「${card.name}」。`;

      const userPrompt=`【触发日程】：${ev.title}（类型：${typeMap[ev.type]||'特别日子'}）
【收信人】：${ownerName}
【写信角色】：${card.name}
【当前关系与数值】：${statSummary}
${card.description?`【角色设定】：\n${card.description.slice(0,500)}\n`:''}${card.personality?`【角色性格与说话风格】：\n${card.personality.slice(0,500)}\n`:''}${mems?`【你们的专属共同记忆】：\n${mems}\n`:''}${recentStory?`【近期剧情片段】：\n${recentStory}\n`:''}${recentWx?`【近期微信聊天】：\n${recentWx}\n`:''}
${visualGuide}

请立刻输出完整单文件 HTML 源码：`;
      return{sysPrompt,userPrompt};
    }

    function syncCustomIconDom(appObj,remove){
      const g1=document.getElementById('g1');
      if(!g1)return;
      const old=Array.from(g1.querySelectorAll('.app')).find(x=>x.dataset.id===appObj.id);
      if(remove){if(old)old.remove();return;}
      if(old){
        const icEl=old.querySelector('.aicon span'),tEl=old.querySelector('.atitle');
        if(icEl)icEl.textContent=appObj.icon||appObj.name.slice(0,1);
        if(tEl)tEl.textContent=appObj.name;
        return;
      }
      const el=document.createElement('div');
      el.className='app';
      el.dataset.id=appObj.id;
      el.dataset.custom='1';
      el.innerHTML=`<div class="aicon custom-app"><span style="font-size:16px;font-weight:700;">${escHtml(appObj.icon||appObj.name.slice(0,1))}</span></div><span class="atitle">${escHtml(appObj.name)}</span>`;
      g1.appendChild(el);
    }

    function installGiftToPhone(gift){
      const S=App.getState();
      const appId='gift_'+gift.id.replace(/[^a-zA-Z0-9_]/g,'').slice(-18);
      const shortName=`${gift.evTitle}`.slice(0,6);
      const iconChar=gift.charName.slice(0,1)||'礼';
      let appObj=S.customApps.find(a=>a.id===appId);
      if(appObj){appObj.name=shortName;appObj.icon=iconChar;appObj.html=gift.html;appObj.updatedAt=Date.now();}
      else{appObj={id:appId,name:shortName,icon:iconChar,html:gift.html,updatedAt:Date.now()};S.customApps.push(appObj);}
      gift.installedAppId=appId;
      App.saveState(true);
      saveCal();
      syncCustomIconDom(appObj,false);
      injectCalDesktopIcon();
    }

    function removeGiftFromPhone(gift){
      if(!gift.installedAppId)return;
      const S=App.getState();
      const rmId=gift.installedAppId;
      S.customApps=S.customApps.filter(a=>a.id!==rmId);
      gift.installedAppId='';
      App.saveState(true);
      saveCal();
      syncCustomIconDom({id:rmId},true);
      injectCalDesktopIcon();
    }

    async function fetchServerCalStatus(){
      const auth=getPushAuth();
      if(!auth||!auth.uid||!auth.token)return;
      try{
        const r=await fetch('/api/push/cal_status',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({uid:auth.uid,token:auth.token})});
        if(!r.ok)return;
        const d=await r.json();
        if(!d.ok)return;
        serverHasPush=!!d.hasPushSub;
        const m={};
        (d.jobs||[]).forEach(j=>{m[j.evId]=j;});
        serverJobsMap=m;
      }catch(_){}
    }

    async function syncEventToServer(ev,forceReset){
      if(!ev||!ev.enabled)return{ok:false,reason:'日程未启用'};
      if(!window.StoryPush||typeof window.StoryPush.scheduleCalJob!=='function')return{ok:false,reason:'推送插件未就绪'};
      const targets=resolveTargetChars(ev);
      if(!targets.length){
        return{ok:false,reason:ev.targetMode==='char'?`指定角色「${ev.charName}」未在绑定窗口勾选`:`当前窗口无人达到好感 ≥ ${ev.minAff}`};
      }
      const now=Date.now();
      const {ts,year}=getNextTriggerTs(ev,now);
      if(ts<=now-600000)return{ok:false,reason:'设定时间已过 10 分钟以上'};
      try{
        const card=targets[0];
        const {sysPrompt,userPrompt}=buildSurprisePrompts(ev,card);
        const spec=getCalendarRequestSpec(sysPrompt,userPrompt);
        const res=await window.StoryPush.scheduleCalJob({
          id:`cj_${ev.id}_${year}`,
          evId:ev.id,
          evTitle:ev.title,
          year,
          charName:card.name,
          unlockAt:ts,
          genAt:Math.max(now,ts-2*3600*1000),
          autoInstall:ev.autoInstall!==false,
          forceReset:!!forceReset,
          spec
        });
        if(!res||!res.ok)return{ok:false,reason:res?.error||'服务器拒绝托管'};
        ev.cloudJobVer=2;
        ev.cloudJobTs=ts;
        ev.syncErr='';
        await saveCal();
        await fetchServerCalStatus();
        return{ok:true,charName:card.name};
      }catch(e){
        ev.syncErr=e.message||'托管失败';
        await saveCal();
        return{ok:false,reason:e.message||'托管失败'};
      }
    }

    async function pullReadyGiftsFromServer(){
      if(!window.StoryPush||typeof window.StoryPush.pullCalGifts!=='function')return;
      const ready=await window.StoryPush.pullCalGifts();
      if(!ready.length)return;
      let added=0;
      ready.forEach(g=>{
        if(!g||!g.html)return;
        const gift={
          id:g.id||('gf_'+Date.now()),
          evId:g.evId||'',
          evTitle:g.evTitle||'特别惊喜',
          year:g.year||new Date().getFullYear(),
          charName:g.charName||'角色',
          unlockAt:Number(g.unlockAt||Date.now()),
          unlocked:true,
          html:g.html,
          installedAppId:'',
          createdAt:g.ts||Date.now()
        };
        calData.gifts=calData.gifts.filter(x=>!(x.evId===gift.evId&&x.year===gift.year&&x.charName===gift.charName));
        calData.gifts.unshift(gift);
        if(g.autoInstall!==false)installGiftToPhone(gift);
        added++;
      });
      if(added>0){
        await saveCal();
        toast(`已收到 ${added} 份服务器准备好的日历 3D 惊喜！`);
        if(activeRenderCal)activeRenderCal(true);
      }
    }

    async function generateGiftForEvent(ev,card,year,unlockAtTs){
      if(generating){toast('正在生成惊喜中，请稍候...');return null;}
      generating=true;
      toast(`已交给服务器让【${card.name}】筹备「${ev.title}」惊喜（可切后台或锁屏）...`);
      try{
        const {sysPrompt,userPrompt}=buildSurprisePrompts(ev,card);
        const spec=getCalendarRequestSpec(sysPrompt,userPrompt);
        const g=await window.StoryPush.runCalJobNow({
          evId:ev.id,
          evTitle:ev.title,
          year,
          charName:card.name,
          unlockAt:unlockAtTs||Date.now(),
          autoInstall:ev.autoInstall!==false,
          spec
        });
        if(!g||!g.html)throw new Error('未获取到生成的惊喜');
        const gift={
          id:g.id||('gf_'+Date.now()),
          evId:ev.id,
          evTitle:ev.title,
          year,
          charName:card.name,
          unlockAt:Number(unlockAtTs||Date.now()),
          unlocked:true,
          html:g.html,
          installedAppId:'',
          createdAt:Date.now()
        };
        calData.gifts=calData.gifts.filter(x=>!(x.evId===ev.id&&x.year===year&&x.charName===card.name));
        calData.gifts.unshift(gift);
        if(ev.autoInstall!==false)installGiftToPhone(gift);
        await saveCal();
        toast(`【${card.name}】的「${ev.title}」惊喜已放到小手机桌面！`);
        if(activeRenderCal)activeRenderCal(true);
        return gift;
      }catch(e){
        alertBox('惊喜生成失败',e.message);
        return null;
      }finally{
        generating=false;
      }
    }

    async function checkScheduleAuto(){
      await pullReadyGiftsFromServer();
      const now=Date.now();
      for(const ev of calData.events){
        if(!ev.enabled)continue;
        const {ts}=getNextTriggerTs(ev,now);
        const needSync=(ev.cloudJobVer!==2||Number(ev.cloudJobTs)!==ts);
        if(ts>now-600000&&ts-now<=30*86400*1000&&needSync){
          await syncEventToServer(ev,false);
        }
      }
      await fetchServerCalStatus();
      if(activeRenderCal)activeRenderCal();
    }

    function openGiftViewer(gift){
      const win=document.getElementById('win'),wTitle=document.getElementById('wTitle'),wBody=document.getElementById('wBody'),wRight=document.getElementById('wRight');
      if(!win||!wBody)return;
      activeRenderCal=null;
      wTitle.textContent=`${gift.evTitle} · ${gift.charName}`;
      wRight.innerHTML=`<button class="bmini" id="gvBackCal" style="padding:4px 8px;">日历</button>`;
      wRight.querySelector('#gvBackCal').onclick=openCalendarApp;
      wBody.classList.add('noscroll');
      wBody.innerHTML=`<iframe style="width:100%;height:100%;border:none;background:#07080d;" sandbox="allow-scripts allow-forms allow-modals allow-same-origin"></iframe>`;
      wBody.querySelector('iframe').srcdoc=gift.html||'';
      win.classList.add('open');
    }

    function openCalApiDrawer(){
      if(App.setDrawerHead)App.setDrawerHead('日历惊喜专属 API',App.openBackendHub);
      const b=document.getElementById('storyDrawerBody');
      b.innerHTML=`
        <div class="card" style="border-color:var(--b-gold);">
          <label style="display:flex;justify-content:space-between;align-items:center;gap:8px;cursor:pointer;">
            <div>
              <b style="color:var(--gold);">直接复用当前窗口剧情 API</b>
              <div style="font-size:11px;color:var(--sub);margin-top:2px;">关闭后可为日历单独指定写动画代码最强的模型</div>
            </div>
            <input type="checkbox" id="caUseSt" ${calApi.useStoryApi?'checked':''} style="width:20px;height:20px;accent-color:var(--gold);">
          </label>
        </div>
        <div id="caIndBox" style="${calApi.useStoryApi?'opacity:.45;pointer-events:none;':''}">
          <div class="card">
            <div class="ctitle">协议类型与路径</div>
            <div style="display:grid;grid-template-columns:1fr 1.3fr;gap:6px;">
              <select class="sel" id="caVd"><option value="openai" ${calApi.vendor!=='claude'?'selected':''}>OpenAI 兼容</option><option value="claude" ${calApi.vendor==='claude'?'selected':''}>Claude 原生</option></select>
              <input class="inp" id="caPt" value="${escHtml(calApi.path)}">
            </div>
          </div>
          <div class="card"><div class="ctitle">Base URL</div><input class="inp" id="caBs" value="${escHtml(calApi.base)}"></div>
          <div class="card"><div class="ctitle">API Key</div><input class="inp" type="password" id="caKy" value="${escHtml(calApi.key)}"></div>
          <div class="card">
            <div class="ctitle"><span>模型名称</span><button class="bmini" id="caFt">拉取模型</button></div>
            <select class="sel" id="caMdSel" style="margin-bottom:6px;">${(calApi.models||[calApi.model]).map(m=>`<option value="${escHtml(m)}" ${m===calApi.model?'selected':''}>${escHtml(m)}</option>`).join('')}</select>
            <input class="inp" id="caMdMan" placeholder="或手动输入模型名..." style="padding:7px;font-size:12px;">
          </div>
        </div>
        <button class="btn" id="caSave">保存日历 API 配置</button>`;
      b.querySelector('#caUseSt').onchange=e=>{
        calApi.useStoryApi=e.target.checked;
        const box=b.querySelector('#caIndBox');
        box.style.opacity=calApi.useStoryApi?'.45':'1';
        box.style.pointerEvents=calApi.useStoryApi?'none':'auto';
      };
      b.querySelector('#caVd').onchange=e=>{b.querySelector('#caPt').value=e.target.value==='claude'?'/v1/messages':'/v1/chat/completions';};
      b.querySelector('#caFt').onclick=async()=>{
        const bs=b.querySelector('#caBs').value.trim().replace(/\/+$/,''),ky=b.querySelector('#caKy').value.trim(),vd=b.querySelector('#caVd').value;
        if(!bs||!ky){toast('请先填 Base URL 和 Key');return;}
        toast('正在拉取模型...');
        try{
          const u=bs.endsWith('/v1')?(bs+'/models'):(bs+'/v1/models');
          const hdr=vd==='claude'?{'x-api-key':ky,'anthropic-version':'2023-06-01'}:{'Authorization':`Bearer ${ky}`};
          const r=await fetch('/api/proxy',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url:u,method:'GET',headers:hdr})});
          if(!r.ok)throw new Error('HTTP '+r.status);
          const d=await r.json(),ls=(d.data||d.models||[]).map(x=>typeof x==='string'?x:(x.id||x.name)).filter(Boolean);
          if(!ls.length)throw new Error('模型列表为空');
          calApi.models=ls;calApi.model=ls[0];await saveApi();openCalApiDrawer();toast(`拉取成功（${ls.length}个）`);
        }catch(e){alertBox('拉取失败',e.message);}
      };
      b.querySelector('#caSave').onclick=async()=>{
        calApi.useStoryApi=b.querySelector('#caUseSt').checked;
        calApi.vendor=b.querySelector('#caVd').value;
        calApi.path=b.querySelector('#caPt').value.trim()||(calApi.vendor==='claude'?'/v1/messages':'/v1/chat/completions');
        calApi.base=b.querySelector('#caBs').value.trim().replace(/\/+$/,'');
        calApi.key=b.querySelector('#caKy').value.trim();
        const man=b.querySelector('#caMdMan').value.trim();
        calApi.model=man||b.querySelector('#caMdSel').value||'deepseek-chat';
        if(man&&!calApi.models.includes(man))calApi.models.unshift(man);
        await saveApi();
        calData.events.forEach(ev=>{ev.cloudJobVer=0;});
        await saveCal();
        checkScheduleAuto();
        toast('日历专属 API 已保存并重新托管日程');
      };
    }

    if(App.onBackendHub){
      App.onBackendHub(addItem=>{
        addItem('star','日历惊喜专属 API',calApi.useStoryApi?'复用剧情API':(calApi.model||'独立线路'),openCalApiDrawer);
      });
    }

    function openCalendarApp(){
      const dev=document.getElementById('device'),win=document.getElementById('win'),wTitle=document.getElementById('wTitle'),wBody=document.getElementById('wBody'),wRight=document.getElementById('wRight');
      if(!dev||!win||!wBody)return;
      dev.classList.add('app-open');dev.classList.remove('glass-full');
      win.classList.remove('hide-outer-head','is-glass');
      wTitle.textContent='纪念日日历';
      wBody.classList.remove('noscroll');wBody.scrollTop=0;wBody.innerHTML='';
      win.classList.add('open');

      const now=new Date();
      let viewY=now.getFullYear(),viewM=now.getMonth(),tab='cal';

      function openEventForm(ev){
        const sess=getActivePhoneSess(),bound=getBoundCards(),isEdit=!!ev;
        const defDate=ev?(ev.repeat?`${now.getFullYear()}-${ev.md}`:ev.date):`${viewY}-${pad2(viewM+1)}-${pad2(now.getDate())}`;
        const cardOpts=[{v:'',t:'（不指定，仅从本窗口好感达标角色触发）'},...bound.map(k=>({v:k.name,t:`${k.name}（好感 ${getCharAff(sess,k.name)}）`}))];
        openFormModal(isEdit?'编辑重要日程':'添加重要日程',[
          {key:'title',label:'日程 / 节日名称',value:ev?.title||'',placeholder:'如：我的生日 / 圣诞节 / 相识纪念日'},
          {key:'type',label:'日程类型',type:'select',value:ev?.type||'custom',options:[{v:'user_bday',t:'用户生日'},{v:'char_bday',t:'角色生日'},{v:'holiday',t:'节假日'},{v:'custom',t:'自定义纪念日'}]},
          {key:'date',label:'现实日期（YYYY-MM-DD）',type:'date',value:defDate},
          {key:'time',label:'触发时间（HH:MM）',type:'time',value:ev?.time||'00:00'},
          {key:'repeat',label:'是否每年重复',type:'select',value:ev?.repeat===false?'0':'1',options:[{v:'1',t:'每年重复'},{v:'0',t:'仅今年一次'}]},
          {key:'charName',label:`指定角色（仅限绑定窗口「${sess?.title||'当前'}」已勾选角色）`,type:'select',value:ev?.targetMode==='char'?(ev.charName||''):'',options:cardOpts},
          {key:'minAff',label:'好感度门槛（不指定角色时，严格达到才触发）',type:'number',value:String(ev?.minAff??80)},
          {key:'preset',label:'内置 3D 粒子动画主题',type:'select',value:ev?.preset||'auto',options:[{v:'auto',t:'自动按节日设计'},{v:'tree',t:'3D 粒子螺旋圣诞树'},{v:'firework',t:'夜空 3D 粒子烟花'},{v:'cake',t:'星空粒子生日蛋糕'},{v:'rose',t:'星河粒子玫瑰'},{v:'moon',t:'雪夜明月星尘'}]},
          {key:'customPrompt',label:'专属美化指令（选填，可粘贴外部指令）',type:'textarea',value:ev?.customPrompt||'',placeholder:'留空则自动使用上方内置视觉模板与角色视角长信'}
        ],async d=>{
          if(!d.title||!d.title.trim()){toast('请填写名称');return;}
          const dt=String(d.date||defDate),rep=d.repeat==='1';
          const obj={
            id:ev?ev.id:('cal_'+Date.now()),
            title:d.title.trim(),
            type:d.type||'custom',
            date:dt,
            md:dt.slice(5),
            time:d.time||'00:00',
            repeat:rep,
            targetMode:d.charName?'char':'min_aff',
            charName:d.charName||'',
            minAff:Number(d.minAff)||0,
            preset:d.preset||'auto',
            customPrompt:String(d.customPrompt||'').trim(),
            autoInstall:true,
            enabled:true,
            cloudJobVer:0,
            cloudJobTs:0,
            syncErr:''
          };
          if(isEdit){
            const i=calData.events.findIndex(x=>x.id===ev.id);
            if(i>=0)calData.events[i]=obj;
          }else calData.events.unshift(obj);
          await saveCal();
          const res=await syncEventToServer(obj,true);
          renderCal();
          if(res.ok)toast(`已托管给服务器（由 ${res.charName} 筹备），锁屏到点自动推送`);
          else alertBox('已保存，但暂未托管给服务器',`原因：${escHtml(res.reason||'未知')}<br><br>满足条件后点日程上的「托管给服务器」即可。`);
        },'保存日程');
      }

      function renderCal(switchToGift){
        if(!win.classList.contains('open')||wTitle.textContent!=='纪念日日历')return;
        if(switchToGift)tab='gift';
        wRight.innerHTML=`<button class="bmini" id="calAddTop" style="padding:4px 9px;">+ 日程</button>`;
        wRight.querySelector('#calAddTop').onclick=()=>openEventForm(null);

        const firstDay=new Date(viewY,viewM,1).getDay();
        const daysInM=new Date(viewY,viewM+1,0).getDate();
        const evDays=new Set();
        calData.events.forEach(ev=>{
          if(!ev.enabled)return;
          if(ev.repeat){const [m,d]=String(ev.md||'').split('-').map(Number);if(m===viewM+1)evDays.add(d);}
          else{const [y,m,d]=String(ev.date||'').split('-').map(Number);if(y===viewY&&m===viewM+1)evDays.add(d);}
        });

        let gridCells='';
        for(let i=0;i<firstDay;i++)gridCells+='<div></div>';
        for(let d=1;d<=daysInM;d++){
          const isToday=(viewY===now.getFullYear()&&viewM===now.getMonth()&&d===now.getDate());
          const hasEv=evDays.has(d);
          gridCells+=`<div style="height:36px;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:10px;font-size:12.5px;${isToday?'background:var(--gold);color:#111;font-weight:700;':''}"><span>${d}</span>${hasEv?`<span style="width:5px;height:5px;border-radius:50%;background:${isToday?'#111':'var(--gold)'};margin-top:1px;"></span>`:''}</div>`;
        }

        const sess=getActivePhoneSess();
        const tabBar=`<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;"><button class="${tab==='cal'?'btn':'bmini'}" id="ctCal" style="padding:8px;">日程表 (${calData.events.length})</button><button class="${tab==='gift'?'btn':'bmini'}" id="ctGift" style="padding:8px;">惊喜礼盒 (${calData.gifts.length})</button></div>`;

        if(tab==='cal'){
          wBody.innerHTML=`<div style="padding:14px;">
            ${tabBar}
            <div style="font-size:11px;color:var(--sub);margin:0 2px 9px;display:flex;justify-content:space-between;align-items:center;">
              <span>绑定窗口：<b>${escHtml(sess?.title||'未绑定')}</b> · 锁屏推送：${serverHasPush?'<b style="color:var(--ok);">在线</b>':'<b style="color:var(--danger);">未同步</b>'}</span>
              <button class="bmini" id="calRefStat" style="padding:2px 7px;font-size:10px;">刷新状态</button>
            </div>
            <div class="card" style="border-color:var(--b-gold);">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                <button class="bmini" id="cmPrev">‹</button>
                <b style="color:var(--gold);font-size:14.5px;">${viewY}年 ${viewM+1}月</b>
                <button class="bmini" id="cmNext">›</button>
              </div>
              <div style="display:grid;grid-template-columns:repeat(7,1fr);text-align:center;font-size:11px;color:var(--sub);margin-bottom:6px;">
                <span>日</span><span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span>
              </div>
              <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:3px;">${gridCells}</div>
            </div>
            ${calData.events.map(ev=>{
              const {ts}=getNextTriggerTs(ev,Date.now());
              const daysLeft=Math.ceil((ts-Date.now())/86400000);
              const leftStr=daysLeft<=0?'就是今天':`${daysLeft} 天后`;
              const matchedCnt=resolveTargetChars(ev).length;
              const sj=serverJobsMap[ev.id];
              let srvBadge='<span class="sess-badge cur">未托管</span>',srvHint='';
              if(sj){
                if(sj.notified&&sj.hasHtml){srvBadge='<span class="sess-badge ph">已推送</span>';}
                else if(sj.hasHtml){srvBadge='<span class="sess-badge ph">已备好·待到点</span>';}
                else if(sj.running){srvBadge='<span class="sess-badge run">服务器生成中</span>';}
                else if(sj.error){srvBadge='<span class="sess-badge" style="background:rgba(255,77,79,.2);color:#ff4d4f;">生成报错</span>';srvHint=`<div style="font-size:11px;color:#ff4d4f;margin-bottom:6px;">服务器报错：${escHtml(sj.error)}</div>`;}
                else{srvBadge='<span class="sess-badge ph">已托管排队</span>';}
              }else if(ev.syncErr){
                srvHint=`<div style="font-size:11px;color:#ff4d4f;margin-bottom:6px;">未托管原因：${escHtml(ev.syncErr)}</div>`;
              }
              return `<div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:5px;">
                  <div><b>${escHtml(ev.title)}</b> <span style="font-size:10.5px;color:var(--gold);margin-left:4px;">${ev.repeat?`每年 ${ev.md}`:ev.date} ${ev.time}</span></div>
                  <div style="display:flex;gap:4px;align-items:center;">${srvBadge}<span class="sess-badge ${daysLeft<=3?'ph':'cur'}">${leftStr}</span></div>
                </div>
                <div style="font-size:11.5px;color:var(--sub);margin-bottom:6px;">
                  对象：${ev.targetMode==='char'&&ev.charName?escHtml(ev.charName):`好感 ≥ ${ev.minAff}（当前达标 ${matchedCnt} 人）`} · 动画：${escHtml(ev.preset||'auto')}
                </div>
                ${srvHint}
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button class="btn ce-gen" data-id="${ev.id}" style="width:auto;padding:5px 10px;font-size:11px;">立即后台生成</button>
                  <button class="bmini ce-sync" data-id="${ev.id}">重新托管</button>
                  <button class="bmini ce-ed" data-id="${ev.id}">编辑</button>
                  <button class="bmini danger ce-dl" data-id="${ev.id}">删除</button>
                </div>
              </div>`;
            }).join('')}
          </div>`;

          wBody.querySelector('#calRefStat').onclick=async()=>{await pullReadyGiftsFromServer();await fetchServerCalStatus();renderCal();toast('已同步服务器最新状态');};
          wBody.querySelector('#cmPrev').onclick=()=>{viewM--;if(viewM<0){viewM=11;viewY--;}renderCal();};
          wBody.querySelector('#cmNext').onclick=()=>{viewM++;if(viewM>11){viewM=0;viewY++;}renderCal();};
          wBody.querySelectorAll('.ce-ed').forEach(b=>b.onclick=()=>{const ev=calData.events.find(x=>x.id===b.dataset.id);if(ev)openEventForm(ev);});
          wBody.querySelectorAll('.ce-sync').forEach(b=>b.onclick=async()=>{
            const ev=calData.events.find(x=>x.id===b.dataset.id);if(!ev)return;
            toast('正在上传到服务器托管...');
            const res=await syncEventToServer(ev,true);
            renderCal();
            if(res.ok)toast(`已托管给服务器（${res.charName}），到点自动生成并推送`);
            else alertBox('托管失败',escHtml(res.reason||'请检查好感度门槛与 API Key'));
          });
          wBody.querySelectorAll('.ce-dl').forEach(b=>b.onclick=()=>confirmBox('删除日程','确定删除这条日程？',async()=>{
            if(window.StoryPush)window.StoryPush.delEvent(b.dataset.id).catch(()=>{});
            calData.events=calData.events.filter(x=>x.id!==b.dataset.id);
            await saveCal();await fetchServerCalStatus();renderCal();
          }));
          wBody.querySelectorAll('.ce-gen').forEach(b=>b.onclick=async()=>{
            const ev=calData.events.find(x=>x.id===b.dataset.id);if(!ev)return;
            const targets=resolveTargetChars(ev);
            if(!targets.length){
              alertBox('暂无符合条件的角色',ev.targetMode==='char'
                ?`角色「${escHtml(ev.charName)}」未在当前绑定窗口勾选。`
                :`当前绑定窗口已勾选的角色中，暂时没有人达到好感度 ≥ ${ev.minAff}。`);
              return;
            }
            const pick=targets[Math.floor(Math.random()*targets.length)];
            const oldTxt=b.textContent;
            b.textContent='后台生成中...';b.disabled=true;
            const g=await generateGiftForEvent(ev,pick,now.getFullYear(),Date.now());
            b.textContent=oldTxt;b.disabled=false;
            if(g)renderCal(true);
          });
        }else{
          wBody.innerHTML=`<div style="padding:14px;">
            ${tabBar}
            ${calData.gifts.length?calData.gifts.map(g=>`
              <div class="card" style="border-color:var(--b-gold);">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
                  <b>${escHtml(g.evTitle)} · ${escHtml(g.charName)}</b>
                  <span class="sess-badge ph">已拆封</span>
                </div>
                <div style="font-size:11px;color:var(--sub);margin-bottom:9px;">${g.year}年 · ${g.installedAppId?'已摆在小手机桌面':'仅保存在礼盒内'}</div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button class="btn cg-op" data-id="${g.id}" style="width:auto;padding:5px 12px;font-size:11.5px;">打开惊喜动画</button>
                  ${g.installedAppId
                    ?`<button class="bmini cg-rmd" data-id="${g.id}">移出桌面</button>`
                    :`<button class="bmini cg-add" data-id="${g.id}">放到桌面</button>`}
                  <button class="bmini danger cg-dl" data-id="${g.id}">删除</button>
                </div>
              </div>`).join(''):'<div class="card" style="text-align:center;color:var(--sub);padding:32px 14px;line-height:1.8;">暂无惊喜礼盒<br>可在日程表里点「立即后台生成」体验效果</div>'}
          </div>`;

          wBody.querySelectorAll('.cg-op').forEach(b=>b.onclick=()=>{const g=calData.gifts.find(x=>x.id===b.dataset.id);if(g)openGiftViewer(g);});
          wBody.querySelectorAll('.cg-add').forEach(b=>b.onclick=()=>{const g=calData.gifts.find(x=>x.id===b.dataset.id);if(g){installGiftToPhone(g);renderCal();toast('已放到小手机桌面');}});
          wBody.querySelectorAll('.cg-rmd').forEach(b=>b.onclick=()=>{const g=calData.gifts.find(x=>x.id===b.dataset.id);if(g){removeGiftFromPhone(g);renderCal();toast('已从桌面移走（礼盒内仍保留）');}});
          wBody.querySelectorAll('.cg-dl').forEach(b=>b.onclick=()=>confirmBox('删除惊喜','确定永久删除这份惊喜？',async()=>{const g=calData.gifts.find(x=>x.id===b.dataset.id);if(g)removeGiftFromPhone(g);calData.gifts=calData.gifts.filter(x=>x.id!==b.dataset.id);await saveCal();renderCal();}));
        }

        wBody.querySelector('#ctCal').onclick=()=>{tab='cal';renderCal();};
        wBody.querySelector('#ctGift').onclick=()=>{tab='gift';renderCal();};
      }

      activeRenderCal=renderCal;
      renderCal();
      checkScheduleAuto();
      clearInterval(pollTimer);
      pollTimer=setInterval(()=>{
        if(!win.classList.contains('open')||wTitle.textContent!=='纪念日日历'){clearInterval(pollTimer);return;}
        pullReadyGiftsFromServer();
        fetchServerCalStatus().then(()=>renderCal());
      },15000);
    }

    function injectCalDesktopIcon(){
      const g1=document.getElementById('g1');
      if(!g1||g1.querySelector('[data-cal-app="1"]'))return;
      const el=document.createElement('div');
      el.className='app';
      el.dataset.calApp='1';
      el.innerHTML=`<div class="aicon"><span class="ic"><svg width="24" height="24" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg></span></div><span class="atitle">日历</span>`;
      el.onclick=e=>{e.stopPropagation();openCalendarApp();};
      g1.appendChild(el);
    }

    const g1El=document.getElementById('g1');
    if(g1El){
      new MutationObserver(()=>injectCalDesktopIcon()).observe(g1El,{childList:true});
      injectCalDesktopIcon();
    }

    setTimeout(()=>checkScheduleAuto(),2500);
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkScheduleAuto();});
    window.addEventListener('focus',()=>pullReadyGiftsFromServer());
  }

  if(window.StoryApp)initCalendarPlugin();
  else window.addEventListener('StoryAppReady',initCalendarPlugin,{once:true});
})();
