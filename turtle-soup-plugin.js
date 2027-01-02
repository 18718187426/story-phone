(function(){
  function initTurtleSoupPlugin(){
    const App=window.StoryApp;
    if(!App||!App.core)return;
    const C=App.core;
    const $=C.$;
    const {ic,escHtml,toast,alertBox,confirmBox}=App.ui;

    const svgBowl=(sz=24)=>`<span class="ic"><svg width="${sz}" height="${sz}" viewBox="0 0 24 24"><path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M8 19h8"/><path d="M9 7c0-1.2 1-1.5 1-2.8"/><path d="M15 7c0-1.2 1-1.5 1-2.8"/></svg></span>`;
    const svgThought=(sz=12)=>`<span class="ic"><svg width="${sz}" height="${sz}" viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg></span>`;
    const svgList=(sz=15)=>`<span class="ic"><svg width="${sz}" height="${sz}" viewBox="0 0 24 24"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg></span>`;

    let busy=false;
    let curAbortCtrl=null;
    let showSettings=false;
    let showQaList=false;
    let savedScrollTop=0;
    let pendingJumpIdx=null;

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

    function abortCurrentRequest(){
      if(curAbortCtrl){
        try{curAbortCtrl.abort();}catch(_){}
        curAbortCtrl=null;
      }
      if(busy){
        busy=false;
        toast('已暂停模型请求');
        renderApp();
      }
    }

    async function callTsLLM(sysPrompt,userText,extra,signal){
      const sess=C.getCurSess();
      const {prov,model}=getSelectedProviderAndModel();
      if(!prov||!prov.key?.trim())throw new Error('请先在「海龟汤设置」或「后台全局设置 -> 剧情 API 线路」配置主剧情 API Key');
      const isCl=prov.vendor==='claude'||/\/messages\/?$/i.test(prov.path||'');
      const url=C.apiUrl(prov.base,prov.path||(isCl?'/v1/messages':'/v1/chat/completions'));
      const headers=isCl
        ?{'Content-Type':'application/json','x-api-key':prov.key.trim(),'anthropic-version':'2023-06-01'}
        :{'Content-Type':'application/json','Authorization':`Bearer ${prov.key.trim()}`};
      const built=C.buildMessages(sysPrompt,[{role:'user',content:userText}],extra||'',sess);
      const bodyObj=isCl
        ?{model,max_tokens:4096,system:built.filter(m=>m.role==='system').map(m=>m.content).join('\n\n'),messages:built.filter(m=>m.role!=='system'),temperature:0.95}
        :{model,messages:built,temperature:0.95};
      let r=await C.smartFetch(url,{method:'POST',headers,body:JSON.stringify(bodyObj),signal},isCl);
      if(signal?.aborted)throw new DOMException('Aborted','AbortError');
      if(isCl&&(r.status===401||r.status===403||r.status===502)){
        r=await C.smartFetch(url,{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${prov.key.trim()}`,'anthropic-version':'2023-06-01'},body:JSON.stringify(bodyObj),signal},true);
      }
      if(signal?.aborted)throw new DOMException('Aborted','AbortError');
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
        /* 海龟汤专属通透全屏顶栏（仅在海龟汤打开时生效，退出立刻恢复） */
        .device:has(.win.open .ts-root) .sbar{
          position:absolute !important;top:0;left:0;right:0;
          background:linear-gradient(to bottom,rgba(6,7,11,.68) 0%,rgba(6,7,11,.28) 100%) !important;
          color:#f3eee2 !important;text-shadow:0 1px 3px rgba(0,0,0,.85) !important;
        }
        .device:has(.win.open .ts-root) .back-story-pill{
          background:rgba(12,14,20,.45) !important;border:1px solid rgba(212,175,55,.4) !important;
          color:#f0cf72 !important;text-shadow:none !important;
        }
        .win.open:has(.ts-root){top:0 !important;}
        .win.open:has(.ts-root) > .whead{
          position:absolute !important;top:calc(34px + env(safe-area-inset-top));left:0;right:0;z-index:20;
          background:linear-gradient(to bottom,rgba(6,7,11,.28) 0%,rgba(6,7,11,0) 100%) !important;
          border-bottom:none !important;color:#f3eee2 !important;text-shadow:0 1px 4px rgba(0,0,0,.9);
        }
        .win.open:has(.ts-root) > .whead .wback{color:#f0cf72 !important;}
        .win.open:has(.ts-root) > .whead .bmini{
          background:rgba(12,14,20,.48) !important;border-color:rgba(212,175,55,.45) !important;color:#f0cf72 !important;
        }

        /* 暗夜哥特 · 通透黑金主体 */
        .ts-root{position:relative;width:100%;height:100%;display:flex;flex-direction:column;overflow:hidden;background:#0a0b10;color:#eceef2;background-size:cover;background-position:center;}
        .ts-root.has-bg::before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 50% 35%,rgba(8,9,14,.10) 0%,rgba(5,6,10,.36) 100%);pointer-events:none;z-index:0;}
        .ts-root > *{position:relative;z-index:1;}
        .ts-scroll{flex:1;overflow-y:auto;padding:calc(88px + env(safe-area-inset-top)) 12px 16px;display:flex;flex-direction:column;gap:10px;}

        /* 统一卡片与表单暗黑黑金风（覆盖设置页/出题页/问答页） */
        .ts-card{background:rgba(12,13,19,.62);border:1px solid rgba(212,175,55,.26);border-radius:14px;padding:12px;color:#eceef2;box-shadow:0 4px 14px rgba(0,0,0,.3);}
        .ts-root .inp,.ts-root .txt,.ts-root .sel{background:rgba(8,10,15,.66) !important;border:1px solid rgba(212,175,55,.36) !important;color:#f5f5f7 !important;}
        .ts-root .bmini{background:rgba(16,18,26,.65);border:1px solid rgba(212,175,55,.4);color:#f0cf72;}
        .ts-root .bmini.danger{background:rgba(60,16,22,.62);border-color:rgba(255,77,79,.5);color:#ff7875;}

        .ts-surface{background:rgba(10,11,16,.56);border:1px solid rgba(212,175,55,.45);border-left:3px solid #d4af37;border-radius:12px;padding:10px 12px;font-size:13px;line-height:1.65;color:#f3eee2;box-shadow:0 4px 16px rgba(0,0,0,.35),inset 0 0 14px rgba(212,175,55,.08);text-shadow:0 1px 2px rgba(0,0,0,.75);}
        .ts-char-grid{display:flex;flex-wrap:wrap;gap:7px;margin-top:6px;}
        .ts-char-chip{display:inline-flex;align-items:center;gap:6px;padding:5px 10px 5px 5px;border-radius:20px;border:1px solid rgba(255,255,255,.16);background:rgba(14,16,24,.58);color:#d8dce6;font-size:12px;cursor:pointer;transition:all .15s;}
        .ts-char-chip.on{border-color:#d4af37;background:rgba(212,175,55,.22);color:#f0cf72;font-weight:600;}
        .ts-char-av{width:24px;height:24px;border-radius:50%;background:rgba(18,20,28,.85);border:1px solid rgba(212,175,55,.5);color:#f0cf72;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;background-size:cover;background-position:center;overflow:hidden;flex-shrink:0;}

        .ts-msg{display:flex;gap:8px;align-items:flex-start;}
        .ts-msg.user{flex-direction:row-reverse;}
        .ts-msg-box{flex:1;min-width:0;max-width:86%;display:flex;flex-direction:column;gap:4px;}
        .ts-msg.user .ts-msg-box{align-items:flex-end;}
        .ts-thought{font-size:11.5px;color:#d8c7cc;background:rgba(18,10,14,.52);border-left:2px solid #c94d63;padding:5px 8px;border-radius:0 8px 8px 0;line-height:1.5;font-style:italic;display:flex;align-items:flex-start;gap:5px;text-shadow:0 1px 2px rgba(0,0,0,.7);}
        .ts-speech{background:rgba(10,12,18,.54);border:1px solid rgba(255,255,255,.16);border-radius:4px 14px 14px 14px;padding:9px 12px;font-size:13px;line-height:1.58;color:#f2f3f7;word-break:break-word;user-select:text;box-shadow:0 4px 14px rgba(0,0,0,.28);text-shadow:0 1px 2px rgba(0,0,0,.8);transition:box-shadow .25s,border-color .25s;}
        .ts-msg.user .ts-speech{background:rgba(48,36,14,.56);border-color:rgba(212,175,55,.55);border-radius:14px 4px 14px 14px;color:#fdf6e3;}
        .ts-msg.ts-jump-hit .ts-speech{box-shadow:0 0 0 2px #d4af37,0 0 18px rgba(212,175,55,.6)!important;border-color:#d4af37!important;}

        .ts-bub-foot{display:flex;align-items:center;justify-content:flex-start;gap:6px;margin-top:6px;padding-top:5px;border-top:1px dashed rgba(255,255,255,.12);font-size:10.5px;color:#b8becf;}
        .ts-rem-pill{padding:1px 6px;border-radius:6px;background:rgba(0,0,0,.45);border:1px solid rgba(212,175,55,.4);color:#f0cf72;font-weight:600;}
        .ts-rem-pill.low{color:#ff7875;border-color:rgba(255,77,79,.5);background:rgba(255,77,79,.16);}
        .ts-tag-q{padding:1px 6px;border-radius:6px;background:rgba(201,77,99,.25);color:#ff8fa3;font-weight:600;}
        .ts-tag-chat{padding:1px 6px;border-radius:6px;background:rgba(255,255,255,.10);color:#b8becf;}

        .ts-badge{display:inline-block;font-size:10.5px;font-weight:700;padding:1px 7px;border-radius:8px;margin-right:5px;}
        .ts-badge.yes{background:rgba(82,196,26,.22);color:#73d13d;}
        .ts-badge.no{background:rgba(255,77,79,.22);color:#ff7875;}
        .ts-badge.irr{background:rgba(255,255,255,.14);color:#c4cad8;}
        .ts-badge.close{background:rgba(212,175,55,.26);color:#f0cf72;}
        .ts-badge.win{background:rgba(64,169,255,.25);color:#69c0ff;}

        .ts-foot{padding:8px 10px calc(10px + env(safe-area-inset-bottom));background:linear-gradient(to top,rgba(8,9,14,.80) 0%,rgba(12,14,20,.48) 100%);border-top:1px solid rgba(212,175,55,.25);display:flex;flex-direction:column;gap:6px;flex-shrink:0;}
        .ts-qbtns{display:flex;gap:5px;flex-wrap:wrap;}
        .ts-qbtn{flex:1;min-width:48px;padding:6.5px 4px;border-radius:9px;border:1px solid rgba(255,255,255,.16);background:rgba(15,17,24,.64);color:#e6e8ef;font-size:11.5px;font-weight:700;cursor:pointer;text-align:center;box-shadow:0 2px 6px rgba(0,0,0,.25);}
        .ts-qbtn:active{transform:scale(.95);}
        .ts-qbtn.yes{border-color:rgba(82,196,26,.55);color:#73d13d;background:rgba(26,48,18,.58);}
        .ts-qbtn.no{border-color:rgba(255,77,79,.55);color:#ff7875;background:rgba(52,18,22,.58);}
        .ts-qbtn.close{border-color:rgba(212,175,55,.55);color:#f0cf72;background:rgba(48,38,14,.58);}
        .ts-qbtn.win{border-color:rgba(64,169,255,.55);color:#69c0ff;background:rgba(16,38,58,.58);}
        .ts-qbtn.urge{border-color:rgba(250,173,20,.55);color:#ffc53d;background:rgba(50,36,12,.58);}
        .ts-inp-row{display:flex;gap:6px;align-items:center;}
        .ts-stop-btn{width:auto;padding:8px 14px;white-space:nowrap;border-radius:10px;border:1px solid rgba(255,77,79,.65);background:rgba(180,32,42,.82);color:#fff;font-size:12.5px;font-weight:700;cursor:pointer;}
        .ts-stop-btn:active{transform:scale(.95);}

        .ts-sys{align-self:center;font-size:11.5px;color:#d6d9e2;background:rgba(8,10,15,.54);border:1px solid rgba(255,255,255,.14);padding:4px 11px;border-radius:12px;text-align:center;}
        .ts-qa-item{background:rgba(12,13,19,.62);border:1px solid rgba(212,175,55,.28);border-radius:12px;padding:10px 12px;cursor:pointer;display:flex;flex-direction:column;gap:6px;color:#eceef2;transition:border-color .15s;}
        .ts-qa-item:active{border-color:#d4af37;transform:scale(.99);}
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

    function extractQaRecords(g){
      const list=[];
      if(!g||!Array.isArray(g.log))return list;
      for(let i=0;i<g.log.length;i++){
        const it=g.log[i];
        if(it.type==='char'&&it.isQuestion){
          const ans=[];
          for(let j=i+1;j<g.log.length;j++){
            const nx=g.log[j];
            if(nx.type==='char')break;
            if(nx.type==='user')ans.push({badge:nx.badge||'回答',text:nx.text||''});
          }
          list.push({num:list.length+1,logIdx:i,name:it.name,question:it.speech,answers:ans});
        }
      }
      return list;
    }

    async function generateAiSoup(){
      if(busy)return;
      busy=true;
      curAbortCtrl=new AbortController();
      renderApp();toast('正在调用主剧情 API 生成全新海龟汤...');
      try{
        const sysP=`你是专业的海龟汤（横向思维谜题）原创出题师。请原创一道逻辑严密、有意外反转、不要照搬烂大街老题的全新海龟汤（风格可在日常反转、微悬疑、温馨感动、脑洞清奇中随机）。
严格只输出 JSON 对象，不要多余解释：
{"title":"简短标题","surface":"汤面（50~120字，抛出离奇现象，结尾问为什么或发生了什么）","bottom":"汤底（80~200字，完整合理的真相解释）"}`;
        const raw=await callTsLLM(sysP,'请原创一道全新的海龟汤题目。','',curAbortCtrl.signal);
        const obj=C.extractJson(raw);
        if(!obj||!obj.surface)throw new Error('生成格式异常，请重试');
        const ts=getTS();
        ts.draftTitle=String(obj.title||'原创海龟汤').trim();
        ts.draftSurf=String(obj.surface||'').trim();
        ts.draftBot=String(obj.bottom||'').trim();
        App.saveState(true);
        toast(`已生成：《${ts.draftTitle}》`);
      }catch(e){
        if(e?.name!=='AbortError')alertBox('AI 出题失败',e.message);
      }finally{
        curAbortCtrl=null;busy=false;renderApp();
      }
    }

    async function askCharactersTurn(mode){
      if(busy)return;
      const ts=getTS(),g=ts.game;if(!g)return;
      busy=true;
      curAbortCtrl=new AbortController();
      renderApp();
      try{
        const S=App.getState(),ownerName=S.owner?.name||'主持人';
        const profiles=buildCharsProfileBlock(g.charNames);
        const histLines=g.log.filter(x=>x.type!=='system').map(x=>{
          if(x.type==='char')return `${x.name}（内心：${x.thought}）[${x.isQuestion?'正式提问':'讨论/互动'}]：${x.speech}`;
          return `主持人(${ownerName})：【${x.badge||'说明'}】${x.text||''}`;
        }).join('\n');

        const isMulti=g.charNames.length>1;
        const rem=g.remainingRounds;
        let modeHint='';
        if(mode==='urge')modeHint=`【当前触发】：主持人（${ownerName}）正在催促大家快点提问！角色们可以加快讨论后商定 1 个问题正式发问，也可以继续纠结/撒娇/回嘴先不提问。`;
        else if(mode==='add_rounds')modeHint=`【当前触发】：主持人（${ownerName}）给大家追加了轮次（当前剩余 ${rem} 轮），请角色们做出符合人设的反应并继续。`;
        else if(rem<=0)modeHint=`【当前触发】：提问轮次已经用光（剩余 0 轮）！所有人的 is_question 必须为 false，角色们只能讨论、认输投降求揭晓汤底，或者向主持人（${ownerName}）撒娇/求饶多给几轮机会！`;
        else if(rem<=3)modeHint=`【当前触发】：轮次告急（仅剩 ${rem} 轮）！角色们会感到紧张或焦急，可以商量后慎重提出 1 个问题，也可以抱怨太难、求提示或求宽限轮次。`;

        const sysPrompt=(mode==='reveal')
          ?`你现在正在主持一场【海龟汤】猜谜游戏的揭晓环节。
【参与角色设定、记忆与数值】：
${profiles}

【本局汤面】：${g.surface}
【本局完整汤底（真相）】：${g.bottom}
【本局完整历史记录】：
${histLines||'（刚开局）'}

现在主持人（${ownerName}）已经正式揭晓了完整汤底！
请让以上每一位参与角色（${g.charNames.join('、')}）严格按照各自的人设、性格、语气和与用户的关系数值，依次发表得知真相后的真实反应（可以互相吐槽、被吓到、恍然大悟、或夸主持人出题太阴间/太妙）。
严格只输出 JSON 数组，不要多余解释：
[{"name":"角色全名","thought":"内心真实想法或吐槽（1~2句）","speech":"对主持人或队友说的话（1~5句，口语化自然）","is_question":false}]`
          :`你现在正在运行一场高度拟真的【海龟汤】游戏。
【最高铁律 · 拟人循序渐进推理 + 反上帝视角 + 单问题机制】：
1. **绝对禁止作弊与剧透记忆**：哪怕这道汤面是你训练数据里见过的热门经典海龟汤，参与角色也完全没听说过！严禁开局就精准命中隐藏核心！
2. **牢记全部已问问题，严禁重复提问**：仔细阅读下方【本局完整历史记录】，所有已经问过、主持人已经回答过“是/不是/无关/是也不是”的线索必须牢记在心，严禁再问重复的问题或搞混已经确认的结论！
3. **【真实人类玩海龟汤的三阶段循序渐进节奏】**：
   - **第一阶段 · 先定大基调（开局前几轮）**：拿到汤面不要一上来就瞎猜细枝末节！真实玩家会先摸清故事边界——例如：这是**本格还是变格**（纯现实逻辑，还是有超自然/科幻/鬼怪设定）？**有没有死人**？故事里**关键人物一共有几个**？主角的**身份/职业/所处环境**是否特殊？先定好大框架，避免在无意义方向上白耗轮次。
   - **第二阶段 · 抓违和点 + 排雷（中盘）**：大基调明确后，从汤面里挑出最反常的细节切入，优先问能排除一大片可能性的问题。**懂得及时止损**：主持人答「不是」或「无关」就果断换线，绝不在死胡同里换着法子绕圈；若主持人答**「是也不是」**，要敏锐意识到刚才的问题太宽泛或存在前提偏差，立刻把问题拆细重新问！
   - **第三阶段 · 复盘拼图 + 锁死真相（后盘）**：讨论时自然地把已确认的「是」线索串起来复盘，看看还缺哪块拼图，针对缺失环节精准追问。
   - **人设分工与自然走弯路**：多人时理智型角色可以控场提醒大家先定基调、别跑偏，脑洞/冲动型角色可以偶尔钻牛角尖或歪楼再被队友拉回来；允许在合理范围内想歪或等主持人扶车，不要像机器人一样机械走流程。
4. **【核心规则：每次最多只提 1 个问题】**：
   - 主持人一次只能回答 **1 个问题**！
   - ${isMulti?'多人一起玩时，请输出 6~30 条你一句我一句的真实讨论（同一角色可以接茬说多次）：大家互相提出猜想、反驳或吐槽队友、和主持人互动拌嘴；如果商量出了这轮最想问的 1 个问题，就在最后由负责提问的那 1 位角色正式向主持人发问（仅这一条把 "is_question" 设为 true，前面所有讨论的 "is_question" 必须都是 false）！如果这轮没商量出问题或都在互动求饶，则全部为 false（0 个提问）。':'单人玩时，角色可以先自言自语思考、和主持人聊天互动或撒娇要提示（is_question: false），想好后再正式向主持人提出 1 个问题（is_question: true）；不得判定每个轮次必需提问，也完全可以这一轮光思考/互动不提问！'}
   - **整段 JSON 数组里，"is_question": true 的条目绝对不能超过 1 条（只能是 0 条或 1 条）！**
   - ${rem<=0?'当前剩余轮次为 0，所有条目的 "is_question" 必须全部为 false！':`当前剩余 ${rem} 轮，只有正式提问的那 1 条会消耗 1 轮。`}

【参与角色设定、记忆与数值】：
${profiles}

【当前汤面】：${g.surface}
【当前剩余提问轮次】：${rem} / ${ts.maxRounds||15} 轮
${modeHint}
${histLines?`【本局完整历史记录（从开局至今）】：\n${histLines}`:'【刚刚开局，请大家看到汤面后先按各自性格讨论，先从定基调开始商量出第一个问题】'}

请严格只输出 JSON 数组，不要任何多余解释：
[{"name":"角色全名","thought":"只有用户能偷看的内心思考/纠结/吐槽（1~2句）","speech":"正式说出口的话（1~5句，口语化自然）","is_question":true或false}]`;

        const userTrigger=mode==='reveal'?'揭晓汤底，请各位角色发表反应。':(mode==='urge'?'主持人催促大家快点提问。':(mode==='add_rounds'?'主持人追加了轮次，请角色们继续。':'请角色们结合完整历史记录继续讨论，循序渐进推进推理，最多只正式提出 1 个新问题（或暂不提问）。'));
        const raw=await callTsLLM(sysPrompt,userTrigger,g.surface+'\n'+histLines,curAbortCtrl.signal);
        const arr=C.extractJson(raw);
        if(!Array.isArray(arr)||!arr.length)throw new Error('角色发言解析失败');

        let askedOne=false;
        arr.forEach(it=>{
          if(!it||(!it.speech&&!it.thought))return;
          let isQ=(mode!=='reveal')&&!!it.is_question&&g.remainingRounds>0&&!askedOne;
          if(isQ){
            askedOne=true;
            g.remainingRounds=Math.max(0,g.remainingRounds-1);
          }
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
        if(e?.name!=='AbortError')alertBox('角色思考失败',e.message);
      }finally{
        curAbortCtrl=null;busy=false;renderApp();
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

    function renderQaListView(body,right){
      const ts=getTS(),g=ts.game;
      const qas=extractQaRecords(g);
      $('wTitle').textContent=`提问记录 (${qas.length})`;
      right.innerHTML=`<button class="bmini" id="tsQaBack" style="padding:4px 10px;">返回</button>`;
      right.querySelector('#tsQaBack').onclick=()=>{showQaList=false;renderApp();};

      const bgStyle=ts.bgImg?`background-image:url(${ts.bgImg});`:'';
      body.innerHTML=`
        <div class="ts-root ${ts.bgImg?'has-bg':''}" style="${bgStyle}">
          <div class="ts-scroll">
            ${qas.length?qas.map(q=>`
              <div class="ts-qa-item" data-lidx="${q.logIdx}">
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#f0cf72;">
                  <b>问题 #${q.num} · ${escHtml(q.name)}</b>
                  <span style="color:#b8becf;">点击定位 ›</span>
                </div>
                <div style="font-size:13px;line-height:1.55;">${escHtml(q.question)}</div>
                <div style="padding-top:5px;border-top:1px dashed rgba(255,255,255,.14);font-size:12px;color:#c4cad8;">
                  ${q.answers.length?q.answers.map(a=>{
                    const cls=a.badge==='是'?'yes':(a.badge==='不是'?'no':(a.badge==='是也不是'||a.badge==='接近了'?'close':(a.badge==='猜对了'?'win':'irr')));
                    return `<div style="margin-top:2px;"><span class="ts-badge ${cls}">${escHtml(a.badge)}</span>${escHtml(a.text)}</div>`;
                  }).join(''):'<span>（主持人尚未回答）</span>'}
                </div>
              </div>
            `).join(''):'<div class="ts-card" style="text-align:center;color:#b8becf;padding:26px 14px;">本局还没有正式提问记录</div>'}
          </div>
        </div>`;

      body.querySelectorAll('.ts-qa-item').forEach(el=>el.onclick=()=>{
        pendingJumpIdx=Number(el.dataset.lidx);
        showQaList=false;
        renderApp();
      });
    }

    function renderSettingsView(body,right){
      const ts=getTS(),g=ts.game,S=App.getState();
      const {prov:curProv,model:curModel}=getSelectedProviderAndModel();
      const curMs=C.getProvActiveModels(curProv);
      const bgStyle=ts.bgImg?`background-image:url(${ts.bgImg});`:'';
      $('wTitle').textContent='海龟汤设置';
      right.innerHTML=`<button class="bmini" id="tsSetDone" style="padding:4px 10px;">完成</button>`;
      right.querySelector('#tsSetDone').onclick=()=>{showSettings=false;renderApp();};

      body.innerHTML=`
        <div class="ts-root ${ts.bgImg?'has-bg':''}" style="${bgStyle}">
          <div class="ts-scroll">
            <div class="ts-card">
              <div class="ctitle"><b style="color:#f0cf72;">主剧情 API 线路与模型</b></div>
              <div style="display:grid;grid-template-columns:1fr 1.2fr;gap:6px;">
                <select class="sel" id="tsProvSel" style="padding:7px;font-size:12px;">
                  ${S.storyProviders.map(p=>`<option value="${p.id}" ${p.id===curProv?.id?'selected':''}>${escHtml(p.name)}</option>`).join('')}
                </select>
                <select class="sel" id="tsModSel" style="padding:7px;font-size:12px;">
                  ${curMs.map(m=>`<option value="${escHtml(m)}" ${m===curModel?'selected':''}>${escHtml(m)}</option>`).join('')}
                </select>
              </div>
            </div>

            ${g?`
              <div class="ts-card">
                <div class="ctitle"><b style="color:#f0cf72;">本局汤底（随时查看 / 修改）</b></div>
                <textarea class="txt" id="tsEditBot" style="min-height:92px;font-size:12.5px;">${escHtml(g.bottom||'')}</textarea>
              </div>
            `:''}

            <div class="ts-card">
              <div class="ctitle"><b style="color:#f0cf72;">外观与 CSS 美化（跟随当前存档）</b></div>
              <div style="display:flex;gap:8px;margin-bottom:10px;">
                <button type="button" class="bmini" id="tsUpBg" style="flex:1;padding:8px;">上传专属背景图</button>
                <button type="button" class="bmini danger" id="tsClrBg" style="padding:8px 12px;">清除背景</button>
              </div>
              <div style="font-size:11px;color:#b8becf;margin-bottom:4px;">自定义 CSS 覆盖代码（已内置暗夜黑金风，此处可留空或微调）</div>
              <textarea class="txt" id="tsCssInp" style="min-height:96px;font-family:monospace;font-size:11.5px;" placeholder="已内置暗黑黑金样式，如需微调可在此输入 CSS...">${escHtml(ts.customCss||'')}</textarea>
            </div>

            ${g?`<button class="bmini danger" id="tsResetInSet" style="width:100%;padding:10px;">结束本局并返回出题界面</button>`:''}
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
      const botTa=body.querySelector('#tsEditBot');
      if(botTa)botTa.oninput=e=>{g.bottom=e.target.value;App.saveState();};
      body.querySelector('#tsUpBg').onclick=()=>C.pickImage(img=>{ts.bgImg=img;App.saveState(true);renderApp();toast('背景图已更新');},1280);
      body.querySelector('#tsClrBg').onclick=()=>{ts.bgImg='';App.saveState(true);renderApp();toast('已清除背景图');};
      body.querySelector('#tsCssInp').oninput=e=>{ts.customCss=e.target.value;applyCustomStyle();App.saveState();};
      const rstBtn=body.querySelector('#tsResetInSet');
      if(rstBtn)rstBtn.onclick=()=>confirmBox('结束本局','确定结束当前海龟汤并返回出题界面？',()=>{abortCurrentRequest();ts.game=null;showSettings=false;showQaList=false;savedScrollTop=0;App.saveState(true);renderApp();});
    }

    function renderApp(){
      ensureBaseStyle();applyCustomStyle();
      const body=$('wBody'),right=$('wRight');if(!body)return;
      const oldSc=body.querySelector('#tsScroll');
      if(oldSc)savedScrollTop=oldSc.scrollTop;

      if(showSettings){renderSettingsView(body,right);return;}
      if(showQaList){renderQaListView(body,right);return;}

      const ts=getTS(),g=ts.game,S=App.getState();
      $('wTitle').textContent='海龟汤';
      right.innerHTML=`
        ${g?`<button class="bmini" id="tsOpenQaBtn" style="padding:4px 8px;" title="查看历史提问与回答">${svgList(15)}</button>`:''}
        <button class="bmini" id="tsOpenSetBtn" style="padding:4px 8px;" title="海龟汤设置">${ic('settings',15)}</button>
      `;
      if(right.querySelector('#tsOpenQaBtn'))right.querySelector('#tsOpenQaBtn').onclick=()=>{showQaList=true;renderApp();};
      right.querySelector('#tsOpenSetBtn').onclick=()=>{showSettings=true;renderApp();};

      const bgStyle=ts.bgImg?`background-image:url(${ts.bgImg});`:'';
      if(!g){
        const cands=getAllCandidateChars();
        if(!Array.isArray(ts.lastChars))ts.lastChars=cands.slice(0,2).map(x=>x.name);
        const selSet=new Set(ts.lastChars);

        body.innerHTML=`
          <div class="ts-root ${ts.bgImg?'has-bg':''}" style="${bgStyle}">
            <div class="ts-scroll">
              <div class="ts-card">
                <div class="ctitle"><b style="color:#f0cf72;">1. 选择参与猜题的角色（可多选）</b><span style="font-size:11px;color:#b8becf;">已选 <b id="tsSelCnt">${selSet.size}</b> 人</span></div>
                ${cands.length?`<div class="ts-char-grid">${cands.map(c=>{
                  const av=C.getNameAv(c.name);
                  return `<div class="ts-char-chip ${selSet.has(c.name)?'on':''}" data-nm="${escHtml(c.name)}"><span class="ts-char-av" style="${C.avStyle(av.img)}">${av.img?'':escHtml(av.txt)}</span><span>${escHtml(c.name)}</span></div>`;
                }).join('')}</div>`:'<div style="font-size:12px;color:#b8becf;">暂无角色卡或微信好友，请先在后台添加角色卡。</div>'}
              </div>

              <div class="ts-card">
                <div class="ctitle"><b style="color:#f0cf72;">2. 出题（你当主持人）</b><button class="bmini" id="tsAiGenBtn" ${busy?'disabled':''}>${busy?'出题中...':'AI 随机出一题'}</button></div>
                <div style="font-size:11px;color:#b8becf;margin-bottom:4px;">汤面（会发给角色看）</div>
                <textarea class="txt" id="tsSurfInp" style="min-height:76px;margin-bottom:8px;" placeholder="写下离奇的谜面，或点右上角让 AI 原创一题...">${escHtml(ts.draftSurf||'')}</textarea>
                <div style="font-size:11px;color:#b8becf;margin-bottom:4px;">汤底（仅你可见，角色猜题时绝不剧透）</div>
                <textarea class="txt" id="tsBotInp" style="min-height:76px;margin-bottom:8px;" placeholder="写下完整真相，方便你判断“是/不是”以及最后揭晓...">${escHtml(ts.draftBot||'')}</textarea>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                  <div><div style="font-size:10.5px;color:#b8becf;margin-bottom:3px;">初始提问轮数</div><input type="number" class="inp" id="tsMaxR" value="${ts.maxRounds||15}" min="3" max="50" style="padding:6px 8px;"></div>
                  <div><div style="font-size:10.5px;color:#b8becf;margin-bottom:3px;">赌注金额（0为无赌注）</div><input type="number" class="inp" id="tsBet" value="${ts.betAmount||0}" min="0" step="50" style="padding:6px 8px;"></div>
                </div>
              </div>

              <button class="btn" id="tsStartBtn" style="padding:12px;" ${busy?'disabled':''}>开始海龟汤</button>
            </div>
          </div>`;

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
          savedScrollTop=0;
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

      const logHtml=g.log.map((item,idx)=>{
        if(item.type==='system')return `<div class="ts-sys" data-lidx="${idx}">${escHtml(item.text)}</div>`;
        if(item.type==='user'){
          const cls=item.badge==='是'?'yes':(item.badge==='不是'?'no':(item.badge==='是也不是'||item.badge==='接近了'?'close':(item.badge==='猜对了'?'win':'irr')));
          return `<div class="ts-msg user" data-lidx="${idx}"><div class="ts-msg-box"><div class="ts-speech"><span class="ts-badge ${cls}">${escHtml(item.badge||'说明')}</span>${escHtml(item.text||'')}</div></div></div>`;
        }
        const av=C.getNameAv(item.name);
        const remVal=item.remAfter!==undefined?item.remAfter:g.remainingRounds;
        const footHtml=`<div class="ts-bub-foot"><span class="ts-rem-pill ${remVal<=3?'low':''}">剩余 ${remVal} 轮</span>${item.isQuestion?'<span class="ts-tag-q">提问 -1</span>':'<span class="ts-tag-chat">讨论 / 互动</span>'}</div>`;
        return `<div class="ts-msg" data-lidx="${idx}"><div class="ts-char-av" style="width:34px;height:34px;font-size:13px;${C.avStyle(av.img)}">${av.img?'':escHtml(av.txt)}</div><div class="ts-msg-box"><div style="font-size:11px;color:#f0cf72;font-weight:700;">${escHtml(item.name)}</div>${item.thought?`<div class="ts-thought">${svgThought(12)}<span>${escHtml(item.thought)}</span></div>`:''}<div class="ts-speech"><div>${escHtml(item.speech)}</div>${footHtml}</div></div></div>`;
      }).join('');

      body.innerHTML=`
        <div class="ts-root ${ts.bgImg?'has-bg':''}" style="${bgStyle}">
          <div class="ts-scroll" id="tsScroll">
            <div class="ts-surface">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                <b style="color:#f0cf72;font-size:12.5px;display:inline-flex;align-items:center;gap:5px;">${svgBowl(14)} 汤面 · 剩余 ${g.remainingRounds} 轮</b>
                <span style="font-size:11px;color:#c4cad8;">${g.status==='ended'?'已揭晓':(g.remainingRounds<=0?'轮次已尽':'进行中')}</span>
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
                <button class="ts-qbtn close" data-act="是也不是" ${busy?'disabled':''}>是也不是</button>
                <button class="ts-qbtn win" id="tsWinBtn" ${busy?'disabled':''}>猜对了</button>
              </div>
              <div class="ts-qbtns">
                <button class="ts-qbtn urge" id="tsUrgeBtn" ${busy?'disabled':''}>催促提问</button>
                <button class="ts-qbtn" id="tsAddRBtn" ${busy?'disabled':''}>+3轮宽限</button>
                <button class="ts-qbtn no" id="tsGiveUpBtn" ${busy?'disabled':''}>揭晓汤底</button>
              </div>
              <div class="ts-inp-row">
                <input class="inp" id="tsExtraInp" placeholder="补充说明、互动拌嘴或给一点提示..." style="padding:8px 10px;font-size:12.5px;">
                ${busy
                  ?`<button class="ts-stop-btn" id="tsStopBtn">暂停</button>`
                  :`<button class="btn" id="tsSendHint" style="width:auto;padding:8px 14px;white-space:nowrap;">发送</button>`
                }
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
      if(sc){
        if(pendingJumpIdx!==null){
          const target=sc.querySelector(`.ts-msg[data-lidx="${pendingJumpIdx}"]`);
          pendingJumpIdx=null;
          if(target){
            target.scrollIntoView({behavior:'smooth',block:'center'});
            target.classList.add('ts-jump-hit');
            setTimeout(()=>target.classList.remove('ts-jump-hit'),2200);
          }else sc.scrollTop=savedScrollTop;
        }else{
          sc.scrollTop=savedScrollTop;
        }
      }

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
        const stopBtn=body.querySelector('#tsStopBtn');
        if(stopBtn)stopBtn.onclick=abortCurrentRequest;
        const sendBtn=body.querySelector('#tsSendHint');
        if(sendBtn)sendBtn.onclick=()=>{
          const tx=inp.value.trim();if(!tx){toast('请输入补充说明或直接点上方快捷按钮');return;}
          inp.value='';sendUserAction('主持人',tx,'normal');
        };
        inp.onkeydown=e=>{if(e.key==='Enter'&&!busy){e.preventDefault();body.querySelector('#tsSendHint')?.click();}};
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
        body.querySelector('#tsPlayAgain').onclick=()=>{ts.game=null;savedScrollTop=0;App.saveState(true);renderApp();};
      }
    }

    function openTurtleSoupApp(){
      showSettings=false;showQaList=false;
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
      el.innerHTML=`<div class="aicon">${svgBowl(24)}</div><span class="atitle">海龟汤</span>`;
      el.onclick=e=>{e.stopPropagation();openTurtleSoupApp();};
      g1.appendChild(el);
    }

    const g1El=$('g1');
    if(g1El){
      injectHomeIcon();
      new MutationObserver(injectHomeIcon).observe(g1El,{childList:true});
    }

    if(typeof App.registerCssTarget==='function'){
      App.registerCssTarget({
        id:'turtle_soup',
        name:'海龟汤',
        selectors:'.ts-root(主容器) .ts-scroll(滚动区) .ts-card(卡片) .ts-surface(汤面框) .ts-char-chip(角色标签) .ts-thought(角色内心气泡) .ts-speech(角色发言气泡) .ts-msg.user .ts-speech(主持人气泡) .ts-foot(底部操作栏) .ts-qbtn(快捷回答按钮) .ts-sys(系统提示条)',
        getCss:()=>getTS().customCss||'',
        setCss:css=>{getTS().customCss=css;applyCustomStyle();App.saveState(true);}
      });
    }

    window.StoryTurtleSoup={open:openTurtleSoupApp};
  }

  if(window.StoryApp)initTurtleSoupPlugin();
  else window.addEventListener('StoryAppReady',initTurtleSoupPlugin,{once:true});
})();
