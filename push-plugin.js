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
    const def={enabled:false,storyCloud:false,intervalMin:45,dndStart:23,dndEnd:8};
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
    let swReg=null,syncTimer=null,lastSig='',pulling=false;

    async function ensureSW(){
      if(!('serviceWorker' in navigator))return null;
      if(swReg)return swReg;
      try{swReg=await navigator.serviceWorker.register('/sw.js');return swReg;}catch(_){return null;}
    }

    function buildSyncPayload(subJson){
      const S=App.getState();
      const ph=(S.sessions||[]).find(x=>x.id===S.phoneLinkedSessionId)||(S.sessions||[])[0];
      const storySummary=((ph&&ph.messages)||[]).slice(-4).map(m=>`${m.role==='user'?'用户':'剧情'}: ${String(m.content||'').slice(0,160)}`).join('\n');
      const contacts=(S.contacts||[]).filter(ct=>ct.proactive).map(ct=>{
        const card=ct.cardId?(S.cards||[]).find(x=>x.id===ct.cardId):null;
        const prompt=card?([card.description,card.personality,card.system_prompt].filter(Boolean).join('\n').slice(0,700)):String(ct.prompt||'').slice(0,700);
        const recentMsgs=((S.chats&&S.chats[ct.id])||[]).filter(m=>!m.isCallEnd&&m.text).slice(-6).map(m=>({role:m.from==='me'?'user':'assistant',content:String(m.text).slice(0,160)}));
        return{id:ct.id,name:ct.name,prompt,recentMsgs};
      });
      const ip=(S.imgProviders||[]).find(p=>p.id===ph?.imgProviderId)||(S.imgProviders||[])[0];
      const sp=(S.storyProviders||[]).find(p=>p.id===ph?.storyProviderId)||(S.storyProviders||[])[0];
      const imgApi=ip?{mode:ip.mode||'images',base:ip.base||'',path:ip.path||'',key:(ip.key||'').trim()||(sp?.key||'').trim(),model:ph?.imgModel||ip.model||'dall-e-3',size:ip.size||'1024x1792'}:null;
      return{
        uid:auth.uid,
        token:auth.token,
        enabled:!!cfg.enabled,
        subscription:subJson||null,
        intervalMin:Number(cfg.intervalMin)||45,
        dndStart:Number(cfg.dndStart??23),
        dndEnd:Number(cfg.dndEnd??8),
        tzOffset:new Date().getTimezoneOffset(),
        ownerName:(S.owner&&S.owner.name)||'我',
        api:{base:S.api?.base||'',path:S.api?.path||'/v1/chat/completions',key:S.api?.key||'',model:S.api?.model||'deepseek-chat'},
        imgApi,
        storySummary,
        contacts
      };
    }

    async function syncToCloud(force){
      if(!cfg.enabled)return;
      const reg=await ensureSW();
      const sub=reg&&reg.pushManager?await reg.pushManager.getSubscription():null;
      if(!sub)return;
      const payload=buildSyncPayload(sub.toJSON());
      const sig=JSON.stringify([payload.intervalMin,payload.dndStart,payload.dndEnd,payload.ownerName,payload.api,payload.imgApi?.model,payload.contacts.map(c=>[c.id,c.name,c.recentMsgs.length]),payload.storySummary.slice(-80)]);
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
        }else if(pd.status==='error'||pd.status==='missing'){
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
            if(!item||!item.text)return;
            let ct=(S.contacts||[]).find(x=>x.id===item.cid||x.name===item.fromName);
            if(!ct){
              const id=item.cid||('c_'+Date.now());
              ct={id,name:item.fromName||'好友',av:String(item.fromName||'友').slice(0,1),voice:S.mm?.voice||'',cardId:null,prompt:'',last:'',proactive:true,voiceReply:false,voiceLang:'zh'};
              S.contacts.unshift(ct);S.chats[id]=[];
            }
            S.chats[ct.id]=S.chats[ct.id]||[];
            if(S.chats[ct.id].some(m=>m.pushId&&m.pushId===item.id))return;
            S.chats[ct.id].push({from:'them',text:item.text,isVoiceReply:!!item.isVoiceReply,voiceLang:item.voiceLang||ct.voiceLang||'zh',ts:item.ts||Date.now(),pushId:item.id});
            ct.last=(item.isVoiceReply?'[语音] ':'')+item.text;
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
              <div style="font-size:11px;color:var(--sub);margin-top:2px;">锁屏/切后台自动收微信、长剧情与日历 3D 惊喜</div>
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
              <b style="color:var(--gold);">主剧情云端后台代跑（切后台/锁屏不断）</b>
              <div style="font-size:11px;color:var(--sub);margin-top:3px;line-height:1.5;">开启后，发送主剧情可立刻切去刷别的软件或锁屏；就算网页被系统挂起，重开时也会自动把服务器写好的剧情补回窗口。</div>
            </div>
            <input type="checkbox" id="ppStoryCloud" ${cfg.storyCloud?'checked':''} style="width:20px;height:20px;accent-color:var(--gold);flex-shrink:0;">
          </label>
        </div>

        <div class="card">
          <div class="ctitle"><b>微信主动推送频率与免打扰</b></div>
          <div style="margin-bottom:9px;">
            <div style="font-size:11.5px;color:var(--sub);margin-bottom:4px;">最短间隔（开启推送后前后台统一按此间隔，不再45秒刷屏）</div>
            <select class="sel" id="ppInt">
              ${[15,30,45,60,90,120,180].map(m=>`<option value="${m}" ${Number(cfg.intervalMin)===m?'selected':''}>每 ${m} 分钟</option>`).join('')}
            </select>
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
        toast(cfg.storyCloud?'已开启主剧情服务器后台代跑':'已切回本地流式模式');
      };

      b.querySelector('#ppSaveCfg').onclick=async()=>{
        cfg.intervalMin=Number(b.querySelector('#ppInt').value)||45;
        cfg.dndStart=Number(b.querySelector('#ppD1').value);
        cfg.dndEnd=Number(b.querySelector('#ppD2').value);
        saveCfg(cfg);
        await syncToCloud(true);
        toast('推送设置已同步到服务器');
      };

      b.querySelector('#ppTestBanner').onclick=async()=>{
        if(!cfg.enabled){toast('请先开启服务器推送');return;}
        toast('已发送测试请求，可切回桌面或锁屏看横幅...');
        try{
          const reg=await ensureSW();
          const sub=reg&&reg.pushManager?await reg.pushManager.getSubscription():null;
          const r=await fetch('/api/push/test',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({uid:auth.uid,token:auth.token,subscription:sub?sub.toJSON():null})});
          const d=await r.json();
          if(!d.ok)alertBox('测试失败',d.expired?'推送订阅已失效，请关闭后重新开启':(d.error||'发送失败'));
          else toast('服务器已发出测试通知！');
        }catch(e){alertBox('测试失败',e.message);}
      };

      b.querySelector('#ppTrigNow').onclick=async()=>{
        if(!cfg.enabled){toast('请先开启服务器推送');return;}
        if(!proList.length){alertBox('还没有开启主动发消息的角色','请先在小手机微信里点开某位好友，点右上角齿轮打开「允许此角色主动发信息」。');return;}
        toast('正在同步配置并请求服务器发一条真实微信...');
        try{
          await syncToCloud(true);
          const r=await fetch('/api/push/trigger',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({uid:auth.uid,token:auth.token})});
          const d=await r.json();
          if(d.ok){
            toast(`服务器已发出【${d.msg?.fromName||'角色'}】的微信！`);
            setTimeout(()=>pullCloudMessages(''),1500);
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
      async sendWechatCloud({cid,fromName,messages,api,isVoice,voiceLang}){
        const jobId='wx_'+Date.now()+'_'+Math.floor(Math.random()*999);
        const r=await fetch('/api/push/wechat_reply',{
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify({uid:auth.uid,token:auth.token,jobId,cid,fromName,messages,api,isVoice:!!isVoice,voiceLang:voiceLang||'zh'})
        });
        const d=await r.json();
        if(!r.ok||!d.ok)throw new Error(d.error||'服务器微信请求失败');

        const deadline=Date.now()+120000;
        while(Date.now()<deadline){
          await new Promise(res=>setTimeout(res,1500));
          try{
            const pr=await fetch('/api/push/story_poll',{
              method:'POST',
              headers:{'Content-Type':'application/json'},
              body:JSON.stringify({uid:auth.uid,token:auth.token,jobId,ack:true})
            });
            if(!pr.ok)continue;
            const pd=await pr.json();
            if(pd.status==='done')return pd.messages||[];
            if(pd.status==='error')throw new Error(pd.error||'服务器回复失败');
          }catch(err){
            if(err.message&&err.message.includes('服务器'))throw err;
          }
        }
        throw new Error('服务器回复超时');
      },
      async runStoryCloud({url,headers,bodyObj,isClaude,sessionTitle,signal,sid,aiIdx,prefixText}){
        const jobId='sj_'+Date.now()+'_'+Math.floor(Math.random()*999);
        const submitBody={...bodyObj,stream:false};
        const r=await fetch('/api/push/story_run',{
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify({uid:auth.uid,token:auth.token,jobId,url,headers,bodyObj:submitBody,isClaude:!!isClaude,sessionTitle:sessionTitle||'剧情窗口'})
        });
        const d=await r.json();
        if(!r.ok||!d.ok)throw new Error(d.error||'服务器提交失败');

        try{localStorage.setItem(PENDING_STORY_KEY,JSON.stringify({jobId,sid:sid||'',aiIdx:Number(aiIdx),prefixText:prefixText||'',ts:Date.now()}));}catch(_){}

        const deadline=Date.now()+600000;
        while(Date.now()<deadline){
          if(signal&&signal.aborted){localStorage.removeItem(PENDING_STORY_KEY);throw new DOMException('Aborted','AbortError');}
          await new Promise(res=>setTimeout(res,2500));
          if(signal&&signal.aborted){localStorage.removeItem(PENDING_STORY_KEY);throw new DOMException('Aborted','AbortError');}
          try{
            const pr=await fetch('/api/push/story_poll',{
              method:'POST',
              headers:{'Content-Type':'application/json'},
              body:JSON.stringify({uid:auth.uid,token:auth.token,jobId,ack:true})
            });
            if(!pr.ok)continue;
            const pd=await pr.json();
            if(pd.status==='done'){localStorage.removeItem(PENDING_STORY_KEY);return pd.text||'';}
            if(pd.status==='error'){localStorage.removeItem(PENDING_STORY_KEY);throw new Error(pd.error||'服务器生成失败');}
          }catch(err){
            if(err.name==='AbortError'||(err.message&&err.message.includes('服务器')))throw err;
          }
        }
        throw new Error('服务器等待超时，请重试');
      },
      async scheduleCalJob(payload){
        const r=await fetch('/api/push/cal_schedule',{
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify({uid:auth.uid,token:auth.token,...(payload||{})})
        });
        return r.json();
      },
      async runCalJobNow(payload){
        const jobId='calnow_'+Date.now()+'_'+Math.floor(Math.random()*999);
        const r=await fetch('/api/push/cal_run_now',{
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify({uid:auth.uid,token:auth.token,jobId,...(payload||{})})
        });
        const d=await r.json();
        if(!r.ok||!d.ok)throw new Error(d.error||'日历后台任务提交失败');
        const deadline=Date.now()+240000;
        while(Date.now()<deadline){
          await new Promise(res=>setTimeout(res,2500));
          const pr=await fetch('/api/push/story_poll',{
            method:'POST',
            headers:{'Content-Type':'application/json'},
            body:JSON.stringify({uid:auth.uid,token:auth.token,jobId,ack:true})
          });
          if(!pr.ok)continue;
          const pd=await pr.json();
          if(pd.status==='done')return pd.gift;
          if(pd.status==='error')throw new Error(pd.error||'日历惊喜生成失败');
        }
        throw new Error('后台生成中，完成后会自动推送并同步到礼盒');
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
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')pullCloudMessages('');});
    window.addEventListener('focus',()=>pullCloudMessages(''));

    await ensureSW();
    const openCid=new URLSearchParams(location.search).get('openWechat')||'';
    if(openCid){try{history.replaceState(null,'','/');}catch(_){}}
    pullCloudMessages(openCid);
  }

  if(window.StoryApp)initPushPlugin();
  else window.addEventListener('StoryAppReady',initPushPlugin,{once:true});
})();
