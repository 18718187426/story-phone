(function(){
  function initStoryFeed(){
    const App=window.StoryApp;
    if(!App||!App.core)return;
    const C=App.core;
    const $=C.$;
    const {ic,escHtml,toast,openFormModal}=App.ui;

    const feedEl=$('storyFeed'),storyInpEl=$('storyInput');
    let previewHtmlList=[],curPreviewCode='',storyDraftAtts=[];
    let navFabTimer=null,progScrollUntil=0,userAtBottom=true,lastTouchY=0;
    let sHits=[],sPos=0;

    if(!document.getElementById('sideSwipeStyle')){
      const st=document.createElement('style');
      st.id='sideSwipeStyle';
      st.textContent=`
        .side-mask{display:flex!important;visibility:hidden;pointer-events:none;background:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;transition:visibility .28s;}
        .side-mask::before{content:"";position:fixed;inset:0;background:rgba(0,0,0,.55);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);opacity:var(--sd-op,0);pointer-events:none;transition:opacity .26s ease;}
        .side-mask.show{visibility:visible;pointer-events:auto;--sd-op:1;transition:visibility 0s;}
        .side-mask .side-panel{position:relative;z-index:1;transform:translateX(-100%);transition:transform .28s cubic-bezier(.22,1,.36,1);will-change:transform;}
        .side-mask.show .side-panel{transform:translateX(0);}
        .side-mask.dragging::before,.side-mask.dragging .side-panel{transition:none!important;}
      `;
      document.head.appendChild(st);
    }

    function autoGrowStoryInput(){
      if(!storyInpEl)return;
      storyInpEl.style.height='auto';
      const maxH=112;
      storyInpEl.style.height=Math.min(maxH,Math.max(28,storyInpEl.scrollHeight))+'px';
      storyInpEl.style.overflowY=storyInpEl.scrollHeight>maxH?'auto':'hidden';
    }
    storyInpEl.addEventListener('input',autoGrowStoryInput);

    const expInpBtn=$('btnExpandStoryInp');
    if(expInpBtn){
      expInpBtn.innerHTML=ic('expand',14);
      expInpBtn.onclick=()=>{
        C.openEditModal('编辑剧情输入内容',storyInpEl.value,nv=>{
          storyInpEl.value=nv;
          autoGrowStoryInput();
          storyInpEl.focus();
        },true);
      };
    }

    function openHtmlPreview(code){curPreviewCode=String(code||'');$('htmlPrevFrame').srcdoc=curPreviewCode;$('htmlPrevMask').classList.add('show');}
    $('htmlPrevClose').onclick=()=>{$('htmlPrevMask').classList.remove('show');$('htmlPrevFrame').srcdoc='';};
    $('htmlPrevCopy').onclick=()=>C.copyText(curPreviewCode);
    function extractFirstHtmlCode(raw){const s=String(raw||''),m=s.match(/```(?:html|htm)\s*\n([\s\S]*?)```/i);if(m)return m[1].trim();const m2=s.match(/```\s*\n(\s*(?:<!doctype\s+html|<html)[\s\S]*?)```/i);if(m2)return m2[1].trim();if(/<!doctype\s+html|<html[\s>]/i.test(s))return s.trim();return '';}

    function renderRichContent(raw){
      const S=App.getState();
      if(!S.uiTheme.stRenderHtml)return escHtml(raw);
      let s=String(raw||'');const blks=[];
      s=s.replace(/```(\w*)\n([\s\S]*?)```/g,(_,l,code)=>{
        const i=blks.length,lg=String(l||'').toLowerCase(),trimmed=code.trim();
        const isHtml=lg==='html'||lg==='htm'||(!lg&&/^<!doctype\s+html|^<html/i.test(trimmed));
        if(isHtml){
          const pid=previewHtmlList.length;previewHtmlList.push(trimmed);
          if(/<!doctype\s+html|<html\b|<head\b|<body\b|<script\b/i.test(trimmed))blks.push(`<div class="html-code-wrap"><div class="html-code-hd"><span>HTML (${trimmed.length}字)</span><div style="display:flex;gap:5px;"><button class="bmini html-eye-btn" data-pid="${pid}" style="padding:2px 8px;">${ic('eye',12)}</button><button class="bmini html-cp-btn" data-pid="${pid}" style="padding:2px 8px;">${ic('copy',12)}</button></div></div><pre><code>${escHtml(trimmed)}</code></pre></div>`);
          else blks.push(`<div style="margin:6px 0;"><div style="display:flex;justify-content:flex-end;margin-bottom:4px;"><button class="bmini html-eye-btn" data-pid="${pid}" style="padding:2px 7px;">${ic('eye',12)}</button></div>${trimmed.replace(/<script[\s\S]*?<\/script>/gi,'')}</div>`);
        }else blks.push(`<pre><code>${escHtml(code.trimEnd())}</code></pre>`);
        return `@@B_${i}@@`;
      });
      if(/<(div|details|summary|table|style|span|hr|br|b|i|blockquote|section|article|p|h[1-6])\b/i.test(s))s=s.replace(/<script[\s\S]*?<\/script>/gi,'').replace(/\n/g,'<br>');
      else s=escHtml(s).replace(/^###\s+(.+)$/gm,'<div style="font-size:15px;font-weight:700;color:var(--gold);margin:6px 0;">$1</div>').replace(/^##\s+(.+)$/gm,'<div style="font-size:16px;font-weight:700;color:var(--gold);margin:8px 0;">$1</div>').replace(/^>\s+(.+)$/gm,'<blockquote>$1</blockquote>').replace(/^---$/gm,'<hr>').replace(/\*\*([\s\S]+?)\*\*/g,'<b>$1</b>').replace(/\*([^\*\n]+?)\*/g,'<i>$1</i>').replace(/`([^`\n]+?)`/g,'<code>$1</code>').replace(/\n/g,'<br>');
      blks.forEach((b,i)=>s=s.replace(`@@B_${i}@@`,b));return s;
    }

    function renderStoryAttachBar(){
      const bar=$('storyAttachBar');
      if(!storyDraftAtts.length){bar.classList.remove('show');bar.innerHTML='';return;}
      bar.classList.add('show');
      bar.innerHTML=storyDraftAtts.map((a,i)=>{const sz=C.fmtSize(a.size||(a.text?new Blob([a.text]).size:0));return a.type==='image'?`<div class="att-chip"><img src="${a.data}" alt=""><span>${escHtml(a.name||'图片')}${sz?` (${sz})`:''}</span><button class="att-rm" data-i="${i}">×</button></div>`:`<div class="att-chip">${ic('file',13)}<span>${escHtml(a.name)}${sz?` (${sz})`:''}</span><button class="att-rm" data-i="${i}">×</button></div>`;}).join('');
      bar.querySelectorAll('.att-rm').forEach(b=>b.onclick=()=>{storyDraftAtts.splice(Number(b.dataset.i),1);renderStoryAttachBar();});
    }
    $('btnStoryAttach').onclick=()=>{$('storyAttIn').value='';$('storyAttIn').click();};
    $('storyAttIn').onchange=e=>{
      const fs=Array.from(e.target.files||[]);if(!fs.length)return;
      fs.forEach(f=>{
        const r=new FileReader();
        if((f.type||'').startsWith('image/')||/\.(png|jpe?g|webp|gif|bmp)$/i.test(f.name)){r.onload=ev=>C.resizeDataUrl(ev.target.result,1024,d=>{storyDraftAtts.push({type:'image',name:f.name,size:f.size||0,data:d});renderStoryAttachBar();});r.readAsDataURL(f);}
        else{r.onload=ev=>{const txt=String(ev.target.result||'').slice(0,2000000);storyDraftAtts.push({type:'file',name:f.name,size:f.size||new Blob([txt]).size,text:txt});renderStoryAttachBar();};r.readAsText(f,'utf-8');}
      });
    };

    const isNearBottom=el=>(el.scrollHeight-el.scrollTop-el.clientHeight)<56;
    function setFeedScroll(val){progScrollUntil=Date.now()+180;feedEl.scrollTop=val;}
    function showNavFab(){
      const fab=$('storyNavFab');
      if(!fab||!C.getCurSess().messages.length)return;
      fab.classList.add('show');
      clearTimeout(navFabTimer);
      navFabTimer=setTimeout(()=>fab.classList.remove('show'),2000);
    }
    feedEl.addEventListener('touchstart',e=>{lastTouchY=e.touches[0]?.clientY||0;},{passive:true});
    feedEl.addEventListener('touchmove',e=>{const y=e.touches[0]?.clientY||0;if(y-lastTouchY>4)userAtBottom=false;lastTouchY=y;showNavFab();},{passive:true});
    feedEl.addEventListener('wheel',e=>{if(e.deltaY<0)userAtBottom=false;showNavFab();},{passive:true});
    feedEl.addEventListener('scroll',()=>{if(Date.now()<progScrollUntil)return;userAtBottom=isNearBottom(feedEl);showNavFab();},{passive:true});
    $('storyNavFab').addEventListener('click',showNavFab);

    /* === 原生跟手抽屉手势：右滑跟手拉出 / 左滑跟手推回 === */
    const shellEl=$('storyShell'),sessDrawerEl=$('sessDrawer'),sidePanelEl=sessDrawerEl?.querySelector('.side-panel');
    if(shellEl&&sessDrawerEl&&sidePanelEl){
      let swState='idle',swX=0,swY=0,swLastX=0,swLastT=0,swVx=0,swCur=0,swPw=300;
      const hasBlockingOverlay=()=>!!(
        $('phoneOverlay')?.classList.contains('open')||
        sessDrawerEl.classList.contains('show')||
        $('storyDrawer')?.classList.contains('show')||
        $('creamMask')?.classList.contains('show')||
        $('mapMask')?.classList.contains('show')||
        $('galMask')?.classList.contains('show')
      );
      shellEl.addEventListener('touchstart',e=>{
        swState='idle';
        if(e.touches.length!==1||hasBlockingOverlay())return;
        if(window.getSelection&&String(window.getSelection()).trim())return;
        if(e.target.closest('input,textarea,select,pre,.attach-tray,.html-code-wrap'))return;
        swX=swLastX=e.touches[0].clientX;
        swY=e.touches[0].clientY;
        swLastT=Date.now();swVx=0;swCur=0;
        swState='pending';
      },{passive:true});
      shellEl.addEventListener('touchmove',e=>{
        if(swState==='idle'||swState==='cancel')return;
        const t=e.touches[0];if(!t)return;
        const dx=t.clientX-swX,dy=t.clientY-swY,now=Date.now();
        if(swState==='pending'){
          if(Math.abs(dx)<8&&Math.abs(dy)<8)return;
          if(dx>8&&dx>Math.abs(dy)*1.3){
            swState='drag';
            sessDrawerEl.classList.add('dragging');
            sidePanelEl.style.transform='translateX(-100%)';
            sessDrawerEl.style.setProperty('--sd-op','0');
            window.StoryBackend?.openSessSidebar();
            swPw=sidePanelEl.offsetWidth||300;
          }else{
            swState='cancel';
            return;
          }
        }
        if(swState==='drag'){
          e.preventDefault();
          const dt=Math.max(1,now-swLastT);
          swVx=(t.clientX-swLastX)/dt;
          swLastX=t.clientX;swLastT=now;
          swCur=Math.max(0,Math.min(swPw,dx));
          const p=swCur/swPw;
          sidePanelEl.style.transform=`translateX(${swCur-swPw}px)`;
          sessDrawerEl.style.setProperty('--sd-op',p.toFixed(3));
        }
      },{passive:false});
      const finishOpenDrag=()=>{
        if(swState!=='drag'){swState='idle';return;}
        if(Date.now()-swLastT>100)swVx=0;
        const shouldOpen=(swCur>swPw*0.34&&swVx>-0.25)||(swVx>0.35&&swCur>24);
        sessDrawerEl.classList.remove('dragging');
        void sidePanelEl.offsetWidth;
        sidePanelEl.style.transform='';
        sessDrawerEl.style.removeProperty('--sd-op');
        if(!shouldOpen)sessDrawerEl.classList.remove('show');
        swState='idle';
      };
      shellEl.addEventListener('touchend',finishOpenDrag,{passive:true});
      shellEl.addEventListener('touchcancel',finishOpenDrag,{passive:true});

      let sdState='idle',sdX=0,sdY=0,sdLastX=0,sdLastT=0,sdVx=0,sdCur=0,sdPw=300;
      sessDrawerEl.addEventListener('touchstart',e=>{
        sdState='idle';
        if(e.touches.length!==1||!sessDrawerEl.classList.contains('show'))return;
        sdX=sdLastX=e.touches[0].clientX;
        sdY=e.touches[0].clientY;
        sdLastT=Date.now();sdVx=0;sdCur=0;
        sdState='pending';
      },{passive:true});
      sessDrawerEl.addEventListener('touchmove',e=>{
        if(sdState==='idle'||sdState==='cancel')return;
        const t=e.touches[0];if(!t)return;
        const dx=t.clientX-sdX,dy=t.clientY-sdY,now=Date.now();
        if(sdState==='pending'){
          if(Math.abs(dx)<8&&Math.abs(dy)<8)return;
          if(dx<-8&&Math.abs(dx)>Math.abs(dy)*1.25){
            sdState='drag';
            sdPw=sidePanelEl.offsetWidth||300;
            sessDrawerEl.classList.add('dragging');
          }else{
            sdState='cancel';
            return;
          }
        }
        if(sdState==='drag'){
          e.preventDefault();
          const dt=Math.max(1,now-sdLastT);
          sdVx=(t.clientX-sdLastX)/dt;
          sdLastX=t.clientX;sdLastT=now;
          sdCur=Math.min(0,Math.max(-sdPw,dx));
          const p=1+sdCur/sdPw;
          sidePanelEl.style.transform=`translateX(${sdCur}px)`;
          sessDrawerEl.style.setProperty('--sd-op',p.toFixed(3));
        }
      },{passive:false});
      const finishCloseDrag=()=>{
        if(sdState!=='drag'){sdState='idle';return;}
        if(Date.now()-sdLastT>100)sdVx=0;
        const shouldClose=(Math.abs(sdCur)>sdPw*0.28&&sdVx<0.25)||(sdVx<-0.35&&sdCur<-24);
        sessDrawerEl.classList.remove('dragging');
        void sidePanelEl.offsetWidth;
        sidePanelEl.style.transform='';
        sessDrawerEl.style.removeProperty('--sd-op');
        if(shouldClose)sessDrawerEl.classList.remove('show');
        sdState='idle';
      };
      sessDrawerEl.addEventListener('touchend',finishCloseDrag,{passive:true});
      sessDrawerEl.addEventListener('touchcancel',finishCloseDrag,{passive:true});
    }

    function getStoryMsgEls(){return Array.from(feedEl.querySelectorAll('.s-msg'));}
    function getCurrentVisibleMsgIdx(){const els=getStoryMsgEls();if(!els.length)return -1;const fTop=feedEl.getBoundingClientRect().top+28;let best=0,bestDist=Infinity;els.forEach((el,i)=>{const dist=Math.abs(el.getBoundingClientRect().top-fTop);if(dist<bestDist){bestDist=dist;best=i;}});return best;}
    function scrollToMsgIdx(idx){const els=getStoryMsgEls();if(!els.length)return;els[Math.max(0,Math.min(els.length-1,idx))].scrollIntoView({behavior:'smooth',block:'start'});}
    $('navFirst').onclick=()=>{userAtBottom=false;scrollToMsgIdx(0);};
    $('navPrev').onclick=()=>{userAtBottom=false;const i=getCurrentVisibleMsgIdx();if(i>=0)scrollToMsgIdx(i-1);};
    $('navNext').onclick=()=>{const i=getCurrentVisibleMsgIdx();if(i>=0)scrollToMsgIdx(i+1);};
    $('navLast').onclick=()=>{userAtBottom=true;const els=getStoryMsgEls();if(els.length)els[els.length-1].scrollIntoView({behavior:'smooth',block:'end'});};

    function forkSessionAt(msgIdx){
      const S=App.getState(),cur=C.getCurSess();
      const sliced=JSON.parse(JSON.stringify((cur.messages||[]).slice(0,msgIdx+1)));
      sliced.forEach(m=>(m.swipes||[]).forEach(sw=>{sw.generating=false;}));
      const ns=App.makeSess(`${cur.title} · 分支#${msgIdx+1}`,cur);
      ns.messages=sliced;S.sessions.unshift(ns);S.activeSessionId=ns.id;App.saveState(true);
      C.syncQuickModelBar();C.syncSendBtn();C.renderTopLoc();renderStory(false);
      toast(`已从 #${msgIdx+1} 创建分支窗口：${ns.title}`);
    }

    function sendChoiceDirect(actText){
      const tx=C.cleanOptTxt(actText);if(!tx)return;
      if(C.isSessBusy(C.getCurSess().id)){toast('当前窗口正在生成中，请先暂停');return;}
      if($('phoneOverlay').classList.contains('open'))C.closePhoneOverlay();
      storyInpEl.value=tx;$('btnStorySend').click();
    }

    function openStatusCreamCard(sc){
      const fields=C.normalizeStatusFields(sc);if(!fields.length)return;
      const box=$('creamCardBox');
      box.innerHTML=`
        <div class="cream-head">
          <div class="cream-av">${ic('summary',22)}</div>
          <div style="min-width:0;flex:1;"><div class="cream-name">当前状态档案</div><div class="cream-sub">自动识别世界书全部栏目 (${fields.length}项)</div></div>
          <button class="cream-x" id="creamClose">×</button>
        </div>
        <div style="margin-top:12px;">
          ${fields.map(f=>`<div class="cream-info-row"><div class="cream-info-k">▪ ${escHtml(f.k)}</div><div class="cream-info-v">${escHtml(f.v)}</div></div>`).join('')}
        </div>`;
      box.querySelector('#creamClose').onclick=()=>$('creamMask').classList.remove('show');
      $('creamMask').classList.add('show');
    }

    function openCreamCard(entry,sessCtx){
      const S=App.getState(),sess=sessCtx||C.getCurSess(),nm=String(entry?.name||'').trim();if(!nm)return;
      const card=C.findCardByName(nm),av=C.getNameAv(nm),box=$('creamCardBox');
      const saved=sess.charStats[nm]||(card&&sess.charStats[card.name])||{};
      const mergedStats={...(saved.stats||{}),...(entry.stats||{})};
      const activeDefs=C.getActiveStatsForSess(sess),allStatNames=[...new Set([...activeDefs.map(x=>x.name),...Object.keys(mergedStats)])];
      const statsHtml=allStatNames.map(sn=>{
        const def=S.statDefs.find(x=>x.name===sn)||{name:sn,max:300},st=mergedStats[sn]||{val:sn==='爱慕值'?null:0,delta:'',label:sn==='爱慕值'?'未解锁（好感满150解锁）':''};
        const isLocked=st.val===null||st.val===undefined||String(st.label||'').includes('未解锁'),numVal=isLocked?0:Math.max(0,Number(st.val)||0),pct=isLocked?0:Math.min(100,Math.round((numVal/(Number(def.max)||300))*100)),dlt=String(st.delta||'').trim(),isNeg=dlt.startsWith('-');
        return `<div class="cream-sbox" data-sn="${escHtml(sn)}" style="cursor:pointer;"><div class="cream-srow"><div><b style="color:#4a3726;">${escHtml(sn)}</b>${dlt?`<span class="cream-dlt ${isNeg?'neg':''}">${escHtml(dlt)}</span>`:''}</div><div style="display:flex;align-items:center;gap:6px;">${st.label?`<span class="cream-stag">${escHtml(st.label)}</span>`:''}<b style="color:#6d4f32;">${isLocked?'未解锁':`${numVal}/${def.max||300}`}</b></div></div><div class="cream-bar"><div class="cream-fill" style="width:${pct}%;"></div></div></div>`;
      }).join('');
      const mems=card&&Array.isArray(card.memories)?card.memories:[];
      const memHtml=mems.length?mems.map((m,idx)=>`<div class="cream-mem-it ${m.enabled===false?'off':''}"><input type="checkbox" class="cm-tg" data-i="${idx}" ${m.enabled!==false?'checked':''} style="margin-top:3px;accent-color:#b8860b;"><div style="flex:1;word-break:break-word;">${escHtml(m.text)}</div><div class="cream-mem-act"><button class="cream-btn cm-ed" data-i="${idx}" style="padding:2px 6px;font-size:10px;">改</button><button class="cream-btn cm-dl" data-i="${idx}" style="padding:2px 6px;font-size:10px;color:#b9384a;">×</button></div></div>`).join(''):'<div style="font-size:11.5px;color:#9b8872;padding:4px 2px;">暂无专属记忆，剧情互动或微信存入会自动收录。</div>';
      box.innerHTML=`<div class="cream-head"><div class="cream-av" style="${C.avStyle(av.img)}">${av.img?'':escHtml(av.txt)}</div><div style="min-width:0;flex:1;"><div class="cream-name">${escHtml(card?card.name:nm)}</div><div class="cream-sub">${escHtml(entry.role||saved.role||'点击任意数值条可直接修改')}</div></div><button class="cream-x" id="creamClose">×</button></div><div class="cream-stats">${statsHtml}</div><div class="cream-sec-ttl"><span>此刻心声</span><button class="cream-btn" id="creamEditVal" style="padding:2px 8px;font-size:10.5px;">改数值</button></div><div class="cream-thought">${escHtml(entry.thought||saved.thought||'（此刻正静静注视着你。）')}</div><div class="cream-sec-ttl"><span>角色记忆 (${mems.filter(x=>x.enabled!==false).length}/${mems.length})</span></div><div class="cream-mem-list">${memHtml}</div><div style="display:flex;gap:6px;margin-top:8px;"><input class="cream-inp" id="cmNewInp" placeholder="手动添加一条关于你们的记忆..."><button class="cream-btn" id="cmNewAdd" style="flex-shrink:0;">添加</button></div>`;
      box.querySelector('#creamClose').onclick=()=>$('creamMask').classList.remove('show');
      const triggerStatEdit=prefStat=>{
        const chosen=prefStat||allStatNames[0]||'好感度',curSt=mergedStats[chosen]||{val:0,label:''};
        openFormModal(`修改【${card?card.name:nm}】数值`,[{key:'sn',label:'选择数值维度',type:'select',value:chosen,options:allStatNames.map(x=>({v:x,t:x}))},{key:'val',label:'当前数值（留空或填 未解锁 则保持锁定）',type:'text',value:curSt.val===null||curSt.val===undefined?'':String(curSt.val),placeholder:'例如：65'},{key:'lbl',label:'等级 / 阶段标签（可选）',type:'text',value:curSt.label||'',placeholder:'例如：B级·朋友'}],data=>{
          const key=data.sn||chosen,rawV=String(data.val||'').trim(),isLk=!rawV||rawV==='未解锁'||isNaN(Number(rawV)),obj={val:isLk?null:Number(rawV),delta:'',label:String(data.lbl||'').trim()||(isLk?'未解锁':'')};
          entry.stats=entry.stats||{};entry.stats[key]=obj;const storeName=card?card.name:nm;
          sess.charStats[storeName]=sess.charStats[storeName]||{role:entry.role||'',stats:{},thought:entry.thought||''};sess.charStats[storeName].stats[key]=obj;
          if(storeName!==nm)sess.charStats[nm]=sess.charStats[storeName];App.saveState(true);renderStory(true);openCreamCard(entry,sess);toast(`已更新 ${key}`);
        },'保存数值');
      };
      box.querySelector('#creamEditVal').onclick=()=>triggerStatEdit(allStatNames[0]);
      box.querySelectorAll('.cream-sbox').forEach(el=>el.onclick=()=>triggerStatEdit(el.dataset.sn));
      box.querySelector('#cmNewAdd').onclick=()=>{const tx=box.querySelector('#cmNewInp').value.trim();if(!tx)return;const k=C.getOrCreateCardForMemory(nm);if(!k)return;k.memories.push({id:'m_'+Date.now(),text:tx,enabled:true});App.saveState(true);openCreamCard(entry,sess);toast('记忆已添加并同步');};
      box.querySelectorAll('.cm-tg').forEach(el=>el.onchange=()=>{if(!card)return;const m=card.memories[Number(el.dataset.i)];if(m){m.enabled=el.checked;App.saveState(true);openCreamCard(entry,sess);}});
      box.querySelectorAll('.cm-ed').forEach(b=>b.onclick=()=>{if(!card)return;const m=card.memories[Number(b.dataset.i)];if(!m)return;C.openEditModal(`编辑【${card.name}】记忆`,m.text,nv=>{if(nv.trim()){m.text=nv.trim();App.saveState(true);openCreamCard(entry,sess);toast('记忆已修改');}},true);});
      box.querySelectorAll('.cm-dl').forEach(b=>b.onclick=()=>{if(!card)return;card.memories.splice(Number(b.dataset.i),1);App.saveState(true);openCreamCard(entry,sess);toast('已删除记忆');});
      $('creamMask').classList.add('show');
    }
    function openCreamCardByName(name,sessCtx){const sess=sessCtx||C.getPhoneSess(),k=C.findCardByName(name),nm=k?k.name:String(name||'').trim(),sv=sess.charStats[nm]||sess.charStats[name]||{};openCreamCard({name:nm,role:sv.role||'',stats:sv.stats||{},thought:sv.thought||''},sess);}
    $('creamMask').onclick=e=>{if(e.target===$('creamMask'))$('creamMask').classList.remove('show');};

    function runSearch(){
      const q=$('searchInput').value.trim().toLowerCase(),ms=C.getCurSess().messages;
      document.querySelectorAll('.s-msg.match-hit').forEach(el=>el.classList.remove('match-hit'));
      sHits=[];sPos=0;if(!q){$('searchCnt').textContent='0/0';return;}
      ms.forEach((m,i)=>{if((m.content||'').toLowerCase().includes(q))sHits.push(i);});
      if(!sHits.length){$('searchCnt').textContent='0/0';return;}
      jumpSearch(0);
    }
    function jumpSearch(p){
      if(!sHits.length)return;
      sPos=(p+sHits.length)%sHits.length;
      $('searchCnt').textContent=`${sPos+1}/${sHits.length}`;
      document.querySelectorAll('.s-msg.match-hit').forEach(el=>el.classList.remove('match-hit'));
      const el=document.querySelector(`.s-msg[data-idx="${sHits[sPos]}"]`);
      if(el){el.classList.add('match-hit');el.scrollIntoView({behavior:'smooth',block:'center'});}
    }
    $('btnStorySearch').onclick=()=>{$('searchBar').classList.toggle('show');if($('searchBar').classList.contains('show'))$('searchInput').focus();else{$('searchInput').value='';runSearch();}};
    $('searchClose').onclick=()=>{$('searchBar').classList.remove('show');$('searchInput').value='';runSearch();};
    $('searchInput').oninput=runSearch;$('searchPrev').onclick=()=>jumpSearch(sPos-1);$('searchNext').onclick=()=>jumpSearch(sPos+1);

    function renderStory(keep){
      const S=App.getState();
      previewHtmlList=[];
      const sess=C.getCurSess(),sid=sess.id,ms=sess.messages,prev=feedEl.scrollTop,rich=!!S.uiTheme.stRenderHtml;
      const job=window.StoryEngine?.getRunningJob(sid)||null,curBusy=!!job;
      C.syncSendBtn();
      $('storyNavFab').style.display=ms.length?'flex':'none';
      if(!ms.length){
        $('storyNavFab').classList.remove('show');
        const wbLen=C.getActiveBooksForSess(sess).length;
        const ccLen=C.getBoundCardsForSess(sess).length;
        const isPhTag=sess.id===S.phoneLinkedSessionId?'(已绑手机)':'';
        const stLbl=sess.statusCardEnabled!==false?'开':'关';
        feedEl.innerHTML=`<div style="margin:auto;text-align:center;color:var(--sub);font-size:13px;padding:30px 18px;line-height:1.85;">当前窗口：<b style="color:var(--gold);">${escHtml(sess.title)}</b> ${isPhTag}<br>已勾选 <b>${wbLen}</b> 世界书 · <b>${ccLen}</b> 角色卡 · 状态卡：<b>${stLbl}</b><br>点左上角菜单或向右滑可切换存档、多窗口并发对话与管理后台库。</div>`;
        return;
      }
      const firstStatName=C.getActiveStatsForSess(sess)[0]?.name||'好感度';
      const lastIdx=ms.length-1,showStatusCard=sess.statusCardEnabled!==false,showChoices=sess.choicesEnabled!==false;
      feedEl.innerHTML=ms.map((m,i)=>{
        const ai=m.role==='assistant',sw=Array.isArray(m.swipes)?m.swipes:null;
        const si=sw?(m.swipeIdx||0):0,st=sw?sw.length:1,curSw=sw?sw[si]:null;
        const cm=ai&&curSw?.model?curSw.model:'';
        const tsStr=C.fmtMsgTime(curSw?.ts||m.ts);
        const isHidden=!!m.hiddenFromAi;
        const hideTag=isHidden?` <button class="bmini s-unhide" data-idx="${i}" style="padding:1px 6px;font-size:10px;border-color:var(--gold);color:var(--gold);margin-left:4px;" title="点击恢复发送给模型">已隐藏·不发送</button>`:'';
        const isWarnModel=cm.includes('⚠');
        const swH=`<div style="display:flex;align-items:center;gap:6px;">${cm?`<span class="swipe-model-tag" style="${isWarnModel?'background:rgba(255,77,79,.22);color:#ff4d4f;max-width:190px;':''}">${escHtml(cm)}</span>`:''}${st>1?`<div class="swipe-bar"><button class="swipe-btn s-prev" data-idx="${i}" ${si<=0?'disabled':''}>‹</button><span class="swipe-info">${si+1}/${st}</span><button class="swipe-btn s-next" data-idx="${i}" ${si>=st-1?'disabled':''}>›</button></div>`:''}</div>`;
        const hasHtml=!!extractFirstHtmlCode(m.content);
        const atts=Array.isArray(curSw?.attachments)?curSw.attachments:(Array.isArray(m.attachments)?m.attachments:[]);
        const attHtml=atts.length?`<div class="msg-atts">${atts.map(a=>{
          const sz=C.fmtSize(a.size||(a.text?new Blob([a.text]).size:0));
          const nm=a.name||'图片';
          return a.type==='image'?`<img class="msg-att-img zoom-img" src="${a.data}" alt="">`:`<span class="msg-att-file">${ic('file',12)} ${escHtml(nm)}${sz?` (${sz})`:''}</span>`;
        }).join('')}</div>`:'';
        const genImgs=ai&&Array.isArray(curSw?.genImgs)&&curSw.genImgs.length?curSw.genImgs:[];
        const genImgHtml=genImgs.length?`<div class="gen-img-box">${genImgs.map((gi,gIdx)=>{
          const hasVid=!!(gi.videoId||gi.videoUrl);
          const poster=gi.src||'';
          const vidId=gi.videoId||'';
          const vurl=gi.videoUrl||'';
          const mediaHtml=hasVid
            ?`<video poster="${poster}" data-vid="${vidId}" data-vurl="${vurl}" autoplay loop muted playsinline webkit-playsinline x5-playsinline disablePictureInPicture controlsList="nodownload nofullscreen noremoteplayback"></video><span class="live-badge">动态CG</span>`
            :`<img src="${poster}" alt="">`;
          return `<div class="gen-img-card"><div class="gen-media-wrap g-gal" data-mi="${i}" data-gi="${gIdx}">${mediaHtml}</div><div class="gen-img-bar"><div style="display:flex;gap:4px;flex-wrap:wrap;"><button class="bmini g-gal" data-mi="${i}" data-gi="${gIdx}" style="padding:2px 7px;font-size:10.5px;">剧场</button><button class="bmini g-anim" data-mi="${i}" data-gi="${gIdx}" style="padding:2px 7px;font-size:10.5px;">${hasVid?'重动':'动态化'}</button><button class="bmini g-col" data-mi="${i}" data-gi="${gIdx}" style="padding:2px 7px;font-size:10.5px;">收藏</button></div><button class="bmini danger g-del" data-mi="${i}" data-gi="${gIdx}" style="padding:2px 6px;font-size:10px;">×</button></div></div>`;
        }).join('')}</div>`:'';
        const cCards=ai&&Array.isArray(curSw?.charCards)&&curSw.charCards.length?curSw.charCards:[];
        const avStripHtml=cCards.length?`<div class="char-av-strip">${cCards.map((cc,ci)=>{
          const av=C.getNameAv(cc.name),firstStat=cc.stats?.[firstStatName],dlt=String(firstStat?.delta||'').trim(),isNeg=dlt.startsWith('-');
          return `<div class="char-av-chip" data-mi="${i}" data-ci="${ci}"><div class="char-av-box" style="${C.avStyle(av.img)}">${av.img?'':escHtml(av.txt)}</div>${dlt?`<span class="char-av-delta ${isNeg?'neg':''}">${escHtml(dlt)}</span>`:''}<span class="char-av-nm">${escHtml(cc.name.split(' ')[0])}</span></div>`;
        }).join('')}</div>`:'';

        const parsedOld=ai&&C.stripMetaAndChoices?C.stripMetaAndChoices(m.content):null;
        const dispText=ai&&parsedOld?parsedOld.text:m.content;
        const stCard=ai&&showStatusCard?(curSw?.statusCard||parsedOld?.statusCard||null):null;
        const stFields=C.normalizeStatusFields?C.normalizeStatusFields(stCard):[];
        const choices=ai&&showChoices?((Array.isArray(curSw?.choices)&&curSw.choices.length)?curSw.choices:(parsedOld?.choices||[])):[];

        const stSub=stFields.length?(stFields.slice(1,3).map(x=>`${x.k}: ${x.v}`).join(' · ')||`共 ${stFields.length} 项状态栏目`):'';
        const statusCardHtml=stFields.length?`<div class="status-pill-card s-st-card" data-mi="${i}"><div class="status-pill-main"><div class="status-pill-t">${escHtml(stFields[0].v)}</div><div class="status-pill-s">${escHtml(stSub)}</div></div><span class="status-pill-tag">状态卡 (${stFields.length}) ›</span></div>`:'';
        const isGenHere=curBusy&&job.aiIdx===i;
        const isInterrupted=ai&&!isGenHere&&!!curSw?.interrupted;
        const errMsg=ai&&!isGenHere&&curSw?.error?String(curSw.error):'';
        const interruptHtml=isInterrupted
          ?`<div class="interrupt-banner"><span>${errMsg?`请求中断：${escHtml(errMsg.slice(0,120))}`:'输出曾中断，已保留当前正文'}</span><button class="btn s-cont" data-idx="${i}" style="width:auto;padding:5px 12px;font-size:11.5px;flex-shrink:0;">一键续写</button></div>`
          :(errMsg?`<div class="interrupt-banner"><span>模型报错：${escHtml(errMsg)}</span><button class="btn s-roll" data-idx="${i}" style="width:auto;padding:5px 12px;font-size:11.5px;flex-shrink:0;">重试</button></div>`:'');
        const choicesHtml=(ai&&showChoices&&i===lastIdx&&!curBusy&&!isInterrupted&&!errMsg&&choices.length)?`<div class="story-choices-wrap">${choices.slice(0,3).map((ch,ci)=>`<div class="story-opt-row"><button class="story-opt-btn s-opt-go" data-mi="${i}" data-ci="${ci}"><span class="story-opt-num">${ci+1}</span><span style="flex:1;">${escHtml(C.cleanOptTxt(ch))}</span></button><button class="story-opt-cp s-opt-cp" data-mi="${i}" data-ci="${ci}" title="复制此选项">${ic('copy',14)}</button></div>`).join('')}</div>`:'';

        let bubBody='';
        if(isGenHere&&!dispText)bubBody=`[${escHtml(cm||'模型')}] 生成中...`;
        else if(errMsg&&!dispText)bubBody=`<div style="color:#ff4d4f;font-weight:600;line-height:1.6;">请求失败：${escHtml(errMsg)}</div>`;
        else bubBody=rich?renderRichContent(dispText):escHtml(dispText);

        return `<div class="s-msg ${m.role}" data-idx="${i}"><div class="s-meta"><span>${ai?'剧情':'我'} · #${i+1}${tsStr?` · ${tsStr}`:''}${hideTag}</span>${swH}</div><div class="s-bubble ${rich?'rendered':'plain'}" id="sb_${i}" style="${isHidden?'opacity:.72;':''}">${bubBody}${attHtml}</div>${interruptHtml}${genImgHtml}${statusCardHtml}${avStripHtml}${choicesHtml}<div class="s-actions"><button class="s-act s-copy" data-idx="${i}" title="复制">${ic('copy',13)}</button><button class="s-act s-edit" data-idx="${i}" title="编辑">${ic('edit',13)}</button><button class="s-act s-fork" data-idx="${i}" title="从此条创建分支窗口">${ic('fork',13)}</button>${hasHtml?`<button class="s-act eye s-eye" data-idx="${i}" title="预览HTML">${ic('eye',13)}</button>`:''}${ai?`<button class="s-act imgb s-genimg" data-idx="${i}" title="生成竖屏画面">${ic('image',13)}</button>`:''}${ai?`<button class="s-act gold s-roll" data-idx="${i}" title="原地重Roll此楼">${ic('refresh',13)}</button>`:''}${ai&&!isGenHere?`<button class="s-act s-cont" data-idx="${i}" title="从此处无缝续写">${ic('play',13)}</button>`:''}${isGenHere?`<button class="s-act stop-on s-stop" title="暂停输出">${ic('pause',13)}</button>`:''}${!ai?`<button class="s-act gold s-uroll" data-idx="${i}" title="修改并重Roll下方回复">${ic('refresh',13)}</button>`:''}${st>1?`<button class="s-act s-ds" data-idx="${i}" title="删此页">${ic('x',13)}</button>`:''}<button class="s-act s-del" data-idx="${i}" title="删整楼">${ic('trash',13)}</button></div></div>`;
      }).join('');
      C.hydrateCachedVideos(feedEl);
      feedEl.querySelectorAll('.s-unhide').forEach(b=>b.onclick=()=>{const idx=Number(b.dataset.idx),m=C.getCurSess().messages[idx];if(!m)return;delete m.hiddenFromAi;App.saveState(true);renderStory(true);toast(`#${idx+1} 已恢复发送给模型`);});
      feedEl.querySelectorAll('.zoom-img').forEach(img=>img.onclick=()=>C.openImgView(img.src));
      feedEl.querySelectorAll('.s-st-card').forEach(el=>el.onclick=()=>{const m=C.getCurSess().messages[Number(el.dataset.mi)],sw=m?.swipes?.[m.swipeIdx||0],sc=sw?.statusCard||C.stripMetaAndChoices(m?.content||'').statusCard;if(sc)openStatusCreamCard(sc);});
      feedEl.querySelectorAll('.s-opt-go').forEach(b=>b.onclick=()=>{const m=C.getCurSess().messages[Number(b.dataset.mi)],sw=m?.swipes?.[m.swipeIdx||0],chs=(Array.isArray(sw?.choices)&&sw.choices.length)?sw.choices:C.stripMetaAndChoices(m?.content||'').choices,txt=chs[Number(b.dataset.ci)];if(txt)sendChoiceDirect(txt);});
      feedEl.querySelectorAll('.s-opt-cp').forEach(b=>b.onclick=e=>{e.stopPropagation();const m=C.getCurSess().messages[Number(b.dataset.mi)],sw=m?.swipes?.[m.swipeIdx||0],chs=(Array.isArray(sw?.choices)&&sw.choices.length)?sw.choices:C.stripMetaAndChoices(m?.content||'').choices,txt=C.cleanOptTxt(chs[Number(b.dataset.ci)]||'');if(txt)C.copyText(txt);});
      feedEl.querySelectorAll('.g-gal').forEach(el=>el.onclick=()=>{const ss=C.getCurSess(),m=ss.messages[Number(el.dataset.mi)],sw=m?.swipes?.[m.swipeIdx||0],gi=sw?.genImgs?.[Number(el.dataset.gi)];if(gi)window.StoryExtra?.openGalTheater({src:gi.src,videoUrl:gi.videoUrl||'',videoId:gi.videoId||'',storyText:sw.text||m.content||'',choices:sw.choices||[],readOnly:false,hideChoices:ss.choicesEnabled===false});});
      feedEl.querySelectorAll('.g-anim').forEach(b=>b.onclick=()=>window.StoryExtra?.animateCgImage(Number(b.dataset.mi),Number(b.dataset.gi)));
      feedEl.querySelectorAll('.g-col').forEach(b=>b.onclick=()=>{const m=C.getCurSess().messages[Number(b.dataset.mi)],sw=m?.swipes?.[m.swipeIdx||0],gi=sw?.genImgs?.[Number(b.dataset.gi)];if(gi)window.StoryExtra?.saveToCollections(gi.src,gi.videoUrl||'',gi.videoId||'',sw.text||m.content||'');});
      feedEl.querySelectorAll('.g-del').forEach(b=>b.onclick=()=>{const m=C.getCurSess().messages[Number(b.dataset.mi)],sw=m?.swipes?.[m.swipeIdx||0];if(sw&&Array.isArray(sw.genImgs)){sw.genImgs.splice(Number(b.dataset.gi),1);App.saveState(true);renderStory(true);}});
      feedEl.querySelectorAll('.s-genimg').forEach(b=>b.onclick=()=>window.StoryExtra?.generateTurnImage(Number(b.dataset.idx)));
      feedEl.querySelectorAll('.s-fork').forEach(b=>b.onclick=()=>forkSessionAt(Number(b.dataset.idx)));
      feedEl.querySelectorAll('.char-av-chip').forEach(el=>el.onclick=()=>{const m=C.getCurSess().messages[Number(el.dataset.mi)],sw=m?.swipes?.[m.swipeIdx||0],cc=sw?.charCards?.[Number(el.dataset.ci)];if(cc)openCreamCard(cc,C.getCurSess());});
      feedEl.querySelectorAll('.html-eye-btn').forEach(b=>b.onclick=()=>{const c=previewHtmlList[Number(b.dataset.pid)];if(c!==undefined)openHtmlPreview(c);});
      feedEl.querySelectorAll('.html-cp-btn').forEach(b=>b.onclick=()=>{const c=previewHtmlList[Number(b.dataset.pid)];if(c!==undefined)C.copyText(c);});
      feedEl.querySelectorAll('.s-eye').forEach(b=>b.onclick=()=>{const m=C.getCurSess().messages[Number(b.dataset.idx)],c=extractFirstHtmlCode(m?.content);if(c)openHtmlPreview(c);});
      feedEl.querySelectorAll('.s-copy').forEach(b=>b.onclick=()=>{
        const m=C.getCurSess().messages[Number(b.dataset.idx)];
        if(!m)return;
        const curSw=m.swipes?.[m.swipeIdx||0];
        const txt=(m.content&&m.content.trim())?m.content:(curSw?.error?`请求失败：${curSw.error}`:'');
        C.copyText(txt);
      });
      feedEl.querySelectorAll('.s-prev').forEach(b=>b.onclick=()=>{const m=C.getCurSess().messages[Number(b.dataset.idx)];if(m&&m.swipes&&m.swipeIdx>0){m.swipeIdx--;m.content=m.swipes[m.swipeIdx].text;App.saveState(true);renderStory(true);}});
      feedEl.querySelectorAll('.s-next').forEach(b=>b.onclick=()=>{const m=C.getCurSess().messages[Number(b.dataset.idx)];if(m&&m.swipes&&m.swipeIdx<m.swipes.length-1){m.swipeIdx++;m.content=m.swipes[m.swipeIdx].text;App.saveState(true);renderStory(true);}});
      feedEl.querySelectorAll('.s-edit').forEach(b=>b.onclick=()=>{const idx=Number(b.dataset.idx),m=C.getCurSess().messages[idx];if(!m)return;C.openEditModal(`编辑 #${idx+1}`,m.content,nv=>{m.content=nv;if(m.swipes&&m.swipes[m.swipeIdx]){m.swipes[m.swipeIdx].text=nv;m.swipes[m.swipeIdx].interrupted=false;m.swipes[m.swipeIdx].error='';}App.saveState(true);renderStory(true);toast('已保存修改');},true);});
      feedEl.querySelectorAll('.s-ds').forEach(b=>b.onclick=()=>{const m=C.getCurSess().messages[Number(b.dataset.idx)];if(!m||!m.swipes||m.swipes.length<=1)return;m.swipes.splice(m.swipeIdx,1);m.swipeIdx=Math.max(0,Math.min(m.swipeIdx,m.swipes.length-1));m.content=m.swipes[m.swipeIdx].text;App.saveState(true);renderStory(true);toast('已删此页');});
      feedEl.querySelectorAll('.s-del').forEach(b=>b.onclick=()=>{const ss=C.getCurSess();if(C.isSessBusy(ss.id))C.stopStoryGen(ss.id);ss.messages.splice(Number(b.dataset.idx),1);App.saveState(true);renderStory(true);});
      feedEl.querySelectorAll('.s-roll').forEach(b=>b.onclick=()=>{const ss=C.getCurSess();if(!C.isSessBusy(ss.id))C.runStoryGen(Number(b.dataset.idx),false,false);else toast('本窗口正在输出中，请先暂停');});
      feedEl.querySelectorAll('.s-cont').forEach(b=>b.onclick=()=>{const ss=C.getCurSess();if(!C.isSessBusy(ss.id))C.runStoryGen(Number(b.dataset.idx),false,true);else toast('本窗口正在输出中');});
      feedEl.querySelectorAll('.s-stop').forEach(b=>b.onclick=()=>C.stopStoryGen(C.getCurSess().id));
      feedEl.querySelectorAll('.s-uroll').forEach(b=>b.onclick=()=>{
        const ss=C.getCurSess();if(C.isSessBusy(ss.id)){toast('请先暂停本窗口');return;}
        const i=Number(b.dataset.idx),m=ss.messages[i];if(!m)return;
        C.openEditModal('修改行动并原地重Roll下方回复',m.content,nv=>{
          const tx=nv.trim()||m.content;
          if(!Array.isArray(m.swipes))m.swipes=[{text:m.content,model:'我的行动',ts:m.ts||Date.now(),attachments:m.attachments||[]}];
          if(tx!==m.content){m.swipes.push({text:tx,model:'我的行动',ts:Date.now(),attachments:m.swipes[m.swipeIdx]?.attachments||[]});m.swipeIdx=m.swipes.length-1;m.content=tx;}
          const nx=ss.messages[i+1];
          if(nx&&nx.role==='assistant'){App.saveState(true);renderStory(true);C.runStoryGen(i+1,false,false);}
          else{const nm={id:'m_'+Date.now(),role:'assistant',content:'',swipes:[{text:'',model:'',ts:Date.now(),charCards:[],genImgs:[],statusCard:null,choices:[]}],swipeIdx:0,ts:Date.now()};ss.messages.splice(i+1,0,nm);App.saveState(true);renderStory(true);C.runStoryGen(i+1,true,false);}
        },true);
      });
      if(keep)setFeedScroll(prev);
      else{userAtBottom=true;setFeedScroll(feedEl.scrollHeight);}
    }

    $('btnStorySend').onclick=()=>{
      const ss=C.getCurSess();
      if(C.isSessBusy(ss.id)){C.stopStoryGen(ss.id);return;}
      const tx=storyInpEl.value.trim();if(!tx&&!storyDraftAtts.length)return;
      const atts=storyDraftAtts.slice();
      storyInpEl.value='';setTimeout(()=>{storyInpEl.value='';autoGrowStoryInput();},0);
      storyDraftAtts=[];renderStoryAttachBar();
      const now=Date.now(),disp=tx||(atts.some(a=>a.type==='image')?'[发送了图片]':'[发送了文件]');
      ss.messages.push({id:'u_'+now,role:'user',content:disp,attachments:atts,swipes:[{text:disp,attachments:atts,model:'我的行动',ts:now}],swipeIdx:0,ts:now});
      App.saveState(true);renderStory(false);C.runStoryGen(-1,false,false);
    };
    storyInpEl.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();if(!C.isSessBusy(C.getCurSess().id))$('btnStorySend').click();}});

    const feedApi={
      renderStory,runSearch,sendChoiceDirect,openHtmlPreview,openCreamCardByName,
      isUserAtBottom:()=>userAtBottom,
      scrollToBottom:()=>setFeedScroll(feedEl.scrollHeight)
    };
    window.StoryFeed=feedApi;
    Object.assign(C,{renderStory,runSearch,sendChoiceDirect,openHtmlPreview,openCreamCardByName});
    if(App.wxBridge)App.wxBridge.openCreamCardByName=openCreamCardByName;
    C.renderTopLoc();
    renderStory(false);
  }

  if(window.StoryApp)initStoryFeed();
  else window.addEventListener('StoryAppReady',initStoryFeed,{once:true});
})();
