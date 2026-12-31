(function(){
  function initTurtleSoupPlugin(){
    const App=window.StoryApp;
    if(!App||!App.core)return;
    const C=App.core;
    const $=C.$;
    const {escHtml,toast,alertBox,confirmBox}=App.ui;

    let busy=false;

    function getTS(){
      const S=App.getState();
      if(!S.pluginData||typeof S.pluginData!=='object')S.pluginData={};
      if(!S.pluginData.turtleSoup||typeof S.pluginData.turtleSoup!=='object'){
        S.pluginData.turtleSoup={bgImg:'',customCss:'',betAmount:0,maxRounds:15,providerId:'',model:'',game:null};
      }
      return S.pluginData.turtleSoup;
    }

    function getSelectedProviderAndModel(){
      const S=App.getState(),ts=getTS(),curSess=C.getCurSess();
      const prov=S.storyProviders.find(p=>p.id===ts.providerId)||C.getSessStoryProv(curSess)||S.storyProviders[0];
      const activeMs=C.getProvActiveModels(prov);
      const model=(ts.model&&activeMs.includes(ts.model))
        ?ts.model
        :(curSess&&curSess.storyProviderId===prov?.id&&activeMs.includes(curSess.storyModel)?curSess.storyModel:(activeMs.includes(prov?.model)?prov.model:activeMs[0]));
      return {prov,model};
    }

    async function callTsLLM(sysPrompt,userText,extra){
      const sess=C.getCurSess();
      const {prov,model}=getSelectedProviderAndModel();
      if(!prov||!prov.key?.trim())throw new Error('请先在「后台全局设置 -> 剧情 API 线路」填写主剧情 API Key');
      const isCl=prov.vendor==='claude'||/\/messages\/?$/i.test(prov.path||'');
      const url=C.apiUrl(prov.base,prov.path||(isCl?'/v1/messages':'/v1/chat/completions'));
      const headers=isCl
        ?{'Content-Type':'application/json','x-api-key':prov.key.trim(),'anthropic-version':'2023-06-01'}
        :{'Content-Type':'application/json','Authorization':`Bearer ${prov.key.trim()}`};
      const built=C.buildMessages(sysPrompt,[{role:'user',content:userText}],extra||'',sess);
      const bodyObj=isCl
        ?{model,max_tokens:4096,system:built.filter(m=>m.role==='system').map(m=>m.content).join('\n\n'),messages:built.filter(m=>m.role!=='system'),temperature:0.95}
        :{model,messages:built,temperature:0.95};
      let r=await C.smartFetch(url,{method:'POST',headers,body:JSON.stringify(bodyObj)},isCl);
      if(isCl&&(r.status===401||r.status===403||r.status===502)){
        r=await C.smartFetch(url,{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${prov.key.trim()}`,'anthropic-version':'2023-06-01'},body:JSON.stringify(bodyObj)},true);
      }
      const tx=await r.text().catch(()=>'');
      if(!r.ok)throw new Error(`HTTP ${r.status}: ${tx.slice(0,180)}`);
      let d=null;try{d=JSON.parse(tx);}catch(_){throw new Error('返回非JSON: '+tx.slice(0,120));}
      if(d?.error)throw new Error(d.error.message||JSON.stringify(d.error).slice(0,160));
      const out=isCl?(d?.content?.map(x=>x.text||'').join('')||''):(d?.choices?.[0]?.message?.content||'');
      if(!out)throw new Error('模型返回为空');
      return out;
    }

    function ensureBaseStyle(){
      if(document.getElementById('tsBaseStyle'))return;
      const st=document.createElement('style');
      st.id='tsBaseStyle';
      st.textContent=`
        .ts-root{position:relative;width:100%;height:100%;display:flex;flex-direction:column;overflow:hidden;background:var(--app-bg);color:var(--text);background-size:cover;background-position:center;}
        .ts-root.has-bg::before{content:"";position:absolute;inset:0;background:rgba(12,14,20,.48);backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px);pointer-events:none;z-index:0;}
        .ts-root > *{position:relative;z-index:1;}
        .ts-scroll{flex:1;overflow-y:auto;padding:12px 12px 16px;display:flex;flex-direction:column;gap:10px;}
        .ts-card{background:var(--bg-card);border:1px solid var(--b-light);border-radius:14px;padding:12px;}
        .ts-surface{background:rgba(212,175,55,.12);border:1px solid var(--b-gold);border-radius:12px;padding:10px 12px;font-size:13px;line-height:1.65;}
        .ts-char-grid{display:flex;flex-wrap:wrap;gap:7px;margin-top:6px;}
        .ts-char-chip{display:inline-flex;align-items:center;gap:6px;padding:5px 10px 5px 5px;border-radius:20px;border:1px solid var(--b-light);background:var(--glass-sub);font-size:12px;cursor:pointer;transition:all .15s;}
        .ts-char-chip.on{border-color:var(--gold);background:rgba(212,175,55,.2);color:var(--gold);font-weight:600;}
        .ts-char-av{width:24px;height:24px;border-radius:50%;background:var(--surf);border:1px solid var(--b-gold);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;background-size:cover;background-position:center;overflow:hidden;flex-shrink:0;}
        .ts-msg{display:flex;gap:8px;align-items:flex-start;}
        .ts-msg.user{flex-direction:row-reverse;}
        .ts-msg-box{flex:1;min-width:0;max-width:86%;display:flex;flex-direction:column;gap:4px;}
        .ts-msg.user .ts-msg-box{align-items:flex-end;}
        .ts-thought{font-size:11.5px;color:var(--sub);background:var(--glass-sub);border-left:2px solid var(--b-gold);padding:5px 8px;border-radius:0 8px 8px 0;line-height:1.5;font-style:italic;}
        .ts-speech{background:var(--bg-card);border:1px solid var(--b-light);border-radius:14px;padding:9px 12px;font-size:13px;line-height:1.58;word-break:break-word;user-select:text;}
        .ts-msg.user .ts-speech{background:rgba(212,175,55,.2);border-color:var(--b-gold);}
        .ts-bub-foot{display:flex;align-items:center;justify-content:flex-start;gap:6px;margin-top:6px;padding-top:5px;border-top:1px dashed var(--b-light);font-size:10.5px;color:var(--sub);}
        .ts-rem-pill{padding:1px 6px;border-radius:6px;background:var(--glass-sub);border:1px solid var(--b-light);color:var(--gold);font-weight:600;}
        .ts-rem-pill.low{color:#ff4d4f;border-color:rgba(255,77,79,.45);background:rgba(255,77,79,.12);}
        .ts-tag-q{padding:1px 6px;border-radius:6px;background:rgba(64,169,255,.15);color:#40a9ff;font-weight:600;}
        .ts-tag-chat{padding:1px 6px;border-radius:6px;background:rgba(140,145,160,.18);color:var(--sub);}
        .ts-badge{display:inline-block;font-size:10.5px;font-weight:700;padding:1px 7px;border-radius:8px;margin-right:5px;}
        .ts-badge.yes{background:rgba(82,196,26,.22);color:#52c41a;}
        .ts-badge.no{background:rgba(255,77,79,.22);color:#ff4d4f;}
        .ts-badge.irr{background:rgba(140,145,160,.24);color:var(--sub);}
        .ts-badge.close{background:rgba(212,175,55,.26);color:var(--gold);}
        .ts-badge.win{background:rgba(64,169,255,.25);color:#40a9ff;}
        .ts-foot{padding:8px 10px calc(10px + env(safe-area-inset-bottom));background:var(--bg-card);border-top:1px solid var(--b-light);display:flex;flex-direction:column;gap:6px;flex-shrink:0;}
        .ts-qbtns{display:flex;gap:5px;flex-wrap:wrap;}
        .ts-qbtn{flex:1;min-width:48px;padding:6.5px 4px;border-radius:9px;border:1px solid var(--b-light);background:var(--glass-sub);color:var(--text);font-size:11.5px;font-weight:700;cursor:pointer;text-align:center;}
        .ts-qbtn:active{transform:scale(.95);}
        .ts-qbtn.yes{border-color:rgba(82,196,26,.5);color:#52c41a;background:rgba(82,196,26,.12);}
        .ts-qbtn.no{border-color:rgba(255,77,79,.5);color:#ff4d4f;background:rgba(255,77,79,.12);}
        .ts-qbtn.close{border-color:var(--b-gold);color:var(--gold);background:rgba(212,175,55,.14);}
        .ts-qbtn.win{border-color:rgba(64,169,255,.55);color:#40a9ff;background:rgba(64,169,255,.14);}
        .ts-qbtn.urge{border-color:rgba(250,173,20,.55);color:#faad14;background:rgba(250,173,20,.12);}
        .ts-inp-row{display:flex;gap:6px;align-items:center;}
        .ts-sys{align-self:center;font-size:11.5px;color:var(--sub);background:var(--glass-sub);padding:4px 11px;border-radius:12px;text-align:center;}
      `;
      document.head.appendChild(st);
    }

    function applyCustomStyle(){
      let tag=document.getElementById('tsCustomCssTag');
      if(!tag){tag=document.createElement('style');tag.id='tsCustomCssTag';document.head.appendChild(tag);}
      tag.textContent=getTS().customCss||'';
    }

    function getAllCandidateChars(){
      const S=App.getState(),map=new Map();
      (S.cards||[]).forEach(k=>{if(k&&k.name)map.set(k.name,{name:k.name,card:k});});
      (S.contacts||[]).forEach(ct=>{
        if(!ct||!ct.name)return;
        const k=ct.cardId?S.cards.find(x=>x.id===ct.cardId):C.findCardByName(ct.name);
        const nm=k?k.name:ct.name;
        if(!map.has(nm))map.set(nm,{name:nm,card:k||null,ct});
      });
      return [...map.values()];
    }

    function buildCharsProfileBlock(charNames){
      const ph=C.getPhoneSess();
      return charNames.map(nm=>{
        const card=C.findCardByName(nm);
        const base=card?C.formatCardWithMemories(card):`【角色：${nm}】`;
        const sv=ph?.charStats?.[nm]||(card&&ph?.charStats?.[card.name]);
        const statStr=sv&&sv.stats?Object.entries(sv.stats).map(([k,v])=>`${k}=${v.val===null?'未解锁':v.val}${v.label?`(${v.label})`:''}`).join('，'):'';
        return statStr?`${base}\n【当前与用户关系数值】：${statStr}`:base;
      }).join('\n\n---\n\n');
    }

    function openStyleModal(){
      const ts=getTS();
      App.ui.openFormModal('海龟汤 · 外观与 CSS 美化',[
        {key:'css',label:'自定义 CSS（作用域建议写 .ts-root）',type:'textarea',value:ts.customCss||'',placeholder:'例如：\n.ts-speech{border-radius:18px;}\n.ts-surface{background:rgba(255,255,255,.75);}'}
      ],d=>{
        ts.customCss=String(d.css||'');
        App.saveState(true);applyCustomStyle();renderApp();toast('已应用海龟汤美化 CSS');
      },'保存 CSS');
      const body=$('formBody');
      if(body){
        const row=document.createElement('div');
        row.className='form-row';
        row.innerHTML=`<label class="form-lbl">海龟汤专属背景图（跟随当前存档）</label><div style="display:flex;gap:8px;"><button type="button" class="bmini" id="tsUpBg" style="flex:1;padding:8px;">上传背景图</button><button type="button" class="bmini danger" id="tsClrBg" style="padding:8px 12px;">清除</button></div>`;
        body.prepend(row);
        row.querySelector('#tsUpBg').onclick=()=>C.pickImage(img=>{ts.bgImg=img;App.saveState(true);renderApp();toast('背景图已更新');},1280);
        row.querySelector('#tsClrBg').onclick=()=>{ts.bgImg='';App.saveState(true);renderApp();toast('已清除背景图');};
      }
    }

    async function generateAiSoup(){
      if(busy)return;
      busy=true;renderApp();toast('正在调用主剧情 API 生成全新海龟汤...');
      try{
        const sysP=`你是专业的海龟汤（横向思维谜题）原创出题师。请原创一道逻辑严密、有意外反转、不要照搬烂大街老题的全新海龟汤（风格可在日常反转、微悬疑、温馨感动、脑洞清奇中随机）。
严格只输出 JSON 对象，不要多余解释：
{"title":"简短标题","surface":"汤面（50~120字，抛出离奇现象，结尾问为什么或发生了什么）","bottom":"汤底（80~200字，完整合理的真相解释）"}`;
        const raw=await callTsLLM(sysP,'请原创一道全新的海龟汤题目。','');
        const obj=C.extractJson(raw);
        if(!obj||!obj.surface)throw new Error('生成格式异常，请重试');
        const ts=getTS();
        ts.draftTitle=String(obj.title||'原创海龟汤').trim();
        ts.draftSurf=String(obj.surface||'').trim();
        ts.draftBot=String(obj.bottom||'').trim();
        App.saveState(true);
        toast(`已生成：《${ts.draftTitle}》`);
      }catch(e){
        alertBox('AI 出题失败',e.message);
      }finally{
        busy=false;renderApp();
      }
    }

    async function askCharactersTurn(mode){
      if(busy)return;
      const ts=getTS(),g=ts.game;if(!g)return;
      busy=true;renderApp();
      try{
        const S=App.getState(),ownerName=S.owner?.name||'主持人';
        const profiles=buildCharsProfileBlock(g.charNames);
        const histLines=g.log.filter(x=>x.type!=='system').slice(-26).map(x=>{
          if(x.type==='char')return `${x.name}（内心：${x.thought}）[${x.isQuestion?'提问':'讨论/互动'}]：${x.speech}`;
          return `主持人(${ownerName})：【${x.badge||'说明'}】${x.text||''}`;
        }).join('\n');

        const isMulti=g.charNames.length>1;
        const rem=g.remainingRounds;
        let modeHint='';
        if(mode==='urge')modeHint=`【当前触发】：主持人（${ownerName}）正在**催促**大家快点提问！角色们可以回应催促、加快讨论后抛出一个问题，也可以继续纠结/撒娇/回嘴先不提问。`;
        else if(mode==='add_rounds')modeHint=`【当前触发】：主持人（${ownerName}）大发慈悲给大家**追加了轮次**（当前剩余 ${rem} 轮），请角色们对此做出符合人设的反应（感谢、松一口气或嘴硬）并继续游戏。`;
        else if(rem<=0)modeHint=`【当前触发】：提问轮次已经用光（剩余 0 轮）！角色们**不能再提问**（is_question 必须为 false），必须根据性格选择：直接认输投降求揭晓汤底，或者向主持人（${ownerName}）撒娇/求饶/讨价还价多给几轮机会！`;
        else if(rem<=3)modeHint=`【当前触发】：轮次告急（仅剩 ${rem} 轮）！角色们会感到紧张、焦急或开始纠结，可以孤注一掷提问，也可以抱怨太难、求主持人给点提示或求宽限轮次。`;

        const sysPrompt=(mode==='reveal')
          ?`你现在正在主持一场【海龟汤】猜谜游戏的揭晓环节。
【参与角色设定、记忆与数值】：
${profiles}

【本局汤面】：${g.surface}
【本局完整汤底（真相）】：${g.bottom}
【过往记录】：
${histLines||'（刚开局）'}

现在主持人（${ownerName}）已经正式揭晓了完整汤底！
请让以上每一位参与角色（${g.charNames.join('、')}）严格按照各自的人设、性格、语气和与用户的关系数值，依次发表得知真相后的真实反应（可以是被吓到、恍然大悟、不服气吐槽、吐槽自己刚才钻牛角尖太蠢，或夸主持人出题太阴间/太妙）。
严格只输出 JSON 数组，不要多余解释：
[{"name":"角色全名","thought":"内心真实想法或吐槽（1~2句）","speech":"对主持人或队友说的话（1~3句，口语化自然）","is_question":false}]`
          :`你现在正在运行一场高度拟真的【海龟汤】游戏。
【最高铁律 · 反上帝视角与拟真人类思考】：
1. **绝对禁止作弊与剧透记忆**：哪怕这道汤面是你训练数据里见过的热门经典海龟汤，参与角色也**完全没听说过这道题**！严禁开局就精准命中隐藏核心（如“是不是人肉”“是不是热气球”“是不是矮子”等）！
2. **像真实人类一样犯错和钻牛角尖**：角色只能根据“汤面字面意思 + 主持人已给出的回答 + 自身性格与认知局限”去猜。必须自然地走弯路、先往常规生活方向猜、被表象迷惑、或者因为性格偏执钻进死胡同。
3. **贴合人设的推理风格**：按每个角色的设定区分能力——比如理性派偏本格逻辑、脑洞大或迷信的偏变格/灵异方向、天然呆容易问偏、傲娇猜错了会嘴硬。**绝不要求必须在轮次内猜出来，猜不出来完全正常！**
4. **不是每次都要提问**：
   - ${isMulti?'多人参与时，大家会先互相讨论、吐槽队友的离谱脑洞、和主持人拌嘴或求提示，商量出方向后由 1 人（或各自）正式向主持人提问；也可以这一轮全员都在讨论/互动/求饶而不提问！':'单人参与时，角色也会先自言自语思考、和主持人互动聊天、抱怨太难或撒娇要提示，不一定每次开口都是提问！'}
   - 只有当角色**真正向主持人提出了一个需要回答“是/不是/无关”的问题**时，才把 "is_question" 设为 true（每提问 1 次消耗 1 轮）；如果只是讨论、思考、吐槽、互动、求饶或投降，必须把 "is_question" 设为 false（不消耗轮次）。
   - ${rem<=0?'当前剩余轮次为 0，所有人的 "is_question" 必须为 false！':`当前剩余轮次仅 ${rem} 轮，本轮所有角色加起来的提问次数（is_question=true 的数量）绝不能超过 ${rem} 次！`}

【参与角色设定、记忆与数值】：
${profiles}

【当前汤面】：${g.surface}
【当前剩余提问轮次】：${rem} / ${ts.maxRounds||15} 轮
${modeHint}
${histLines?`【已有记录】：\n${histLines}`:'【刚刚开局，请大家先看到汤面，按各自性格做出第一反应、讨论或试探性提问】'}

请严格只输出 JSON 数组（1~${g.charNames.length} 条，按自然对话顺序），不要任何多余解释：
[{"name":"角色全名","thought":"只有用户能偷看的内心思考/纠结/吐槽（1~2句）","speech":"正式说出口的话（1~3句，口语化自然）","is_question":true或false}]`;

        const userTrigger=mode==='reveal'?'揭晓汤底，请各位角色发表反应。':(mode==='urge'?'主持人催促大家快点提问。':(mode==='add_rounds'?'主持人追加了轮次，请角色们继续。':'请角色们按真实人类思维继续讨论、互动或提问。'));
        const raw=await callTsLLM(sysPrompt,userTrigger,g.surface+'\n'+histLines);
        const arr=C.extractJson(raw);
        if(!Array.isArray(arr)||!arr.length)throw new Error('角色发言解析失败');
        arr.forEach(it=>{
          if(!it||(!it.speech&&!it.thought))return;
          const isQ=(mode!=='reveal')&&!!it.is_question&&g.remainingRounds>0;
          if(isQ)g.remainingRounds=Math.max(0,g.remainingRounds-1);
          g.log.push({
            type:'char',
            name:String(it.name||g.charNames[0]).trim(),
            thought:String(it.thought||'').trim(),
            speech:String(it.speech||'').trim(),
            isQuestion:isQ,
            remAfter:g.remainingRounds,
            ts:Date.now()
          });
        });
        App.saveState(true);
      }catch(e){
        alertBox('角色思考失败',e.message);
      }finally{
        busy=false;renderApp();
      }
    }

    function sendUserAction(badge,extraText,mode='normal'){
      if(busy)return;
      const ts=getTS(),g=ts.game;if(!g||g.status!=='playing')return;
      const txt=String(extraText||'').trim();
      g.log.push({type:'user',badge,text:txt,ts:Date.now()});
      App.saveState(true);
      askCharactersTurn(mode);
    }

    function addExtraRounds(n){
      if(busy)return;
      const ts=getTS(),g=ts.game;if(!g||g.status!=='playing')return;
      g.remainingRounds+=n;
      g.log.push({type:'user',badge:`+${n}轮`,text:`主持人宽限了 ${n} 次提问机会（当前剩余 ${g.remainingRounds} 轮）`,ts:Date.now()});
      App.saveState(true);
      askCharactersTurn('add_rounds');
    }

    function revealSoup(didWin){
      if(busy)return;
      const ts=getTS(),g=ts.game;if(!g)return;
      g.status='ended';g.won=!!didWin;
      g.log.push({type:'user',badge:didWin?'猜对了':'揭晓汤底',text:`【汤底真相】${g.bottom}`,ts:Date.now()});
      App.saveState(true);
      askCharactersTurn('reveal');
    }

    function renderApp(){
      ensureBaseStyle();applyCustomStyle();
      const body=$('wBody'),right=$('wRight');if(!body)return;
      const ts=getTS(),g=ts.game,S=App.getState();

      right.innerHTML=`
        ${g?`<button class="bmini" id="tsPeekBtn" style="padding:3px 7px;font-size:11px;">汤底</button>`:''}
        <button class="bmini" id="tsCssBtn" style="padding:3px 7px;font-size:11px;">美化</button>
        ${g?`<button class="bmini danger" id="tsResetBtn" style="padding:3px 7px;font-size:11px;">重开</button>`:''}
      `;
      if(right.querySelector('#tsPeekBtn'))right.querySelector('#tsPeekBtn').onclick=()=>alertBox(`汤底 · ${g.title||'海龟汤'}`,escHtml(g.bottom));
      right.querySelector('#tsCssBtn').onclick=openStyleModal;
      if(right.querySelector('#tsResetBtn'))right.querySelector('#tsResetBtn').onclick=()=>confirmBox('结束本局','确定结束当前海龟汤并返回出题界面？',()=>{ts.game=null;App.saveState(true);renderApp();});

      const bgStyle=ts.bgImg?`background-image:url(${ts.bgImg});`:'';
      if(!g){
        const cands=getAllCandidateChars();
        if(!Array.isArray(ts.lastChars))ts.lastChars=cands.slice(0,2).map(x=>x.name);
        const selSet=new Set(ts.lastChars);
        const {prov:curProv,model:curModel}=getSelectedProviderAndModel();
        const curMs=C.getProvActiveModels(curProv);

        body.innerHTML=`
          <div class="ts-root ${ts.bgImg?'has-bg':''}" style="${bgStyle}">
            <div class="ts-scroll">
              <div class="ts-card" style="border-color:rgba(64,169,255,.45);">
                <div class="ctitle"><b style="color:var(--blue);">主剧情 API 线路与模型</b></div>
                <div style="display:grid;grid-template-columns:1fr 1.2fr;gap:6px;">
                  <select class="sel" id="tsProvSel" style="padding:6px;font-size:12px;">
                    ${S.storyProviders.map(p=>`<option value="${p.id}" ${p.id===curProv?.id?'selected':''}>${escHtml(p.name)}</option>`).join('')}
                  </select>
                  <select class="sel" id="tsModSel" style="padding:6px;font-size:12px;">
                    ${curMs.map(m=>`<option value="${escHtml(m)}" ${m===curModel?'selected':''}>${escHtml(m)}</option>`).join('')}
                  </select>
                </div>
              </div>

              <div class="ts-card" style="border-color:var(--b-gold);">
                <div class="ctitle"><b style="color:var(--gold);">1. 选择参与猜题的角色（可多选）</b><span style="font-size:11px;color:var(--sub);">已选 <b id="tsSelCnt">${selSet.size}</b> 人</span></div>
                ${cands.length?`<div class="ts-char-grid">${cands.map(c=>{
                  const av=C.getNameAv(c.name);
                  return `<div class="ts-char-chip ${selSet.has(c.name)?'on':''}" data-nm="${escHtml(c.name)}"><span class="ts-char-av" style="${C.avStyle(av.img)}">${av.img?'':escHtml(av.txt)}</span><span>${escHtml(c.name)}</span></div>`;
                }).join('')}</div>`:'<div style="font-size:12px;color:var(--sub);">暂无角色卡或微信好友，请先在后台添加角色卡。</div>'}
              </div>

              <div class="ts-card">
                <div class="ctitle"><b style="color:var(--gold);">2. 出题（你当主持人）</b><button class="bmini" id="tsAiGenBtn" ${busy?'disabled':''}>${busy?'出题中...':'AI 随机出一题'}</button></div>
                <div style="font-size:11px;color:var(--sub);margin-bottom:4px;">汤面（会发给角色看）</div>
                <textarea class="txt" id="tsSurfInp" style="min-height:74px;margin-bottom:8px;" placeholder="写下离奇的谜面，或点右上角让 AI 原创一题...">${escHtml(ts.draftSurf||'')}</textarea>
                <div style="font-size:11px;color:var(--sub);margin-bottom:4px;">汤底（仅你可见，角色猜题时绝不剧透）</div>
                <textarea class="txt" id="tsBotInp" style="min-height:74px;margin-bottom:8px;" placeholder="写下完整真相，方便你判断“是/不是”以及最后揭晓...">${escHtml(ts.draftBot||'')}</textarea>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                  <div><div style="font-size:10.5px;color:var(--sub);margin-bottom:3px;">初始提问轮数</div><input type="number" class="inp" id="tsMaxR" value="${ts.maxRounds||15}" min="3" max="50" style="padding:6px 8px;"></div>
                  <div><div style="font-size:10.5px;color:var(--sub);margin-bottom:3px;">赌注金额（0为无赌注）</div><input type="number" class="inp" id="tsBet" value="${ts.betAmount||0}" min="0" step="50" style="padding:6px 8px;"></div>
                </div>
              </div>

              <button class="btn" id="tsStartBtn" style="padding:12px;" ${busy?'disabled':''}>开始海龟汤！</button>
            </div>
          </div>`;

        body.querySelector('#tsProvSel').onchange=e=>{
          ts.providerId=e.target.value;
          const p=S.storyProviders.find(x=>x.id===ts.providerId)||S.storyProviders[0];
          const ms=C.getProvActiveModels(p);
          ts.model=ms.includes(p.model)?p.model:ms[0];
          App.saveState(true);renderApp();
        };
        body.querySelector('#tsModSel').onchange=e=>{ts.model=e.target.value;App.saveState(true);};
        body.querySelectorAll('.ts-char-chip').forEach(el=>el.onclick=()=>{
          const nm=el.dataset.nm;
          if(selSet.has(nm))selSet.delete(nm);else selSet.add(nm);
          el.classList.toggle('on',selSet.has(nm));
          ts.lastChars=[...selSet];
          body.querySelector('#tsSelCnt').textContent=selSet.size;
          App.saveState();
        });
        body.querySelector('#tsAiGenBtn').onclick=generateAiSoup;
        body.querySelector('#tsSurfInp').oninput=e=>{ts.draftSurf=e.target.value;};
        body.querySelector('#tsBotInp').oninput=e=>{ts.draftBot=e.target.value;};
        body.querySelector('#tsStartBtn').onclick=()=>{
          const chars=[...selSet];
          if(!chars.length){toast('请至少选择 1 位角色参加');return;}
          const surf=body.querySelector('#tsSurfInp').value.trim();
          const bot=body.querySelector('#tsBotInp').value.trim();
          if(!surf){toast('请先填写汤面（或点 AI 随机出一题）');return;}
          ts.maxRounds=Math.max(3,parseInt(body.querySelector('#tsMaxR').value)||15);
          ts.betAmount=Math.max(0,Number(body.querySelector('#tsBet').value)||0);
          ts.draftSurf=surf;ts.draftBot=bot;
          ts.game={
            id:'ts_'+Date.now(),
            title:ts.draftTitle||'自定义海龟汤',
            surface:surf,
            bottom:bot||'（主持人心中自有真相）',
            charNames:chars,
            remainingRounds:ts.maxRounds,
            status:'playing',
            won:false,
            settled:false,
            log:[{type:'system',text:`参与角色：${chars.join('、')} · 初始 ${ts.maxRounds} 轮${ts.betAmount>0?` · 赌注 ¥${ts.betAmount}`:''}`}]
          };
          App.saveState(true);
          askCharactersTurn('normal');
        };
        return;
      }

      const logHtml=g.log.map(item=>{
        if(item.type==='system')return `<div class="ts-sys">${escHtml(item.text)}</div>`;
        if(item.type==='user'){
          const cls=item.badge==='是'?'yes':(item.badge==='不是'?'no':(item.badge==='接近了'?'close':(item.badge==='猜对了'?'win':'irr')));
          return `<div class="ts-msg user"><div class="ts-msg-box"><div class="ts-speech"><span class="ts-badge ${cls}">${escHtml(item.badge||'说明')}</span>${escHtml(item.text||'')}</div></div></div>`;
        }
        const av=C.getNameAv(item.name);
        const remVal=item.remAfter!==undefined?item.remAfter:g.remainingRounds;
        const footHtml=`<div class="ts-bub-foot"><span class="ts-rem-pill ${remVal<=3?'low':''}">剩余 ${remVal} 轮</span>${item.isQuestion?'<span class="ts-tag-q">提问 -1</span>':'<span class="ts-tag-chat">讨论 / 互动</span>'}</div>`;
        return `<div class="ts-msg"><div class="ts-char-av" style="width:34px;height:34px;font-size:13px;${C.avStyle(av.img)}">${av.img?'':escHtml(av.txt)}</div><div class="ts-msg-box"><div style="font-size:11px;color:var(--gold);font-weight:700;">${escHtml(item.name)}</div>${item.thought?`<div class="ts-thought">💭 ${escHtml(item.thought)}</div>`:''}<div class="ts-speech"><div>${escHtml(item.speech)}</div>${footHtml}</div></div></div>`;
      }).join('');

      body.innerHTML=`
        <div class="ts-root ${ts.bgImg?'has-bg':''}" style="${bgStyle}">
          <div class="ts-scroll" id="tsScroll">
            <div class="ts-surface">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                <b style="color:var(--gold);font-size:12.5px;">🥣 汤面 · 剩余 ${g.remainingRounds} 轮</b>
                <span style="font-size:11px;color:var(--sub);">${g.status==='ended'?'已揭晓':(g.remainingRounds<=0?'轮次已尽':'进行中')}</span>
              </div>
              <div>${escHtml(g.surface)}</div>
            </div>
            ${logHtml}
            ${busy?'<div class="ts-sys">角色们正在思考与讨论中...</div>':''}
          </div>

          ${g.status==='playing'?`
            <div class="ts-foot">
              <div class="ts-qbtns">
                <button class="ts-qbtn yes" data-act="是" ${busy?'disabled':''}>是</button>
                <button class="ts-qbtn no" data-act="不是" ${busy?'disabled':''}>不是</button>
                <button class="ts-qbtn" data-act="无关" ${busy?'disabled':''}>无关</button>
                <button class="ts-qbtn close" data-act="接近了" ${busy?'disabled':''}>接近了</button>
                <button class="ts-qbtn win" id="tsWinBtn" ${busy?'disabled':''}>猜对了</button>
              </div>
              <div class="ts-qbtns">
                <button class="ts-qbtn urge" id="tsUrgeBtn" ${busy?'disabled':''}>催促提问</button>
                <button class="ts-qbtn" id="tsAddRBtn" ${busy?'disabled':''}>+3轮宽限</button>
                <button class="ts-qbtn no" id="tsGiveUpBtn" ${busy?'disabled':''}>揭晓汤底</button>
              </div>
              <div class="ts-inp-row">
                <input class="inp" id="tsExtraInp" placeholder="补充说明、互动拌嘴或给一点提示..." style="padding:8px 10px;font-size:12.5px;">
                <button class="btn" id="tsSendHint" style="width:auto;padding:8px 14px;white-space:nowrap;" ${busy?'disabled':''}>发送</button>
              </div>
            </div>
          `:`
            <div class="ts-foot">
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button class="bmini" id="tsSaveMem" style="flex:1;padding:8px;">存入角色记忆</button>
                <button class="bmini" id="tsPostMom" style="flex:1;padding:8px;">发赛后朋友圈</button>
                ${ts.betAmount>0&&!g.settled?`<button class="bmini" id="tsSettleBet" style="flex:1;padding:8px;border-color:var(--ok);color:var(--ok);">结算赌注 ¥${ts.betAmount}</button>`:''}
                <button class="btn" id="tsPlayAgain" style="width:100%;padding:9px;margin-top:2px;">再来一局</button>
              </div>
            </div>
          `}
        </div>`;

      const sc=body.querySelector('#tsScroll');
      if(sc)sc.scrollTop=sc.scrollHeight;

      if(g.status==='playing'){
        const inp=body.querySelector('#tsExtraInp');
        body.querySelectorAll('.ts-qbtn[data-act]').forEach(btn=>btn.onclick=()=>{
          const tx=inp.value.trim();inp.value='';
          sendUserAction(btn.dataset.act,tx,'normal');
        });
        body.querySelector('#tsUrgeBtn').onclick=()=>{
          const tx=inp.value.trim();inp.value='';
          sendUserAction('催促',tx||'快点呀，想好要问什么了吗？','urge');
        };
        body.querySelector('#tsAddRBtn').onclick=()=>addExtraRounds(3);
        body.querySelector('#tsGiveUpBtn').onclick=()=>confirmBox('揭晓汤底','确认结束猜题并直接公布完整汤底？',()=>revealSoup(false));
        body.querySelector('#tsSendHint').onclick=()=>{
          const tx=inp.value.trim();if(!tx){toast('请输入补充说明或直接点上方快捷按钮');return;}
          inp.value='';sendUserAction('主持人',tx,'normal');
        };
        inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();body.querySelector('#tsSendHint').click();}};
        body.querySelector('#tsWinBtn').onclick=()=>confirmBox('揭晓汤底','确认角色已猜对并公布完整汤底？',()=>revealSoup(true));
      }else{
        body.querySelector('#tsSaveMem').onclick=()=>{
          const summary=`和${S.owner?.name||'我'}一起玩了海龟汤《${g.title}》（${g.charNames.join('、')}参与，${g.won?'成功猜出':'未猜出由主持人揭晓'}），真相是：${g.bottom.slice(0,80)}`;
          g.charNames.forEach(nm=>{
            const k=C.getOrCreateCardForMemory(nm);
            if(k&&!k.memories.some(m=>m.text===summary))k.memories.push({id:'m_'+Date.now()+'_'+Math.floor(Math.random()*999),text:summary,enabled:true});
          });
          App.saveState(true);toast(`已存入 ${g.charNames.length} 位角色的记忆库`);
        };
        body.querySelector('#tsPostMom').onclick=()=>{
          const au=g.charNames[0]||'好友';
          const lastChar=[...g.log].reverse().find(x=>x.type==='char'&&x.name===au)||[...g.log].reverse().find(x=>x.type==='char');
          const txt=`刚和${S.owner?.name||'你'}玩了海龟汤《${g.title}》！${lastChar?lastChar.speech:'这汤底也太离谱了吧……'}`;
          S.moments.unshift({id:Date.now(),author:au,av:au.slice(0,1),isUser:false,time:'刚刚',text:txt,likes:1,liked:false,cmts:[]});
          App.saveState(true);toast(`【${au}】已发布一条赛后朋友圈`);
        };
        const betBtn=body.querySelector('#tsSettleBet');
        if(betBtn)betBtn.onclick=()=>{
          const amt=g.won?-ts.betAmount:ts.betAmount;
          const title=g.won?`海龟汤赌注输给${g.charNames[0]}`:`海龟汤赌注赢自${g.charNames[0]}`;
          S.wallet.bal+=amt;
          S.wallet.tx.unshift({t:title,a:amt,time:'刚刚'});
          g.settled=true;App.saveState(true);renderApp();
          toast(`财富支付：${title} (${amt>0?'+':''}${amt})`);
        };
        body.querySelector('#tsPlayAgain').onclick=()=>{ts.game=null;App.saveState(true);renderApp();};
      }
    }

    function openTurtleSoupApp(){
      window.StoryWechat?.cleanup();
      $('device').classList.add('app-open');$('device').classList.remove('glass-full');
      $('win').classList.remove('hide-outer-head','is-glass');
      $('wTitle').textContent='海龟汤';
      $('wBody').classList.add('noscroll');
      $('win').classList.add('open');
      renderApp();
    }

    function injectHomeIcon(){
      const g1=$('g1');if(!g1||g1.querySelector('#tsHomeIcon'))return;
      const el=document.createElement('div');
      el.className='app';el.id='tsHomeIcon';
      el.innerHTML=`<div class="aicon" style="border-color:rgba(212,175,55,.65);"><span style="font-size:22px;">🥣</span></div><span class="atitle">海龟汤</span>`;
      el.onclick=e=>{e.stopPropagation();openTurtleSoupApp();};
      g1.appendChild(el);
    }

    const g1El=$('g1');
    if(g1El){
      injectHomeIcon();
      new MutationObserver(injectHomeIcon).observe(g1El,{childList:true});
    }

    window.StoryTurtleSoup={open:openTurtleSoupApp};
  }

  if(window.StoryApp)initTurtleSoupPlugin();
  else window.addEventListener('StoryAppReady',initTurtleSoupPlugin,{once:true});
})();
