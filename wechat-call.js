(function(){
  function injectGalCallStyle(){
    if(document.getElementById('wxGalCallStyle'))return;
    const st=document.createElement('style');
    st.id='wxGalCallStyle';
    st.textContent=`
      .gal-call{position:absolute;inset:0;z-index:45;display:none;flex-direction:column;justify-content:space-between;background:#12151c center/cover no-repeat;color:#fff;overflow:hidden;}
      .gal-call.active{display:flex;}
      .gal-call::before{content:'';position:absolute;inset:0;background:radial-gradient(circle at 50% 35%,rgba(10,12,18,.12) 0%,rgba(10,12,18,.58) 100%);pointer-events:none;z-index:0;}
      .gal-top{position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;padding:max(44px,calc(14px + env(safe-area-inset-top))) 14px 12px;background:linear-gradient(to bottom,rgba(8,10,16,.72) 0%,rgba(8,10,16,0) 100%);}
      .gal-who{display:flex;align-items:center;gap:10px;min-width:0;}
      .gal-av{width:38px;height:38px;border-radius:50%;background:rgba(212,175,55,.25) center/cover no-repeat;border:1.5px solid rgba(255,255,255,.55);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:15px;flex-shrink:0;transition:box-shadow .25s;}
      .gal-av.spk{box-shadow:0 0 0 4px rgba(212,175,55,.45),0 0 18px rgba(212,175,55,.7);}
      .gal-nm{font-size:15.5px;font-weight:700;text-shadow:0 1px 6px rgba(0,0,0,.65);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
      .gal-st{font-size:11px;color:#f3d27a;margin-top:2px;text-shadow:0 1px 4px rgba(0,0,0,.7);}
      .gal-tools{display:flex;gap:6px;flex-shrink:0;}
      .gal-tbtn{background:rgba(18,22,30,.52);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:16px;padding:5px 10px;font-size:11px;cursor:pointer;backdrop-filter:blur(8px);}
      .gal-stage{position:relative;z-index:1;flex:1;cursor:pointer;}
      .gal-bottom{position:relative;z-index:2;padding:34px 14px max(16px,env(safe-area-inset-bottom));background:linear-gradient(to top,rgba(8,10,16,.94) 0%,rgba(8,10,16,.78) 62%,rgba(8,10,16,.36) 85%,rgba(8,10,16,0) 100%);}
      .gal-box{position:relative;padding:16px 14px 12px;border-radius:16px;cursor:pointer;user-select:none;background:linear-gradient(to bottom,rgba(18,22,32,.08) 0%,rgba(14,18,26,.62) 24%,rgba(14,18,26,.72) 100%);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);box-shadow:0 8px 28px rgba(0,0,0,.22);min-height:92px;display:flex;flex-direction:column;justify-content:space-between;margin-bottom:10px;}
      .gal-speaker{font-size:12px;font-weight:700;color:#f3d27a;letter-spacing:.5px;margin-bottom:6px;text-shadow:0 1px 4px rgba(0,0,0,.7);}
      .gal-line{font-size:15px;line-height:1.65;color:#fff;text-shadow:0 1px 6px rgba(0,0,0,.75);word-break:break-word;}
      .gal-trans{font-size:12px;line-height:1.45;color:rgba(243,210,122,.92);margin-top:5px;text-shadow:0 1px 4px rgba(0,0,0,.7);}
      .gal-foot{display:flex;justify-content:space-between;align-items:center;margin-top:8px;font-size:11px;color:rgba(255,255,255,.72);}
      .gal-next{color:#f3d27a;font-weight:600;animation:galPulse 1.4s ease-in-out infinite;}
      @keyframes galPulse{0%,100%{opacity:.55;transform:translateY(0);}50%{opacity:1;transform:translateY(2px);}}
      .gal-user-echo{font-size:11.5px;color:rgba(255,255,255,.78);margin-bottom:6px;padding:0 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 4px rgba(0,0,0,.7);}
      .gal-bar{display:flex;align-items:center;gap:6px;}
      .gal-bar .inp{flex:1;background:rgba(255,255,255,.14);color:#fff;border:1px solid rgba(255,255,255,.26);backdrop-filter:blur(8px);}
      .gal-bar .inp::placeholder{color:rgba(255,255,255,.6);}
      .gal-ibtn{width:38px;height:38px;border-radius:50%;border:none;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;color:#fff;}
    `;
    document.head.appendChild(st);
  }

  /* === 将模型回复拆分为 Galgame 逐句数组（保留官方 Sound Tag 与外语中文翻译） === */
  function splitGalSentences(raw,V){
    const s=String(raw||'').trim();
    if(!s)return[];
    const blocks=s.split(/\|\|\||\n+/).map(x=>x.trim()).filter(Boolean);
    const out=[];
    for(const blk of blocks){
      // 若包含外语中文翻译括号（...），按“台词+（翻译）”成对拆分
      if(/（[^）]+）/.test(blk)){
        const re=/[^（]*?（[^）]+）/g;
        let lastIdx=0,m;
        while((m=re.exec(blk))!==null){
          const seg=m[0].trim();
          if(V.cleanForDisplay(seg))out.push(seg);
          lastIdx=re.lastIndex;
        }
        const tail=blk.slice(lastIdx).trim();
        if(tail&&V.cleanForDisplay(tail))out.push(tail);
      }else{
        // 中文普通句子：按句号/问号/感叹号拆句，同时保留紧跟在标点后的 Sound Tag
        const re=/[^。！？!?]+[。！？!?]+(?:\s*(?:\([a-zA-Z-]+\)|<#\d+(?:\.\d+)?#>))*/g;
        let lastIdx=0,m;
        while((m=re.exec(blk))!==null){
          const seg=m[0].trim();
          if(V.cleanForDisplay(seg))out.push(seg);
          lastIdx=re.lastIndex;
        }
        const tail=blk.slice(lastIdx).trim();
        if(tail&&V.cleanForDisplay(tail))out.push(tail);
      }
    }
    if(!out.length&&V.cleanForDisplay(s))out.push(s);
    return out;
  }

  function createGalCall(opts){
    injectGalCallStyle();
    const {
      mountEl,getState,saveState,B,ui,
      callWechatLLM,getEffectivePrompt,getPureCardPrompt,
      buildHist,appendLangLock,onMessagesUpdated,onPostCallHangup
    }=opts;
    const {ic,escHtml,toast,alertBox}=ui;
    const V=window.StoryWechatVoice;

    mountEl.className='gal-call';
    mountEl.innerHTML=`
      <div class="gal-top">
        <div class="gal-who">
          <div class="gal-av" id="gcAv"></div>
          <div style="min-width:0;">
            <div class="gal-nm" id="gcNm"></div>
            <div class="gal-st" id="gcSt">接通中...</div>
          </div>
        </div>
        <div class="gal-tools">
          <button class="gal-tbtn" id="gcBgBtn" title="设置此角色通话背景图">换背景</button>
          <button class="gal-tbtn" id="gcBgClr" title="清除背景图" style="display:none;">清背景</button>
        </div>
      </div>
      <div class="gal-stage" id="gcStage"></div>
      <div class="gal-bottom">
        <div class="gal-user-echo" id="gcEcho" style="display:none;"></div>
        <div class="gal-box" id="gcBox">
          <div>
            <div class="gal-speaker" id="gcSpk"></div>
            <div class="gal-line" id="gcLine">正在接通...</div>
            <div class="gal-trans" id="gcTrans" style="display:none;"></div>
          </div>
          <div class="gal-foot">
            <span id="gcIdx"></span>
            <span class="gal-next" id="gcNext"></span>
          </div>
        </div>
        <div class="gal-bar">
          <button class="gal-ibtn" id="gcMic" title="语音开口" style="background:rgba(212,175,55,.26);border:1.5px solid var(--gold);color:var(--gold);">${ic('mic',18)}</button>
          <input class="inp" id="gcInp" placeholder="说点什么...">
          <button class="btn" id="gcSend" style="width:54px;padding:8px 0;">开口</button>
          <button class="gal-ibtn" id="gcEnd" title="挂断电话" style="background:var(--danger);">${ic('callOff',18)}</button>
        </div>
      </div>`;

    const avEl=mountEl.querySelector('#gcAv');
    const nmEl=mountEl.querySelector('#gcNm');
    const stEl=mountEl.querySelector('#gcSt');
    const bgBtn=mountEl.querySelector('#gcBgBtn');
    const bgClr=mountEl.querySelector('#gcBgClr');
    const stageEl=mountEl.querySelector('#gcStage');
    const echoEl=mountEl.querySelector('#gcEcho');
    const boxEl=mountEl.querySelector('#gcBox');
    const spkEl=mountEl.querySelector('#gcSpk');
    const lineEl=mountEl.querySelector('#gcLine');
    const transEl=mountEl.querySelector('#gcTrans');
    const idxEl=mountEl.querySelector('#gcIdx');
    const nextEl=mountEl.querySelector('#gcNext');
    const micBtn=mountEl.querySelector('#gcMic');
    const inpEl=mountEl.querySelector('#gcInp');
    const sendBtn=mountEl.querySelector('#gcSend');
    const endBtn=mountEl.querySelector('#gcEnd');

    let cur=null,cTimer=null,cSec=0;
    let sentences=[],curIdx=0,curEmo='calm',busy=false;

    function applyCallBg(ct){
      if(ct&&ct.callBg){
        mountEl.style.backgroundImage=`url(${ct.callBg})`;
        bgClr.style.display='inline-block';
      }else{
        mountEl.style.backgroundImage='linear-gradient(160deg,#1b202c 0%,#0f131b 100%)';
        bgClr.style.display='none';
      }
    }

    function showSentence(idx,autoPlay){
      if(!cur||!sentences.length)return;
      curIdx=Math.max(0,Math.min(idx,sentences.length-1));
      const rawSeg=sentences[curIdx];
      const sp=V.splitVoiceText(rawSeg);
      spkEl.textContent=cur.name;
      lineEl.textContent=sp.main||V.cleanForDisplay(rawSeg)||'...';
      if(sp.cn){
        transEl.textContent=`（${sp.cn}）`;
        transEl.style.display='block';
      }else{
        transEl.style.display='none';
      }
      idxEl.textContent=sentences.length>1?`${curIdx+1} / ${sentences.length}`:'点击重播语音';
      nextEl.textContent=(curIdx<sentences.length-1)?'▼ 点击继续下一句':'↻ 重播';
      if(autoPlay){
        V.speakVoice(
          rawSeg,
          cur.voice,
          ()=>avEl.classList.add('spk'),
          ()=>avEl.classList.remove('spk'),
          false,
          cur.voiceLang||'zh',
          curEmo
        );
      }
    }

    function advanceOrReplay(){
      if(busy||!cur||!sentences.length)return;
      V.unlockAudio();
      if(curIdx<sentences.length-1){
        showSentence(curIdx+1,true);
      }else{
        showSentence(curIdx,true);
      }
    }

    function buildCallSystemPrompt(ct,lm,ctxNote){
      const S=getState();
      return [
        `【最高优先级·微信语音通话铁律】：你正在与${S.owner.name}进行微信语音通话。\n${lm.rule}\n请像真人打电话一样自然地回复 1~3 句口语（每句独立成句，用句号/问号/感叹号结束）。`,
        V.VOICE_WORLDBOOK_3,
        ctxNote,
        getEffectivePrompt(true),
        getPureCardPrompt(ct)
      ].filter(Boolean).join('\n\n');
    }

    async function start(ct,incomingText){
      if(!ct){toast('群聊暂不支持语音通话');return;}
      const S=getState();
      cur=ct;
      const vl=ct.voiceLang||'zh',lm=V.getLangMeta(vl);
      V.unlockAudio();V.stopTts();V.abortActiveRec();
      if(cTimer)clearInterval(cTimer);
      cSec=0;sentences=[];curIdx=0;curEmo='calm';busy=false;

      const av=B.getCtAv(ct);
      avEl.style.backgroundImage=av.img?`url(${av.img})`:'';
      avEl.textContent=av.img?'':av.txt;
      nmEl.textContent=ct.name;
      spkEl.textContent=ct.name;
      stEl.textContent='接通中...';
      echoEl.style.display='none';
      transEl.style.display='none';
      idxEl.textContent='';
      nextEl.textContent='';
      applyCallBg(ct);
      mountEl.classList.add('active');

      cTimer=setInterval(()=>{
        cSec++;
        stEl.textContent=`${String(Math.floor(cSec/60)).padStart(2,'0')}:${String(cSec%60).padStart(2,'0')} · ${lm.label}通话`;
      },1000);

      if(typeof incomingText==='string'&&incomingText.trim()){
        const ex=V.extractEmoTag(incomingText);
        const norm=V.normalizeVoiceRaw(ex.text);
        curEmo=ex.emo;
        S.chats[ct.id]=S.chats[ct.id]||[];
        S.chats[ct.id].push({from:'them',text:norm,voiceLang:vl,voiceEmo:ex.emo,ts:Date.now(),isCall:true});
        ct.last='[通话] '+V.stripParen(norm);
        saveState(true);
        if(onMessagesUpdated)onMessagesUpdated();
        sentences=splitGalSentences(norm,V);
        showSentence(0,true);
        return;
      }

      busy=true;
      lineEl.textContent='正在接通，等待对方开口...';
      try{
        const {hist,ctxNote}=buildHist(ct.id);
        hist.push({role:'user',content:`（${S.owner.name}拨通了语音电话，请用${lm.label}开口打招呼）\n${lm.turnSuffix}`});
        const raw=await callWechatLLM(buildCallSystemPrompt(ct,lm,ctxNote),hist);
        if(!mountEl.classList.contains('active')||!cur||cur.id!==ct.id)return;
        const ex=V.extractEmoTag(raw);
        const norm=V.normalizeVoiceRaw(ex.text);
        curEmo=ex.emo;
        S.chats[ct.id]=S.chats[ct.id]||[];
        S.chats[ct.id].push({from:'them',text:norm,voiceLang:vl,voiceEmo:ex.emo,ts:Date.now(),isCall:true});
        ct.last='[通话] '+V.stripParen(norm);
        saveState(true);
        if(onMessagesUpdated)onMessagesUpdated();
        sentences=splitGalSentences(norm,V);
        busy=false;
        showSentence(0,true);
      }catch(e){
        busy=false;
        lineEl.textContent='接通失败，请重试';
        alertBox('通话失败',e.message);
      }
    }

    async function say(text){
      if(!cur||!text.trim()||busy)return;
      const S=getState();
      const tC=cur,vl=tC.voiceLang||'zh',lm=V.getLangMeta(vl);
      V.unlockAudio();V.stopTts();
      echoEl.textContent=`我：${text.trim()}`;
      echoEl.style.display='block';
      S.chats[tC.id]=S.chats[tC.id]||[];
      S.chats[tC.id].push({from:'me',text:text.trim(),ts:Date.now(),isCall:true});
      tC.last='[通话] '+text.trim();
      saveState(true);
      if(onMessagesUpdated)onMessagesUpdated();

      busy=true;
      lineEl.textContent='对方正在开口...';
      transEl.style.display='none';
      idxEl.textContent='';
      nextEl.textContent='';
      try{
        const {hist,ctxNote}=buildHist(tC.id);
        const lockedHist=appendLangLock(hist,lm.turnSuffix);
        const raw=await callWechatLLM(buildCallSystemPrompt(tC,lm,ctxNote),lockedHist);
        if(!mountEl.classList.contains('active')||!cur||cur.id!==tC.id)return;
        const ex=V.extractEmoTag(raw);
        const norm=V.normalizeVoiceRaw(ex.text);
        curEmo=ex.emo;
        S.chats[tC.id].push({from:'them',text:norm,voiceLang:vl,voiceEmo:ex.emo,ts:Date.now(),isCall:true});
        tC.last='[通话] '+V.stripParen(norm);
        saveState(true);
        if(onMessagesUpdated)onMessagesUpdated();
        sentences=splitGalSentences(norm,V);
        busy=false;
        showSentence(0,true);
      }catch(e){
        busy=false;
        lineEl.textContent='对方信号不太好...';
        alertBox('通话回复失败',e.message);
      }
    }

    function end(silent){
      const wasActive=mountEl.classList.contains('active');
      const dur=`${String(Math.floor(cSec/60)).padStart(2,'0')}:${String(cSec%60).padStart(2,'0')}`;
      const endedCt=cur;
      V.stopTts();V.abortActiveRec();
      if(cTimer){clearInterval(cTimer);cTimer=null;}
      micBtn.style.background='rgba(212,175,55,.26)';
      avEl.classList.remove('spk');
      mountEl.classList.remove('active');
      busy=false;cur=null;sentences=[];curIdx=0;

      if(wasActive&&endedCt){
        const S=getState();
        S.chats[endedCt.id]=S.chats[endedCt.id]||[];
        S.chats[endedCt.id].push({isCallEnd:true,text:`语音通话已结束（时长 ${dur}）`,ts:Date.now()});
        endedCt.last=`[通话已结束 ${dur}]`;
        saveState(true);
        if(onMessagesUpdated)onMessagesUpdated();
        if(!silent&&typeof onPostCallHangup==='function'){
          onPostCallHangup(endedCt,dur);
        }
      }
    }

    bgBtn.onclick=e=>{
      e.stopPropagation();
      if(!cur)return;
      B.pickImage(d=>{
        cur.callBg=d;
        applyCallBg(cur);
        saveState(true);
        toast(`已更新【${cur.name}】的专属通话背景`);
      },1080);
    };
    bgClr.onclick=e=>{
      e.stopPropagation();
      if(!cur)return;
      cur.callBg='';
      applyCallBg(cur);
      saveState(true);
      toast('已恢复默认通话背景');
    };
    boxEl.onclick=advanceOrReplay;
    stageEl.onclick=advanceOrReplay;
    sendBtn.onclick=()=>{const v=inpEl.value.trim();if(v){inpEl.value='';say(v);}};
    inpEl.onkeydown=e=>{if(e.key==='Enter'){const v=inpEl.value.trim();if(v){inpEl.value='';say(v);}}};
    micBtn.onclick=()=>{
      if(V.hasActiveRec()){V.abortActiveRec();micBtn.style.background='rgba(212,175,55,.26)';return;}
      V.startSTT(t=>say(t),st=>{micBtn.style.background=st?'var(--gold)':'rgba(212,175,55,.26)';});
    };
    endBtn.onclick=()=>end(false);

    return{start,end};
  }

  window.StoryWechatCall={create:createGalCall};
})();
