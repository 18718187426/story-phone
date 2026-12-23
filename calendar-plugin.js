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

  function getDeviceAuth(){
    try{const d=JSON.parse(localStorage.getItem(AUTH_KEY)||'null');if(d&&d.uid&&d.token)return d;}catch(_){}
    const rnd=n=>{const a=new Uint8Array(n);crypto.getRandomValues(a);return Array.from(a,b=>b.toString(16).padStart(2,'0')).join('');};
    const d={uid:'u_'+rnd(8),token:rnd(16)};
    try{localStorage.setItem(AUTH_KEY,JSON.stringify(d));}catch(_){}
    return d;
  }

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

  function extractHtmlFromLLM(raw){
    const s=String(raw||'').trim();
    const m=s.match(/```(?:html|htm)?\s*\n([\s\S]*?)```/i);
    if(m&&/<html|<!doctype|<canvas|<body/i.test(m[1]))return m[1].trim();
    const idx=s.search(/<!doctype\s+html|<html[\s>]/i);
    if(idx>=0){
      const end=s.toLowerCase().lastIndexOf('</html>');
      return (end>idx?s.slice(idx,end+7):s.slice(idx)).trim();
    }
    return '';
  }

  async function initCalendarPlugin(){
    const App=window.StoryApp;
    if(!App)return;
    const {escHtml,toast,alertBox,confirmBox,openFormModal}=App.ui;

    let calData=await calDB.get(CFG_KEY);
    if(!calData||typeof calData!=='object')calData={events:DEFAULT_EVENTS(),gifts:[],pendingJobs:[]};
    if(!Array.isArray(calData.events))calData.events=DEFAULT_EVENTS();
    if(!Array.isArray(calData.gifts))calData.gifts=[];
    if(!Array.isArray(calData.pendingJobs))calData.pendingJobs=[];

    let calApi=await calDB.get(API_KEY);
    if(!calApi||typeof calApi!=='object')calApi=DEFAULT_API();
    else calApi={...DEFAULT_API(),...calApi};

    const saveCal=()=>calDB.put(CFG_KEY,calData);
    const saveApi=()=>calDB.put(API_KEY,calApi);
    let activeRenderCal=null,pollTimer=null,pollingNow=false;

    function getActivePhoneSess(){
      const S=App.getState();
      return (S.sessions||[]).find(x=>x.id===S.phoneLinkedSessionId)||(S.sessions||[])[0];
    }

    function getCharAff(sess,name){
      const st=sess?.charStats?.[name]?.stats;
      if(!st)return 0;
      const firstKey=Object.keys(st)[0];
      const v=st['好感度']?.val ?? (firstKey?st[firstKey]?.val:0);
      return Number(v)||0;
    }

    function resolveTargetChars(ev){
      const S=App.getState(),sess=getActivePhoneSess();
      const allCards=(S.cards||[]);
      if(ev.targetMode==='char'&&ev.charName){
        const c=allCards.find(x=>x.name===ev.charName);
        return c?[c]:[{name:ev.charName,description:'',personality:'',memories:[]}];
      }
      const minA=Number(ev.minAff)||0;
      const bound=allCards.filter(k=>(sess?.boundCardIds||[]).includes(k.id));
      const pool=bound.length?bound:allCards;
      const matched=pool.filter(k=>getCharAff(sess,k.name)>=minA);
      if(matched.length)return matched.slice(0,3);
      return pool.length?[pool[0]]:[];
    }

    async function registerCloudAlarmForEvent(ev){
      if(!ev||!ev.enabled||!window.StoryPush||!window.StoryPush.isPushEnabled())return false;
      const now=Date.now();
      const {ts,year}=getNextTriggerTs(ev,now);
      if(ts<=now-600000)return false;
      const targets=resolveTargetChars(ev);
      const who=targets.length?targets.map(x=>x.name).join('、'):'特别的人';
      const alarmId=`cal_al_${ev.id}_${year}`;
      try{
        await window.StoryPush.scheduleEvent({
          id:alarmId,
          appId:'calendar',
          title:`${ev.title} · 特别惊喜`,
          runAt:ts,
          mode:'text',
          body:`${who}在小手机里为你准备了「${ev.title}」的专属惊喜，点击打开查收！`
        });
        ev.cloudAlarmId=alarmId;
        ev.cloudAlarmTs=ts;
        await saveCal();
        return true;
      }catch(_){return false;}
    }

    function getCalendarRequestSpec(sysPrompt,userPrompt){
      const S=App.getState(),sess=getActivePhoneSess();
      let vendor=calApi.vendor||'openai',base=calApi.base,path=calApi.path,key=calApi.key,model=calApi.model;
      if(calApi.useStoryApi){
        const sp=(S.storyProviders||[]).find(p=>p.id===sess?.storyProviderId)||(S.storyProviders||[])[0];
        if(!sp||!sp.key?.trim())throw new Error('未配置剧情 API Key，请先在后台设置填写，或在日历 API 设置中填独立 Key');
        vendor=sp.vendor||'openai';base=sp.base;path=sp.path;key=sp.key;model=sess?.storyModel||sp.model;
      }
      if(!key||!key.trim())throw new Error('请先在「后台全局设置 -> 日历惊喜专属 API」填写 API Key');
      const isClaude=vendor==='claude';
      const url=apiUrl(base,path||(isClaude?'/v1/messages':'/v1/chat/completions'));
      const headers=isClaude
        ?{'Content-Type':'application/json','x-api-key':key.trim(),'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'}
        :{'Content-Type':'application/json','Authorization':`Bearer ${key.trim()}`};
      const bodyObj=isClaude
        ?{model,max_tokens:8192,system:sysPrompt,messages:[{role:'user',content:userPrompt}],temperature:0.85,stream:false}
        :{model,messages:[{role:'system',content:sysPrompt},{role:'user',content:userPrompt}],temperature:0.85,stream:false};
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

    async function finalizeGiftFromRaw(meta,rawText,silent){
      const html=extractHtmlFromLLM(rawText);
      if(!html)throw new Error('模型未返回有效 HTML 代码，请重试');
      const unlocked=Date.now()>=Number(meta.unlockAt||0);
      const gift={
        id:'gf_'+Date.now()+'_'+Math.floor(Math.random()*999),
        evId:meta.evId,
        evTitle:meta.evTitle,
        year:meta.year,
        charName:meta.charName,
        unlockAt:Number(meta.unlockAt||Date.now()),
        unlocked,
        html,
        installedAppId:'',
        createdAt:Date.now()
      };
      calData.gifts=calData.gifts.filter(g=>!(g.evId===meta.evId&&g.year===meta.year&&g.charName===meta.charName));
      calData.gifts.unshift(gift);
      if(unlocked&&meta.autoInstall!==false)installGiftToPhone(gift);
      await saveCal();

      if(!silent)toast(unlocked?`【${meta.charName}】的「${meta.evTitle}」惊喜已送达桌面！`:`【${meta.charName}】已悄悄备好惊喜，到点自动拆封`);
      if(activeRenderCal)activeRenderCal(true);
      return gift;
    }

    async function pollPendingJobs(manual){
      if(pollingNow||!calData.pendingJobs.length)return;
      pollingNow=true;
      const auth=getDeviceAuth();
      let changed=false;
      try{
        const jobs=calData.pendingJobs.slice();
        for(const j of jobs){
          if(Date.now()-(j.createdAt||0)>3500000){
            calData.pendingJobs=calData.pendingJobs.filter(x=>x.jobId!==j.jobId);
            changed=true;
            continue;
          }
          try{
            const r=await fetch('/api/push/story_poll',{
              method:'POST',
              headers:{'Content-Type':'application/json'},
              body:JSON.stringify({uid:auth.uid,token:auth.token,jobId:j.jobId,ack:true})
            });
            if(!r.ok)continue;
            const d=await r.json();
            if(d.status==='done'){
              calData.pendingJobs=calData.pendingJobs.filter(x=>x.jobId!==j.jobId);
              changed=true;
              try{
                await finalizeGiftFromRaw(j,d.text||'',false);
              }catch(err){
                alertBox(`【${j.evTitle}】解析失败`,err.message);
              }
            }else if(d.status==='error'||d.status==='missing'){
              calData.pendingJobs=calData.pendingJobs.filter(x=>x.jobId!==j.jobId);
              changed=true;
              const msg=d.status==='missing'?'云端任务已超时或过期（若模型太慢，建议在日历 API 换响应更快的模型）':(d.error||'云端生成失败');
              if(manual||document.visibilityState==='visible')alertBox(`【${j.evTitle}】生成失败`,msg);
            }
          }catch(_){}
        }
        if(changed){
          await saveCal();
          if(activeRenderCal)activeRenderCal();
        }
      }finally{
        pollingNow=false;
        if(calData.pendingJobs.length)schedulePollLoop();
        else{clearInterval(pollTimer);pollTimer=null;}
      }
    }

    function schedulePollLoop(){
      if(pollTimer)return;
      pollTimer=setInterval(()=>pollPendingJobs(false),3000);
    }

    async function generateGiftForEvent(ev,card,year,unlockAtTs,silent){
      const alreadyPending=calData.pendingJobs.some(x=>x.evId===ev.id&&x.charName===card.name);
      if(alreadyPending){
        if(!silent)toast('该惊喜正在云端筹备中，请稍候...');
        return null;
      }
      const meta={evId:ev.id,evTitle:ev.title,year,charName:card.name,unlockAt:unlockAtTs,autoInstall:ev.autoInstall!==false};
      let spec=null;
      try{
        const {sysPrompt,userPrompt}=buildSurprisePrompts(ev,card);
        spec=getCalendarRequestSpec(sysPrompt,userPrompt);
      }catch(e){
        if(!silent)alertBox('配置缺失',e.message);
        return null;
      }

      const auth=getDeviceAuth();
      const jobId='cg_'+Date.now()+'_'+Math.floor(Math.random()*999);
      let cloudSubmitted=false;
      try{
        const r=await fetch('/api/push/story_run',{
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify({
            uid:auth.uid,
            token:auth.token,
            jobId,
            url:spec.url,
            headers:spec.headers,
            bodyObj:spec.bodyObj,
            isClaude:spec.isClaude,
            sessionTitle:`${ev.title}·${card.name}惊喜`
          })
        });
        const d=await r.json();
        if(r.ok&&d.ok){
          cloudSubmitted=true;
          calData.pendingJobs.unshift({...meta,jobId,createdAt:Date.now()});
          await saveCal();
          if(activeRenderCal)activeRenderCal();
          if(!silent)toast(`已交由云端筹备【${card.name}】的惊喜，可放心切后台或锁屏！`);
          schedulePollLoop();
          return null;
        }
      }catch(_){}

      if(!cloudSubmitted){
        if(!silent)toast(`正在本地让【${card.name}】筹备惊喜（请勿清后台）...`);
        try{
          const r=await fetch(spec.url,{method:'POST',headers:spec.headers,body:JSON.stringify(spec.bodyObj)});
          if(!r.ok){const tx=await r.text().catch(()=>'');throw new Error(`HTTP ${r.status}: ${tx.slice(0,140)}`);}
          const d=await r.json();
          const out=spec.isClaude?(d?.content?.map(x=>x.text||'').join('')||''):(d?.choices?.[0]?.message?.content||'');
          if(!out)throw new Error('模型返回为空');
          return await finalizeGiftFromRaw(meta,out,silent);
        }catch(e){
          if(!silent)alertBox('惊喜生成失败',e.message);
          return null;
        }
      }
      return null;
    }

    async function checkScheduleAuto(){
      if(calData.pendingJobs.length){
        pollPendingJobs(false);
        schedulePollLoop();
      }
      const now=Date.now();
      let unlockedAny=false;
      for(const g of calData.gifts){
        if(!g.unlocked&&now>=Number(g.unlockAt||0)){
          g.unlocked=true;
          unlockedAny=true;
          const ev=calData.events.find(x=>x.id===g.evId);
          if(!ev||ev.autoInstall)installGiftToPhone(g);
        }
      }
      if(unlockedAny){
        await saveCal();
        toast('你有一份日历特别惊喜已拆封，快去小手机桌面查看！');
      }

      for(const ev of calData.events){
        if(!ev.enabled)continue;
        const {ts,year}=getNextTriggerTs(ev,now);
        const diff=ts-now;
        if(diff>-600000&&diff<=30*86400*1000&&Number(ev.cloudAlarmTs)!==ts){
          await registerCloudAlarmForEvent(ev);
        }
        if(calData.pendingJobs.length)continue;
        if(diff<=72*3600*1000&&diff>=-24*3600*1000){
          const targets=resolveTargetChars(ev);
          for(const card of targets){
            const exists=calData.gifts.some(g=>g.evId===ev.id&&g.year===year&&g.charName===card.name);
            if(!exists){
              await generateGiftForEvent(ev,card,year,ts,true);
              break;
            }
          }
        }
      }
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
          const hdr=vd==='claude'?{'x-api-key':ky,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'}:{'Authorization':`Bearer ${ky}`};
          const r=await fetch(u,{headers:hdr});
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
        await saveApi();toast('日历专属 API 已保存');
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
        const S=App.getState(),isEdit=!!ev;
        const defDate=ev?(ev.repeat?`${now.getFullYear()}-${ev.md}`:ev.date):`${viewY}-${pad2(viewM+1)}-${pad2(now.getDate())}`;
        const cardOpts=[{v:'',t:'（不指定，按好感度触发）'},...(S.cards||[]).map(k=>({v:k.name,t:k.name}))];
        openFormModal(isEdit?'编辑重要日程':'添加重要日程',[
          {key:'title',label:'日程 / 节日名称',value:ev?.title||'',placeholder:'如：我的生日 / 圣诞节 / 相识纪念日'},
          {key:'type',label:'日程类型',type:'select',value:ev?.type||'custom',options:[{v:'user_bday',t:'用户生日'},{v:'char_bday',t:'角色生日'},{v:'holiday',t:'节假日'},{v:'custom',t:'自定义纪念日'}]},
          {key:'date',label:'现实日期（YYYY-MM-DD）',type:'date',value:defDate},
          {key:'time',label:'触发时间（HH:MM）',type:'time',value:ev?.time||'00:00'},
          {key:'repeat',label:'是否每年重复',type:'select',value:ev?.repeat===false?'0':'1',options:[{v:'1',t:'每年重复'},{v:'0',t:'仅今年一次'}]},
          {key:'charName',label:'指定准备惊喜的角色（不选则按好感门槛）',type:'select',value:ev?.targetMode==='char'?(ev.charName||''):'',options:cardOpts},
          {key:'minAff',label:'好感度门槛（不指定角色时生效）',type:'number',value:String(ev?.minAff??80)},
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
            cloudAlarmId:'',
            cloudAlarmTs:0
          };
          if(isEdit){
            if(ev.cloudAlarmId&&window.StoryPush)window.StoryPush.delEvent(ev.cloudAlarmId).catch(()=>{});
            const i=calData.events.findIndex(x=>x.id===ev.id);
            if(i>=0)calData.events[i]=obj;
          }else{
            calData.events.unshift(obj);
          }
          await saveCal();
          const synced=await registerCloudAlarmForEvent(obj);
          renderCal();
          toast(synced?'日程已保存，已登记云端准点弹窗（到点后5分钟内弹出）':'日程已保存（未开启云端锁屏推送）');
          checkScheduleAuto();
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
          if(ev.repeat){
            const [m,d]=String(ev.md||'').split('-').map(Number);
            if(m===viewM+1)evDays.add(d);
          }else{
            const [y,m,d]=String(ev.date||'').split('-').map(Number);
            if(y===viewY&&m===viewM+1)evDays.add(d);
          }
        });

        let gridCells='';
        for(let i=0;i<firstDay;i++)gridCells+='<div></div>';
        for(let d=1;d<=daysInM;d++){
          const isToday=(viewY===now.getFullYear()&&viewM===now.getMonth()&&d===now.getDate());
          const hasEv=evDays.has(d);
          gridCells+=`<div style="height:36px;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:10px;font-size:12.5px;${isToday?'background:var(--gold);color:#111;font-weight:700;':''}"><span>${d}</span>${hasEv?`<span style="width:5px;height:5px;border-radius:50%;background:${isToday?'#111':'var(--gold)'};margin-top:1px;"></span>`:''}</div>`;
        }

        const pendingHtml=calData.pendingJobs.length?`<div class="card" style="border-color:rgba(64,169,255,.55);background:rgba(64,169,255,.08);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <b style="color:#40a9ff;font-size:13px;">云端正在筹备惊喜 (${calData.pendingJobs.length})</b>
            <button class="bmini" id="cpPollNow" style="padding:3px 8px;">查收进度</button>
          </div>
          ${calData.pendingJobs.map(j=>`<div style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;padding:4px 0;border-top:1px solid var(--b-light);">
            <span><b>${escHtml(j.evTitle)}</b> · ${escHtml(j.charName)}（可锁屏/清后台等待）</span>
            <button class="bmini danger cp-can" data-jid="${j.jobId}" style="padding:2px 6px;font-size:10px;">取消</button>
          </div>`).join('')}
        </div>`:'';

        const tabBar=`<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;"><button class="${tab==='cal'?'btn':'bmini'}" id="ctCal" style="padding:8px;">日程表 (${calData.events.length})</button><button class="${tab==='gift'?'btn':'bmini'}" id="ctGift" style="padding:8px;">惊喜礼盒 (${calData.gifts.length})</button></div>`;

        if(tab==='cal'){
          wBody.innerHTML=`<div style="padding:14px;">
            ${pendingHtml}
            ${tabBar}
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
              const alarmOk=Number(ev.cloudAlarmTs)===ts;
              return `<div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:5px;">
                  <div><b>${escHtml(ev.title)}</b> <span style="font-size:10.5px;color:var(--gold);margin-left:4px;">${ev.repeat?`每年 ${ev.md}`:ev.date} ${ev.time}</span></div>
                  <div style="display:flex;gap:4px;align-items:center;">
                    ${alarmOk?'<span class="sess-badge ph">已设云端弹窗</span>':''}
                    <span class="sess-badge ${daysLeft<=3?'ph':'cur'}">${leftStr}</span>
                  </div>
                </div>
                <div style="font-size:11.5px;color:var(--sub);margin-bottom:8px;">
                  对象：${ev.targetMode==='char'&&ev.charName?escHtml(ev.charName):`好感 ≥ ${ev.minAff}`} · 动画：${escHtml(ev.preset||'auto')}${ev.customPrompt?' · 已填专属指令':''}
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button class="btn ce-gen" data-id="${ev.id}" style="width:auto;padding:5px 10px;font-size:11px;">立即生成测试</button>
                  <button class="bmini ce-ed" data-id="${ev.id}">编辑</button>
                  <button class="bmini danger ce-dl" data-id="${ev.id}">删除</button>
                </div>
              </div>`;
            }).join('')}
          </div>`;

          wBody.querySelector('#cmPrev').onclick=()=>{viewM--;if(viewM<0){viewM=11;viewY--;}renderCal();};
          wBody.querySelector('#cmNext').onclick=()=>{viewM++;if(viewM>11){viewM=0;viewY++;}renderCal();};
          wBody.querySelectorAll('.ce-ed').forEach(b=>b.onclick=()=>{const ev=calData.events.find(x=>x.id===b.dataset.id);if(ev)openEventForm(ev);});
          wBody.querySelectorAll('.ce-dl').forEach(b=>b.onclick=()=>confirmBox('删除日程','确定删除这条日程？',async()=>{
            const ev=calData.events.find(x=>x.id===b.dataset.id);
            if(ev&&ev.cloudAlarmId&&window.StoryPush)window.StoryPush.delEvent(ev.cloudAlarmId).catch(()=>{});
            calData.events=calData.events.filter(x=>x.id!==b.dataset.id);
            await saveCal();renderCal();
          }));
          wBody.querySelectorAll('.ce-gen').forEach(b=>b.onclick=async()=>{
            const ev=calData.events.find(x=>x.id===b.dataset.id);if(!ev)return;
            const targets=resolveTargetChars(ev);
            if(!targets.length){alertBox('找不到角色','请先在后台添加至少 1 张角色卡（或降低该日程的好感度门槛）。');return;}
            const g=await generateGiftForEvent(ev,targets[0],now.getFullYear(),Date.now(),false);
            if(g)renderCal(true);
          });
        }else{
          wBody.innerHTML=`<div style="padding:14px;">
            ${pendingHtml}
            ${tabBar}
            ${calData.gifts.length?calData.gifts.map(g=>{
              const locked=!g.unlocked&&Date.now()<Number(g.unlockAt||0);
              return `<div class="card" style="border-color:var(--b-gold);">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
                  <b>${escHtml(g.evTitle)} · ${escHtml(g.charName)}</b>
                  <span class="sess-badge ${locked?'cur':'ph'}">${locked?'未到点·保密中':'已拆封'}</span>
                </div>
                <div style="font-size:11px;color:var(--sub);margin-bottom:9px;">${g.year}年 · ${g.installedAppId?'已摆在小手机桌面':'仅保存在礼盒内'}</div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  ${locked
                    ?`<button class="bmini cg-un" data-id="${g.id}">提前拆封</button>`
                    :`<button class="btn cg-op" data-id="${g.id}" style="width:auto;padding:5px 12px;font-size:11.5px;">打开惊喜动画</button>`}
                  ${!locked?(g.installedAppId
                    ?`<button class="bmini cg-rmd" data-id="${g.id}">移出桌面</button>`
                    :`<button class="bmini cg-add" data-id="${g.id}">放到桌面</button>`):''}
                  <button class="bmini danger cg-dl" data-id="${g.id}">删除</button>
                </div>
              </div>`;
            }).join(''):'<div class="card" style="text-align:center;color:var(--sub);padding:32px 14px;line-height:1.8;">暂无惊喜礼盒<br>可在日程表里点「立即生成测试」体验效果</div>'}
          </div>`;

          wBody.querySelectorAll('.cg-un').forEach(b=>b.onclick=async()=>{const g=calData.gifts.find(x=>x.id===b.dataset.id);if(!g)return;g.unlocked=true;installGiftToPhone(g);await saveCal();renderCal();toast('已提前拆封并放到小手机桌面');});
          wBody.querySelectorAll('.cg-op').forEach(b=>b.onclick=()=>{const g=calData.gifts.find(x=>x.id===b.dataset.id);if(g)openGiftViewer(g);});
          wBody.querySelectorAll('.cg-add').forEach(b=>b.onclick=()=>{const g=calData.gifts.find(x=>x.id===b.dataset.id);if(g){installGiftToPhone(g);renderCal();toast('已放到小手机桌面');}});
          wBody.querySelectorAll('.cg-rmd').forEach(b=>b.onclick=()=>{const g=calData.gifts.find(x=>x.id===b.dataset.id);if(g){removeGiftFromPhone(g);renderCal();toast('已从桌面移走（礼盒内仍保留）');}});
          wBody.querySelectorAll('.cg-dl').forEach(b=>b.onclick=()=>confirmBox('删除惊喜','确定永久删除这份惊喜？',async()=>{const g=calData.gifts.find(x=>x.id===b.dataset.id);if(g)removeGiftFromPhone(g);calData.gifts=calData.gifts.filter(x=>x.id!==b.dataset.id);await saveCal();renderCal();}));
        }

        const pBtn=wBody.querySelector('#cpPollNow');
        if(pBtn)pBtn.onclick=()=>{toast('正在向云端查收进度...');pollPendingJobs(true);};
        wBody.querySelectorAll('.cp-can').forEach(b=>b.onclick=async()=>{calData.pendingJobs=calData.pendingJobs.filter(x=>x.jobId!==b.dataset.jid);await saveCal();renderCal();toast('已取消该等待任务');});
        wBody.querySelector('#ctCal').onclick=()=>{tab='cal';renderCal();};
        wBody.querySelector('#ctGift').onclick=()=>{tab='gift';renderCal();};
      }

      activeRenderCal=renderCal;
      renderCal();
      if(calData.pendingJobs.length)pollPendingJobs(false);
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
    window.addEventListener('focus',()=>{if(calData.pendingJobs.length)pollPendingJobs(false);});
  }

  if(window.StoryApp)initCalendarPlugin();
  else window.addEventListener('StoryAppReady',initCalendarPlugin,{once:true});
})();
