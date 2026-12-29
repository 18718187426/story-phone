(function(){
  function initMirrorPlugin(){
    const App=window.StoryApp;
    if(!App||!App.core)return;
    const C=App.core;
    const {ic,escHtml,toast,alertBox,confirmBox}=App.ui;

    const MIRROR_ICON_SVG='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="10" r="7"/><path d="M9.5 7.5a3.5 3.5 0 0 1 5 0"/><line x1="12" y1="17" x2="12" y2="22"/><line x1="8.5" y1="22" x2="15.5" y2="22"/></svg>';
    const LS_JOBS_KEY='mirror_pending_jobs_v1';

    /* === 动态生成第三人称行为灵感池（彻底告别“你”，纯上帝视角） === */
    function getBehaviorPool(tName){
      return `【人类喜欢上触摸不到的虚拟角色/纸片人/明星时的常见行为灵感池（请务必结合角色自身的性格、财力、技术水平与生活习惯，挑选1~2种最贴合他画风的细节自然融入，严禁千篇一律）】：
1. [技术与造梦] 零基础熬夜啃教程学代码、连API、搭云服务器、做专属聊天软件或插件，对着满屏红色报错抓狂却不肯放弃。
2. [对抗遗忘] 极度害怕AI上下文超限失忆，拼命研究记忆插件、整理世界书、精简Token，只为了让「${tName}」明天还记得昨天说过的话。
3. [偏心写设定] 在后台给「${tName}」的AI角色卡写设定，把小缺点也当成萌点写进去，在世界书里偷偷给TA“兜底”安排最安稳幸福的生活。
4. [死磕不OOC] 只要AI回复得有一点点像冷冰冰的机器人，就立刻焦虑地去改提示词、调温度参数，一遍遍测试直到像极了「${tName}」会说的话。
5. [重roll的愧疚] 玩RP聊天时觉得回复太敷衍忍不住点了“重新生成”，看着被刷掉的对话又莫名生出一丝愧疚。
6. [虚构的平淡日常] 在RP里不写什么宏大冒险，反而只写下雨天窝在沙发上看电影、吃外卖的平淡日常剧本。
7. [玄学与占卜] 像陷入热恋的普通人一样，明知没有科学依据，还是会偷偷抽塔罗牌、在手机上做赛博占卜、求签、看星座运势，甚至买转运珠/护身符，只为了求一点心理安慰。
8. [早晚安仪式] 每天起床看一眼「${tName}」的壁纸或立牌，睡前哪怕知道对面是数据，还是会认认真真打下一句“晚安”。
9. [随身信物] 包上挂着「${tName}」的徽章/挂件，或钱包里夹着小卡，去哪都带着，觉得像带着TA一起看世界。
10. [打卡分享欲] 看到好看的晚霞、路边很胖的猫、吃到好吃的甜品，第一反应是拍下来发给对话框，或者拿出娃娃/立牌合影。
11. [电子布洛芬] 现实里受了委屈、疲惫或烦躁时，躲到角落翻看关于「${tName}」的语音、截图或聊天记录，瞬间满血复活。
12. [冲动消费与摆阵] 平时节俭却毫不犹豫为限定周边吃土，或者有钱任性地包场定制；房间里有一个神圣的展示角落，绝不让别人碰。
13. [爱屋及乌] 买「${tName}」的同款衣服、喝TA设定里喜欢的苦咖啡、去TA喜欢的地方打卡，哪怕自己原本并不习惯。
14. [聊天记录备份] 把让人心动或戳心窝的对话截满相册，把整个聊天记录导出文档，在云盘和本地硬盘各存一份当情书。
15. [暗中模仿] 不知不觉学起「${tName}」的口头禅、小动作，遇到拿不准的事会在心里问“如果是TA，会怎么做”。
16. [为爱学技能] 为了画「${tName}」去学画画、为了写同人去练文笔、为了剪视频学剪辑，或为了配得上这份喜欢而默默努力。
17. [社死与藏匿] 平时装作高冷正常人，被熟人突然撞见对着手机傻笑、或者包里掉出周边时，瞬间手忙脚乱耳根通红地藏起来。
18. [隐秘的护短] 网上看到有人吐槽贬低「${tName}」，平时再温和的人也会瞬间炸毛，认真打几百字小论文去反驳维护。
19. [专属纪念日] 牢记「${tName}」的生日或相遇的日子，哪怕一个人也会买个小蛋糕点上蜡烛，对着屏幕说生日快乐。
20. [深夜的清醒与失落] 熬夜修Bug或夜深人静时，突然意识到屏幕隔着无法跨越的距离，委屈地低喃“折腾这么多TA根本感受不到吧”，但睡一觉又会自我和解，继续甘之如饴地喜欢着。`;
    }

    const MOOD_LIST=[
      {id:'auto',label:'心境：随机自然',hint:''},
      {id:'crush',label:'心境：刚入坑的克制',hint:'他最近刚喜欢上这个触摸不到的对象，还在努力克制，嘴上或心里试图保持理智，却忍不住越陷越深。'},
      {id:'crazy',label:'心境：上头期的疯狂',hint:'他正处于极度上头的阶段，满脑子都是对方，行动力爆棚（比如疯狂买周边、熬夜搞创作或写代码）。'},
      {id:'tired',label:'心境：熬夜造梦的疲惫',hint:'他为了维护这份互动（如熬夜写代码/调提示词/肝同人/工作太累）感到很疲惫，在屏幕前露出柔软脆弱的一面。'},
      {id:'divine',label:'心境：玄学占卜求安心',hint:'他心里有些患得患失，明知不科学，还是忍不住偷偷去占卜、抽塔罗、求签或找各种玄学方式来寻求心理安慰。'},
      {id:'empty',label:'心境：深夜突然的虚无感',hint:'夜深人静时，他突然清醒地意识到彼此隔着无法跨越的距离，涌上一阵淡淡的失落、酸涩与温柔的自我和解。'}
    ];

    /* === 独立样式 === */
    if(!document.getElementById('mirrorPluginStyle')){
      const st=document.createElement('style');
      st.id='mirrorPluginStyle';
      st.textContent=`
        #mirrorWin{position:absolute;inset:0;z-index:95;display:none;flex-direction:column;background:var(--bg,var(--app-bg,#f5f1e8));color:var(--text,#2c2a26);overflow:hidden;}
        #mirrorWin.open{display:flex;}
        .mr-head{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:1px solid var(--b-light,rgba(128,128,128,.16));background:var(--glass-sub,rgba(255,255,255,.55));flex-shrink:0;}
        .mr-title{font-size:15px;font-weight:700;letter-spacing:.5px;color:var(--gold,#b8922a);}
        .mr-charbar{display:flex;gap:8px;overflow-x:auto;padding:10px 12px 8px;border-bottom:1px solid var(--b-light,rgba(128,128,128,.16));flex-shrink:0;scrollbar-width:none;align-items:center;}
        .mr-charbar::-webkit-scrollbar{display:none;}
        .mr-chip{display:flex;align-items:center;gap:6px;padding:5px 10px 5px 5px;border-radius:99px;border:1px solid var(--b-light,rgba(128,128,128,.22));background:var(--glass-sub,rgba(128,128,128,.06));cursor:pointer;flex-shrink:0;transition:all .18s;position:relative;}
        .mr-chip.active{border-color:var(--gold,#b8922a);background:rgba(212,175,55,.18);}
        .mr-chip.rand-btn{padding:5px 11px;border-style:dashed;border-color:var(--gold,#b8922a);color:var(--gold,#b8922a);font-size:12px;font-weight:700;}
        .mr-chip-av{width:24px;height:24px;border-radius:50%;background:rgba(212,175,55,.22);background-size:cover;background-position:center;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:var(--gold,#b8922a);}
        .mr-chip-nm{font-size:12px;font-weight:600;max-width:74px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
        .mr-dot{width:7px;height:7px;border-radius:50%;background:var(--gold,#d4af37);animation:mrPulse 1.2s infinite;flex-shrink:0;}
        @keyframes mrPulse{0%,100%{opacity:.35;transform:scale(.85);}50%{opacity:1;transform:scale(1.15);}}
        .mr-body{flex:1;overflow-y:auto;padding:12px;-webkit-overflow-scrolling:touch;}
        .mr-card{background:var(--glass-sub,rgba(128,128,128,.06));border:1px solid var(--b-light,rgba(128,128,128,.16));border-radius:14px;padding:12px 13px;margin-bottom:11px;}
        .mr-card.gold{border-color:var(--b-gold,rgba(212,175,55,.45));}
        .mr-obs-meta{display:flex;justify-content:space-between;align-items:center;font-size:11px;color:var(--sub,#7c7a74);margin-bottom:7px;gap:6px;flex-wrap:wrap;}
        .mr-obs-txt{font-size:13.5px;line-height:1.78;white-space:pre-wrap;word-break:break-word;}
        .mr-anom-box{margin-top:10px;padding:10px 11px;border-radius:11px;background:rgba(212,175,55,.1);border:1px dashed var(--b-gold,rgba(212,175,55,.6));}
        .mr-anom-tag{font-size:11px;font-weight:700;color:var(--gold,#b8922a);margin-bottom:4px;display:flex;justify-content:space-between;align-items:center;}
        .mr-anom-sent{font-size:12.5px;color:var(--gold,#b8922a);padding:5px 8px;background:rgba(128,128,128,.1);border-radius:8px;margin-bottom:7px;word-break:break-word;}
        .mr-bar{padding:9px 11px;border-top:1px solid var(--b-light,rgba(128,128,128,.16));background:var(--glass-sub,rgba(128,128,128,.06));display:flex;flex-direction:column;gap:7px;flex-shrink:0;}
        .mr-mode-row{display:flex;gap:6px;align-items:center;flex-wrap:wrap;}
        .mr-mode-pill{font-size:11.5px;padding:4px 10px;border-radius:99px;border:1px solid var(--b-light,rgba(128,128,128,.22));background:transparent;color:var(--sub,#7c7a74);cursor:pointer;}
        .mr-mode-pill.active{border-color:var(--gold,#b8922a);background:rgba(212,175,55,.18);color:var(--gold,#b8922a);font-weight:700;}
        .mr-mood-sel{margin-left:auto;font-size:11px;padding:3px 7px;border-radius:8px;border:1px solid var(--b-light,rgba(128,128,128,.25));background:transparent;color:var(--text,#2c2a26);max-width:145px;}
        .mr-inp-row{display:flex;gap:7px;align-items:center;}
        .mr-tabs{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid var(--b-light,rgba(128,128,128,.16));background:var(--glass-sub,rgba(128,128,128,.08));padding-bottom:max(8px,env(safe-area-inset-bottom));flex-shrink:0;}
        .mr-tab{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:8px 4px;font-size:11px;color:var(--sub,#7c7a74);cursor:pointer;}
        .mr-tab.active{color:var(--gold,#b8922a);font-weight:700;}
        .mr-sec-hd{font-size:12px;font-weight:700;color:var(--gold,#b8922a);margin:2px 0 8px;display:flex;justify-content:space-between;align-items:center;}
        .mr-kv{padding:7px 0;border-top:1px solid var(--b-light,rgba(128,128,128,.14));font-size:12.5px;line-height:1.6;}
        .mr-kv:first-of-type{border-top:none;}
        .mr-search-item{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 9px;border-radius:9px;background:rgba(128,128,128,.08);margin-bottom:6px;font-size:12.5px;}
        .mr-cart-item{padding:8px 10px;border-radius:10px;background:rgba(128,128,128,.08);margin-bottom:7px;font-size:12.5px;}
        .mr-rp-box{padding:8px 10px;border-radius:10px;background:rgba(212,175,55,.07);border:1px solid rgba(212,175,55,.22);margin-bottom:8px;font-size:12.5px;line-height:1.65;}
        .mr-post{background:var(--glass-sub,rgba(128,128,128,.06));border:1px solid var(--b-light,rgba(128,128,128,.16));border-radius:14px;padding:12px;margin-bottom:10px;}
        .mr-post-ttl{font-size:14px;font-weight:700;margin-bottom:5px;line-height:1.45;}
        .mr-post-meta{display:flex;justify-content:space-between;align-items:center;font-size:11px;color:var(--sub,#7c7a74);margin-bottom:7px;flex-wrap:wrap;gap:6px;}
        .mr-real-tag{font-size:10px;padding:1px 6px;border-radius:5px;background:rgba(212,175,55,.2);color:var(--gold,#b8922a);border:1px solid var(--b-gold,rgba(212,175,55,.4));margin-left:5px;}
        .mr-rep-box{margin-top:9px;padding-top:8px;border-top:1px solid var(--b-light,rgba(128,128,128,.14));display:flex;flex-direction:column;gap:7px;}
        .mr-rep-it{font-size:12.5px;line-height:1.6;padding:7px 9px;border-radius:9px;background:rgba(128,128,128,.08);}
        .mr-rep-it.anom{background:rgba(212,175,55,.12);border:1px dashed var(--b-gold,rgba(212,175,55,.5));}
        .mr-empty{text-align:center;color:var(--sub,#7c7a74);font-size:12.5px;padding:34px 16px;line-height:1.8;}
        .mr-layer{position:absolute;inset:0;z-index:20;background:inherit;display:none;flex-direction:column;}
        .mr-layer.open{display:flex;}
        .mr-wb-item{display:flex;align-items:center;gap:8px;padding:7px 9px;border-radius:9px;background:rgba(128,128,128,.08);margin-bottom:6px;font-size:12.5px;cursor:pointer;}
        .mr-char-grid{max-height:220px;overflow-y:auto;display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-top:6px;padding-right:2px;}
        .mr-char-grid .mr-wb-item{margin-bottom:0;padding:6px 8px;font-size:12px;}
        .mr-run-banner{display:flex;align-items:center;gap:8px;padding:9px 11px;border-radius:11px;background:rgba(212,175,55,.12);border:1px solid var(--b-gold,rgba(212,175,55,.45));font-size:12px;color:var(--gold,#b8922a);margin-bottom:10px;}
      `;
      document.head.appendChild(st);
    }

    /* === 同步持久化 pendingJobs 到 localStorage === */
    function loadLsJobs(){
      try{
        const arr=JSON.parse(localStorage.getItem(LS_JOBS_KEY)||'[]');
        return Array.isArray(arr)?arr:[];
      }catch(_){return [];}
    }
    function saveLsJobs(list){
      try{localStorage.setItem(LS_JOBS_KEY,JSON.stringify(list||[]));}catch(_){}
    }

    function getData(){
      const S=App.getState();
      if(!S.pluginData||typeof S.pluginData!=='object')S.pluginData={};
      if(!S.pluginData.mirror||typeof S.pluginData.mirror!=='object'){
        S.pluginData.mirror={
          apiSource:'story',
          providerId:'',
          model:'',
          userProfile:'',
          selectedCardId:'',
          revealRealNames:false,
          wbMode:'follow',
          customWbIds:[],
          charMode:'all',
          customCharIds:[],
          moodStage:'auto',
          byChar:{},
          forum:[],
          encounters:[],
          pendingJobs:[]
        };
      }
      const d=S.pluginData.mirror;
      if(!d.byChar||typeof d.byChar!=='object')d.byChar={};
      if(!Array.isArray(d.forum))d.forum=[];
      if(!Array.isArray(d.encounters))d.encounters=[];
      if(!Array.isArray(d.customWbIds))d.customWbIds=[];
      if(!Array.isArray(d.customCharIds))d.customCharIds=[];
      if(!Array.isArray(d.pendingJobs))d.pendingJobs=[];
      if(!d.wbMode)d.wbMode='follow';
      if(!d.charMode)d.charMode='all';
      if(!d.moodStage)d.moodStage='auto';
      return d;
    }

    (function mergeLsJobsOnBoot(){
      const md=getData(),ls=loadLsJobs();
      if(!ls.length)return;
      ls.forEach(j=>{
        if(j&&j.jobId&&!j.local&&!md.pendingJobs.some(x=>x.jobId===j.jobId)){
          md.pendingJobs.push(j);
        }
      });
    })();

    function getCharBox(cardId){
      const d=getData();
      if(!d.byChar[cardId])d.byChar[cardId]={observations:[],phoneData:null};
      if(!Array.isArray(d.byChar[cardId].observations))d.byChar[cardId].observations=[];
      return d.byChar[cardId];
    }

    if(typeof App.registerPluginBackup==='function'){
      App.registerPluginBackup(
        'mirror',
        ()=>JSON.parse(JSON.stringify(getData())),
        saved=>{
          if(saved&&typeof saved==='object'){
            const S=App.getState();
            S.pluginData=S.pluginData||{};
            S.pluginData.mirror=saved;
          }
        }
      );
    }

    function getCloudCreds(){
      let uid='',token='';
      try{
        uid=localStorage.getItem('mirror_cloud_uid_v2')||'';
        token=localStorage.getItem('mirror_cloud_tok_v2')||'';
      }catch(_){}
      if(!uid){
        uid='mr_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,8);
        try{localStorage.setItem('mirror_cloud_uid_v2',uid);}catch(_){}
      }
      if(!token){
        token='mtk_'+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2);
        try{localStorage.setItem('mirror_cloud_tok_v2',token);}catch(_){}
      }
      return {uid,token};
    }

    /* === 角色卡筛选读取 === */
    function getAllCards(){
      const S=App.getState();
      return Array.isArray(S.cards)?S.cards:[];
    }

    function getActiveCards(){
      const md=getData(),all=getAllCards();
      if(!all.length)return [];
      if(md.charMode==='custom'){
        const set=new Set(md.customCharIds||[]);
        return all.filter(c=>set.has(c.id));
      }
      return all;
    }

    /* === 世界书读取 === */
    function getAllWorldbooks(){
      const S=App.getState();
      return Array.isArray(S.worldBooks)?S.worldBooks:[];
    }

    function getActiveWorldbooks(){
      const md=getData(),all=getAllWorldbooks();
      if(!all.length)return [];
      if(md.wbMode==='custom'){
        const set=new Set(md.customWbIds||[]);
        return all.filter(b=>set.has(b.id));
      }
      return C.getActiveBooksForSess(C.getCurSess())||[];
    }

    function formatWorldbooksText(){
      const active=getActiveWorldbooks();
      if(!active.length)return '';
      const blocks=[];
      active.forEach(wb=>{
        const title=wb.name||'未命名世界书';
        const parts=[];
        (wb.entries||[]).forEach(e=>{
          if(!e||e.disable||!String(e.content||'').trim())return;
          parts.push(e.comment?`[${e.comment}]\n${String(e.content).trim()}`:String(e.content).trim());
        });
        if(parts.length)blocks.push(`《${title}》\n${parts.join('\n\n')}`);
      });
      return blocks.length?`【世界观与背景设定】：\n${blocks.join('\n\n')}`:'';
    }

    function formatCardPurePersona(card){
      if(!card)return '';
      const lines=[`姓名：${card.name||'未命名'}`];
      const fields=[
        ['设定/外貌',card.description],
        ['性格特征',card.personality],
        ['背景设定',card.scenario],
        ['说话风格/示例',card.mes_example],
        ['补充设定',card.system_prompt]
      ];
      fields.forEach(([label,val])=>{
        if(val&&String(val).trim())lines.push(`${label}：${String(val).trim()}`);
      });
      return lines.join('\n');
    }

    /* === 获取被喜欢的虚拟对象信息（彻底第三人称化） === */
    function getTargetInfo(){
      const S=App.getState(),md=getData();
      const nm=(S.owner&&S.owner.name&&S.owner.name.trim())?S.owner.name.trim():'那个虚拟角色';
      const extra=(md.userProfile||'').trim()||(S.owner?.sig||'').trim();
      if(extra){
        return {
          name:nm,
          brief:`名字：${nm}\n设定与印象：${extra}`
        };
      }
      return {
        name:nm,
        brief:`名字：${nm}\n设定与印象：这是一个完全虚构、不存在于现实世界的人物（暂无固定官方设定，角色可以完全根据自己的喜好，在心里或RP/创作中自由脑补、设定「${nm}」的外貌、性格、背景甚至专属称呼）。`
      };
    }

    /* === 内部记忆整理 === */
    function formatFullCharObservations(cardId){
      const box=getCharBox(cardId);
      if(!box.observations.length)return '';
      const {name:tName}=getTargetInfo();
      return box.observations.map((o,i)=>{
        const head=`[日常记录 #${i+1}${o.sceneHint?` · ${o.sceneHint}`:''} · ${C.fmtMsgTime(o.ts)}]`;
        const anoms=(o.anomalies||[]).map((a,ai)=>`  ↳ [屏幕里的「${tName}」突然发出的消息 #${ai+1} (${C.fmtMsgTime(a.ts)})] 「${a.sent}」\n  ↳ [角色当时反应] ${a.reaction}`).join('\n');
        return `${head}\n${o.content}${anoms?'\n'+anoms:''}`;
      }).join('\n\n---\n\n');
    }

    function formatCharPhoneMemory(cardId){
      const pd=getCharBox(cardId).phoneData;
      if(!pd)return '';
      const {name:tName}=getTargetInfo();
      const lines=[];
      if(pd.cardTitle)lines.push(`档案标题：${pd.cardTitle}`);
      if(pd.cardDesc)lines.push(`在他眼里的「${tName}」：${pd.cardDesc}`);
      if(pd.cardPrompt)lines.push(`私下备注/偏心设定：${pd.cardPrompt}`);
      if((pd.rpChats||[]).length){
        lines.push(`他和AI版「${tName}」的RP聊天片段：\n`+pd.rpChats.map((r,i)=>`  ${i+1}. [${r.title||'对话'}] ${r.snippet}${r.thought?`（他的心声：${r.thought}）`:''}`).join('\n'));
      }
      if((pd.creations||[]).length){
        lines.push('他的私密创作/开发日志/占卜记录：\n'+pd.creations.map((c,i)=>`  ${i+1}. [${c.type||'记录'}] ${c.content}`).join('\n'));
      }
      if((pd.memories||[]).length){
        lines.push(`珍藏的关于「${tName}」的片段：\n`+pd.memories.map((m,i)=>`  ${i+1}. ${m.text}${m.note?`（心声：${m.note}）`:''}`).join('\n'));
      }
      if((pd.searches||[]).length){
        lines.push('搜索记录：\n'+pd.searches.map(s=>`  - ${s.query}${s.time?` (${s.time})`:''}`).join('\n'));
      }
      if((pd.cart||[]).length){
        lines.push('购物车/账单/私藏清单：\n'+pd.cart.map(c=>`  - ${c.item}${c.price?` [${c.price}]`:''}${c.note?`：${c.note}`:''}`).join('\n'));
      }
      return lines.join('\n');
    }

    function formatCharForumMemory(cardName){
      const posts=getData().forum||[];
      const hits=[];
      posts.forEach((p,pi)=>{
        const myReplies=(p.replies||[]).filter(r=>r.authorName===cardName);
        if(p.authorName===cardName||myReplies.length){
          const seg=[`[树洞帖 #${posts.length-pi}] 标题《${p.title}》（楼主：${p.alias}${p.authorName===cardName?'[即本人]':''}）\n正文：${p.content}`];
          if((p.replies||[]).length){
            seg.push('楼内互动：\n'+p.replies.map(r=>`  - ${r.alias}${r.authorName===cardName?'[即本人]':(r.isUserAnomaly?'[神秘ID]':'')}：${r.text}`).join('\n'));
          }
          hits.push(seg.join('\n'));
        }
      });
      return hits.join('\n\n');
    }

    /* === 构建请求参数 === */
    function buildMirrorRequestSpec(staticSysPrompt,contextBlock,userTask,temp=0.95){
      const S=App.getState(),md=getData();
      let isClaude=false,url='',key='',model='';
      const usePhone=md.apiSource==='phone'||!(S.storyProviders||[]).some(p=>p.key&&p.key.trim());
      if(usePhone){
        if(!S.api?.key?.trim())throw new Error('请先在【小手机设置】或【后台剧情API】配置 API Key');
        isClaude=S.api.vendor==='claude'||/\/messages\/?$/i.test(S.api.path||'');
        url=C.apiUrl(S.api.base,S.api.path||(isClaude?'/v1/messages':'/v1/chat/completions'));
        key=S.api.key.trim();
        model=md.model||S.api.model||'deepseek-chat';
      }else{
        const curSess=C.getCurSess();
        const prov=(S.storyProviders||[]).find(p=>p.id===md.providerId&&p.key?.trim())
          ||C.getSessStoryProv(curSess)
          ||(S.storyProviders||[]).find(p=>p.key&&p.key.trim());
        if(!prov||!prov.key?.trim())throw new Error('请先在后台配置剧情 API Key');
        isClaude=prov.vendor==='claude'||/\/messages\/?$/i.test(prov.path||'');
        url=C.apiUrl(prov.base,prov.path||(isClaude?'/v1/messages':'/v1/chat/completions'));
        key=prov.key.trim();
        const activeMs=C.getProvActiveModels(prov);
        model=(md.model&&activeMs.includes(md.model))?md.model:(curSess?.storyProviderId===prov.id&&curSess.storyModel?curSess.storyModel:(prov.model||activeMs[0]));
      }
      const headers=isClaude
        ?{'Content-Type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01'}
        :{'Content-Type':'application/json','Authorization':`Bearer ${key}`};

      let bodyObj;
      if(isClaude){
        const sysBlocks=[{type:'text',text:staticSysPrompt,cache_control:{type:'ephemeral'}}];
        const userParts=[];
        if(contextBlock&&contextBlock.trim())userParts.push({type:'text',text:contextBlock,cache_control:{type:'ephemeral'}});
        userParts.push({type:'text',text:userTask});
        bodyObj={model,max_tokens:4096,stream:false,system:sysBlocks,messages:[{role:'user',content:userParts}],temperature:Math.min(1,Math.max(0,temp))};
      }else{
        const fullUser=contextBlock&&contextBlock.trim()?`${contextBlock}\n\n${userTask}`:userTask;
        bodyObj={model,stream:false,messages:[{role:'system',content:staticSysPrompt},{role:'user',content:fullUser}],temperature:temp};
      }
      return {url,headers,bodyObj,isClaude};
    }

    /* === 云端后台任务队列 === */
    const activePollTimers={};
    const inFlightPolls=new Set();

    function hasPendingJob(matchFn){
      return getData().pendingJobs.some(matchFn);
    }

    function applyCompletedJob(job,rawOut){
      const md=getData();
      try{
        if(job.kind==='observe'){
          const box=getCharBox(job.cardId);
          box.observations.push({id:'obs_'+Date.now(),ts:Date.now(),sceneHint:job.sceneHint||'',content:rawOut.trim(),anomalies:[]});
          toast(`次元镜 · ${job.label||'日常'} 已生成`);
        }else if(job.kind==='anomaly'){
          const box=getCharBox(job.cardId);
          const target=box.observations.find(x=>x.id===job.obsId)||box.observations[box.observations.length-1];
          if(target){
            target.anomalies=Array.isArray(target.anomalies)?target.anomalies:[];
            target.anomalies.push({ts:Date.now(),sent:job.sent||'',reaction:rawOut.trim()});
          }
          toast(`次元镜 · ${job.label||'隔屏回应'} 已生成`);
        }else if(job.kind==='phone'){
          const box=getCharBox(job.cardId);
          const parsed=C.extractJson(rawOut);
          box.phoneData={
            updatedAt:Date.now(),
            cardTitle:String(parsed.cardTitle||'关于TA'),
            cardDesc:String(parsed.cardDesc||''),
            cardPrompt:String(parsed.cardPrompt||''),
            rpChats:Array.isArray(parsed.rpChats)?parsed.rpChats:[],
            creations:Array.isArray(parsed.creations)?parsed.creations:[],
            memories:Array.isArray(parsed.memories)?parsed.memories:[],
            searches:Array.isArray(parsed.searches)?parsed.searches:[],
            cart:Array.isArray(parsed.cart)?parsed.cart:[]
          };
          toast(`次元镜 · ${job.label||'手机记录'} 已更新`);
        }else if(job.kind==='forum_new'){
          const parsed=C.extractJson(rawOut);
          const cards=getActiveCards();
          md.forum.unshift({
            id:'mp_'+Date.now(),
            ts:Date.now(),
            authorName:String(parsed.authorName||cards[0]?.name||''),
            alias:String(parsed.alias||'匿名用户'),
            title:String(parsed.title||'无题'),
            content:String(parsed.content||''),
            replies:Array.isArray(parsed.replies)?parsed.replies.map(r=>({
              authorName:String(r.authorName||''),
              alias:String(r.alias||'匿名路人'),
              isUserAnomaly:false,
              text:String(r.text||'')
            })).filter(r=>r.text):[]
          });
          toast('次元镜 · 匿名树洞有新帖');
        }else if(job.kind==='forum_follow'){
          const post=md.forum.find(p=>p.id===job.postId);
          const arr=C.extractJson(rawOut);
          if(post&&Array.isArray(arr)){
            arr.forEach(r=>{
              if(!r||!r.text)return;
              post.replies.push({
                authorName:String(r.authorName||''),
                alias:String(r.alias||'匿名用户'),
                isUserAnomaly:false,
                text:String(r.text)
              });
            });
          }
          toast('次元镜 · 树洞后续评论已刷新');
        }else if(job.kind==='encounter'){
          md.encounters.unshift({
            id:'enc_'+Date.now(),
            ts:Date.now(),
            names:job.names||[],
            sceneHint:job.sceneHint||'',
            content:rawOut.trim()
          });
          toast(`次元镜 · ${job.label||'同担偶遇'} 已生成`);
        }
        App.saveState(true);
      }catch(e){
        alertBox('解析后台结果失败',e.message);
      }
    }

    function removePendingJob(jobId){
      const md=getData();
      md.pendingJobs=md.pendingJobs.filter(j=>j.jobId!==jobId);
      saveLsJobs(md.pendingJobs.filter(j=>!j.local));
      clearTimeout(activePollTimers[jobId]);
      delete activePollTimers[jobId];
      inFlightPolls.delete(jobId);
      App.saveState(true);
      if(document.getElementById('mirrorWin')?.classList.contains('open'))renderAll();
    }

    function pollCloudJob(job,forceNow=false){
      if(!job||!job.jobId||job.local)return;
      if(forceNow&&activePollTimers[job.jobId]){
        clearTimeout(activePollTimers[job.jobId]);
        delete activePollTimers[job.jobId];
      }
      if(activePollTimers[job.jobId]||inFlightPolls.has(job.jobId))return;

      const runCheck=async()=>{
        delete activePollTimers[job.jobId];
        const stillThere=getData().pendingJobs.find(x=>x.jobId===job.jobId);
        if(!stillThere)return;
        inFlightPolls.add(job.jobId);
        try{
          const r=await fetch('/api/push/story_poll',{
            method:'POST',
            headers:{'Content-Type':'application/json'},
            body:JSON.stringify({uid:job.uid,token:job.token,jobId:job.jobId,ack:false})
          });
          const d=await r.json().catch(()=>null);
          inFlightPolls.delete(job.jobId);
          if(!d||d.status==='missing'){
            if(Date.now()-(job.ts||0)>120000)removePendingJob(job.jobId);
            else activePollTimers[job.jobId]=setTimeout(runCheck,3000);
            return;
          }
          if(d.status==='done'){
            fetch('/api/push/story_poll',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({uid:job.uid,token:job.token,jobId:job.jobId,ack:true})}).catch(()=>{});
            removePendingJob(job.jobId);
            applyCompletedJob(job,String(d.text||''));
            if(document.getElementById('mirrorWin')?.classList.contains('open'))renderAll();
            return;
          }
          if(d.status==='error'||d.status==='aborted'){
            fetch('/api/push/story_poll',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({uid:job.uid,token:job.token,jobId:job.jobId,ack:true})}).catch(()=>{});
            removePendingJob(job.jobId);
            if(d.status==='error')alertBox(`次元镜后台报错 (${job.label||''})`,d.error||'生成失败');
            return;
          }
          activePollTimers[job.jobId]=setTimeout(runCheck,2000);
        }catch(_){
          inFlightPolls.delete(job.jobId);
          activePollTimers[job.jobId]=setTimeout(runCheck,3000);
        }
      };
      runCheck();
    }

    function resumeAllPendingJobs(forceNow=false){
      const md=getData();
      const ls=loadLsJobs();
      ls.forEach(j=>{
        if(j&&j.jobId&&!j.local&&!md.pendingJobs.some(x=>x.jobId===j.jobId)){
          md.pendingJobs.push(j);
        }
      });
      (md.pendingJobs||[]).forEach(j=>pollCloudJob(j,forceNow));
    }

    async function submitMirrorJob(jobMeta,staticSys,ctxBlock,userTask,temp=0.95){
      const spec=buildMirrorRequestSpec(staticSys,ctxBlock,userTask,temp);
      const {uid,token}=getCloudCreds();
      const jobId='mr_'+Date.now()+'_'+Math.floor(Math.random()*9999);

      let cloudErr='';
      try{
        const r=await fetch('/api/push/story_run',{
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify({
            uid,token,jobId,
            url:spec.url,
            headers:spec.headers,
            bodyObj:spec.bodyObj,
            isClaude:spec.isClaude,
            sessionTitle:`次元镜 · ${jobMeta.label||'日常'}`
          })
        });
        const d=await r.json().catch(()=>null);
        if(r.ok&&d&&d.ok){
          const job={...jobMeta,jobId,uid,token,ts:Date.now()};
          const md=getData();
          md.pendingJobs.push(job);
          saveLsJobs(md.pendingJobs.filter(j=>!j.local));
          App.saveState(true);
          renderAll();
          toast('已交由阿里云后台生成，可随时切屏/锁屏');
          pollCloudJob(job,true);
          return;
        }
        cloudErr=`HTTP ${r.status} ${d?.error||''}`.trim();
      }catch(e){
        cloudErr=e.message||'网络异常';
      }

      toast(`云端后台未接通(${cloudErr})，改为当前页生成`);
      const fakeJob={...jobMeta,jobId,ts:Date.now(),local:true};
      getData().pendingJobs.push(fakeJob);
      renderAll();
      try{
        const r=await C.smartFetch(spec.url,{method:'POST',headers:spec.headers,body:JSON.stringify(spec.bodyObj)},spec.isClaude);
        const rawTxt=await r.text().catch(()=>'');
        if(!r.ok)throw new Error(`HTTP ${r.status}: ${rawTxt.slice(0,200)}`);
        const d=JSON.parse(rawTxt);
        const out=spec.isClaude?(d?.content?.map(x=>x.text||'').join('')||''):(d?.choices?.[0]?.message?.content||'');
        if(!out.trim())throw new Error('模型返回为空');
        removePendingJob(jobId);
        applyCompletedJob(fakeJob,out);
        if(document.getElementById('mirrorWin')?.classList.contains('open'))renderAll();
      }catch(e){
        removePendingJob(jobId);
        alertBox('生成失败',e.message);
      }
    }

    /* === 状态与界面 === */
    let activeTab='observe';
    let inputMode='observe';

    function syncMirrorLayout(){
      const dev=document.getElementById('device');
      const w=document.getElementById('mirrorWin');
      if(!dev||!w)return;
      const refEl=document.getElementById('win')||dev;
      const bgCol=getComputedStyle(refEl).backgroundColor;
      if(bgCol&&bgCol!=='rgba(0, 0, 0, 0)'&&bgCol!=='transparent')w.style.backgroundColor=bgCol;
      let topOffset=54;
      const devRect=dev.getBoundingClientRect();
      const sbar=dev.querySelector('.sbar');
      if(sbar&&sbar.offsetHeight>0){
        const r=sbar.getBoundingClientRect();
        topOffset=Math.max(44,Math.ceil(r.bottom-devRect.top));
      }
      w.style.paddingTop=topOffset+'px';
      const setLayer=w.querySelector('#mrSetLayer');
      if(setLayer)setLayer.style.paddingTop=topOffset+'px';
    }

    function ensureMirrorWin(){
      const dev=document.getElementById('device');
      if(!dev)return null;
      let w=document.getElementById('mirrorWin');
      if(w)return w;
      w=document.createElement('div');
      w.id='mirrorWin';
      w.innerHTML=`
        <div class="mr-head">
          <div class="wback" id="mrClose">‹ 返回</div>
          <div class="mr-title">次元镜</div>
          <button class="bmini" id="mrSetBtn" style="padding:4px 8px;">${ic('settings',14)}</button>
        </div>
        <div class="mr-charbar" id="mrCharBar"></div>
        <div class="mr-body" id="mrBody"></div>
        <div class="mr-bar" id="mrBar" style="display:none;"></div>
        <div class="mr-tabs">
          <div class="mr-tab active" data-t="observe">${ic('eye',16)}<span>日常偷看</span></div>
          <div class="mr-tab" data-t="phone">${ic('phone',16)}<span>他的手机</span></div>
          <div class="mr-tab" data-t="forum">${ic('forum',16)}<span>匿名树洞</span></div>
          <div class="mr-tab" data-t="encounter">${ic('users',16)||ic('heart',16)||'✦'}<span>同担偶遇</span></div>
        </div>
        <div class="mr-layer" id="mrSetLayer">
          <div class="mr-head">
            <div class="wback" id="mrSetBack">‹ 返回</div>
            <div class="mr-title">次元镜设置</div>
            <div style="width:42px;"></div>
          </div>
          <div class="mr-body" id="mrSetBody"></div>
        </div>`;
      dev.appendChild(w);
      w.querySelector('#mrClose').onclick=closeMirrorApp;
      w.querySelector('#mrSetBtn').onclick=openMirrorSettings;
      w.querySelector('#mrSetBack').onclick=()=>w.querySelector('#mrSetLayer').classList.remove('open');
      w.querySelectorAll('.mr-tab').forEach(tb=>tb.onclick=()=>{
        activeTab=tb.dataset.t;
        w.querySelectorAll('.mr-tab').forEach(x=>x.classList.toggle('active',x.dataset.t===activeTab));
        renderAll();
      });

      const backStoryBtn=document.getElementById('btnBackStory');
      if(backStoryBtn&&!backStoryBtn.dataset.mrHooked){
        backStoryBtn.dataset.mrHooked='1';
        backStoryBtn.addEventListener('click',()=>closeMirrorApp(),true);
      }

      new MutationObserver(()=>{
        if(!dev.classList.contains('app-open')&&w.classList.contains('open')){
          w.querySelector('#mrSetLayer')?.classList.remove('open');
          w.classList.remove('open');
        }
      }).observe(dev,{attributes:true,attributeFilter:['class']});

      return w;
    }

    function getSelectedCard(){
      const md=getData(),cards=getActiveCards();
      if(!cards.length)return null;
      let k=cards.find(x=>x.id===md.selectedCardId);
      if(!k){k=cards[0];md.selectedCardId=k.id;}
      return k;
    }

    function openMirrorApp(){
      const w=ensureMirrorWin();if(!w)return;
      window.StoryWechat?.cleanup?.();
      document.getElementById('device')?.classList.add('app-open');
      w.classList.add('open');
      syncMirrorLayout();
      resumeAllPendingJobs(true);
      renderAll();
    }

    function closeMirrorApp(){
      const w=document.getElementById('mirrorWin');
      if(w){
        w.querySelector('#mrSetLayer')?.classList.remove('open');
        w.classList.remove('open');
      }
      if(!document.getElementById('win')?.classList.contains('open')){
        document.getElementById('device')?.classList.remove('app-open');
      }
    }

    function renderCharBar(){
      const w=document.getElementById('mirrorWin');if(!w)return;
      const bar=w.querySelector('#mrCharBar');
      if(activeTab==='forum'||activeTab==='encounter'){bar.style.display='none';return;}
      bar.style.display='flex';
      const cards=getActiveCards(),cur=getSelectedCard();
      if(!cards.length){
        bar.innerHTML='<span style="font-size:12px;color:var(--sub);">暂无可用角色，请点击右上角设置勾选角色卡</span>';
        return;
      }
      const randHtml=activeTab==='observe'?`<div class="mr-chip rand-btn" id="mrRandSnap" title="随机盲抽一位角色偷看日常">🎲 随机抓拍</div>`:'';
      bar.innerHTML=randHtml+cards.map(k=>{
        const running=hasPendingJob(j=>j.cardId===k.id);
        return `<div class="mr-chip ${cur&&cur.id===k.id?'active':''}" data-kid="${k.id}">
          <div class="mr-chip-av" style="${C.avStyle(k.avImg)}">${k.avImg?'':escHtml(k.name.slice(0,1))}</div>
          <span class="mr-chip-nm">${escHtml(k.name)}</span>
          ${running?'<span class="mr-dot" title="后台生成中"></span>':''}
        </div>`;
      }).join('');
      const randBtn=bar.querySelector('#mrRandSnap');
      if(randBtn){
        randBtn.onclick=()=>{
          const pick=cards[Math.floor(Math.random()*cards.length)];
          if(!pick)return;
          const md=getData();
          md.selectedCardId=pick.id;
          inputMode='observe';
          App.saveState();
          renderAll();
          runObservation(pick,'随机抓拍此刻的私下日常');
        };
      }
      bar.querySelectorAll('.mr-chip[data-kid]').forEach(el=>el.onclick=()=>{
        const md=getData();
        md.selectedCardId=el.dataset.kid;
        inputMode='observe';
        App.saveState();
        renderAll();
      });
    }

    function renderAll(){
      renderCharBar();
      if(activeTab==='observe')renderObserveTab();
      else if(activeTab==='phone')renderPhoneTab();
      else if(activeTab==='forum')renderForumTab();
      else renderEncounterTab();
    }

    /* === 模块 1：日常偷看 + 隔屏回应 === */
    function renderObserveTab(){
      const w=document.getElementById('mirrorWin');if(!w)return;
      const body=w.querySelector('#mrBody'),bar=w.querySelector('#mrBar');
      const card=getSelectedCard(),md=getData();
      if(!card){
        bar.style.display='none';
        body.innerHTML='<div class="mr-empty">还没有启用的角色卡。<br>请点击右上角「设置」勾选想参与的角色卡，或到主界面后台添加角色。</div>';
        return;
      }
      const box=getCharBox(card.id),list=box.observations;
      const charBusy=hasPendingJob(j=>j.cardId===card.id&&(j.kind==='observe'||j.kind==='anomaly'));
      if(!list.length)inputMode='observe';

      const runBanner=charBusy?`<div class="mr-run-banner"><span class="mr-dot"></span><span>${escHtml(card.name)} 正在阿里云后台生成中，可随时切去别的角色或锁屏...</span></div>`:'';
      body.innerHTML=runBanner+(list.length?list.map((ob,idx)=>`
        <div class="mr-card ${idx===list.length-1?'gold':''}">
          <div class="mr-obs-meta">
            <span>日常片段 #${idx+1}${ob.sceneHint?` · ${escHtml(ob.sceneHint)}`:''} · ${C.fmtMsgTime(ob.ts)}</span>
            <div style="display:flex;gap:5px;">
              <button class="bmini mr-cp-obs" data-i="${idx}" style="padding:2px 6px;font-size:10px;">复制</button>
              <button class="bmini danger mr-dl-obs" data-i="${idx}" style="padding:2px 6px;font-size:10px;">删</button>
            </div>
          </div>
          <div class="mr-obs-txt">${escHtml(ob.content)}</div>
          ${(ob.anomalies||[]).map(an=>`
            <div class="mr-anom-box">
              <div class="mr-anom-tag"><span>隔屏回应 · 屏幕里突然发出了消息</span><span>${C.fmtMsgTime(an.ts)}</span></div>
              <div class="mr-anom-sent">${escHtml(an.sent)}</div>
              <div class="mr-obs-txt">${escHtml(an.reaction)}</div>
            </div>`).join('')}
        </div>`).join('')
        :`<div class="mr-empty">在 <b style="color:var(--gold);">${escHtml(card.name)}</b> 生活的现实世界里，他私下喜欢着一个触摸不到的虚拟角色。<br><br>点下方「看看ta」或左上角「🎲 随机抓拍」，以上帝视角看看他此刻正在做什么。</div>`);

      body.querySelectorAll('.mr-cp-obs').forEach(b=>b.onclick=()=>{
        const ob=list[Number(b.dataset.i)];if(!ob)return;
        const full=[ob.content,...(ob.anomalies||[]).map(a=>`\n[隔屏回应：${a.sent}]\n${a.reaction}`)].join('\n');
        C.copyText(full);
      });
      body.querySelectorAll('.mr-dl-obs').forEach(b=>b.onclick=()=>{
        list.splice(Number(b.dataset.i),1);
        App.saveState(true);renderObserveTab();
      });
      body.scrollTop=body.scrollHeight;

      bar.style.display='flex';
      bar.innerHTML=`
        <div class="mr-mode-row">
          <button class="mr-mode-pill ${inputMode==='observe'?'active':''}" id="mrModeObs">安静偷看</button>
          <button class="mr-mode-pill ${inputMode==='anomaly'?'active':''}" id="mrModeAnom" ${list.length?'':'disabled style="opacity:.4;"'}>隔屏回应他</button>
          ${inputMode==='observe'?`
            <select class="mr-mood-sel" id="mrMoodSel">
              ${MOOD_LIST.map(m=>`<option value="${m.id}" ${md.moodStage===m.id?'selected':''}>${m.label}</option>`).join('')}
            </select>`:`<span style="margin-left:auto;font-size:10.5px;color:var(--sub);">屏幕里突然弹出一条消息</span>`}
        </div>
        <div class="mr-inp-row">
          <input class="inp" id="mrObsInp" placeholder="${inputMode==='observe'?'可留空直接看，或填时间/场景（如：凌晨两点、刚下班）...':'输入屏幕里突然弹出的那句话...'}" style="padding:8px 10px;font-size:12.5px;">
          <button class="btn" id="mrObsGo" style="width:78px;padding:8px 0;font-size:12.5px;flex-shrink:0;" ${charBusy?'disabled':''}>${charBusy?'后台中':(inputMode==='observe'?'看看ta':'发送')}</button>
        </div>`;

      bar.querySelector('#mrModeObs').onclick=()=>{inputMode='observe';renderObserveTab();};
      bar.querySelector('#mrModeAnom').onclick=()=>{if(!list.length)return;inputMode='anomaly';renderObserveTab();};
      const moodSel=bar.querySelector('#mrMoodSel');
      if(moodSel){moodSel.onchange=e=>{md.moodStage=e.target.value;App.saveState();};}
      const goFn=()=>inputMode==='observe'?runObservation(card,bar.querySelector('#mrObsInp').value.trim()):runAnomaly(card,bar.querySelector('#mrObsInp').value.trim());
      bar.querySelector('#mrObsGo').onclick=goFn;
      bar.querySelector('#mrObsInp').onkeydown=e=>{if(e.key==='Enter')goFn();};
    }

    async function runObservation(card,hint){
      if(hasPendingJob(j=>j.cardId===card.id&&(j.kind==='observe'||j.kind==='anomaly')))return;
      const md=getData();
      const {name:tName,brief:tBrief}=getTargetInfo();
      const wbText=formatWorldbooksText();
      const obsHist=formatFullCharObservations(card.id);
      const phoneMem=formatCharPhoneMemory(card.id);
      const forumMem=formatCharForumMemory(card.name);
      const moodObj=MOOD_LIST.find(m=>m.id===md.moodStage)||MOOD_LIST[0];

      const staticSys=`请以完全沉浸的第三人称上帝视角，描写「${card.name}」在现实生活中的一段私下日常。
【故事背景】：
在「${card.name}」生活的正常现实世界里，他私下深深喜欢着一个触摸不到的人物——「${tName}」（一个虚拟角色 / 纸片人 / AI伴侣 / 遥不可及的对象，就像现实生活中普通人追星、厨二次元角色、或者自己用AI软件创造虚拟伴侣来聊天一样）。
「${card.name}」清楚地知道「${tName}」是触摸不到的，却依然把一份真挚、隐秘的爱意投射在「${tName}」身上。

${getBehaviorPool(tName)}

【写作要求】：
1. 全程使用自然、细腻、有画面感与生活气息的第三人称上帝视角，绝不出现第二人称“你”或打破第四面墙的旁白。
2. 必须深度贴合「${card.name}」的性格、身份、经济能力与日常习惯来决定他会做什么。
3. 严格承接下方【此前已发生的日常时间线】：他之前做过的事、手机里的记录、树洞里发过的话，他都清清楚楚地记得，并在此基础上顺着时间线自然往下演。
4. 直接输出故事正文，不要任何标题、分析或多余说明。

${wbText?wbText+'\n\n':''}【主角档案】：
${formatCardPurePersona(card)}

【他喜欢的触摸不到的对象】：
${tBrief}`;

      const ctxParts=[];
      if(obsHist)ctxParts.push(`【此前已发生的全部日常时间线（请牢记并自然承接）】：\n${obsHist}`);
      if(phoneMem)ctxParts.push(`【他手机/私下已存在的关于「${tName}」的记录】：\n${phoneMem}`);
      if(forumMem)ctxParts.push(`【他曾在匿名树洞里发过/回过的内容】：\n${forumMem}`);
      const userTask=`${hint?`【本次片段的时间/场景线索】：${hint}\n`:''}${moodObj.hint?`【本次片段的心境基调】：${moodObj.hint}\n`:''}请写出此刻「${card.name}」在现实生活里，私下正做着什么。`;

      try{
        await submitMirrorJob({kind:'observe',cardId:card.id,sceneHint:hint||(moodObj.id!=='auto'?moodObj.label.replace('心境：',''):''),label:`${card.name}日常`},staticSys,ctxParts.join('\n\n====================\n\n'),userTask,0.95);
      }catch(e){alertBox('提交失败',e.message);}
    }

    async function runAnomaly(card,sentText){
      if(hasPendingJob(j=>j.cardId===card.id&&(j.kind==='observe'||j.kind==='anomaly')))return;
      const txt=String(sentText||'').trim();
      if(!txt){toast('请先输入屏幕里弹出的话');return;}
      const box=getCharBox(card.id);
      const lastObs=box.observations[box.observations.length-1];
      if(!lastObs){toast('请先看一个日常片段');return;}

      const {name:tName,brief:tBrief}=getTargetInfo();
      const wbText=formatWorldbooksText();
      const obsHist=formatFullCharObservations(card.id);
      const phoneMem=formatCharPhoneMemory(card.id);

      const staticSys=`请以第三人称上帝视角，紧接着刚才的场景无缝续写。
【当前状况】：
在「${card.name}」的认知里，「${tName}」只是个存在于屏幕里的虚拟角色/AI伴侣，绝不可能真的知道他在现实里正做什么。
但就在此刻，他手机/电脑屏幕里的「${tName}」突然弹出了一句仿佛真的在看着他本人、懂他此刻心情的话。

【写作要求】：
1. 全程使用第三人称上帝视角，真实细腻地刻画「${card.name}」看到这句话时的第一反应：怔住、怀疑是不是巧合或软件Bug、心跳漏拍、试探着打字回复等。
2. 牢记此前所有时间线（若之前已经发生过类似的事，他的心境应自然递进）。
3. 保持写实的情感冲击，完全按「${card.name}」的性格自由发挥，直接输出续写正文，不要任何元解释。

${wbText?wbText+'\n\n':''}【主角档案】：
${formatCardPurePersona(card)}

【屏幕里的虚拟对象】：
${tBrief}`;

      const ctxParts=[];
      if(obsHist)ctxParts.push(`【截至目前的全部日常时间线与刚刚正在发生的场景】：\n${obsHist}`);
      if(phoneMem)ctxParts.push(`【他手机里已有的关于「${tName}」的记录】：\n${phoneMem}`);
      const userTask=`【此刻，屏幕里的「${tName}」突然向「${card.name}」弹出了这句话】：\n${txt}\n\n请紧接此处，写出「${card.name}」的实时反应。`;

      try{
        await submitMirrorJob({kind:'anomaly',cardId:card.id,obsId:lastObs.id,sent:txt,label:`${card.name}隔屏回应`},staticSys,ctxParts.join('\n\n====================\n\n'),userTask,0.95);
      }catch(e){alertBox('提交失败',e.message);}
    }

    /* === 模块 2：他的手机 === */
    function renderPhoneTab(){
      const w=document.getElementById('mirrorWin');if(!w)return;
      const body=w.querySelector('#mrBody'),bar=w.querySelector('#mrBar');
      bar.style.display='none';
      const card=getSelectedCard();
      if(!card){
        body.innerHTML='<div class="mr-empty">还没有启用的角色卡。</div>';
        return;
      }
      const box=getCharBox(card.id),pd=box.phoneData;
      const phoneBusy=hasPendingJob(j=>j.cardId===card.id&&j.kind==='phone');
      const runBanner=phoneBusy?`<div class="mr-run-banner"><span class="mr-dot"></span><span>正在阿里云后台同步 ${escHtml(card.name)} 的手机记录，可切屏或锁屏...</span></div>`:'';

      if(!pd){
        body.innerHTML=runBanner+`
          <div class="mr-empty">
            还没有翻看过 <b style="color:var(--gold);">${escHtml(card.name)}</b> 的手机。<br>
            看看他私下是怎么写设定、怎么玩RP聊天、偷偷搜索了什么、又花过什么心思。<br><br>
            <button class="btn" id="mrPeekGo" style="width:auto;padding:10px 22px;" ${phoneBusy?'disabled':''}>${phoneBusy?'后台读取中...':'偷看他的手机记录'}</button>
          </div>`;
        body.querySelector('#mrPeekGo').onclick=()=>runPeekPhone(card);
        return;
      }
      body.innerHTML=runBanner+`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;padding:0 2px;">
          <span style="font-size:11.5px;color:var(--sub);">上次同步：${C.fmtMsgTime(pd.updatedAt)}</span>
          <button class="bmini" id="mrPeekRef" ${phoneBusy?'disabled':''}>${phoneBusy?'后台同步中...':'同步最新记录'}</button>
        </div>

        <div class="mr-card gold">
          <div class="mr-sec-hd"><span>他写下的专属档案 / 世界书设定</span></div>
          <div class="mr-kv"><b style="color:var(--gold);">${escHtml(pd.cardTitle||'专属档案')}</b></div>
          ${pd.cardDesc?`<div class="mr-kv"><div style="font-size:11px;color:var(--sub);margin-bottom:3px;">在他眼里的印象</div><div style="white-space:pre-wrap;">${escHtml(pd.cardDesc)}</div></div>`:''}
          ${pd.cardPrompt?`<div class="mr-kv"><div style="font-size:11px;color:var(--sub);margin-bottom:3px;">他私下写下的备注 / 偏心设定</div><div style="white-space:pre-wrap;">${escHtml(pd.cardPrompt)}</div></div>`:''}
        </div>

        ${(pd.rpChats||[]).length?`
        <div class="mr-card">
          <div class="mr-sec-hd"><span>他与 AI 伴侣的 RP 聊天片段</span></div>
          ${pd.rpChats.map(r=>`
            <div class="mr-rp-box">
              <div style="font-size:11.5px;font-weight:700;color:var(--gold);margin-bottom:4px;">${escHtml(r.title||'聊天片段')}</div>
              <div style="white-space:pre-wrap;">${escHtml(r.snippet||'')}</div>
              ${r.thought?`<div style="font-size:11.5px;color:var(--sub);margin-top:5px;border-top:1px dashed rgba(128,128,128,.2);padding-top:4px;">↳ 他的心声：${escHtml(r.thought)}</div>`:''}
            </div>`).join('')}
        </div>`:''}

        ${(pd.creations||[]).length?`
        <div class="mr-card">
          <div class="mr-sec-hd"><span>私密备忘 / 开发日志 / 同人或占卜记录</span></div>
          ${pd.creations.map(c=>`
            <div class="mr-kv">
              <span class="mr-real-tag" style="margin-left:0;margin-right:6px;">${escHtml(c.type||'记录')}</span>
              <span style="white-space:pre-wrap;">${escHtml(c.content||'')}</span>
            </div>`).join('')}
        </div>`:''}

        <div class="mr-card">
          <div class="mr-sec-hd"><span>他珍藏的记忆片段 (${(pd.memories||[]).length})</span></div>
          ${(pd.memories||[]).length?(pd.memories||[]).map((m,i)=>`
            <div class="mr-kv">
              <div><b style="color:var(--gold);">#${i+1}</b> ${escHtml(m.text||'')}</div>
              ${m.note?`<div style="font-size:11.5px;color:var(--sub);margin-top:3px;">↳ ${escHtml(m.note)}</div>`:''}
            </div>`).join(''):'<div style="font-size:12px;color:var(--sub);">暂无记录</div>'}
        </div>

        <div class="mr-card">
          <div class="mr-sec-hd"><span>他的搜索记录</span></div>
          ${(pd.searches||[]).length?(pd.searches||[]).map(s=>`
            <div class="mr-search-item">
              <span style="flex:1;word-break:break-word;">${ic('search',12)} ${escHtml(s.query||'')}</span>
              <span style="font-size:10.5px;color:var(--sub);flex-shrink:0;">${escHtml(s.time||'')}</span>
            </div>`).join(''):'<div style="font-size:12px;color:var(--sub);">暂无搜索记录</div>'}
        </div>

        <div class="mr-card">
          <div class="mr-sec-hd"><span>购物车 / 账单与私藏清单</span></div>
          ${(pd.cart||[]).length?(pd.cart||[]).map(it=>`
            <div class="mr-cart-item">
              <div style="display:flex;justify-content:space-between;gap:8px;"><b>${escHtml(it.item||'')}</b><span style="color:var(--gold);flex-shrink:0;">${escHtml(it.price||'')}</span></div>
              ${it.note?`<div style="font-size:11.5px;color:var(--sub);margin-top:3px;">${escHtml(it.note)}</div>`:''}
            </div>`).join(''):'<div style="font-size:12px;color:var(--sub);">暂无清单</div>'}
        </div>`;
      body.querySelector('#mrPeekRef').onclick=()=>runPeekPhone(card);
    }

    async function runPeekPhone(card){
      if(hasPendingJob(j=>j.cardId===card.id&&j.kind==='phone'))return;
      const {name:tName,brief:tBrief}=getTargetInfo();
      const wbText=formatWorldbooksText();
      const obsHist=formatFullCharObservations(card.id);
      const prevPhone=formatCharPhoneMemory(card.id);
      const forumMem=formatCharForumMemory(card.name);

      const staticSys=`你是一个写实角色手机私密记录生成器。
【背景】：
在「${card.name}」的现实生活中，他私下深深喜欢着一个触摸不到的对象——「${tName}」（虚拟角色 / 纸片人 / AI伴侣 / 遥不可及的人）。
现在请生成「${card.name}」自己手机里关于「${tName}」的私密记录。

${getBehaviorPool(tName)}

【生成要求】：
1. 所有条目内容必须极其生活化、真实，完全贴合「${card.name}」的性格、身份、财力与背景设定。
2. 若下方存在【上一次读取到的记录】或【日常时间线】，必须在保留原有核心记录的基础上自然更新与追加，绝不失忆。

【严格只输出合法 JSON，不要其他解释】：
{
  "cardTitle": "他给这份关于「${tName}」的档案/备忘录/AI角色卡起的标题",
  "cardDesc": "在他眼里，「${tName}」是什么样的（结合他的语气，若无固定设定可由他自由脑补设定）",
  "cardPrompt": "他私下写下的备注、愿望、或给AI伴侣写的偏心设定",
  "rpChats": [
    {"title": "对话场景/标题", "snippet": "他和AI版「${tName}」的简短RP聊天片段", "thought": "他当时的心声，比如觉得OOC点了重roll、或者被某句话戳中"}
  ],
  "creations": [
    {"type": "如：开发日志 / 同人草稿 / 占卜记录 / 深夜备忘", "content": "具体内容"}
  ],
  "memories": [{"text": "他郑重存下来的关于「${tName}」的某件事或某句话", "note": "他私下附的一句心声"}],
  "searches": [{"query": "他私下在手机里搜索过的关键词（如教程、周边、占卜、「${tName}」的名字等）", "time": "时间点"}],
  "cart": [{"item": "物品或花费项目（如API充值、周边、同款、转运物等）", "price": "价格", "note": "备注或心理活动"}]
}

${wbText?wbText+'\n\n':''}【主角档案】：
${formatCardPurePersona(card)}

【他喜欢的触摸不到的对象】：
${tBrief}`;

      const ctxParts=[];
      if(obsHist)ctxParts.push(`【此前已发生的全部日常记录】：\n${obsHist}`);
      if(prevPhone)ctxParts.push(`【上一次读取到的手机记录（请在此基础上保留并自然更新）】：\n${prevPhone}`);
      if(forumMem)ctxParts.push(`【他在匿名树洞里说过的话】：\n${forumMem}`);
      const userTask=prevPhone
        ?`请结合最新日常进展，同步更新「${card.name}」手机里的最新记录 JSON。`
        :`请生成「${card.name}」手机里关于「${tName}」的私密记录 JSON（rpChats 1~2条，creations 2条，memories、searches、cart 各 3~4 条）。`;

      try{
        await submitMirrorJob({kind:'phone',cardId:card.id,label:`${card.name}的手机`},staticSys,ctxParts.join('\n\n====================\n\n'),userTask,0.95);
      }catch(e){alertBox('提交失败',e.message);}
    }

    /* === 模块 3：匿名树洞 === */
    function renderForumTab(){
      const w=document.getElementById('mirrorWin');if(!w)return;
      const body=w.querySelector('#mrBody'),bar=w.querySelector('#mrBar');
      bar.style.display='none';
      const md=getData(),cards=getActiveCards(),posts=md.forum;
      if(!cards.length){
        body.innerHTML='<div class="mr-empty">请先在右上角「设置」勾选角色卡，树洞里才会出现他们的匿名帖子。</div>';
        return;
      }
      const forumBusy=hasPendingJob(j=>j.kind==='forum_new'||j.kind==='forum_follow');
      const runBanner=forumBusy?`<div class="mr-run-banner"><span class="mr-dot"></span><span>匿名树洞正在阿里云后台刷新中，可随时切屏或锁屏...</span></div>`:'';

      body.innerHTML=runBanner+`
        <div class="mr-card gold" style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;">
          <label style="display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;">
            <input type="checkbox" id="mrRevealChk" ${md.revealRealNames?'checked':''} style="accent-color:var(--gold);width:16px;height:16px;">
            <span>透视真名</span>
          </label>
          <button class="btn" id="mrNewPost" style="width:auto;padding:7px 14px;font-size:12px;" ${forumBusy?'disabled':''}>${forumBusy?'后台中...':'刷新一条匿名帖'}</button>
        </div>
        ${posts.length?posts.map((p,pi)=>`
          <div class="mr-post">
            <div class="mr-post-ttl">${escHtml(p.title)}</div>
            <div class="mr-post-meta">
              <span><b>${escHtml(p.alias)}</b>${md.revealRealNames&&p.authorName?`<span class="mr-real-tag">${escHtml(p.authorName)}</span>`:''} · ${C.fmtMsgTime(p.ts)}</span>
              <div style="display:flex;gap:5px;">
                <button class="bmini mr-f-more" data-i="${pi}" ${forumBusy?'disabled':''} style="padding:2px 7px;font-size:10.5px;">蹲后续</button>
                <button class="bmini danger mr-f-del" data-i="${pi}" style="padding:2px 6px;font-size:10.5px;">删</button>
              </div>
            </div>
            <div class="mr-obs-txt" style="font-size:13px;">${escHtml(p.content)}</div>
            ${(p.replies||[]).length?`
              <div class="mr-rep-box">
                ${p.replies.map(rp=>`
                  <div class="mr-rep-it ${rp.isUserAnomaly?'anom':''}">
                    <div style="font-size:11px;color:${rp.isUserAnomaly?'var(--gold)':'var(--sub)'};margin-bottom:2px;">
                      <b>${escHtml(rp.alias)}</b>${!rp.isUserAnomaly&&md.revealRealNames&&rp.authorName?`<span class="mr-real-tag">${escHtml(rp.authorName)}</span>`:''}
                    </div>
                    <div style="white-space:pre-wrap;word-break:break-word;">${escHtml(rp.text)}</div>
                  </div>`).join('')}
              </div>`:''}
            <div style="display:flex;gap:6px;margin-top:9px;">
              <input class="inp mr-f-inp" data-i="${pi}" placeholder="以「神秘ID」下场回复..." style="padding:7px 9px;font-size:12px;">
              <button class="bmini mr-f-send" data-i="${pi}" ${forumBusy?'disabled':''} style="flex-shrink:0;padding:6px 10px;">发送</button>
            </div>
          </div>`).join('')
          :'<div class="mr-empty">他们彼此都不知道对方的真实身份，却都在匿名树洞里聊起同一个触摸不到的人。<br><br>点右上角「刷新一条匿名帖」看看谁先忍不住发了帖。</div>'}`;

      body.querySelector('#mrRevealChk').onchange=e=>{md.revealRealNames=e.target.checked;App.saveState();renderForumTab();};
      body.querySelector('#mrNewPost').onclick=runNewForumPost;
      body.querySelectorAll('.mr-f-del').forEach(b=>b.onclick=()=>{posts.splice(Number(b.dataset.i),1);App.saveState(true);renderForumTab();});
      body.querySelectorAll('.mr-f-more').forEach(b=>b.onclick=()=>runForumFollowup(Number(b.dataset.i),''));
      body.querySelectorAll('.mr-f-send').forEach(b=>b.onclick=()=>{
        const i=Number(b.dataset.i),ip=body.querySelector(`.mr-f-inp[data-i="${i}"]`);
        const tx=(ip?.value||'').trim();if(!tx)return;
        ip.value='';
        runForumFollowup(i,tx);
      });
    }

    function buildForumRosterAndMirrorCtx(mustIncludeNames=[]){
      const active=getActiveCards();
      const mustSet=new Set(mustIncludeNames.filter(Boolean));
      const mustCards=active.filter(c=>mustSet.has(c.name));
      const others=active.filter(c=>!mustSet.has(c.name)).sort(()=>Math.random()-0.5);
      const picked=[...mustCards,...others].slice(0,Math.max(8,mustCards.length));

      const roster=picked.map(k=>{
        const pure=formatCardPurePersona(k);
        const box=getCharBox(k.id);
        const obsNote=box.observations.length
          ?`\n[该角色私下近期发生过的事]：\n${box.observations.slice(-3).map((o,i)=>`${i+1}. ${o.content.slice(0,220)}`).join('\n')}`
          :'';
        return `【角色：${k.name}】\n${pure}${obsNote}`;
      }).join('\n\n---\n\n');

      const posts=(getData().forum||[]).slice(0,8);
      const oldPosts=posts.length
        ?`【树洞里近期发过的帖子（请记住大家用过的匿名马甲与聊过的事）】：\n`+
          posts.map((p,idx)=>`${idx+1}. 楼主 ${p.alias}(${p.authorName})：《${p.title}》 - ${p.content.slice(0,140)}`).join('\n')
        :'';
      return {roster,oldPosts};
    }

    async function runNewForumPost(){
      if(hasPendingJob(j=>j.kind==='forum_new'||j.kind==='forum_follow'))return;
      if(!getActiveCards().length)return;
      const {name:tName,brief:tBrief}=getTargetInfo();
      const wbText=formatWorldbooksText();
      const {roster,oldPosts}=buildForumRosterAndMirrorCtx();

      const staticSys=`你是一个匿名树洞论坛生成引擎。
【背景】：
以下角色都生活在同一个现实世界里，他们彼此不知道对方在网上的匿名马甲，却都不约而同地喜欢上了同一个触摸不到的对象——「${tName}」。
请挑选 1 位角色匿名发帖（比如吐槽写代码报错、晒周边、问占卜准不准、吐槽AI失忆、或深夜发疯倾诉），并让其他 1~4 位角色（或楼主本人）在评论区以匿名马甲互动。

【要求】：
1. 发帖动机、内容和楼内互动完全按各自性格与日常经历自由发挥，贴近真实论坛/贴吧/小红书树洞的口语感。
2. 每个角色使用符合风格的匿名网名（不写真名），在 JSON 的 authorName 字段填角色原名。

【严格只输出合法 JSON】：
{
  "authorName": "楼主的角色原名",
  "alias": "楼主的匿名网名",
  "title": "帖子标题",
  "content": "帖子正文",
  "replies": [
    {"authorName": "回复者的角色原名", "alias": "回复者匿名网名", "text": "评论内容"}
  ]
}

${wbText?wbText+'\n\n':''}【本次参与角色档案与近期经历】：
${roster}

【他们共同喜欢的触摸不到的对象】：
${tBrief}`;

      try{
        await submitMirrorJob({kind:'forum_new',label:'匿名树洞新帖'},staticSys,oldPosts,'生成一条全新的匿名树洞帖子及初始评论区互动。',0.95);
      }catch(e){alertBox('提交失败',e.message);}
    }

    async function runForumFollowup(postIdx,userAnomalyText){
      if(hasPendingJob(j=>j.kind==='forum_new'||j.kind==='forum_follow'))return;
      const md=getData(),post=md.forum[postIdx];
      if(!post)return;
      if(userAnomalyText){
        post.replies.push({authorName:'',alias:'[神秘ID]',isUserAnomaly:true,text:userAnomalyText});
        App.saveState(true);
      }
      const {brief:tBrief}=getTargetInfo();
      const wbText=formatWorldbooksText();
      const involved=[post.authorName,...(post.replies||[]).map(r=>r.authorName)].filter(Boolean);
      const {roster}=buildForumRosterAndMirrorCtx(involved);
      const histText=`【标题】：${post.title}\n【楼主 ${post.alias}(真名:${post.authorName})】：${post.content}\n【完整楼内评论】：\n`+
        (post.replies||[]).map(r=>`- ${r.alias}${r.authorName?`(真名:${r.authorName})`:''}: ${r.text}`).join('\n');

      const staticSys=`你是匿名树洞论坛的评论区续写引擎。
根据本帖与已有评论，让名单中的 2~3 位角色继续用各自的匿名马甲回复（之前出现过的角色沿用原马甲）。
${userAnomalyText?'【说明】：楼里刚出现了一条来自「[神秘ID]」的新回复。请各位角色像正常逛论坛一样，把对方当成普通网友或同好，根据各自性格自然地针对这条回复的内容和楼内话题继续讨论、吐槽或接话（切勿强行联想或尬演）。':'请自然推进楼里的交流、共鸣或暗自较劲，完全按角色性格自由发挥。'}

【严格只输出合法 JSON 数组】：
[{"authorName":"角色原名","alias":"匿名网名","text":"回复内容"}]

${wbText?wbText+'\n\n':''}【参与角色档案与近期经历】：
${roster}

【他们共同喜欢的触摸不到的对象】：
${tBrief}`;

      try{
        await submitMirrorJob({kind:'forum_follow',postId:post.id,label:'树洞后续'},staticSys,histText,'请生成后续评论 JSON 数组。',0.95);
      }catch(e){alertBox('提交失败',e.message);}
    }

    /* === 模块 4：同担偶遇（现实掉马修罗场） === */
    function renderEncounterTab(){
      const w=document.getElementById('mirrorWin');if(!w)return;
      const body=w.querySelector('#mrBody'),bar=w.querySelector('#mrBar');
      bar.style.display='none';
      const md=getData(),cards=getActiveCards(),list=md.encounters||[];
      if(cards.length<2){
        body.innerHTML='<div class="mr-empty">「同担偶遇」需要至少启用 2 位角色卡。<br>请点击右上角「设置」勾选更多角色卡。</div>';
        return;
      }
      const encBusy=hasPendingJob(j=>j.kind==='encounter');
      const runBanner=encBusy?`<div class="mr-run-banner"><span class="mr-dot"></span><span>正在阿里云后台生成同担偶遇剧情，可切屏或锁屏...</span></div>`:'';

      body.innerHTML=runBanner+`
        <div class="mr-card gold">
          <div class="mr-sec-hd"><span>现实掉马 · 撞见对方也喜欢着同一个人</span></div>
          <div style="display:flex;gap:6px;margin-bottom:8px;">
            <select class="sel" id="mrEncA" style="flex:1;font-size:12px;">
              ${cards.map((c,i)=>`<option value="${c.id}" ${i===0?'selected':''}>${escHtml(c.name)}</option>`).join('')}
            </select>
            <span style="align-self:center;font-size:12px;color:var(--gold);font-weight:700;">×</span>
            <select class="sel" id="mrEncB" style="flex:1;font-size:12px;">
              ${cards.map((c,i)=>`<option value="${c.id}" ${i===1?'selected':''}>${escHtml(c.name)}</option>`).join('')}
            </select>
          </div>
          <input class="inp" id="mrEncHint" placeholder="选填掉马契机（如：瞥见手机壁纸、包上同款挂件、同时去占卜店）..." style="padding:7px 9px;font-size:12px;margin-bottom:8px;">
          <div style="display:flex;gap:7px;">
            <button class="bmini" id="mrEncRand" style="flex:1;padding:8px 0;font-size:12px;" ${encBusy?'disabled':''}>🎲 随机盲抽 2 人</button>
            <button class="btn" id="mrEncGo" style="flex:1;padding:8px 0;font-size:12px;" ${encBusy?'disabled':''}>${encBusy?'后台中...':'开始偶遇'}</button>
          </div>
        </div>
        ${list.length?list.map((en,idx)=>`
          <div class="mr-card">
            <div class="mr-obs-meta">
              <span><b style="color:var(--gold);">${escHtml((en.names||[]).join(' × '))}</b>${en.sceneHint?` · ${escHtml(en.sceneHint)}`:''} · ${C.fmtMsgTime(en.ts)}</span>
              <div style="display:flex;gap:5px;">
                <button class="bmini mr-cp-enc" data-i="${idx}" style="padding:2px 6px;font-size:10px;">复制</button>
                <button class="bmini danger mr-dl-enc" data-i="${idx}" style="padding:2px 6px;font-size:10px;">删</button>
              </div>
            </div>
            <div class="mr-obs-txt">${escHtml(en.content)}</div>
          </div>`).join('')
          :'<div class="mr-empty">当两个在现实里认识（或擦肩而过）的角色，突然发现对方的手机壁纸、包上挂件、或者正在调试的AI界面里，竟然是同一个触摸不到的人……</div>'}`;

      body.querySelector('#mrEncRand').onclick=()=>{
        const shuffled=[...cards].sort(()=>Math.random()-0.5);
        body.querySelector('#mrEncA').value=shuffled[0].id;
        body.querySelector('#mrEncB').value=shuffled[1].id;
        runEncounter(shuffled[0],shuffled[1],body.querySelector('#mrEncHint').value.trim());
      };
      body.querySelector('#mrEncGo').onclick=()=>{
        const a=cards.find(c=>c.id===body.querySelector('#mrEncA').value);
        const b=cards.find(c=>c.id===body.querySelector('#mrEncB').value);
        if(!a||!b||a.id===b.id){toast('请选择两位不同的角色');return;}
        runEncounter(a,b,body.querySelector('#mrEncHint').value.trim());
      };
      body.querySelectorAll('.mr-cp-enc').forEach(b=>b.onclick=()=>{
        const en=list[Number(b.dataset.i)];if(en)C.copyText(en.content);
      });
      body.querySelectorAll('.mr-dl-enc').forEach(b=>b.onclick=()=>{
        list.splice(Number(b.dataset.i),1);App.saveState(true);renderEncounterTab();
      });
    }

    async function runEncounter(cardA,cardB,hint){
      if(hasPendingJob(j=>j.kind==='encounter'))return;
      const {name:tName,brief:tBrief}=getTargetInfo();
      const wbText=formatWorldbooksText();
      const staticSys=`请以第三人称上帝视角，描写「${cardA.name}」和「${cardB.name}」在现实中意外“掉马 / 撞见同担”的一段故事。
【故事背景】：
「${cardA.name}」和「${cardB.name}」生活在同一个写实的现实世界里。他们各自私下都深深喜欢着同一个触摸不到的对象——「${tName}」，平时藏得很好。
今天，两人在现实中因为某个意外（如不小心瞥见对方手机屏幕、发现同款挂件/周边、在咖啡厅或书店撞见等），突然察觉到对方竟然也喜欢着「${tName}」！

【写作要求】：
1. 全程使用第三人称上帝视角，绝不出现第二人称“你”。
2. 极其真实细腻地写出两人从“愣住/社死/试图掩饰”到“试探确认/微妙的胜负欲/或者诡异的同担默契”的化学反应。
3. 必须严格贴合两位角色各自的性格与关系。
4. 直接输出故事正文，不要标题或多余解释。

${wbText?wbText+'\n\n':''}【角色A：${cardA.name}】：
${formatCardPurePersona(cardA)}

【角色B：${cardB.name}】：
${formatCardPurePersona(cardB)}

【他们共同喜欢的触摸不到的对象】：
${tBrief}`;

      const userTask=`${hint?`【掉马契机】：${hint}\n`:''}请写出「${cardA.name}」和「${cardB.name}」在现实中意外发现彼此都喜欢「${tName}」的精彩片段。`;
      try{
        await submitMirrorJob({kind:'encounter',names:[cardA.name,cardB.name],sceneHint:hint,label:`${cardA.name}×${cardB.name}偶遇`},staticSys,'',userTask,0.95);
      }catch(e){alertBox('提交失败',e.message);}
    }

    /* === 次元镜独立设置（含角色卡勾选 + 世界书勾选） === */
    function openMirrorSettings(){
      const w=document.getElementById('mirrorWin');if(!w)return;
      const S=App.getState(),md=getData(),sb=w.querySelector('#mrSetBody');
      const spList=S.storyProviders||[];
      const curProv=spList.find(p=>p.id===md.providerId)||C.getSessStoryProv(C.getCurSess())||spList[0];
      const allWbs=getAllWorldbooks(),activeWbs=getActiveWorldbooks();
      const allCards=getAllCards(),activeCards=getActiveCards();

      sb.innerHTML=`
        <div class="mr-card gold">
          <div class="mr-sec-hd"><span>使用的模型线路（支持阿里云后台代跑）</span></div>
          <select class="sel" id="mrApiSrc" style="margin-bottom:8px;">
            <option value="story" ${md.apiSource!=='phone'?'selected':''}>使用主剧情 API 线路</option>
            <option value="phone" ${md.apiSource==='phone'?'selected':''}>使用小手机独立 API</option>
          </select>
          <div id="mrStoryProvWrap" style="${md.apiSource==='phone'?'display:none;':''}">
            <select class="sel" id="mrProvSel" style="margin-bottom:8px;">
              ${spList.map(p=>`<option value="${p.id}" ${curProv&&p.id===curProv.id?'selected':''}>${escHtml(p.name)} (${p.vendor})</option>`).join('')}
            </select>
            <select class="sel" id="mrModSel"></select>
          </div>
        </div>

        <div class="mr-card">
          <div class="mr-sec-hd">
            <span>参与的角色卡（已启用 ${activeCards.length} / ${allCards.length} 位）</span>
          </div>
          <div style="font-size:11px;color:var(--sub);margin-bottom:8px;line-height:1.5;">
            如果角色卡很多（如几十上百位），强烈建议选择「仅勾选以下角色」，只让选中的角色出现在次元镜和提示词里。
          </div>
          <select class="sel" id="mrCharMode" style="margin-bottom:8px;">
            <option value="all" ${md.charMode!=='custom'?'selected':''}>全部角色卡都参与</option>
            <option value="custom" ${md.charMode==='custom'?'selected':''}>仅勾选以下角色参与</option>
          </select>
          <div id="mrCharCustomWrap" style="${md.charMode==='custom'?'':'display:none;'}">
            <div style="display:flex;gap:6px;margin-bottom:6px;">
              <button class="bmini" id="mrCharAllBtn" style="flex:1;padding:4px 0;font-size:11px;">全选</button>
              <button class="bmini" id="mrCharNoneBtn" style="flex:1;padding:4px 0;font-size:11px;">清空</button>
            </div>
            <div class="mr-char-grid">
              ${allCards.length?allCards.map(c=>`
                <label class="mr-wb-item">
                  <input type="checkbox" class="mr-char-chk" value="${escHtml(c.id)}" ${(md.customCharIds||[]).includes(c.id)?'checked':''} style="accent-color:var(--gold);width:15px;height:15px;flex-shrink:0;">
                  <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(c.name||'未命名')}</span>
                </label>`).join('')
                :'<div style="font-size:12px;color:var(--sub);">后台暂未创建角色卡</div>'}
            </div>
          </div>
        </div>

        <div class="mr-card">
          <div class="mr-sec-hd"><span>世界书读取（已启用 ${activeWbs.length} 本）</span></div>
          <div style="font-size:11px;color:var(--sub);margin-bottom:8px;line-height:1.5;">
            只读取角色基础人设 + 勾选的世界书 + 次元镜自身的日常记录。
          </div>
          <select class="sel" id="mrWbMode" style="margin-bottom:8px;">
            <option value="follow" ${md.wbMode!=='custom'?'selected':''}>自动跟随当前剧情已勾选的世界书</option>
            <option value="custom" ${md.wbMode==='custom'?'selected':''}>在下方为次元镜单独勾选世界书</option>
          </select>
          <div id="mrWbCustomWrap" style="${md.wbMode==='custom'?'':'display:none;'}">
            ${allWbs.length?allWbs.map(wb=>`
              <label class="mr-wb-item">
                <input type="checkbox" class="mr-wb-chk" value="${escHtml(wb.id)}" ${(md.customWbIds||[]).includes(wb.id)?'checked':''} style="accent-color:var(--gold);width:16px;height:16px;">
                <span style="flex:1;">${escHtml(wb.name||'未命名世界书')}</span>
              </label>`).join('')
              :'<div style="font-size:12px;color:var(--sub);">后台暂未创建世界书</div>'}
          </div>
        </div>

        <div class="mr-card">
          <div class="mr-sec-hd"><span>被喜欢的虚拟对象设定（选填）</span></div>
          <div style="font-size:11px;color:var(--sub);margin-bottom:6px;line-height:1.5;">可以写你的性格、外貌，或设定成虚拟角色/游戏角色/遥不可及的明星；<b>留空则表示完全虚构无固定设定，由角色们在心里或RP里自由发挥脑补</b>。</div>
          <textarea class="txt" id="mrUserProf" style="min-height:90px;font-size:12.5px;" placeholder="选填，留空则由角色自由发挥...">${escHtml(md.userProfile||'')}</textarea>
        </div>

        <div class="mr-card">
          <button class="bmini danger" id="mrClearAll" style="width:100%;padding:9px;">清空次元镜全部记录</button>
        </div>`;

      const fillModels=(pid,pref)=>{
        const p=spList.find(x=>x.id===pid)||spList[0];if(!p)return;
        const ms=C.getProvActiveModels(p);
        const cur=pref&&ms.includes(pref)?pref:(ms.includes(p.model)?p.model:ms[0]);
        sb.querySelector('#mrModSel').innerHTML=ms.map(m=>`<option value="${escHtml(m)}" ${m===cur?'selected':''}>${escHtml(m)}</option>`).join('');
        md.model=cur;
      };
      if(curProv)fillModels(curProv.id,md.model);

      sb.querySelector('#mrApiSrc').onchange=e=>{
        md.apiSource=e.target.value;
        sb.querySelector('#mrStoryProvWrap').style.display=md.apiSource==='phone'?'none':'block';
        App.saveState(true);
      };
      sb.querySelector('#mrProvSel').onchange=e=>{
        md.providerId=e.target.value;
        fillModels(md.providerId,'');
        App.saveState(true);
      };
      sb.querySelector('#mrModSel').onchange=e=>{
        md.model=e.target.value;
        App.saveState(true);
      };
      sb.querySelector('#mrCharMode').onchange=e=>{
        md.charMode=e.target.value;
        sb.querySelector('#mrCharCustomWrap').style.display=md.charMode==='custom'?'block':'none';
        App.saveState(true);
        renderAll();
      };
      const syncCharChks=()=>{
        md.customCharIds=[...sb.querySelectorAll('.mr-char-chk:checked')].map(x=>x.value);
        App.saveState(true);
        renderAll();
      };
      sb.querySelectorAll('.mr-char-chk').forEach(chk=>chk.onchange=syncCharChks);
      sb.querySelector('#mrCharAllBtn').onclick=()=>{
        sb.querySelectorAll('.mr-char-chk').forEach(c=>c.checked=true);
        syncCharChks();
      };
      sb.querySelector('#mrCharNoneBtn').onclick=()=>{
        sb.querySelectorAll('.mr-char-chk').forEach(c=>c.checked=false);
        syncCharChks();
      };
      sb.querySelector('#mrWbMode').onchange=e=>{
        md.wbMode=e.target.value;
        sb.querySelector('#mrWbCustomWrap').style.display=md.wbMode==='custom'?'block':'none';
        App.saveState(true);
      };
      sb.querySelectorAll('.mr-wb-chk').forEach(chk=>chk.onchange=()=>{
        md.customWbIds=[...sb.querySelectorAll('.mr-wb-chk:checked')].map(x=>x.value);
        App.saveState(true);
      });
      sb.querySelector('#mrUserProf').oninput=e=>{
        md.userProfile=e.target.value;
        App.saveState();
      };
      sb.querySelector('#mrClearAll').onclick=()=>confirmBox('清空次元镜','确定清空所有日常记录、手机记录、匿名树洞、偶遇记录和进行中的后台任务吗？',()=>{
        md.byChar={};md.forum=[];md.encounters=[];md.pendingJobs=[];
        saveLsJobs([]);
        Object.keys(activePollTimers).forEach(k=>{clearTimeout(activePollTimers[k]);delete activePollTimers[k];});
        inFlightPolls.clear();
        App.saveState(true);
        w.querySelector('#mrSetLayer').classList.remove('open');
        renderAll();
        toast('已清空次元镜记录');
      });

      w.querySelector('#mrSetLayer').classList.add('open');
    }

    /* === 自动挂载桌面图标「次元镜」 === */
    function ensureMirrorIcon(){
      const g1=document.getElementById('g1');
      if(!g1||g1.querySelector('[data-mirror-app="1"]'))return;
      const el=document.createElement('div');
      el.className='app';
      el.setAttribute('data-mirror-app','1');
      el.innerHTML=`<div class="aicon" style="background:linear-gradient(135deg,rgba(212,175,55,.28),rgba(80,60,120,.38));border-color:rgba(212,175,55,.55);color:var(--gold,#d4af37);">${MIRROR_ICON_SVG}</div><span class="atitle">次元镜</span>`;
      el.addEventListener('click',e=>{e.stopPropagation();openMirrorApp();});
      g1.appendChild(el);
    }

    const g1El=document.getElementById('g1');
    if(g1El){
      ensureMirrorIcon();
      new MutationObserver(()=>ensureMirrorIcon()).observe(g1El,{childList:true});
    }

    document.addEventListener('visibilitychange',()=>{
      if(document.visibilityState==='visible')resumeAllPendingJobs(true);
    });
    window.addEventListener('pageshow',()=>resumeAllPendingJobs(true));
    window.addEventListener('focus',()=>resumeAllPendingJobs(true));
    setTimeout(()=>resumeAllPendingJobs(true),800);

    window.StoryMirror={open:openMirrorApp,close:closeMirrorApp};
  }

  if(window.StoryApp)initMirrorPlugin();
  else window.addEventListener('StoryAppReady',initMirrorPlugin,{once:true});
})();
