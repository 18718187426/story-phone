(function(){
  const AUTH_KEY='story_push_auth_v1';
  const CFG_KEY='story_push_cfg_v1';
  const PENDING_STORY_KEY='story_pending_cloud_job_v1';

  function randHex(n){
    const arr=new Uint8Array(n);
    crypto.getRandomValues(arr);
    return Array.from(arr,b=>b.toString(16).padStart(2,'0')).join('');
  }
  function getAuth(){
    try{const d=JSON.parse(localStorage.getItem(AUTH_KEY)||'null');if(d&&d.uid&&d.token)return d;}catch(_){}
    const d={uid:'u_'+randHex(8),token:randHex(16)};
    localStorage.setItem(AUTH_KEY,JSON.stringify(d));
    return d;
  }
  function loadCfg(){
    const def={enabled:false,storyCloud:false,intervalMin:45,singProb:15,dndStart:23,dndEnd:8};
    try{const d=JSON.parse(localStorage.getItem(CFG_KEY)||'null');return d?{...def,...d}:def;}catch(_){return def;}
  }
  function saveCfg(cfg){
    try{localStorage.setItem(CFG_KEY,JSON.stringify(cfg));}catch(_){}
  }
  function urlBase64ToUint8Array(base64String){
    const padding='='.repeat((4-base64String.length%4)%4);
    const base64=(base64String+padding).replace(/-/g,'+').replace(/_/g,'/');
    const raw=atob(base64);
    const out=new Uint8Array(raw.length);
    for(let i=0;i<raw.length;++i)out[i]=raw.charCodeAt(i);
    return out;
  }

  async function initPushPlugin(){
    const App=window.StoryApp;
    if(!App)return;
    const {escHtml,toast,alertBox}=App.ui;
    const auth=getAuth();
    const cfg=loadCfg();
    let swReg=null,syncTimer=null,lastSig='',pulling=false,activeRunJobId='';

    function getStickerCatalog(S){
      if(window.StoryWechat&&typeof window.StoryWechat.getStickerCatalog==='function'){
        return window.StoryWechat.getStickerCatalog();
      }
      const out=[];
      let idx=1;
      (S.stickers||[]).forEach(st=>{
        const label=String(st?.label||'').trim();
        if(st&&st.id&&label)out.push({id:String(st.id),idx:idx++,label});
      });
      return out;
    }

    function getSongbookCatalog(S){
      if(window.StoryWechatMusic&&typeof window.StoryWechatMusic.getSongbookCatalog==='function'){
        return window.StoryWechatMusic.getSongbookCatalog(S);
      }
      return Array.isArray(S.songbook)?S.songbook.filter(x=>x&&x.title).map(x=>({title:x.title,style:x.style||'',lyrics:x.lyrics||''})):[];
    }

    function findLocalSticker(S,stickerId,stickerLabel){
      const list=S.stickers||[];
      let hit=stickerId?list.find(x=>x&&String(x.id)===String(stickerId)):null;
      if(!hit&&stickerLabel){
        const lb=String(stickerLabel).trim().toLowerCase();
        hit=list.find(x=>x&&String(x.label||'').trim().toLowerCase()===lb);
      }
      return hit&&hit.data?hit:null;
    }

    function reportPresence(active){
      const body=JSON.stringify({uid:auth.uid,token:auth.token,active:!!active});
      try{
        if(!active&&navigator.sendBeacon){
          navigator.sendBeacon('/api/push/presence',new Blob([body],{type:'application/json'}));
          return;
        }
      }catch(_){}
      fetch('/api/push/presence',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body,
        keepalive:true
      }).catch(()=>{});
    }

    async function ensureSW(){
      if(!('serviceWorker' in navigator))return null;
      if(swReg)return swReg;
      try{swReg=await navigator.serviceWorker.register('/sw.js');return swReg;}catch(_){return null;}
    }

    function buildContactCardPrompt(S,ct){
      const card=(ct.cardId?(S.cards||[]).find(x=>x.id===ct.cardId):null)
        ||(S.cards||[]).find(x=>x.name===ct.name);
      if(!card)return String(ct.prompt||'');
      const parts=[];
      const mems=(card.memories||[]).filter(m=>m.enabled!==false&&m.text&&m.text.trim());
      if(mems.length){
        parts.push(`【你与用户的专属长期记忆（最高优先级：主动发微信时请自然记住并延续这些共同经历与关系进展）】\n`+mems.map((m,i)=>`${i+1}. ${m.text.trim()}`).join('\n'));
      }
      parts.push(`【角色卡 · ${card.name}】`);
      if(card.description)parts.push(`【设定】：\n${card.description}`);
      if(card.personality)parts.push(`【性格】：\n${card.personality}`);
      if(card.scenario)parts.push(`【背景】：\n${card.scenario}`);
      if(card.system_prompt)parts.push(`【指令】：\n${card.system_prompt}`);
      return parts.join('\n\n');
    }

    function buildSyncPayload(subJson){
      const S=App.getState();
      const ph=(S.sessions||[]).find(x=>x.id===S.phoneLinkedSessionId)||(S.sessions||[])[0];
      const contacts=(S.contacts||[]).filter(ct=>ct.proactive).map(ct=>{
        const prompt=buildContactCardPrompt(S,ct);
        const recentMsgs=((S.chats&&S.chats[ct.id])||[])
          .filter(m=>!m.isCallEnd&&(m.text||m.isSticker||m.isSong))
          .map(m=>({
            role:m.from==='me'?'user':'assistant',
            content:m.isSticker?(m.text||(m.stickerLabel?`[表情包:${m.stickerLabel}]`:'[表情包]')):String(m.text)
          }));
        return{id:ct.id,name:ct.name,prompt,recentMsgs};
      });
      const ip=(S.imgProviders||[]).find(p=>p.id===ph?.imgProviderId)||(S.imgProviders||[])[0];
      const sp=(S.storyProviders||[]).find(p=>p.id===ph?.storyProviderId)||(S.storyProviders||[])[0];
      const imgApi=ip?{mode:ip.mode||'images',base:ip.base||'',path:ip.path||'',key:(ip.key||'').trim()||(sp?.key||'').trim(),model:ph?.imgModel||ip.model||'dall-e-3',size:ip.size||'1024x1792'}:null;
      const wxCustomPrompt=(window.StoryWechat&&typeof window.StoryWechat.getEffectivePrompt==='function')
        ?window.StoryWechat.getEffectivePrompt()
        :String(S.wcSet?.customPrompt||'');
      const wxMcpPrompt=(window.StoryExtra&&typeof window.StoryExtra.buildWechatMcpPrompt==='function')
        ?window.StoryExtra.buildWechatMcpPrompt()
        :'';
      const stickers=getStickerCatalog(S);
      const songbook=getSongbookCatalog(S);
      return{
        uid:auth.uid,
        token:auth.token,
        enabled:!!cfg.enabled,
        subscription:subJson||null,
        intervalMin:Number(cfg.intervalMin)||45,
        singProb:Math.max(0,Math.min(100,Number(cfg.singProb??15))),
        dndStart:Number(cfg.dndStart??23),
        dndEnd:Number(cfg.dndEnd??8),
        tzOffset:new Date().getTimezoneOffset(),
        ownerName:(S.owner&&S.owner.name)||'我',
        wxCustomPrompt,
        wxMcpPrompt,
        stickers,
        songbook,
        api:{
          vendor:S.api?.vendor||'openai',
          base:S.api?.base||'',
          path:S.api?.path||'/v1/chat/completions',
          key:S.api?.key||'',
          model:S.api?.model||'deepseek-chat'
        },
        imgApi,
        contacts
      };
    }

    async function syncToCloud(force){
      if(!cfg.enabled)return;
      const reg=await ensureSW();
      const sub=reg&&reg.pushManager?await reg.pushManager.getSubscription():null;
      if(!sub)return;
      const payload=buildSyncPayload(sub.toJSON());
      const sig=JSON.stringify([
        payload.intervalMin,payload.singProb,payload.dndStart,payload.dndEnd,payload.ownerName,payload.api,payload.imgApi?.model,
        payload.wxCustomPrompt.length,payload.wxMcpPrompt.length,
        payload.stickers.map(s=>[s.id,s.label]),
        payload.songbook.map(s=>[s.title,s.style]),
        payload.contacts.map(c=>[c.id,c.name,c.recentMsgs.length,c.recentMsgs[c.recentMsgs.length-1]?.content?.slice(0,40)||'',c.prompt.length])
      ]);
      if(!force&&sig===lastSig)return;
      lastSig=sig;
      try{
        await fetch('/api/push/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
      }catch(_){}
    }

    async function recoverPendingStoryJob(){
      try{
        const raw=localStorage.getItem(PENDING_STORY_KEY);
        if(!raw)return;
        const job=JSON.parse(raw);
        if(!job||!job.jobId||Date.now()-(job.ts||0)>3600*1000){localStorage.removeItem(PENDING_STORY_KEY);return;}
        if(activeRunJobId&&activeRunJobId===job.jobId)return;
        const pr=await fetch('/api/push/story_poll',{
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify({uid:auth.uid,token:auth.token,jobId:job.jobId,ack:true})
        });
        if(!pr.ok)return;
        const pd=await pr.json();
        if(pd.status==='done'&&pd.text){
          localStorage.removeItem(PENDING_STORY_KEY);
          if(typeof App.applyRecoveredStory==='function')App.applyRecoveredStory(job,pd.text);
        }else if(pd.status==='error'){
          localStorage.removeItem(PENDING_STORY_KEY);
          if(typeof App.applyRecoveredStory==='function')App.applyRecoveredStory(job,pd.text||'',pd.error||'云端生成失败');
        }else if(pd.status==='aborted'){
          localStorage.removeItem(PENDING_STORY_KEY);
          if(pd.text&&typeof App.applyRecoveredStory==='function')App.applyRecoveredStory(job,pd.text);
        }else if(pd.status==='missing'){
          localStorage.removeItem(PENDING_STORY_KEY);
        }
      }catch(_){}
    }

    async function pullCloudMessages(openCid){
      if(pulling)return;
      pulling=true;
      try{
        await recoverPendingStoryJob();
        const r=await fetch('/api/push/pull',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({uid:auth.uid,token:auth.token})});
        if(!r.ok)return;
        const d=await r.json();
        const list=Array.isArray(d.messages)?d.messages:[];
        if(list.length){
          const S=App.getState();
          let added=0;
          list.forEach(item=>{
            if(!item)return;
            if(!item.text&&!item.isSticker&&!item.isSong){
              if(Array.isArray(item.mcpCalls)&&item.mcpCalls.length){
                window.StoryExtra?.executeMcpCalls(item.mcpCalls,App.core?.getPhoneSess?.(),{fromWechat:true});
              }
              return;
            }
            let ct=(S.contacts||[]).find(x=>x.id===item.cid||x.name===item.fromName);
            if(!ct){
              const id=item.cid||('c_'+Date.now());
              ct={id,name:item.fromName||'好友',av:String(item.fromName||'友').slice(0,1),voice:S.mm?.voice||'',cardId:null,prompt:'',last:'',proactive:true,voiceReply:false,voiceLang:'zh'};
              S.contacts.unshift(ct);S.chats[id]=[];
            }
            S.chats[ct.id]=S.chats[ct.id]||[];
            if(S.chats[ct.id].some(m=>m.pushId&&m.pushId===item.id))return;
            if(Array.isArray(item.mcpCalls)&&item.mcpCalls.length){
              window.StoryExtra?.executeMcpCalls(item.mcpCalls,App.core?.getPhoneSess?.(),{fromWechat:true});
            }
            if(item.isSong){
              S.chats[ct.id].push({
                from:'them',
                isSong:true,
                songTitle:item.songTitle||'即兴翻唱',
                songStyle:item.songStyle||'温柔抒情翻唱',
                songLyrics:item.songLyrics||'',
                audioId:'',
                text:item.text||`[唱歌] 《${item.songTitle||'即兴翻唱'}》`,
                ts:item.ts||Date.now(),
                pushId:item.id
              });
              ct.last=item.text||`[唱歌] 《${item.songTitle||'即兴翻唱'}》`;
            }else if(item.isSticker){
              const st=findLocalSticker(S,item.stickerId,item.stickerLabel);
              if(!st)return;
              S.chats[ct.id].push({
                from:'them',
                isSticker:true,
                img:st.data,
                stickerId:st.id,
                stickerLabel:st.label||item.stickerLabel||'',
                text:st.label?`[表情包:${st.label}]`:'[表情包]',
                ts:item.ts||Date.now(),
                pushId:item.id
              });
              ct.last='[表情包]';
            }else{
              S.chats[ct.id].push({from:'them',text:item.text,isVoiceReply:!!item.isVoiceReply,voiceLang:item.voiceLang||ct.voiceLang||'zh',ts:item.ts||Date.now(),pushId:item.id});
              ct.last=(item.isVoiceReply?'[语音] ':'')+item.text;
            }
            S.story.unreadPhone=(S.story.unreadPhone||0)+1;
            added++;
          });
          if(added>0){
            App.saveState(true);
            const b=document.getElementById('phoneUnreadBadge');
            if(b){b.textContent=S.story.unreadPhone;b.style.display='inline-block';}
            toast(`已接收 ${added} 条云端微信消息`);
          }
        }
        if(openCid)jumpToWechatContact(openCid);
      }catch(_){}finally{pulling=false;}
    }

    function jumpToWechatContact(cid){
      const openBtn=document.getElementById('btnOpenPhone');
      if(openBtn)openBtn.click();
      document.getElementById('lockCover')?.classList.add('swiped');
      document.getElementById('lockSec')?.classList.add('unlocked');
      setTimeout(()=>{
        const wxApp=document.querySelector('#g1 .app[data-id="wechat"]');
        if(wxApp)wxApp.click();
        if(cid){
          setTimeout(()=>{
            const row=document.querySelector(`[data-cid="${cid}"]`);
            if(row)row.click();
          },160);
        }
      },120);
    }

    async function enableCloudPush(){
      if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window)){
        alertBox('当前环境不支持锁屏通知','苹果手机必须先用 Safari 点底部「分享 → 添加到主屏幕」，再从桌面新图标打开本软件才能开启锁屏推送（需 iOS 16.4 以上）。');
        return false;
      }
      const perm=await Notification.requestPermission();
      if(perm!=='granted'){
        alertBox('未获得通知权限','请在手机「设置 → 通知 → 联动手机」里打开允许通知，再重新点击开启。');
        return false;
      }
      toast('正在连接服务器...');
      try{
        const reg=await ensureSW();
        if(!reg)throw new Error('Service Worker 注册失败');
        await navigator.serviceWorker.ready;
        const vr=await fetch('/api/push/vapid');
        const vd=await vr.json();
        if(!vd.ok||!vd.publicKey)throw new Error(vd.error||'获取服务器公钥失败');
        let sub=await reg.pushManager.getSubscription();
        if(!sub){
          sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:urlBase64ToUint8Array(vd.publicKey)});
        }
        cfg.enabled=true;saveCfg(cfg);
        reportPresence(document.visibilityState==='visible');
        const sr=await fetch('/api/push/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(buildSyncPayload(sub.toJSON()))});
        const sd=await sr.json();
        if(!sd.ok)throw new Error(sd.error||'同步失败');
        toast('服务器锁屏推送已开启！');
        return true;
      }catch(e){
        alertBox('开启失败',e.message);
        return false;
      }
    }

    async function disableCloudPush(){
      cfg.enabled=false;saveCfg(cfg);
      try{
        const reg=await ensureSW();
        const sub=reg&&reg.pushManager?await reg.pushManager.getSubscription():null;
        if(sub)await sub.unsubscribe();
      }catch(_){}
      try{await fetch('/api/push/disable',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({uid:auth.uid,token:auth.token})});}catch(_){}
      toast('已关闭服务器锁屏推送');
    }

    function openPushDrawer(backFn){
      const S=App.getState();
      const proList=(S.contacts||[]).filter(x=>x.proactive);
      const hasApi=!!(S.api&&S.api.key&&S.api.key.trim());
      if(App.setDrawerHead)App.setDrawerHead('云端锁屏推送与后台代跑',backFn||App.openBackendHub);
      const b=document.getElementById('storyDrawerBody');

      b.innerHTML=`
        <div class="card" style="border-color:${cfg.enabled?'rgba(82,196,26,.55)':'var(--b-gold)'};">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <div>
              <b style="color:${cfg.enabled?'#389e0d':'var(--gold)'};">${cfg.enabled?'服务器推送运行中（全存档共用）':'服务器推送未开启'}</b>
              <div style="font-size:11px;color:var(--sub);margin-top:2px;">仅在切后台/锁屏时弹通知；正在看本软件时源头静默不弹窗</div>
            </div>
            <span class="sess-badge ${cfg.enabled?'ph':'cur'}">${cfg.enabled?'已开启':'未开启'}</span>
          </div>
          ${cfg.enabled
            ?`<button class="bmini danger" id="ppOff" style="width:100%;padding:9px;font-size:12.5px;">关闭服务器锁屏推送</button>`
            :`<button class="btn" id="ppOn" style="padding:10px;">一键开启服务器锁屏推送</button>`}
        </div>

        <div class="card" style="border-color:var(--b-gold);">
          <label style="display:flex;justify-content:space-between;align-items:center;gap:10px;cursor:pointer;">
            <div>
              <b style="color:var(--gold);">主剧情云端后台代跑（支持流式 + 切后台不断）</b>
              <div style="font-size:11px;color:var(--sub);margin-top:3px;line-height:1.5;">跟随窗口设置里的「流式/非流式」模式在云端实时生成；可随时切去刷别的软件再切回来继续看流式出字，网页被挂起也会自动补回。</div>
            </div>
            <input type="checkbox" id="ppStoryCloud" ${cfg.storyCloud?'checked':''} style="width:20px;height:20px;accent-color:var(--gold);flex-shrink:0;">
          </label>
        </div>

        <div class="card">
          <div class="ctitle"><b>微信主动推送频率与心血来潮唱歌</b></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:9px;">
            <div>
              <div style="font-size:11px;color:var(--sub);margin-bottom:4px;">最短发送间隔</div>
              <select class="sel" id="ppInt">
                ${[15,30,45,60,90,120,180].map(m=>`<option value="${m}" ${Number(cfg.intervalMin)===m?'selected':''}>每 ${m} 分钟</option>`).join('')}
              </select>
            </div>
            <div>
              <div style="font-size:11px;color:var(--sub);margin-bottom:4px;">心血来潮唱歌概率</div>
              <select class="sel" id="ppSingProb">
                ${[0,10,15,25,40,60].map(p=>`<option value="${p}" ${Number(cfg.singProb??15)===p?'selected':''}>${p===0?'关闭 (0%)':p+'% 概率'}</option>`).join('')}
              </select>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
            <div>
              <div style="font-size:11px;color:var(--sub);margin-bottom:4px;">免打扰开始（点）</div>
              <select class="sel" id="ppD1">${Array.from({length:24},(_,h)=>`<option value="${h}" ${Number(cfg.dndStart)===h?'selected':''}>${String(h).padStart(2,'0')}:00</option>`).join('')}</select>
            </div>
            <div>
              <div style="font-size:11px;color:var(--sub);margin-bottom:4px;">免打扰结束（点）</div>
              <select class="sel" id="ppD2">${Array.from({length:24},(_,h)=>`<option value="${h}" ${Number(cfg.dndEnd)===h?'selected':''}>${String(h).padStart(2,'0')}:00</option>`).join('')}</select>
            </div>
          </div>
          <button class="bmini" id="ppSaveCfg" style="width:100%;padding:8px;">保存并同步至服务器</button>
        </div>

        <div class="card">
          <div class="ctitle"><b>当前生效状态检查</b></div>
          <div class="ctx-row"><span>手机独立 API Key</span><b style="color:${hasApi?'var(--ok)':'var(--danger)'};">${hasApi?'已配置':'未配置（去小手机设置填写）'}</b></div>
          <div class="ctx-row"><span>已开启主动发消息的好友</span><b style="color:${proList.length?'var(--gold)':'var(--danger)'};">${proList.length} 人</b></div>
          <div style="font-size:11px;color:var(--sub);margin-top:6px;line-height:1.55;">
            ${proList.length?'当前可后台发微信：'+escHtml(proList.map(x=>x.name).join('、')):'提示：进小手机微信 → 点开想聊的角色 → 点右上角齿轮 → 打开「允许此角色主动发信息」。'}
          </div>
        </div>

        <div class="card" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <button class="bmini" id="ppTestBanner" style="padding:10px;">测试锁屏弹窗</button>
          <button class="btn" id="ppTrigNow" style="padding:10px;font-size:12px;">立刻让角色发一条</button>
        </div>`;

      const onBtn=b.querySelector('#ppOn');
      if(onBtn)onBtn.onclick=async()=>{if(await enableCloudPush())openPushDrawer(backFn);};
      const offBtn=b.querySelector('#ppOff');
      if(offBtn)offBtn.onclick=async()=>{await disableCloudPush();openPushDrawer(backFn);};

      b.querySelector('#ppStoryCloud').onchange=e=>{
        cfg.storyCloud=e.target.checked;
        saveCfg(cfg);
        toast(cfg.storyCloud?'已开启主剧情云端后台代跑（支持流式）':'已切回本地直连模式');
      };

      b.querySelector('#ppSaveCfg').onclick=async()=>{
        cfg.intervalMin=Number(b.querySelector('#ppInt').value)||45;
        cfg.singProb=Number(b.querySelector('#ppSingProb').value)||0;
        cfg.dndStart=Number(b.querySelector('#ppD1').value);
        cfg.dndEnd=Number(b.querySelector('#ppD2').value);
        saveCfg(cfg);
        await syncToCloud(true);
        toast('推送设置已同步到服务器');
      };

      b.querySelector('#ppTestBanner').onclick=async()=>{
        if(!cfg.enabled){toast('请先开启服务器推送');return;}
        toast('请立刻切回桌面或锁屏，3秒后发出测试弹窗...');
        setTimeout(async()=>{
          try{
            const reg=await ensureSW();
            const sub=reg&&reg.pushManager?await reg.pushManager.getSubscription():null;
            const r=await fetch('/api/push/test',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({uid:auth.uid,token:auth.token,subscription:sub?sub.toJSON():null})});
            const d=await r.json();
            if(!d.ok)alertBox('测试失败',d.expired?'推送订阅已失效，请关闭后重新开启':(d.error||'发送失败'));
          }catch(e){alertBox('测试失败',e.message);}
        },3000);
      };

      b.querySelector('#ppTrigNow').onclick=async()=>{
        if(!cfg.enabled){toast('请先开启服务器推送');return;}
        if(!proList.length){alertBox('还没有开启主动发消息的角色','请先在小手机微信里点开某位好友，点右上角齿轮打开「允许此角色主动发信息」。');return;}
        toast('正在同步完整上下文并请求服务器发微信...');
        try{
          await syncToCloud(true);
          const r=await fetch('/api/push/trigger',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({uid:auth.uid,token:auth.token})});
          const d=await r.json();
          if(d.ok){
            toast(`服务器已发出【${d.msg?.fromName||'角色'}】的 ${(d.messages||[]).length||1} 条微信！`);
            setTimeout(()=>pullCloudMessages(''),1200);
          }else alertBox('触发失败',d.error||d.skipped||'请检查小手机 API 配置');
        }catch(e){alertBox('触发失败',e.message);}
      };
    }

    if(App.onBackendHub){
      App.onBackendHub(addItem=>{
        const statusText=cfg.enabled?(cfg.storyCloud?'推送+代跑开':'推送已开'):(cfg.storyCloud?'仅代跑开':'未开启');
        addItem('phone','云端锁屏推送与后台代跑',statusText,()=>openPushDrawer(App.openBackendHub));
      });
    }

    window.StoryPush={
      isPushEnabled:()=>!!cfg.enabled,
      isStoryCloudEnabled:()=>!!cfg.storyCloud,
      syncToCloud,
      async sendWechatCloud({cid,fromName,messages,api,isVoice,voiceLang,stickers}){
        if(document.visibilityState==='visible')reportPresence(true);
        const jobId='wx_'+Date.now()+'_'+Math.floor(Math.random()*999);
        const stkList=Array.isArray(stickers)?stickers:getStickerCatalog(App.getState());
        const r=await fetch('/api/push/wechat_reply',{
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify({uid:auth.uid,token:auth.token,jobId,cid,fromName,messages,api,isVoice:!!isVoice,voiceLang:voiceLang||'zh',stickers:stkList})
        });
        const d=await r.json();
        if(!r.ok||!d.ok)throw new Error(d.error||'服务器微信请求失败');

        const deadline=Date.now()+120000;
        let missCnt=0;
        while(Date.now()<deadline){
          await new Promise(res=>setTimeout(res,900));
          let pd=null;
          try{
            const pr=await fetch('/api/push/story_poll',{
              method:'POST',
              headers:{'Content-Type':'application/json'},
              body:JSON.stringify({uid:auth.uid,token:auth.token,jobId,ack:true})
            });
            if(!pr.ok)continue;
            pd=await pr.json();
          }catch(_){continue;}
          if(pd.status==='done')return{messages:pd.messages||[],mcpCalls:pd.mcpCalls||[]};
          if(pd.status==='error')throw new Error(pd.error||'模型回复失败');
          if(pd.status==='missing'){
            missCnt++;
            if(missCnt>=3)throw new Error('服务器任务记录丢失，请重试');
          }
        }
        throw new Error('服务器回复超时');
      },
      async runStoryCloud({url,headers,bodyObj,isClaude,sessionTitle,signal,sid,aiIdx,prefixText,onChunk}){
        if(document.visibilityState==='visible')reportPresence(true);
        const jobId='sj_'+Date.now()+'_'+Math.floor(Math.random()*999);
        const submitBody={...bodyObj};
        const wantStream=!!submitBody.stream;
        const r=await fetch('/api/push/story_run',{
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify({uid:auth.uid,token:auth.token,jobId,url,headers,bodyObj:submitBody,isClaude:!!isClaude,sessionTitle:sessionTitle||'剧情窗口'})
        });
        const d=await r.json();
        if(!r.ok||!d.ok)throw new Error(d.error||'服务器提交失败');

        activeRunJobId=jobId;
        try{localStorage.setItem(PENDING_STORY_KEY,JSON.stringify({jobId,sid:sid||'',aiIdx:Number(aiIdx),prefixText:prefixText||'',ts:Date.now()}));}catch(_){}

        const abortServer=()=>{
          fetch('/api/push/story_abort',{
            method:'POST',
            headers:{'Content-Type':'application/json'},
            body:JSON.stringify({uid:auth.uid,token:auth.token,jobId})
          }).catch(()=>{});
        };
        if(signal)signal.addEventListener('abort',abortServer,{once:true});

        const deadline=Date.now()+600000;
        let lastLen=0,missCnt=0;
        try{
          while(Date.now()<deadline){
            if(signal&&signal.aborted){
              localStorage.removeItem(PENDING_STORY_KEY);
              throw new DOMException('Aborted','AbortError');
            }
            const waitMs=document.visibilityState==='visible'?(wantStream?380:1000):2000;
            await new Promise(res=>setTimeout(res,waitMs));
            if(signal&&signal.aborted){
              localStorage.removeItem(PENDING_STORY_KEY);
              throw new DOMException('Aborted','AbortError');
            }
            let pd=null;
            try{
              const pr=await fetch('/api/push/story_poll',{
                method:'POST',
                headers:{'Content-Type':'application/json'},
                body:JSON.stringify({uid:auth.uid,token:auth.token,jobId,ack:true})
              });
              if(!pr.ok)continue;
              pd=await pr.json();
            }catch(_){continue;}

            if(typeof pd.text==='string'&&pd.text.length>lastLen){
              lastLen=pd.text.length;
              if(typeof onChunk==='function')onChunk(pd.text);
            }
            if(pd.status==='done'){
              localStorage.removeItem(PENDING_STORY_KEY);
              return pd.text||'';
            }
            if(pd.status==='error'){
              localStorage.removeItem(PENDING_STORY_KEY);
              const err=new Error(pd.error||'云端模型生成失败');
              err.partialText=pd.text||'';
              throw err;
            }
            if(pd.status==='aborted'){
              localStorage.removeItem(PENDING_STORY_KEY);
              throw new DOMException('Aborted','AbortError');
            }
            if(pd.status==='missing'){
              missCnt++;
              if(missCnt>=3){
                localStorage.removeItem(PENDING_STORY_KEY);
                throw new Error('云端后台任务丢失或服务器已重启，请重试');
              }
            }
          }
          localStorage.removeItem(PENDING_STORY_KEY);
          throw new Error('服务器等待超时，请重试');
        }finally{
          if(activeRunJobId===jobId)activeRunJobId='';
        }
      },
      async scheduleCalJob(payload){
        const r=await fetch('/api/push/cal_schedule',{
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify({uid:auth.uid,token:auth.token,...(payload||{})})
        });
        return r.json();
      },
      async pullCalGifts(){
        try{
          const r=await fetch('/api/push/cal_pull',{
            method:'POST',
            headers:{'Content-Type':'application/json'},
            body:JSON.stringify({uid:auth.uid,token:auth.token})
          });
          if(!r.ok)return [];
          const d=await r.json();
          return Array.isArray(d.gifts)?d.gifts:[];
        }catch(_){return [];}
      },
      async notifyNow(title,body,cid){
        if(!cfg.enabled)return;
        if(document.visibilityState==='visible')return;
        const reg=await ensureSW();
        const sub=reg&&reg.pushManager?await reg.pushManager.getSubscription():null;
        const r=await fetch('/api/push/notify',{
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify({uid:auth.uid,token:auth.token,subscription:sub?sub.toJSON():null,title,body,cid:cid||''})
        });
        const d=await r.json();
        if(!d.ok)throw new Error(d.error||'发送通知失败');
        return d;
      },
      async scheduleEvent(opts){
        await syncToCloud(true);
        const r=await fetch('/api/push/event/add',{
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify({uid:auth.uid,token:auth.token,...(opts||{})})
        });
        const d=await r.json();
        if(!d.ok)throw new Error(d.error||'保存定时任务失败');
        return d.event;
      },
      async listEvents(appId){
        const r=await fetch('/api/push/event/list',{
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify({uid:auth.uid,token:auth.token,appId:appId||''})
        });
        const d=await r.json();
        if(!d.ok)throw new Error(d.error||'读取定时任务失败');
        return{events:d.events||[],results:d.results||[]};
      },
      async delEvent(id){
        const r=await fetch('/api/push/event/del',{
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify({uid:auth.uid,token:auth.token,id})
        });
        return r.json();
      }
    };

    App.onSave(()=>{
      if(!cfg.enabled)return;
      clearTimeout(syncTimer);
      syncTimer=setTimeout(()=>syncToCloud(false),3000);
    });

    if('serviceWorker' in navigator){
      navigator.serviceWorker.addEventListener('message',e=>{
        if(e.data&&e.data.type==='PUSH_PULL_NOW')pullCloudMessages('');
        else if(e.data&&e.data.type==='PUSH_OPEN_WECHAT')pullCloudMessages(e.data.cid||'');
      });
    }
    document.addEventListener('visibilitychange',()=>{
      const vis=document.visibilityState==='visible';
      reportPresence(vis);
      if(vis)pullCloudMessages('');
    });
    window.addEventListener('focus',()=>{reportPresence(true);pullCloudMessages('');});
    window.addEventListener('pagehide',()=>reportPresence(false));
    window.addEventListener('beforeunload',()=>reportPresence(false));

    setInterval(()=>{
      if(document.visibilityState==='visible'){
        reportPresence(true);
        if(cfg.enabled)pullCloudMessages('');
      }
    },18000);

    await ensureSW();
    if(document.visibilityState==='visible')reportPresence(true);
    const openCid=new URLSearchParams(location.search).get('openWechat')||'';
    if(openCid){try{history.replaceState(null,'','/');}catch(_){}}
    pullCloudMessages(openCid);
  }

  if(window.StoryApp)initPushPlugin();
  else window.addEventListener('StoryAppReady',initPushPlugin,{once:true});
})();
