(function(){
  function initPhoneApps(){
    const App=window.StoryApp;
    if(!App||!App.core)return;
    const C=App.core;
    const $=C.$;
    const {ic,escHtml,toast,alertBox,confirmBox,openFormModal}=App.ui;

    function rCollection(c){
      const S=App.getState(),ls=S.collections||[];
      const gridHtml=ls.length?`<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">${ls.map((it,idx)=>{
        const hasVid=!!(it.videoId||it.videoUrl);
        const poster=it.src||'',vidId=it.videoId||'',vurl=it.videoUrl||'',tt=it.title||'珍藏 CG';
        const med=hasVid
          ?`<div style="position:relative;width:100%;height:155px;overflow:hidden;background:#090a0f;"><video poster="${poster}" data-vid="${vidId}" data-vurl="${vurl}" autoplay loop muted playsinline webkit-playsinline x5-playsinline disablePictureInPicture controlsList="nodownload nofullscreen noremoteplayback" style="width:100%;height:100%;object-fit:cover;display:block;pointer-events:none;"></video><span class="live-badge">动态</span></div>`
          :`<img src="${poster}" style="width:100%;height:155px;object-fit:cover;display:block;pointer-events:none;">`;
        return `<div class="card col-card" data-i="${idx}" style="padding:0;overflow:hidden;cursor:pointer;margin-bottom:0;position:relative;">${med}<div style="padding:8px 9px;"><div style="font-size:12px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(tt)}</div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;"><span style="font-size:10px;color:var(--gold);">重温剧场</span><button class="bmini danger col-del" data-i="${idx}" style="padding:1px 6px;font-size:10px;">删</button></div></div></div>`;
      }).join('')}</div>`:'<div class="card" style="text-align:center;color:var(--sub);padding:34px 16px;line-height:1.8;">暂无收藏的 CG</div>';
      c.innerHTML=`<div style="padding:14px;"><div style="font-size:11.5px;color:var(--sub);margin:0 2px 10px;">共珍藏 ${ls.length} 段 CG 剧情 · 点击任意卡片可全屏重温</div>${gridHtml}</div>`;
      C.hydrateCachedVideos(c);
      c.querySelectorAll('.col-card').forEach(el=>el.onclick=e=>{if(e.target.closest('.col-del'))return;const it=App.getState().collections[Number(el.dataset.i)];if(it)window.StoryExtra?.openGalTheater({src:it.src,videoUrl:it.videoUrl||'',videoId:it.videoId||'',storyText:it.storyText||'',title:it.title,readOnly:true});});
      c.querySelectorAll('.col-del').forEach(b=>b.onclick=e=>{e.stopPropagation();confirmBox('移除收藏','确定移除这段 CG 剧情？',()=>{App.getState().collections.splice(Number(b.dataset.i),1);App.saveState(true);rCollection(c);});});
    }

    function rForum(c){
      const S=App.getState();
      const upT=()=>$('wTitle').textContent=S.forum.school?`${S.forum.school}论坛`:'校内论坛';upT();
      c.innerHTML=`<div class="f-wrap"><div class="f-list" id="fList"></div><div class="f-bar"><button class="f-bar-btn" id="fBA">${ic('plus',17)}<span>发帖</span></button><button class="f-bar-btn" id="fBU">${ic('user',17)}<span id="fUL">${S.forum.profile.anon?'匿名中':'账号/匿名'}</span></button><button class="f-bar-btn" id="fBR">${ic('refresh',17)}<span>刷新论坛</span></button></div><div class="layer top" id="fPL"><div class="whead"><div class="wback" id="fPB">‹ 取消</div><div>发新帖</div><div style="width:40px;"></div></div><div style="flex:1;overflow-y:auto;padding:14px;" id="fPBody"></div></div><div class="layer top" id="fPrL"><div class="whead"><div class="wback" id="fPrB">‹ 返回</div><div>身份与匿名</div><div style="width:40px;"></div></div><div style="flex:1;overflow-y:auto;padding:14px;" id="fPrBody"></div></div></div>`;
      const listEl=c.querySelector('#fList'),postL=c.querySelector('#fPL'),profL=c.querySelector('#fPrL');let fBusy=false;
      const fCtx=()=>{const ph=C.getPhoneSess();const rec=(ph.messages||[]).slice(-8).map(m=>`${m.role==='user'?'[用户]':'[剧情]'}: ${m.content.slice(0,450)}`).join('\n\n');const cds=S.cards.filter(k=>(ph.boundCardIds||[]).includes(k.id)).map(k=>`${k.name}:${(k.scenario||k.description||'').slice(0,120)}`).join('\n');return `【绑定窗口】：${ph.title}\n【系统背景】：${(ph.sysPrompt||'').slice(0,220)}\n【角色】：\n${cds||'无'}\n【最新剧情】：\n${rec||'无'}`;};
      function drawP(){
        upT();c.querySelector('#fUL').textContent=S.forum.profile.anon?'匿名中':'账号/匿名';
        if(!S.forum.posts.length){listEl.innerHTML=`<div class="f-empty"><b>校内论坛暂无帖子</b><br>记忆来源：<b style="color:var(--gold);">${escHtml(C.getPhoneSess().title)}</b><br>点底部 <b>刷新论坛</b> 读取该窗口剧情。</div>`;return;}
        listEl.innerHTML=S.forum.posts.map(p=>{
          const avTxt=p.av||(p.author||'匿').slice(0,1);
          const sch=p.school||S.forum.school||'校内';
          const tm=p.time||'刚刚';
          const cCnt=(p.cmts||[]).length;
          const lkCnt=p.likes||0;
          const cmtsHtml=(p.cmts&&p.cmts.length)?`<div class="f-cmts">${p.cmts.map((cm,ci)=>`<div><span style="color:#666;font-size:10px;">#${ci+1}</span> <b style="color:var(--gold);">${escHtml(cm.author)}:</b> ${escHtml(cm.content)}</div>`).join('')}</div>`:'';
          return `<div class="f-post"><div class="f-phead"><div class="f-pav" style="${p.avImg?`background-image:url(${p.avImg});`:''}">${p.avImg?'':escHtml(avTxt)}</div><div style="flex:1;min-width:0;"><div style="font-size:13px;font-weight:700;color:#1c2028;">${escHtml(p.author)}${p.isAnon?' <span style="font-size:9.5px;padding:1px 5px;border-radius:6px;background:rgba(0,0,0,.08);color:#555;">匿名</span>':''}</div><div style="font-size:10.5px;color:#555;">${escHtml(sch)} · ${escHtml(tm)}</div></div>${p.tag?`<span class="f-tag">${escHtml(p.tag)}</span>`:''}</div><div class="f-ptitle">${escHtml(p.title)}</div><div class="f-pbody">${escHtml(p.content)}</div><div class="f-pfoot"><button class="f-ref-btn f-rc" data-pid="${p.id}">${ic('refresh',12)} 刷新评论 (${cCnt})</button><div style="display:flex;gap:10px;font-size:12px;align-items:center;"><span class="f-lk" data-pid="${p.id}" style="cursor:pointer;color:${p.liked?'#e04347':'var(--gold)'};">${p.liked?'♥':'♡'} ${lkCnt}</span><span class="f-dp" data-pid="${p.id}" style="cursor:pointer;opacity:.7;">${ic('trash',14)}</span></div></div>${cmtsHtml}<div class="f-reply-row"><input class="inp f-ri" data-pid="${p.id}" placeholder="${S.forum.profile.anon?'匿名回复...':'回复此帖...'}" style="padding:6px 9px;font-size:12px;"><button class="bmini f-rg" data-pid="${p.id}">回复</button></div></div>`;
        }).join('');
        listEl.querySelectorAll('.f-rc').forEach(b=>b.onclick=()=>{const p=S.forum.posts.find(x=>x.id===b.dataset.pid);if(p)refCmt(p);});
        listEl.querySelectorAll('.f-lk').forEach(b=>b.onclick=()=>{const p=S.forum.posts.find(x=>x.id===b.dataset.pid);if(p){p.liked=!p.liked;p.likes=(p.likes||0)+(p.liked?1:-1);App.saveState();drawP();}});
        listEl.querySelectorAll('.f-dp').forEach(b=>b.onclick=()=>{S.forum.posts=S.forum.posts.filter(x=>x.id!==b.dataset.pid);App.saveState(true);drawP();});
        listEl.querySelectorAll('.f-rg').forEach(b=>b.onclick=async()=>{const p=S.forum.posts.find(x=>x.id===b.dataset.pid),inp=listEl.querySelector(`.f-ri[data-pid="${b.dataset.pid}"]`),tx=(inp?.value||'').trim();if(!p||!tx)return;const pr=S.forum.profile;p.cmts=p.cmts||[];p.cmts.push({author:pr.anon?'匿名同学':(pr.name||'我'),content:tx,isUser:true,isAnon:!!pr.anon});inp.value='';App.saveState(true);drawP();await refCmt(p);});
      }
      async function refPosts(){
        if(fBusy)return;fBusy=true;toast(`正在读取【${C.getPhoneSess().title}】刷新热帖...`);
        try{
          const oldT=S.forum.posts.slice(0,10).map(p=>p.title).join(' / ');
          const raw=await C.callPhoneLLM(`你是校内论坛引擎。1.根据剧情判定当前所在学校，严格只生成该校校内帖子不串外校；2.紧贴剧情生成2~3条热帖；3.所有发帖人均可自取贴合性格爱好的网名；4.不重复：${oldT||'无'}；5.只输出JSON：{"school":"学校名","posts":[{"author":"网名","av":"头像单字","tag":"板块","title":"标题","content":"80~120字正文"}]}`,[{role:'user',content:fCtx()+'\n请生成2~3条新帖JSON'}],'校内论坛');
          const ps=C.extractJson(raw),ls=Array.isArray(ps)?ps:(ps?.posts||[]);if(!ls.length)throw new Error('无帖子');
          if(ps?.school)S.forum.school=String(ps.school).trim();
          S.forum.posts=[...ls.slice(0,3).map((it,i)=>({id:'fp_'+Date.now()+'_'+i,school:S.forum.school||'校内',author:String(it.author||'匿名同学'),av:String(it.av||String(it.author||'匿').slice(0,1)),avImg:'',isAnon:String(it.author||'').includes('匿名'),tag:String(it.tag||'热议'),title:String(it.title||'新帖'),content:String(it.content||''),time:'刚刚',likes:Math.floor(Math.random()*50)+5,liked:false,cmts:[]})),...S.forum.posts];
          App.saveState(true);drawP();toast(`已刷新 ${Math.min(3,ls.length)} 条新帖`);
        }catch(e){alertBox('刷新失败',e.message);}finally{fBusy=false;}
      }
      async function refCmt(post){
        if(fBusy)return;fBusy=true;toast('刷新3~5条评论...');
        try{
          const sc=post.school||S.forum.school||'本校',an=post.isAnon?'【绝对匿名铁律】：发帖人是完全匿名，所有学生和角色绝对不知道发帖人是谁，严禁认出或喊出真名！':`发帖人为「${post.author}」。`;
          const old=(post.cmts||[]).slice(-10).map((x,i)=>`#${i+1} ${x.author}${x.isAnon?'(匿名,无人知真身)':''}: ${x.content}`).join('\n');
          const raw=await C.callPhoneLLM(`你是【${sc}】校内论坛评论区引擎。1.只限该校学生与角色评论；2.${an}；3.标有(匿名,无人知真身)的回复绝不能被认出；4.评论者均可自取网名；5.新增3~5条评论，只输出JSON数组：[{"author":"网名","content":"评论"}]`,[{role:'user',content:`${fCtx()}\n【帖子】${post.author}${post.isAnon?'(完全匿名)':''}：${post.title}\n${post.content}\n【已有评论】\n${old||'无'}`}],post.title);
          const ps=C.extractJson(raw),arr=Array.isArray(ps)?ps:(ps?.comments||[]);if(!arr.length)throw new Error('无评论');
          post.cmts=post.cmts||[];arr.slice(0,5).forEach(cm=>{if(cm&&cm.content)post.cmts.push({author:String(cm.author||'匿名'),content:String(cm.content).trim()});});
          App.saveState(true);drawP();toast(`新增 ${Math.min(5,arr.length)} 条评论`);
        }catch(e){alertBox('刷新评论失败',e.message);}finally{fBusy=false;}
      }
      const openProf=()=>{
        const pr=S.forum.profile,bd=c.querySelector('#fPrBody');
        const avCh=pr.av||'我',nm=pr.name||'',sch=S.forum.school||'';
        bd.innerHTML=`<div class="card" style="text-align:center;"><div class="f-pav" style="width:60px;height:60px;font-size:22px;margin:0 auto 10px;${pr.avImg?`background-image:url(${pr.avImg});`:''}">${pr.avImg?'':escHtml(avCh)}</div><button class="bmini" id="fpU">上传头像</button> <button class="bmini danger" id="fpC">清图</button></div><div class="card"><div class="ctitle">论坛昵称</div><input class="inp" id="fpN" value="${escHtml(nm)}"></div><div class="card"><div class="ctitle">文字头像(1字)</div><input class="inp" id="fpA" value="${escHtml(pr.av||'')}" maxlength="2"></div><div class="card" style="display:flex;justify-content:space-between;align-items:center;border-color:var(--b-gold);"><div><b style="color:var(--gold);">匿名账号模式</b><div style="font-size:11px;color:var(--sub);">开启后所有角色绝对认不出你</div></div><input type="checkbox" id="fpAn" ${pr.anon?'checked':''} style="width:20px;height:20px;accent-color:var(--gold);"></div><div class="card"><div class="ctitle">锁定学校(留空自动判定)</div><input class="inp" id="fpS" value="${escHtml(sch)}"></div><button class="btn" id="fpSv">保存</button>`;
        bd.querySelector('#fpU').onclick=()=>C.pickImage(d=>{pr.avImg=d;App.saveState(true);openProf();},240);
        bd.querySelector('#fpC').onclick=()=>{pr.avImg='';App.saveState(true);openProf();};
        bd.querySelector('#fpSv').onclick=()=>{pr.name=bd.querySelector('#fpN').value.trim()||'我';pr.av=bd.querySelector('#fpA').value.trim()||pr.name.slice(0,1);pr.anon=bd.querySelector('#fpAn').checked;S.forum.school=bd.querySelector('#fpS').value.trim();App.saveState(true);profL.classList.remove('active');drawP();toast('已保存');};
        profL.classList.add('active');
      };
      const openComp=()=>{
        const pr=S.forum.profile,bd=c.querySelector('#fPBody');
        bd.innerHTML=`<div class="card" style="display:flex;justify-content:space-between;align-items:center;"><span style="font-size:12px;">身份：<b style="color:var(--gold);">${pr.anon?'匿名':escHtml(pr.name)}</b></span><button class="bmini" id="fcSw">切换</button></div><div class="card"><div class="ctitle">标题</div><input class="inp" id="fcT"></div><div class="card"><div class="ctitle">标签</div><input class="inp" id="fcG" value="校园闲聊"></div><div class="card"><div class="ctitle">正文</div><textarea class="txt" id="fcB" style="min-height:120px;"></textarea></div><button class="btn" id="fcGo">发布并刷评论</button>`;
        bd.querySelector('#fcSw').onclick=()=>{postL.classList.remove('active');openProf();};
        bd.querySelector('#fcGo').onclick=async()=>{const t=bd.querySelector('#fcT').value.trim(),ct=bd.querySelector('#fcB').value.trim();if(!t||!ct){toast('请填标题和正文');return;}const an=!!S.forum.profile.anon,np={id:'fp_'+Date.now(),school:S.forum.school||'校内',author:an?'匿名同学':S.forum.profile.name,av:an?'匿':S.forum.profile.av,avImg:an?'':S.forum.profile.avImg,isAnon:an,tag:bd.querySelector('#fcG').value.trim()||'闲聊',title:t,content:ct,time:'刚刚',likes:1,liked:true,cmts:[]};S.forum.posts.unshift(np);App.saveState(true);postL.classList.remove('active');drawP();await refCmt(np);};
        postL.classList.add('active');
      };
      c.querySelector('#fBA').onclick=openComp;c.querySelector('#fBU').onclick=openProf;c.querySelector('#fBR').onclick=refPosts;
      c.querySelector('#fPB').onclick=()=>postL.classList.remove('active');c.querySelector('#fPrB').onclick=()=>profL.classList.remove('active');
      drawP();
    }

    function rSettings(c){
      const S=App.getState();
      c.innerHTML=`<div style="padding:14px;"><div class="card" style="border-color:var(--gold);cursor:pointer;" id="goApi"><div style="display:flex;justify-content:space-between;align-items:center;"><div><b style="color:var(--gold);">手机独立 API + 语音引擎 (MiniMax / Fish Audio)</b><div style="font-size:11px;color:var(--sub);margin-top:2px;">支持一键切换 MiniMax 与 Fish Audio 克隆音色</div></div><span style="color:var(--gold);">›</span></div></div><div class="card" style="border-color:var(--b-gold);"><div class="ctitle"><b style="color:var(--gold);">修改手机锁屏密码</b><span style="font-size:11px;color:var(--sub);">4位数字</span></div><div style="display:flex;gap:8px;align-items:center;"><input class="inp" id="newPinInp" type="password" inputmode="numeric" maxlength="4" placeholder="输入新的 4 位数字密码" style="flex:1;padding:8px;"><button class="btn" id="savePinBtn" style="width:auto;padding:8px 14px;">修改</button></div></div><div class="card"><div class="ctitle"><span>亮度</span><span id="bv">${S.set.bright}%</span></div><input type="range" id="br" min="20" max="100" value="${S.set.bright}" style="width:100%;"></div><div class="card"><div class="ctitle"><span>音量</span><span id="vv">${S.set.vol}%</span></div><input type="range" id="vr" min="0" max="100" value="${S.set.vol}" style="width:100%;"></div></div>`;
      c.querySelector('#savePinBtn').onclick=()=>{const v=c.querySelector('#newPinInp').value.trim();if(!/^\d{4}$/.test(v)){toast('请输入 4 位纯数字密码');return;}S.owner.pin=v;S.owner.payPin=v;App.saveState(true);c.querySelector('#newPinInp').value='';toast('手机锁屏密码已更新');};
      c.querySelector('#br').oninput=e=>{S.set.bright=e.target.value;c.querySelector('#bv').textContent=e.target.value+'%';$('device').style.filter=`brightness(${e.target.value}%)`;App.saveState();};
      c.querySelector('#vr').oninput=e=>{S.set.vol=e.target.value;c.querySelector('#vv').textContent=e.target.value+'%';App.saveState();};
      c.querySelector('#goApi').onclick=()=>rApi(c);
    }

    function rApi(c){
      const S=App.getState();
      if(!S.api.vendor)S.api.vendor=/\/messages\/?$/i.test(S.api.path||'')?'claude':'openai';
      if(!S.mm.provider)S.mm.provider=/fish\.audio/i.test(S.mm.url||'')?'fish':'minimax';
      const isFish=S.mm.provider==='fish';
      $('wTitle').textContent='手机 API 与音色';

      const ctRows=S.contacts.length?S.contacts.map(ct=>{
        const vidVal=isFish?(ct.fishVoice||''):(ct.voice||'');
        return `<div style="display:flex;gap:6px;margin-bottom:6px;align-items:center;"><span style="width:72px;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(ct.name.split(' ')[0])}</span><input class="inp ctv" data-cid="${ct.id}" value="${escHtml(vidVal)}" placeholder="${isFish?'Fish Reference ID':'MiniMax Voice ID'}" style="padding:6px;font-size:12px;flex:1;"><button class="bmini ctt" data-cid="${ct.id}">${ic('play',12)}</button></div>`;
      }).join(''):'<div style="font-size:11px;color:var(--sub);">暂无好友</div>';

      const voicePanelHtml=isFish
        ?`
          <div class="card" style="border-color:var(--b-gold);">
            <div class="ctitle">Fish Audio API Key</div>
            <input class="inp" type="password" id="fKey" value="${escHtml(S.mm.fishKey||'')}" placeholder="粘贴 Fish Audio API Key...">
            <div style="font-size:10.5px;color:var(--sub);margin-top:5px;">已内置官方接口：https://api.fish.audio/v1/tts</div>
          </div>
          <div class="card">
            <div class="ctitle"><span>模型（可自由手填）</span><span style="display:flex;gap:4px;"><span class="bmini fpre" data-m="s1">s1</span><span class="bmini fpre" data-m="s2.1-pro-free">s2.1免费</span><span class="bmini fpre" data-m="speech-1.6">1.6</span></span></div>
            <div style="display:grid;grid-template-columns:1fr 1.5fr;gap:6px;">
              <input class="inp" id="fMod" value="${escHtml(S.mm.fishModel||'s1')}" placeholder="输入任意模型名...">
              <input class="inp" id="fVid" value="${escHtml(S.mm.fishVoice||'')}" placeholder="默认 Reference ID">
            </div>
          </div>`
        :`
          <div class="card"><div class="ctitle">MiniMax API Key</div><input class="inp" type="password" id="mKey" value="${escHtml(S.mm.key||'')}"></div>
          <div class="card"><div class="ctitle">Group ID (可选)</div><input class="inp" id="mGrp" value="${escHtml(S.mm.group||'')}"></div>
          <div class="card"><div class="ctitle"><span>地址</span><span><span class="bmini" id="mCn">国内</span> <span class="bmini" id="mIo">海外</span></span></div><input class="inp" id="mUrl" value="${escHtml(S.mm.url||'https://api.minimaxi.com/v1/t2a_v2')}"></div>
          <div class="card"><div class="ctitle"><span>模型 / 默认 Voice ID</span><span class="bmini" id="m28">切2.8-hd</span></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;"><input class="inp" id="mMod" value="${escHtml(S.mm.model||'speech-2.8-hd')}"><input class="inp" id="mVid" value="${escHtml(S.mm.voice||'')}"></div></div>`;

      c.innerHTML=`<div style="padding:14px;">
        <div style="font-size:12px;font-weight:700;color:var(--gold);margin-bottom:6px;">一、手机/微信独立对话 API</div>
        <div class="card" style="display:flex;justify-content:space-between;"><span>启用手机 API</span><input type="checkbox" id="aEn" ${S.api.enabled?'checked':''} style="width:19px;height:19px;accent-color:var(--gold);"></div>
        <div class="card"><div class="ctitle">协议类型与路径</div><div style="display:grid;grid-template-columns:1fr 1.3fr;gap:6px;"><select class="sel" id="aVd"><option value="openai" ${S.api.vendor!=='claude'?'selected':''}>OpenAI 兼容</option><option value="claude" ${S.api.vendor==='claude'?'selected':''}>Claude 原生</option></select><input class="inp" id="aPath" value="${escHtml(S.api.path)}"></div></div>
        <div class="card"><div class="ctitle">Base URL</div><input class="inp" id="aBase" value="${escHtml(S.api.base)}"></div>
        <div class="card"><div class="ctitle">API Key</div><input class="inp" type="password" id="aKey" value="${escHtml(S.api.key)}"></div>
        <div class="card"><div class="ctitle"><span>模型</span><span style="color:var(--gold);cursor:pointer;font-size:11px;" id="aFetch">拉取模型</span></div><select class="sel" id="aMod" style="margin-bottom:6px;">${S.api.models.map(m=>`<option value="${escHtml(m)}" ${m===S.api.model?'selected':''}>${escHtml(m)}</option>`).join('')}</select><div style="display:flex;gap:6px;"><input class="inp" id="aMan" placeholder="手填模型名..." style="padding:7px;font-size:12px;"><button class="bmini" id="aManB">用</button></div></div>
        <button class="bmini" id="aTest" style="width:100%;padding:9px;margin-bottom:14px;">测试连通性</button>

        <div style="font-size:12px;font-weight:700;color:var(--gold);margin-bottom:6px;">二、语音合成引擎（一键切换 · 配置独立保存）</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
          <button class="${!isFish?'btn':'bmini'}" id="swMM" style="padding:9px;font-size:12.5px;">MiniMax 语音</button>
          <button class="${isFish?'btn':'bmini'}" id="swFish" style="padding:9px;font-size:12.5px;">Fish Audio 语音</button>
        </div>
        <div class="card" style="display:flex;justify-content:space-between;"><span>启用${isFish?' Fish Audio':' MiniMax'} 语音</span><input type="checkbox" id="mEn" ${S.mm.enabled?'checked':''} style="width:19px;height:19px;accent-color:var(--gold);"></div>
        ${voicePanelHtml}
        <div class="card" style="display:flex;justify-content:space-between;"><span>本地语音兜底</span><input type="checkbox" id="mFb" ${S.mm.fallback?'checked':''} style="width:19px;height:19px;accent-color:var(--gold);"></div>
        <div class="card"><div class="ctitle">好友专属 ${isFish?'Fish Reference ID':'MiniMax Voice ID'}</div>${ctRows}</div>
        <button class="btn" id="aSav">保存手机配置</button>
      </div>`;

      const sv=()=>{
        S.api.enabled=c.querySelector('#aEn').checked;
        S.api.vendor=c.querySelector('#aVd').value;
        S.api.key=c.querySelector('#aKey').value.trim();
        S.api.base=c.querySelector('#aBase').value.trim().replace(/\/+$/,'');
        S.api.path=c.querySelector('#aPath').value.trim()||(S.api.vendor==='claude'?'/v1/messages':'/v1/chat/completions');
        S.api.model=c.querySelector('#aMod').value;
        S.mm.enabled=c.querySelector('#mEn').checked;
        S.mm.fallback=c.querySelector('#mFb').checked;
        if(isFish){
          S.mm.fishKey=c.querySelector('#fKey').value.trim();
          S.mm.fishModel=c.querySelector('#fMod').value.trim()||'s1';
          S.mm.fishVoice=c.querySelector('#fVid').value.trim();
          c.querySelectorAll('.ctv').forEach(el=>{const ct=S.contacts.find(x=>x.id===el.dataset.cid);if(ct)ct.fishVoice=el.value.trim();});
        }else{
          S.mm.key=c.querySelector('#mKey').value.trim();
          S.mm.group=c.querySelector('#mGrp').value.trim();
          S.mm.url=c.querySelector('#mUrl').value.trim();
          S.mm.model=c.querySelector('#mMod').value.trim();
          S.mm.voice=c.querySelector('#mVid').value.trim();
          c.querySelectorAll('.ctv').forEach(el=>{const ct=S.contacts.find(x=>x.id===el.dataset.cid);if(ct)ct.voice=el.value.trim();});
        }
        App.saveState(true);
      };

      c.querySelector('#swMM').onclick=()=>{sv();S.mm.provider='minimax';App.saveState(true);rApi(c);toast('已切换为 MiniMax 语音');};
      c.querySelector('#swFish').onclick=()=>{sv();S.mm.provider='fish';App.saveState(true);rApi(c);toast('已切换为 Fish Audio 语音');};
      c.querySelector('#aVd').onchange=e=>{c.querySelector('#aPath').value=e.target.value==='claude'?'/v1/messages':'/v1/chat/completions';};
      if(isFish){
        c.querySelectorAll('.fpre').forEach(btn=>btn.onclick=()=>{c.querySelector('#fMod').value=btn.dataset.m;toast('已填入：'+btn.dataset.m);});
      }else{
        c.querySelector('#mCn').onclick=()=>c.querySelector('#mUrl').value='https://api.minimaxi.com/v1/t2a_v2';
        c.querySelector('#mIo').onclick=()=>c.querySelector('#mUrl').value='https://api.minimax.io/v1/t2a_v2';
        c.querySelector('#m28').onclick=()=>{c.querySelector('#mMod').value='speech-2.8-hd';toast('已切换为 speech-2.8-hd');};
      }
      c.querySelector('#aManB').onclick=()=>{const m=c.querySelector('#aMan').value.trim();if(!m)return;if(!S.api.models.includes(m))S.api.models.unshift(m);S.api.model=m;c.querySelector('#aMod').innerHTML=S.api.models.map(x=>`<option value="${escHtml(x)}" ${x===m?'selected':''}>${escHtml(x)}</option>`).join('');c.querySelector('#aMan').value='';App.saveState(true);toast('已切换：'+m);};
      c.querySelector('#aFetch').onclick=async()=>{sv();toast('正在拉取模型...');try{const ls=await C.fetchModelsForProvider(S.api.base,S.api.key,S.api.vendor);S.api.models=ls;S.api.model=ls[0];App.saveState(true);c.querySelector('#aMod').innerHTML=ls.map(m=>`<option value="${escHtml(m)}">${escHtml(m)}</option>`).join('');alertBox('拉取成功',`共 ${ls.length} 个模型`);}catch(e){alertBox('拉取失败',e.message);}};
      c.querySelector('#aTest').onclick=async()=>{sv();try{alertBox('连通成功',await C.callPhoneLLM('只回复：连接成功',[{role:'user',content:'测试'}],''));}catch(e){alertBox('失败',e.message);}};
      c.querySelectorAll('.ctt').forEach(b=>b.onclick=()=>{
        if(!window.StoryWechat){toast('微信语音插件未加载');return;}
        window.StoryWechat.unlockAudio();sv();
        const ct=S.contacts.find(x=>x.id===b.dataset.cid);
        const lg=ct?.voiceLang||'zh';
        const testVid=isFish?(ct.fishVoice||S.mm.fishVoice||''):(ct.voice||S.mm.voice||'');
        window.StoryWechat.speakVoice(window.StoryWechat.getLangMeta(lg).sample,testVid,null,null,true,lg);
      });
      c.querySelector('#aSav').onclick=()=>{sv();toast('已保存');};
    }

    function rBrowser(c){
      const S=App.getState();
      $('wTitle').textContent='世界热搜 & 词条';
      const scopeName=S.browser.scope||'实时热搜榜';
      const wikiLen=(S.browser.wikis||[]).length;
      c.innerHTML=`
        <div style="padding:12px 14px;" id="brMain">
          <div style="display:flex;gap:6px;margin-bottom:11px;">
            <input class="inp" id="brSearchInp" placeholder="搜角色、地点或事件百科..." style="padding:8px 11px;">
            <button class="btn" id="brSearchBtn" style="width:62px;padding:8px 0;">搜索</button>
          </div>
          <div class="card" style="border-color:var(--b-gold);">
            <div class="ctitle">
              <b style="color:var(--gold);display:inline-flex;align-items:center;gap:5px;">${ic('fire',15)} ${escHtml(scopeName)}</b>
              <button class="bmini" id="brRefTrends">${ic('refresh',12)} 刷新热搜</button>
            </div>
            <div id="brTrendList"></div>
          </div>
          <div class="card">
            <div class="ctitle"><b>已收录百科词条 (${wikiLen})</b></div>
            <div id="brWikiList"></div>
          </div>
        </div>
        <div class="layer top" id="brDetail">
          <div class="whead"><div class="wback" id="brDetBack">‹ 返回</div><div id="brDetTitle" style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">详情</div><div style="width:40px;"></div></div>
          <div style="flex:1;overflow-y:auto;padding:14px;" id="brDetBody"></div>
        </div>`;
      const trendListEl=c.querySelector('#brTrendList'),wikiListEl=c.querySelector('#brWikiList'),detL=c.querySelector('#brDetail'),detBody=c.querySelector('#brDetBody');
      let brBusy=false;
      const brCtx=()=>{
        const ph=C.getPhoneSess();
        const rec=(ph.messages||[]).slice(-8).map(m=>`${m.role==='user'?'[用户]':'[剧情]'}: ${m.content.slice(0,420)}`).join('\n\n');
        const cds=S.cards.filter(k=>(ph.boundCardIds||[]).includes(k.id)).map(k=>`${k.name}（${(k.personality||k.description||'').slice(0,100)}）`).join('\n');
        const loc=ph.curLoc?`${ph.curLoc.regionName} · ${ph.curLoc.placeName}`:'未知';
        return `【当前窗口】：${ph.title}\n【当前地点】：${loc}\n【系统背景】：${(ph.sysPrompt||'').slice(0,220)}\n【登场角色】：\n${cds||'无'}\n【最新剧情】：\n${rec||'无'}`;
      };
      function drawHome(){
        const ts=S.browser.trends||[];
        trendListEl.innerHTML=ts.length?ts.map((t,i)=>{
          const tg=t.tag||'热议',ht=t.heat||'12.4万',cc=(t.cmts||[]).length;
          return `<div class="br-rank-row br-open-t" data-id="${t.id}"><span class="br-rank-num ${i<3?'top':''}">${i+1}</span><div style="flex:1;min-width:0;"><div style="font-size:13.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(t.title)}</div><div style="font-size:11px;color:var(--sub);margin-top:2px;">${escHtml(tg)} · 热度 ${escHtml(ht)} · 评论 ${cc}</div></div><span style="color:var(--sub);">${ic('chevron',14)}</span></div>`;
        }).join(''):`<div style="font-size:12px;color:var(--sub);text-align:center;padding:18px 0;">暂无热搜，点右上角「刷新热搜」读取当前剧情生成校园/城市热搜。</div>`;
        const ws=S.browser.wikis||[];
        wikiListEl.innerHTML=ws.length?ws.map(w=>`<div class="br-rank-row br-open-w" data-id="${w.id}"><div style="flex:1;min-width:0;"><div style="font-size:13.5px;font-weight:600;">${escHtml(w.term)}</div><div style="font-size:11px;color:var(--sub);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml((w.summary||'').slice(0,50))}</div></div><button class="bmini danger br-del-w" data-id="${w.id}" style="padding:2px 6px;">删</button></div>`).join(''):`<div style="font-size:12px;color:var(--sub);text-align:center;padding:14px 0;">输入角色名或地点名搜索百科词条。</div>`;
        trendListEl.querySelectorAll('.br-open-t').forEach(el=>el.onclick=()=>{const t=S.browser.trends.find(x=>x.id===el.dataset.id);if(t)openTrendDetail(t);});
        wikiListEl.querySelectorAll('.br-open-w').forEach(el=>el.onclick=e=>{if(e.target.closest('.br-del-w'))return;const w=S.browser.wikis.find(x=>x.id===el.dataset.id);if(w)openWikiDetail(w);});
        wikiListEl.querySelectorAll('.br-del-w').forEach(b=>b.onclick=e=>{e.stopPropagation();S.browser.wikis=S.browser.wikis.filter(x=>x.id!==b.dataset.id);App.saveState(true);drawHome();});
      }
      async function refreshItemComments(item,isWiki){
        if(brBusy)return;brBusy=true;toast('正在刷新 3~5 条网友/角色评论...');
        try{
          const old=(item.cmts||[]).slice(-10).map((x,i)=>`#${i+1} ${x.author}: ${x.content}`).join('\n');
          const raw=await C.callPhoneLLM(`你是世界热搜与百科评论区引擎。\n要求：\n1. 根据剧情与词条内容，生成 3~5 条新评论；\n2. 评论者可以是普通路人网友，也可以是剧情中的已知角色（角色评论时必须根据其性格爱好自取贴合人设的网名，说话风格符合人设）；\n3. 紧接已有评论继续讨论，不重复；\n4. 只输出 JSON 数组：[{"author":"网名","content":"评论内容"}]`,[{role:'user',content:`${brCtx()}\n【${isWiki?'词条':'热搜'}】：${item.title||item.term}\n【正文】：${item.content||item.summary}\n【已有评论】：\n${old||'无'}`}],item.title||item.term);
          const ps=C.extractJson(raw),arr=Array.isArray(ps)?ps:(ps?.comments||[]);
          if(!arr.length)throw new Error('未生成评论');
          item.cmts=item.cmts||[];
          arr.slice(0,5).forEach(cm=>{if(cm&&cm.content)item.cmts.push({author:String(cm.author||'网友'),content:String(cm.content).trim()});});
          App.saveState(true);
          if(isWiki)renderWikiDetail(item);else renderTrendDetail(item);
          drawHome();toast(`已新增 ${Math.min(5,arr.length)} 条回复`);
        }catch(e){alertBox('刷新回复失败',e.message);}finally{brBusy=false;}
      }
      async function openTrendDetail(t){
        c.querySelector('#brDetTitle').textContent=t.title;
        detL.classList.add('active');
        if(!t.content){
          detBody.innerHTML='<div class="card" style="text-align:center;padding:30px;color:var(--sub);">正在加载帖子正文与评论...</div>';
          brBusy=true;
          try{
            const raw=await C.callPhoneLLM(`你是校园/城市热搜新闻帖子引擎。请为热搜词条生成一篇新闻/讨论帖正文（100~220字）以及 3~5 条评论（评论者可包含普通网友及剧情角色，角色必须根据自身性格爱好自取网名）。只输出 JSON：{"author":"发帖媒体或博主网名","content":"帖子正文","comments":[{"author":"网名","content":"评论"}]}`,[{role:'user',content:`${brCtx()}\n【热搜标题】：${t.title}\n【标签】：${t.tag||'热议'}`}],t.title);
            const ps=C.extractJson(raw);
            t.author=String(ps.author||'热搜速报');t.content=String(ps.content||'');
            t.cmts=Array.isArray(ps.comments)?ps.comments.slice(0,5).map(cm=>({author:String(cm.author||'网友'),content:String(cm.content||'').trim()})):[];
            App.saveState(true);drawHome();
          }catch(e){detBody.innerHTML=`<div class="card">加载失败：${escHtml(e.message)}</div>`;brBusy=false;return;}finally{brBusy=false;}
        }
        renderTrendDetail(t);
      }
      function renderTrendDetail(t){
        const au=t.author||'热搜速报',tg=t.tag||'热议',ht=t.heat||'10万+',cmts=t.cmts||[];
        const cHtml=cmts.length?cmts.map((cm,i)=>`<div style="padding:8px 10px;background:var(--glass-sub);border-radius:10px;font-size:12.5px;line-height:1.5;"><span style="font-size:10px;color:var(--sub);">#${i+1}</span> <b style="color:var(--gold);">${escHtml(cm.author)}：</b>${escHtml(cm.content)}</div>`).join(''):'<div style="font-size:12px;color:var(--sub);">暂无评论</div>';
        detBody.innerHTML=`<div class="card" style="border-color:var(--b-gold);"><div style="font-size:15.5px;font-weight:700;margin-bottom:6px;line-height:1.4;">${escHtml(t.title)}</div><div style="font-size:11px;color:var(--sub);margin-bottom:10px;">${escHtml(au)} · ${escHtml(tg)} · 热度 ${escHtml(ht)}</div><div style="font-size:13px;line-height:1.68;white-space:pre-wrap;user-select:text;">${escHtml(t.content||'')}</div></div><div class="card"><div class="ctitle"><b>评论区 (${cmts.length})</b><button class="bmini" id="brDetRef">${ic('refresh',12)} 刷新回复</button></div><div style="display:flex;flex-direction:column;gap:8px;margin-bottom:10px;">${cHtml}</div><div style="display:flex;gap:6px;"><input class="inp" id="brCmtInp" placeholder="发表你的评论..." style="padding:7px 10px;font-size:12.5px;"><button class="btn" id="brCmtGo" style="width:60px;padding:7px 0;">评论</button></div></div>`;
        detBody.querySelector('#brDetRef').onclick=()=>refreshItemComments(t,false);
        const sendCmt=async()=>{const ip=detBody.querySelector('#brCmtInp'),tx=ip.value.trim();if(!tx)return;t.cmts=t.cmts||[];t.cmts.push({author:S.owner.name,content:tx,isUser:true});ip.value='';App.saveState(true);renderTrendDetail(t);await refreshItemComments(t,false);};
        detBody.querySelector('#brCmtGo').onclick=sendCmt;
        detBody.querySelector('#brCmtInp').onkeydown=e=>{if(e.key==='Enter')sendCmt();};
      }
      function openWikiDetail(w){c.querySelector('#brDetTitle').textContent=w.term;detL.classList.add('active');renderWikiDetail(w);}
      function renderWikiDetail(w){
        const cmts=w.cmts||[];
        const cHtml=cmts.length?cmts.map((cm,i)=>`<div style="padding:8px 10px;background:var(--glass-sub);border-radius:10px;font-size:12.5px;line-height:1.5;"><span style="font-size:10px;color:var(--sub);">#${i+1}</span> <b style="color:var(--gold);">${escHtml(cm.author)}：</b>${escHtml(cm.content)}</div>`).join(''):'<div style="font-size:12px;color:var(--sub);">暂无讨论</div>';
        detBody.innerHTML=`<div class="card" style="border-color:var(--b-gold);"><div style="font-size:16px;font-weight:700;color:var(--gold);margin-bottom:4px;">${escHtml(w.term)}</div><div style="font-size:11px;color:var(--sub);margin-bottom:10px;">世界百科词条</div><div style="font-size:13px;line-height:1.7;white-space:pre-wrap;user-select:text;">${escHtml(w.summary||'')}</div></div><div class="card"><div class="ctitle"><b>词条讨论 (${cmts.length})</b><button class="bmini" id="brWikiRef">${ic('refresh',12)} 刷新回复</button></div><div style="display:flex;flex-direction:column;gap:8px;margin-bottom:10px;">${cHtml}</div><div style="display:flex;gap:6px;"><input class="inp" id="brWCmtInp" placeholder="补充讨论或评论..." style="padding:7px 10px;font-size:12.5px;"><button class="btn" id="brWCmtGo" style="width:60px;padding:7px 0;">评论</button></div></div>`;
        detBody.querySelector('#brWikiRef').onclick=()=>refreshItemComments(w,true);
        const sendCmt=async()=>{const ip=detBody.querySelector('#brWCmtInp'),tx=ip.value.trim();if(!tx)return;w.cmts=w.cmts||[];w.cmts.push({author:S.owner.name,content:tx,isUser:true});ip.value='';App.saveState(true);renderWikiDetail(w);await refreshItemComments(w,true);};
        detBody.querySelector('#brWCmtGo').onclick=sendCmt;
        detBody.querySelector('#brWCmtInp').onkeydown=e=>{if(e.key==='Enter')sendCmt();};
      }
      c.querySelector('#brRefTrends').onclick=async()=>{
        if(brBusy)return;brBusy=true;toast('正在刷新世界热搜...');
        try{
          const raw=await C.callPhoneLLM(`你是世界热搜榜引擎。根据当前剧情与世界观，生成 5 条校园或城市实时热搜词条（贴合剧情进展、人物绯闻、赛事或都市奇闻）。只输出 JSON：{"scope":"榜单名如东京校园热搜","trends":[{"title":"热搜标题","tag":"热/爆/新/沸","heat":"24.8万"}]}`,[{role:'user',content:brCtx()+'\n请生成5条最新热搜JSON'}],'世界热搜');
          const ps=C.extractJson(raw),arr=Array.isArray(ps)?ps:(ps?.trends||[]);
          if(!arr.length)throw new Error('未生成热搜');
          if(ps?.scope)S.browser.scope=String(ps.scope).trim();
          S.browser.trends=arr.slice(0,6).map((it,i)=>({id:'tr_'+Date.now()+'_'+i,title:String(it.title||'热点事件'),tag:String(it.tag||'热'),heat:String(it.heat||'12.3万'),author:'',content:'',cmts:[]}));
          App.saveState(true);drawHome();toast('热搜榜已更新');
        }catch(e){alertBox('刷新热搜失败',e.message);}finally{brBusy=false;}
      };
      const doWikiSearch=async()=>{
        const q=c.querySelector('#brSearchInp').value.trim();if(!q||brBusy)return;
        const exist=S.browser.wikis.find(x=>x.term.toLowerCase()===q.toLowerCase());
        if(exist){openWikiDetail(exist);return;}
        brBusy=true;toast(`正在检索百科词条：${q}...`);
        try{
          const raw=await C.callPhoneLLM(`你是世界观百科引擎。请结合已知剧情、角色卡与世界书，为词条「${q}」编写一段客观详实的百科词条（120~260字），并附上 3~4 条网友/角色讨论（角色用符合性格的网名）。只输出 JSON：{"term":"词条名","summary":"百科正文","comments":[{"author":"网名","content":"评论"}]}`,[{role:'user',content:`${brCtx()}\n请检索词条：${q}`}],q);
          const ps=C.extractJson(raw);
          const w={id:'wk_'+Date.now(),term:String(ps.term||q),summary:String(ps.summary||'暂无说明'),cmts:Array.isArray(ps.comments)?ps.comments.slice(0,5).map(cm=>({author:String(cm.author||'网友'),content:String(cm.content||'').trim()})):[]};
          S.browser.wikis.unshift(w);App.saveState(true);drawHome();openWikiDetail(w);
        }catch(e){alertBox('检索失败',e.message);}finally{brBusy=false;}
      };
      c.querySelector('#brSearchBtn').onclick=doWikiSearch;
      c.querySelector('#brSearchInp').onkeydown=e=>{if(e.key==='Enter')doWikiSearch();};
      c.querySelector('#brDetBack').onclick=()=>detL.classList.remove('active');
      drawHome();
    }

    function rDiary(c){
      const S=App.getState(),opts=S.contacts.map(x=>({id:x.id,n:x.name}));
      const dRows=S.diaries.length?S.diaries.map(d=>`<div class="card" style="border-left:3px solid var(--gold);"><div style="display:flex;justify-content:space-between;font-size:11px;color:var(--gold);"><span>${escHtml(d.date)}</span><span>${escHtml(d.author)}</span></div><h4 style="margin:5px 0;color:var(--text);">${escHtml(d.title)}</h4><p style="font-size:12.5px;color:var(--text);line-height:1.65;white-space:pre-wrap;">${escHtml(d.text)}</p></div>`).join(''):'<div class="card" style="text-align:center;color:var(--sub);padding:24px;">暂无日记</div>';
      c.innerHTML=`<div style="padding:14px;"><div class="card" style="border-color:var(--b-gold);"><div style="font-weight:700;color:var(--gold);margin-bottom:8px;">角色心里话日记</div>${opts.length?`<div style="display:flex;gap:8px;"><select class="sel" id="dS" style="flex:1;padding:8px;">${opts.map(o=>`<option value="${o.id}">${escHtml(o.n)}</option>`).join('')}</select><button class="btn" id="dR" style="width:90px;padding:8px 0;">刷新</button></div>`:'<div style="font-size:12px;color:var(--sub);">请先在微信添加好友</div>'}</div>${dRows}</div>`;
      const rb=c.querySelector('#dR');if(rb)rb.onclick=async()=>{const ct=S.contacts.find(x=>x.id===c.querySelector('#dS').value);if(!ct)return;const nm=ct.name.split(' ')[0];toast('生成中...');try{const h=(S.chats[ct.id]||[]).filter(m=>!m.isCallEnd).slice(-6).map(m=>`${m.from==='me'?S.owner.name:nm}:${m.text}`).join('\n');const raw=await C.callPhoneLLM(`设定：\n${C.getContactCardPrompt(ct)}\n${h?'最近聊天：\n'+h+'\n':''}第一人称写500~800字私密日记，第一行标题，第二行起正文。`,[{role:'user',content:'写日记'}],nm);const ls=raw.trim().split('\n').map(s=>s.trim()).filter(Boolean),d=new Date();S.diaries.unshift({author:nm,date:`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`,title:ls.length>1?ls[0]:'今日心事',text:ls.length>1?ls.slice(1).join('\n'):raw.trim()});App.saveState(true);rDiary(c);}catch(e){alertBox('失败',e.message);}};
    }

    function rNotes(c){
      const S=App.getState();
      const rows=S.todos.length?S.todos.map(t=>`<div class="card nR" data-id="${t.id}" style="cursor:pointer;${t.done?'opacity:.5;text-decoration:line-through;':''}">${t.done?'[已完成]':'[待办]'} ${escHtml(t.text)}</div>`).join(''):'<div class="card" style="text-align:center;color:var(--sub);padding:24px;">暂无备忘</div>';
      c.innerHTML=`<div style="padding:14px;"><button class="bmini" id="nA" style="margin-bottom:10px;">新增待办</button>${rows}</div>`;
      c.querySelector('#nA').onclick=()=>openFormModal('新增待办',[{key:'t',label:'待办内容'}],d=>{if(d.t&&d.t.trim()){S.todos.push({id:Date.now(),text:d.t.trim(),done:false});App.saveState(true);rNotes(c);}});
      c.querySelectorAll('.nR').forEach(r=>r.onclick=()=>{const x=S.todos.find(i=>i.id===Number(r.dataset.id));if(x){x.done=!x.done;App.saveState(true);rNotes(c);}});
    }

    function rAlbum(c){
      const S=App.getState();
      c.innerHTML=`<div style="padding:14px;"><button class="btn" id="pA" style="margin-bottom:12px;">导入照片</button><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">${S.photos.map(s=>`<div class="zoom-bg" data-src="${s}" style="aspect-ratio:1;border-radius:8px;background:url(${s}) center/cover;cursor:pointer;"></div>`).join('')}</div></div>`;
      c.querySelector('#pA').onclick=()=>C.pickImage(b=>{S.photos.push(b);App.saveState(true);rAlbum(c);},1200);
      c.querySelectorAll('.zoom-bg').forEach(el=>el.onclick=()=>C.openImgView(el.dataset.src));
    }

    function rShop(c){
      const S=App.getState();
      const gHtml=S.goods.length?`<div class="shop-grid">${S.goods.map(g=>`<div class="gcard"><b>${escHtml(g.name)}</b><div style="color:var(--gold);font-weight:700;">¥${g.price.toLocaleString()}</div><button class="btn gb" data-id="${g.id}" style="padding:6px 0;font-size:12px;">购买</button></div>`).join('')}</div>`:'<div class="card" style="text-align:center;color:var(--sub);padding:24px;">暂无商品</div>';
      c.innerHTML=`<div style="padding:14px;"><button class="bmini" id="gA" style="margin-bottom:10px;">上架商品</button>${gHtml}</div>`;
      c.querySelector('#gA').onclick=()=>openFormModal('上架商品',[{key:'n',label:'商品名称'},{key:'p',label:'价格',type:'number',value:'100'}],d=>{if(d.n&&d.n.trim()){S.goods.push({id:'g_'+Date.now(),name:d.n.trim(),price:Number(d.p)||0});App.saveState(true);rShop(c);}});
      c.querySelectorAll('.gb').forEach(b=>b.onclick=()=>{const g=S.goods.find(x=>x.id===b.dataset.id);if(!g)return;S.wallet.bal-=g.price;S.wallet.tx.unshift({t:g.name,a:-g.price,time:'刚刚'});App.saveState(true);toast('已购入：'+g.name);});
    }

    function rWallet(c){
      const S=App.getState();
      const txHtml=S.wallet.tx.length?S.wallet.tx.map(x=>`<div class="card" style="display:flex;justify-content:space-between;"><span>${escHtml(x.t)}</span><span style="color:${x.a>=0?'var(--ok)':'var(--danger)'};">${x.a>0?'+':''}${x.a.toLocaleString()}</span></div>`).join(''):'<div class="card" style="text-align:center;color:var(--sub);">暂无账单</div>';
      c.innerHTML=`<div style="padding:16px;text-align:center;"><div style="color:var(--sub);font-size:12px;">可用余额</div><div style="font-size:28px;font-weight:800;color:var(--gold);margin:8px 0;">¥${S.wallet.bal.toLocaleString()}</div><button class="bmini" id="wB" style="margin-bottom:14px;">修改余额</button><div style="text-align:left;">${txHtml}</div></div>`;
      c.querySelector('#wB').onclick=()=>openFormModal('修改余额',[{key:'v',label:'设置余额',type:'number',value:String(S.wallet.bal)}],d=>{if(d.v!==''&&!isNaN(Number(d.v))){S.wallet.bal=Number(d.v);App.saveState(true);rWallet(c);}});
    }

    function rTheme(c){
      const S=App.getState(),u=S.uiTheme,pCol=u.phoneTextColor||'#ffffff';
      c.innerHTML=`<div style="padding:14px;display:flex;flex-direction:column;gap:10px;"><div class="card" style="border-color:var(--b-gold);"><div class="ctitle"><b style="color:var(--gold);">手机壁纸（同步三屏）</b></div><div style="display:flex;gap:8px;"><button class="btn" id="bgB" style="flex:2;">选择壁纸</button><button class="bmini danger" id="bgC" style="flex:1;">恢复默认</button></div></div><div class="card" style="border-color:var(--b-gold);"><div class="ctitle"><b style="color:var(--gold);">手机主屏字体颜色</b><span id="pCH" style="font-size:11px;color:var(--sub);">${pCol}</span></div><div class="color-row"><input type="color" id="pTC" value="${pCol}"><span style="font-size:12px;color:var(--sub);">自由选色或点下方：</span></div><div class="preset-dots"><span class="pdot" data-c="#ffffff" style="background:#fff;color:#111;">纯白</span><span class="pdot" data-c="#1c1c1e" style="background:#1c1c1e;color:#fff;">深黑</span><span class="pdot" data-c="#4a3728" style="background:#4a3728;color:#fff;">奶茶棕</span><span class="pdot" data-c="#d4af37" style="background:#d4af37;color:#111;">香槟金</span><span class="pdot" data-c="#ffb7c5" style="background:#ffb7c5;color:#222;">樱花粉</span><span class="pdot" data-c="#2b4c7e" style="background:#2b4c7e;color:#fff;">海盐蓝</span></div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;padding-top:10px;border-top:1px solid var(--b-light);"><span style="font-size:12px;">开启主屏文字微阴影</span><input type="checkbox" id="pTS" ${u.phoneTextShadow!==false?'checked':''} style="width:19px;height:19px;accent-color:var(--gold);"></div></div></div>`;
      c.querySelector('#bgB').onclick=()=>C.pickImage(b=>{u.phoneBgImg=b;C.applyUiTheme();App.saveState(true);toast('壁纸已同步三屏');});
      c.querySelector('#bgC').onclick=()=>{u.phoneBgImg='';C.applyUiTheme();App.saveState(true);};
      const ci=c.querySelector('#pTC'),he=c.querySelector('#pCH'),sc=v=>{u.phoneTextColor=v;ci.value=v;he.textContent=v;C.applyUiTheme();App.saveState(true);};
      ci.oninput=e=>sc(e.target.value);
      c.querySelector('#pTS').onchange=e=>{u.phoneTextShadow=e.target.checked;C.applyUiTheme();App.saveState(true);};
      c.querySelectorAll('.pdot').forEach(p=>p.onclick=()=>sc(p.dataset.c));
    }

    function rPhone(c){
      c.innerHTML=`<div style="padding:24px;text-align:center;"><div id="dd" style="font-size:22px;color:var(--gold);margin-bottom:16px;">拨号盘</div><div class="numpad" style="margin:0 auto;">${['1','2','3','4','5','6','7','8','9','*','0','#'].map(k=>`<button class="num-key pk" data-k="${k}">${k}</button>`).join('')}</div><button class="btn" id="pG" style="max-width:220px;margin-top:16px;">呼叫</button></div>`;
      let n='';c.querySelectorAll('.pk').forEach(b=>b.onclick=()=>{n+=b.dataset.k;c.querySelector('#dd').textContent=n;});
      c.querySelector('#pG').onclick=()=>toast('呼出 '+n);
    }

    function rContacts(c){
      const S=App.getState();
      const rows=S.contacts.length?S.contacts.map(x=>{const av=C.getCtAv(x);return `<div class="card" style="display:flex;justify-content:space-between;align-items:center;"><div style="display:flex;align-items:center;gap:9px;"><div class="av" style="width:32px;height:32px;${C.avStyle(av.img)}">${av.img?'':escHtml(av.txt)}</div><span>${escHtml(x.name)}</span></div><button class="bmini qC" data-id="${x.id}">微信通话</button></div>`;}).join(''):'<div class="card" style="text-align:center;color:var(--sub);padding:24px;">暂无联系人</div>';
      c.innerHTML=`<div style="padding:14px;">${rows}</div>`;
      c.querySelectorAll('.qC').forEach(b=>b.onclick=()=>{
        window.StoryWechat?.unlockAudio();
        C.openApp('wechat');
        setTimeout(()=>{const r=document.querySelector(`[data-cid="${b.dataset.id}"]`);if(r){r.click();setTimeout(()=>{const cb=$('wpCall');if(cb)cb.click();},150);}},80);
      });
    }

    const APPS={
      settings:rSettings,
      forum:rForum,
      collection:rCollection,
      notes:rNotes,
      album:rAlbum,
      diary:rDiary,
      shopping:rShop,
      wallet:rWallet,
      theme:rTheme,
      phone:rPhone,
      browser:rBrowser,
      contacts:rContacts
    };

    window.StoryPhoneApps={
      render(id,container){
        const fn=APPS[id];
        if(fn)fn(container);
      }
    };
  }

  if(window.StoryApp)initPhoneApps();
  else window.addEventListener('StoryAppReady',initPhoneApps,{once:true});
})();
