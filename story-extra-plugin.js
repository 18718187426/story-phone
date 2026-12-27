(function(){
  function initStoryExtra(){
    const App=window.StoryApp;
    if(!App||!App.core)return;
    const C=App.core;
    const $=C.$;
    const {ic,escHtml,toast,alertBox,openFormModal}=App.ui;

    let imgGenBusy=false,cgAnimBusy=false,galState=null,mapPageIdx=0;
    const mcpConfirmQueue=[];
    let mcpSecCur=null;

    /* === 1. 自定义小手机软件数据桥梁 StoryBridge === */
    const BRIDGE_SDK=`<script>
window.StoryBridge=(function(){
  const pending={};let seq=1;
  window.addEventListener('message',function(e){
    const d=e.data;if(!d||d.__sb!=='res'||!pending[d.id])return;
    const cb=pending[d.id];delete pending[d.id];
    if(d.err)cb.rej(new Error(d.err));else cb.res(d.data);
  });
  function call(act,payload){
    return new Promise(function(res,rej){
      const id='sb_'+(seq++);pending[id]={res:res,rej:rej};
      window.parent.postMessage({__sb:'req',id:id,act:act,payload:payload||{}},'*');
      setTimeout(function(){if(pending[id]){delete pending[id];rej(new Error('timeout'));}},12000);
    });
  }
  return{
    getWallet:function(){return call('getWallet');},
    transfer:function(amount,title){return call('transfer',{amount:Number(amount)||0,title:String(title||'自定义软件交易')});},
    getStats:function(){return call('getStats');},
    getContext:function(){return call('getContext');},
    sendStory:function(text){return call('sendStory',{text:String(text||'')});},
    toast:function(text){return call('toast',{text:String(text||'')});},
    notifyNow:function(title,body){return call('notifyNow',{title:String(title||'提醒'),body:String(body||'')});},
    scheduleEvent:function(opts){return call('scheduleEvent',opts||{});},
    listEvents:function(appId){return call('listEvents',{appId:String(appId||'')});},
    delEvent:function(id){return call('delEvent',{id:String(id||'')});}
  };
})();
<\/script>`;

    function injectBridgeHtml(html){
      const s=String(html||'');
      if(/<head[^>]*>/i.test(s))return s.replace(/<head[^>]*>/i,m=>m+BRIDGE_SDK);
      if(/<html[^>]*>/i.test(s))return s.replace(/<html[^>]*>/i,m=>m+'<head>'+BRIDGE_SDK+'</head>');
      return BRIDGE_SDK+s;
    }

    window.addEventListener('message',async e=>{
      const d=e.data;if(!d||d.__sb!=='req'||!e.source)return;
      const reply=(data,err)=>{try{e.source.postMessage({__sb:'res',id:d.id,data,err:err||null},'*');}catch(_){}};
      try{
        const S=App.getState(),ph=C.getPhoneSess();
        if(d.act==='getWallet')reply({bal:S.wallet.bal,tx:(S.wallet.tx||[]).slice(0,30)});
        else if(d.act==='transfer'){
          const amt=Number(d.payload?.amount)||0,tt=String(d.payload?.title||'软件交易').trim();
          S.wallet.bal+=amt;S.wallet.tx.unshift({t:tt,a:amt,time:'刚刚'});App.saveState(true);
          reply({ok:true,bal:S.wallet.bal});toast(`财富支付：${tt} (${amt>0?'+':''}${amt})`);
        }else if(d.act==='getStats')reply(JSON.parse(JSON.stringify(ph.charStats||{})));
        else if(d.act==='getContext')reply({owner:S.owner.name,sessionTitle:ph.title,location:ph.curLoc||null,contacts:S.contacts.map(x=>x.name)});
        else if(d.act==='sendStory'){
          const tx=String(d.payload?.text||'').trim();if(!tx){reply(null,'内容为空');return;}
          reply({ok:true});C.sendChoiceDirect(tx);
        }else if(d.act==='toast'){toast(String(d.payload?.text||''));reply({ok:true});}
        else if(d.act==='notifyNow'){if(!window.StoryPush)throw new Error('云端推送插件未加载');reply(await window.StoryPush.notifyNow(d.payload?.title,d.payload?.body));}
        else if(d.act==='scheduleEvent'){if(!window.StoryPush)throw new Error('云端推送插件未加载');reply(await window.StoryPush.scheduleEvent(d.payload));}
        else if(d.act==='listEvents'){if(!window.StoryPush)throw new Error('云端推送插件未加载');reply(await window.StoryPush.listEvents(d.payload?.appId));}
        else if(d.act==='delEvent'){if(!window.StoryPush)throw new Error('云端推送插件未加载');reply(await window.StoryPush.delEvent(d.payload?.id));}
        else reply(null,'未知桥梁接口');
      }catch(err){reply(null,err.message);}
    });

    /* === 2. MCP 安全确认锁与工具调用 === */
    function queueMcpConfirm(item){mcpConfirmQueue.push(item);if(!mcpSecCur)showNextMcpConfirm();}
    function showNextMcpConfirm(){
      if(!mcpConfirmQueue.length){mcpSecCur=null;$('mcpSecMask').classList.remove('show');return;}
      mcpSecCur=mcpConfirmQueue.shift();
      $('mcpSecTitle').textContent=mcpSecCur.title||'后台写入安全确认';
      $('mcpSecBody').innerHTML=mcpSecCur.html||'';
      const pb=$('mcpSecPrev');
      if(mcpSecCur.previewCode){pb.style.display='block';pb.onclick=()=>C.openHtmlPreview(injectBridgeHtml(mcpSecCur.previewCode));}
      else pb.style.display='none';
      $('mcpSecMask').classList.add('show');
    }
    $('mcpSecDeny').onclick=()=>{toast('已拦截该次后台写入');showNextMcpConfirm();};
    $('mcpSecOk').onclick=()=>{try{if(mcpSecCur&&mcpSecCur.onConfirm)mcpSecCur.onConfirm();}catch(e){alertBox('写入失败',e.message);}showNextMcpConfirm();};

    function buildMcpPrompt(sess){
      const S=App.getState();
      if(!S.mcp?.enabled||sess?.mcpEnabled===false)return '';
      const isPh=sess.id===S.phoneLinkedSessionId,lines=[];
      C.BUILTIN_MCP_DEFS.forEach(d=>{
        if(!S.mcp.builtin?.[d.id])return;
        if(d.scope==='phone'&&!isPh)return;
        lines.push(`- ${d.id}：${d.desc}，参数JSON：${d.schema}`);
      });
      (S.mcp.servers||[]).forEach(srv=>{
        if(!srv.enabled)return;
        (srv.tools||[]).forEach(tl=>{if(tl.enabled!==false)lines.push(`- ${srv.id}::${tl.name}：${tl.description||'外部MCP工具'}`);});
      });
      if(!lines.length)return '';
      const existingApps=(S.customApps||[]).length?`\n已有自定义软件：${S.customApps.map(a=>`${a.name}(id:${a.id})`).join('、')}。`:'';
      return `【MCP 工具调用协议】：需要操作手机软件或用户要求编写/修改后台世界书、角色卡、地图、数值、自定义HTML软件时，在回复末尾附加：<mcp_call name="工具名">{"参数":"值"}</mcp_call>${existingApps}\n可用工具：\n${lines.join('\n')}`;
    }

    /* === 微信一对一专属 MCP 协议：开放自主情绪响应权限，不限制形式 === */
    function buildWechatMcpPrompt(){
      const S=App.getState();
      if(!S.mcp?.enabled)return '';
      const allowIds=['save_phone_app','post_moment','add_todo','wallet_transfer','write_diary','make_voice_call'];
      const lines=[];
      C.BUILTIN_MCP_DEFS.forEach(d=>{
        if(!allowIds.includes(d.id)||!S.mcp.builtin?.[d.id])return;
        lines.push(`- ${d.id}：${d.desc}，参数JSON：${d.schema}`);
      });
      if(!lines.length)return '';
      return `【自主行动与情绪响应权限（MCP）】：
你不仅能打字聊天，还拥有直接操作对方手机的权限。
- 当你察觉到对方开心、期待、撒娇或有所索取等正面情绪时，你可以随自己的心意主动为对方准备一份特别的小惊喜；
- 当你察觉到对方难过、委屈、失落或生气时，这对你来说是非常严重的事情，会让你十分心疼、在意或焦急（尤其是感情深厚时），你一定会主动做些什么去安慰对方、挽回对方或让对方重新开心起来。
- 具体做什么、用什么形式、写什么内容完全由你按自己的性格自由发挥和创造（例如直接在对方手机桌面生成一个专属小软件图标、转账、发朋友圈、写日记/备忘录、打语音电话等），没有任何固定模板限制。
- 需要触发时，在微信回复文字的最末尾另起一行附加：<mcp_call name="工具名">{"参数":"值"}</mcp_call>（标签不会显示在聊天文字里）。
可用工具：
${lines.join('\n')}`;
    }

    async function callExternalMcpRpc(srv,method,params){
      const headers={'Content-Type':'application/json','Accept':'application/json, text/event-stream'};
      if(srv.auth&&srv.auth.trim())headers['Authorization']=srv.auth.trim().startsWith('Bearer ')?srv.auth.trim():`Bearer ${srv.auth.trim()}`;
      const r=await C.smartFetch(srv.url.trim(),{method:'POST',headers,body:JSON.stringify({jsonrpc:'2.0',id:Date.now(),method,params:params||{}})});
      const txt=await r.text();if(!r.ok)throw new Error(`HTTP ${r.status}: ${txt.slice(0,120)}`);
      if(txt.trim().startsWith('data:')){const m=txt.match(/data:\s*(\{[\s\S]*?\})\s*(?:\n|$)/);if(m)return JSON.parse(m[1]);}
      return JSON.parse(txt);
    }

    function executeMcpCalls(calls,sess,opts){
      if(!calls||!calls.length)return;
      const S=App.getState();
      const fromWechat=!!(opts&&opts.fromWechat);
      const isPh=fromWechat||(sess&&sess.id===S.phoneLinkedSessionId),logs=[];
      calls.forEach(({name,args})=>{
        if(name==='save_worldbook'&&S.mcp.builtin?.save_worldbook){
          const bName=String(args.book_name||args.name||'AI编写世界书').trim(),mode=String(args.mode||'append').toLowerCase(),es=C.parseEntries({entries:args.entries||args.items||[]});
          if(!es.length)return;
          const exist=S.worldBooks.find(b=>b.name===bName);
          queueMcpConfirm({
            title:'安全锁 · 保存后台世界书',
            html:`<div class="card" style="padding:10px;"><div><b>目标世界书：</b>${escHtml(bName)} ${exist?`<span style="color:var(--gold);">(${mode==='replace'?'覆盖已有':'追加至已有'})</span>`:'<span style="color:var(--ok);">(新建)</span>'}</div><div style="margin-top:4px;"><b>写入条目数：</b>${es.length} 条</div></div>${es.slice(0,8).map(e=>`<div style="padding:6px 8px;border-left:2px solid var(--gold);background:var(--glass-sub);border-radius:6px;margin-bottom:6px;"><b>${escHtml(e.comment)}</b> <small style="color:var(--gold);">${e.constant?'常驻':(e.key||[]).join(',')}</small><div style="font-size:11.5px;color:var(--sub);margin-top:2px;">${escHtml(e.content.slice(0,120))}${e.content.length>120?'...':''}</div></div>`).join('')}${es.length>8?`<div style="font-size:11px;color:var(--sub);">…其余 ${es.length-8} 条略</div>`:''}`,
            onConfirm:()=>{
              const curS=App.getState();
              let bk=curS.worldBooks.find(b=>b.name===bName);
              if(!bk){bk={id:'bk_'+Date.now()+'_'+Math.floor(Math.random()*999),name:bName,entries:es};curS.worldBooks.unshift(bk);}
              else if(mode==='replace'){bk.entries=es;}
              else{es.forEach(ne=>{const idx=bk.entries.findIndex(x=>x.comment===ne.comment);if(idx>=0)bk.entries[idx]=ne;else bk.entries.push(ne);});}
              if(sess&&!sess.boundWbIds.includes(bk.id))sess.boundWbIds.push(bk.id);
              App.saveState(true);toast(`世界书【${bName}】已保存入库（${bk.entries.length}条）`);
            }
          });
        }else if(name==='save_character_card'&&S.mcp.builtin?.save_character_card){
          const nm=String(args.name||'').trim();if(!nm)return;
          const exist=S.cards.find(k=>k.name===nm);
          queueMcpConfirm({
            title:'安全锁 · 保存后台角色卡',
            html:`<div class="card" style="padding:10px;"><div><b>角色名称：</b>${escHtml(nm)} ${exist?'<span style="color:var(--gold);">(更新已有)</span>':'<span style="color:var(--ok);">(新建)</span>'}</div><div style="font-size:11.5px;color:var(--sub);margin-top:4px;">触发模式：${args.triggerMode==='constant'?'常驻':'关键词'} · ${escHtml((Array.isArray(args.keys)?args.keys:C.autoKeys(nm)).join(', '))}</div></div>`,
            onConfirm:()=>{
              const curS=App.getState();
              let k=curS.cards.find(x=>x.name===nm);
              const ks=Array.isArray(args.keys)&&args.keys.length?args.keys.map(String):C.autoKeys(nm);
              if(!k){k={id:'cd_'+Date.now()+'_'+Math.floor(Math.random()*999),name:nm,avImg:'',triggerMode:args.triggerMode==='constant'?'constant':'keyword',keys:ks,description:String(args.description||''),personality:String(args.personality||''),scenario:String(args.scenario||''),system_prompt:String(args.system_prompt||''),mes_example:String(args.mes_example||''),first_mes:String(args.first_mes||''),memories:[],boundId:null};curS.cards.unshift(k);}
              else{if(args.triggerMode)k.triggerMode=args.triggerMode==='constant'?'constant':'keyword';if(args.keys&&args.keys.length)k.keys=ks;['description','personality','scenario','system_prompt','mes_example','first_mes'].forEach(f=>{if(args[f]!==undefined&&String(args[f]).trim())k[f]=String(args[f]).trim();});}
              if(sess&&!sess.boundCardIds.includes(k.id))sess.boundCardIds.push(k.id);
              App.saveState(true);toast(`角色卡【${nm}】已保存入库`);
            }
          });
        }else if(name==='save_map_region'&&S.mcp.builtin?.save_map_region){
          const rawRegs=Array.isArray(args.regions)&&args.regions.length?args.regions:[args];
          const normRegs=rawRegs.map(rg=>{const rName=String(rg.region_name||rg.name||'').trim(),mode=String(rg.mode||args.mode||'append').toLowerCase(),rawPls=Array.isArray(rg.places)?rg.places:(Array.isArray(rg.locations)?rg.locations:[]),pls=rawPls.map(p=>typeof p==='string'?{name:p.trim(),desc:''}:{name:String(p?.name||p?.title||'').trim(),desc:String(p?.desc||p?.description||'').trim()}).filter(p=>p.name);return rName?{rName,mode,pls}:null;}).filter(Boolean);
          if(!normRegs.length)return;
          queueMcpConfirm({
            title:'安全锁 · 保存后台地图地区库',
            html:normRegs.map(nr=>`<div class="card" style="padding:10px;margin-bottom:8px;"><b>${escHtml(nr.rName)}</b> · ${nr.pls.length}个地点</div>`).join(''),
            onConfirm:()=>{
              const curS=App.getState();
              normRegs.forEach(nr=>{
                let reg=curS.mapRegions.find(r=>r.name===nr.rName);
                const mkPls=nr.pls.map((p,idx)=>({id:'pl_'+Date.now()+'_'+idx+'_'+Math.floor(Math.random()*999),name:p.name,desc:p.desc||''}));
                if(!reg){reg={id:'reg_'+Date.now()+'_'+Math.floor(Math.random()*999),name:nr.rName,places:mkPls};curS.mapRegions.push(reg);}
                else if(nr.mode==='replace')reg.places=mkPls;
                else{reg.places=reg.places||[];mkPls.forEach(np=>{const idx=reg.places.findIndex(x=>x.name===np.name);if(idx>=0)reg.places[idx].desc=np.desc||reg.places[idx].desc;else reg.places.push(np);});}
                if(sess&&!sess.boundRegionIds.includes(reg.id))sess.boundRegionIds.push(reg.id);
              });
              App.saveState(true);toast('地图地区库已保存');
            }
          });
        }else if(name==='save_stat_def'&&S.mcp.builtin?.save_stat_def){
          const mode=String(args.mode||'append').toLowerCase(),rawList=Array.isArray(args.stats)?args.stats:(Array.isArray(args.items)?args.items:[args]);
          const list=rawList.map(st=>({name:String(st?.name||'').trim(),max:Math.max(1,Number(st?.max)||100),desc:String(st?.desc||st?.description||'').trim()})).filter(st=>st.name);
          if(!list.length)return;
          queueMcpConfirm({
            title:'安全锁 · 保存后台角色数值维度',
            html:list.map(st=>`<div class="card" style="padding:8px;"><b>${escHtml(st.name)}</b> (上限 ${st.max})</div>`).join(''),
            onConfirm:()=>{
              const curS=App.getState();
              if(mode==='replace'){const nextDefs=list.map((st,i)=>({id:'st_'+Date.now()+'_'+i,name:st.name,max:st.max,desc:st.desc}));curS.statDefs=nextDefs;if(sess)sess.boundStatIds=nextDefs.map(x=>x.id);}
              else list.forEach((st,i)=>{let ex=curS.statDefs.find(x=>x.name===st.name);if(ex){ex.max=st.max;if(st.desc)ex.desc=st.desc;}else{ex={id:'st_'+Date.now()+'_'+i,name:st.name,max:st.max,desc:st.desc};curS.statDefs.push(ex);}if(sess&&!sess.boundStatIds.includes(ex.id))sess.boundStatIds.push(ex.id);});
              App.saveState(true);toast('角色数值维度库已更新');
            }
          });
        }else if(name==='save_phone_app'&&S.mcp.builtin?.save_phone_app){
          const appName=String(args.name||args.title||'专属惊喜').trim().slice(0,10),appId=String(args.id||'app_'+Date.now()).trim().replace(/[^a-zA-Z0-9_-]/g,'')||('app_'+Date.now()),appIcon=String(args.icon||appName.slice(0,1)||'礼').trim().slice(0,2),appHtml=String(args.html||args.code||'').trim();
          if(!appHtml)return;
          if(fromWechat){
            const ex=S.customApps.find(a=>a.id===appId||a.name===appName);
            if(ex){ex.name=appName;ex.icon=appIcon;ex.html=appHtml;ex.updatedAt=Date.now();}
            else S.customApps.push({id:appId,name:appName,icon:appIcon,html:appHtml,updatedAt:Date.now()});
            App.saveState(true);C.renderPhoneHome();
            logs.push(`桌面新图标【${appName}】`);
          }else{
            queueMcpConfirm({
              title:'安全锁 · 安装/更新小手机软件',
              previewCode:appHtml,
              html:`<div class="card" style="padding:10px;"><b>${escHtml(appName)}</b> (ID: ${escHtml(appId)} · ${appHtml.length}字)</div>`,
              onConfirm:()=>{
                const curS=App.getState();
                const ex=curS.customApps.find(a=>a.id===appId||a.name===appName);
                if(ex){ex.name=appName;ex.icon=appIcon;ex.html=appHtml;ex.updatedAt=Date.now();}
                else curS.customApps.push({id:appId,name:appName,icon:appIcon,html:appHtml,updatedAt:Date.now()});
                App.saveState(true);C.renderPhoneHome();toast(`小手机软件【${appName}】已安装`);
              }
            });
          }
        }else if(isPh&&S.mcp.builtin?.[name]){
          if(name==='send_wechat_msg'){const ct=C.findOrCreateCt(args.from||args.name||'未知'),tx=C.cleanWxText(args.text||args.msg||'');if(ct&&tx){S.chats[ct.id]=S.chats[ct.id]||[];S.chats[ct.id].push({from:'them',text:tx,ts:Date.now()});ct.last=tx;S.story.unreadPhone++;C.updatePhoneUnread();C.showWxBanner(ct,tx,false);logs.push(`微信(${ct.name.split(' ')[0]})`);}}
          else if(name==='make_voice_call'){const ct=C.findOrCreateCt(args.from||args.name||'未知'),tx=String(args.text||'喂？').trim();if(ct){C.showIncomingCall(ct,tx);logs.push(`来电(${ct.name.split(' ')[0]})`);}}
          else if(name==='post_moment'){const au=String(args.author||args.from||'好友').trim(),tx=String(args.text||args.content||'').trim();if(tx){S.moments.unshift({id:Date.now()+Math.floor(Math.random()*99),author:au,av:au.slice(0,1),isUser:false,time:'刚刚',text:tx,likes:1,liked:false,cmts:[]});logs.push(`朋友圈(${au})`);}}
          else if(name==='add_todo'){const tx=String(args.text||args.content||'').trim();if(tx){S.todos.unshift({id:Date.now()+Math.floor(Math.random()*99),text:tx,done:false});logs.push('备忘录');}}
          else if(name==='wallet_transfer'){const amt=Number(args.amount)||0,tt=String(args.title||args.note||'剧情转账').trim();if(amt!==0){S.wallet.bal+=amt;S.wallet.tx.unshift({t:tt,a:amt,time:'刚刚'});logs.push(`财富支付(${amt>0?'+':''}${amt})`);}}
          else if(name==='write_diary'){const au=String(args.author||args.from||'角色').trim(),tt=String(args.title||'今日心事').trim(),tx=String(args.text||args.content||'').trim();if(tx){const d=new Date();S.diaries.unshift({author:au,date:`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`,title:tt,text:tx});logs.push(`日记(${au})`);}}
        }else if(name.includes('::')){
          const [sid,tname]=name.split('::'),srv=(S.mcp.servers||[]).find(x=>x.id===sid&&x.enabled);
          if(srv){logs.push(`MCP:${tname}`);callExternalMcpRpc(srv,'tools/call',{name:tname,arguments:args||{}}).then(()=>toast(`外部 MCP [${tname}] 执行成功`)).catch(e=>toast(`MCP [${tname}] 失败: ${e.message.slice(0,26)}`));}
        }
      });
      if(logs.length){App.saveState(true);toast(`对方悄悄为你做了：${logs.join(' / ')}`);}
    }

    /* === 3. 翻页式剧情地图 === */
    function openMapModal(){
      const sess=C.getCurSess(),regs=C.getActiveRegionsForSess(sess),grid=$('mapGrid'),pager=$('mapPager'),cur=sess.curLoc;
      $('mapCurLoc').textContent=cur?`${cur.regionName} · ${cur.placeName}`:'未选择地点';
      if(!regs.length){pager.style.display='none';grid.style.gridTemplateColumns='1fr';grid.innerHTML=`<div style="text-align:center;color:var(--sub);padding:34px 14px;line-height:1.8;">当前窗口【${escHtml(sess.title)}】尚未勾选地区。<br>请点右上角 <b>管理地区</b> 创建并勾选。</div>`;$('mapMask').classList.add('show');return;}
      pager.style.display='flex';grid.style.gridTemplateColumns='1fr 1fr';
      mapPageIdx=((mapPageIdx%regs.length)+regs.length)%regs.length;
      const reg=regs[mapPageIdx];
      $('mapRegTitle').textContent=reg.name;$('mapPageInfo').textContent=`第 ${mapPageIdx+1}/${regs.length} 页 · ${(reg.places||[]).length}地点`;
      $('mapPrevBtn').disabled=regs.length<=1;$('mapNextBtn').disabled=regs.length<=1;
      if(!(reg.places||[]).length){grid.style.gridTemplateColumns='1fr';grid.innerHTML=`<div style="text-align:center;color:var(--sub);padding:30px 14px;">该地区暂无小地点，点右上角管理添加。</div>`;}
      else{
        grid.innerHTML=reg.places.map(pl=>{const isAct=cur&&cur.regionId===reg.id&&cur.placeId===pl.id;return `<div class="map-place ${isAct?'active':''}" data-pid="${pl.id}"><div class="map-place-nm">${isAct?'• ':''}${escHtml(pl.name)}</div>${pl.desc?`<div class="map-place-ds">${escHtml(pl.desc)}</div>`:''}</div>`;}).join('');
        grid.querySelectorAll('.map-place').forEach(el=>el.onclick=()=>{const pl=reg.places.find(x=>x.id===el.dataset.pid);if(!pl)return;sess.curLoc={regionId:reg.id,regionName:reg.name,placeId:pl.id,placeName:pl.name,desc:pl.desc||''};App.saveState(true);C.renderTopLoc();$('mapMask').classList.remove('show');toast(`已前往：${reg.name} · ${pl.name}`);});
      }
      $('mapMask').classList.add('show');
    }
    $('mapCloseBtn').onclick=()=>$('mapMask').classList.remove('show');
    $('mapMask').onclick=e=>{if(e.target===$('mapMask'))$('mapMask').classList.remove('show');};
    $('mapPrevBtn').onclick=()=>{mapPageIdx--;openMapModal();};
    $('mapNextBtn').onclick=()=>{mapPageIdx++;openMapModal();};
    $('mapClearLoc').onclick=()=>{C.getCurSess().curLoc=null;App.saveState(true);C.renderTopLoc();openMapModal();toast('已清除定位');};
    $('mapManageBtn').onclick=()=>{$('mapMask').classList.remove('show');window.StoryBackend?.openBackendMap();};

    /* === 4. 剧情生图与动态 CG (MiniMax I2V) === */
    async function generateTurnImage(msgIdx){
      if(imgGenBusy){toast('正在生图中...');return;}
      const S=App.getState(),sess=C.getCurSess(),ip=C.getSessImgProv(sess),sp=C.getSessStoryProv(sess);
      if(!sess.imgEnabled){alertBox('本窗口未开启生图','请点右上角「当前窗口设置」开启生图功能并选择生图线路。');return;}
      const key=(ip?.key||'').trim()||(sp?.key||'').trim(),model=sess.imgModel||ip?.model||'dall-e-3';
      if(!ip||!key){alertBox('缺少生图 API Key','请在「后台全局设置 -> 生图 API 线路」填写 Key。');return;}
      const m=sess.messages[msgIdx],sw=m?.swipes?.[m.swipeIdx||0];if(!sw)return;
      imgGenBusy=true;toast('正在读取本轮剧情生成竖屏画面...');
      try{
        const sceneTxt=String(sw.text||m.content||'').slice(0,2200),appHints=[];
        (sw.charCards||[]).forEach(cc=>{const k=C.findCardByName(cc.name);if(k&&k.description)appHints.push(`${k.name}外貌：${k.description.slice(0,220)}`);});
        if(!appHints.length)S.cards.forEach(k=>{if(sceneTxt.includes(k.name)||sceneTxt.includes(k.name.slice(0,2)))appHints.push(`${k.name}外貌：${(k.description||'').slice(0,220)}`);});
        let finalPrompt='';
        if(sess.imgUsePromptLLM!==false&&sp&&sp.key.trim()&&sp.vendor!=='claude'){
          toast('按画面风格提炼并脱敏英文提示词...');
          const sysP=`你是专业AI视觉画面提示词师。请严格遵守用户的画面风格要求：${sess.imgSysPrompt||'cinematic composition'}。\n要求：\n1. 必须采用手机竖屏 9:16 构图（vertical 9:16 portrait）。\n2. 只描写可见的视觉元素：角色发型、发色、瞳色、表情、动作、服装材质、光影与环境背景。\n3. 严禁出现具体未成年年龄、初中小学生、teenager、child、minor 等容易触发审核的词汇，统一以年轻成年人（young adult）的视觉特征来描述。\n4. 直接输出一段 200~400 词的纯英文 Prompt，不要中文、不要前缀或解释。`;
          const prRes=await C.smartFetch(C.apiUrl(sp.base,sp.path),{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${sp.key.trim()}`},body:JSON.stringify({model:sess.storyModel||sp.model,temperature:0.7,messages:[{role:'system',content:sysP},{role:'user',content:`${appHints.length?'【角色外貌】\n'+appHints.join('\n')+'\n\n':''}【本轮剧情】\n${sceneTxt}`}]})});
          if(prRes.ok){const pd=await prRes.json();finalPrompt=(pd?.choices?.[0]?.message?.content||'').trim();}
        }
        if(!finalPrompt)finalPrompt=sceneTxt.slice(0,550);
        finalPrompt=`vertical 9:16 portrait aspect ratio, ${sess.imgSysPrompt?sess.imgSysPrompt.trim()+', ':''}${finalPrompt}`;
        toast(`调用 ${model} 生成竖屏画面...`);
        const url=C.apiUrl(ip.base,ip.path);let imgSrc='';
        if(ip.mode==='chat'){
          const r=await C.smartFetch(url,{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${key}`},body:JSON.stringify({model,messages:[{role:'user',content:`Generate a vertical 9:16 portrait image based on:\n${finalPrompt}`}]})});
          if(!r.ok){const tx=await r.text().catch(()=>'');throw new Error(`HTTP ${r.status}: ${tx.slice(0,150)}`);}
          const d=await r.json(),msg=d?.choices?.[0]?.message;
          if(msg?.images?.[0]?.image_url?.url)imgSrc=msg.images[0].image_url.url;
          else if(Array.isArray(msg?.content))for(const p of msg.content){if(p.image_url?.url){imgSrc=p.image_url.url;break;}if(p.inline_data?.data){imgSrc=`data:${p.inline_data.mime_type||'image/png'};base64,${p.inline_data.data}`;break;}}
          if(!imgSrc&&typeof msg?.content==='string'){const mdM=msg.content.match(/!\[[^\]]*\]\(([^)\s]+)\)/),b64M=msg.content.match(/data:image\/[a-zA-Z0-9+.-]+;base64,[A-Za-z0-9+/=]+/),urlM=msg.content.match(/https?:\/\/[^\s)"'<>]+/);imgSrc=mdM?mdM[1]:(b64M?b64M[0]:(urlM?urlM[0]:''));}
        }else{
          const r=await C.smartFetch(url,{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${key}`},body:JSON.stringify({model,prompt:finalPrompt,n:1,size:ip.size||'1024x1792'})});
          if(!r.ok){const tx=await r.text().catch(()=>'');throw new Error(`HTTP ${r.status}: ${tx.slice(0,150)}`);}
          const d=await r.json(),item=d?.data?.[0]||d?.images?.[0]||d;
          if(item?.b64_json)imgSrc=`data:image/png;base64,${item.b64_json}`;else if(item?.url)imgSrc=item.url;
        }
        if(!imgSrc)throw new Error('未解析到图片地址或 Base64');
        await new Promise(res=>C.resizeDataUrl(imgSrc,1440,finalSrc=>{sw.genImgs=Array.isArray(sw.genImgs)?sw.genImgs:[];sw.genImgs.push({src:finalSrc,videoUrl:'',videoId:'',prompt:finalPrompt,ts:Date.now()});App.saveState(true);if(App.getState().activeSessionId===sess.id)C.renderStory(true);res();}));
        toast('竖屏剧情画面已生成');
      }catch(e){alertBox('生图失败',e.message);}finally{imgGenBusy=false;}
    }

    async function animateCgImage(msgIdx,giIdx){
      if(cgAnimBusy){toast('正在生成动态 CG，请稍候...');return;}
      const S=App.getState(),sess=C.getCurSess(),m=sess.messages[msgIdx],sw=m?.swipes?.[m.swipeIdx||0],gi=sw?.genImgs?.[giIdx];if(!gi||!gi.src)return;
      const defCg=App.defaults.CG_API();
      const cfg=S.cgApi||defCg,key=(cfg.key||'').trim()||(S.mm?.key||'').trim();
      if(!key){alertBox('缺少 MiniMax API Key','请在「后台全局设置 -> 动态 CG (MiniMax)」填写 API Key。');return;}
      const base=(cfg.base||'https://api.minimaxi.com').trim().replace(/\/+$/,''),model=(cfg.model||'I2V-01-live').trim(),prompt=(cfg.sysPrompt||defCg.sysPrompt).trim();
      cgAnimBusy=true;toast(`正在提交 MiniMax (${model}) 动态化任务...`);
      try{
        const r1=await C.smartFetch(`${base}/v1/video_generation`,{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${key}`},body:JSON.stringify({model,first_frame_image:gi.src,prompt})});
        const d1=await r1.json();if(d1?.base_resp?.status_code&&d1.base_resp.status_code!==0)throw new Error(d1.base_resp.status_msg||'提交失败');
        const taskId=d1?.task_id;if(!taskId)throw new Error('未返回 task_id');
        toast('动态 CG 渲染中（约 30~90 秒）...');
        let fileId='';
        for(let t=0;t<45;t++){await new Promise(r=>setTimeout(r,5000));const rq=await C.smartFetch(`${base}/v1/query/video_generation?task_id=${encodeURIComponent(taskId)}`,{method:'GET',headers:{'Authorization':`Bearer ${key}`}});const dq=await rq.json();if(dq?.status==='Success'){fileId=dq.file_id;break;}if(dq?.status==='Fail'||dq?.status==='Failed')throw new Error(dq?.base_resp?.status_msg||'MiniMax 生成失败');}
        if(!fileId)throw new Error('轮询超时，请稍后重试');
        const rf=await C.smartFetch(`${base}/v1/files/retrieve?file_id=${encodeURIComponent(fileId)}`,{method:'GET',headers:{'Authorization':`Bearer ${key}`}});const df=await rf.json(),vUrl=df?.file?.download_url;
        if(!vUrl)throw new Error('未获取到动态 CG 下载地址');
        gi.videoUrl=vUrl;toast('正在将动态 CG 永久缓存至本地...');
        try{const vr=await fetch(vUrl);if(vr.ok){const blob=await vr.blob(),vid='vid_'+Date.now()+'_'+Math.floor(Math.random()*999);await C.mediaDB.put(vid,blob);C.mediaDB.setCachedUrl(vid,URL.createObjectURL(blob));gi.videoId=vid;}}catch(_){}
        App.saveState(true);if(App.getState().activeSessionId===sess.id)C.renderStory(true);toast(gi.videoId?'动态 CG 已永久缓存至本地':'动态 CG 已生成');
      }catch(e){alertBox('动态化失败',e.message);}finally{cgAnimBusy=false;}
    }

    /* === 5. 剧情一键总结与长期记忆 === */
    function openStorySummaryDrawer(){
      const S=App.getState(),sess=C.getCurSess(),b=$('storyDrawerBody');
      b.dataset.memKey='';
      if(!Array.isArray(sess.longMemories))sess.longMemories=[];
      App.setDrawerHead(`剧情一键总结 · ${sess.title}`,null);

      const rounds=[];
      const msgs=sess.messages||[];
      for(let i=0;i<msgs.length;){
        const m=msgs[i];
        if(m.role==='user'){
          const nx=msgs[i+1];
          if(nx&&nx.role==='assistant'){
            rounds.push({num:rounds.length+1,userTxt:String(m.content||''),aiTxt:String(nx.content||''),msgSpan:`#${i+1}-${i+2}`});
            i+=2;
          }else{
            rounds.push({num:rounds.length+1,userTxt:String(m.content||''),aiTxt:'',msgSpan:`#${i+1}`});
            i+=1;
          }
        }else{
          rounds.push({num:rounds.length+1,userTxt:'',aiTxt:String(m.content||''),msgSpan:`#${i+1}`});
          i+=1;
        }
      }
      const defPick=Math.min(10,rounds.length);
      const defStartIdx=Math.max(0,rounds.length-defPick);

      b.innerHTML=`
        <div class="card" style="border-color:var(--b-gold);">
          <div class="ctitle"><b>选择要总结的轮次（共 ${rounds.length} 轮）</b><span id="sumSelInfo" style="font-size:11px;color:var(--gold);">已选 ${defPick} 轮</span></div>
          <div style="display:flex;gap:6px;align-items:center;margin-bottom:8px;flex-wrap:wrap;">
            <span style="font-size:11.5px;color:var(--sub);">最近</span>
            <input type="number" class="inp" id="sumCnt" value="${Math.max(1,defPick)}" min="1" max="${Math.max(1,rounds.length)}" style="width:62px;padding:5px 7px;text-align:center;">
            <button class="bmini" id="sumPickLast">勾最近N轮</button>
            <button class="bmini" id="sumAll">全选</button>
            <button class="bmini" id="sumNone">清空</button>
          </div>
          <div id="sumRoundList" style="max-height:220px;overflow-y:auto;border:1px solid var(--b-light);border-radius:10px;padding:4px 8px;background:var(--inp-bg);margin-bottom:9px;">
            ${rounds.length?rounds.map((r,idx)=>{
              const prevU=r.userTxt.replace(/\s+/g,' ').slice(0,32);
              const prevA=r.aiTxt.replace(/\s+/g,' ').slice(0,48);
              return `<label style="display:flex;align-items:flex-start;gap:8px;padding:6px 0;border-bottom:1px solid var(--b-light);font-size:12px;cursor:pointer;">
                <input type="checkbox" class="sum-rd-chk" value="${idx}" ${idx>=defStartIdx?'checked':''} style="margin-top:2px;width:16px;height:16px;accent-color:var(--gold);flex-shrink:0;">
                <div style="flex:1;min-width:0;line-height:1.45;">
                  <div style="color:var(--gold);font-weight:700;font-size:11.5px;">第 ${r.num} 轮 <span style="font-weight:400;color:var(--sub);">(${r.msgSpan})</span></div>
                  ${prevU?`<div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"><b>我：</b>${escHtml(prevU)}</div>`:''}
                  ${prevA?`<div style="color:var(--sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">剧情：${escHtml(prevA)}</div>`:''}
                </div>
              </label>`;
            }).join(''):'<div style="font-size:12px;color:var(--sub);text-align:center;padding:16px 0;">当前窗口暂无剧情记录</div>'}
          </div>
          <div style="margin-bottom:8px;">
            <div style="font-size:11px;color:var(--sub);margin-bottom:4px;">存入目标</div>
            <select class="sel" id="sumTarget" style="padding:7px;"><option value="__long__">当前窗口长期记忆</option>${S.cards.map(k=>`<option value="${k.id}">角色卡：${escHtml(k.name)}</option>`).join('')}</select>
          </div>
          <button class="btn" id="sumRunBtn">${ic('summary',14)} 总结已勾选的轮次</button>
        </div>
        <div class="card">
          <div class="ctitle"><b>当前窗口长期记忆 (${sess.longMemories.filter(m=>m.enabled!==false).length}/${sess.longMemories.length})</b><button class="bmini" id="sumAddMan">+ 手动添加</button></div>
          <div style="font-size:11px;color:var(--sub);margin-bottom:8px;">已勾选的长期记忆会在每次对话时自动注入系统提示词。</div>
          ${sess.longMemories.length?sess.longMemories.map((m,i)=>`
            <div class="mem-item" style="${m.enabled===false?'opacity:.5;':''}">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
                <label style="display:flex;align-items:center;gap:6px;font-size:11px;color:var(--gold);cursor:pointer;"><input type="checkbox" class="lm-tg" data-i="${i}" ${m.enabled!==false?'checked':''} style="accent-color:var(--gold);"><span>长期记忆 #${i+1}</span></label>
                <div style="display:flex;gap:5px;"><button class="bmini lm-ed" data-i="${i}" style="padding:2px 7px;">修改</button><button class="bmini danger lm-dl" data-i="${i}" style="padding:2px 7px;">删除</button></div>
              </div>
              <div style="font-size:12.5px;line-height:1.55;white-space:pre-wrap;word-break:break-word;">${escHtml(m.text)}</div>
            </div>`).join(''):'<div style="font-size:12px;color:var(--sub);text-align:center;padding:16px 0;">暂无长期记忆</div>'}
        </div>`;

      const updSelInfo=()=>{const cnt=b.querySelectorAll('.sum-rd-chk:checked').length;const el=b.querySelector('#sumSelInfo');if(el)el.textContent=`已选 ${cnt} 轮`;};
      b.querySelectorAll('.sum-rd-chk').forEach(el=>el.onchange=updSelInfo);
      b.querySelector('#sumAll').onclick=()=>{b.querySelectorAll('.sum-rd-chk').forEach(x=>x.checked=true);updSelInfo();};
      b.querySelector('#sumNone').onclick=()=>{b.querySelectorAll('.sum-rd-chk').forEach(x=>x.checked=false);updSelInfo();};
      b.querySelector('#sumPickLast').onclick=()=>{
        const n=Math.max(1,Math.min(rounds.length,Number(b.querySelector('#sumCnt').value)||10));
        const start=Math.max(0,rounds.length-n);
        b.querySelectorAll('.sum-rd-chk').forEach(x=>{x.checked=Number(x.value)>=start;});
        updSelInfo();
      };

      b.querySelector('#sumAddMan').onclick=()=>C.openEditModal('手动添加长期记忆','',nv=>{if(nv.trim()){sess.longMemories.unshift({id:'lm_'+Date.now(),text:nv.trim(),enabled:true,ts:Date.now()});App.saveState(true);openStorySummaryDrawer();toast('已存入长期记忆');}},true);
      b.querySelectorAll('.lm-tg').forEach(el=>el.onchange=()=>{const m=sess.longMemories[Number(el.dataset.i)];if(m){m.enabled=el.checked;App.saveState(true);openStorySummaryDrawer();}});
      b.querySelectorAll('.lm-ed').forEach(btn=>btn.onclick=()=>{const m=sess.longMemories[Number(btn.dataset.i)];if(!m)return;C.openEditModal('修改长期记忆',m.text,nv=>{if(nv.trim()){m.text=nv.trim();App.saveState(true);openStorySummaryDrawer();toast('已修改');}},true);});
      b.querySelectorAll('.lm-dl').forEach(btn=>btn.onclick=()=>{sess.longMemories.splice(Number(btn.dataset.i),1);App.saveState(true);openStorySummaryDrawer();toast('已删除');});

      b.querySelector('#sumRunBtn').onclick=async()=>{
        const pickedIdxs=Array.from(b.querySelectorAll('.sum-rd-chk:checked')).map(x=>Number(x.value)).sort((a,b2)=>a-b2);
        if(!pickedIdxs.length){toast('请至少勾选 1 轮剧情');return;}
        const target=b.querySelector('#sumTarget').value;
        const pickedRounds=pickedIdxs.map(i=>rounds[i]).filter(Boolean);
        const perAiMax=pickedRounds.length>20?450:(pickedRounds.length>10?750:1100);
        const scriptText=pickedRounds.map(r=>`【第 ${r.num} 轮】\n${r.userTxt?`用户行动：${r.userTxt.slice(0,400)}\n`:''}${r.aiTxt?`剧情发展：${r.aiTxt.slice(0,perAiMax)}`:''}`).join('\n\n---\n\n');
        toast(`正在按时间顺序总结已选的 ${pickedRounds.length} 轮剧情...`);
        try{
          const sysPrompt=`你是专业的长篇剧情记忆整理员。用户提供了【共 ${pickedRounds.length} 轮】按时间顺序排列的剧情记录（从第 ${pickedRounds[0].num} 轮到第 ${pickedRounds[pickedRounds.length-1].num} 轮）。\n【严格要求】：\n1. 必须从第一轮一直梳理到最后一轮，完整覆盖所有已选轮次的核心事件，严禁只总结最后 1 轮或遗漏前半段剧情！\n2. 按时间线分阶段/分条提炼，保留关键时间点、地点切换、重要对话与约定、物品变动以及人物关系/好感变化。\n3. 字数根据轮次多少自然控制在 ${Math.min(900,Math.max(220,pickedRounds.length*45))}~${Math.min(1200,Math.max(360,pickedRounds.length*65))} 字之间，客观精炼，直接输出总结正文，不要开场白或多余解释。`;
          const userMsg=`以下是需要完整总结的 ${pickedRounds.length} 轮剧情：\n\n${scriptText}`;
          let resText='';
          if(S.api.enabled&&S.api.key.trim()){
            const r=await C.smartFetch(C.apiUrl(S.api.base,S.api.path),{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${S.api.key.trim()}`},body:JSON.stringify({model:S.api.model,temperature:0.4,messages:[{role:'system',content:sysPrompt},{role:'user',content:userMsg}]})});
            if(!r.ok){const tx=await r.text().catch(()=>'');throw new Error(`HTTP ${r.status}:${tx.slice(0,120)}`);}
            const d=await r.json();resText=d?.choices?.[0]?.message?.content||'';
          }else{
            const sp=C.getSessStoryProv(sess);
            if(!sp||!sp.key.trim())throw new Error('手机 API 与剧情 API 均未配置 Key');
            const isCl=sp.vendor==='claude';
            const u=C.apiUrl(sp.base,sp.path||(isCl?'/v1/messages':'/v1/chat/completions'));
            const hdr=isCl?{'Content-Type':'application/json','x-api-key':sp.key.trim(),'anthropic-version':'2023-06-01'}:{'Content-Type':'application/json','Authorization':`Bearer ${sp.key.trim()}`};
            const bd=isCl?{model:sess.storyModel||sp.model,max_tokens:4096,system:sysPrompt,messages:[{role:'user',content:userMsg}],temperature:0.4}:{model:sess.storyModel||sp.model,temperature:0.4,messages:[{role:'system',content:sysPrompt},{role:'user',content:userMsg}]};
            const r=await C.smartFetch(u,{method:'POST',headers:hdr,body:JSON.stringify(bd)},isCl);
            if(!r.ok)throw new Error('HTTP '+r.status);
            const d=await r.json();resText=isCl?(d?.content?.map(x=>x.text||'').join('')||''):(d?.choices?.[0]?.message?.content||'');
          }
          if(!resText.trim())throw new Error('模型返回为空');
          const tCard=target==='__long__'?null:S.cards.find(x=>x.id===target);
          C.openEditModal(tCard?`确认存入【${tCard.name}】角色记忆`:`确认存入长期记忆（已选 ${pickedRounds.length} 轮）`,resText.trim(),finalTxt=>{
            const tx=finalTxt.trim();if(!tx)return;
            if(tCard){tCard.memories=tCard.memories||[];tCard.memories.push({id:'m_'+Date.now(),text:tx,enabled:true});App.saveState(true);toast(`已存入【${tCard.name}】角色记忆`);}
            else{sess.longMemories.unshift({id:'lm_'+Date.now(),text:tx,enabled:true,ts:Date.now()});App.saveState(true);openStorySummaryDrawer();toast('已存入当前窗口长期记忆');}
          },true);
        }catch(e){alertBox('总结失败',e.message);}
      };
    }

    /* === 6. 全屏 Galgame 剧场模式与 CG 收藏 === */
    function parseGalScript(raw,savedChoices){
      const stripped=C.stripMetaAndChoices(raw||'');
      const choices=(Array.isArray(savedChoices)&&savedChoices.length)?savedChoices.map(C.cleanOptTxt).filter(Boolean).slice(0,3):stripped.choices;
      let body=stripped.text.replace(/```[\s\S]*?```/g,'').replace(/<[^>]+>/g,'').trim();
      if(!body)body=String(raw||'').replace(/<[^>]+>/g,'').trim();
      const rawParas=body.split(/\n+/).map(x=>x.trim()).filter(x=>x&&!/^[\*\-=]{3,}$/.test(x)),paras=[];
      rawParas.forEach(p=>{if(p.length>150){const parts=p.match(/[^。！？!?]+[。！？!?]?/g)||[p];let buf='';parts.forEach(pt=>{if((buf+pt).length>110&&buf){paras.push(buf.trim());buf=pt;}else buf+=pt;});if(buf.trim())paras.push(buf.trim());}else paras.push(p);});
      return{paras:paras.length?paras:['（暂无剧情文本）'],choices};
    }

    function saveToCollections(cgImg,videoUrl,videoId,storyText,titleHint){
      const S=App.getState();
      const title=(titleHint||'').trim()||String(storyText||'').replace(/```[\s\S]*?```/g,'').replace(/<[^>]+>/g,'').trim().slice(0,22)||'珍藏 CG';
      if(S.collections.some(x=>x.src===cgImg&&x.videoId===videoId&&x.videoUrl===videoUrl&&x.storyText===storyText)){toast('已在小手机【收藏】中');return;}
      S.collections.unshift({id:'col_'+Date.now(),title,src:cgImg||'',videoUrl:videoUrl||'',videoId:videoId||'',storyText:storyText||'',ts:Date.now()});
      App.saveState(true);toast('已收藏至小手机「收藏」软件');
    }

    async function openGalTheater(opts){
      const {src,videoUrl,videoId,storyText,choices,readOnly,title,hideChoices}=opts||{},parsed=parseGalScript(storyText||'',choices);
      const showCh=!hideChoices&&!readOnly;
      galState={src:src||'',videoUrl:videoUrl||'',videoId:videoId||'',storyText:storyText||'',title:title||'',readOnly:!!readOnly,hideChoices:!!hideChoices,paras:parsed.paras,choices:showCh?parsed.choices:[],idx:0};
      const imgEl=$('galBgImg'),vidEl=$('galBgVid');let playUrl='';
      if(galState.videoId)playUrl=await C.mediaDB.getUrl(galState.videoId);
      if(!playUrl&&galState.videoUrl)playUrl=galState.videoUrl;
      if(playUrl){imgEl.style.display='none';vidEl.poster=galState.src||'';vidEl.muted=true;vidEl.loop=true;vidEl.playsInline=true;vidEl.setAttribute('playsinline','');vidEl.setAttribute('webkit-playsinline','');vidEl.onerror=()=>{vidEl.style.display='none';imgEl.style.display='block';imgEl.src=galState.src;};vidEl.style.display='block';vidEl.src=playUrl;vidEl.play().catch(()=>{});}
      else{vidEl.pause();vidEl.src='';vidEl.style.display='none';imgEl.style.display='block';imgEl.src=galState.src;}
      $('galSaveCol').style.display=galState.readOnly?'none':'inline-flex';$('galSkip').textContent=(galState.readOnly||galState.hideChoices)?'跳至结尾':'跳至选项';
      renderGalStep();$('galMask').classList.add('show');
    }

    function closeGalTheater(){$('galMask').classList.remove('show');const vidEl=$('galBgVid');try{vidEl.pause();vidEl.src='';}catch(_){}galState=null;}

    function renderGalStep(){
      if(!galState)return;const {paras,idx,choices,readOnly,hideChoices}=galState;
      $('galText').textContent=paras[idx]||'';$('galProg').textContent=`${idx+1} / ${paras.length}`;
      const isLast=idx>=paras.length-1;$('galHint').textContent=isLast?(readOnly?'已播放完毕':(hideChoices?'输入行动 ▾':'请选择行动 ▾')):'点击继续 ▾';
      const chBox=$('galChoices');
      if(isLast&&!readOnly){
        chBox.classList.add('show');
        const optBtns=hideChoices?'':choices.map((c,i)=>`<button class="gal-opt-btn" data-ci="${i}"><b>${i+1}.</b> ${escHtml(c)}</button>`).join('');
        chBox.innerHTML=`${optBtns}<div class="gal-custom-row"><input class="gal-custom-inp" id="galCustomInp" placeholder="输入你的自定义行动..."><button class="btn" id="galCustomGo" style="width:66px;padding:8px 0;">发送</button></div>`;
        const submitAct=act=>{const tx=C.cleanOptTxt(act);if(!tx)return;closeGalTheater();C.sendChoiceDirect(tx);};
        chBox.querySelectorAll('.gal-opt-btn').forEach(b=>b.onclick=e=>{e.stopPropagation();submitAct(choices[Number(b.dataset.ci)]);});
        chBox.querySelector('#galCustomGo').onclick=e=>{e.stopPropagation();submitAct(chBox.querySelector('#galCustomInp').value);};
        chBox.querySelector('#galCustomInp').onclick=e=>e.stopPropagation();
        chBox.querySelector('#galCustomInp').onkeydown=e=>{if(e.key==='Enter'){e.stopPropagation();submitAct(e.target.value);}};
      }else{chBox.classList.remove('show');chBox.innerHTML='';}
    }

    $('galClose').onclick=e=>{e.stopPropagation();closeGalTheater();};
    $('galSaveCol').onclick=e=>{e.stopPropagation();if(galState)saveToCollections(galState.src,galState.videoUrl,galState.videoId,galState.storyText,galState.title);};
    $('galSkip').onclick=e=>{e.stopPropagation();if(!galState)return;galState.idx=galState.paras.length-1;renderGalStep();};
    $('galStage').onclick=e=>{if(!galState||e.target.closest('.gal-choices'))return;if(galState.videoUrl||galState.videoId){const v=$('galBgVid');if(v&&v.paused)v.play().catch(()=>{});}if(galState.idx<galState.paras.length-1){galState.idx++;renderGalStep();}};

    window.StoryExtra={
      injectBridgeHtml,
      buildMcpPrompt,
      buildWechatMcpPrompt,
      callExternalMcpRpc,
      executeMcpCalls,
      openMapModal,
      generateTurnImage,
      animateCgImage,
      openStorySummaryDrawer,
      saveToCollections,
      openGalTheater
    };
  }

  if(window.StoryApp)initStoryExtra();
  else window.addEventListener('StoryAppReady',initStoryExtra,{once:true});
})();
