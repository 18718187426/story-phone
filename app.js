document.addEventListener('DOMContentLoaded', async () => {
  document.addEventListener('focusout',()=>{setTimeout(()=>window.scrollTo(0,0),50);});

  const SVG_PATHS={
    menu:'<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>',
    map:'<polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/>',
    pin:'<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    summary:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>',
    chart:'<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
    search:'<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    phone:'<rect x="6" y="2" width="12" height="20" rx="2.5"/><line x1="12" y1="18" x2="12.01" y2="18"/>',
    clip:'<path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
    globe:'<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 16l-5-5-6 6-3-3-4 4"/>',
    terminal:'<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
    film:'<rect x="2" y="4" width="20" height="16" rx="2"/><line x1="7" y1="4" x2="7" y2="20"/><line x1="17" y1="4" x2="17" y2="20"/><line x1="2" y1="12" x2="22" y2="12"/>',
    book:'<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    card:'<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="12" r="2"/><line x1="13" y1="10" x2="19" y2="10"/><line x1="13" y1="14" x2="17" y2="14"/>',
    palette:'<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1"/><circle cx="15" cy="10" r="1"/><circle cx="12" cy="15" r="1"/>',
    chevron:'<polyline points="9 18 15 12 9 6"/>',
    up:'<polyline points="18 15 12 9 6 15"/>',
    expand:'<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>',
    shrink:'<polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/>',
    chat:'<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
    forum:'<path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-6h6v6"/>',
    star:'<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    note:'<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
    diary:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    bag:'<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    wallet:'<rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>',
    call:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 5.2 2 2 0 0 1 5 3h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L9 10.7a16 16 0 0 0 4.3 4.3l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2.9z"/>',
    callOff:'<path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67m-2.67-3.34a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91"/><line x1="23" y1="1" x2="1" y2="23"/>',
    users:'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    user:'<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    userPlus:'<path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/>',
    compass:'<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
    mic:'<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/>',
    volume:'<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
    smile:'<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>',
    gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
    download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    save:'<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>',
    copy:'<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>',
    fork:'<circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="12" cy="18" r="3"/><path d="M6 9v2a4 4 0 0 0 4 4h4a4 4 0 0 0 4-4V9"/><line x1="12" y1="15" x2="12" y2="15"/>',
    eye:'<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    refresh:'<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>',
    play:'<polygon points="5 3 19 12 5 21 5 3"/>',
    pause:'<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>',
    trash:'<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    plus:'<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    x:'<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    fire:'<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    layers:'<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    file:'<path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/>'
  };
  const ic=(name,sz=15)=>`<span class="ic"><svg width="${sz}" height="${sz}" viewBox="0 0 24 24">${SVG_PATHS[name]||SVG_PATHS.grid}</svg></span>`;

  const $=id=>document.getElementById(id);
  $('btnSessMenu').innerHTML=ic('menu',15);
  $('icMapTop').innerHTML=ic('map',14);
  $('btnStorySummary').innerHTML=ic('summary',15);
  $('btnCtxInfo').innerHTML=ic('chart',15);
  $('btnStorySearch').innerHTML=ic('search',15);
  $('btnStorySet').innerHTML=ic('settings',15);
  $('icPhoneBtn').innerHTML=ic('phone',16);
  $('btnStoryAttach').innerHTML=ic('clip',16);
  $('wxBannerIc').innerHTML=ic('chat',19);
  $('icUpArrow').innerHTML=ic('up',18);
  $('icDeclineBtn').innerHTML=ic('callOff',24);
  $('icAcceptBtn').innerHTML=ic('call',24);

  const barCard=$('storyBarCard')||document.querySelector('.story-bar-card');
  const expInpBtn=$('btnExpandStoryInp');
  if(barCard&&expInpBtn){
    expInpBtn.innerHTML=ic('expand',14);
    expInpBtn.onclick=()=>{
      const on=barCard.classList.toggle('expanded');
      expInpBtn.innerHTML=ic(on?'shrink':'expand',14);
      $('storyInput').focus();
    };
  }

  const DB_NAME='StoryPhoneCleanDB',STORE='kv',STATE_KEY='clean_state_v3',MAX_CTX=1000000;
  const MEDIA_DB='StoryPhoneMediaDB',MEDIA_STORE='videos';
  const getPR=()=>window.PolarisRoom||null;
  const storage={
    openIdb(){return new Promise((res,rej)=>{if(!window.indexedDB)return rej('no');const r=indexedDB.open(DB_NAME,1);r.onupgradeneeded=e=>{if(!e.target.result.objectStoreNames.contains(STORE))e.target.result.createObjectStore(STORE);};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});},
    async load(){
      try{const pr=getPR();if(pr){const ps=typeof pr.whenReady==='function'?await pr.whenReady():(typeof pr.getState==='function'?await pr.getState():null);if(ps&&ps.storyPhoneState&&typeof ps.storyPhoneState==='object')return ps.storyPhoneState;}}catch(e){}
      try{const db=await this.openIdb();const res=await new Promise((res,rej)=>{const r=db.transaction(STORE,'readonly').objectStore(STORE).get(STATE_KEY);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});if(res&&typeof res==='object')return res;}catch(e){}
      try{const s=localStorage.getItem(STATE_KEY);return s?JSON.parse(s):null;}catch(_){return null;}
    },
    saveSync(val){
      try{const pr=getPR();if(pr&&typeof pr.patchState==='function'){pr.patchState({storyPhoneState:val});if(typeof pr.save==='function')pr.save();}}catch(e){}
      this.openIdb().then(db=>db.transaction(STORE,'readwrite').objectStore(STORE).put(val,STATE_KEY)).catch(()=>{});
      try{localStorage.setItem(STATE_KEY,JSON.stringify(val));}catch(_){}
    }
  };

  const blobUrlCache={};
  const mediaDB={
    open(){return new Promise((res,rej)=>{if(!window.indexedDB)return rej('no');const r=indexedDB.open(MEDIA_DB,1);r.onupgradeneeded=e=>{if(!e.target.result.objectStoreNames.contains(MEDIA_STORE))e.target.result.createObjectStore(MEDIA_STORE);};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});},
    async put(id,blob){const db=await this.open();return new Promise((res,rej)=>{const tx=db.transaction(MEDIA_STORE,'readwrite');tx.objectStore(MEDIA_STORE).put(blob,id);tx.oncomplete=()=>res(true);tx.onerror=()=>rej(tx.error);});},
    async getUrl(id){
      if(!id)return '';if(blobUrlCache[id])return blobUrlCache[id];
      try{const db=await this.open();const blob=await new Promise((res,rej)=>{const r=db.transaction(MEDIA_STORE,'readonly').objectStore(MEDIA_STORE).get(id);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});if(blob){const u=URL.createObjectURL(blob);blobUrlCache[id]=u;return u;}}catch(_){}
      return '';
    }
  };
  function hydrateCachedVideos(root){
    (root||document).querySelectorAll('video[data-vid]').forEach(async v=>{
      const id=v.dataset.vid;
      if(id){const u=await mediaDB.getUrl(id);if(u){v.src=u;v.play().catch(()=>{});return;}}
      if(v.dataset.vurl){v.src=v.dataset.vurl;v.play().catch(()=>{});}
    });
  }

  const DEFAULT_STATS=[
    {id:'aff',name:'好感度',max:300,desc:'按加载的世界书规则计算（0~300，含E~SSS级与关系定位）'},
    {id:'love',name:'爱慕值',max:300,desc:'好感满150解锁（0~300，未解锁则写未解锁，解锁后含阶段）'}
  ];
  const BUILTIN_MCP_DEFS=[
    {id:'send_wechat_msg',scope:'phone',name:'微信发消息',desc:'角色给用户发送一条微信消息',schema:'{"from":"角色名","text":"消息内容"}'},
    {id:'make_voice_call',scope:'phone',name:'发起语音来电',desc:'角色向用户发起微信语音通话弹窗',schema:'{"from":"角色名","text":"开场语音台词"}'},
    {id:'post_moment',scope:'phone',name:'发布朋友圈',desc:'角色在微信朋友圈发布一条新动态',schema:'{"author":"角色名","text":"朋友圈正文"}'},
    {id:'add_todo',scope:'phone',name:'写入备忘录',desc:'往手机备忘录添加一条待办/约定提醒',schema:'{"text":"待办内容"}'},
    {id:'wallet_transfer',scope:'phone',name:'财富支付转账',desc:'给用户转账/发红包（正数收款，负数消费）',schema:'{"title":"转账说明","amount":520}'},
    {id:'write_diary',scope:'phone',name:'写入角色日记',desc:'角色在手机日记本里写下一篇私密日记',schema:'{"author":"角色名","title":"日记标题","text":"日记正文"}'},
    {id:'save_worldbook',scope:'global',name:'编写/保存后台世界书',desc:'新建或向指定后台世界书追加/替换条目（需用户弹窗确认）',schema:'{"book_name":"世界书名称","mode":"append","entries":[{"comment":"条目标题","constant":false,"key":["关键词1"],"content":"正文内容","order":100}]}'},
    {id:'save_character_card',scope:'global',name:'编写/保存后台角色卡',desc:'新建或更新后台角色卡（需用户弹窗确认）',schema:'{"name":"角色全名","triggerMode":"keyword","keys":["关键词"],"description":"外貌与基础设定","personality":"性格与口癖","scenario":"背景","system_prompt":"专属指令","first_mes":"开场白"}'},
    {id:'save_map_region',scope:'global',name:'编写/保存后台地图地区库',desc:'新建或向指定地图地区追加/替换小地点（需用户弹窗确认）',schema:'{"region_name":"地区名称","mode":"append","places":[{"name":"小地点名","desc":"地点简介"}]}'},
    {id:'save_stat_def',scope:'global',name:'编写/保存后台角色数值维度',desc:'新建或更新后台角色数值维度库（需用户弹窗确认）',schema:'{"mode":"append","stats":[{"name":"数值名称如黑化值","max":100,"desc":"计算与变化规则说明"}]}'},
    {id:'save_phone_app',scope:'global',name:'创建/编辑小手机新软件',desc:'用单文件HTML在小手机桌面创建或更新软件（内置window.StoryBridge数据桥梁）',schema:'{"id":"英文标识","name":"软件名","icon":"单字","html":"<!DOCTYPE html>..."}'}
  ];
  const DEFAULT_MCP=()=>({enabled:true,builtin:{send_wechat_msg:true,make_voice_call:true,post_moment:true,add_todo:true,wallet_transfer:true,write_diary:true,save_worldbook:true,save_character_card:true,save_map_region:true,save_stat_def:true,save_phone_app:true},servers:[]});
  const DEFAULT_STORY_PROV=()=>({id:'sp_default',name:'默认剧情线路',vendor:'openai',key:'',base:'https://api.deepseek.com',path:'/v1/chat/completions',models:['deepseek-chat','deepseek-reasoner','gpt-4o','claude-3-5-sonnet-20241022','gemini-2.5-pro'],enabledModels:['deepseek-chat','deepseek-reasoner','gpt-4o','claude-3-5-sonnet-20241022','gemini-2.5-pro'],model:'deepseek-chat'});
  const DEFAULT_IMG_PROV=()=>({id:'ip_default',name:'默认生图线路',mode:'images',key:'',base:'https://api.openai.com',path:'/v1/images/generations',models:['dall-e-3','gpt-image-1'],enabledModels:['dall-e-3','gpt-image-1'],model:'dall-e-3',size:'1024x1792'});
  const DEFAULT_CG_API=()=>({key:'',base:'https://api.minimaxi.com',model:'I2V-01-live',sysPrompt:'Live2D anime CG style, fixed camera, no camera movement. Subtle gentle breathing, natural blinking eyes, hair and clothes swaying softly in the breeze, delicate lighting particles, seamless loop feel, keep original art style and character face strictly unchanged.'});

  const autoKeys=nm=>{
    const s=String(nm||'').trim();if(!s)return [];
    const ks=new Set([s]),ps=s.split(/[\s·\-_/]+/).filter(Boolean);
    ps.forEach(p=>{if(p.length>=2)ks.add(p);});
    if(ps.length===1&&/^[\u4e00-\u9fa5]{3,4}$/.test(s)){ks.add(s.slice(0,2));ks.add(s.slice(2));}
    return [...ks];
  };

  let S=null;
  const makeSess=(title,cp)=>{
    let defSpId='sp_default',defSm='',defStream=true,defIpId='ip_default',defIm='',defStatIds=['aff','love'];
    if(S&&typeof S==='object'){
      const curS=(S.sessions||[]).find(x=>x.id===S.activeSessionId)||(S.sessions||[])[0];
      const spList=Array.isArray(S.storyProviders)?S.storyProviders:[];
      const sp=spList.find(p=>p.id===curS?.storyProviderId&&p.key&&p.key.trim())
        ||spList.find(p=>p.key&&p.key.trim())
        ||spList.find(p=>p.id===curS?.storyProviderId)
        ||spList[0];
      if(sp){
        defSpId=sp.id;
        const ms=(Array.isArray(sp.enabledModels)&&sp.enabledModels.length)?sp.enabledModels:(sp.models||[]);
        defSm=(curS&&curS.storyProviderId===sp.id&&curS.storyModel&&ms.includes(curS.storyModel))
          ?curS.storyModel
          :(ms.includes(sp.model)?sp.model:(ms[0]||sp.model||''));
      }
      if(curS)defStream=curS.stream!==false;
      const ipList=Array.isArray(S.imgProviders)?S.imgProviders:[];
      const ip=ipList.find(p=>p.id===curS?.imgProviderId)||ipList[0];
      if(ip){
        defIpId=ip.id;
        defIm=(curS&&curS.imgProviderId===ip.id&&curS.imgModel)?curS.imgModel:(ip.model||'');
      }
      if(Array.isArray(S.statDefs)&&S.statDefs.length)defStatIds=S.statDefs.map(x=>x.id);
    }
    return{
      id:'sess_'+Date.now()+'_'+Math.floor(Math.random()*999),
      title:title||'新窗口',createdAt:Date.now(),
      sysPrompt:cp?(cp.sysPrompt||''):'',
      wbScanDepth:cp?(cp.wbScanDepth||6):6,
      boundWbIds:cp?[...(cp.boundWbIds||[])]:[],
      boundCardIds:cp?[...(cp.boundCardIds||[])]:[],
      boundStatIds:cp?[...(cp.boundStatIds||[])]:defStatIds,
      boundRegionIds:cp?[...(cp.boundRegionIds||[])]:[],
      storyProviderId:cp?(cp.storyProviderId||defSpId):defSpId,
      storyModel:cp?(cp.storyModel||defSm):defSm,
      stream:cp?(cp.stream!==false):defStream,
      statusCardEnabled:cp?(cp.statusCardEnabled!==false):true,
      choicesEnabled:cp?(cp.choicesEnabled!==false):true,
      mcpEnabled:cp?(cp.mcpEnabled!==false):true,
      imgEnabled:cp?!!cp.imgEnabled:false,
      imgProviderId:cp?(cp.imgProviderId||defIpId):defIpId,
      imgModel:cp?(cp.imgModel||defIm):defIm,
      imgSysPrompt:cp?(cp.imgSysPrompt||''):'cinematic composition, delicate detailed art, natural lighting',
      imgUsePromptLLM:cp?(cp.imgUsePromptLLM!==false):true,
      curLoc:cp&&cp.curLoc?JSON.parse(JSON.stringify(cp.curLoc)):null,
      charStats:cp&&cp.charStats?JSON.parse(JSON.stringify(cp.charStats)):{},
      longMemories:cp&&Array.isArray(cp.longMemories)?JSON.parse(JSON.stringify(cp.longMemories)):[],
      messages:[],lastSyncTs:Date.now()
    };
  };
  const DEFAULT_UI={appBgColor:'#0b0c10',phoneBgImg:'',phoneTextColor:'#ffffff',phoneTextShadow:true,stBgImg:'',stBgColor:'#0b0c10',stTopFade:36,stBarCol1:'#1e202a',stBarCol2:'#14161e',stBarAlpha:82,stBarText:'#f2f3f7',stUserColor:'#d4af37',stUserAlpha:22,stAiColor:'#14161e',stAiAlpha:92,stTextColor:'#eceef2',stFontSize:14,stRenderHtml:true,stCustomCss:'',wcBgImg:'',wcBgColor:'#0d0e12',wcBarColor:'#ffffff',wcBarAlpha:58,wcBarText:'#1c2028',wcMeColor:'#ebf8ff',wcMeAlpha:68,wcMeText:'#1a1e26',wcThColor:'#ffffff',wcThAlpha:70,wcThText:'#1a1e26',wcMomInpBg:'#ffffff',wcMomInpTxt:'#1a1e26',wcMomBtnBg:'#ffffff',wcMomBtnTxt:'#1c2028',wcFontSize:13.5,wcCustomCss:''};
  const DEFAULT_FORUM={profile:{name:'我',av:'我',avImg:'',anon:false},school:'',posts:[]};
  const DEFAULT_BROWSER={scope:'',trends:[],wikis:[]};
  const initSess=makeSess('窗口 1');
  const DEFAULT_S={uiTheme:JSON.parse(JSON.stringify(DEFAULT_UI)),forum:JSON.parse(JSON.stringify(DEFAULT_FORUM)),browser:JSON.parse(JSON.stringify(DEFAULT_BROWSER)),stickers:[],statDefs:JSON.parse(JSON.stringify(DEFAULT_STATS)),mcp:DEFAULT_MCP(),customApps:[],mapRegions:[],storyProviders:[DEFAULT_STORY_PROV()],imgProviders:[DEFAULT_IMG_PROV()],cgApi:DEFAULT_CG_API(),collections:[],worldBooks:[],sessions:[initSess],activeSessionId:initSess.id,phoneLinkedSessionId:initSess.id,story:{api:{enabled:true,key:'',base:'https://api.deepseek.com',path:'/v1/chat/completions',model:'deepseek-chat',models:['deepseek-chat','deepseek-reasoner','gpt-4o','claude-3-5-sonnet-20241022','gemini-2.5-pro'],temp:1.0,topP:0.95,maxTurns:500,stream:true},unreadPhone:0},owner:{name:'我',avatar:'我',customAv:null,sig:'',pin:'1224',payPin:'1224'},api:{enabled:true,key:'',base:'https://api.deepseek.com',path:'/v1/chat/completions',model:'deepseek-chat',models:['deepseek-chat','deepseek-reasoner','gpt-4o','gemini-2.5-pro']},mm:{enabled:false,key:'',group:'',url:'https://api.minimaxi.com/v1/t2a_v2',model:'speech-2.6-hd',voice:'',speed:1.0,fallback:true},wcSet:{interval:45},cards:[],contacts:[],groups:[],chats:{},moments:[],todos:[],diaries:[],goods:[],wallet:{bal:0,tx:[]},history:[],photos:[],set:{bright:85,vol:80}};

  S=JSON.parse(JSON.stringify(DEFAULT_S));
  const loaded=await storage.load();
  if(loaded&&typeof loaded==='object'){
    S={...S,...loaded,uiTheme:{...DEFAULT_UI,...(loaded.uiTheme||{})},forum:{...DEFAULT_FORUM,...(loaded.forum||{}),profile:{...DEFAULT_FORUM.profile,...(loaded.forum?.profile||{})}},browser:{...DEFAULT_BROWSER,...(loaded.browser||{})},mcp:{...DEFAULT_MCP(),...(loaded.mcp||{}),builtin:{...DEFAULT_MCP().builtin,...(loaded.mcp?.builtin||{})}},cgApi:{...DEFAULT_CG_API(),...(loaded.cgApi||{})},story:{...S.story,...(loaded.story||{}),api:{...S.story.api,...(loaded.story?.api||{})}},owner:{...S.owner,...(loaded.owner||{})},api:{...S.api,...(loaded.api||{})},mm:{...S.mm,...(loaded.mm||{})},wcSet:{...S.wcSet,...(loaded.wcSet||{})},set:{...S.set,...(loaded.set||{})}};
    if(!Array.isArray(S.worldBooks))S.worldBooks=[];
    if(!Array.isArray(S.mapRegions))S.mapRegions=[];
    if(!Array.isArray(S.groups))S.groups=[];
    if(!Array.isArray(S.collections))S.collections=[];
    if(!Array.isArray(S.customApps))S.customApps=[];
    if(!Array.isArray(S.stickers))S.stickers=[];
    if(!Array.isArray(loaded.sessions)||!loaded.sessions.length){
      const mig=makeSess('窗口 1');
      mig.sysPrompt=loaded.story?.sysPrompt||'';mig.boundCardIds=Array.isArray(loaded.story?.boundCardIds)?loaded.story.boundCardIds:[];mig.messages=Array.isArray(loaded.story?.messages)?loaded.story.messages:[];mig.lastSyncTs=loaded.story?.lastSyncTs||Date.now();mig.wbScanDepth=Number(loaded.wbScanDepth)||6;
      mig.boundWbIds=(S.worldBooks||[]).filter(b=>b.enabled!==false).map(b=>b.id);
      S.sessions=[mig];S.activeSessionId=mig.id;S.phoneLinkedSessionId=mig.id;
    }
  }
  if(!S.owner.pin||S.owner.pin==='0501')S.owner.pin='1224';
  if(!S.owner.payPin||S.owner.payPin==='0501')S.owner.payPin='1224';

  const getCurSess=()=>{let s=(S.sessions||[]).find(x=>x.id===S.activeSessionId);if(!s){if(!S.sessions||!S.sessions.length)S.sessions=[makeSess('窗口 1')];s=S.sessions[0];S.activeSessionId=s.id;}return s;};
  const getPhoneSess=()=>{let s=(S.sessions||[]).find(x=>x.id===S.phoneLinkedSessionId);if(!s){s=getCurSess();S.phoneLinkedSessionId=s.id;}return s;};
  const getSessStoryProv=sess=>S.storyProviders.find(p=>p.id===sess?.storyProviderId)||S.storyProviders.find(p=>p.key&&p.key.trim())||S.storyProviders[0];
  const getSessImgProv=sess=>S.imgProviders.find(p=>p.id===sess?.imgProviderId)||S.imgProviders[0];
  const getProvActiveModels=p=>{
    if(!p)return ['gpt-4o'];
    const all=Array.isArray(p.models)&&p.models.length?p.models:[p.model||'gpt-4o'];
    const en=Array.isArray(p.enabledModels)&&p.enabledModels.length?p.enabledModels.filter(m=>all.includes(m)):all;
    return en.length?en:all;
  };

  function normalizeData(){
    if(!Array.isArray(S.worldBooks))S.worldBooks=[];
    if(!Array.isArray(S.mapRegions))S.mapRegions=[];
    if(!Array.isArray(S.groups))S.groups=[];
    if(!Array.isArray(S.collections))S.collections=[];
    if(!Array.isArray(S.customApps))S.customApps=[];
    if(!Array.isArray(S.stickers))S.stickers=[];
    if(!S.browser||typeof S.browser!=='object')S.browser=JSON.parse(JSON.stringify(DEFAULT_BROWSER));
    if(!Array.isArray(S.browser.trends))S.browser.trends=[];
    if(!Array.isArray(S.browser.wikis))S.browser.wikis=[];
    if(!S.cgApi||typeof S.cgApi!=='object')S.cgApi=DEFAULT_CG_API();
    if(!S.mcp||typeof S.mcp!=='object')S.mcp=DEFAULT_MCP();
    S.mcp.builtin={...DEFAULT_MCP().builtin,...(S.mcp.builtin||{})};
    if(!Array.isArray(S.mcp.servers))S.mcp.servers=[];
    if(!Array.isArray(S.statDefs)||!S.statDefs.length)S.statDefs=JSON.parse(JSON.stringify(DEFAULT_STATS));
    if(!Array.isArray(S.storyProviders)||!S.storyProviders.length){
      const old=S.story?.api||{};
      const ms=Array.isArray(old.models)&&old.models.length?old.models:['deepseek-chat','gpt-4o'];
      S.storyProviders=[{id:'sp_default',name:'默认剧情线路',vendor:'openai',key:old.key||'',base:old.base||'https://api.deepseek.com',path:old.path||'/v1/chat/completions',models:ms,enabledModels:[...ms],model:old.model||'deepseek-chat'}];
    }
    if(!Array.isArray(S.imgProviders)||!S.imgProviders.length){
      const oi=S.story?.imgApi||{};
      const ms=oi.model?[oi.model]:['dall-e-3','gpt-image-1'];
      S.imgProviders=[{id:'ip_default',name:'默认生图线路',mode:oi.mode||'images',key:oi.key||'',base:oi.base||'https://api.openai.com',path:oi.path||'/v1/images/generations',models:ms,enabledModels:[...ms],model:oi.model||'dall-e-3',size:'1024x1792'}];
    }
    S.storyProviders.forEach(p=>{if(!Array.isArray(p.models)||!p.models.length)p.models=[p.model||'gpt-4o'];if(!Array.isArray(p.enabledModels)||!p.enabledModels.length)p.enabledModels=[...p.models];if(!p.vendor)p.vendor='openai';});
    S.imgProviders.forEach(p=>{if(!Array.isArray(p.models)||!p.models.length)p.models=[p.model||'dall-e-3'];if(!Array.isArray(p.enabledModels)||!p.enabledModels.length)p.enabledModels=[...p.models];if(!p.mode)p.mode='images';if(!p.size||p.size==='1024x1024')p.size='1024x1792';});
    if(!Array.isArray(S.sessions)||!S.sessions.length){const s=makeSess('窗口 1');S.sessions=[s];S.activeSessionId=s.id;S.phoneLinkedSessionId=s.id;}
    const firstKeyedSp=S.storyProviders.find(p=>p.key&&p.key.trim())||S.storyProviders[0];
    S.sessions.forEach((ss,i)=>{
      if(!ss.title)ss.title='窗口 '+(i+1);
      if(!Array.isArray(ss.boundWbIds))ss.boundWbIds=[];
      if(!Array.isArray(ss.boundStatIds))ss.boundStatIds=S.statDefs.map(x=>x.id);
      if(!Array.isArray(ss.boundRegionIds))ss.boundRegionIds=[];
      if(!Array.isArray(ss.longMemories))ss.longMemories=[];
      const matchedSp=S.storyProviders.find(p=>p.id===ss.storyProviderId);
      if(!matchedSp||(!(matchedSp.key&&matchedSp.key.trim())&&firstKeyedSp&&firstKeyedSp.key&&firstKeyedSp.key.trim())){
        ss.storyProviderId=firstKeyedSp.id;
      }
      const sp=getSessStoryProv(ss),spAct=getProvActiveModels(sp);
      if(!ss.storyModel||!spAct.includes(ss.storyModel))ss.storyModel=spAct.includes(sp.model)?sp.model:spAct[0];
      if(ss.stream===undefined)ss.stream=S.story?.api?.stream!==false;
      if(ss.statusCardEnabled===undefined)ss.statusCardEnabled=true;
      if(ss.choicesEnabled===undefined)ss.choicesEnabled=true;
      if(ss.mcpEnabled===undefined)ss.mcpEnabled=true;
      if(!ss.imgProviderId||!S.imgProviders.some(p=>p.id===ss.imgProviderId))ss.imgProviderId=S.imgProviders[0].id;
      const ip=getSessImgProv(ss),ipAct=getProvActiveModels(ip);
      if(!ss.imgModel||!ipAct.includes(ss.imgModel))ss.imgModel=ipAct.includes(ip.model)?ip.model:ipAct[0];
      if(ss.imgEnabled===undefined)ss.imgEnabled=!!S.story?.imgApi?.enabled;
      if(ss.imgSysPrompt===undefined)ss.imgSysPrompt=S.story?.imgApi?.style||'cinematic composition, delicate detailed art, natural lighting';
      if(ss.imgUsePromptLLM===undefined)ss.imgUsePromptLLM=S.story?.imgApi?.usePromptLLM!==false;
      if(!ss.charStats||typeof ss.charStats!=='object')ss.charStats={};
      if(Array.isArray(ss.worldBooks)&&ss.worldBooks.length){
        ss.worldBooks.forEach(bk=>{if(!bk||!bk.id)return;if(!S.worldBooks.some(g=>g.id===bk.id))S.worldBooks.push(bk);if(bk.enabled!==false&&!ss.boundWbIds.includes(bk.id))ss.boundWbIds.push(bk.id);});
        delete ss.worldBooks;
      }
      if(!Array.isArray(ss.boundCardIds))ss.boundCardIds=[];
      if(!Array.isArray(ss.messages))ss.messages=[];
      if(!ss.wbScanDepth)ss.wbScanDepth=6;
      ss.messages.forEach(m=>{
        if(!Array.isArray(m.swipes)||!m.swipes.length){m.swipes=[{text:m.content||'',model:m.model||(m.role==='user'?'我的行动':'历史记录'),ts:m.ts||Date.now(),charCards:m.charCards||[],attachments:m.attachments||[],genImgs:m.genImgs||[],statusCard:null,choices:[]}];m.swipeIdx=0;}
        m.swipeIdx=Math.max(0,Math.min(m.swipes.length-1,Number(m.swipeIdx)||0));
        m.swipes.forEach(sw=>{if(sw.generating){sw.generating=false;sw.interrupted=true;}});
        m.content=m.swipes[m.swipeIdx].text;
      });
    });
    if(!S.sessions.some(x=>x.id===S.activeSessionId))S.activeSessionId=S.sessions[0].id;
    if(!S.sessions.some(x=>x.id===S.phoneLinkedSessionId))S.phoneLinkedSessionId=S.sessions[0].id;
    (S.cards||[]).forEach(k=>{if(!Array.isArray(k.memories))k.memories=[];if(k.avImg===undefined)k.avImg='';if(!k.triggerMode)k.triggerMode='keyword';if(!Array.isArray(k.keys)||!k.keys.length)k.keys=autoKeys(k.name);});
    (S.contacts||[]).forEach(ct=>{
      if(ct.proactive===undefined)ct.proactive=false;
      if(ct.voiceReply===undefined)ct.voiceReply=false;
      if(!ct.voiceLang)ct.voiceLang='zh';
    });
    if(!S.forum)S.forum=JSON.parse(JSON.stringify(DEFAULT_FORUM));
    if(!Array.isArray(S.forum.posts))S.forum.posts=[];
  }
  normalizeData();

  let saveTimer=null;
  const pluginHooks={onSave:[],onSidebarTop:[],onBackendHub:[]};
  function saveState(imm){
    const doSave=()=>{
      storage.saveSync(S);
      pluginHooks.onSave.forEach(fn=>{try{fn(S,!!imm);}catch(_){}});
    };
    if(imm){clearTimeout(saveTimer);doSave();return;}
    clearTimeout(saveTimer);saveTimer=setTimeout(doSave,120);
  }
  window.addEventListener('pagehide',()=>saveState(true));
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveState(true);else updateWakeLock();});

  const runningGens={};
  const isSessBusy=sid=>!!runningGens[sid];
  const anyGenBusy=()=>Object.keys(runningGens).length>0;
  let wakeLockObj=null;
  async function updateWakeLock(){
    if(!('wakeLock' in navigator))return;
    try{
      if(anyGenBusy()&&document.visibilityState==='visible'){
        if(!wakeLockObj){wakeLockObj=await navigator.wakeLock.request('screen');wakeLockObj.addEventListener('release',()=>{wakeLockObj=null;});}
      }else if(!anyGenBusy()&&wakeLockObj){await wakeLockObj.release();wakeLockObj=null;}
    }catch(_){}
  }
  function syncSendBtn(){
    const busy=isSessBusy(getCurSess().id);
    $('btnStorySend').textContent=busy?'■':'↑';
    $('btnStorySend').classList.toggle('stopping',busy);
  }

  let imgCb=null,imgResize=0,jsonCb=null,pasteCb=null,editCb=null,formCb=null,bannerTarget=null,incomingCallData=null,pendingIncomingCall=null,imgGenBusy=false,cgAnimBusy=false,galState=null,mapPageIdx=0,drawerBackFn=null,previewHtmlList=[],curPreviewCode='',storyDraftAtts=[];
  const drawerScrollMem={wbList:0,wbEntries:{},cardList:0};
  const mcpConfirmQueue=[];let mcpSecCur=null;
  $('storyInput').value='';

  const estTokens=str=>{const s=String(str||'');if(!s)return 0;let cjk=0,oth=0;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);if((c>=0x4E00&&c<=0x9FFF)||(c>=0x3000&&c<=0x30FF)||(c>=0xFF00&&c<=0xFFEF))cjk++;else oth++;}return Math.ceil(cjk*1.15+oth*0.35);};
  const fmtNum=n=>n>=1000000?(n/1000000).toFixed(2)+'M':(n>=10000?(n/1000).toFixed(1)+'k':Number(n||0).toLocaleString());
  const fmtSize=bytes=>{const b=Number(bytes)||0;if(b<=0)return '';if(b<1024)return b+' B';if(b<1048576)return (b/1024).toFixed(1)+' KB';return (b/1048576).toFixed(2)+' MB';};
  const fmtMsgTime=ts=>{if(!ts)return '';const d=new Date(ts);if(isNaN(d.getTime()))return '';const n=new Date(),p=v=>String(v).padStart(2,'0'),hm=`${p(d.getHours())}:${p(d.getMinutes())}`;return (d.getFullYear()===n.getFullYear()&&d.getMonth()===n.getMonth()&&d.getDate()===n.getDate())?hm:`${p(d.getMonth()+1)}-${p(d.getDate())} ${hm}`;};
  const escHtml=s=>String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const cleanOptTxt=s=>String(s||'').replace(/\*\*/g,'').replace(/__/g,'').replace(/^\s*[-•]\s*/,'').trim();
  const cleanWxText=t=>String(t||'').replace(/（[\s\S]*?）/g,'').replace(/\([\s\S]*?\)/g,'').replace(/\*[^*]*\*/g,'').replace(/[「」『』]/g,'').replace(/\s+/g,' ').trim();
  const hexRgba=(hex,a)=>{const h=String(hex||'#ffffff').replace('#','');return `rgba(${parseInt(h.slice(0,2),16)||0},${parseInt(h.slice(2,4),16)||0},${parseInt(h.slice(4,6),16)||0},${Math.max(0,Math.min(1,(Number(a)??82)/100))})`;};
  const isLightHex=hex=>{const h=String(hex||'#0b0c10').replace('#','');if(h.length!==6)return false;return (0.299*(parseInt(h.slice(0,2),16)||0)+0.587*(parseInt(h.slice(2,4),16)||0)+0.114*(parseInt(h.slice(4,6),16)||0))>155;};
  const toast=t=>{const el=$('toast');el.textContent=t;el.classList.add('show');clearTimeout(toast._t);toast._t=setTimeout(()=>el.classList.remove('show'),2600);};
  function alertBox(t,b,cb,isConfirm){
    $('mTitle').textContent=t;$('mBody').innerHTML=b;$('mCancel').style.display=isConfirm?'block':'none';$('modal').classList.add('show');
    const clean=()=>{$('modal').classList.remove('show');$('mOk').removeEventListener('click',okH);$('mCancel').removeEventListener('click',noH);};
    const okH=()=>{clean();if(cb)cb();};const noH=()=>clean();
    $('mOk').addEventListener('click',okH);$('mCancel').addEventListener('click',noH);
  }
  const confirmBox=(t,b,cb)=>alertBox(t,b,cb,true);
  const openPaste=(t,cb)=>{$('pmTitle').textContent=t;$('pmName').value='';$('pmText').value='';pasteCb=cb;$('pasteMask').classList.add('show');};
  $('pmCancel').onclick=()=>{$('pasteMask').classList.remove('show');pasteCb=null;};
  $('pmGo').onclick=()=>{const r=$('pmText').value.replace(/^\uFEFF/,'').trim();if(!r){toast('请先粘贴');return;}try{const o=JSON.parse(r),n=$('pmName').value.trim();$('pasteMask').classList.remove('show');const cb=pasteCb;pasteCb=null;if(cb)cb(o,n||'粘贴导入');}catch(e){alertBox('JSON错误',e.message);}};

  function openFormModal(title,fields,onSubmit,okText){
    $('formTitle').textContent=title;$('formOk').textContent=okText||'确定';
    const body=$('formBody');
    body.innerHTML=fields.map(f=>{
      if(f.type==='select')return `<div class="form-row"><label class="form-lbl">${escHtml(f.label)}</label><select class="sel fm-f" data-k="${f.key}">${(f.options||[]).map(o=>`<option value="${escHtml(o.v??o)}" ${(o.v??o)===(f.value??'')?'selected':''}>${escHtml(o.t??o)}</option>`).join('')}</select></div>`;
      if(f.type==='textarea')return `<div class="form-row"><label class="form-lbl">${escHtml(f.label)}</label><textarea class="txt fm-f" data-k="${f.key}" placeholder="${escHtml(f.placeholder||'')}" style="min-height:86px;">${escHtml(f.value||'')}</textarea></div>`;
      if(f.type==='multicheck'){
        const selSet=new Set(f.value||[]);
        return `<div class="form-row"><label class="form-lbl">${escHtml(f.label)}</label><div style="max-height:190px;overflow-y:auto;border:1px solid var(--b-gold);border-radius:10px;padding:6px 10px;background:var(--inp-bg);">${(f.options||[]).length?(f.options||[]).map(o=>`<label style="display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid var(--b-light);font-size:13px;cursor:pointer;"><input type="checkbox" class="fm-mc" data-k="${f.key}" value="${escHtml(o.v)}" ${selSet.has(o.v)?'checked':''} style="width:17px;height:17px;accent-color:var(--gold);"><span>${escHtml(o.t)}</span></label>`).join(''):'<div style="font-size:12px;color:var(--sub);padding:8px 0;">暂无可选项</div>'}</div></div>`;
      }
      return `<div class="form-row"><label class="form-lbl">${escHtml(f.label)}</label><input class="inp fm-f" data-k="${f.key}" type="${f.type||'text'}" value="${escHtml(f.value??'')}" placeholder="${escHtml(f.placeholder||'')}"></div>`;
    }).join('');
    formCb=onSubmit;$('formMask').classList.add('show');
    const firstInp=body.querySelector('input.fm-f,textarea.fm-f');if(firstInp)setTimeout(()=>firstInp.focus(),40);
  }
  $('formCancel').onclick=()=>{$('formMask').classList.remove('show');formCb=null;};
  $('formOk').onclick=()=>{
    const body=$('formBody'),res={};
    body.querySelectorAll('.fm-f').forEach(el=>res[el.dataset.k]=el.value);
    const mcKeys=new Set();body.querySelectorAll('.fm-mc').forEach(el=>mcKeys.add(el.dataset.k));
    mcKeys.forEach(k=>{res[k]=Array.from(body.querySelectorAll(`.fm-mc[data-k="${k}"]:checked`)).map(el=>el.value);});
    $('formMask').classList.remove('show');const cb=formCb;formCb=null;if(cb)cb(res);
  };

  function openEditModal(title,initText,cb,bigMode){
    $('editTitle').textContent=title||'编辑内容';$('editTa').value=String(initText||'');editCb=cb;
    $('editMask').classList.toggle('big-edit',!!bigMode);
    $('editMask').classList.add('show');setTimeout(()=>$('editTa').focus(),40);
  }
  $('editCancel').onclick=()=>{$('editMask').classList.remove('show','big-edit');editCb=null;};
  $('editSave').onclick=()=>{const val=$('editTa').value;$('editMask').classList.remove('show','big-edit');const cb=editCb;editCb=null;if(cb)cb(val);};

  function bindBigEdit(root,btnSel,taSel,title){
    const btn=root.querySelector(btnSel),ta=root.querySelector(taSel);
    if(!btn||!ta)return;
    btn.onclick=()=>openEditModal(title,ta.value,nv=>{ta.value=nv;ta.dispatchEvent(new Event('input'));},true);
  }

  function setDrawerHead(title,backFn){$('storyDrawerTitle').textContent=title;drawerBackFn=backFn||null;$('drawerBackBtn').style.display=backFn?'inline-block':'none';$('storyDrawer').classList.add('show');}
  $('drawerBackBtn').onclick=()=>{if(drawerBackFn)drawerBackFn();};
  $('closeStoryDrawer').onclick=()=>{$('storyDrawer').classList.remove('show');drawerBackFn=null;};

  function openImgView(src){if(!src)return;$('imgViewSrc').src=src;$('imgViewDl').href=src;$('imgViewMask').classList.add('show');}
  $('imgViewClose').onclick=()=>$('imgViewMask').classList.remove('show');
  $('imgViewMask').onclick=e=>{if(e.target===$('imgViewMask'))$('imgViewMask').classList.remove('show');};

  function pickImage(cb,maxDim){imgCb=cb;imgResize=maxDim||0;$('imgIn').value='';$('imgIn').click();}
  function resizeDataUrl(dataUrl,maxDim,done){
    if(!maxDim||!String(dataUrl||'').startsWith('data:image')){done(dataUrl);return;}
    const img=new Image();
    img.onload=()=>{let w=img.width,h=img.height;if(w>maxDim||h>maxDim){const sc=maxDim/Math.max(w,h);w=Math.round(w*sc);h=Math.round(h*sc);}const cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(img,0,0,w,h);try{done(cv.toDataURL('image/jpeg',0.84));}catch(_){done(dataUrl);}};
    img.onerror=()=>done(dataUrl);img.src=dataUrl;
  }

  async function smartFetch(url,opts={},forceProxy=false){
    const doProxy=()=>fetch('/api/proxy',{
      method:'POST',
      signal:opts.signal,
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({url,method:opts.method||'POST',headers:opts.headers||{},body:opts.body})
    });
    if(forceProxy)return doProxy();
    try{return await fetch(url,opts);}catch(err){if(err?.name==='AbortError')throw err;return doProxy();}
  }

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
      const ph=getPhoneSess();
      if(d.act==='getWallet')reply({bal:S.wallet.bal,tx:(S.wallet.tx||[]).slice(0,30)});
      else if(d.act==='transfer'){
        const amt=Number(d.payload?.amount)||0,tt=String(d.payload?.title||'软件交易').trim();
        S.wallet.bal+=amt;S.wallet.tx.unshift({t:tt,a:amt,time:'刚刚'});saveState(true);
        reply({ok:true,bal:S.wallet.bal});toast(`财富支付：${tt} (${amt>0?'+':''}${amt})`);
      }else if(d.act==='getStats')reply(JSON.parse(JSON.stringify(ph.charStats||{})));
      else if(d.act==='getContext')reply({owner:S.owner.name,sessionTitle:ph.title,location:ph.curLoc||null,contacts:S.contacts.map(x=>x.name)});
      else if(d.act==='sendStory'){
        const tx=String(d.payload?.text||'').trim();if(!tx){reply(null,'内容为空');return;}
        reply({ok:true});sendChoiceDirect(tx);
      }else if(d.act==='toast'){toast(String(d.payload?.text||''));reply({ok:true});}
      else if(d.act==='notifyNow'){if(!window.StoryPush)throw new Error('云端推送插件未加载');reply(await window.StoryPush.notifyNow(d.payload?.title,d.payload?.body));}
      else if(d.act==='scheduleEvent'){if(!window.StoryPush)throw new Error('云端推送插件未加载');reply(await window.StoryPush.scheduleEvent(d.payload));}
      else if(d.act==='listEvents'){if(!window.StoryPush)throw new Error('云端推送插件未加载');reply(await window.StoryPush.listEvents(d.payload?.appId));}
      else if(d.act==='delEvent'){if(!window.StoryPush)throw new Error('云端推送插件未加载');reply(await window.StoryPush.delEvent(d.payload?.id));}
      else reply(null,'未知桥梁接口');
    }catch(err){reply(null,err.message);}
  });

  function queueMcpConfirm(item){mcpConfirmQueue.push(item);if(!mcpSecCur)showNextMcpConfirm();}
  function showNextMcpConfirm(){
    if(!mcpConfirmQueue.length){mcpSecCur=null;$('mcpSecMask').classList.remove('show');return;}
    mcpSecCur=mcpConfirmQueue.shift();
    $('mcpSecTitle').textContent=mcpSecCur.title||'后台写入安全确认';
    $('mcpSecBody').innerHTML=mcpSecCur.html||'';
    const pb=$('mcpSecPrev');
    if(mcpSecCur.previewCode){pb.style.display='block';pb.onclick=()=>openHtmlPreview(injectBridgeHtml(mcpSecCur.previewCode));}
    else pb.style.display='none';
    $('mcpSecMask').classList.add('show');
  }
  $('mcpSecDeny').onclick=()=>{toast('已拦截该次后台写入');showNextMcpConfirm();};
  $('mcpSecOk').onclick=()=>{try{if(mcpSecCur&&mcpSecCur.onConfirm)mcpSecCur.onConfirm();}catch(e){alertBox('写入失败',e.message);}showNextMcpConfirm();};

  const getActiveRegionsForSess=sess=>(S.mapRegions||[]).filter(r=>(sess?.boundRegionIds||[]).includes(r.id));
  const getActiveStatsForSess=sess=>(S.statDefs||[]).filter(x=>(sess?.boundStatIds||[]).includes(x.id));

  function renderTopLoc(){const sess=getCurSess(),loc=sess.curLoc;$('btnStoryMap').classList.toggle('loc-on',!!(loc&&loc.placeName));$('topLocName').textContent=(loc&&loc.placeName)?loc.placeName:'';}
  function openMapModal(){
    const sess=getCurSess(),regs=getActiveRegionsForSess(sess),grid=$('mapGrid'),pager=$('mapPager'),cur=sess.curLoc;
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
      grid.querySelectorAll('.map-place').forEach(el=>el.onclick=()=>{const pl=reg.places.find(x=>x.id===el.dataset.pid);if(!pl)return;sess.curLoc={regionId:reg.id,regionName:reg.name,placeId:pl.id,placeName:pl.name,desc:pl.desc||''};saveState(true);renderTopLoc();$('mapMask').classList.remove('show');toast(`已前往：${reg.name} · ${pl.name}`);});
    }
    $('mapMask').classList.add('show');
  }
  $('btnStoryMap').onclick=openMapModal;$('mapCloseBtn').onclick=()=>$('mapMask').classList.remove('show');
  $('mapMask').onclick=e=>{if(e.target===$('mapMask'))$('mapMask').classList.remove('show');};
  $('mapPrevBtn').onclick=()=>{mapPageIdx--;openMapModal();};$('mapNextBtn').onclick=()=>{mapPageIdx++;openMapModal();};
  $('mapClearLoc').onclick=()=>{getCurSess().curLoc=null;saveState(true);renderTopLoc();openMapModal();toast('已清除定位');};
  $('mapManageBtn').onclick=()=>{$('mapMask').classList.remove('show');openBackendMap();};

  function renderStoryAttachBar(){
    const bar=$('storyAttachBar');
    if(!storyDraftAtts.length){bar.classList.remove('show');bar.innerHTML='';return;}
    bar.classList.add('show');
    bar.innerHTML=storyDraftAtts.map((a,i)=>{const sz=fmtSize(a.size||(a.text?new Blob([a.text]).size:0));return a.type==='image'?`<div class="att-chip"><img src="${a.data}" alt=""><span>${escHtml(a.name||'图片')}${sz?` (${sz})`:''}</span><button class="att-rm" data-i="${i}">×</button></div>`:`<div class="att-chip">${ic('file',13)}<span>${escHtml(a.name)}${sz?` (${sz})`:''}</span><button class="att-rm" data-i="${i}">×</button></div>`;}).join('');
    bar.querySelectorAll('.att-rm').forEach(b=>b.onclick=()=>{storyDraftAtts.splice(Number(b.dataset.i),1);renderStoryAttachBar();});
  }
  $('btnStoryAttach').onclick=()=>{$('storyAttIn').value='';$('storyAttIn').click();};
  $('storyAttIn').onchange=e=>{
    const fs=Array.from(e.target.files||[]);if(!fs.length)return;
    fs.forEach(f=>{
      const r=new FileReader();
      if((f.type||'').startsWith('image/')||/\.(png|jpe?g|webp|gif|bmp)$/i.test(f.name)){r.onload=ev=>resizeDataUrl(ev.target.result,1024,d=>{storyDraftAtts.push({type:'image',name:f.name,size:f.size||0,data:d});renderStoryAttachBar();});r.readAsDataURL(f);}
      else{r.onload=ev=>{const txt=String(ev.target.result||'').slice(0,2000000);storyDraftAtts.push({type:'file',name:f.name,size:f.size||new Blob([txt]).size,text:txt});renderStoryAttachBar();};r.readAsText(f,'utf-8');}
    });
  };

  let navFabTimer=null,progScrollUntil=0,userAtBottom=true,lastTouchY=0;
  const feedEl=$('storyFeed');
  const isNearBottom=el=>(el.scrollHeight-el.scrollTop-el.clientHeight)<56;
  function setFeedScroll(val){progScrollUntil=Date.now()+180;feedEl.scrollTop=val;}
  function showNavFab(){
    const fab=$('storyNavFab');
    if(!fab||!getCurSess().messages.length)return;
    fab.classList.add('show');
    clearTimeout(navFabTimer);
    navFabTimer=setTimeout(()=>fab.classList.remove('show'),2000);
  }
  feedEl.addEventListener('touchstart',e=>{lastTouchY=e.touches[0]?.clientY||0;},{passive:true});
  feedEl.addEventListener('touchmove',e=>{const y=e.touches[0]?.clientY||0;if(y-lastTouchY>4)userAtBottom=false;lastTouchY=y;showNavFab();},{passive:true});
  feedEl.addEventListener('wheel',e=>{if(e.deltaY<0)userAtBottom=false;showNavFab();},{passive:true});
  feedEl.addEventListener('scroll',()=>{if(Date.now()<progScrollUntil)return;userAtBottom=isNearBottom(feedEl);showNavFab();},{passive:true});
  $('storyNavFab').addEventListener('click',showNavFab);

  function getStoryMsgEls(){return Array.from(feedEl.querySelectorAll('.s-msg'));}
  function getCurrentVisibleMsgIdx(){const els=getStoryMsgEls();if(!els.length)return -1;const fTop=feedEl.getBoundingClientRect().top+28;let best=0,bestDist=Infinity;els.forEach((el,i)=>{const dist=Math.abs(el.getBoundingClientRect().top-fTop);if(dist<bestDist){bestDist=dist;best=i;}});return best;}
  function scrollToMsgIdx(idx){const els=getStoryMsgEls();if(!els.length)return;els[Math.max(0,Math.min(els.length-1,idx))].scrollIntoView({behavior:'smooth',block:'start'});}
  $('navFirst').onclick=()=>{userAtBottom=false;scrollToMsgIdx(0);};
  $('navPrev').onclick=()=>{userAtBottom=false;const i=getCurrentVisibleMsgIdx();if(i>=0)scrollToMsgIdx(i-1);};
  $('navNext').onclick=()=>{const i=getCurrentVisibleMsgIdx();if(i>=0)scrollToMsgIdx(i+1);};
  $('navLast').onclick=()=>{userAtBottom=true;const els=getStoryMsgEls();if(els.length)els[els.length-1].scrollIntoView({behavior:'smooth',block:'end'});};

  function forkSessionAt(msgIdx){
    const cur=getCurSess();
    const sliced=JSON.parse(JSON.stringify((cur.messages||[]).slice(0,msgIdx+1)));
    sliced.forEach(m=>(m.swipes||[]).forEach(sw=>{sw.generating=false;}));
    const ns=makeSess(`${cur.title} · 分支#${msgIdx+1}`,cur);
    ns.messages=sliced;S.sessions.unshift(ns);S.activeSessionId=ns.id;saveState(true);
    syncQuickModelBar();syncSendBtn();renderTopLoc();renderStory(false);
    toast(`已从 #${msgIdx+1} 创建分支窗口：${ns.title}`);
  }

  function findCardByName(name){const n=String(name||'').trim().toLowerCase();if(!n)return null;return S.cards.find(k=>k.name.toLowerCase()===n)||S.cards.find(k=>k.name.toLowerCase().includes(n)||n.includes(k.name.toLowerCase())||(k.keys||[]).some(kw=>kw&&kw.toLowerCase()===n));}
  function getOrCreateCardForMemory(name){let k=findCardByName(name);if(!k){const nm=String(name||'').trim();if(!nm)return null;k={id:'cd_'+Date.now()+'_'+Math.floor(Math.random()*9999),name:nm,avImg:'',triggerMode:'keyword',keys:autoKeys(nm),description:'',personality:'',scenario:'',system_prompt:'',mes_example:'',first_mes:'',memories:[],boundId:null};S.cards.unshift(k);}if(!Array.isArray(k.memories))k.memories=[];return k;}
  function getCtAv(ct){if(!ct)return{img:'',txt:'?'};const k=ct.cardId?S.cards.find(x=>x.id===ct.cardId):findCardByName(ct.name);return{img:(k&&k.avImg)||ct.avImg||'',txt:ct.av||(ct.name||'?').slice(0,1)};}
  function getNameAv(name,fb){const k=findCardByName(name);if(k&&k.avImg)return{img:k.avImg,txt:fb||k.name.slice(0,1)};const ct=S.contacts.find(x=>x.name===name||x.name.includes(name)||name.includes(x.name.split(' ')[0]));if(ct){const a=getCtAv(ct);if(a.img)return a;}return{img:'',txt:fb||String(name||'?').slice(0,1)};}
  const avStyle=img=>img?`background-image:url(${img});`:'';

  async function copyText(str){try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(String(str||''));toast('已复制');return;}}catch(_){}const ta=document.createElement('textarea');ta.value=String(str||'');ta.style.cssText='position:fixed;top:-9999px;opacity:0;';document.body.appendChild(ta);ta.focus();ta.select();try{document.execCommand('copy');toast('已复制');}catch(_){toast('复制失败');}document.body.removeChild(ta);}
  function openHtmlPreview(code){curPreviewCode=String(code||'');$('htmlPrevFrame').srcdoc=curPreviewCode;$('htmlPrevMask').classList.add('show');}
  $('htmlPrevClose').onclick=()=>{$('htmlPrevMask').classList.remove('show');$('htmlPrevFrame').srcdoc='';};
  $('htmlPrevCopy').onclick=()=>copyText(curPreviewCode);
  function extractFirstHtmlCode(raw){const s=String(raw||''),m=s.match(/```(?:html|htm)\s*\n([\s\S]*?)```/i);if(m)return m[1].trim();const m2=s.match(/```\s*\n(\s*(?:<!doctype\s+html|<html)[\s\S]*?)```/i);if(m2)return m2[1].trim();if(/<!doctype\s+html|<html[\s>]/i.test(s))return s.trim();return '';}

  function applyUiTheme(){
    const u=S.uiTheme||DEFAULT_UI,r=document.documentElement.style,appBg=u.appBgColor||'#0b0c10',light=isLightHex(appBg);
    document.body.classList.toggle('light-ui',light);r.setProperty('--app-bg',appBg);r.setProperty('--bg-dark',appBg);
    const pBg=u.phoneBgImg?`url(${u.phoneBgImg})`:'';
    $('bg').style.backgroundImage=pBg||'var(--device-gradient)';$('lockCover').style.backgroundImage=pBg||'var(--device-gradient)';$('lockSec').style.backgroundImage=pBg||'var(--device-gradient)';
    const pTxt=(light&&!u.phoneBgImg&&(u.phoneTextColor||'#ffffff').toLowerCase()==='#ffffff')?'#3b2f2f':(u.phoneTextColor||'#ffffff');
    r.setProperty('--phone-txt',pTxt);r.setProperty('--phone-shadow',(u.phoneTextShadow===false||(light&&!u.phoneBgImg))?'none':'0 1px 5px rgba(0,0,0,.45)');
    const stBaseBg=u.stBgColor||appBg;r.setProperty('--st-bg',u.stBgImg?`url(${u.stBgImg}) center/cover no-repeat ${stBaseBg}`:stBaseBg);
    const fadePx=Math.max(0,Number(u.stTopFade??36));r.setProperty('--st-top-fade',fadePx+'px');feedEl.classList.toggle('has-fade',fadePx>0);
    const ba=Number(u.stBarAlpha??82);r.setProperty('--st-bar-grad',`linear-gradient(135deg,${hexRgba(u.stBarCol1||'#1e202a',ba)},${hexRgba(u.stBarCol2||'#14161e',ba)})`);r.setProperty('--st-bar-txt',u.stBarText||'#f2f3f7');
    const ua=Number(u.stUserAlpha??22),aa=Number(u.stAiAlpha??92);
    r.setProperty('--st-u-bg',ua<=0?'transparent':hexRgba(u.stUserColor,ua));r.setProperty('--st-u-blur',ua<=0?'none':'blur(8px)');r.setProperty('--st-u-bd',ua<=0?'transparent':'rgba(212,175,55,.28)');
    r.setProperty('--st-a-bg',aa<=0?'transparent':hexRgba(u.stAiColor,aa));r.setProperty('--st-a-blur',aa<=0?'none':'blur(8px)');r.setProperty('--st-a-bd',aa<=0?'transparent':'var(--b-light)');
    r.setProperty('--st-font',(Number(u.stFontSize)||14)+'px');r.setProperty('--st-text',u.stTextColor||'#eceef2');
    const wcBaseBg=u.wcBgColor||appBg;r.setProperty('--wc-bg',u.wcBgImg?`url(${u.wcBgImg}) center/cover no-repeat ${wcBaseBg}`:wcBaseBg);
    r.setProperty('--wc-bar-bg',hexRgba(u.wcBarColor||'#ffffff',u.wcBarAlpha??58));r.setProperty('--wc-bar-txt',u.wcBarText||'#1c2028');
    const wma=Number(u.wcMeAlpha??68),wta=Number(u.wcThAlpha??70);
    r.setProperty('--wc-me-bg',wma<=0?'transparent':hexRgba(u.wcMeColor||'#ebf8ff',wma));r.setProperty('--wc-me-blur',wma<=0?'none':'blur(16px) saturate(170%)');r.setProperty('--wc-me-txt',u.wcMeText||'#1a1e26');
    r.setProperty('--wc-th-bg',wta<=0?'transparent':hexRgba(u.wcThColor||'#ffffff',wta));r.setProperty('--wc-th-blur',wta<=0?'none':'blur(16px) saturate(170%)');r.setProperty('--wc-th-txt',u.wcThText||'#1a1e26');
    r.setProperty('--wc-mom-inp-bg',hexRgba(u.wcMomInpBg||'#ffffff',72));r.setProperty('--wc-mom-inp-txt',u.wcMomInpTxt||'#1a1e26');
    r.setProperty('--wc-mom-btn-bg',hexRgba(u.wcMomBtnBg||'#ffffff',82));r.setProperty('--wc-mom-btn-txt',u.wcMomBtnTxt||'#1c2028');
    r.setProperty('--wc-font',(Number(u.wcFontSize)||13.5)+'px');
    $('customStoryCss').textContent=u.stCustomCss||'';$('customWechatCss').textContent=u.wcCustomCss||'';
  }
  applyUiTheme();

  $('storyDrawerBody').addEventListener('scroll',()=>{const b=$('storyDrawerBody'),k=b.dataset.memKey;if(k)drawerScrollMem[k]=b.scrollTop;},{passive:true});

  function renderRichContent(raw){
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

  function extractJson(raw){
    const s=String(raw||'').trim(),f=s.match(/```(?:json)?\s*([\s\S]*?)```/i),c=f?f[1].trim():s;
    try{return JSON.parse(c);}catch(_){}
    const o=c.indexOf('{'),a=c.indexOf('[');let st=-1,ed=-1;
    if(a!==-1&&(o===-1||a<o)){st=a;ed=c.lastIndexOf(']');}else if(o!==-1){st=o;ed=c.lastIndexOf('}');}
    if(st!==-1&&ed>st)return JSON.parse(c.slice(st,ed+1));
    throw new Error('模型未返回有效 JSON');
  }

  function tick(){const d=new Date(),t=`${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`,days=['星期日','星期一','星期二','星期三','星期四','星期五','星期六'],dt=`${days[d.getDay()]} ${d.getMonth()+1}月${d.getDate()}日`;$('sbTime').textContent=$('cTime').textContent=$('wTime').textContent=t;$('cDate').textContent=dt;$('wDate').textContent=dt;}
  setInterval(tick,1000);tick();

  function updatePhoneUnread(){const b=$('phoneUnreadBadge');if(S.story.unreadPhone>0){b.textContent=S.story.unreadPhone;b.style.display='inline-block';}else b.style.display='none';}
  updatePhoneUnread();

  function syncQuickModelBar(){
    const sess=getCurSess(),prov=getSessStoryProv(sess),sel=$('quickModelSel');if(!prov)return;
    const ms=getProvActiveModels(prov),curM=ms.includes(sess.storyModel)?sess.storyModel:(ms.includes(prov.model)?prov.model:ms[0]);
    sess.storyModel=curM;sel.innerHTML=ms.map(m=>`<option value="${m}" ${m===curM?'selected':''}>${m}</option>`).join('');
  }
  syncQuickModelBar();
  $('quickModelSel').onchange=e=>{const sess=getCurSess(),prov=getSessStoryProv(sess);sess.storyModel=e.target.value;if(prov)prov.model=e.target.value;saveState(true);toast('当前模型：'+sess.storyModel);};

  function formatCardWithMemories(card){
    if(!card)return '';const p=[`【角色卡 · ${card.name}】`];
    if(card.description)p.push(`【设定】：\n${card.description}`);
    if(card.personality)p.push(`【性格】：\n${card.personality}`);
    if(card.scenario)p.push(`【背景】：\n${card.scenario}`);
    if(card.system_prompt)p.push(`【指令】：\n${card.system_prompt}`);
    if(card.mes_example)p.push(`【示例】：\n${card.mes_example}`);
    const ms=(card.memories||[]).filter(m=>m.enabled!==false&&m.text&&m.text.trim());
    if(ms.length)p.push(`【${card.name} 与用户的长期记忆】：\n`+ms.map((m,i)=>`${i+1}. ${m.text.trim()}`).join('\n'));
    return p.join('\n\n');
  }
  const getContactCardPrompt=ct=>{if(!ct)return '';if(ct.cardId){const k=S.cards.find(x=>x.id===ct.cardId);if(k)return formatCardWithMemories(k);}const k2=findCardByName(ct.name);if(k2)return formatCardWithMemories(k2);return ct.prompt||'';};

  function parseEntries(obj){
    if(!obj||typeof obj!=='object')return [];let raw=[];
    if(obj.data&&Array.isArray(obj.data.entries))raw=obj.data.entries;
    else if(obj.entries&&typeof obj.entries==='object')raw=Array.isArray(obj.entries)?obj.entries:Object.values(obj.entries);
    else if(obj.character_book?.entries){const e=obj.character_book.entries;raw=Array.isArray(e)?e:Object.values(e);}
    else if(obj.data?.character_book?.entries){const e=obj.data.character_book.entries;raw=Array.isArray(e)?e:Object.values(e);}
    else if(Array.isArray(obj))raw=obj;
    else{const seen=new Set();(function w(n){if(!n||typeof n!=='object'||seen.has(n))return;seen.add(n);if(Array.isArray(n)){n.forEach(w);return;}const tx=n.content??n.text??n.value??n.prompt??n.body;if(typeof tx==='string'&&('comment' in n||'key' in n||'keys' in n||'keywords' in n||'uid' in n||'order' in n||'priority' in n||'name' in n||'title' in n)){raw.push(n);return;}Object.values(n).forEach(w);})(obj);if(!raw.length&&typeof(obj.content??obj.text)==='string')raw=[obj];}
    const toBool=v=>v===true||v==='true'||v===1;
    return raw.filter(it=>it&&typeof it==='object').map((it,i)=>{
      const kr=it.key??it.keys??it.keywords??[],key=Array.isArray(kr)?kr.map(String):String(kr).split(/[,，]/).map(s=>s.trim()).filter(Boolean);
      const sr=it.keysecondary??it.secondary_keys??[],keysecondary=Array.isArray(sr)?sr.map(String):String(sr).split(/[,，]/).map(s=>s.trim()).filter(Boolean);
      const isConst=toBool(it.constant)||toBool(it.constantActive)||toBool(it.alwaysActive)||it.strategy==='constant'||it.mode==='constant';
      let pos=it.position!==undefined?it.position:0;const ps=String(pos).toUpperCase();
      if(ps==='BEFORE_SYSTEM_PROMPT'||ps==='BEFORE_CHAR')pos=0;else if(ps==='AFTER_SYSTEM_PROMPT'||ps==='AFTER_CHAR')pos=1;else if(ps.includes('DEPTH'))pos=4;
      return{uid:it.uid!==undefined?Number(it.uid):i,id:'e_'+Date.now()+'_'+i+'_'+Math.floor(Math.random()*99999),comment:String(it.comment||it.name||it.title||`条目 #${i+1}`),key,keysecondary,content:String(it.content??it.text??it.value??it.prompt??''),constant:isConst,selective:!!it.selective,order:Number(it.order??it.insertion_order??it.priority??100),position:pos,disable:it.disable!==undefined?!!it.disable:(it.enabled!==undefined?!it.enabled:false),probability:it.probability!==undefined?Number(it.probability):100,useProbability:it.useProbability!==undefined?!!it.useProbability:true,depth:Number(it.depth??it.injectDepth??4)};
    });
  }

  const msgPlainText=m=>{if(!m)return '';if(typeof m.content==='string')return m.content;if(Array.isArray(m.content))return m.content.filter(p=>p.type==='text').map(p=>p.text).join('\n');return '';};
  function toApiMsgs(rawList){
    const len=rawList.length;
    return rawList.map((m,idx)=>{
      if(Array.isArray(m.content))return{role:m.role,content:m.content};
      let txt=String(m.content||'');const atts=Array.isArray(m.attachments)?m.attachments:[],imgs=[];
      atts.forEach(a=>{if(a.type==='file'&&a.text)txt+=(txt?'\n\n':'')+`【附件文件：${a.name}】\n${a.text}`;else if(a.type==='image'&&a.data)imgs.push(a.data);});
      if(m.img)imgs.push(m.img);if(Array.isArray(m.imgs))m.imgs.forEach(u=>{if(u)imgs.push(u);});
      if(imgs.length&&(len-idx<=6))return{role:m.role,content:[{type:'text',text:txt||'请查看附件图片。'},...imgs.map(u=>({type:'image_url',image_url:{url:u}}))]};
      if(imgs.length)txt+=(txt?' ':'')+`[附带${imgs.length}张图片]`;
      return{role:m.role,content:txt};
    }).filter(m=>Array.isArray(m.content)?m.content.length>0:String(m.content||'').trim().length>0);
  }

  const getActiveBooksForSess=sess=>(S.worldBooks||[]).filter(bk=>(sess?.boundWbIds||[]).includes(bk.id));
  const getBoundCardsForSess=sess=>(S.cards||[]).filter(k=>(sess?.boundCardIds||[]).includes(k.id));
  function getMatchedCards(sess,msgs,extra){
    const cards=getBoundCardsForSess(sess),dp=sess?.wbScanDepth||6;
    const locTxt=sess?.curLoc?`${sess.curLoc.regionName} ${sess.curLoc.placeName} ${sess.curLoc.desc||''}`:'';
    const hay=((msgs||[]).slice(-dp).map(msgPlainText).join('\n')+'\n'+locTxt+'\n'+(extra||'')).toLowerCase();
    return cards.filter(k=>{if(k.triggerMode==='constant')return true;const ks=(k.keys&&k.keys.length)?k.keys:autoKeys(k.name);return ks.some(kw=>kw&&hay.includes(kw.toLowerCase()));});
  }
  function getMatchedWb(sess,sysPrompt,msgs,extra,det){
    const wbs=getActiveBooksForSess(sess),dp=sess?.wbScanDepth||6;
    const locTxt=sess?.curLoc?`${sess.curLoc.regionName} ${sess.curLoc.placeName} ${sess.curLoc.desc||''}`:'';
    const hay=((msgs||[]).slice(-dp).map(msgPlainText).join('\n')+'\n'+locTxt+'\n'+(extra||'')+'\n'+sysPrompt).toLowerCase();
    const out=[];
    wbs.forEach(bk=>{(bk.entries||[]).forEach(e=>{if(e.disable||!e.content.trim())return;if(!det&&e.useProbability&&e.probability<100&&Math.random()*100>e.probability)return;if(e.constant){out.push(e);return;}if((e.key||[]).some(k=>k&&hay.includes(k.toLowerCase())))out.push(e);});});
    out.sort((a,b)=>(Number(b.order)||0)-(Number(a.order)||0));return out;
  }
  function buildMessages(sysPrompt,msgs,extra,sess){
    const m=getMatchedWb(sess||getCurSess(),sysPrompt,msgs,extra,false);
    const bef=m.filter(e=>e.position===0||e.position===2||e.position==='before_char').map(e=>`[${e.comment}]\n${e.content}`);
    const aft=m.filter(e=>e.position===1||e.position===3||e.position==='after_char').map(e=>`[${e.comment}]\n${e.content}`);
    const dep=m.filter(e=>e.position===4||String(e.position).startsWith('at_depth'));
    const out=toApiMsgs((msgs||[]).filter(x=>x.role==='user'||x.role==='assistant'));
    dep.forEach(e=>{const r=e.position==='at_depth_user'?'user':(e.position==='at_depth_assistant'?'assistant':'system');if(r==='system')aft.push(`[${e.comment}]\n${e.content}`);else out.splice(Math.max(0,out.length-(parseInt(e.depth)||0)),0,{role:r,content:`[${e.comment}]\n${e.content}`});});
    const sysTxt=[...bef,sysPrompt,...aft].filter(Boolean).join('\n\n').trim();
    if(!out.length)out.push({role:'user',content:'继续'});
    return sysTxt?[{role:'system',content:sysTxt},...out]:out;
  }
  const apiUrl=(b,p)=>{b=String(b||'').trim().replace(/\/+$/,'');p=String(p||'').trim();if(!p.startsWith('/'))p='/'+p;if(b.endsWith('/v1')&&p.startsWith('/v1/'))p=p.slice(3);return b+p;};

  async function fetchModelsForProvider(base,key,vendor){
    base=String(base||'').trim().replace(/\/+$/,'');key=String(key||'').trim();
    if(!base||!key)throw new Error('请先填写 Base URL 和 API Key');
    const urls=base.endsWith('/v1')?[base+'/models']:[base+'/v1/models',base+'/models'];
    const hdrSets=vendor==='claude'?[{'x-api-key':key,'anthropic-version':'2023-06-01'},{'Authorization':`Bearer ${key}`}]:[{'Authorization':`Bearer ${key}`}];
    let err='';
    for(const u of urls){for(const hdr of hdrSets){try{const r=await smartFetch(u,{method:'GET',headers:hdr},vendor==='claude');if(r.ok){const d=await r.json(),ls=(d.data||d.models||[]).map(x=>typeof x==='string'?x:(x.id||x.name)).filter(Boolean);if(ls.length)return ls;}else err='HTTP '+r.status;}catch(e){err=e.message;}}}
    throw new Error(err||'未拉取到模型列表');
  }

  function convertToClaudePayload(payload,model,temp,topP,stream,useCache=true){
    const sysParts=[],msgs=[];
    payload.forEach(m=>{
      if(m.role==='system'){sysParts.push(typeof m.content==='string'?m.content:msgPlainText(m));return;}
      const role=m.role==='assistant'?'assistant':'user';let content=m.content;
      if(Array.isArray(content))content=content.map(p=>{if(p.type==='text')return{type:'text',text:p.text||''};if(p.type==='image_url'&&p.image_url?.url){const mt=p.image_url.url.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);if(mt)return{type:'image',source:{type:'base64',media_type:mt[1],data:mt[2]}};}return null;}).filter(Boolean);
      if(msgs.length&&msgs[msgs.length-1].role===role){
        const prev=msgs[msgs.length-1];
        if(typeof prev.content==='string'&&typeof content==='string')prev.content+='\n\n'+content;
        else prev.content=[...(Array.isArray(prev.content)?prev.content:[{type:'text',text:String(prev.content)}]),...(Array.isArray(content)?content:[{type:'text',text:String(content)}])];
      }else msgs.push({role,content});
    });
    if(!msgs.length||msgs[0].role!=='user')msgs.unshift({role:'user',content:'继续'});
    const safeTemp=Number.isFinite(Number(temp))?Math.min(1,Math.max(0,Number(temp))):1;
    const sysStr=sysParts.filter(Boolean).join('\n\n').trim();
    const systemField=useCache&&sysStr?[{type:'text',text:sysStr,cache_control:{type:'ephemeral'}}]:sysStr;
    if(useCache&&msgs.length>=3){
      const bpIdx=msgs.length-2,m=msgs[bpIdx];
      if(typeof m.content==='string')m.content=[{type:'text',text:m.content,cache_control:{type:'ephemeral'}}];
      else if(Array.isArray(m.content)&&m.content.length)m.content[m.content.length-1]={...m.content[m.content.length-1],cache_control:{type:'ephemeral'}};
    }
    return{model,max_tokens:8192,system:systemField,messages:msgs,temperature:safeTemp,stream:!!stream};
  }

  async function callPhoneLLM(sysPrompt,msgs,extra){
    if(!S.api.enabled)throw new Error('手机 API 未启用');
    if(!S.api.key.trim())throw new Error('请先在手机【设置 -> 手机 API】填写 Key');
    const r=await smartFetch(apiUrl(S.api.base,S.api.path),{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${S.api.key.trim()}`},body:JSON.stringify({model:S.api.model,messages:buildMessages(sysPrompt,msgs,extra,getPhoneSess())})});
    if(!r.ok){const tx=await r.text().catch(()=>'');throw new Error(`HTTP ${r.status}: ${tx.slice(0,120)}`);}
    const d=await r.json(),out=d?.choices?.[0]?.message?.content;if(!out)throw new Error('返回为空');return out;
  }

  function buildMcpPrompt(sess){
    if(!S.mcp?.enabled||sess?.mcpEnabled===false)return '';
    const isPh=sess.id===S.phoneLinkedSessionId,lines=[];
    BUILTIN_MCP_DEFS.forEach(d=>{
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

  async function callExternalMcpRpc(srv,method,params){
    const headers={'Content-Type':'application/json','Accept':'application/json, text/event-stream'};
    if(srv.auth&&srv.auth.trim())headers['Authorization']=srv.auth.trim().startsWith('Bearer ')?srv.auth.trim():`Bearer ${srv.auth.trim()}`;
    const r=await smartFetch(srv.url.trim(),{method:'POST',headers,body:JSON.stringify({jsonrpc:'2.0',id:Date.now(),method,params:params||{}})});
    const txt=await r.text();if(!r.ok)throw new Error(`HTTP ${r.status}: ${txt.slice(0,120)}`);
    if(txt.trim().startsWith('data:')){const m=txt.match(/data:\s*(\{[\s\S]*?\})\s*(?:\n|$)/);if(m)return JSON.parse(m[1]);}
    return JSON.parse(txt);
  }

  function executeMcpCalls(calls,sess){
    if(!calls.length)return;
    const isPh=sess&&sess.id===S.phoneLinkedSessionId,logs=[];
    calls.forEach(({name,args})=>{
      if(name==='save_worldbook'&&S.mcp.builtin?.save_worldbook){
        const bName=String(args.book_name||args.name||'AI编写世界书').trim(),mode=String(args.mode||'append').toLowerCase(),es=parseEntries({entries:args.entries||args.items||[]});
        if(!es.length)return;
        const exist=S.worldBooks.find(b=>b.name===bName);
        queueMcpConfirm({
          title:'安全锁 · 保存后台世界书',
          html:`<div class="card" style="padding:10px;"><div><b>目标世界书：</b>${escHtml(bName)} ${exist?`<span style="color:var(--gold);">(${mode==='replace'?'覆盖已有':'追加至已有'})</span>`:'<span style="color:var(--ok);">(新建)</span>'}</div><div style="margin-top:4px;"><b>写入条目数：</b>${es.length} 条</div></div>${es.slice(0,8).map(e=>`<div style="padding:6px 8px;border-left:2px solid var(--gold);background:var(--glass-sub);border-radius:6px;margin-bottom:6px;"><b>${escHtml(e.comment)}</b> <small style="color:var(--gold);">${e.constant?'常驻':(e.key||[]).join(',')}</small><div style="font-size:11.5px;color:var(--sub);margin-top:2px;">${escHtml(e.content.slice(0,120))}${e.content.length>120?'...':''}</div></div>`).join('')}${es.length>8?`<div style="font-size:11px;color:var(--sub);">…其余 ${es.length-8} 条略</div>`:''}`,
          onConfirm:()=>{
            let bk=S.worldBooks.find(b=>b.name===bName);
            if(!bk){bk={id:'bk_'+Date.now()+'_'+Math.floor(Math.random()*999),name:bName,entries:es};S.worldBooks.unshift(bk);}
            else if(mode==='replace'){bk.entries=es;}
            else{es.forEach(ne=>{const idx=bk.entries.findIndex(x=>x.comment===ne.comment);if(idx>=0)bk.entries[idx]=ne;else bk.entries.push(ne);});}
            if(sess&&!sess.boundWbIds.includes(bk.id))sess.boundWbIds.push(bk.id);
            saveState(true);toast(`世界书【${bName}】已保存入库（${bk.entries.length}条）`);
          }
        });
      }else if(name==='save_character_card'&&S.mcp.builtin?.save_character_card){
        const nm=String(args.name||'').trim();if(!nm)return;
        const exist=S.cards.find(k=>k.name===nm);
        queueMcpConfirm({
          title:'安全锁 · 保存后台角色卡',
          html:`<div class="card" style="padding:10px;"><div><b>角色名称：</b>${escHtml(nm)} ${exist?'<span style="color:var(--gold);">(更新已有)</span>':'<span style="color:var(--ok);">(新建)</span>'}</div><div style="font-size:11.5px;color:var(--sub);margin-top:4px;">触发模式：${args.triggerMode==='constant'?'常驻':'关键词'} · ${escHtml((Array.isArray(args.keys)?args.keys:autoKeys(nm)).join(', '))}</div></div>`,
          onConfirm:()=>{
            let k=S.cards.find(x=>x.name===nm);
            const ks=Array.isArray(args.keys)&&args.keys.length?args.keys.map(String):autoKeys(nm);
            if(!k){k={id:'cd_'+Date.now()+'_'+Math.floor(Math.random()*999),name:nm,avImg:'',triggerMode:args.triggerMode==='constant'?'constant':'keyword',keys:ks,description:String(args.description||''),personality:String(args.personality||''),scenario:String(args.scenario||''),system_prompt:String(args.system_prompt||''),mes_example:String(args.mes_example||''),first_mes:String(args.first_mes||''),memories:[],boundId:null};S.cards.unshift(k);}
            else{if(args.triggerMode)k.triggerMode=args.triggerMode==='constant'?'constant':'keyword';if(args.keys&&args.keys.length)k.keys=ks;['description','personality','scenario','system_prompt','mes_example','first_mes'].forEach(f=>{if(args[f]!==undefined&&String(args[f]).trim())k[f]=String(args[f]).trim();});}
            if(sess&&!sess.boundCardIds.includes(k.id))sess.boundCardIds.push(k.id);
            saveState(true);toast(`角色卡【${nm}】已保存入库`);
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
            normRegs.forEach(nr=>{
              let reg=S.mapRegions.find(r=>r.name===nr.rName);
              const mkPls=nr.pls.map((p,idx)=>({id:'pl_'+Date.now()+'_'+idx+'_'+Math.floor(Math.random()*999),name:p.name,desc:p.desc||''}));
              if(!reg){reg={id:'reg_'+Date.now()+'_'+Math.floor(Math.random()*999),name:nr.rName,places:mkPls};S.mapRegions.push(reg);}
              else if(nr.mode==='replace')reg.places=mkPls;
              else{reg.places=reg.places||[];mkPls.forEach(np=>{const idx=reg.places.findIndex(x=>x.name===np.name);if(idx>=0)reg.places[idx].desc=np.desc||reg.places[idx].desc;else reg.places.push(np);});}
              if(sess&&!sess.boundRegionIds.includes(reg.id))sess.boundRegionIds.push(reg.id);
            });
            saveState(true);toast('地图地区库已保存');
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
            if(mode==='replace'){const nextDefs=list.map((st,i)=>({id:'st_'+Date.now()+'_'+i,name:st.name,max:st.max,desc:st.desc}));S.statDefs=nextDefs;if(sess)sess.boundStatIds=nextDefs.map(x=>x.id);}
            else list.forEach((st,i)=>{let ex=S.statDefs.find(x=>x.name===st.name);if(ex){ex.max=st.max;if(st.desc)ex.desc=st.desc;}else{ex={id:'st_'+Date.now()+'_'+i,name:st.name,max:st.max,desc:st.desc};S.statDefs.push(ex);}if(sess&&!sess.boundStatIds.includes(ex.id))sess.boundStatIds.push(ex.id);});
            saveState(true);toast('角色数值维度库已更新');
          }
        });
      }else if(name==='save_phone_app'&&S.mcp.builtin?.save_phone_app){
        const appName=String(args.name||args.title||'新软件').trim().slice(0,10),appId=String(args.id||'app_'+Date.now()).trim().replace(/[^a-zA-Z0-9_-]/g,'')||('app_'+Date.now()),appIcon=String(args.icon||appName.slice(0,1)||'A').trim().slice(0,2),appHtml=String(args.html||args.code||'').trim();
        if(!appHtml)return;
        queueMcpConfirm({
          title:'安全锁 · 安装/更新小手机软件',
          previewCode:appHtml,
          html:`<div class="card" style="padding:10px;"><b>${escHtml(appName)}</b> (ID: ${escHtml(appId)} · ${appHtml.length}字)</div>`,
          onConfirm:()=>{
            const ex=S.customApps.find(a=>a.id===appId||a.name===appName);
            if(ex){ex.name=appName;ex.icon=appIcon;ex.html=appHtml;ex.updatedAt=Date.now();}
            else S.customApps.push({id:appId,name:appName,icon:appIcon,html:appHtml,updatedAt:Date.now()});
            saveState(true);renderPhoneHome();toast(`小手机软件【${appName}】已安装`);
          }
        });
      }else if(isPh&&S.mcp.builtin?.[name]){
        if(name==='send_wechat_msg'){const ct=findOrCreateCt(args.from||args.name||'未知'),tx=cleanWxText(args.text||args.msg||'');if(ct&&tx){S.chats[ct.id]=S.chats[ct.id]||[];S.chats[ct.id].push({from:'them',text:tx,ts:Date.now()});ct.last=tx;S.story.unreadPhone++;updatePhoneUnread();showWxBanner(ct,tx,false);logs.push(`微信(${ct.name.split(' ')[0]})`);}}
        else if(name==='make_voice_call'){const ct=findOrCreateCt(args.from||args.name||'未知'),tx=String(args.text||'喂？').trim();if(ct){showIncomingCall(ct,tx);logs.push(`来电(${ct.name.split(' ')[0]})`);}}
        else if(name==='post_moment'){const au=String(args.author||args.from||'好友').trim(),tx=String(args.text||args.content||'').trim();if(tx){S.moments.unshift({id:Date.now()+Math.floor(Math.random()*99),author:au,av:au.slice(0,1),isUser:false,time:'刚刚',text:tx,likes:1,liked:false,cmts:[]});logs.push(`朋友圈(${au})`);}}
        else if(name==='add_todo'){const tx=String(args.text||args.content||'').trim();if(tx){S.todos.unshift({id:Date.now()+Math.floor(Math.random()*99),text:tx,done:false});logs.push('备忘录');}}
        else if(name==='wallet_transfer'){const amt=Number(args.amount)||0,tt=String(args.title||args.note||'剧情转账').trim();if(amt!==0){S.wallet.bal+=amt;S.wallet.tx.unshift({t:tt,a:amt,time:'刚刚'});logs.push(`财富支付(${amt>0?'+':''}${amt})`);}}
        else if(name==='write_diary'){const au=String(args.author||args.from||'角色').trim(),tt=String(args.title||'今日心事').trim(),tx=String(args.text||args.content||'').trim();if(tx){const d=new Date();S.diaries.unshift({author:au,date:`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`,title:tt,text:tx});logs.push(`日记(${au})`);}}
      }else if(name.includes('::')){
        const [sid,tname]=name.split('::'),srv=(S.mcp.servers||[]).find(x=>x.id===sid&&x.enabled);
        if(srv){logs.push(`MCP:${tname}`);callExternalMcpRpc(srv,'tools/call',{name:tname,arguments:args||{}}).then(()=>toast(`外部 MCP [${tname}] 执行成功`)).catch(e=>toast(`MCP [${tname}] 失败: ${e.message.slice(0,26)}`));}
      }
    });
    if(logs.length)toast(`MCP 已调用：${logs.join(' / ')}`);
  }

  async function generateTurnImage(msgIdx){
    if(imgGenBusy){toast('正在生图中...');return;}
    const sess=getCurSess(),ip=getSessImgProv(sess),sp=getSessStoryProv(sess);
    if(!sess.imgEnabled){alertBox('本窗口未开启生图','请点右上角「当前窗口设置」开启生图功能并选择生图线路。');return;}
    const key=(ip?.key||'').trim()||(sp?.key||'').trim(),model=sess.imgModel||ip?.model||'dall-e-3';
    if(!ip||!key){alertBox('缺少生图 API Key','请在「后台全局设置 -> 生图 API 线路」填写 Key。');return;}
    const m=sess.messages[msgIdx],sw=m?.swipes?.[m.swipeIdx||0];if(!sw)return;
    imgGenBusy=true;toast('正在读取本轮剧情生成竖屏画面...');
    try{
      const sceneTxt=String(sw.text||m.content||'').slice(0,2200),appHints=[];
      (sw.charCards||[]).forEach(cc=>{const k=findCardByName(cc.name);if(k&&k.description)appHints.push(`${k.name}外貌：${k.description.slice(0,220)}`);});
      if(!appHints.length)S.cards.forEach(k=>{if(sceneTxt.includes(k.name)||sceneTxt.includes(k.name.slice(0,2)))appHints.push(`${k.name}外貌：${(k.description||'').slice(0,220)}`);});
      let finalPrompt='';
      if(sess.imgUsePromptLLM!==false&&sp&&sp.key.trim()&&sp.vendor!=='claude'){
        toast('按画面风格提炼并脱敏英文提示词...');
        const sysP=`你是专业AI视觉画面提示词师。请严格遵守用户的画面风格要求：${sess.imgSysPrompt||'cinematic composition'}。\n要求：\n1. 必须采用手机竖屏 9:16 构图（vertical 9:16 portrait）。\n2. 只描写可见的视觉元素：角色发型、发色、瞳色、表情、动作、服装材质、光影与环境背景。\n3. 严禁出现具体未成年年龄、初中小学生、teenager、child、minor 等容易触发审核的词汇，统一以年轻成年人（young adult）的视觉特征来描述。\n4. 直接输出一段 200~400 词的纯英文 Prompt，不要中文、不要前缀或解释。`;
        const prRes=await smartFetch(apiUrl(sp.base,sp.path),{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${sp.key.trim()}`},body:JSON.stringify({model:sess.storyModel||sp.model,temperature:0.7,messages:[{role:'system',content:sysP},{role:'user',content:`${appHints.length?'【角色外貌】\n'+appHints.join('\n')+'\n\n':''}【本轮剧情】\n${sceneTxt}`}]})});
        if(prRes.ok){const pd=await prRes.json();finalPrompt=(pd?.choices?.[0]?.message?.content||'').trim();}
      }
      if(!finalPrompt)finalPrompt=sceneTxt.slice(0,550);
      finalPrompt=`vertical 9:16 portrait aspect ratio, ${sess.imgSysPrompt?sess.imgSysPrompt.trim()+', ':''}${finalPrompt}`;
      toast(`调用 ${model} 生成竖屏画面...`);
      const url=apiUrl(ip.base,ip.path);let imgSrc='';
      if(ip.mode==='chat'){
        const r=await smartFetch(url,{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${key}`},body:JSON.stringify({model,messages:[{role:'user',content:`Generate a vertical 9:16 portrait image based on:\n${finalPrompt}`}]})});
        if(!r.ok){const tx=await r.text().catch(()=>'');throw new Error(`HTTP ${r.status}: ${tx.slice(0,150)}`);}
        const d=await r.json(),msg=d?.choices?.[0]?.message;
        if(msg?.images?.[0]?.image_url?.url)imgSrc=msg.images[0].image_url.url;
        else if(Array.isArray(msg?.content))for(const p of msg.content){if(p.image_url?.url){imgSrc=p.image_url.url;break;}if(p.inline_data?.data){imgSrc=`data:${p.inline_data.mime_type||'image/png'};base64,${p.inline_data.data}`;break;}}
        if(!imgSrc&&typeof msg?.content==='string'){const mdM=msg.content.match(/!\[[^\]]*\]\(([^)\s]+)\)/),b64M=msg.content.match(/data:image\/[a-zA-Z0-9+.-]+;base64,[A-Za-z0-9+/=]+/),urlM=msg.content.match(/https?:\/\/[^\s)"'<>]+/);imgSrc=mdM?mdM[1]:(b64M?b64M[0]:(urlM?urlM[0]:''));}
      }else{
        const r=await smartFetch(url,{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${key}`},body:JSON.stringify({model,prompt:finalPrompt,n:1,size:ip.size||'1024x1792'})});
        if(!r.ok){const tx=await r.text().catch(()=>'');throw new Error(`HTTP ${r.status}: ${tx.slice(0,150)}`);}
        const d=await r.json(),item=d?.data?.[0]||d?.images?.[0]||d;
        if(item?.b64_json)imgSrc=`data:image/png;base64,${item.b64_json}`;else if(item?.url)imgSrc=item.url;
      }
      if(!imgSrc)throw new Error('未解析到图片地址或 Base64');
      await new Promise(res=>resizeDataUrl(imgSrc,1440,finalSrc=>{sw.genImgs=Array.isArray(sw.genImgs)?sw.genImgs:[];sw.genImgs.push({src:finalSrc,videoUrl:'',videoId:'',prompt:finalPrompt,ts:Date.now()});saveState(true);if(S.activeSessionId===sess.id)renderStory(true);res();}));
      toast('竖屏剧情画面已生成');
    }catch(e){alertBox('生图失败',e.message);}finally{imgGenBusy=false;}
  }

  async function animateCgImage(msgIdx,giIdx){
    if(cgAnimBusy){toast('正在生成动态 CG，请稍候...');return;}
    const sess=getCurSess(),m=sess.messages[msgIdx],sw=m?.swipes?.[m.swipeIdx||0],gi=sw?.genImgs?.[giIdx];if(!gi||!gi.src)return;
    const cfg=S.cgApi||DEFAULT_CG_API(),key=(cfg.key||'').trim()||(S.mm?.key||'').trim();
    if(!key){alertBox('缺少 MiniMax API Key','请在「后台全局设置 -> 动态 CG (MiniMax)」填写 API Key。');return;}
    const base=(cfg.base||'[https://api.minimaxi.com](https://api.minimaxi.com)').trim().replace(/\/+$/,''),model=(cfg.model||'I2V-01-live').trim(),prompt=(cfg.sysPrompt||DEFAULT_CG_API().sysPrompt).trim();
    cgAnimBusy=true;toast(`正在提交 MiniMax (${model}) 动态化任务...`);
    try{
      const r1=await smartFetch(`${base}/v1/video_generation`,{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${key}`},body:JSON.stringify({model,first_frame_image:gi.src,prompt})});
      const d1=await r1.json();if(d1?.base_resp?.status_code&&d1.base_resp.status_code!==0)throw new Error(d1.base_resp.status_msg||'提交失败');
      const taskId=d1?.task_id;if(!taskId)throw new Error('未返回 task_id');
      toast('动态 CG 渲染中（约 30~90 秒）...');
      let fileId='';
      for(let t=0;t<45;t++){await new Promise(r=>setTimeout(r,5000));const rq=await smartFetch(`${base}/v1/query/video_generation?task_id=${encodeURIComponent(taskId)}`,{method:'GET',headers:{'Authorization':`Bearer ${key}`}});const dq=await rq.json();if(dq?.status==='Success'){fileId=dq.file_id;break;}if(dq?.status==='Fail'||dq?.status==='Failed')throw new Error(dq?.base_resp?.status_msg||'MiniMax 生成失败');}
      if(!fileId)throw new Error('轮询超时，请稍后重试');
      const rf=await smartFetch(`${base}/v1/files/retrieve?file_id=${encodeURIComponent(fileId)}`,{method:'GET',headers:{'Authorization':`Bearer ${key}`}});const df=await rf.json(),vUrl=df?.file?.download_url;
      if(!vUrl)throw new Error('未获取到动态 CG 下载地址');
      gi.videoUrl=vUrl;toast('正在将动态 CG 永久缓存至本地...');
      try{const vr=await fetch(vUrl);if(vr.ok){const blob=await vr.blob(),vid='vid_'+Date.now()+'_'+Math.floor(Math.random()*999);await mediaDB.put(vid,blob);blobUrlCache[vid]=URL.createObjectURL(blob);gi.videoId=vid;}}catch(_){}
      saveState(true);if(S.activeSessionId===sess.id)renderStory(true);toast(gi.videoId?'动态 CG 已永久缓存至本地':'动态 CG 已生成');
    }catch(e){alertBox('动态化失败',e.message);}finally{cgAnimBusy=false;}
  }

  function openStorySummaryDrawer(){
    const sess=getCurSess(),b=$('storyDrawerBody');
    b.dataset.memKey='';
    if(!Array.isArray(sess.longMemories))sess.longMemories=[];
    setDrawerHead(`剧情一键总结 · ${sess.title}`,null);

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

    b.querySelector('#sumAddMan').onclick=()=>openEditModal('手动添加长期记忆','',nv=>{if(nv.trim()){sess.longMemories.unshift({id:'lm_'+Date.now(),text:nv.trim(),enabled:true,ts:Date.now()});saveState(true);openStorySummaryDrawer();toast('已存入长期记忆');}},true);
    b.querySelectorAll('.lm-tg').forEach(el=>el.onchange=()=>{const m=sess.longMemories[Number(el.dataset.i)];if(m){m.enabled=el.checked;saveState(true);openStorySummaryDrawer();}});
    b.querySelectorAll('.lm-ed').forEach(btn=>btn.onclick=()=>{const m=sess.longMemories[Number(btn.dataset.i)];if(!m)return;openEditModal('修改长期记忆',m.text,nv=>{if(nv.trim()){m.text=nv.trim();saveState(true);openStorySummaryDrawer();toast('已修改');}},true);});
    b.querySelectorAll('.lm-dl').forEach(btn=>btn.onclick=()=>{sess.longMemories.splice(Number(btn.dataset.i),1);saveState(true);openStorySummaryDrawer();toast('已删除');});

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
          const r=await smartFetch(apiUrl(S.api.base,S.api.path),{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${S.api.key.trim()}`},body:JSON.stringify({model:S.api.model,temperature:0.4,messages:[{role:'system',content:sysPrompt},{role:'user',content:userMsg}]})});
          if(!r.ok){const tx=await r.text().catch(()=>'');throw new Error(`HTTP ${r.status}:${tx.slice(0,120)}`);}
          const d=await r.json();resText=d?.choices?.[0]?.message?.content||'';
        }else{
          const sp=getSessStoryProv(sess);
          if(!sp||!sp.key.trim())throw new Error('手机 API 与剧情 API 均未配置 Key');
          const isCl=sp.vendor==='claude';
          const u=apiUrl(sp.base,sp.path||(isCl?'/v1/messages':'/v1/chat/completions'));
          const hdr=isCl?{'Content-Type':'application/json','x-api-key':sp.key.trim(),'anthropic-version':'2023-06-01'}:{'Content-Type':'application/json','Authorization':`Bearer ${sp.key.trim()}`};
          const bd=isCl?{model:sess.storyModel||sp.model,max_tokens:4096,system:sysPrompt,messages:[{role:'user',content:userMsg}],temperature:0.4}:{model:sess.storyModel||sp.model,temperature:0.4,messages:[{role:'system',content:sysPrompt},{role:'user',content:userMsg}]};
          const r=await smartFetch(u,{method:'POST',headers:hdr,body:JSON.stringify(bd)},isCl);
          if(!r.ok)throw new Error('HTTP '+r.status);
          const d=await r.json();resText=isCl?(d?.content?.map(x=>x.text||'').join('')||''):(d?.choices?.[0]?.message?.content||'');
        }
        if(!resText.trim())throw new Error('模型返回为空');
        const tCard=target==='__long__'?null:S.cards.find(x=>x.id===target);
        openEditModal(tCard?`确认存入【${tCard.name}】角色记忆`:`确认存入长期记忆（已选 ${pickedRounds.length} 轮）`,resText.trim(),finalTxt=>{
          const tx=finalTxt.trim();if(!tx)return;
          if(tCard){tCard.memories=tCard.memories||[];tCard.memories.push({id:'m_'+Date.now(),text:tx,enabled:true});saveState(true);toast(`已存入【${tCard.name}】角色记忆`);}
          else{sess.longMemories.unshift({id:'lm_'+Date.now(),text:tx,enabled:true,ts:Date.now()});saveState(true);openStorySummaryDrawer();toast('已存入当前窗口长期记忆');}
        },true);
      }catch(e){alertBox('总结失败',e.message);}
    };
  }
  $('btnStorySummary').onclick=openStorySummaryDrawer;

  const STD_META_MAP={time:'时空节点',loc:'当前地点',location:'当前地点',profile:'角色档案',status:'当前状态',items:'随身物品',weather:'天气',money:'金钱',task:'当前目标',hp:'体力'};
  function normalizeStatusFields(sc){
    if(!sc)return [];
    if(Array.isArray(sc.fields)&&sc.fields.length)return sc.fields.filter(f=>f&&f.k&&String(f.v||'').trim());
    const out=[];
    Object.entries(sc).forEach(([k,v])=>{
      if(k==='choices'||k==='fields'||v===null||v===undefined)return;
      const val=typeof v==='object'?JSON.stringify(v):String(v).trim();
      if(val)out.push({k:STD_META_MAP[k]||k,v:val});
    });
    return out;
  }

  function stripMetaAndChoices(raw){
    let s=String(raw||''),statusCard=null,choices=[];
    s=s.replace(/<story_meta>([\s\S]*?)<\/story_meta>/gi,(_,inner)=>{
      try{
        const obj=extractJson(inner);
        if(obj&&typeof obj==='object'){
          if(Array.isArray(obj.choices))obj.choices.forEach(c=>{const t=cleanOptTxt(c);if(t&&!/^用户自定义$\vert{}^自定义$/i.test(t))choices.push(t);});
          const fields=[];
          Object.entries(obj).forEach(([k,v])=>{
            if(k==='choices'||v===null||v===undefined)return;
            const val=typeof v==='object'?JSON.stringify(v):String(v).trim();
            if(val)fields.push({k:STD_META_MAP[k]||k,v:val});
          });
          if(fields.length)statusCard={fields};
        }
      }catch(_){}
      return '';
    });
    s=s.replace(/```(?:text)?\s*\n?([\s\S]*?)```/gi,(full,inner)=>{
      const hasPanel=/【当前状态面板】|【时空节点】|【当前地点】/.test(inner);
      const hasOpts=/【当前行动选项】/.test(inner);
      if(!hasPanel&&!hasOpts)return full;
      if(hasPanel&&!statusCard){
        const headPart=inner.split(/【人际与羁绊档案】|【当前行动选项】/)[0];
        const fields=[];
        headPart.split('\n').forEach(ln=>{
          if(/【当前状态面板】|^={3,}|^-{3,}/.test(ln.trim()))return;
          ln.split(/[｜|]/).forEach(seg=>{
            const m=seg.match(/^\s*【?([^】：\n:]{1,16})】?\s*[：:]\s*(.+)$/);
            if(m&&m[2].trim())fields.push({k:m[1].trim(),v:m[2].trim()});
          });
        });
        if(fields.length)statusCard={fields};
      }
      if(hasOpts&&!choices.length){
        const re=/(?:^|\n)\s*([1-9])[.、．]\s*([^\n]+)/g;let m;
        while((m=re.exec(inner))!==null){const t=cleanOptTxt(m[2]);if(t&&!/^用户自定义$\vert{}^自定义$/i.test(t))choices.push(t);}
      }
      return '';
    });
    const tailRe=/(?:\n\s*(?:\*{3,}|-{3,}|={4,})\s*)*(?:\n\s*(?:\*{0,2}(?:请选择(?:接下来的)?行动|当前行动选项|接下来(?:你打算|你的行动)|行动选项|可选行动)[^\n]*\*{0,2}|【当前行动选项】[^\n]*))?\s*\n\s*1[.、．]\s+([^\n]+)(?:\s*\n\s*2[.、．]\s+([^\n]+))?(?:\s*\n\s*3[.、．]\s+([^\n]+))?(?:\s*\n\s*4[.、．]\s+[^\n]+)?\s*$/; const tm=s.match(tailRe); if(tm){ if(!choices.length)[tm[1],tm[2],tm[3]].forEach(x=>{const t=cleanOptTxt(x);if(t&&!/^用户自定义$\vert{}^自定义$/i.test(t))choices.push(t);});
      s=s.slice(0,tm.index);
    }
    s=s.replace(/(?:\n\s*(?:\*{3,}|-{3,}|={4,})\s*)+$/g,'').replace(/\n\s*\*{0,2}请选择(?:接下来的)?行动[：:]*\*{0,2}\s*$/,'').trim();
    return{text:s,statusCard,choices:choices.slice(0,3)};
  }

  function parseGalScript(raw,savedChoices){
    const stripped=stripMetaAndChoices(raw||'');
    const choices=(Array.isArray(savedChoices)&&savedChoices.length)?savedChoices.map(cleanOptTxt).filter(Boolean).slice(0,3):stripped.choices;
    let body=stripped.text.replace(/```[\s\S]*?```/g,'').replace(/<[^>]+>/g,'').trim();
    if(!body)body=String(raw||'').replace(/<[^>]+>/g,'').trim();
    const rawParas=body.split(/\n+/).map(x=>x.trim()).filter(x=>x&&!/^[\*\-=]{3,}$/.test(x)),paras=[];
    rawParas.forEach(p=>{if(p.length>150){const parts=p.match(/[^。！？!?]+[。！？!?]?/g)||[p];let buf='';parts.forEach(pt=>{if((buf+pt).length>110&&buf){paras.push(buf.trim());buf=pt;}else buf+=pt;});if(buf.trim())paras.push(buf.trim());}else paras.push(p);});
    return{paras:paras.length?paras:['（暂无剧情文本）'],choices};
  }
  function saveToCollections(cgImg,videoUrl,videoId,storyText,titleHint){
    const title=(titleHint||'').trim()||String(storyText||'').replace(/```[\s\S]*?```/g,'').replace(/<[^>]+>/g,'').trim().slice(0,22)||'珍藏 CG';
    if(S.collections.some(x=>x.src===cgImg&&x.videoId===videoId&&x.videoUrl===videoUrl&&x.storyText===storyText)){toast('已在小手机【收藏】中');return;}
    S.collections.unshift({id:'col_'+Date.now(),title,src:cgImg||'',videoUrl:videoUrl||'',videoId:videoId||'',storyText:storyText||'',ts:Date.now()});
    saveState(true);toast('已收藏至小手机「收藏」软件');
  }
  function sendChoiceDirect(actText){
    const tx=cleanOptTxt(actText);if(!tx)return;
    if(isSessBusy(getCurSess().id)){toast('当前窗口正在生成中，请先暂停');return;}
    if($('phoneOverlay').classList.contains('open'))closePhoneOverlay();
    $('storyInput').value=tx;$('btnStorySend').click();
  }
  async function openGalTheater(opts){
    const {src,videoUrl,videoId,storyText,choices,readOnly,title,hideChoices}=opts||{},parsed=parseGalScript(storyText||'',choices);
    const showCh=!hideChoices&&!readOnly;
    galState={src:src||'',videoUrl:videoUrl||'',videoId:videoId||'',storyText:storyText||'',title:title||'',readOnly:!!readOnly,hideChoices:!!hideChoices,paras:parsed.paras,choices:showCh?parsed.choices:[],idx:0};
    const imgEl=$('galBgImg'),vidEl=$('galBgVid');let playUrl='';
    if(galState.videoId)playUrl=await mediaDB.getUrl(galState.videoId);
    if(!playUrl&&galState.videoUrl)playUrl=galState.videoUrl;
    if(playUrl){imgEl.style.display='none';vidEl.poster=galState.src||'';vidEl.muted=true;vidEl.loop=true;vidEl.playsInline=true;vidEl.setAttribute('playsinline','');vidEl.setAttribute('webkit-playsinline','');vidEl.onerror=()=>{vidEl.style.display='none';imgEl.style.display='block';imgEl.src=galState.src;};vidEl.style.display='block';vidEl.src=playUrl;vidEl.play().catch(()=>{});}
    else{vidEl.pause();vidEl.src='';vidEl.style.display='none';imgEl.style.display='block';imgEl.src=galState.src;}
    $('galSaveCol').style.display=galState.readOnly?'none':'inline-flex';$('galSkip').textContent=(galState.readOnly||galState.hideChoices)?'跳至结尾':'跳至选项';
    renderGalStep();$('galMask').classList.add('show');
  }
  function closeGalTheater(){$('galMask').classList.remove('show');const vidEl=$('galBgVid');try{vidEl.pause();vidEl.src='';}catch(_){}galState=null;}
  function renderGalStep(){
    if(!galState)return;const {paras,idx,choices,readOnly,hideChoices}=galState;
    $('galText').textContent=paras[idx]\vert{}\vert{}'';$('galProg').textContent=`${idx+1} / ${paras.length}`;
    const isLast=idx>=paras.length-1;$('galHint').textContent=isLast?(readOnly?'已播放完毕':(hideChoices?'输入行动 ▾':'请选择行动 ▾')):'点击继续 ▾';
    const chBox=$('galChoices');
    if(isLast&&!readOnly){
      chBox.classList.add('show');
      const optBtns=hideChoices?'':choices.map((c,i)=>`<button class="gal-opt-btn" data-ci="${i}"><b>${i+1}.</b> ${escHtml(c)}</button>`).join('');
      chBox.innerHTML=`${optBtns}<div class="gal-custom-row"><input class="gal-custom-inp" id="galCustomInp" placeholder="输入你的自定义行动..."><button class="btn" id="galCustomGo" style="width:66px;padding:8px 0;">发送</button></div>`;
      const submitAct=act=>{const tx=cleanOptTxt(act);if(!tx)return;closeGalTheater();sendChoiceDirect(tx);};
      chBox.querySelectorAll('.gal-opt-btn').forEach(b=>b.onclick=e=>{e.stopPropagation();submitAct(choices[Number(b.dataset.ci)]);});
      chBox.querySelector('#galCustomGo').onclick=e=>{e.stopPropagation();submitAct(chBox.querySelector('#galCustomInp').value);};
      chBox.querySelector('#galCustomInp').onclick=e=>e.stopPropagation();
      chBox.querySelector('#galCustomInp').onkeydown=e=>{if(e.key==='Enter'){e.stopPropagation();submitAct(e.target.value);}};
    }else{chBox.classList.remove('show');chBox.innerHTML='';}
  }
  $('galClose').onclick=e=>{e.stopPropagation();closeGalTheater();};$('galSaveCol').onclick=e=>{e.stopPropagation();if(galState)saveToCollections(galState.src,galState.videoUrl,galState.videoId,galState.storyText,galState.title);};
  $('galSkip').onclick=e=>{e.stopPropagation();if(!galState)return;galState.idx=galState.paras.length-1;renderGalStep();};$('galStage').onclick=e=>{if(!galState||e.target.closest('.gal-choices'))return;if(galState.videoUrl||galState.videoId){const v=$('galBgVid');if(v&&v.paused)v.play().catch(()=>{});}if(galState.idx<galState.paras.length-1){galState.idx++;renderGalStep();}};

  function collectPhoneMem(sess){
    if(!sess||sess.id!==S.phoneLinkedSessionId)return '';
    const since=sess.lastSyncTs||0,b=[];
    S.contacts.forEach(ct=>{const ns=(S.chats[ct.id]||[]).filter(m=>m.ts&&m.ts>since&&!m.isCallEnd);if(ns.length)b.push(`与【${ct.name}】的最新微信/通话：\n`+ns.map(m=>`- ${m.from==='me'?S.owner.name:ct.name.split(' ')[0]}${m.isCall?'(通话)':(m.isVoiceReply?'(语音)':'')}: ${m.isSticker?'[表情包] ':(m.img?'[图片] ':'')}${m.text}`).join('\n'));});
    (S.groups||[]).forEach(g=>{const ns=(S.chats[g.id]||[]).filter(m=>m.ts&&m.ts>since&&!m.isCallEnd);if(ns.length)b.push(`群聊【${g.name}】最新记录：\n`+ns.map(m=>`- ${m.from==='me'?S.owner.name:(m.senderName||'群友')}: ${m.isSticker?'[表情包] ':(m.img?'[图片] ':'')}${m.text}`).join('\n'));});
    return b.length?`\n\n【手机端最新微信、群聊与通话同步记忆】：\n${b.join('\n')}`:'';
  }
  function findOrCreateCt(name){const cl=String(name||'').trim();if(!cl)return null;let ct=S.contacts.find(x=>x.name.includes(cl)||cl.includes(x.name.split(' ')[0]));if(!ct){const id='c_'+Date.now()+'_'+Math.floor(Math.random()*999),k=findCardByName(cl);ct={id,name:k?k.name:cl,av:cl.slice(0,1),voice:S.mm.voice,cardId:k?k.id:null,prompt:k?'':`你是${cl}。`,last:'',proactive:false,voiceReply:false,voiceLang:'zh'};S.contacts.unshift(ct);S.chats[id]=[];}return ct;}

  function showIncomingCall(ct,openingText){if(!ct)return;incomingCallData={ct,text:openingText};const av=getCtAv(ct),avEl=$('incallAv');avEl.style.backgroundImage=av.img?`url(${av.img})`:'';avEl.textContent=av.img?'':av.txt;$('incallName').textContent=ct.name;$('incallHint').textContent='邀请你进行微信语音通话...';$('incallMask').classList.add('show');} $('incallDecline').onclick=()=>{$('incallMask').classList.remove('show');if(!incomingCallData)return;const {ct}=incomingCallData;incomingCallData=null;S.chats[ct.id]=S.chats[ct.id]\vert{}\vert{}[];S.chats[ct.id].push({from:'me',text:'（已拒绝语音通话）',isCall:true,ts:Date.now()});S.chats[ct.id].push({isCallEnd:true,text:'语音通话已结束（未接听）',ts:Date.now()+1});ct.last='[已拒绝语音通话]';saveState(true);toast(`已挂断 ${ct.name.split(' ')[0]} 的来电`);};
  $('incallAccept').onclick=()=>{window.StoryWechat?.unlockAudio();$('incallMask').classList.remove('show');if(!incomingCallData)return;const {ct,text}=incomingCallData;incomingCallData=null;pendingIncomingCall={cid:ct.id,text};openPhoneOverlay();$('lockCover').classList.add('swiped');$('lockSec').classList.add('unlocked');openApp('wechat');};

  function showWxBanner(ct,text,isCall){if(!ct)return;bannerTarget={cid:ct.id,isCall:!!isCall};$('wxBannerIc').innerHTML=ic(isCall?'call':'chat',19);$('wxBannerTitle').textContent=isCall?`${ct.name.split(' ')[0]} 发来语音通话`:`${ct.name.split(' ')[0]} 发来微信`;$('wxBannerText').textContent=text;$('wxBanner').classList.add('show');clearTimeout(showWxBanner._t);showWxBanner._t=setTimeout(()=>$('wxBanner').classList.remove('show'),7000);}
  $('wxBanner').onclick=()=>{$('wxBanner').classList.remove('show');if(!bannerTarget)return;openPhoneOverlay();$('lockCover').classList.add('swiped');$('lockSec').classList.add('unlocked');openApp('wechat');setTimeout(()=>{const r=document.querySelector(`[data-cid="${bannerTarget.cid}"]`);if(r)r.click();},120);};

    function parseFallbackPanelCards(text,activeStats){
    const out=[],re=/▸\s*([^\n（(]+?)(?:[（(]([^）)\n]*)[）)])?\s*\n([\s\S]*?)(?=\n▸|\n```|\n={4,}|$)/g;let m;
    while((m=re.exec(text))!==null){
      const nm=m[1].trim(),role=(m[2]||'').trim(),blk=m[3],stats={};
      (activeStats||S.statDefs).forEach(sd=>{const sm=blk.match(new RegExp(sd.name+'[：:]\\s*([^\\n]+)'));if(sm){const line=sm[1].trim(),numM=line.match(/(-?\d+)\s*(?:\/\s*\d+)?/),dltM=line.match(/([+-]\d+)/),locked=/未解锁/.test(line),lblM=line.match(/[（(]([^）)]+)[）)]/);stats[sd.name]={val:locked?null:(numM?Number(numM[1]):0),delta:dltM?dltM[1]:'',label:locked?'未解锁':(lblM?lblM[1]:line.replace(/^\d+\/\d+\s*/,''))};}});
      const thM=blk.match(/(?:当前内心动态|内心动态|心声)[：:]\s*([\s\S]+?)(?=\n\s*[-▸]|$)/);
      if(nm)out.push({name:nm,role,stats,thought:thM?thM[1].trim():''});
    }
    return out;
  }

  function procStoryOutput(raw,sess,triggeredCards){
    let d=String(raw||''),msgTr=null,callTr=null,ok=sess&&sess.id===S.phoneLinkedSessionId,cards=[],memAdded=0,mcpCalls=[];
    const activeStats=getActiveStatsForSess(sess);
    d=d.replace(/<phone_msg\s+from=["']([^"']+)["']>([\s\S]*?)<\/phone_msg>/gi,(_,f,bd)=>{if(!ok)return '';const ct=findOrCreateCt(f),t=cleanWxText(bd);if(ct&&t){S.chats[ct.id]=S.chats[ct.id]||[];S.chats[ct.id].push({from:'them',text:t,ts:Date.now()});ct.last=t;S.story.unreadPhone++;msgTr={ct,t};}return '';});
    d=d.replace(/<phone_call\s+from=["']([^"']+)["']>([\s\S]*?)<\/phone_call>/gi,(_,f,bd)=>{if(!ok)return '';const ct=findOrCreateCt(f),t=bd.trim();if(ct&&t)callTr={ct,t};return '';});
    d=d.replace(/<mcp_call\s+name=["']([^"']+)["']>([\s\S]*?)<\/mcp_call>/gi,(_,nm,bd)=>{let args={};try{args=extractJson(bd);}catch(_){args={text:bd.trim()};}mcpCalls.push({name:String(nm||'').trim(),args});return '';});
    d=d.replace(/<char_cards>([\s\S]*?)<\/char_cards>/gi,(_,inner)=>{try{const arr=extractJson(inner);if(Array.isArray(arr))cards.push(...arr);else if(arr&&typeof arr==='object')cards.push(arr);}catch(_){}return '';});
    if(!cards.length)cards=parseFallbackPanelCards(d,activeStats);
    const metaOut=stripMetaAndChoices(d);d=metaOut.text;

    const finalCards=[];
    cards.forEach(it=>{
      if(!it||!it.name)return;
      const nm=String(it.name).trim(),st={},prev=sess.charStats[nm]?.stats||{},rawStats=it.stats||{};
      activeStats.forEach(sd=>{
        const cur=rawStats[sd.name]??it[sd.name];
        if(cur&&typeof cur==='object')st[sd.name]={val:cur.val===undefined?null:cur.val,delta:String(cur.delta||''),label:String(cur.label||'')};
        else if(typeof cur==='number')st[sd.name]={val:cur,delta:'',label:''};
        else if(typeof cur==='string')st[sd.name]={val:/未解锁/.test(cur)?null:(parseInt(cur)||0),delta:'',label:cur};
        else if(prev[sd.name])st[sd.name]={...prev[sd.name],delta:''};
      });
      Object.keys(rawStats).forEach(k=>{if(!st[k]&&rawStats[k]&&typeof rawStats[k]==='object')st[k]=rawStats[k];});
      const entry={name:nm,role:String(it.role||''),stats:st,thought:String(it.thought||it.inner||'').trim()};
      finalCards.push(entry);sess.charStats[nm]={role:entry.role,stats:st,thought:entry.thought,ts:Date.now()};
      const newMem=String(it.new_memory||it.memory||'').trim();
      if(newMem&&newMem.length>=4&&!/^(无|暂无|没有|null|none)$/i.test(newMem)){const card=getOrCreateCardForMemory(nm);if(card&&!card.memories.some(m=>m.text===newMem)){card.memories.push({id:'m_'+Date.now()+'_'+Math.floor(Math.random()*999),text:newMem,enabled:true,auto:true});memAdded++;}}
    });
    (triggeredCards||[]).forEach(k=>{
      if(!finalCards.some(x=>x.name===k.name||k.name.includes(x.name)||x.name.includes(k.name))){
        const ks=(k.keys&&k.keys.length)?k.keys:[k.name];
        if(ks.some(kw=>kw&&d.includes(kw))){const sv=sess.charStats[k.name];finalCards.push({name:k.name,role:sv?.role||'',stats:sv?.stats||{},thought:sv?.thought||'（本轮未单独输出心声）'});}
      }
    });
    if(mcpCalls.length)executeMcpCalls(mcpCalls,sess);
    if(memAdded>0)toast(`已自动收录 ${memAdded} 条角色记忆`);
    if(callTr)showIncomingCall(callTr.ct,callTr.t);
    else if(msgTr){updatePhoneUnread();showWxBanner(msgTr.ct,msgTr.t,false);}
    return{text:d.trim(),charCards:finalCards,statusCard:metaOut.statusCard,choices:metaOut.choices};
  }

  function openStatusCreamCard(sc){
    const fields=normalizeStatusFields(sc);if(!fields.length)return;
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
    const sess=sessCtx||getCurSess(),nm=String(entry?.name||'').trim();if(!nm)return;
    const card=findCardByName(nm),av=getNameAv(nm),box=$('creamCardBox');
    const saved=sess.charStats[nm]||(card&&sess.charStats[card.name])||{};
    const mergedStats={...(saved.stats||{}),...(entry.stats||{})};
    const activeDefs=getActiveStatsForSess(sess),allStatNames=[...new Set([...activeDefs.map(x=>x.name),...Object.keys(mergedStats)])];
    const statsHtml=allStatNames.map(sn=>{
      const def=S.statDefs.find(x=>x.name===sn)||{name:sn,max:300},st=mergedStats[sn]||{val:sn==='爱慕值'?null:0,delta:'',label:sn==='爱慕值'?'未解锁（好感满150解锁）':''};
      const isLocked=st.val===null||st.val===undefined||String(st.label||'').includes('未解锁'),numVal=isLocked?0:Math.max(0,Number(st.val)||0),pct=isLocked?0:Math.min(100,Math.round((numVal/(Number(def.max)||300))*100)),dlt=String(st.delta||'').trim(),isNeg=dlt.startsWith('-');
      return `<div class="cream-sbox" data-sn="${escHtml(sn)}" style="cursor:pointer;"><div class="cream-srow"><div><b style="color:#4a3726;">${escHtml(sn)}</b>${dlt?`<span class="cream-dlt ${isNeg?'neg':''}">${escHtml(dlt)}</span>`:''}</div><div style="display:flex;align-items:center;gap:6px;">${st.label?`<span class="cream-stag">${escHtml(st.label)}</span>`:''}<b style="color:#6d4f32;">${isLocked?'未解锁':`${numVal}/${def.max||300}`}</b></div></div><div class="cream-bar"><div class="cream-fill" style="width:${pct}%;"></div></div></div>`;
    }).join('');
    const mems=card&&Array.isArray(card.memories)?card.memories:[];
    const memHtml=mems.length?mems.map((m,idx)=>`<div class="cream-mem-it ${m.enabled===false?'off':''}"><input type="checkbox" class="cm-tg" data-i="${idx}" ${m.enabled!==false?'checked':''} style="margin-top:3px;accent-color:#b8860b;"><div style="flex:1;word-break:break-word;">${escHtml(m.text)}</div><div class="cream-mem-act"><button class="cream-btn cm-ed" data-i="${idx}" style="padding:2px 6px;font-size:10px;">改</button><button class="cream-btn cm-dl" data-i="${idx}" style="padding:2px 6px;font-size:10px;color:#b9384a;">×</button></div></div>`).join(''):'<div style="font-size:11.5px;color:#9b8872;padding:4px 2px;">暂无专属记忆，剧情互动或微信存入会自动收录。</div>';
    box.innerHTML=`<div class="cream-head"><div class="cream-av" style="${avStyle(av.img)}">${av.img?'':escHtml(av.txt)}</div><div style="min-width:0;flex:1;"><div class="cream-name">${escHtml(card?card.name:nm)}</div><div class="cream-sub">${escHtml(entry.role||saved.role||'点击任意数值条可直接修改')}</div></div><button class="cream-x" id="creamClose">×</button></div><div class="cream-stats">${statsHtml}</div><div class="cream-sec-ttl"><span>此刻心声</span><button class="cream-btn" id="creamEditVal" style="padding:2px 8px;font-size:10.5px;">改数值</button></div><div class="cream-thought">${escHtml(entry.thought||saved.thought||'（此刻正静静注视着你。）')}</div><div class="cream-sec-ttl"><span>角色记忆 (${mems.filter(x=>x.enabled!==false).length}/${mems.length})</span></div><div class="cream-mem-list">${memHtml}</div><div style="display:flex;gap:6px;margin-top:8px;"><input class="cream-inp" id="cmNewInp" placeholder="手动添加一条关于你们的记忆..."><button class="cream-btn" id="cmNewAdd" style="flex-shrink:0;">添加</button></div>`;
    box.querySelector('#creamClose').onclick=()=>$('creamMask').classList.remove('show');
    const triggerStatEdit=prefStat=>{
      const chosen=prefStat||allStatNames[0]||'好感度',curSt=mergedStats[chosen]||{val:0,label:''};
      openFormModal(`修改【${card?card.name:nm}】数值`,[{key:'sn',label:'选择数值维度',type:'select',value:chosen,options:allStatNames.map(x=>({v:x,t:x}))},{key:'val',label:'当前数值（留空或填 未解锁 则保持锁定）',type:'text',value:curSt.val===null||curSt.val===undefined?'':String(curSt.val),placeholder:'例如：65'},{key:'lbl',label:'等级 / 阶段标签（可选）',type:'text',value:curSt.label||'',placeholder:'例如：B级·朋友'}],data=>{
        const key=data.sn||chosen,rawV=String(data.val||'').trim(),isLk=!rawV||rawV==='未解锁'||isNaN(Number(rawV)),obj={val:isLk?null:Number(rawV),delta:'',label:String(data.lbl||'').trim()||(isLk?'未解锁':'')};
        entry.stats=entry.stats||{};entry.stats[key]=obj;const storeName=card?card.name:nm;
        sess.charStats[storeName]=sess.charStats[storeName]||{role:entry.role||'',stats:{},thought:entry.thought||''};sess.charStats[storeName].stats[key]=obj;
        if(storeName!==nm)sess.charStats[nm]=sess.charStats[storeName];saveState(true);renderStory(true);openCreamCard(entry,sess);toast(`已更新 ${key}`);
      },'保存数值');
    };
    box.querySelector('#creamEditVal').onclick=()=>triggerStatEdit(allStatNames[0]);
    box.querySelectorAll('.cream-sbox').forEach(el=>el.onclick=()=>triggerStatEdit(el.dataset.sn));
    box.querySelector('#cmNewAdd').onclick=()=>{const tx=box.querySelector('#cmNewInp').value.trim();if(!tx)return;const k=getOrCreateCardForMemory(nm);if(!k)return;k.memories.push({id:'m_'+Date.now(),text:tx,enabled:true});saveState(true);openCreamCard(entry,sess);toast('记忆已添加并同步');};
    box.querySelectorAll('.cm-tg').forEach(el=>el.onchange=()=>{if(!card)return;const m=card.memories[Number(el.dataset.i)];if(m){m.enabled=el.checked;saveState(true);openCreamCard(entry,sess);}});
    box.querySelectorAll('.cm-ed').forEach(b=>b.onclick=()=>{if(!card)return;const m=card.memories[Number(b.dataset.i)];if(!m)return;openEditModal(`编辑【${card.name}】记忆`,m.text,nv=>{if(nv.trim()){m.text=nv.trim();saveState(true);openCreamCard(entry,sess);toast('记忆已修改');}},true);});
    box.querySelectorAll('.cm-dl').forEach(b=>b.onclick=()=>{if(!card)return;card.memories.splice(Number(b.dataset.i),1);saveState(true);openCreamCard(entry,sess);toast('已删除记忆');});
    $('creamMask').classList.add('show');
  }
  function openCreamCardByName(name,sessCtx){const sess=sessCtx||getPhoneSess(),k=findCardByName(name),nm=k?k.name:String(name||'').trim(),sv=sess.charStats[nm]||sess.charStats[name]||{};openCreamCard({name:nm,role:sv.role||'',stats:sv.stats||{},thought:sv.thought||''},sess);}
  $('creamMask').onclick=e=>{if(e.target===$('creamMask'))$('creamMask').classList.remove('show');};

  function openBackendHub(){
    $('sessDrawer').classList.remove('show');
    const b=$('storyDrawerBody'),mcpOnCnt=Object.values(S.mcp?.builtin||{}).filter(Boolean).length+(S.mcp?.servers||[]).filter(s=>s.enabled).length;
    b.dataset.memKey='';
    setDrawerHead('后台全局设置',null);
    const mkRow=(id,icon,title,val)=>`<div class="set-row" id="${id}"><span class="set-row-ic">${ic(icon,17)}</span><span class="set-row-t">${escHtml(title)}</span>${val?`<span class="set-row-v">${escHtml(val)}</span>`:''}<span class="set-row-arr">${ic('chevron',15)}</span></div>`;
    const pluginItems=[];
    pluginHooks.onBackendHub.forEach(fn=>{try{fn((icon,title,val,onClick)=>pluginItems.push({icon,title,val,onClick}));}catch(_){}});
    b.innerHTML=`
      <div class="set-sec-lbl">通用设置</div>
      <div class="set-group">
        ${mkRow('hbTheme','palette','外观与全局美化','当前存档独立')}
        ${mkRow('hbApps','grid','小手机自定义软件',`${S.customApps.length} 款`)}
      </div>

      <div class="set-sec-lbl">模型与服务</div>
      <div class="set-group">
        ${pluginItems.map((it,i)=>mkRow(`hbPlg_${i}`,it.icon,it.title,it.val)).join('')}
        ${mkRow('hbStoryApi','globe','剧情 API 线路',`${S.storyProviders.length} 条线路`)}
        ${mkRow('hbImgApi','image','生图 API 线路',`${S.imgProviders.length} 条线路`)}
        ${mkRow('hbCgApi','film','动态 CG (MiniMax)',S.cgApi?.model||'I2V-01-live')}
        ${mkRow('hbMcp','terminal','MCP 工具与 AI 编写',S.mcp?.enabled?`${mcpOnCnt} 项启用`:'已关闭')}
      </div>

      <div class="set-sec-lbl">世界观与数据</div>
      <div class="set-group">
        ${mkRow('hbWb','book','世界书库',`${S.worldBooks.length} 本`)}
        ${mkRow('hbCards','card','角色卡库',`${S.cards.length} 张`)}
        ${mkRow('hbMap','map','地图地区库',`${S.mapRegions.length} 个地区`)}
        ${mkRow('hbStats','chart','角色数值维度库',`${S.statDefs.length} 项`)}
      </div>

      <div class="set-sec-lbl">全量存档（全局配置 + 全部平行存档）</div>
      <div class="set-group">
        ${mkRow('hbExp','upload','导出全部存档','含全部平行存档')}
        ${mkRow('hbImp','download','导入全量存档','还原全部/单存档')}
      </div>
      <div style="font-size:11px;color:var(--sub);padding:0 6px 10px;">存储引擎：${getPR()?'Aru 原生持久化':'浏览器 IndexedDB'}</div>`;
    b.scrollTop=0;
    pluginItems.forEach((it,i)=>{const el=b.querySelector(`#hbPlg_${i}`);if(el&&it.onClick)el.onclick=it.onClick;});
    b.querySelector('#hbStoryApi').onclick=openBackendStoryApi;
    b.querySelector('#hbImgApi').onclick=openBackendImgApi;
    b.querySelector('#hbMcp').onclick=openBackendMcp;
    b.querySelector('#hbApps').onclick=openBackendCustomApps;
    b.querySelector('#hbCgApi').onclick=openBackendCgApi;
    b.querySelector('#hbWb').onclick=()=>openBackendWb();
    b.querySelector('#hbCards').onclick=()=>openBackendCards();
    b.querySelector('#hbMap').onclick=openBackendMap;
    b.querySelector('#hbStats').onclick=openBackendStats;
    b.querySelector('#hbTheme').onclick=openBackendTheme;
    b.querySelector('#hbExp').onclick=async()=>{
      toast('正在打包全部平行存档...');
      let allSlots=null;
      if(window.StorySlots&&typeof window.StorySlots.exportAllSlots==='function'){
        try{allSlots=await window.StorySlots.exportAllSlots();}catch(_){}
      }
      const expObj={...S};
      if(allSlots)expObj.__allSlotsBundle=allSlots;
      const cnt=allSlots?.meta?.slots?.length||1;
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([JSON.stringify(expObj,null,2)],{type:'application/json'}));
      a.download=`backup_all_${cnt}slots_${new Date().toISOString().slice(0,10)}.json`;
      a.click();
      toast(`已导出全量存档（共 ${cnt} 个平行存档）`);
    };
    b.querySelector('#hbImp').onclick=()=>{
      jsonCb=async o=>{
        if(!o||!o.story){alertBox('格式不对','请选全量存档JSON');return;}
        const bundle=o.__allSlotsBundle||null;
        const clean={...o};delete clean.__allSlotsBundle;
        S={...DEFAULT_S,...clean,uiTheme:{...DEFAULT_UI,...(clean.uiTheme||{})},browser:{...DEFAULT_BROWSER,...(clean.browser||{})},stickers:Array.isArray(clean.stickers)?clean.stickers:[],mcp:{...DEFAULT_MCP(),...(clean.mcp||{}),builtin:{...DEFAULT_MCP().builtin,...(clean.mcp?.builtin||{})}},cgApi:{...DEFAULT_CG_API(),...(clean.cgApi||{})},forum:{...DEFAULT_FORUM,...(clean.forum||{}),profile:{...DEFAULT_FORUM.profile,...(clean.forum?.profile||{})}}};
        if(!S.owner.pin||S.owner.pin==='0501')S.owner.pin='1224';
        normalizeData();
        let restoredCnt=1;
        if(bundle&&window.StorySlots&&typeof window.StorySlots.importAllSlots==='function'){
          try{const ok=await window.StorySlots.importAllSlots(bundle);if(ok)restoredCnt=bundle.meta?.slots?.length||1;}catch(_){}
        }else if(window.StorySlots&&typeof window.StorySlots.syncNow==='function'){
          try{await window.StorySlots.syncNow();}catch(_){}
        }
        normalizeData();refreshAllUI();saveState(true);
        $('storyDrawer').classList.remove('show');
        toast(bundle?`已恢复全部 ${restoredCnt} 个平行存档`:'存档已恢复');
      };
      $('jsonIn').value='';$('jsonIn').click();
    };
  }
  $('btnOpenBackendHub').onclick=openBackendHub;

  function openBackendCustomApps(){
    const b=$('storyDrawerBody');b.dataset.memKey='';setDrawerHead(`小手机自定义软件 (${S.customApps.length}款)`,openBackendHub);
    b.innerHTML=`
      <div class="card" style="border-color:rgba(64,169,255,.5);">
        <div style="font-size:12px;color:var(--sub);line-height:1.6;margin-bottom:8px;">已内置 StoryBridge 数据桥梁：AI 创建的软件可直接读取钱包余额、角色好感度，支持发送锁屏弹窗与定时 AI 惊喜。</div>
        <button class="btn" id="caNew">手动新建自定义软件</button>
      </div>
      ${S.customApps.length?S.customApps.map((a,i)=>`<div class="card"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><div style="display:flex;align-items:center;gap:10px;"><div style="width:38px;height:38px;border-radius:10px;background:rgba(212,175,55,.16);border:1px solid var(--b-gold);display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:700;">${escHtml(a.icon||a.name.slice(0,1)||'A')}</div><div><b>${escHtml(a.name)}</b><div style="font-size:10.5px;color:var(--sub);">ID: ${escHtml(a.id)} · ${(a.html||'').length} 字符</div></div></div><div style="display:flex;gap:5px;"><button class="bmini ca-pv" data-i="${i}">${ic('eye',13)}</button><button class="bmini ca-ed" data-i="${i}">源码</button><button class="bmini danger ca-dl" data-i="${i}">删</button></div></div></div>`).join(''):'<div class="card" style="text-align:center;color:var(--sub);padding:24px;">暂未安装自定义软件</div>'}`;
    b.querySelector('#caNew').onclick=()=>openFormModal('新建小手机自定义软件',[{key:'name',label:'软件名称（4字内最佳）',placeholder:'例如：每日运势'},{key:'icon',label:'图标单字（1~2字）',value:'运'},{key:'html',label:'完整 HTML 源码',type:'textarea',value:'<!DOCTYPE html><html><body style="font-family:sans-serif;padding:20px;"><h2>我的新软件</h2><button onclick="StoryBridge.getWallet().then(w=>alert(\'余额:\'+w.bal))">读取钱包</button></body></html>'}],d=>{
      if(!d.name||!d.name.trim())return;
      S.customApps.push({id:'app_'+Date.now(),name:d.name.trim(),icon:(d.icon||d.name.trim().slice(0,1)).trim().slice(0,2),html:d.html||'',updatedAt:Date.now()});
      saveState(true);renderPhoneHome();openBackendCustomApps();toast('已安装至小手机桌面');
    },'安装');
    b.querySelectorAll('.ca-pv').forEach(btn=>btn.onclick=()=>{const a=S.customApps[Number(btn.dataset.i)];if(a)openHtmlPreview(injectBridgeHtml(a.html));});
    b.querySelectorAll('.ca-ed').forEach(btn=>btn.onclick=()=>{const a=S.customApps[Number(btn.dataset.i)];if(!a)return;openEditModal(`编辑【${a.name}】HTML 源码`,a.html,nv=>{a.html=nv;a.updatedAt=Date.now();saveState(true);openBackendCustomApps();toast('源码已更新');},true);});
    b.querySelectorAll('.ca-dl').forEach(btn=>btn.onclick=()=>{const a=S.customApps[Number(btn.dataset.i)];if(!a)return;confirmBox('卸载软件',`确定卸载【${escHtml(a.name)}】？`,()=>{S.customApps.splice(Number(btn.dataset.i),1);saveState(true);renderPhoneHome();openBackendCustomApps();toast('已卸载');});});
  }

  function openBackendMcp(){
    const b=$('storyDrawerBody'),m=S.mcp;
    b.dataset.memKey='';
    setDrawerHead('MCP 工具与 AI 编写后台库',openBackendHub);
    b.innerHTML=`
      <div class="card" style="border-color:rgba(82,196,26,.55);display:flex;justify-content:space-between;align-items:center;">
        <div><b style="color:#389e0d;">启用全局 MCP 工具调用</b><div style="font-size:11px;color:var(--sub);margin-top:2px;">支持操作手机软件 + AI编写世界书/角色卡/地图/数值/软件</div></div>
        <input type="checkbox" id="mcpEn" ${m.enabled?'checked':''} style="width:20px;height:20px;accent-color:var(--ok);">
      </div>
      <div class="card" style="border-color:var(--b-gold);">
        <div class="ctitle"><b style="color:var(--gold);">内置工具（后台写入项均强制弹窗确认）</b></div>
        ${BUILTIN_MCP_DEFS.map(d=>`
          <label style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;padding:7px 0;border-top:1px solid var(--b-light);cursor:pointer;">
            <div style="flex:1;"><b style="font-size:12.5px;">${escHtml(d.name)}</b> <code style="font-size:10px;color:var(--gold);">${d.id}</code><div style="font-size:11px;color:var(--sub);margin-top:2px;">${escHtml(d.desc)}</div></div>
            <input type="checkbox" class="mcp-bi" data-id="${d.id}" ${m.builtin[d.id]?'checked':''} style="width:18px;height:18px;accent-color:var(--gold);margin-top:2px;">
          </label>`).join('')}
      </div>
      <div class="card">
        <div class="ctitle"><b style="color:var(--gold);">外部 MCP 服务器 (HTTP JSON-RPC)</b><button class="bmini" id="mcpAddSrv">添加服务器</button></div>
        ${(m.servers||[]).length?(m.servers||[]).map((srv,i)=>`<div style="border-top:1px solid var(--b-light);padding:9px 0;"><div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:5px;"><label style="display:flex;align-items:center;gap:6px;font-weight:700;font-size:12.5px;"><input type="checkbox" class="mcp-se" data-i="${i}" ${srv.enabled?'checked':''} style="accent-color:var(--gold);"><span>${escHtml(srv.name)}</span></label><div style="display:flex;gap:5px;"><button class="bmini mcp-ft" data-i="${i}">拉取工具</button><button class="bmini danger mcp-dl" data-i="${i}">删</button></div></div><div style="font-size:11px;color:var(--sub);word-break:break-all;margin-bottom:5px;">${escHtml(srv.url)}</div><div style="font-size:11px;color:var(--gold);">已发现工具：${(srv.tools||[]).length} 个</div></div>`).join(''):'<div style="font-size:11.5px;color:var(--sub);padding:6px 0;">暂无外部 MCP 服务器</div>'}
      </div>`;
    b.querySelector('#mcpEn').onchange=e=>{m.enabled=e.target.checked;saveState(true);};
    b.querySelectorAll('.mcp-bi').forEach(el=>el.onchange=()=>{m.builtin[el.dataset.id]=el.checked;saveState(true);});
    b.querySelectorAll('.mcp-se').forEach(el=>el.onchange=()=>{const s=m.servers[Number(el.dataset.i)];if(s){s.enabled=el.checked;saveState(true);}});
    b.querySelectorAll('.mcp-dl').forEach(btn=>btn.onclick=()=>{m.servers.splice(Number(btn.dataset.i),1);saveState(true);openBackendMcp();});
    b.querySelector('#mcpAddSrv').onclick=()=>openFormModal('添加外部 MCP 服务器',[{key:'name',label:'服务器名称'},{key:'url',label:'MCP HTTP Endpoint URL',placeholder:'https://example.com/mcp'},{key:'auth',label:'Authorization Header（可选）'}],d=>{if(!d.url||!d.url.trim()){toast('请填写 URL');return;}m.servers.push({id:'mcp_'+Date.now(),name:(d.name||'').trim()||'外部MCP',url:d.url.trim(),auth:(d.auth||'').trim(),enabled:true,tools:[]});saveState(true);openBackendMcp();},'添加');
    b.querySelectorAll('.mcp-ft').forEach(btn=>btn.onclick=async()=>{const srv=m.servers[Number(btn.dataset.i)];if(!srv)return;toast('正在拉取工具...');try{const res=await callExternalMcpRpc(srv,'tools/list',{});const tls=res?.result?.tools||res?.tools||[];if(!Array.isArray(tls))throw new Error('未返回 tools 列表');srv.tools=tls.map(t=>({name:t.name,description:t.description||'',enabled:true}));saveState(true);openBackendMcp();alertBox('拉取成功',`共发现 ${srv.tools.length} 个 MCP 工具`);}catch(e){alertBox('拉取失败',e.message);}});
  }

  function openBackendCgApi(){
    const cfg=S.cgApi||DEFAULT_CG_API(),b=$('storyDrawerBody');b.dataset.memKey='';setDrawerHead('动态 CG API (MiniMax I2V)',openBackendHub);
    b.innerHTML=`<div class="card" style="border-color:var(--gold);"><div style="font-size:12px;color:var(--sub);line-height:1.6;">预配置 MiniMax 二次元微动模型 <b>I2V-01-live</b>，生成后自动永久缓存到本地。</div></div><div class="card"><div class="ctitle">MiniMax API Key</div><input class="inp" id="cgKey" type="password" value="${escHtml(cfg.key||'')}" placeholder="留空自动复用小手机 MiniMax Key"></div><div class="card"><div class="ctitle"><span>接口域名</span><span><span class="bmini" id="cgCn">国内</span> <span class="bmini" id="cgIo">海外</span></span></div><input class="inp" id="cgBase" value="${escHtml(cfg.base||'https://api.minimaxi.com')}"></div><div class="card"><div class="ctitle">模型名称</div><input class="inp" id="cgMod" value="${escHtml(cfg.model||'I2V-01-live')}"></div><div class="card"><div class="ctitle">动态 CG 系统提示词</div><textarea class="txt" id="cgSys" style="min-height:110px;font-size:12px;">${escHtml(cfg.sysPrompt||DEFAULT_CG_API().sysPrompt)}</textarea></div><button class="btn" id="cgSave">保存动态 CG 配置</button>`;
    b.querySelector('#cgCn').onclick=()=>b.querySelector('#cgBase').value='https://api.minimaxi.com';
    b.querySelector('#cgIo').onclick=()=>b.querySelector('#cgBase').value='https://api.minimax.io';
    b.querySelector('#cgSave').onclick=()=>{S.cgApi={key:b.querySelector('#cgKey').value.trim(),base:b.querySelector('#cgBase').value.trim().replace(/\/+$/,'')||'https://api.minimaxi.com',model:b.querySelector('#cgMod').value.trim()||'I2V-01-live',sysPrompt:b.querySelector('#cgSys').value.trim()||DEFAULT_CG_API().sysPrompt};saveState(true);toast('动态 CG 配置已保存');};
  }

  function renderModelPickerHtml(p,i,prefix){
    const all=p.models||[],enSet=new Set(getProvActiveModels(p));
    return `<div style="display:flex;gap:5px;align-items:center;margin-bottom:5px;"><input class="inp ${prefix}-flt" data-i="${i}" placeholder="筛选模型名..." style="padding:5px 8px;font-size:11.5px;flex:1;"><button class="bmini ${prefix}-all" data-i="${i}" style="padding:4px 7px;">全选</button><button class="bmini ${prefix}-clr" data-i="${i}" style="padding:4px 7px;">清空</button></div><div class="model-pick-box ${prefix}-box" data-i="${i}">${all.map(m=>`<label class="model-pick-row" data-m="${escHtml(m.toLowerCase())}"><input type="checkbox" class="${prefix}-chk" data-i="${i}" value="${escHtml(m)}" ${enSet.has(m)?'checked':''} style="accent-color:var(--gold);"><span>${escHtml(m)}</span></label>`).join('')}</div>`;
  }
  function bindModelPickerEvents(b,list,prefix,onSync){
    b.querySelectorAll(`.${prefix}-flt`).forEach(inp=>inp.oninput=()=>{const i=inp.dataset.i,q=inp.value.trim().toLowerCase(),box=b.querySelector(`.${prefix}-box[data-i="${i}"]`);if(!box)return;box.querySelectorAll('.model-pick-row').forEach(r=>{r.style.display=!q||r.dataset.m.includes(q)?'flex':'none';});});
    const syncOne=i=>{const p=list[i],chks=Array.from(b.querySelectorAll(`.${prefix}-chk[data-i="${i}"]:checked`)).map(x=>x.value);p.enabledModels=chks.length?chks:[p.models[0]];if(!p.enabledModels.includes(p.model))p.model=p.enabledModels[0];const cntEl=b.querySelector(`.${prefix}-cnt[data-i="${i}"]`);if(cntEl)cntEl.textContent=`已勾选 ${p.enabledModels.length}/${p.models.length}`;if(onSync)onSync();};
    b.querySelectorAll(`.${prefix}-chk`).forEach(el=>el.onchange=()=>syncOne(Number(el.dataset.i)));
    b.querySelectorAll(`.${prefix}-all`).forEach(btn=>btn.onclick=()=>{const i=Number(btn.dataset.i);b.querySelectorAll(`.${prefix}-chk[data-i="${i}"]`).forEach(x=>{if(x.closest('.model-pick-row').style.display!=='none')x.checked=true;});syncOne(i);});
    b.querySelectorAll(`.${prefix}-clr`).forEach(btn=>btn.onclick=()=>{const i=Number(btn.dataset.i);b.querySelectorAll(`.${prefix}-chk[data-i="${i}"]`).forEach(x=>{x.checked=false;});list[i].enabledModels=[];const cntEl=b.querySelector(`.${prefix}-cnt[data-i="${i}"]`);if(cntEl)cntEl.textContent=`已勾选 0/${list[i].models.length}`;saveState(true);});
  }

  function openBackendStoryApi(){
    const b=$('storyDrawerBody');b.dataset.memKey='';setDrawerHead('剧情 API 线路管理',openBackendHub);
    b.innerHTML=`<button class="btn" id="spAdd" style="margin-bottom:12px;">添加新剧情 API 线路</button>${S.storyProviders.map((p,i)=>`<div class="card" style="border-color:var(--b-gold);"><div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;"><input class="inp sp-nm" data-i="${i}" value="${escHtml(p.name)}" placeholder="线路名称" style="padding:6px 8px;font-weight:700;flex:1;">${S.storyProviders.length>1?`<button class="bmini danger sp-del" data-i="${i}">删</button>`:''}</div><div style="display:grid;grid-template-columns:1fr 1.2fr;gap:6px;margin-bottom:7px;"><select class="sel sp-vd" data-i="${i}" style="padding:7px;font-size:12px;"><option value="openai" ${p.vendor==='openai'?'selected':''}>OpenAI 兼容</option><option value="claude" ${p.vendor==='claude'?'selected':''}>Claude 原生</option><option value="custom" ${p.vendor==='custom'?'selected':''}>自定义 OpenAI</option></select><input class="inp sp-pt" data-i="${i}" value="${escHtml(p.path)}" placeholder="路径" style="padding:7px;font-size:12px;"></div><input class="inp sp-bs" data-i="${i}" value="${escHtml(p.base)}" placeholder="Base URL" style="margin-bottom:7px;padding:7px 9px;font-size:12px;"><input class="inp sp-ky" data-i="${i}" type="password" value="${escHtml(p.key)}" placeholder="API Key (sk-...)" style="margin-bottom:8px;padding:7px 9px;font-size:12px;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;font-size:11.5px;"><span class="sp-cnt" data-i="${i}" style="color:var(--gold);">已勾选 ${getProvActiveModels(p).length}/${(p.models||[]).length}</span><button class="bmini sp-ft" data-i="${i}">拉取模型</button></div>${renderModelPickerHtml(p,i,'sp')}<div style="display:flex;gap:6px;"><input class="inp sp-am" data-i="${i}" placeholder="手动添加模型名..." style="padding:6px 8px;font-size:12px;"><button class="bmini sp-ab" data-i="${i}">添加</button></div></div>`).join('')}<button class="btn" id="spSave">保存全部剧情线路</button>`;
    const collect=()=>{S.storyProviders.forEach((p,i)=>{p.name=b.querySelector(`.sp-nm[data-i="${i}"]`).value.trim()||`线路 ${i+1}`;p.vendor=b.querySelector(`.sp-vd[data-i="${i}"]`).value;p.path=b.querySelector(`.sp-pt[data-i="${i}"]`).value.trim()||(p.vendor==='claude'?'/v1/messages':'/v1/chat/completions');p.base=b.querySelector(`.sp-bs[data-i="${i}"]`).value.trim().replace(/\/+$/,'');p.key=b.querySelector(`.sp-ky[data-i="${i}"]`).value.trim();const chks=Array.from(b.querySelectorAll(`.sp-chk[data-i="${i}"]:checked`)).map(x=>x.value);if(chks.length){p.enabledModels=chks;if(!chks.includes(p.model))p.model=chks[0];}});syncQuickModelBar();saveState(true);};
    bindModelPickerEvents(b,S.storyProviders,'sp',()=>{syncQuickModelBar();saveState(true);});
    b.querySelectorAll('.sp-vd').forEach(sel=>sel.onchange=()=>{const i=Number(sel.dataset.i),pt=b.querySelector(`.sp-pt[data-i="${i}"]`);if(sel.value==='claude')pt.value='/v1/messages';else if(sel.value==='openai')pt.value='/v1/chat/completions';});
    b.querySelector('#spAdd').onclick=()=>{collect();S.storyProviders.push({id:'sp_'+Date.now(),name:`线路 ${S.storyProviders.length+1}`,vendor:'openai',key:'',base:'https://api.openai.com',path:'/v1/chat/completions',models:['gpt-4o'],enabledModels:['gpt-4o'],model:'gpt-4o'});saveState(true);openBackendStoryApi();};
    b.querySelectorAll('.sp-del').forEach(btn=>btn.onclick=()=>{collect();const rm=S.storyProviders.splice(Number(btn.dataset.i),1)[0];S.sessions.forEach(ss=>{if(rm&&ss.storyProviderId===rm.id)ss.storyProviderId=S.storyProviders[0].id;});saveState(true);syncQuickModelBar();openBackendStoryApi();});
    b.querySelectorAll('.sp-ab').forEach(btn=>btn.onclick=()=>{collect();const i=Number(btn.dataset.i),m=b.querySelector(`.sp-am[data-i="${i}"]`).value.trim();if(!m)return;const p=S.storyProviders[i];if(!p.models.includes(m))p.models.unshift(m);if(!p.enabledModels.includes(m))p.enabledModels.unshift(m);p.model=m;saveState(true);syncQuickModelBar();openBackendStoryApi();toast('已添加：'+m);});
    b.querySelectorAll('.sp-ft').forEach(btn=>btn.onclick=async()=>{collect();const i=Number(btn.dataset.i),p=S.storyProviders[i];toast('正在拉取模型...');try{const ls=await fetchModelsForProvider(p.base,p.key,p.vendor);p.models=ls;const kept=(p.enabledModels||[]).filter(m=>ls.includes(m));p.enabledModels=kept.length?kept:ls.slice(0,8);p.model=p.enabledModels[0]||ls[0];saveState(true);syncQuickModelBar();openBackendStoryApi();alertBox('拉取成功',`共拉取 ${ls.length} 个模型`);}catch(e){alertBox('拉取失败',e.message);}});
    b.querySelector('#spSave').onclick=()=>{collect();toast('全部剧情线路已保存');};
  }

  function openBackendImgApi(){
    const b=$('storyDrawerBody');b.dataset.memKey='';setDrawerHead('生图 API 线路管理',openBackendHub);
    b.innerHTML=`<button class="btn" id="ipAdd" style="margin-bottom:12px;">添加新生图 API 线路</button>${S.imgProviders.map((p,i)=>`<div class="card" style="border-color:rgba(249,140,180,.45);"><div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;"><input class="inp ip-nm" data-i="${i}" value="${escHtml(p.name)}" placeholder="线路名称" style="padding:6px 8px;font-weight:700;flex:1;">${S.imgProviders.length>1?`<button class="bmini danger ip-del" data-i="${i}">删</button>`:''}</div><div style="display:grid;grid-template-columns:1.1fr 1fr;gap:6px;margin-bottom:7px;"><select class="sel ip-md" data-i="${i}" style="padding:7px;font-size:12px;"><option value="images" ${p.mode!=='chat'?'selected':''}>标准生图接口</option><option value="chat" ${p.mode==='chat'?'selected':''}>对话式生图接口</option></select><input class="inp ip-pt" data-i="${i}" value="${escHtml(p.path)}" placeholder="路径" style="padding:7px;font-size:12px;"></div><input class="inp ip-bs" data-i="${i}" value="${escHtml(p.base)}" placeholder="Base URL" style="margin-bottom:7px;padding:7px 9px;font-size:12px;"><input class="inp ip-ky" data-i="${i}" type="password" value="${escHtml(p.key)}" placeholder="生图 API Key（留空复用剧情 Key）" style="margin-bottom:8px;padding:7px 9px;font-size:12px;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;font-size:11.5px;"><span class="ip-cnt" data-i="${i}" style="color:#d84b82;">已勾选 ${getProvActiveModels(p).length}/${(p.models||[]).length}</span><div style="display:flex;gap:5px;"><select class="sel ip-sz" data-i="${i}" style="padding:4px;font-size:11px;width:92px;">${['1024x1792','768x1344','768x1024','1024x1024','1792x1024'].map(s=>`<option value="${s}" ${s===(p.size||'1024x1792')?'selected':''}>${s}</option>`).join('')}</select><button class="bmini ip-ft" data-i="${i}">拉取</button></div></div>${renderModelPickerHtml(p,i,'ip')}<div style="display:flex;gap:6px;"><input class="inp ip-am" data-i="${i}" placeholder="手动添加生图模型名..." style="padding:6px 8px;font-size:12px;"><button class="bmini ip-ab" data-i="${i}">添加</button></div></div>`).join('')}<button class="btn" id="ipSave">保存全部生图线路</button>`;
    const collect=()=>{S.imgProviders.forEach((p,i)=>{p.name=b.querySelector(`.ip-nm[data-i="${i}"]`).value.trim()||`生图线路 ${i+1}`;p.mode=b.querySelector(`.ip-md[data-i="${i}"]`).value;p.path=b.querySelector(`.ip-pt[data-i="${i}"]`).value.trim()||(p.mode==='chat'?'/v1/chat/completions':'/v1/images/generations');p.base=b.querySelector(`.ip-bs[data-i="${i}"]`).value.trim().replace(/\/+$/,'');p.key=b.querySelector(`.ip-ky[data-i="${i}"]`).value.trim();p.size=b.querySelector(`.ip-sz[data-i="${i}"]`).value||'1024x1792';const chks=Array.from(b.querySelectorAll(`.ip-chk[data-i="${i}"]:checked`)).map(x=>x.value);if(chks.length){p.enabledModels=chks;if(!chks.includes(p.model))p.model=chks[0];}});saveState(true);};
    bindModelPickerEvents(b,S.imgProviders,'ip',()=>saveState(true));
    b.querySelectorAll('.ip-md').forEach(sel=>sel.onchange=()=>{const i=Number(sel.dataset.i);b.querySelector(`.ip-pt[data-i="${i}"]`).value=sel.value==='chat'?'/v1/chat/completions':'/v1/images/generations';});
    b.querySelector('#ipAdd').onclick=()=>{collect();S.imgProviders.push({id:'ip_'+Date.now(),name:`生图线路 ${S.imgProviders.length+1}`,mode:'images',key:'',base:'https://api.openai.com',path:'/v1/images/generations',models:['dall-e-3'],enabledModels:['dall-e-3'],model:'dall-e-3',size:'1024x1792'});saveState(true);openBackendImgApi();};
    b.querySelectorAll('.ip-del').forEach(btn=>btn.onclick=()=>{collect();const rm=S.imgProviders.splice(Number(btn.dataset.i),1)[0];S.sessions.forEach(ss=>{if(rm&&ss.imgProviderId===rm.id)ss.imgProviderId=S.imgProviders[0].id;});saveState(true);openBackendImgApi();});
    b.querySelectorAll('.ip-ab').forEach(btn=>btn.onclick=()=>{collect();const i=Number(btn.dataset.i),m=b.querySelector(`.ip-am[data-i="${i}"]`).value.trim();if(!m)return;const p=S.imgProviders[i];if(!p.models.includes(m))p.models.unshift(m);if(!p.enabledModels.includes(m))p.enabledModels.unshift(m);p.model=m;saveState(true);openBackendImgApi();toast('已添加：'+m);});
    b.querySelectorAll('.ip-ft').forEach(btn=>btn.onclick=async()=>{collect();const i=Number(btn.dataset.i),p=S.imgProviders[i];const key=p.key||getSessStoryProv(getCurSess())?.key||'';toast('正在拉取模型...');try{const ls=await fetchModelsForProvider(p.base,key,'openai');p.models=ls;const kept=(p.enabledModels||[]).filter(m=>ls.includes(m));p.enabledModels=kept.length?kept:ls.slice(0,8);p.model=p.enabledModels[0]||ls[0];saveState(true);openBackendImgApi();alertBox('拉取成功',`共拉取 ${ls.length} 个模型`);}catch(e){alertBox('拉取失败',e.message);}});
    b.querySelector('#ipSave').onclick=()=>{collect();toast('全部生图线路已保存');};
  }

  function openBackendWb(){
    const b=$('storyDrawerBody');setDrawerHead('后台世界书库',openBackendHub);
    b.dataset.memKey='wbList';
    const tot=S.worldBooks.reduce((s,bk)=>s+(bk.entries||[]).length,0);
    b.innerHTML=`
      <div class="card" style="border-color:var(--b-gold);">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;"><button class="btn" id="bwIF" style="padding:8px;font-size:12px;">导入 JSON</button><button class="bmini" id="bwIP" style="padding:8px;font-size:12px;">粘贴 JSON</button></div>
        <button class="bmini" id="bwN" style="width:100%;padding:7px;">新建世界书</button>
      </div>
      <div style="font-size:11.5px;color:var(--sub);margin:0 2px 9px;">共 ${S.worldBooks.length} 本 (${tot} 条)</div>
      ${S.worldBooks.length?S.worldBooks.map(bk=>`<div class="card"><div style="display:flex;justify-content:space-between;align-items:center;gap:6px;"><div class="bw-o" data-id="${bk.id}" style="flex:1;cursor:pointer;overflow:hidden;"><b style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;">${escHtml(bk.name)}</b><span style="font-size:11px;color:var(--gold);">${bk.entries.length} 条（常驻 ${bk.entries.filter(x=>x.constant&&!x.disable).length}）</span></div><button class="bmini bw-rn" data-id="${bk.id}">改名</button><button class="bmini bw-o" data-id="${bk.id}">条目 ›</button><button class="bmini danger bw-d" data-id="${bk.id}">删</button></div></div>`).join(''):'<div class="card" style="text-align:center;color:var(--sub);padding:24px;">暂无世界书</div>'}`;
    const addB=(o,n)=>{const es=parseEntries(o);if(!es.length){alertBox('失败','无有效条目');return;}es.sort((a,b)=>(Number(b.order)||0)-(Number(a.order)||0));const bkName=o?.data?.name||n;const bk={id:'bk_'+Date.now()+'_'+Math.floor(Math.random()*999),name:bkName,entries:es};S.worldBooks.unshift(bk);const ss=getCurSess();if(!ss.boundWbIds.includes(bk.id))ss.boundWbIds.push(bk.id);saveState(true);toast(`已导入【${bkName}】(${es.length}条)`);openBackendWb();};
    b.querySelector('#bwIF').onclick=()=>{jsonCb=addB;$('jsonIn').value='';$('jsonIn').click();};
    b.querySelector('#bwIP').onclick=()=>openPaste('粘贴世界书 JSON',addB);
    b.querySelector('#bwN').onclick=()=>openFormModal('新建世界书',[{key:'n',label:'世界书名称',value:'新世界书'}],d=>{if(d.n&&d.n.trim()){const bk={id:'bk_'+Date.now(),name:d.n.trim(),entries:[]};S.worldBooks.unshift(bk);getCurSess().boundWbIds.push(bk.id);saveState(true);openBackendWbEntries(bk);}});
    b.querySelectorAll('.bw-rn').forEach(el=>el.onclick=()=>{drawerScrollMem.wbList=b.scrollTop;const bk=S.worldBooks.find(x=>x.id===el.dataset.id);if(!bk)return;openFormModal('修改世界书名称',[{key:'n',label:'世界书名称',value:bk.name}],d=>{if(d.n&&d.n.trim()){bk.name=d.n.trim();saveState(true);openBackendWb();toast('世界书名称已更新');}});});
    b.querySelectorAll('.bw-o').forEach(el=>el.onclick=()=>{drawerScrollMem.wbList=b.scrollTop;const bk=S.worldBooks.find(x=>x.id===el.dataset.id);if(bk)openBackendWbEntries(bk);});
    b.querySelectorAll('.bw-d').forEach(el=>el.onclick=()=>{drawerScrollMem.wbList=b.scrollTop;confirmBox('删除世界书','确定从后台永久删除此世界书？',()=>{const id=el.dataset.id;S.worldBooks=S.worldBooks.filter(x=>x.id!==id);S.sessions.forEach(x=>{x.boundWbIds=(x.boundWbIds||[]).filter(k=>k!==id);});saveState(true);openBackendWb();});});
    requestAnimationFrame(()=>{b.scrollTop=drawerScrollMem.wbList||0;});
  }
  function openBackendWbEntries(bk){
    const b=$('storyDrawerBody');setDrawerHead(`${bk.name} (${bk.entries.length}条)`,openBackendWb);
    const mk='wbEntries_'+bk.id;b.dataset.memKey=mk;
    b.innerHTML=`
      <div style="display:flex;gap:6px;margin-bottom:10px;"><button class="btn" id="bweAdd" style="flex:1;padding:8px;font-size:12px;">新增条目</button><button class="bmini" id="bweRn">改书名</button><button class="bmini" id="bweSo">排序</button><button class="bmini" id="bweEx">导出</button></div>
      ${bk.entries.map(e=>`<div class="card" style="padding:10px;${!e.disable?'':'opacity:.5;'}"><div style="display:flex;justify-content:space-between;align-items:center;gap:6px;"><div class="bwe-ed" data-id="${e.id}" style="display:flex;align-items:center;flex:1;overflow:hidden;cursor:pointer;"><span class="bdot ${e.disable?'off':(e.constant?'const':'key')}"></span><span style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(e.comment)}</span></div><span style="font-size:10px;color:var(--gold);">P:${e.order}</span><input type="checkbox" class="bwe-tg" data-id="${e.id}" ${!e.disable?'checked':''} style="width:16px;height:16px;accent-color:var(--gold);"></div><div style="font-size:11px;color:var(--sub);margin-top:4px;">${e.constant?'常驻':'关键词: '+(e.key||[]).slice(0,3).join(',')}</div><div style="display:flex;justify-content:flex-end;gap:6px;margin-top:6px;"><button class="bmini bwe-ed" data-id="${e.id}">编辑</button><button class="bmini danger bwe-dl" data-id="${e.id}">删</button></div></div>`).join('')}`;
    b.querySelector('#bweAdd').onclick=()=>{drawerScrollMem[mk]=b.scrollTop;const ne={uid:bk.entries.length,id:'e_'+Date.now(),comment:'新条目',key:[],keysecondary:[],content:'',constant:true,selective:false,order:100,position:0,disable:false,probability:100,useProbability:true,depth:4};bk.entries.unshift(ne);saveState(true);openBackendWbEdit(bk,ne);};
    b.querySelector('#bweRn').onclick=()=>{drawerScrollMem[mk]=b.scrollTop;openFormModal('修改世界书名称',[{key:'n',label:'世界书名称',value:bk.name}],d=>{if(d.n&&d.n.trim()){bk.name=d.n.trim();saveState(true);openBackendWbEntries(bk);toast('世界书名称已更新');}});};
    b.querySelector('#bweSo').onclick=()=>{drawerScrollMem[mk]=b.scrollTop;bk.entries.sort((a,b)=>(!b.disable?1:0)-(!a.disable?1:0)||(Number(b.order)||0)-(Number(a.order)||0));saveState(true);openBackendWbEntries(bk);};
    b.querySelector('#bweEx').onclick=()=>{const out={entries:{}};bk.entries.forEach((e,i)=>out.entries[String(i)]={uid:i,key:e.key,keysecondary:e.keysecondary,comment:e.comment,content:e.content,constant:e.constant,selective:e.selective,order:e.order,position:e.position,disable:e.disable,probability:e.probability,useProbability:e.useProbability,depth:e.depth});const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(out,null,2)],{type:'application/json'}));a.download=bk.name+'.json';a.click();};
    b.querySelectorAll('.bwe-tg').forEach(el=>el.onchange=ev=>{drawerScrollMem[mk]=b.scrollTop;const it=bk.entries.find(x=>x.id===el.dataset.id);if(it){it.disable=!ev.target.checked;saveState(true);openBackendWbEntries(bk);}});
    b.querySelectorAll('.bwe-dl').forEach(el=>el.onclick=()=>{drawerScrollMem[mk]=b.scrollTop;bk.entries=bk.entries.filter(x=>x.id!==el.dataset.id);saveState(true);openBackendWbEntries(bk);});
    b.querySelectorAll('.bwe-ed').forEach(el=>el.onclick=()=>{drawerScrollMem[mk]=b.scrollTop;const it=bk.entries.find(x=>x.id===el.dataset.id);if(it)openBackendWbEdit(bk,it);});
    requestAnimationFrame(()=>{b.scrollTop=drawerScrollMem[mk]||0;});
  }
  function openBackendWbEdit(bk,e){
    const b=$('storyDrawerBody');b.dataset.memKey='';setDrawerHead('编辑条目',()=>openBackendWbEntries(bk));
    b.innerHTML=`<div class="card"><div class="ctitle">标题</div><input class="inp" id="ec" value="${escHtml(e.comment)}"></div><div class="card" style="display:flex;justify-content:space-between;"><span>常驻注入</span><input type="checkbox" id="ekc" ${e.constant?'checked':''} style="width:19px;height:19px;accent-color:var(--blue);"></div><div class="card"><div class="ctitle">关键词</div><input class="inp" id="ekk" value="${escHtml((e.key||[]).join(', '))}"></div><div class="card"><div class="ctitle">位置</div><select class="sel" id="ep"><option value="0" ${e.position===0||e.position==='before_char'?'selected':''}>0·角色前</option><option value="1" ${e.position===1||e.position==='after_char'?'selected':''}>1·角色后</option><option value="4" ${e.position===4||e.position==='at_depth_system'?'selected':''}>4·@D深度</option></select></div><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;"><div class="card"><div class="ctitle">优先级</div><input type="number" class="inp" id="eo" value="${e.order}"></div><div class="card"><div class="ctitle">深度</div><input type="number" class="inp" id="ed" value="${e.depth}"></div><div class="card"><div class="ctitle">概率%</div><input type="number" class="inp" id="epr" value="${e.probability}"></div></div><div class="card"><div class="ctitle"><span>内容</span><button class="bmini" id="etBig">${ic('expand',12)} 放大</button></div><textarea class="txt" id="et" style="min-height:170px;">${escHtml(e.content)}</textarea></div><button class="btn" id="esv">保存条目</button>`;
    b.scrollTop=0;
    bindBigEdit(b,'#etBig','#et','编辑条目内容 · '+(e.comment||'条目'));
    b.querySelector('#esv').onclick=()=>{e.comment=b.querySelector('#ec').value.trim()||'条目';e.constant=b.querySelector('#ekc').checked;e.key=b.querySelector('#ekk').value.split(/[,，]/).map(s=>s.trim()).filter(Boolean);const pv=b.querySelector('#ep').value;e.position=/^\d+$/.test(pv)?Number(pv):pv;e.order=Number(b.querySelector('#eo').value)||100;e.depth=parseInt(b.querySelector('#ed').value)||0;e.probability=Math.max(0,Math.min(100,Number(b.querySelector('#epr').value)||100));e.content=b.querySelector('#et').value.trim();saveState(true);toast('已保存');openBackendWbEntries(bk);};
  }

  function impCard(o,fb){
    const d=(o&&o.data&&typeof o.data==='object')?o.data:o;if(!d||(!d.name&&!d.description&&!d.personality&&!d.system_prompt))return null;
    const nm=String(d.name||fb||'角色').trim();
    const k={id:'cd_'+Date.now()+'_'+Math.floor(Math.random()*9999),name:nm,avImg:d.avImg||'',triggerMode:d.triggerMode||'keyword',keys:Array.isArray(d.keys)&&d.keys.length?d.keys:autoKeys(nm),description:String(d.description||'').trim(),personality:String(d.personality||'').trim(),scenario:String(d.scenario||'').trim(),system_prompt:String(d.system_prompt||'').trim(),mes_example:String(d.mes_example||'').trim(),first_mes:String(d.first_mes||'').trim(),memories:Array.isArray(d.memories)?d.memories:[],boundId:null};
    S.cards.unshift(k);const ss=getCurSess();if(!ss.boundCardIds.includes(k.id))ss.boundCardIds.push(k.id);
    const eb=d.character_book||o.character_book;if(eb){const es=parseEntries(eb);if(es.length){const nb={id:'bk_'+Date.now()+'_'+Math.floor(Math.random()*999),name:k.name+'·内置世界书',entries:es};S.worldBooks.unshift(nb);ss.boundWbIds.push(nb.id);}}
    saveState(true);return k;
  }
  function bindCard(k,cid){S.contacts.forEach(ct=>{if(ct.cardId===k.id)ct.cardId=null;});k.boundId=cid||null;if(cid){const ct=S.contacts.find(x=>x.id===cid);if(ct){ct.cardId=k.id;ct.prompt=getContactCardPrompt(ct);}}saveState(true);}
  function addFrCard(k,v){const id='c_'+Date.now()+'_'+Math.floor(Math.random()*999),ct={id,name:k.name,av:k.name.slice(0,1)||'角',voice:(v||'').trim()||S.mm.voice,cardId:k.id,prompt:'',last:'已加好友',proactive:false,voiceReply:false,voiceLang:'zh'};S.contacts.unshift(ct);S.chats[id]=[];bindCard(k,id);return ct;}

  function openBackendCards(){
    const b=$('storyDrawerBody');setDrawerHead(`后台角色卡库 (${S.cards.length}张)`,openBackendHub);
    b.dataset.memKey='cardList';
    b.innerHTML=`
      <div class="card" style="border-color:var(--b-gold);">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;"><button class="btn" id="bcF" style="padding:8px;font-size:12px;">导入 JSON</button><button class="bmini" id="bcP" style="padding:8px;font-size:12px;">粘贴 JSON</button></div>
        <button class="bmini" id="bcN" style="width:100%;padding:7px;">手动新建角色卡</button>
      </div>
      ${S.cards.length?S.cards.map(k=>{const isC=k.triggerMode==='constant';return `<div class="card"><div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;"><div class="av bc-av" data-id="${k.id}" style="width:44px;height:44px;border-radius:10px;cursor:pointer;${avStyle(k.avImg)}">${k.avImg?'':escHtml(k.name.slice(0,1))}</div><div style="flex:1;min-width:0;"><div style="display:flex;align-items:center;gap:5px;"><span class="bdot ${isC?'const':'key'}" style="margin:0;"></span><b>${escHtml(k.name)}</b></div><div style="font-size:11px;color:var(--sub);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${isC?'常驻':'关键词: '+(k.keys||[]).slice(0,3).join(',')} · 记忆 ${(k.memories||[]).filter(m=>m.enabled!==false).length}</div></div></div><div style="display:flex;justify-content:space-between;gap:5px;flex-wrap:wrap;"><div style="display:flex;gap:5px;"><button class="bmini bc-av" data-id="${k.id}">头像</button><button class="bmini bc-md" data-id="${k.id}">${isC?'切关键词':'切常驻'}</button><button class="bmini bc-fr" data-id="${k.id}">+微信</button></div><div style="display:flex;gap:5px;"><button class="btn bc-ed" data-id="${k.id}" style="width:auto;padding:5px 10px;font-size:11px;">详细设定</button><button class="bmini danger bc-dl" data-id="${k.id}">删</button></div></div></div>`;}).join(''):'<div class="card" style="text-align:center;color:var(--sub);padding:24px;">暂无角色卡</div>'}`;
    const onI=(o,n)=>{const k=impCard(o,n);if(!k){alertBox('失败','非有效角色卡');return;}toast('已导入：'+k.name);openBackendCards();};
    b.querySelector('#bcF').onclick=()=>{jsonCb=onI;$('jsonIn').value='';$('jsonIn').click();};
    b.querySelector('#bcP').onclick=()=>openPaste('粘贴角色卡 JSON',onI);
    b.querySelector('#bcN').onclick=()=>{drawerScrollMem.cardList=b.scrollTop;const nk={id:'cd_'+Date.now(),name:'新角色',avImg:'',triggerMode:'keyword',keys:['新角色'],description:'',personality:'',scenario:'',system_prompt:'',mes_example:'',first_mes:'',memories:[],boundId:null};S.cards.unshift(nk);getCurSess().boundCardIds.push(nk.id);saveState(true);openBackendCardEdit(nk);};
    b.querySelectorAll('.bc-av').forEach(el=>el.onclick=()=>{drawerScrollMem.cardList=b.scrollTop;const k=S.cards.find(x=>x.id===el.dataset.id);if(k)pickImage(d=>{k.avImg=d;saveState(true);toast('头像已同步更新');openBackendCards();},240);});
    b.querySelectorAll('.bc-md').forEach(el=>el.onclick=()=>{drawerScrollMem.cardList=b.scrollTop;const k=S.cards.find(x=>x.id===el.dataset.id);if(!k)return;k.triggerMode=k.triggerMode==='constant'?'keyword':'constant';if(!k.keys||!k.keys.length)k.keys=autoKeys(k.name);saveState(true);openBackendCards();});
    b.querySelectorAll('.bc-fr').forEach(el=>el.onclick=()=>{const k=S.cards.find(x=>x.id===el.dataset.id);if(!k)return;if(S.contacts.some(x=>x.cardId===k.id)){toast('已是微信好友');return;}addFrCard(k,'');toast('已添加至微信好友：'+k.name);});
    b.querySelectorAll('.bc-ed').forEach(el=>el.onclick=()=>{drawerScrollMem.cardList=b.scrollTop;const k=S.cards.find(x=>x.id===el.dataset.id);if(k)openBackendCardEdit(k);});
    b.querySelectorAll('.bc-dl').forEach(el=>el.onclick=()=>{drawerScrollMem.cardList=b.scrollTop;confirmBox('删除角色卡','确定从后台删除该角色卡？',()=>{S.contacts.forEach(ct=>{if(ct.cardId===el.dataset.id)ct.cardId=null;});S.sessions.forEach(x=>{x.boundCardIds=(x.boundCardIds||[]).filter(id=>id!==el.dataset.id);});S.cards=S.cards.filter(x=>x.id!==el.dataset.id);saveState(true);openBackendCards();});});
    requestAnimationFrame(()=>{b.scrollTop=drawerScrollMem.cardList||0;});
  }
  function openBackendCardEdit(k,keepScroll){
    if(!Array.isArray(k.memories))k.memories=[];if(!Array.isArray(k.keys)||!k.keys.length)k.keys=autoKeys(k.name);
    const b=$('storyDrawerBody'),prevTop=keepScroll?b.scrollTop:0;
    b.dataset.memKey='';setDrawerHead(`角色卡详情 · ${k.name}`,openBackendCards);
    b.innerHTML=`
      <div class="card" style="border-color:var(--b-gold);display:flex;align-items:center;gap:12px;"><div class="av" style="width:54px;height:54px;border-radius:12px;font-size:20px;${avStyle(k.avImg)}">${k.avImg?'':escHtml(k.name.slice(0,1))}</div><div style="flex:1;"><div style="font-size:12px;color:var(--gold);font-weight:700;margin-bottom:6px;">全局同步头像</div><div style="display:flex;gap:6px;"><button class="bmini" id="ceUpAv">上传</button><button class="bmini danger" id="ceClrAv">清除</button></div></div></div>
      <div class="card"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><span>常驻注入（关则为关键词触发）</span><input type="checkbox" id="ceConst" ${k.triggerMode==='constant'?'checked':''} style="width:19px;height:19px;accent-color:var(--blue);"></div><input class="inp" id="ceKeys" value="${escHtml((k.keys||[]).join(', '))}" placeholder="关键词（逗号分隔）"></div>
      <div class="card" style="border-color:var(--gold);"><div class="ctitle"><b style="color:var(--gold);">当前存档专属记忆 (${k.memories.length})</b></div>${k.memories.map((m,i)=>`<div class="mem-item"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;"><label style="font-size:11px;color:var(--gold);"><input type="checkbox" class="mc" data-i="${i}" ${m.enabled!==false?'checked':''}> 记忆#${i+1}</label><div style="display:flex;gap:4px;"><button class="bmini mt-big" data-i="${i}" style="padding:2px 6px;">${ic('expand',11)} 放大</button><button class="bmini danger md" data-i="${i}" style="padding:2px 6px;">删</button></div></div><textarea class="txt mt" data-i="${i}" style="min-height:46px;font-size:12px;">${escHtml(m.text||'')}</textarea></div>`).join('')}<div style="display:flex;gap:6px;margin-top:6px;"><input class="inp" id="nmI" placeholder="新增长期记忆..." style="padding:7px;font-size:12px;"><button class="bmini" id="nmB">添加</button></div></div>
      <div class="card"><div class="ctitle">全名</div><input class="inp" id="ceN" value="${escHtml(k.name)}"></div>
      <div class="card"><div class="ctitle"><span>设定 (Description)</span><button class="bmini" id="ceDBig">${ic('expand',12)} 放大</button></div><textarea class="txt" id="ceD" style="min-height:110px;">${escHtml(k.description||'')}</textarea></div>
      <div class="card"><div class="ctitle"><span>性格 (Personality)</span><button class="bmini" id="cePBig">${ic('expand',12)} 放大</button></div><textarea class="txt" id="ceP" style="min-height:90px;">${escHtml(k.personality||'')}</textarea></div>
      <div class="card"><div class="ctitle"><span>背景 (Scenario)</span><button class="bmini" id="ceSBig">${ic('expand',12)} 放大</button></div><textarea class="txt" id="ceS" style="min-height:66px;">${escHtml(k.scenario||'')}</textarea></div>
      <div class="card"><div class="ctitle"><span>专属指令</span><button class="bmini" id="ceSyBig">${ic('expand',12)} 放大</button></div><textarea class="txt" id="ceSy" style="min-height:66px;">${escHtml(k.system_prompt||'')}</textarea></div>
      <button class="btn" id="ceSv">保存角色卡</button>`;
    b.scrollTop=prevTop;
    bindBigEdit(b,'#ceDBig','#ceD',`${k.name} · 设定 (Description)`);
    bindBigEdit(b,'#cePBig','#ceP',`${k.name} · 性格 (Personality)`);
    bindBigEdit(b,'#ceSBig','#ceS',`${k.name} · 背景 (Scenario)`);
    bindBigEdit(b,'#ceSyBig','#ceSy',`${k.name} · 专属指令`);
    b.querySelectorAll('.mt-big').forEach(btn=>btn.onclick=()=>{const i=btn.dataset.i,ta=b.querySelector(`.mt[data-i="${i}"]`);if(ta)openEditModal(`${k.name} · 记忆#${Number(i)+1}`,ta.value,nv=>{ta.value=nv;},true);});
    const sync=()=>{b.querySelectorAll('.mt').forEach(el=>{if(k.memories[Number(el.dataset.i)])k.memories[Number(el.dataset.i)].text=el.value.trim();});b.querySelectorAll('.mc').forEach(el=>{if(k.memories[Number(el.dataset.i)])k.memories[Number(el.dataset.i)].enabled=el.checked;});k.name=b.querySelector('#ceN').value.trim()||'角色';k.triggerMode=b.querySelector('#ceConst').checked?'constant':'keyword';const ks=b.querySelector('#ceKeys').value.split(/[,，]/).map(s=>s.trim()).filter(Boolean);k.keys=ks.length?ks:autoKeys(k.name);k.description=b.querySelector('#ceD').value.trim();k.personality=b.querySelector('#ceP').value.trim();k.scenario=b.querySelector('#ceS').value.trim();k.system_prompt=b.querySelector('#ceSy').value.trim();};
    b.querySelector('#ceUpAv').onclick=()=>{sync();pickImage(d=>{k.avImg=d;saveState(true);toast('头像已更新');openBackendCardEdit(k,true);},240);};
    b.querySelector('#ceClrAv').onclick=()=>{sync();k.avImg='';saveState(true);openBackendCardEdit(k,true);};
    b.querySelector('#nmB').onclick=()=>{const v=b.querySelector('#nmI').value.trim();if(!v)return;sync();k.memories.push({id:'m_'+Date.now(),text:v,enabled:true});saveState(true);openBackendCardEdit(k,true);};
    b.querySelectorAll('.md').forEach(btn=>btn.onclick=()=>{sync();k.memories.splice(Number(btn.dataset.i),1);saveState(true);openBackendCardEdit(k,true);});
    b.querySelector('#ceSv').onclick=()=>{sync();k.memories=k.memories.filter(m=>m.text&&m.text.trim());if(k.boundId)bindCard(k,k.boundId);else saveState(true);toast('已保存');openBackendCards();};
  }

  function openBackendMap(){
    const b=$('storyDrawerBody');b.dataset.memKey='';setDrawerHead('后台地图地区库',openBackendHub);
    b.innerHTML=`
      <div class="card" style="border-color:var(--b-gold);">
        <div style="font-size:11.5px;color:var(--sub);margin-bottom:8px;">每个地区在地图里独立占一页，创建后可在各窗口设置中勾选加载。</div>
        <div style="display:flex;gap:6px;"><input class="inp" id="mmNewReg" placeholder="新地区名称（如：冰帝学园 / 东京商圈）" style="padding:7px 9px;font-size:12px;"><button class="btn" id="mmAddReg" style="width:auto;padding:7px 12px;white-space:nowrap;">创建地区</button></div>
      </div>
      ${S.mapRegions.length?S.mapRegions.map(reg=>`
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><b>${escHtml(reg.name)} <span style="font-size:11px;color:var(--gold);font-weight:400;">(${(reg.places||[]).length}地点)</span></b><button class="bmini danger mm-del-reg" data-rid="${reg.id}" style="padding:2px 6px;">删地区</button></div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
            ${(reg.places||[]).length?(reg.places||[]).map(pl=>`<span style="display:inline-flex;align-items:center;gap:5px;background:var(--glass-sub);border:1px solid var(--b-light);border-radius:8px;padding:4px 8px;font-size:12px;"><span>${escHtml(pl.name)}${pl.desc?` <small style="color:var(--sub);">(${escHtml(pl.desc)})</small>`:''}</span><span class="mm-del-pl" data-rid="${reg.id}" data-pid="${pl.id}" style="color:#e04347;cursor:pointer;font-weight:700;">×</span></span>`).join(''):'<span style="font-size:11px;color:var(--sub);">暂无小地点</span>'}
          </div>
          <div style="display:grid;grid-template-columns:1.1fr 1.2fr auto;gap:5px;">
            <input class="inp mm-pl-nm" data-rid="${reg.id}" placeholder="小地点名" style="padding:6px 8px;font-size:12px;">
            <input class="inp mm-pl-ds" data-rid="${reg.id}" placeholder="简短备注(选填)" style="padding:6px 8px;font-size:12px;">
            <button class="bmini mm-add-pl" data-rid="${reg.id}">加地点</button>
          </div>
        </div>`).join(''):'<div class="card" style="text-align:center;color:var(--sub);padding:24px;">暂无地区</div>'}`;
    b.querySelector('#mmAddReg').onclick=()=>{const nm=b.querySelector('#mmNewReg').value.trim();if(!nm){toast('请输入地区名');return;}const reg={id:'reg_'+Date.now()+'_'+Math.floor(Math.random()*999),name:nm,places:[]};S.mapRegions.push(reg);getCurSess().boundRegionIds.push(reg.id);saveState(true);toast('已创建并加载进当前窗口');openBackendMap();};
    b.querySelectorAll('.mm-del-reg').forEach(btn=>btn.onclick=()=>{const id=btn.dataset.rid;S.mapRegions=S.mapRegions.filter(x=>x.id!==id);S.sessions.forEach(x=>{x.boundRegionIds=(x.boundRegionIds||[]).filter(k=>k!==id);if(x.curLoc&&x.curLoc.regionId===id)x.curLoc=null;});saveState(true);renderTopLoc();openBackendMap();});
    b.querySelectorAll('.mm-add-pl').forEach(btn=>btn.onclick=()=>{const rid=btn.dataset.rid,reg=S.mapRegions.find(x=>x.id===rid);if(!reg)return;const nm=b.querySelector(`.mm-pl-nm[data-rid="${rid}"]`).value.trim(),ds=b.querySelector(`.mm-pl-ds[data-rid="${rid}"]`).value.trim();if(!nm){toast('请填小地点名');return;}reg.places=reg.places||[];reg.places.push({id:'pl_'+Date.now()+'_'+Math.floor(Math.random()*999),name:nm,desc:ds});saveState(true);openBackendMap();});
    b.querySelectorAll('.mm-del-pl').forEach(sp=>sp.onclick=()=>{const reg=S.mapRegions.find(x=>x.id===sp.dataset.rid);if(!reg)return;reg.places=(reg.places||[]).filter(p=>p.id!==sp.dataset.pid);S.sessions.forEach(x=>{if(x.curLoc&&x.curLoc.placeId===sp.dataset.pid)x.curLoc=null;});saveState(true);renderTopLoc();openBackendMap();});
  }

  function openBackendStats(){
    const b=$('storyDrawerBody');b.dataset.memKey='';setDrawerHead('后台角色数值维度库',openBackendHub);
    b.innerHTML=`
      <div class="card" style="border-color:var(--b-gold);">
        <div style="font-size:11.5px;color:var(--sub);margin-bottom:8px;">在此新增数值维度后，可在各窗口设置中自由勾选是否启用。</div>
        ${S.statDefs.map((sd,idx)=>`<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 0;border-top:1px solid var(--b-light);"><div style="flex:1;"><b>${escHtml(sd.name)}</b> <span style="font-size:11px;color:var(--gold);">上限 ${sd.max}</span><div style="font-size:11px;color:var(--sub);margin-top:2px;">${escHtml(sd.desc||'')}</div></div><button class="bmini danger sd-del" data-i="${idx}" style="padding:2px 6px;">删</button></div>`).join('')}
      </div>
      <div class="card">
        <div class="ctitle"><b style="color:var(--gold);">新建数值维度</b></div>
        <div style="display:grid;grid-template-columns:1.6fr 1fr;gap:8px;margin-bottom:8px;"><input class="inp" id="sdNm" placeholder="如：黑化值 / 信任度"><input type="number" class="inp" id="sdMx" value="100" placeholder="上限"></div>
        <input class="inp" id="sdDs" placeholder="规则说明（给AI参考，可选）" style="margin-bottom:8px;">
        <button class="btn" id="sdAdd">创建到后台库</button>
      </div>`;
    b.querySelectorAll('.sd-del').forEach(btn=>btn.onclick=()=>{if(S.statDefs.length<=1){toast('至少保留1项');return;}const rm=S.statDefs.splice(Number(btn.dataset.i),1)[0];if(rm)S.sessions.forEach(x=>{x.boundStatIds=(x.boundStatIds||[]).filter(k=>k!==rm.id);});saveState(true);openBackendStats();});
    b.querySelector('#sdAdd').onclick=()=>{const nm=b.querySelector('#sdNm').value.trim();if(!nm){toast('请填名称');return;}if(S.statDefs.some(x=>x.name===nm)){toast('已存在');return;}const obj={id:'st_'+Date.now(),name:nm,max:Math.max(1,Number(b.querySelector('#sdMx').value)||100),desc:b.querySelector('#sdDs').value.trim()};S.statDefs.push(obj);getCurSess().boundStatIds.push(obj.id);saveState(true);toast('已创建并加载进当前窗口');openBackendStats();};
  }

  function openBackendTheme(){
    const u=S.uiTheme,b=$('storyDrawerBody');b.dataset.memKey='';setDrawerHead('外观与全局美化（当前存档独立）',openBackendHub);
    b.innerHTML=`
      <div class="card" style="border-color:var(--gold);">
        <div class="ctitle"><b style="color:var(--gold);">整体默认背景色（一键同步全站）</b></div>
        <div class="color-row"><input type="color" id="uiAppBg" value="${u.appBgColor||'#0b0c10'}"><span style="font-size:12px;color:var(--sub);">自选颜色或点下方一键配色：</span></div>
        <div class="preset-dots">
          <span class="pdot app-pd" data-c="#0b0c10" data-txt="#eceef2" data-ai="#14161e" data-pt="#ffffff" data-bc1="#1e202a" data-bc2="#14161e" data-bt="#f2f3f7" style="background:#0b0c10;color:#fff;">曜石黑</span>
          <span class="pdot app-pd" data-c="#f6f1e7" data-txt="#3a2f27" data-ai="#ffffff" data-pt="#3a2f27" data-bc1="#faf4e8" data-bc2="#efe6d5" data-bt="#3a2f27" style="background:#f6f1e7;color:#3a2f27;">暖米白</span>
          <span class="pdot app-pd" data-c="#fdf2f6" data-txt="#3b2830" data-ai="#ffffff" data-pt="#3b2830" data-bc1="#fff5f8" data-bc2="#f8e6ee" data-bt="#3b2830" style="background:#fdf2f6;color:#3b2830;">樱花奶粉</span>
          <span class="pdot app-pd" data-c="#edf3f8" data-txt="#233242" data-ai="#ffffff" data-pt="#233242" data-bc1="#f2f7fc" data-bc2="#e3edf6" data-bt="#233242" style="background:#edf3f8;color:#233242;">雾霾海盐</span>
          <span class="pdot app-pd" data-c="#1b1f2b" data-txt="#e8ebf4" data-ai="#222736" data-pt="#ffffff" data-bc1="#252b3b" data-bc2="#1b1f2b" data-bt="#e8ebf4" style="background:#1b1f2b;color:#fff;">深海蓝灰</span>
        </div>
      </div>
      <div class="card" style="border-color:var(--b-gold);">
        <div class="ctitle"><b style="color:var(--gold);">主剧情正文顶部羽化渐隐高度</b><span id="uiFadeV">${u.stTopFade??36}px</span></div>
        <input type="range" id="uiFade" min="0" max="120" step="2" value="${u.stTopFade??36}" style="width:100%;">
      </div>
      <div class="card" style="display:flex;justify-content:space-between;align-items:center;border-color:var(--b-gold);"><div><b style="color:var(--gold);">HTML / Markdown 渲染与实时预览</b></div><input type="checkbox" id="uiRH" ${u.stRenderHtml?'checked':''} style="width:20px;height:20px;accent-color:var(--gold);"></div>
      <div class="card"><div class="ctitle"><span>底部悬浮输入卡配色 / 文字色 / 不透明</span><span id="uiBAV">${u.stBarAlpha??82}%</span></div><div class="color-row"><input type="color" id="uiBC1" value="${u.stBarCol1||'#1e202a'}"><input type="color" id="uiBC2" value="${u.stBarCol2||'#14161e'}"><input type="color" id="uiBT" value="${u.stBarText||'#f2f3f7'}"><input type="range" id="uiBA" min="0" max="100" value="${u.stBarAlpha??82}" style="flex:1;"></div></div>
      <div class="card"><div class="ctitle"><span>主剧情背景图与专属底色</span><button class="bmini danger" id="uiCSB">清图</button></div><div style="display:flex;gap:8px;align-items:center;"><button class="bmini" id="uiUSB" style="flex:1;padding:8px;">上传背景图</button><input type="color" id="uiSBC" value="${u.stBgColor}" style="width:42px;height:34px;border:1px solid var(--b-gold);border-radius:8px;background:none;"></div></div>
      <div class="card"><div class="ctitle"><span>用户气泡颜色&透明度（0%为完全透明）</span><span id="uiUAV">${u.stUserAlpha}%</span></div><div class="color-row"><input type="color" id="uiUC" value="${u.stUserColor}"><input type="range" id="uiUA" min="0" max="100" value="${u.stUserAlpha}" style="flex:1;"></div></div>
      <div class="card"><div class="ctitle"><span>AI气泡颜色&透明度（0%为完全透明）</span><span id="uiAAV">${u.stAiAlpha}%</span></div><div class="color-row"><input type="color" id="uiAC" value="${u.stAiColor}"><input type="range" id="uiAA" min="0" max="100" value="${u.stAiAlpha}" style="flex:1;"></div></div>
      <div class="card"><div class="ctitle"><span>正文文字色（AI与用户同步）&字号</span><span id="uiSFV">${u.stFontSize}px</span></div><div class="color-row"><input type="color" id="uiST" value="${u.stTextColor}"><input type="range" id="uiSF" min="12" max="20" step="0.5" value="${u.stFontSize}" style="flex:1;"></div></div>
      <div class="card"><div class="ctitle">自定义剧情页 CSS</div><textarea class="txt" id="uiSC" style="min-height:66px;font-family:monospace;font-size:11px;">${escHtml(u.stCustomCss||'')}</textarea></div>
      <div style="display:flex;gap:8px;margin-bottom:14px;"><button class="bmini danger" id="uiSR" style="flex:1;padding:10px;">恢复默认</button><button class="btn" id="uiSS" style="flex:2;">保存并应用</button></div>`;
    const lv=()=>{
      u.appBgColor=b.querySelector('#uiAppBg').value;
      u.stTopFade=Number(b.querySelector('#uiFade').value);
      u.stRenderHtml=b.querySelector('#uiRH').checked;
      u.stBarCol1=b.querySelector('#uiBC1').value;
      u.stBarCol2=b.querySelector('#uiBC2').value;
      u.stBarText=b.querySelector('#uiBT').value;
      u.stBarAlpha=Number(b.querySelector('#uiBA').value);
      u.stBgColor=b.querySelector('#uiSBC').value;
      u.stUserColor=b.querySelector('#uiUC').value;
      u.stUserAlpha=Number(b.querySelector('#uiUA').value);
      u.stAiColor=b.querySelector('#uiAC').value;
      u.stAiAlpha=Number(b.querySelector('#uiAA').value);
      u.stTextColor=b.querySelector('#uiST').value;
      u.stFontSize=Number(b.querySelector('#uiSF').value);
      u.stCustomCss=b.querySelector('#uiSC').value;
      b.querySelector('#uiFadeV').textContent=u.stTopFade+'px';
      b.querySelector('#uiBAV').textContent=u.stBarAlpha+'%';
      b.querySelector('#uiUAV').textContent=u.stUserAlpha+'%';
      b.querySelector('#uiAAV').textContent=u.stAiAlpha+'%';
      b.querySelector('#uiSFV').textContent=u.stFontSize+'px';
      applyUiTheme();
    };
    b.querySelector('#uiAppBg').oninput=e=>{
      const c=e.target.value;
      u.appBgColor=c;u.stBgColor=c;u.wcBgColor=c;u.stBarCol1=c;u.stBarCol2=c;
      u.stBarText=isLightHex(c)?'#352a24':'#f2f3f7';
      b.querySelector('#uiSBC').value=c;b.querySelector('#uiBC1').value=c;
      b.querySelector('#uiBC2').value=c;b.querySelector('#uiBT').value=u.stBarText;
      applyUiTheme();
    };
    b.querySelectorAll('.app-pd').forEach(p=>p.onclick=()=>{
      const c=p.dataset.c,t=p.dataset.txt,ai=p.dataset.ai,pt=p.dataset.pt;
      u.appBgColor=c;u.stBgColor=c;u.wcBgColor=c;u.stTextColor=t;u.stAiColor=ai;u.phoneTextColor=pt;
      u.stBarCol1=p.dataset.bc1;u.stBarCol2=p.dataset.bc2;u.stBarText=p.dataset.bt;
      b.querySelector('#uiAppBg').value=c;b.querySelector('#uiSBC').value=c;b.querySelector('#uiST').value=t;
      b.querySelector('#uiAC').value=ai;b.querySelector('#uiBC1').value=p.dataset.bc1;
      b.querySelector('#uiBC2').value=p.dataset.bc2;b.querySelector('#uiBT').value=p.dataset.bt;
      applyUiTheme();saveState(true);toast('已一键同步全站同色系');
    });
    ['#uiFade','#uiBC1','#uiBC2','#uiBT','#uiBA','#uiSBC','#uiUC','#uiUA','#uiAC','#uiAA','#uiST','#uiSF'].forEach(s=>b.querySelector(s).oninput=lv);
    b.querySelector('#uiRH').onchange=()=>{lv();renderStory(true);};
    b.querySelector('#uiUSB').onclick=()=>pickImage(d=>{u.stBgImg=d;applyUiTheme();saveState(true);toast('背景已更新');});
    b.querySelector('#uiCSB').onclick=()=>{u.stBgImg='';applyUiTheme();saveState(true);};
    b.querySelector('#uiSR').onclick=()=>{Object.assign(u,JSON.parse(JSON.stringify(DEFAULT_UI)));applyUiTheme();saveState(true);renderStory(true);openBackendTheme();toast('已恢复默认');};
    b.querySelector('#uiSS').onclick=()=>{lv();saveState(true);renderStory(true);toast('已保存并应用');};
  }

  $('btnStorySet').onclick=()=>{
    const cfg=S.story.api,sess=getCurSess(),b=$('storyDrawerBody'),curSp=getSessStoryProv(sess),curIp=getSessImgProv(sess);
    b.dataset.memKey='';
    setDrawerHead(`当前窗口设置 · ${sess.title}`,null);
    const wbHtml=S.worldBooks.length?S.worldBooks.map(bk=>{
      const chk=(sess.boundWbIds||[]).includes(bk.id)?'checked':'';
      return `<label style="display:flex;align-items:center;justify-content:space-between;padding:4px 0;font-size:12.5px;"><span style="display:flex;align-items:center;gap:7px;overflow:hidden;"><input type="checkbox" class="ws-wb" value="${bk.id}" ${chk} style="accent-color:var(--gold);"><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(bk.name)}</span></span><span style="font-size:10px;color:var(--sub);">${bk.entries.length}条</span></label>`;
    }).join(''):'<div style="font-size:11px;color:var(--sub);">请先在后台全局设置中添加</div>';

    const ccHtml=S.cards.length?S.cards.map(k=>{
      const chk=(sess.boundCardIds||[]).includes(k.id)?'checked':'';
      return `<label style="display:flex;align-items:center;justify-content:space-between;padding:4px 0;font-size:12.5px;"><span style="display:flex;align-items:center;gap:7px;"><input type="checkbox" class="ws-cc" value="${k.id}" ${chk} style="accent-color:var(--gold);"><span class="bdot ${k.triggerMode==='constant'?'const':'key'}" style="margin:0;"></span><span>${escHtml(k.name)}</span></span><span style="font-size:10px;color:var(--gold);">${k.triggerMode==='constant'?'常驻':'关键词'}</span></label>`;
    }).join(''):'<div style="font-size:11px;color:var(--sub);">暂无角色卡</div>';

    const rgHtml=S.mapRegions.length?S.mapRegions.map(r=>{
      const chk=(sess.boundRegionIds||[]).includes(r.id)?'checked':'';
      const plCnt=(r.places||[]).length;
      return `<label style="display:flex;align-items:center;justify-content:space-between;padding:4px 0;font-size:12.5px;"><span style="display:flex;align-items:center;gap:7px;"><input type="checkbox" class="ws-rg" value="${r.id}" ${chk} style="accent-color:var(--gold);"><span>${escHtml(r.name)}</span></span><span style="font-size:10px;color:var(--sub);">${plCnt}地点</span></label>`;
    }).join(''):'<div style="font-size:11px;color:var(--sub);">暂无地图地区</div>';

    const sdHtml=S.statDefs.map(sd=>{
      const chk=(sess.boundStatIds||[]).includes(sd.id)?'checked':'';
      return `<label style="display:flex;align-items:center;justify-content:space-between;padding:4px 0;font-size:12.5px;"><span style="display:flex;align-items:center;gap:7px;"><input type="checkbox" class="ws-sd" value="${sd.id}" ${chk} style="accent-color:var(--gold);"><span>${escHtml(sd.name)}</span></span><span style="font-size:10px;color:var(--sub);">上限${sd.max}</span></label>`;
    }).join('');

    b.innerHTML=`
      <div class="card"><div class="ctitle">窗口名称</div><input class="inp" id="wsTitle" value="${escHtml(sess.title)}"></div>
      <div class="card" style="border-color:rgba(82,196,26,.5);"><div class="ctitle"><b style="color:#389e0d;">小手机记忆绑定窗口</b></div><select class="sel" id="wsPB">${S.sessions.map(x=>`<option value="${x.id}" ${x.id===S.phoneLinkedSessionId?'selected':''}>${escHtml(x.title)}（${calcStats(x).rounds}轮）</option>`).join('')}</select></div>

      <div class="card" style="border-color:var(--b-gold);">
        <div class="ctitle"><b style="color:var(--gold);">本窗口剧情 API 线路与模型</b></div>
        <select class="sel" id="wsSp" style="margin-bottom:7px;">${S.storyProviders.map(p=>`<option value="${p.id}" ${p.id===curSp.id?'selected':''}>${escHtml(p.name)} (${p.vendor})</option>`).join('')}</select>
        <select class="sel" id="wsSm" style="margin-bottom:8px;"></select>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:7px;margin-bottom:8px;">
          <div><div style="font-size:10.5px;color:var(--sub);">温度</div><input type="number" step="0.05" min="0" max="2" class="inp" id="wsTp" value="${cfg.temp}" style="padding:6px;"></div>
          <div><div style="font-size:10.5px;color:var(--sub);">Top_P</div><input type="number" step="0.05" min="0" max="1" class="inp" id="wsPP" value="${cfg.topP}" style="padding:6px;"></div>
          <div><div style="font-size:10.5px;color:var(--sub);">携带条数</div><input type="number" min="4" max="2000" class="inp" id="wsTr" value="${cfg.maxTurns}" style="padding:6px;"></div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <span style="font-size:12.5px;">输出方式</span>
          <select class="sel" id="wsStrMode" style="width:175px;padding:6px;font-size:12px;">
            <option value="1" ${sess.stream!==false?'selected':''}>流式输出（打字机）</option>
            <option value="0" ${sess.stream===false?'selected':''}>非流式输出（整段一次出）</option>
          </select>
        </div>
        <label style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;padding:6px 0;border-top:1px solid var(--b-light);"><span>开启状态卡渲染（自动识别世界书栏目）</span><input type="checkbox" id="wsStCard" ${sess.statusCardEnabled!==false?'checked':''} style="width:18px;height:18px;accent-color:var(--gold);"></label>
        <label style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;padding:6px 0;border-top:1px solid var(--b-light);"><span>开启剧情行动选项渲染（含 CG 剧场）</span><input type="checkbox" id="wsChEn" ${sess.choicesEnabled!==false?'checked':''} style="width:18px;height:18px;accent-color:var(--gold);"></label>
        <label style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;padding-top:6px;border-top:1px solid var(--b-light);"><span>允许本窗口使用 MCP 调用手机与AI编写</span><input type="checkbox" id="wsMcp" ${sess.mcpEnabled!==false?'checked':''} style="width:18px;height:18px;accent-color:var(--ok);"></label>
      </div>

      <div class="card" style="border-color:rgba(249,140,180,.42);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><b style="color:#d84b82;">本窗口生图设置（默认 9:16 竖屏）</b><input type="checkbox" id="wsIgEn" ${sess.imgEnabled?'checked':''} style="width:18px;height:18px;accent-color:#f98cb4;"></div>
        <select class="sel" id="wsIp" style="margin-bottom:7px;">${S.imgProviders.map(p=>`<option value="${p.id}" ${p.id===curIp.id?'selected':''}>${escHtml(p.name)}</option>`).join('')}</select>
        <select class="sel" id="wsIm" style="margin-bottom:8px;"></select>
        <div class="ctitle" style="margin-bottom:4px;"><span style="font-size:11px;color:var(--sub);">生图系统提示词 / 画面风格要求</span><button class="bmini" id="wsIgSysBig">${ic('expand',11)} 放大</button></div>
        <textarea class="txt" id="wsIgSys" style="min-height:62px;font-size:12px;margin-bottom:7px;">${escHtml(sess.imgSysPrompt||'')}</textarea>
        <label style="display:flex;justify-content:space-between;align-items:center;font-size:12px;"><span>自动提炼并脱敏英文绘画 Prompt</span><input type="checkbox" id="wsIgP" ${sess.imgUsePromptLLM!==false?'checked':''} style="width:17px;height:17px;accent-color:#f98cb4;"></label>
      </div>

      <div class="card"><div class="ctitle"><span>本窗口系统提示词</span><button class="bmini" id="wsSysBig">${ic('expand',12)} 放大</button></div><textarea class="txt" id="wsSys" style="min-height:80px;">${escHtml(sess.sysPrompt||'')}</textarea></div>
      <div class="card"><div class="ctitle"><b>勾选世界书</b><span style="font-size:11px;color:var(--sub);">深度<input type="number" id="wsDepth" value="${sess.wbScanDepth||6}" style="width:42px;margin-left:4px;background:var(--inp-bg);border:1px solid var(--b-gold);border-radius:5px;color:var(--text);text-align:center;"></span></div>${wbHtml}</div>
      <div class="card"><div class="ctitle"><b>勾选角色卡</b></div>${ccHtml}</div>
      <div class="card"><div class="ctitle"><b>勾选地图地区</b></div>${rgHtml}</div>
      <div class="card"><div class="ctitle"><b>勾选角色数值维度</b></div>${sdHtml}</div>

      <div class="card" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <button class="bmini" id="wsExpChat" style="padding:9px;">导出本窗口对话</button>
        <button class="bmini" id="wsImpChat" style="padding:9px;">导入对话JSON</button>
      </div>
      <div style="display:flex;gap:8px;margin-bottom:14px;"><button class="bmini danger" id="wsClr" style="flex:1;padding:10px;">清空本窗口</button><button class="btn" id="wsSav" style="flex:2;">保存窗口配置</button></div>`;
    b.scrollTop=0;
    bindBigEdit(b,'#wsSysBig','#wsSys',`${sess.title} · 系统提示词`);
    bindBigEdit(b,'#wsIgSysBig','#wsIgSys',`${sess.title} · 生图系统提示词`);

    const fillSpModels=(pid,pref)=>{
      const p=S.storyProviders.find(x=>x.id===pid)||S.storyProviders[0];
      const ms=getProvActiveModels(p);
      const cur=pref&&ms.includes(pref)?pref:(ms.includes(p.model)?p.model:ms[0]);
      b.querySelector('#wsSm').innerHTML=ms.map(m=>`<option value="${m}" ${m===cur?'selected':''}>${m}</option>`).join('');
    };
    const fillIpModels=(pid,pref)=>{
      const p=S.imgProviders.find(x=>x.id===pid)||S.imgProviders[0];
      const ms=getProvActiveModels(p);
      const cur=pref&&ms.includes(pref)?pref:(ms.includes(p.model)?p.model:ms[0]);
      b.querySelector('#wsIm').innerHTML=ms.map(m=>`<option value="${m}" ${m===cur?'selected':''}>${m}</option>`).join('');
    };
    fillSpModels(curSp.id,sess.storyModel);
    fillIpModels(curIp.id,sess.imgModel);
    b.querySelector('#wsSp').onchange=e=>fillSpModels(e.target.value,'');
    b.querySelector('#wsIp').onchange=e=>fillIpModels(e.target.value,'');
    b.querySelector('#wsExpChat').onclick=()=>{
      const exp={version:1,type:'chat_history',title:sess.title,exportedAt:Date.now(),messages:sess.messages.map(m=>({role:m.role,content:m.content,ts:m.ts||Date.now(),swipes:m.swipes,swipeIdx:m.swipeIdx}))};
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([JSON.stringify(exp,null,2)],{type:'application/json'}));
      a.download=`${sess.title}_chat_${new Date().toISOString().slice(0,10)}.json`;
      a.click();
      toast('已导出本窗口对话 JSON');
    };
    b.querySelector('#wsImpChat').onclick=()=>{
      jsonCb=o=>{
        const arr=Array.isArray(o)?o:(Array.isArray(o?.messages)?o.messages:(Array.isArray(o?.data?.messages)?o.data.messages:null));
        if(!arr||!arr.length){alertBox('导入失败','未识别到有效的对话 messages 数组');return;}
        sess.messages=arr.map((m,i)=>{
          const txt=typeof m.content==='string'?m.content:(Array.isArray(m.parts)?m.parts.map(p=>p.text||'').join(''):String(m.text||''));
          const role=(m.role==='user'||m.role==='human')?'user':'assistant';
          const sw=Array.isArray(m.swipes)&&m.swipes.length?m.swipes:[{text:txt,model:'导入记录',ts:m.ts||Date.now()}];
          return{id:'imp_'+Date.now()+'_'+i,role,content:txt,swipes:sw,swipeIdx:Math.min(sw.length-1,Number(m.swipeIdx)||0),ts:m.ts||Date.now()};
        });
        saveState(true);renderStory(false);$('storyDrawer').classList.remove('show');
        toast(`已导入 ${sess.messages.length} 条对话`);
      };
      $('jsonIn').value='';$('jsonIn').click();
    };
    b.querySelector('#wsClr').onclick=()=>confirmBox('清空本窗口',`确定清空【${escHtml(sess.title)}】的全部剧情和数值？`,()=>{
      stopStoryGen(sess.id);sess.messages=[];sess.charStats={};sess.curLoc=null;
      saveState(true);renderTopLoc();renderStory(false);$('storyDrawer').classList.remove('show');
    });
    b.querySelector('#wsSav').onclick=()=>{
      sess.title=b.querySelector('#wsTitle').value.trim()||sess.title;
      S.phoneLinkedSessionId=b.querySelector('#wsPB').value;
      sess.storyProviderId=b.querySelector('#wsSp').value;
      sess.storyModel=b.querySelector('#wsSm').value;
      const sp=getSessStoryProv(sess);if(sp)sp.model=sess.storyModel;
      cfg.temp=Number(b.querySelector('#wsTp').value)??1;
      cfg.topP=Number(b.querySelector('#wsPP').value)??0.95;
      cfg.maxTurns=Math.max(4,parseInt(b.querySelector('#wsTr').value)||500);
      sess.stream=b.querySelector('#wsStrMode').value==='1';
      sess.statusCardEnabled=b.querySelector('#wsStCard').checked;
      sess.choicesEnabled=b.querySelector('#wsChEn').checked;
      sess.mcpEnabled=b.querySelector('#wsMcp').checked;
      sess.imgEnabled=b.querySelector('#wsIgEn').checked;
      sess.imgProviderId=b.querySelector('#wsIp').value;
      sess.imgModel=b.querySelector('#wsIm').value;
      sess.imgSysPrompt=b.querySelector('#wsIgSys').value.trim();
      sess.imgUsePromptLLM=b.querySelector('#wsIgP').checked;
      sess.sysPrompt=b.querySelector('#wsSys').value.trim();
      sess.wbScanDepth=Math.max(1,parseInt(b.querySelector('#wsDepth').value)||6);
      sess.boundWbIds=Array.from(b.querySelectorAll('.ws-wb:checked')).map(x=>x.value);
      sess.boundCardIds=Array.from(b.querySelectorAll('.ws-cc:checked')).map(x=>x.value);
      sess.boundRegionIds=Array.from(b.querySelectorAll('.ws-rg:checked')).map(x=>x.value);
      sess.boundStatIds=Array.from(b.querySelectorAll('.ws-sd:checked')).map(x=>x.value);
      if(sess.curLoc&&!sess.boundRegionIds.includes(sess.curLoc.regionId))sess.curLoc=null;
      syncQuickModelBar();saveState(true);renderTopLoc();renderStory(true);
      $('storyDrawer').classList.remove('show');
      toast('当前窗口配置已保存');
    };
  };

  function calcStats(sess){
    const maxT=Math.max(2,Number(S.story.api.maxTurns)||500),all=sess.messages||[],sent=all.slice(-maxT);
    const rounds=Math.max(all.filter(m=>m.role==='user').length,all.filter(m=>m.role==='assistant').length);
    const sysTk=estTokens(sess.sysPrompt||''),histObjs=sent.map(m=>({role:m.role,content:m.content}));
    const trigCards=getMatchedCards(sess,histObjs,''),cBlk=trigCards.map(formatCardWithMemories).join('\n\n---\n\n');
    const cardTk=estTokens(cBlk),isPh=sess.id===S.phoneLinkedSessionId,phTk=estTokens(isPh?collectPhoneMem(sess):'');
    const lmTk=estTokens((sess.longMemories||[]).filter(m=>m.enabled!==false).map(m=>m.text).join('\n'));
    const mat=getMatchedWb(sess,(sess.sysPrompt||'')+'\n'+cBlk,histObjs,'',true);
    const wbTrTk=mat.reduce((s,e)=>s+estTokens(`[${e.comment}]\n${e.content}`),0);
    let wbAllTk=0,wbAllCnt=0;
    getActiveBooksForSess(sess).forEach(bk=>{
      (bk.entries||[]).forEach(e=>{
        if(!e.disable&&e.content.trim()){wbAllCnt++;wbAllTk+=estTokens(`[${e.comment}]\n${e.content}`);}
      });
    });
    const hSentTk=sent.reduce((s,m)=>s+estTokens(m.content)+4,0);
    let attTk=0,attFiles=0,attImgs=0;const sLen=sent.length;
    sent.forEach((m,idx)=>{
      const csw=m.swipes?.[m.swipeIdx||0];
      const atts=Array.isArray(csw?.attachments)?csw.attachments:(Array.isArray(m.attachments)?m.attachments:[]);
      atts.forEach(a=>{
        if(a.type==='file'&&a.text){attFiles++;attTk+=estTokens(`【附件文件：${a.name}】\n${a.text}`);}
        else if(a.type==='image'&&a.data){attImgs++;if(sLen-idx<=6)attTk+=850;}
      });
    });
    const tot=sysTk+lmTk+cardTk+wbTrTk+phTk+hSentTk+attTk;
    return{rounds,totalMsgs:all.length,sentCnt:sent.length,maxT,sysTk,lmTk,cardTk,trigCardCnt:trigCards.length,boundCardCnt:getBoundCardsForSess(sess).length,isPh,phTk,wbTrCnt:mat.length,wbTrTk,wbAllCnt,wbAllTk,hSentTk,attTk,attFiles,attImgs,tot,pct:Math.min(100,(tot/MAX_CTX)*100),rem:Math.max(0,MAX_CTX-tot)};
  }
  $('btnCtxInfo').onclick=()=>{
    const sess=getCurSess(),st=calcStats(sess),b=$('storyDrawerBody');
    b.dataset.memKey='';
    setDrawerHead(`上下文容量 (1M) · ${sess.title}`,null);
    const lmCnt=(sess.longMemories||[]).filter(m=>m.enabled!==false).length;
    b.innerHTML=`<div class="card" style="border-color:var(--gold);"><div style="display:flex;justify-content:space-between;align-items:baseline;"><b style="color:var(--gold);font-size:15px;">已用 ${fmtNum(st.tot)} / 1,000,000</b><span style="font-size:12px;color:var(--gold);font-weight:700;">${st.pct.toFixed(2)}%</span></div><div class="ctx-track"><div class="ctx-fill" style="width:${Math.max(st.tot>0?1:0,st.pct)}%;"></div></div><div style="display:flex;justify-content:space-between;font-size:11px;color:var(--sub);"><span>剩余：${st.rem.toLocaleString()} tk</span><span>当前对话：<b>${st.rounds} 轮</b>（${st.totalMsgs} 条）</span></div></div><div class="card"><div class="ctitle"><b style="color:var(--gold);">当前窗口上下文构成</b></div><div class="ctx-row"><span>系统提示词</span><b>${st.sysTk.toLocaleString()} tk</b></div><div class="ctx-row"><span>窗口长期记忆 (${lmCnt}条)</span><b>${st.lmTk.toLocaleString()} tk</b></div><div class="ctx-row"><span>本次触发世界书 (${st.wbTrCnt}条)</span><b>${st.wbTrTk.toLocaleString()} tk</b></div><div class="ctx-row"><span style="color:var(--sub);font-size:11.5px;">　↳ 本窗已勾选世界书 (${getActiveBooksForSess(sess).length}本/${st.wbAllCnt}条)</span><span style="color:var(--sub);font-size:11.5px;">${st.wbAllTk.toLocaleString()} tk</span></div><div class="ctx-row"><span>本次触发角色卡 (${st.trigCardCnt}/${st.boundCardCnt}张)</span><b>${st.cardTk.toLocaleString()} tk</b></div><div class="ctx-row"><span>小手机同步记忆 ${st.isPh?'<span style="color:var(--ok);font-size:10px;">(已绑定)</span>':'<span style="color:var(--sub);font-size:10px;">(未绑定)</span>'}</span><b>${st.phTk.toLocaleString()} tk</b></div><div class="ctx-row"><span>剧情对话 (携 ${st.sentCnt}/${st.totalMsgs} 条)</span><b>${st.hSentTk.toLocaleString()} tk</b></div><div class="ctx-row"><span>附件占用 (${st.attFiles}文件 / ${st.attImgs}图)</span><b>${st.attTk.toLocaleString()} tk</b></div></div>`;
  };

  function openSessSidebar(){
    const body=$('sessDrawerBody'),curS=getCurSess(),phS=getPhoneSess();
    const listHtml=S.sessions.map(ss=>{
      const isC=ss.id===curS.id,isP=ss.id===phS.id,isRun=isSessBusy(ss.id),st=calcStats(ss);
      const wbCnt=getActiveBooksForSess(ss).length;
      return `<div class="sess-item ${isC?'active':''}" data-sid="${ss.id}"><div style="font-weight:700;font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(ss.title)}${isC?'<span class="sess-badge cur">当前</span>':''}${isP?'<span class="sess-badge ph">手机源</span>':''}${isRun?'<span class="sess-badge run">生成中</span>':''}</div><div style="font-size:11px;color:var(--sub);margin-top:5px;">${st.rounds} 轮 · ${ss.stream===false?'非流式':'流式'} · ${ss.statusCardEnabled===false?'无状态卡':'状态卡开'} · ${wbCnt}书</div><div style="display:flex;gap:6px;margin-top:9px;flex-wrap:wrap;">${!isP?`<button class="bmini s-bind-ph" data-sid="${ss.id}">绑给手机</button>`:''}<button class="bmini s-ren" data-sid="${ss.id}">改名</button>${S.sessions.length>1?`<button class="bmini danger s-rm" data-sid="${ss.id}">删除</button>`:''}</div></div>`;
    }).join('');
    body.innerHTML=`<div id="pluginSidebarTop"></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:12px;"><button class="btn" id="btnNewBlank" style="padding:9px 6px;font-size:12px;">新开空白窗口</button><button class="bmini" id="btnNewClone" style="padding:9px 6px;font-size:11.5px;">复制配置新开</button></div><div class="card" style="border-color:rgba(82,196,26,.45);padding:10px 12px;margin-bottom:12px;"><div style="font-size:11px;color:#389e0d;font-weight:700;">小手机记忆绑定源 · 支持多窗口同时生成</div><div style="font-size:12px;margin-top:3px;">当前锁定：<b>${escHtml(phS.title)}</b></div></div><div style="font-size:11.5px;color:var(--sub);margin:0 2px 8px;">全部窗口 (${S.sessions.length}个)</div>${listHtml}`;
    const topSlot=body.querySelector('#pluginSidebarTop');
    pluginHooks.onSidebarTop.forEach(fn=>{try{fn(topSlot);}catch(_){}});
    body.querySelector('#btnNewBlank').onclick=()=>{const ns=makeSess(`窗口 ${S.sessions.length+1}`);S.sessions.unshift(ns);S.activeSessionId=ns.id;saveState(true);$('sessDrawer').classList.remove('show');syncQuickModelBar();syncSendBtn();renderTopLoc();renderStory(false);toast('已新开：'+ns.title);};
    body.querySelector('#btnNewClone').onclick=()=>{const ns=makeSess(`窗口 ${S.sessions.length+1}`,getCurSess());S.sessions.unshift(ns);S.activeSessionId=ns.id;saveState(true);$('sessDrawer').classList.remove('show');syncQuickModelBar();syncSendBtn();renderTopLoc();renderStory(false);toast('已复制配置新开：'+ns.title);};
    body.querySelectorAll('.sess-item').forEach(el=>el.onclick=e=>{if(e.target.closest('button'))return;S.activeSessionId=el.dataset.sid;saveState(true);$('sessDrawer').classList.remove('show');$('searchInput').value='';runSearch();syncQuickModelBar();syncSendBtn();renderTopLoc();renderStory(false);toast('已切换至：'+getCurSess().title);});
    body.querySelectorAll('.s-bind-ph').forEach(b=>b.onclick=()=>{S.phoneLinkedSessionId=b.dataset.sid;saveState(true);openSessSidebar();toast('小手机已绑定：'+getPhoneSess().title);});
    body.querySelectorAll('.s-ren').forEach(b=>b.onclick=()=>{const s=S.sessions.find(x=>x.id===b.dataset.sid);if(!s)return;openFormModal('重命名窗口',[{key:'t',label:'新窗口名称',value:s.title}],d=>{if(d.t&&d.t.trim()){s.title=d.t.trim();saveState(true);openSessSidebar();}});});
    body.querySelectorAll('.s-rm').forEach(b=>b.onclick=()=>{if(S.sessions.length<=1)return;const s=S.sessions.find(x=>x.id===b.dataset.sid);if(!s)return;confirmBox('删除窗口',`确定删除【${escHtml(s.title)}】？`,()=>{stopStoryGen(s.id);S.sessions=S.sessions.filter(x=>x.id!==s.id);if(S.activeSessionId===s.id)S.activeSessionId=S.sessions[0].id;if(S.phoneLinkedSessionId===s.id)S.phoneLinkedSessionId=S.sessions[0].id;saveState(true);syncQuickModelBar();syncSendBtn();renderTopLoc();renderStory(false);openSessSidebar();});});
    $('sessDrawer').classList.add('show');
  }
  $('btnSessMenu').onclick=openSessSidebar;$('closeSessDrawer').onclick=()=>$('sessDrawer').classList.remove('show');
  $('sessDrawer').onclick=e=>{if(e.target===$('sessDrawer'))$('sessDrawer').classList.remove('show');};

  let sHits=[],sPos=0;
  function runSearch(){
    const q=$('searchInput').value.trim().toLowerCase(),ms=getCurSess().messages;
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

  function stopStoryGen(sid){const id=sid||getCurSess().id,job=runningGens[id];if(job&&job.ctrl){job.userAborted=true;job.ctrl.abort();}}
  function stopAllGens(){Object.keys(runningGens).forEach(id=>stopStoryGen(id));}

  function renderStory(keep){
    previewHtmlList=[];
    const sess=getCurSess(),sid=sess.id,ms=sess.messages,prev=feedEl.scrollTop,rich=!!S.uiTheme.stRenderHtml;
    const job=runningGens[sid],curBusy=!!job;
    syncSendBtn();
    $('storyNavFab').style.display=ms.length?'flex':'none';
    if(!ms.length){
      $('storyNavFab').classList.remove('show');
      const wbLen=getActiveBooksForSess(sess).length;
      const ccLen=getBoundCardsForSess(sess).length;
      const isPhTag=sess.id===S.phoneLinkedSessionId?'(已绑手机)':'';
      const stLbl=sess.statusCardEnabled!==false?'开':'关';
      feedEl.innerHTML=`<div style="margin:auto;text-align:center;color:var(--sub);font-size:13px;padding:30px 18px;line-height:1.85;">当前窗口：<b style="color:var(--gold);">${escHtml(sess.title)}</b> ${isPhTag}<br>已勾选 <b>${wbLen}</b> 世界书 · <b>${ccLen}</b> 角色卡 · 状态卡：<b>${stLbl}</b><br>点左上角菜单可切换存档、多窗口并发对话与管理后台库。</div>`;
      return;
    }
    const firstStatName=getActiveStatsForSess(sess)[0]?.name||'好感度';
    const lastIdx=ms.length-1,showStatusCard=sess.statusCardEnabled!==false,showChoices=sess.choicesEnabled!==false;
    feedEl.innerHTML=ms.map((m,i)=>{
      const ai=m.role==='assistant',sw=Array.isArray(m.swipes)?m.swipes:null;
      const si=sw?(m.swipeIdx||0):0,st=sw?sw.length:1,curSw=sw?sw[si]:null;
      const cm=ai&&curSw?.model?curSw.model:'';
      const tsStr=fmtMsgTime(curSw?.ts||m.ts);
      const swH=`<div style="display:flex;align-items:center;gap:6px;">${cm?`<span class="swipe-model-tag">${escHtml(cm)}</span>`:''}${st>1?`<div class="swipe-bar"><button class="swipe-btn s-prev" data-idx="${i}" ${si<=0?'disabled':''}>‹</button><span class="swipe-info">${si+1}/${st}</span><button class="swipe-btn s-next" data-idx="${i}" ${si>=st-1?'disabled':''}>›</button></div>`:''}</div>`;
      const hasHtml=!!extractFirstHtmlCode(m.content);
      const atts=Array.isArray(curSw?.attachments)?curSw.attachments:(Array.isArray(m.attachments)?m.attachments:[]);
      const attHtml=atts.length?`<div class="msg-atts">${atts.map(a=>{
        const sz=fmtSize(a.size||(a.text?new Blob([a.text]).size:0));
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
        const av=getNameAv(cc.name),firstStat=cc.stats?.[firstStatName],dlt=String(firstStat?.delta||'').trim(),isNeg=dlt.startsWith('-');
        return `<div class="char-av-chip" data-mi="${i}" data-ci="${ci}"><div class="char-av-box" style="${avStyle(av.img)}">${av.img?'':escHtml(av.txt)}</div>${dlt?`<span class="char-av-delta ${isNeg?'neg':''}">${escHtml(dlt)}</span>`:''}<span class="char-av-nm">${escHtml(cc.name.split(' ')[0])}</span></div>`;
      }).join('')}</div>`:'';

      const parsedOld=ai?stripMetaAndChoices(m.content):null;
      const dispText=ai&&parsedOld?parsedOld.text:m.content;
      const stCard=ai&&showStatusCard?(curSw?.statusCard||parsedOld?.statusCard||null):null;
      const stFields=normalizeStatusFields(stCard);
      const choices=ai&&showChoices?((Array.isArray(curSw?.choices)&&curSw.choices.length)?curSw.choices:(parsedOld?.choices||[])):[];

      const stSub=stFields.length?(stFields.slice(1,3).map(x=>`${x.k}: ${x.v}`).join(' · ')||`共 ${stFields.length} 项状态栏目`):'';
      const statusCardHtml=stFields.length?`<div class="status-pill-card s-st-card" data-mi="${i}"><div class="status-pill-main"><div class="status-pill-t">${escHtml(stFields[0].v)}</div><div class="status-pill-s">${escHtml(stSub)}</div></div><span class="status-pill-tag">状态卡 (${stFields.length}) ›</span></div>`:'';
      const isGenHere=curBusy&&job.aiIdx===i;
      const isInterrupted=ai&&!isGenHere&&!!curSw?.interrupted;
      const interruptHtml=isInterrupted?`<div class="interrupt-banner"><span>输出曾中断，已保留当前正文</span><button class="btn s-cont" data-idx="${i}" style="width:auto;padding:5px 12px;font-size:11.5px;">一键续写</button></div>`:'';
      const choicesHtml=(ai&&showChoices&&i===lastIdx&&!curBusy&&!isInterrupted&&choices.length)?`<div class="story-choices-wrap">${choices.slice(0,3).map((ch,ci)=>`<div class="story-opt-row"><button class="story-opt-btn s-opt-go" data-mi="${i}" data-ci="${ci}"><span class="story-opt-num">${ci+1}</span><span style="flex:1;">${escHtml(cleanOptTxt(ch))}</span></button><button class="story-opt-cp s-opt-cp" data-mi="${i}" data-ci="${ci}" title="复制此选项">${ic('copy',14)}</button></div>`).join('')}</div>`:'';

      const bubBody=isGenHere&&!dispText?`[${escHtml(cm||'模型')}] 生成中...`:(rich?renderRichContent(dispText):escHtml(dispText));
      return `<div class="s-msg ${m.role}" data-idx="${i}"><div class="s-meta"><span>${ai?'剧情':'我'} · #${i+1}${tsStr?` · ${tsStr}`:''}</span>${swH}</div><div class="s-bubble ${rich?'rendered':'plain'}" id="sb_${i}">${bubBody}${attHtml}</div>${interruptHtml}${genImgHtml}${statusCardHtml}${avStripHtml}${choicesHtml}<div class="s-actions"><button class="s-act s-copy" data-idx="${i}" title="复制">${ic('copy',13)}</button><button class="s-act s-edit" data-idx="${i}" title="编辑">${ic('edit',13)}</button><button class="s-act s-fork" data-idx="${i}" title="从此条创建分支窗口">${ic('fork',13)}</button>${hasHtml?`<button class="s-act eye s-eye" data-idx="${i}" title="预览HTML">${ic('eye',13)}</button>`:''}${ai?`<button class="s-act imgb s-genimg" data-idx="${i}" title="生成竖屏画面">${ic('image',13)}</button>`:''}${ai?`<button class="s-act gold s-roll" data-idx="${i}" title="原地重Roll此楼">${ic('refresh',13)}</button>`:''}${ai&&!isGenHere?`<button class="s-act s-cont" data-idx="${i}" title="从此处无缝续写">${ic('play',13)}</button>`:''}${isGenHere?`<button class="s-act stop-on s-stop" title="暂停输出">${ic('pause',13)}</button>`:''}${!ai?`<button class="s-act gold s-uroll" data-idx="${i}" title="修改并重Roll下方回复">${ic('refresh',13)}</button>`:''}${st>1?`<button class="s-act s-ds" data-idx="${i}" title="删此页">${ic('x',13)}</button>`:''}<button class="s-act s-del" data-idx="${i}" title="删整楼">${ic('trash',13)}</button></div></div>`;
    }).join('');
    hydrateCachedVideos(feedEl);
    feedEl.querySelectorAll('.zoom-img').forEach(img=>img.onclick=()=>openImgView(img.src));
    feedEl.querySelectorAll('.s-st-card').forEach(el=>el.onclick=()=>{const m=getCurSess().messages[Number(el.dataset.mi)],sw=m?.swipes?.[m.swipeIdx||0],sc=sw?.statusCard||stripMetaAndChoices(m?.content||'').statusCard;if(sc)openStatusCreamCard(sc);});
    feedEl.querySelectorAll('.s-opt-go').forEach(b=>b.onclick=()=>{const m=getCurSess().messages[Number(b.dataset.mi)],sw=m?.swipes?.[m.swipeIdx||0],chs=(Array.isArray(sw?.choices)&&sw.choices.length)?sw.choices:stripMetaAndChoices(m?.content||'').choices,txt=chs[Number(b.dataset.ci)];if(txt)sendChoiceDirect(txt);});
    feedEl.querySelectorAll('.s-opt-cp').forEach(b=>b.onclick=e=>{e.stopPropagation();const m=getCurSess().messages[Number(b.dataset.mi)],sw=m?.swipes?.[m.swipeIdx||0],chs=(Array.isArray(sw?.choices)&&sw.choices.length)?sw.choices:stripMetaAndChoices(m?.content||'').choices,txt=cleanOptTxt(chs[Number(b.dataset.ci)]||'');if(txt)copyText(txt);});
    feedEl.querySelectorAll('.g-gal').forEach(el=>el.onclick=()=>{const ss=getCurSess(),m=ss.messages[Number(el.dataset.mi)],sw=m?.swipes?.[m.swipeIdx||0],gi=sw?.genImgs?.[Number(el.dataset.gi)];if(gi)openGalTheater({src:gi.src,videoUrl:gi.videoUrl||'',videoId:gi.videoId||'',storyText:sw.text||m.content||'',choices:sw.choices||[],readOnly:false,hideChoices:ss.choicesEnabled===false});});
    feedEl.querySelectorAll('.g-anim').forEach(b=>b.onclick=()=>animateCgImage(Number(b.dataset.mi),Number(b.dataset.gi)));
    feedEl.querySelectorAll('.g-col').forEach(b=>b.onclick=()=>{const m=getCurSess().messages[Number(b.dataset.mi)],sw=m?.swipes?.[m.swipeIdx||0],gi=sw?.genImgs?.[Number(b.dataset.gi)];if(gi)saveToCollections(gi.src,gi.videoUrl||'',gi.videoId||'',sw.text||m.content||'');});
    feedEl.querySelectorAll('.g-del').forEach(b=>b.onclick=()=>{const m=getCurSess().messages[Number(b.dataset.mi)],sw=m?.swipes?.[m.swipeIdx||0];if(sw&&Array.isArray(sw.genImgs)){sw.genImgs.splice(Number(b.dataset.gi),1);saveState(true);renderStory(true);}});
    feedEl.querySelectorAll('.s-genimg').forEach(b=>b.onclick=()=>generateTurnImage(Number(b.dataset.idx)));
    feedEl.querySelectorAll('.s-fork').forEach(b=>b.onclick=()=>forkSessionAt(Number(b.dataset.idx)));
    feedEl.querySelectorAll('.char-av-chip').forEach(el=>el.onclick=()=>{const m=getCurSess().messages[Number(el.dataset.mi)],sw=m?.swipes?.[m.swipeIdx||0],cc=sw?.charCards?.[Number(el.dataset.ci)];if(cc)openCreamCard(cc,getCurSess());});
    feedEl.querySelectorAll('.html-eye-btn').forEach(b=>b.onclick=()=>{const c=previewHtmlList[Number(b.dataset.pid)];if(c!==undefined)openHtmlPreview(c);});
    feedEl.querySelectorAll('.html-cp-btn').forEach(b=>b.onclick=()=>{const c=previewHtmlList[Number(b.dataset.pid)];if(c!==undefined)copyText(c);});
    feedEl.querySelectorAll('.s-eye').forEach(b=>b.onclick=()=>{const m=getCurSess().messages[Number(b.dataset.idx)],c=extractFirstHtmlCode(m?.content);if(c)openHtmlPreview(c);});
    feedEl.querySelectorAll('.s-copy').forEach(b=>b.onclick=()=>{const m=getCurSess().messages[Number(b.dataset.idx)];if(m)copyText(m.content);});
    feedEl.querySelectorAll('.s-prev').forEach(b=>b.onclick=()=>{const m=getCurSess().messages[Number(b.dataset.idx)];if(m&&m.swipes&&m.swipeIdx>0){m.swipeIdx--;m.content=m.swipes[m.swipeIdx].text;saveState(true);renderStory(true);}});
    feedEl.querySelectorAll('.s-next').forEach(b=>b.onclick=()=>{const m=getCurSess().messages[Number(b.dataset.idx)];if(m&&m.swipes&&m.swipeIdx<m.swipes.length-1){m.swipeIdx++;m.content=m.swipes[m.swipeIdx].text;saveState(true);renderStory(true);}});
    feedEl.querySelectorAll('.s-edit').forEach(b=>b.onclick=()=>{const idx=Number(b.dataset.idx),m=getCurSess().messages[idx];if(!m)return;openEditModal(`编辑 #${idx+1}`,m.content,nv=>{m.content=nv;if(m.swipes&&m.swipes[m.swipeIdx]){m.swipes[m.swipeIdx].text=nv;m.swipes[m.swipeIdx].interrupted=false;}saveState(true);renderStory(true);toast('已保存修改');},true);});
    feedEl.querySelectorAll('.s-ds').forEach(b=>b.onclick=()=>{const m=getCurSess().messages[Number(b.dataset.idx)];if(!m||!m.swipes||m.swipes.length<=1)return;m.swipes.splice(m.swipeIdx,1);m.swipeIdx=Math.max(0,Math.min(m.swipeIdx,m.swipes.length-1));m.content=m.swipes[m.swipeIdx].text;saveState(true);renderStory(true);toast('已删此页');});
    feedEl.querySelectorAll('.s-del').forEach(b=>b.onclick=()=>{const ss=getCurSess();if(isSessBusy(ss.id))stopStoryGen(ss.id);ss.messages.splice(Number(b.dataset.idx),1);saveState(true);renderStory(true);});
    feedEl.querySelectorAll('.s-roll').forEach(b=>b.onclick=()=>{const ss=getCurSess();if(!isSessBusy(ss.id))runStoryGen(Number(b.dataset.idx),false,false);else toast('本窗口正在输出中，请先暂停');});
    feedEl.querySelectorAll('.s-cont').forEach(b=>b.onclick=()=>{const ss=getCurSess();if(!isSessBusy(ss.id))runStoryGen(Number(b.dataset.idx),false,true);else toast('本窗口正在输出中');});
    feedEl.querySelectorAll('.s-stop').forEach(b=>b.onclick=()=>stopStoryGen(getCurSess().id));
    feedEl.querySelectorAll('.s-uroll').forEach(b=>b.onclick=()=>{
      const ss=getCurSess();if(isSessBusy(ss.id)){toast('请先暂停本窗口');return;}
      const i=Number(b.dataset.idx),m=ss.messages[i];if(!m)return;
      openEditModal('修改行动并原地重Roll下方回复',m.content,nv=>{
        const tx=nv.trim()||m.content;
        if(!Array.isArray(m.swipes))m.swipes=[{text:m.content,model:'我的行动',ts:m.ts||Date.now(),attachments:m.attachments||[]}];
        if(tx!==m.content){m.swipes.push({text:tx,model:'我的行动',ts:Date.now(),attachments:m.swipes[m.swipeIdx]?.attachments||[]});m.swipeIdx=m.swipes.length-1;m.content=tx;}
        const nx=ss.messages[i+1];
        if(nx&&nx.role==='assistant'){saveState(true);renderStory(true);runStoryGen(i+1,false,false);}
        else{const nm={id:'m_'+Date.now(),role:'assistant',content:'',swipes:[{text:'',model:'',ts:Date.now(),charCards:[],genImgs:[],statusCard:null,choices:[]}],swipeIdx:0,ts:Date.now()};ss.messages.splice(i+1,0,nm);saveState(true);renderStory(true);runStoryGen(i+1,true,false);}
      },true);
    });
    if(keep)setFeedScroll(prev);
    else{userAtBottom=true;setFeedScroll(feedEl.scrollHeight);}
  }

  function sanitizeOpenAiPayload(payload,strictMerge){
    const sysParts=[],chatMsgs=[];
    (payload||[]).forEach(m=>{
      if(!m)return;
      const empty=Array.isArray(m.content)?m.content.length===0:!String(m.content||'').trim();
      if(empty)return;
      if(m.role==='system'){sysParts.push(typeof m.content==='string'?m.content:msgPlainText(m));return;}
      const role=m.role==='assistant'?'assistant':'user';
      if(strictMerge&&chatMsgs.length&&chatMsgs[chatMsgs.length-1].role===role){
        const prev=chatMsgs[chatMsgs.length-1];
        if(typeof prev.content==='string'&&typeof m.content==='string')prev.content+='\n\n'+m.content;
        else prev.content=[...(Array.isArray(prev.content)?prev.content:[{type:'text',text:String(prev.content)}]),...(Array.isArray(m.content)?m.content:[{type:'text',text:String(m.content)}])];
      }else chatMsgs.push({role,content:m.content});
    });
    while(chatMsgs.length&&chatMsgs[0].role==='assistant'){
      const lead=chatMsgs.shift();
      sysParts.push(typeof lead.content==='string'?lead.content:msgPlainText(lead));
    }
    if(!chatMsgs.length)chatMsgs.push({role:'user',content:'继续'});
    const sysStr=sysParts.filter(Boolean).join('\n\n').trim();
    return sysStr?[{role:'system',content:sysStr},...chatMsgs]:chatMsgs;
  }

  function buildStoryBodyObj(isClaude,payload,model,cfg,streamFlag,cleanMode){
    if(isClaude)return convertToClaudePayload(payload,model,cfg.temp,cfg.topP,streamFlag,!cleanMode);
    const msgs=sanitizeOpenAiPayload(payload,!!cleanMode);
    const body={model,messages:msgs,stream:!!streamFlag};
    const isReasoning=/^(?:o[134]|gpt-5)/i.test(model)||/reasoner/i.test(model);
    const noTopP=/claude|anthropic|gemini/i.test(model)||isReasoning||cleanMode;
    if(!isReasoning&&Number.isFinite(Number(cfg.temp)))body.temperature=Math.min(2,Math.max(0,Number(cfg.temp)));
    if(!noTopP&&Number.isFinite(Number(cfg.topP)))body.top_p=Math.min(1,Math.max(0,Number(cfg.topP)));
    return body;
  }

  function applyRecoveredStory(job,text){
    const sess=(S.sessions||[]).find(x=>x.id===job.sid)||getCurSess();
    if(!sess||!text)return;
    const fullRaw=(job.prefixText||'')+text;
    let tm=sess.messages[job.aiIdx];
    if(!tm||tm.role!=='assistant'){
      const ns={text:'',model:sess.storyModel||'后台代跑',ts:Date.now(),charCards:[],genImgs:[],statusCard:null,choices:[],generating:false,interrupted:false};
      tm={id:'m_'+Date.now(),role:'assistant',content:'',swipes:[ns],swipeIdx:0,ts:Date.now()};
      sess.messages.push(tm);
    }
    const ns=tm.swipes[tm.swipeIdx||0];
    const out=procStoryOutput(fullRaw,sess,getBoundCardsForSess(sess));
    ns.text=out.text;ns.charCards=out.charCards;ns.statusCard=sess.statusCardEnabled!==false?out.statusCard:null;ns.choices=sess.choicesEnabled!==false?out.choices:[];ns.generating=false;ns.interrupted=false;
    tm.content=out.text;
    if(sess.id===S.phoneLinkedSessionId)sess.lastSyncTs=Date.now();
    saveState(true);
    if(S.activeSessionId===sess.id)renderStory(false);
    toast(`已自动补回后台生成的剧情（${sess.title}）`);
  }

  async function runStoryGen(targetIdx=-1,freshInserted=false,isContinue=false){
    const cfg=S.story.api,sess=getCurSess(),sid=sess.id,prov=getSessStoryProv(sess);
    if(isSessBusy(sid)){toast('当前窗口正在生成中');return;}
    if(!prov||!prov.key.trim()){alertBox('未配置 API Key','请在「后台全局设置 -> 剧情 API 线路」填写 Key');return;}
    const activeMs=getProvActiveModels(prov),model=activeMs.includes(sess.storyModel)?sess.storyModel:activeMs[0],useStream=sess.stream!==false;
    const useCloud=!!(window.StoryPush&&window.StoryPush.isStoryCloudEnabled());
    const ctrl=new AbortController();

    let tm=null,pi=0,aiIdx=-1,isReroll=false,ns=null,prefixText='';
    if(isContinue&&targetIdx>=0&&sess.messages[targetIdx]&&sess.messages[targetIdx].role==='assistant'){
      aiIdx=targetIdx;tm=sess.messages[aiIdx];ns=tm.swipes[tm.swipeIdx||0];
      prefixText=String(ns.text||tm.content||'');ns.interrupted=false;ns.generating=true;ns.model=model;
    }else if(targetIdx>=0&&sess.messages[targetIdx]&&sess.messages[targetIdx].role==='assistant'){
      aiIdx=targetIdx;tm=sess.messages[aiIdx];
      ns={text:'',model,ts:Date.now(),charCards:[],genImgs:[],statusCard:null,choices:[],generating:true,interrupted:false};
      if(freshInserted){tm.swipes=[ns];tm.swipeIdx=0;tm.content='';isReroll=false;}
      else{isReroll=true;if(!Array.isArray(tm.swipes))tm.swipes=[{text:tm.content,model:'旧版',ts:tm.ts,charCards:[],genImgs:[],statusCard:null,choices:[]}];pi=tm.swipeIdx||0;tm.swipes.push(ns);tm.swipeIdx=tm.swipes.length-1;tm.content='';}
    }else{
      ns={text:'',model,ts:Date.now(),charCards:[],genImgs:[],statusCard:null,choices:[],generating:true,interrupted:false};
      tm={id:'m_'+Date.now(),role:'assistant',content:'',swipes:[ns],swipeIdx:0,ts:Date.now()};
      sess.messages.push(tm);aiIdx=sess.messages.length-1;isReroll=false;
    }

    const job={ctrl,aiIdx,tm,ns,userAborted:false};
    runningGens[sid]=job;
    updateWakeLock();syncSendBtn();

    const isMiddle=aiIdx<sess.messages.length-1;
    const hist=sess.messages.slice(0,aiIdx).slice(-Math.max(2,Number(cfg.maxTurns)||500)).map(m=>{const csw=m.swipes?.[m.swipeIdx||0];return{role:m.role,content:m.content,attachments:csw?.attachments||m.attachments||[]};});
    if(isContinue&&prefixText){
      hist.push({role:'assistant',content:prefixText});
      hist.push({role:'user',content:'（系统提示：上一段生成因网络中断停在了半截。请紧接着上面最后一句话自然无缝续写完剩下的剧情，不要重复前文已写内容，并在最末尾正常附带隐藏标签。）'});
    }
    const triggeredCards=getMatchedCards(sess,hist,''),cBlk=triggeredCards.map(formatCardWithMemories).join('\n\n---\n\n');
    const isPh=sess.id===S.phoneLinkedSessionId,pMem=isPh?collectPhoneMem(sess):'';
    const lmList=(sess.longMemories||[]).filter(m=>m.enabled!==false&&m.text&&m.text.trim());
    const lmBlock=lmList.length?`【当前窗口长期剧情记忆】：\n`+lmList.map((m,i)=>`${i+1}. ${m.text.trim()}`).join('\n'):'';
    const locBlock=sess.curLoc?`【用户当前所在地图位置】：${sess.curLoc.regionName} - ${sess.curLoc.placeName}${sess.curLoc.desc?`（${sess.curLoc.desc}）`:''}。请严格以该地点为当前场景展开剧情。`:'';
    const savedEntries=Object.entries(sess.charStats||{});
    const savedMem=savedEntries.length?`【后台永久存档·各角色当前数值】：\n`+savedEntries.map(([nm,v])=>`- ${nm}: `+Object.entries(v.stats||{}).map(([k,o])=>`${k}=${o.val===null?'未解锁':o.val}${o.label?`(${o.label})`:''}`).join('，')).join('\n'):'';
    const activeStats=getActiveStatsForSess(sess);
    const statFieldsDesc=activeStats.map(sd=>`"${sd.name}":{"val":数字或null,"delta":"+2或空","label":"等级/阶段"}（上限${sd.max}，${sd.desc||'按世界书计算'}）`).join('，');
    const stCardOn=sess.statusCardEnabled!==false,chOn=sess.choicesEnabled!==false;
    const chJsonPart=chOn?',"choices":["选项1具体行动（纯文本不要星号）","选项2具体行动","选项3具体行动"]':'';
    const metaProto=stCardOn
      ?`【前端卡片与选项渲染协议（最高优先级）】：\n1. 正文部分只写纯净细腻的剧情正文，严禁在正文末尾输出任何 \`\`\`text 代码框、分隔符 ***、状态面板文字或 1. 2. 3. 选项列表！${chOn?'':'\n本窗口已关闭行动选项，无需提供任何行动选项！'}\n2. 回复最末尾必须另起一行附加以下隐藏标签：\n<story_meta>{"时空节点":"当前时间","当前地点":"具体地点","角色档案":"档案","当前状态":"衣着或状态","随身物品":"携带物品"${chJsonPart}}</story_meta>\n（若世界书有额外状态栏目，请直接作为键写进 <story_meta> JSON 里。）\n<char_cards>[{"name":"角色全名","role":"学校或身份","stats":{${statFieldsDesc}},"thought":"角色第一人称1~3句真实心声","new_memory":"若本轮有值得铭记的新互动用一句简练话总结；若无留空"}]</char_cards>`
      :`【前端卡片与选项协议】：\n1. 本窗口已关闭状态卡，严禁输出任何状态面板或 \`\`\`text 代码框，也不要在正文末尾输出 1. 2. 3. 选项列表！${chOn?'':'本窗口已关闭行动选项，无需提供任何行动选项！'}\n2. 回复最末尾请另起一行附加隐藏标签：\n${chOn?'<story_meta>{"choices":["选项1具体行动","选项2具体行动","选项3具体行动"]}</story_meta>\n':''}<char_cards>[{"name":"角色全名","role":"学校或身份","stats":{${statFieldsDesc}},"thought":"角色第一人称1~3句真实心声","new_memory":"若本轮有值得铭记的新互动用一句简练话总结；若无留空"}]</char_cards>`;
    const phoneProto=isPh?`【手机联动协议】：若剧情中角色给用户发微信或打电话，在末尾附加：\n发微信：<phone_msg from="角色名">消息</phone_msg>\n打电话：<phone_call from="角色名">开场台词</phone_call>`:'';
    const mcpProto=buildMcpPrompt(sess);

    const fullSys=[sess.sysPrompt,metaProto,phoneProto,mcpProto,cBlk,lmBlock,locBlock,savedMem,pMem].filter(Boolean).join('\n\n');
    const payload=buildMessages(fullSys,hist,'',sess);

    if(S.activeSessionId===sid){
      renderStory(isMiddle);
      const bub=$('sb_'+aiIdx);
      if(bub&&!prefixText)bub.textContent=useCloud?`[服务器后台代跑 · ${model}] 生成中（可切后台或锁屏）...`:`[${prov.name} · ${model}${useStream?'':' · 非流式'}] 生成中...`;
    }

    let appended='',rafPending=false;
    const cleanStreamView=t=>t.replace(/<story_meta>[\s\S]*$/i,'').replace(/<char_cards>[\s\S]*$/i,'').replace(/<phone_(?:msg|call)[\s\S]*$/i,'').replace(/<mcp_call[\s\S]*$/i,'');
    const scheduleStreamPaint=()=>{
      if(rafPending)return;
      rafPending=true;
      requestAnimationFrame(()=>{
        rafPending=false;
        if(S.activeSessionId===sid){
          const bub=$('sb_'+aiIdx);
          if(bub)bub.textContent=cleanStreamView(ns.text);
          if(!isMiddle&&userAtBottom)setFeedScroll(feedEl.scrollHeight);
        }
      });
    };

    const isClaude=prov.vendor==='claude';
    const reqTag=`[${prov.name} | ${model} | ${isClaude?'Claude':'OpenAI'}]`;
    try{
      const url=apiUrl(prov.base,prov.path||(isClaude?'/v1/messages':'/v1/chat/completions'));
      const headers=isClaude
        ?{'Content-Type':'application/json','x-api-key':prov.key.trim(),'anthropic-version':'2023-06-01'}
        :{'Content-Type':'application/json','Authorization':`Bearer ${prov.key.trim()}`};
      let reqStream=useCloud?false:!!useStream;
      let bodyObj=buildStoryBodyObj(isClaude,payload,model,cfg,reqStream,false);

      if(useCloud){
        saveState(true);
        appended=await window.StoryPush.runStoryCloud({url,headers,bodyObj,isClaude,sessionTitle:sess.title,signal:ctrl.signal,sid,aiIdx,prefixText});
        ns.text=prefixText+appended;
      }else{
        let res=await smartFetch(url,{method:'POST',signal:ctrl.signal,headers,body:JSON.stringify(bodyObj)},isClaude);
        if(res.status===400&&!ctrl.signal.aborted){
          const errPreview=await res.clone().text().catch(()=>'');
          if(!/prohibited_content|safety|blocked|policy/i.test(errPreview)){
            bodyObj=buildStoryBodyObj(isClaude,payload,model,cfg,reqStream,true);
            res=await smartFetch(url,{method:'POST',signal:ctrl.signal,headers,body:JSON.stringify(bodyObj)},isClaude);
          }
        }
        if(!res.ok){const tx=await res.text().catch(()=>'');throw new Error(`${reqTag} HTTP ${res.status}: ${tx.slice(0,180)}`);}
        if(reqStream&&res.body){
          const rd=res.body.getReader(),dec=new TextDecoder('utf-8');let buf='';
          while(true){
            const{done,value}=await rd.read();if(done)break;
            buf+=dec.decode(value,{stream:true});const ls=buf.split('\n');buf=ls.pop();
            for(const ln of ls){
              const l=ln.trim();if(!l.startsWith('data:'))continue;
              const ds=l.slice(5).trim();if(ds==='[DONE]')continue;
              try{
                const obj=JSON.parse(ds),dl=isClaude?(obj?.delta?.text||''):(obj?.choices?.[0]?.delta?.content||'');
                if(dl){
                  appended+=dl;ns.text=prefixText+appended;tm.content=ns.text;
                  scheduleStreamPaint();
                }
              }catch(_){}
            }
          }
        }else{
          const d=await res.json();
          appended=isClaude?(d?.content?.map(x=>x.text||'').join('')||''):(d?.choices?.[0]?.message?.content||'');
          ns.text=prefixText+appended;
        }
      }
      const out=procStoryOutput(ns.text,sess,triggeredCards);
      ns.text=out.text;ns.charCards=out.charCards;ns.statusCard=stCardOn?out.statusCard:null;ns.choices=chOn?out.choices:[];ns.generating=false;ns.interrupted=false;tm.content=out.text;
      if(isPh)sess.lastSyncTs=Date.now();
      delete runningGens[sid];updateWakeLock();saveState(true);
      if(S.activeSessionId===sid){syncSendBtn();renderStory(isMiddle||!userAtBottom);}
      else toast(`后台窗口【${sess.title}】已生成完毕`);
    }catch(err){
      const userAborted=job.userAborted||ctrl.signal.aborted;
      delete runningGens[sid];updateWakeLock();ns.generating=false;
      const hasPartial=!!(ns.text&&ns.text.trim());
      if(hasPartial){
        const out=procStoryOutput(ns.text,sess,triggeredCards);
        ns.text=out.text;ns.charCards=out.charCards;ns.statusCard=stCardOn?out.statusCard:null;ns.choices=chOn?out.choices:[];ns.interrupted=true;tm.content=out.text;
        saveState(true);
        if(S.activeSessionId===sid){syncSendBtn();renderStory(true);}
        toast(userAborted?'已暂停，已保留当前内容':`【${sess.title}】连接中断，可点「一键续写」继续`);
      }else{
        if(!isContinue){
          if(isReroll){tm.swipes.pop();tm.swipeIdx=Math.min(pi,tm.swipes.length-1);tm.content=tm.swipes[tm.swipeIdx].text;}
          else sess.messages.splice(aiIdx,1);
        }
        saveState(true);
        if(S.activeSessionId===sid){syncSendBtn();renderStory(true);}
        if(!userAborted)alertBox(`【${sess.title}】生成中断`,err.message||'网络断开或退后台被系统挂起，请重试');
        else toast('已暂停输出');
      }
    }
  }

  $('btnStorySend').onclick=()=>{
    const ss=getCurSess();
    if(isSessBusy(ss.id)){stopStoryGen(ss.id);return;}
    const ta=$('storyInput'),tx=ta.value.trim();if(!tx&&!storyDraftAtts.length)return;
    const atts=storyDraftAtts.slice();
    ta.value='';setTimeout(()=>ta.value='',0);storyDraftAtts=[];renderStoryAttachBar();
    if(barCard&&barCard.classList.contains('expanded')){
      barCard.classList.remove('expanded');
      if(expInpBtn)expInpBtn.innerHTML=ic('expand',14);
    }
    const now=Date.now(),disp=tx||(atts.some(a=>a.type==='image')?'[发送了图片]':'[发送了文件]');
    ss.messages.push({id:'u_'+now,role:'user',content:disp,attachments:atts,swipes:[{text:disp,attachments:atts,model:'我的行动',ts:now}],swipeIdx:0,ts:now});
    saveState(true);renderStory(false);runStoryGen(-1,false,false);
  };
  $('storyInput').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();if(!isSessBusy(getCurSess().id))$('btnStorySend').click();}});

  function openPhoneOverlay(){S.story.unreadPhone=0;updatePhoneUnread();saveState();renderPhoneHome();$('phoneOverlay').classList.add('open');}
  function closePhoneOverlay(){window.StoryWechat?.cleanup();$('phoneOverlay').classList.remove('open');renderStory(true);}
  $('btnOpenPhone').onclick=openPhoneOverlay;$('btnBackStory').onclick=closePhoneOverlay;
  renderTopLoc();renderStory(false);

  $('swipeUp').onclick=()=>$('lockCover').classList.add('swiped');
  let sy=0;$('lockCover').ontouchstart=e=>sy=e.touches[0].clientY;$('lockCover').ontouchend=e=>{if(sy-e.changedTouches[0].clientY>50)$('lockCover').classList.add('swiped');};
  let pin='';const dots=document.querySelectorAll('.pin-dot');
  $('numpad').onclick=e=>{
    const b=e.target.closest('.num-key');if(!b)return;
    const k=b.dataset.k;
    if(k==='c')pin='';else if(k==='d')pin=pin.slice(0,-1);else if(pin.length<4)pin+=k;
    dots.forEach((d,i)=>d.classList.toggle('filled',i<pin.length));
    if(pin.length===4)setTimeout(()=>{
      if(pin===S.owner.pin){$('lockSec').classList.add('unlocked');pin='';dots.forEach(d=>d.classList.remove('filled'));}
      else{pin='';dots.forEach(d=>d.classList.remove('filled'));toast('密码错误');}
    },120);
  };
  $('fpBtn').onclick=()=>{$('lockSec').classList.add('unlocked');toast('指纹解锁成功');};

  const P1=[{id:'wechat',t:'微信',i:'chat'},{id:'forum',t:'论坛',i:'forum'},{id:'collection',t:'收藏',i:'star'},{id:'notes',t:'备忘录',i:'note'},{id:'album',t:'相册',i:'image'},{id:'diary',t:'日记',i:'diary'},{id:'shopping',t:'购物',i:'bag'},{id:'wallet',t:'财富支付',i:'wallet'},{id:'theme',t:'主题',i:'palette'},{id:'settings',t:'设置',i:'settings'}];
  const DK=[{id:'phone',t:'电话',i:'call'},{id:'browser',t:'浏览器',i:'globe'},{id:'contacts',t:'通讯录',i:'users'}];
  const mkA=a=>{
    const iconHtml=a.custom?`<span style="font-size:16px;font-weight:700;">${escHtml(a.i||a.t.slice(0,1))}</span>`:ic(a.i,24);
    return `<div class="app" data-id="${escHtml(a.id)}" ${a.custom?'data-custom="1"':''}><div class="aicon ${a.custom?'custom-app':''}">${iconHtml}</div><span class="atitle">${escHtml(a.t)}</span></div>`;
  };
  function renderPhoneHome(){
    const customs=(S.customApps||[]).map(x=>({id:x.id,t:x.name,i:x.icon||x.name.slice(0,1),custom:true}));
    $('g1').innerHTML=[...P1,...customs].map(mkA).join('');
    $('dock').innerHTML=DK.map(mkA).join('');
  }
  renderPhoneHome();

  function openCustomApp(appObj){
    if(!appObj)return;
    window.StoryWechat?.cleanup();
    $('device').classList.add('app-open');$('device').classList.remove('glass-full');
    $('win').classList.remove('hide-outer-head','is-glass');
    $('wTitle').textContent=appObj.name;
    $('wBody').classList.add('noscroll');
    $('wBody').innerHTML=`<iframe id="customAppFrame" style="width:100%;height:100%;border:none;background:#fff;" sandbox="allow-scripts allow-forms allow-modals allow-popups allow-downloads allow-same-origin"></iframe>`;
    $('wBody').querySelector('#customAppFrame').srcdoc=injectBridgeHtml(appObj.html||'');
    $('wRight').innerHTML=`<button class="bmini" id="caEdTop" style="padding:3px 7px;">${ic('edit',13)}</button><button class="bmini danger" id="caDlTop" style="padding:3px 7px;">${ic('trash',13)}</button>`;
    $('wRight').querySelector('#caEdTop').onclick=()=>openEditModal(`编辑【${appObj.name}】HTML 源码`,appObj.html,nv=>{appObj.html=nv;appObj.updatedAt=Date.now();saveState(true);openCustomApp(appObj);toast('软件源码已更新');},true);
    $('wRight').querySelector('#caDlTop').onclick=()=>confirmBox('卸载软件',`确定卸载【${escHtml(appObj.name)}】？`,()=>{S.customApps=S.customApps.filter(x=>x.id!==appObj.id);saveState(true);renderPhoneHome();closeApp();toast('已卸载');});
    $('win').classList.add('open');
  }

  function openApp(id,isCustom){
    if(isCustom){const ca=S.customApps.find(x=>x.id===id);if(ca)openCustomApp(ca);return;}
    const def=[...P1,...DK].find(x=>x.id===id);if(!def)return;
    window.StoryWechat?.cleanup();
    const isGlass=(id==='wechat'||id==='forum');
    $('device').classList.add('app-open');$('device').classList.toggle('glass-full',isGlass);
    $('win').classList.remove('hide-outer-head');$('win').classList.toggle('is-glass',isGlass);
    $('wTitle').textContent=def.t;$('wRight').innerHTML='';
    $('wBody').classList.toggle('noscroll',isGlass);$('wBody').scrollTop=0;$('wBody').innerHTML='';
    if(id==='wechat'){
      if(window.StoryWechat&&typeof window.StoryWechat.render==='function')window.StoryWechat.render($('wBody'));
      else $('wBody').innerHTML='<div class="f-empty">微信插件 wechat-plugin.js 尚未加载</div>';
    }else{
      ({settings:rSettings,forum:rForum,collection:rCollection,notes:rNotes,album:rAlbum,diary:rDiary,shopping:rShop,wallet:rWallet,theme:rTheme,phone:rPhone,browser:rBrowser,contacts:rContacts})[id]?.($('wBody'));
    }
    $('win').classList.add('open');
  }
  function closeApp(){
    window.StoryWechat?.cleanup();
    $('wRight').innerHTML='';
    $('win').classList.remove('open','is-glass','hide-outer-head');
    $('device').classList.remove('app-open','glass-full');
  }
  $('device').addEventListener('click',e=>{const a=e.target.closest('.app');if(a)openApp(a.dataset.id,a.dataset.custom==='1');});
  $('wClose').onclick=closeApp;

  function rCollection(c){
    const ls=S.collections||[];
    const gridHtml=ls.length?`<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">${ls.map((it,idx)=>{
      const hasVid=!!(it.videoId||it.videoUrl);
      const poster=it.src||'',vidId=it.videoId||'',vurl=it.videoUrl||'',tt=it.title||'珍藏 CG';
      const med=hasVid
        ?`<div style="position:relative;width:100%;height:155px;overflow:hidden;background:#090a0f;"><video poster="${poster}" data-vid="${vidId}" data-vurl="${vurl}" autoplay loop muted playsinline webkit-playsinline x5-playsinline disablePictureInPicture controlsList="nodownload nofullscreen noremoteplayback" style="width:100%;height:100%;object-fit:cover;display:block;pointer-events:none;"></video><span class="live-badge">动态</span></div>`
        :`<img src="${poster}" style="width:100%;height:155px;object-fit:cover;display:block;pointer-events:none;">`;
      return `<div class="card col-card" data-i="${idx}" style="padding:0;overflow:hidden;cursor:pointer;margin-bottom:0;position:relative;">${med}<div style="padding:8px 9px;"><div style="font-size:12px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(tt)}</div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;"><span style="font-size:10px;color:var(--gold);">重温剧场</span><button class="bmini danger col-del" data-i="${idx}" style="padding:1px 6px;font-size:10px;">删</button></div></div></div>`;
    }).join('')}</div>`:'<div class="card" style="text-align:center;color:var(--sub);padding:34px 16px;line-height:1.8;">暂无收藏的 CG</div>';
    c.innerHTML=`<div style="padding:14px;"><div style="font-size:11.5px;color:var(--sub);margin:0 2px 10px;">共珍藏 ${ls.length} 段 CG 剧情 · 点击任意卡片可全屏重温</div>${gridHtml}</div>`;
    hydrateCachedVideos(c);
    c.querySelectorAll('.col-card').forEach(el=>el.onclick=e=>{if(e.target.closest('.col-del'))return;const it=S.collections[Number(el.dataset.i)];if(it)openGalTheater({src:it.src,videoUrl:it.videoUrl||'',videoId:it.videoId||'',storyText:it.storyText||'',title:it.title,readOnly:true});});
    c.querySelectorAll('.col-del').forEach(b=>b.onclick=e=>{e.stopPropagation();confirmBox('移除收藏','确定移除这段 CG 剧情？',()=>{S.collections.splice(Number(b.dataset.i),1);saveState(true);rCollection(c);});});
  }

  function rForum(c){
    const upT=()=>$('wTitle').textContent=S.forum.school?`${S.forum.school}论坛`:'校内论坛';upT();
    c.innerHTML=`<div class="f-wrap"><div class="f-list" id="fList"></div><div class="f-bar"><button class="f-bar-btn" id="fBA">${ic('plus',17)}<span>发帖</span></button><button class="f-bar-btn" id="fBU">${ic('user',17)}<span id="fUL">${S.forum.profile.anon?'匿名中':'账号/匿名'}</span></button><button class="f-bar-btn" id="fBR">${ic('refresh',17)}<span>刷新论坛</span></button></div><div class="layer top" id="fPL"><div class="whead"><div class="wback" id="fPB">‹ 取消</div><div>发新帖</div><div style="width:40px;"></div></div><div style="flex:1;overflow-y:auto;padding:14px;" id="fPBody"></div></div><div class="layer top" id="fPrL"><div class="whead"><div class="wback" id="fPrB">‹ 返回</div><div>身份与匿名</div><div style="width:40px;"></div></div><div style="flex:1;overflow-y:auto;padding:14px;" id="fPrBody"></div></div></div>`;
    const listEl=c.querySelector('#fList'),postL=c.querySelector('#fPL'),profL=c.querySelector('#fPrL');let fBusy=false;
    const fCtx=()=>{const ph=getPhoneSess();const rec=(ph.messages||[]).slice(-8).map(m=>`${m.role==='user'?'[用户]':'[剧情]'}: ${m.content.slice(0,450)}`).join('\n\n');const cds=S.cards.filter(k=>(ph.boundCardIds||[]).includes(k.id)).map(k=>`${k.name}:${(k.scenario||k.description||'').slice(0,120)}`).join('\n');return `【绑定窗口】：${ph.title}\n【系统背景】：${(ph.sysPrompt||'').slice(0,220)}\n【角色】：\n${cds||'无'}\n【最新剧情】：\n${rec||'无'}`;};
    function drawP(){
      upT();c.querySelector('#fUL').textContent=S.forum.profile.anon?'匿名中':'账号/匿名';
      if(!S.forum.posts.length){listEl.innerHTML=`<div class="f-empty"><b>校内论坛暂无帖子</b><br>记忆来源：<b style="color:var(--gold);">${escHtml(getPhoneSess().title)}</b><br>点底部 <b>刷新论坛</b> 读取该窗口剧情。</div>`;return;}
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
      listEl.querySelectorAll('.f-lk').forEach(b=>b.onclick=()=>{const p=S.forum.posts.find(x=>x.id===b.dataset.pid);if(p){p.liked=!p.liked;p.likes=(p.likes||0)+(p.liked?1:-1);saveState();drawP();}});
      listEl.querySelectorAll('.f-dp').forEach(b=>b.onclick=()=>{S.forum.posts=S.forum.posts.filter(x=>x.id!==b.dataset.pid);saveState(true);drawP();});
      listEl.querySelectorAll('.f-rg').forEach(b=>b.onclick=async()=>{const p=S.forum.posts.find(x=>x.id===b.dataset.pid),inp=listEl.querySelector(`.f-ri[data-pid="${b.dataset.pid}"]`),tx=(inp?.value||'').trim();if(!p||!tx)return;const pr=S.forum.profile;p.cmts=p.cmts||[];p.cmts.push({author:pr.anon?'匿名同学':(pr.name||'我'),content:tx,isUser:true,isAnon:!!pr.anon});inp.value='';saveState(true);drawP();await refCmt(p);});
    }
    async function refPosts(){
      if(fBusy)return;fBusy=true;toast(`正在读取【${getPhoneSess().title}】刷新热帖...`);
      try{
        const oldT=S.forum.posts.slice(0,10).map(p=>p.title).join(' / ');
        const raw=await callPhoneLLM(`你是校内论坛引擎。1.根据剧情判定当前所在学校，严格只生成该校校内帖子不串外校；2.紧贴剧情生成2~3条热帖；3.所有发帖人均可自取贴合性格爱好的网名；4.不重复：${oldT||'无'}；5.只输出JSON：{"school":"学校名","posts":[{"author":"网名","av":"头像单字","tag":"板块","title":"标题","content":"80~120字正文"}]}`,[{role:'user',content:fCtx()+'\n请生成2~3条新帖JSON'}],'校内论坛');
        const ps=extractJson(raw),ls=Array.isArray(ps)?ps:(ps?.posts||[]);if(!ls.length)throw new Error('无帖子');
        if(ps?.school)S.forum.school=String(ps.school).trim();
        S.forum.posts=[...ls.slice(0,3).map((it,i)=>({id:'fp_'+Date.now()+'_'+i,school:S.forum.school||'校内',author:String(it.author||'匿名同学'),av:String(it.av||String(it.author||'匿').slice(0,1)),avImg:'',isAnon:String(it.author||'').includes('匿名'),tag:String(it.tag||'热议'),title:String(it.title||'新帖'),content:String(it.content||''),time:'刚刚',likes:Math.floor(Math.random()*50)+5,liked:false,cmts:[]})),...S.forum.posts];
        saveState(true);drawP();toast(`已刷新 ${Math.min(3,ls.length)} 条新帖`);
      }catch(e){alertBox('刷新失败',e.message);}finally{fBusy=false;}
    }
    async function refCmt(post){
      if(fBusy)return;fBusy=true;toast('刷新3~5条评论...');
      try{
        const sc=post.school||S.forum.school||'本校',an=post.isAnon?'【绝对匿名铁律】：发帖人是完全匿名，所有学生和角色绝对不知道发帖人是谁，严禁认出或喊出真名！':`发帖人为「${post.author}」。`;
        const old=(post.cmts||[]).slice(-10).map((x,i)=>`#${i+1} ${x.author}${x.isAnon?'(匿名,无人知真身)':''}: ${x.content}`).join('\n');
        const raw=await callPhoneLLM(`你是【${sc}】校内论坛评论区引擎。1.只限该校学生与角色评论；2.${an}；3.标有(匿名,无人知真身)的回复绝不能被认出；4.评论者均可自取网名；5.新增3~5条评论，只输出JSON数组：[{"author":"网名","content":"评论"}]`,[{role:'user',content:`${fCtx()}\n【帖子】${post.author}${post.isAnon?'(完全匿名)':''}：${post.title}\n${post.content}\n【已有评论】\n${old||'无'}`}],post.title);
        const ps=extractJson(raw),arr=Array.isArray(ps)?ps:(ps?.comments||[]);if(!arr.length)throw new Error('无评论');
        post.cmts=post.cmts||[];arr.slice(0,5).forEach(cm=>{if(cm&&cm.content)post.cmts.push({author:String(cm.author||'匿名'),content:String(cm.content).trim()});});
        saveState(true);drawP();toast(`新增 ${Math.min(5,arr.length)} 条评论`);
      }catch(e){alertBox('刷新评论失败',e.message);}finally{fBusy=false;}
    }
    const openProf=()=>{
      const pr=S.forum.profile,bd=c.querySelector('#fPrBody');
      const avCh=pr.av||'我',nm=pr.name||'',sch=S.forum.school||'';
      bd.innerHTML=`<div class="card" style="text-align:center;"><div class="f-pav" style="width:60px;height:60px;font-size:22px;margin:0 auto 10px;${pr.avImg?`background-image:url(${pr.avImg});`:''}">${pr.avImg?'':escHtml(avCh)}</div><button class="bmini" id="fpU">上传头像</button> <button class="bmini danger" id="fpC">清图</button></div><div class="card"><div class="ctitle">论坛昵称</div><input class="inp" id="fpN" value="${escHtml(nm)}"></div><div class="card"><div class="ctitle">文字头像(1字)</div><input class="inp" id="fpA" value="${escHtml(pr.av||'')}" maxlength="2"></div><div class="card" style="display:flex;justify-content:space-between;align-items:center;border-color:var(--b-gold);"><div><b style="color:var(--gold);">匿名账号模式</b><div style="font-size:11px;color:var(--sub);">开启后所有角色绝对认不出你</div></div><input type="checkbox" id="fpAn" ${pr.anon?'checked':''} style="width:20px;height:20px;accent-color:var(--gold);"></div><div class="card"><div class="ctitle">锁定学校(留空自动判定)</div><input class="inp" id="fpS" value="${escHtml(sch)}"></div><button class="btn" id="fpSv">保存</button>`;
      bd.querySelector('#fpU').onclick=()=>pickImage(d=>{pr.avImg=d;saveState(true);openProf();},240);
      bd.querySelector('#fpC').onclick=()=>{pr.avImg='';saveState(true);openProf();};
      bd.querySelector('#fpSv').onclick=()=>{pr.name=bd.querySelector('#fpN').value.trim()||'我';pr.av=bd.querySelector('#fpA').value.trim()||pr.name.slice(0,1);pr.anon=bd.querySelector('#fpAn').checked;S.forum.school=bd.querySelector('#fpS').value.trim();saveState(true);profL.classList.remove('active');drawP();toast('已保存');};
      profL.classList.add('active');
    };
    const openComp=()=>{
      const pr=S.forum.profile,bd=c.querySelector('#fPBody');
      bd.innerHTML=`<div class="card" style="display:flex;justify-content:space-between;align-items:center;"><span style="font-size:12px;">身份：<b style="color:var(--gold);">${pr.anon?'匿名':escHtml(pr.name)}</b></span><button class="bmini" id="fcSw">切换</button></div><div class="card"><div class="ctitle">标题</div><input class="inp" id="fcT"></div><div class="card"><div class="ctitle">标签</div><input class="inp" id="fcG" value="校园闲聊"></div><div class="card"><div class="ctitle">正文</div><textarea class="txt" id="fcB" style="min-height:120px;"></textarea></div><button class="btn" id="fcGo">发布并刷评论</button>`;
      bd.querySelector('#fcSw').onclick=()=>{postL.classList.remove('active');openProf();};
      bd.querySelector('#fcGo').onclick=async()=>{const t=bd.querySelector('#fcT').value.trim(),ct=bd.querySelector('#fcB').value.trim();if(!t||!ct){toast('请填标题和正文');return;}const an=!!S.forum.profile.anon,np={id:'fp_'+Date.now(),school:S.forum.school||'校内',author:an?'匿名同学':S.forum.profile.name,av:an?'匿':S.forum.profile.av,avImg:an?'':S.forum.profile.avImg,isAnon:an,tag:bd.querySelector('#fcG').value.trim()||'闲聊',title:t,content:ct,time:'刚刚',likes:1,liked:true,cmts:[]};S.forum.posts.unshift(np);saveState(true);postL.classList.remove('active');drawP();await refCmt(np);};
      postL.classList.add('active');
    };
    c.querySelector('#fBA').onclick=openComp;c.querySelector('#fBU').onclick=openProf;c.querySelector('#fBR').onclick=refPosts;
    c.querySelector('#fPB').onclick=()=>postL.classList.remove('active');c.querySelector('#fPrB').onclick=()=>profL.classList.remove('active');
    drawP();
  }

  function rSettings(c){
    c.innerHTML=`<div style="padding:14px;"><div class="card" style="border-color:var(--gold);cursor:pointer;" id="goApi"><div style="display:flex;justify-content:space-between;align-items:center;"><div><b style="color:var(--gold);">手机独立 API + MiniMax 独立音色</b><div style="font-size:11px;color:var(--sub);margin-top:2px;">微信 / 论坛 / 浏览器 / 日记 / 剧情总结专用</div></div><span style="color:var(--gold);">›</span></div></div><div class="card" style="border-color:var(--b-gold);"><div class="ctitle"><b style="color:var(--gold);">修改手机锁屏密码</b><span style="font-size:11px;color:var(--sub);">4位数字</span></div><div style="display:flex;gap:8px;align-items:center;"><input class="inp" id="newPinInp" type="password" inputmode="numeric" maxlength="4" placeholder="输入新的 4 位数字密码" style="flex:1;padding:8px;"><button class="btn" id="savePinBtn" style="width:auto;padding:8px 14px;">修改</button></div></div><div class="card"><div class="ctitle"><span>亮度</span><span id="bv">${S.set.bright}%</span></div><input type="range" id="br" min="20" max="100" value="${S.set.bright}" style="width:100%;"></div><div class="card"><div class="ctitle"><span>音量</span><span id="vv">${S.set.vol}%</span></div><input type="range" id="vr" min="0" max="100" value="${S.set.vol}" style="width:100%;"></div></div>`;
    c.querySelector('#savePinBtn').onclick=()=>{const v=c.querySelector('#newPinInp').value.trim();if(!/^\d{4}$/.test(v)){toast('请输入 4 位纯数字密码');return;}S.owner.pin=v;S.owner.payPin=v;saveState(true);c.querySelector('#newPinInp').value='';toast('手机锁屏密码已更新');};
    c.querySelector('#br').oninput=e=>{S.set.bright=e.target.value;c.querySelector('#bv').textContent=e.target.value+'%';$('device').style.filter=`brightness(${e.target.value}%)`;saveState();};
    c.querySelector('#vr').oninput=e=>{S.set.vol=e.target.value;c.querySelector('#vv').textContent=e.target.value+'%';saveState();};
    c.querySelector('#goApi').onclick=()=>rApi(c);
  }
  function rApi(c){
    $('wTitle').textContent='手机 API 与音色';
    const ctRows=S.contacts.length?S.contacts.map(ct=>`<div style="display:flex;gap:6px;margin-bottom:6px;align-items:center;"><span style="width:72px;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${ct.name.split(' ')[0]}</span><input class="inp ctv" data-cid="${ct.id}" value="${ct.voice||''}" style="padding:6px;font-size:12px;flex:1;"><button class="bmini ctt" data-cid="${ct.id}">${ic('play',12)}</button></div>`).join(''):'<div style="font-size:11px;color:var(--sub);">暂无好友</div>';
    c.innerHTML=`<div style="padding:14px;"><div style="font-size:12px;font-weight:700;color:var(--gold);margin-bottom:6px;">一、手机独立对话 API</div><div class="card" style="display:flex;justify-content:space-between;"><span>启用手机 API</span><input type="checkbox" id="aEn" ${S.api.enabled?'checked':''} style="width:19px;height:19px;accent-color:var(--gold);"></div><div class="card"><div class="ctitle">API Key</div><input class="inp" type="password" id="aKey" value="${S.api.key}"></div><div class="card"><div class="ctitle">Base Url / 路径</div><div style="display:grid;grid-template-columns:1.5fr 1fr;gap:6px;"><input class="inp" id="aBase" value="${S.api.base}"><input class="inp" id="aPath" value="${S.api.path}"></div></div><div class="card"><div class="ctitle"><span>模型</span><span style="color:var(--gold);cursor:pointer;font-size:11px;" id="aFetch">拉取模型</span></div><select class="sel" id="aMod" style="margin-bottom:6px;">${S.api.models.map(m=>`<option value="${m}" ${m===S.api.model?'selected':''}>${m}</option>`).join('')}</select><div style="display:flex;gap:6px;"><input class="inp" id="aMan" placeholder="手填模型名..." style="padding:7px;font-size:12px;"><button class="bmini" id="aManB">用</button></div></div><button class="bmini" id="aTest" style="width:100%;padding:9px;margin-bottom:14px;">测试连通性</button><div style="font-size:12px;font-weight:700;color:var(--gold);margin-bottom:6px;">二、MiniMax 语音 API（支持中文 / 粤语 / 英文 / 日文）</div><div class="card" style="display:flex;justify-content:space-between;"><span>启用 MiniMax</span><input type="checkbox" id="mEn" ${S.mm.enabled?'checked':''} style="width:19px;height:19px;accent-color:var(--gold);"></div><div class="card"><div class="ctitle">MiniMax API Key</div><input class="inp" type="password" id="mKey" value="${S.mm.key}"></div><div class="card"><div class="ctitle">Group ID (可选)</div><input class="inp" id="mGrp" value="${S.mm.group}"></div><div class="card"><div class="ctitle"><span>地址</span><span><span class="bmini" id="mCn">国内</span> <span class="bmini" id="mIo">海外</span></span></div><input class="inp" id="mUrl" value="${S.mm.url}"></div><div class="card"><div class="ctitle"><span>模型 / 默认 Voice ID</span><span class="bmini" id="m26">切2.6-hd</span></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;"><input class="inp" id="mMod" value="${S.mm.model}"><input class="inp" id="mVid" value="${S.mm.voice}"></div></div><div class="card" style="display:flex;justify-content:space-between;"><span>本地语音兜底</span><input type="checkbox" id="mFb" ${S.mm.fallback?'checked':''} style="width:19px;height:19px;accent-color:var(--gold);"></div><div class="card"><div class="ctitle">好友专属 Voice ID</div>${ctRows}</div><button class="btn" id="aSav">保存手机配置</button></div>`;
    const sv=()=>{
      S.api.enabled=c.querySelector('#aEn').checked;
      S.api.key=c.querySelector('#aKey').value.trim();
      S.api.base=c.querySelector('#aBase').value.trim().replace(/\/+$/,'');
      S.api.path=c.querySelector('#aPath').value.trim();
      S.api.model=c.querySelector('#aMod').value;
      S.mm.enabled=c.querySelector('#mEn').checked;
      S.mm.key=c.querySelector('#mKey').value.trim();
      S.mm.group=c.querySelector('#mGrp').value.trim();
      S.mm.url=c.querySelector('#mUrl').value.trim();
      S.mm.model=c.querySelector('#mMod').value.trim();
      S.mm.voice=c.querySelector('#mVid').value.trim();
      S.mm.fallback=c.querySelector('#mFb').checked;
      c.querySelectorAll('.ctv').forEach(el=>{const ct=S.contacts.find(x=>x.id===el.dataset.cid);if(ct)ct.voice=el.value.trim();});
      saveState(true);
    };
    c.querySelector('#mCn').onclick=()=>c.querySelector('#mUrl').value='https://api.minimaxi.com/v1/t2a_v2';
    c.querySelector('#mIo').onclick=()=>c.querySelector('#mUrl').value='https://api.minimax.io/v1/t2a_v2';
    c.querySelector('#m26').onclick=()=>{c.querySelector('#mMod').value='speech-2.6-hd';toast('已切换为 speech-2.6-hd');};
    c.querySelector('#aManB').onclick=()=>{const m=c.querySelector('#aMan').value.trim();if(!m)return;if(!S.api.models.includes(m))S.api.models.unshift(m);S.api.model=m;c.querySelector('#aMod').innerHTML=S.api.models.map(x=>`<option value="${x}" ${x===m?'selected':''}>${x}</option>`).join('');c.querySelector('#aMan').value='';saveState(true);toast('已切换：'+m);};
    c.querySelector('#aFetch').onclick=async()=>{sv();try{const ls=await fetchModelsForProvider(S.api.base,S.api.key,'openai');S.api.models=ls;S.api.model=ls[0];saveState(true);c.querySelector('#aMod').innerHTML=ls.map(m=>`<option value="${m}">${m}</option>`).join('');alertBox('拉取成功',`共 ${ls.length} 个模型`);}catch(e){alertBox('拉取失败',e.message);}};
    c.querySelector('#aTest').onclick=async()=>{sv();try{alertBox('连通成功',await callPhoneLLM('只回复：连接成功',[{role:'user',content:'测试'}],''));}catch(e){alertBox('失败',e.message);}};
    c.querySelectorAll('.ctt').forEach(b=>b.onclick=()=>{
      if(!window.StoryWechat){toast('微信语音插件未加载');return;}
      window.StoryWechat.unlockAudio();sv();
      const ct=S.contacts.find(x=>x.id===b.dataset.cid);
      const lg=ct?.voiceLang||'zh';
      window.StoryWechat.speakVoice(window.StoryWechat.getLangMeta(lg).sample,ct.voice,null,null,true,lg);
    });
    c.querySelector('#aSav').onclick=()=>{sv();toast('已保存');};
  }

  function rBrowser(c){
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
      const ph=getPhoneSess();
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
      wikiListEl.querySelectorAll('.br-del-w').forEach(b=>b.onclick=e=>{e.stopPropagation();S.browser.wikis=S.browser.wikis.filter(x=>x.id!==b.dataset.id);saveState(true);drawHome();});
    }
    async function refreshItemComments(item,isWiki){
      if(brBusy)return;brBusy=true;toast('正在刷新 3~5 条网友/角色评论...');
      try{
        const old=(item.cmts||[]).slice(-10).map((x,i)=>`#${i+1} ${x.author}: ${x.content}`).join('\n');
        const raw=await callPhoneLLM(`你是世界热搜与百科评论区引擎。\n要求：\n1. 根据剧情与词条内容，生成 3~5 条新评论；\n2. 评论者可以是普通路人网友，也可以是剧情中的已知角色（角色评论时必须根据其性格爱好自取贴合人设的网名，说话风格符合人设）；\n3. 紧接已有评论继续讨论，不重复；\n4. 只输出 JSON 数组：[{"author":"网名","content":"评论内容"}]`,[{role:'user',content:`${brCtx()}\n【${isWiki?'词条':'热搜'}】：${item.title||item.term}\n【正文】：${item.content||item.summary}\n【已有评论】：\n${old||'无'}`}],item.title||item.term);
        const ps=extractJson(raw),arr=Array.isArray(ps)?ps:(ps?.comments||[]);
        if(!arr.length)throw new Error('未生成评论');
        item.cmts=item.cmts||[];
        arr.slice(0,5).forEach(cm=>{if(cm&&cm.content)item.cmts.push({author:String(cm.author||'网友'),content:String(cm.content).trim()});});
        saveState(true);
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
          const raw=await callPhoneLLM(`你是校园/城市热搜新闻帖子引擎。请为热搜词条生成一篇新闻/讨论帖正文（100~220字）以及 3~5 条评论（评论者可包含普通网友及剧情角色，角色必须根据自身性格爱好自取网名）。只输出 JSON：{"author":"发帖媒体或博主网名","content":"帖子正文","comments":[{"author":"网名","content":"评论"}]}`,[{role:'user',content:`${brCtx()}\n【热搜标题】：${t.title}\n【标签】：${t.tag||'热议'}`}],t.title);
          const ps=extractJson(raw);
          t.author=String(ps.author||'热搜速报');t.content=String(ps.content||'');
          t.cmts=Array.isArray(ps.comments)?ps.comments.slice(0,5).map(cm=>({author:String(cm.author||'网友'),content:String(cm.content||'').trim()})):[];
          saveState(true);drawHome();
        }catch(e){detBody.innerHTML=`<div class="card">加载失败：${escHtml(e.message)}</div>`;brBusy=false;return;}finally{brBusy=false;}
      }
      renderTrendDetail(t);
    }
    function renderTrendDetail(t){
      const au=t.author||'热搜速报',tg=t.tag||'热议',ht=t.heat||'10万+',cmts=t.cmts||[];
      const cHtml=cmts.length?cmts.map((cm,i)=>`<div style="padding:8px 10px;background:var(--glass-sub);border-radius:10px;font-size:12.5px;line-height:1.5;"><span style="font-size:10px;color:var(--sub);">#${i+1}</span> <b style="color:var(--gold);">${escHtml(cm.author)}：</b>${escHtml(cm.content)}</div>`).join(''):'<div style="font-size:12px;color:var(--sub);">暂无评论</div>';
      detBody.innerHTML=`<div class="card" style="border-color:var(--b-gold);"><div style="font-size:15.5px;font-weight:700;margin-bottom:6px;line-height:1.4;">${escHtml(t.title)}</div><div style="font-size:11px;color:var(--sub);margin-bottom:10px;">${escHtml(au)} · ${escHtml(tg)} · 热度 ${escHtml(ht)}</div><div style="font-size:13px;line-height:1.68;white-space:pre-wrap;user-select:text;">${escHtml(t.content||'')}</div></div><div class="card"><div class="ctitle"><b>评论区 (${cmts.length})</b><button class="bmini" id="brDetRef">${ic('refresh',12)} 刷新回复</button></div><div style="display:flex;flex-direction:column;gap:8px;margin-bottom:10px;">${cHtml}</div><div style="display:flex;gap:6px;"><input class="inp" id="brCmtInp" placeholder="发表你的评论..." style="padding:7px 10px;font-size:12.5px;"><button class="btn" id="brCmtGo" style="width:60px;padding:7px 0;">评论</button></div></div>`;
      detBody.querySelector('#brDetRef').onclick=()=>refreshItemComments(t,false);
      const sendCmt=async()=>{const ip=detBody.querySelector('#brCmtInp'),tx=ip.value.trim();if(!tx)return;t.cmts=t.cmts||[];t.cmts.push({author:S.owner.name,content:tx,isUser:true});ip.value='';saveState(true);renderTrendDetail(t);await refreshItemComments(t,false);};
      detBody.querySelector('#brCmtGo').onclick=sendCmt;
      detBody.querySelector('#brCmtInp').onkeydown=e=>{if(e.key==='Enter')sendCmt();};
    }
    function openWikiDetail(w){c.querySelector('#brDetTitle').textContent=w.term;detL.classList.add('active');renderWikiDetail(w);}
    function renderWikiDetail(w){
      const cmts=w.cmts||[];
      const cHtml=cmts.length?cmts.map((cm,i)=>`<div style="padding:8px 10px;background:var(--glass-sub);border-radius:10px;font-size:12.5px;line-height:1.5;"><span style="font-size:10px;color:var(--sub);">#${i+1}</span> <b style="color:var(--gold);">${escHtml(cm.author)}：</b>${escHtml(cm.content)}</div>`).join(''):'<div style="font-size:12px;color:var(--sub);">暂无讨论</div>';
      detBody.innerHTML=`<div class="card" style="border-color:var(--b-gold);"><div style="font-size:16px;font-weight:700;color:var(--gold);margin-bottom:4px;">${escHtml(w.term)}</div><div style="font-size:11px;color:var(--sub);margin-bottom:10px;">世界百科词条</div><div style="font-size:13px;line-height:1.7;white-space:pre-wrap;user-select:text;">${escHtml(w.summary||'')}</div></div><div class="card"><div class="ctitle"><b>词条讨论 (${cmts.length})</b><button class="bmini" id="brWikiRef">${ic('refresh',12)} 刷新回复</button></div><div style="display:flex;flex-direction:column;gap:8px;margin-bottom:10px;">${cHtml}</div><div style="display:flex;gap:6px;"><input class="inp" id="brWCmtInp" placeholder="补充讨论或评论..." style="padding:7px 10px;font-size:12.5px;"><button class="btn" id="brWCmtGo" style="width:60px;padding:7px 0;">评论</button></div></div>`;
      detBody.querySelector('#brWikiRef').onclick=()=>refreshItemComments(w,true);
      const sendCmt=async()=>{const ip=detBody.querySelector('#brWCmtInp'),tx=ip.value.trim();if(!tx)return;w.cmts=w.cmts||[];w.cmts.push({author:S.owner.name,content:tx,isUser:true});ip.value='';saveState(true);renderWikiDetail(w);await refreshItemComments(w,true);};
      detBody.querySelector('#brWCmtGo').onclick=sendCmt;
      detBody.querySelector('#brWCmtInp').onkeydown=e=>{if(e.key==='Enter')sendCmt();};
    }
    c.querySelector('#brRefTrends').onclick=async()=>{
      if(brBusy)return;brBusy=true;toast('正在刷新世界热搜...');
      try{
        const raw=await callPhoneLLM(`你是世界热搜榜引擎。根据当前剧情与世界观，生成 5 条校园或城市实时热搜词条（贴合剧情进展、人物绯闻、赛事或都市奇闻）。只输出 JSON：{"scope":"榜单名如东京校园热搜","trends":[{"title":"热搜标题","tag":"热/爆/新/沸","heat":"24.8万"}]}`,[{role:'user',content:brCtx()+'\n请生成5条最新热搜JSON'}],'世界热搜');
        const ps=extractJson(raw),arr=Array.isArray(ps)?ps:(ps?.trends||[]);
        if(!arr.length)throw new Error('未生成热搜');
        if(ps?.scope)S.browser.scope=String(ps.scope).trim();
        S.browser.trends=arr.slice(0,6).map((it,i)=>({id:'tr_'+Date.now()+'_'+i,title:String(it.title||'热点事件'),tag:String(it.tag||'热'),heat:String(it.heat||'12.3万'),author:'',content:'',cmts:[]}));
        saveState(true);drawHome();toast('热搜榜已更新');
      }catch(e){alertBox('刷新热搜失败',e.message);}finally{brBusy=false;}
    };
    const doWikiSearch=async()=>{
      const q=c.querySelector('#brSearchInp').value.trim();if(!q||brBusy)return;
      const exist=S.browser.wikis.find(x=>x.term.toLowerCase()===q.toLowerCase());
      if(exist){openWikiDetail(exist);return;}
      brBusy=true;toast(`正在检索百科词条：${q}...`);
      try{
        const raw=await callPhoneLLM(`你是世界观百科引擎。请结合已知剧情、角色卡与世界书，为词条「${q}」编写一段客观详实的百科词条（120~260字），并附上 3~4 条网友/角色讨论（角色用符合性格的网名）。只输出 JSON：{"term":"词条名","summary":"百科正文","comments":[{"author":"网名","content":"评论"}]}`,[{role:'user',content:`${brCtx()}\n请检索词条：${q}`}],q);
        const ps=extractJson(raw);
        const w={id:'wk_'+Date.now(),term:String(ps.term||q),summary:String(ps.summary||'暂无说明'),cmts:Array.isArray(ps.comments)?ps.comments.slice(0,5).map(cm=>({author:String(cm.author||'网友'),content:String(cm.content||'').trim()})):[]};
        S.browser.wikis.unshift(w);saveState(true);drawHome();openWikiDetail(w);
      }catch(e){alertBox('检索失败',e.message);}finally{brBusy=false;}
    };
    c.querySelector('#brSearchBtn').onclick=doWikiSearch;
    c.querySelector('#brSearchInp').onkeydown=e=>{if(e.key==='Enter')doWikiSearch();};
    c.querySelector('#brDetBack').onclick=()=>detL.classList.remove('active');
    drawHome();
  }

  function rDiary(c){
    const opts=S.contacts.map(x=>({id:x.id,n:x.name}));
    const dRows=S.diaries.length?S.diaries.map(d=>`<div class="card" style="border-left:3px solid var(--gold);"><div style="display:flex;justify-content:space-between;font-size:11px;color:var(--gold);"><span>${d.date}</span><span>${d.author}</span></div><h4 style="margin:5px 0;color:var(--text);">${escHtml(d.title)}</h4><p style="font-size:12.5px;color:var(--text);line-height:1.65;white-space:pre-wrap;">${escHtml(d.text)}</p></div>`).join(''):'<div class="card" style="text-align:center;color:var(--sub);padding:24px;">暂无日记</div>';
    c.innerHTML=`<div style="padding:14px;"><div class="card" style="border-color:var(--b-gold);"><div style="font-weight:700;color:var(--gold);margin-bottom:8px;">角色心里话日记</div>${opts.length?`<div style="display:flex;gap:8px;"><select class="sel" id="dS" style="flex:1;padding:8px;">${opts.map(o=>`<option value="${o.id}">${o.n}</option>`).join('')}</select><button class="btn" id="dR" style="width:90px;padding:8px 0;">刷新</button></div>`:'<div style="font-size:12px;color:var(--sub);">请先在微信添加好友</div>'}</div>${dRows}</div>`;
    const rb=c.querySelector('#dR');if(rb)rb.onclick=async()=>{const ct=S.contacts.find(x=>x.id===c.querySelector('#dS').value);if(!ct)return;const nm=ct.name.split(' ')[0];toast('生成中...');try{const h=(S.chats[ct.id]||[]).filter(m=>!m.isCallEnd).slice(-6).map(m=>`${m.from==='me'?S.owner.name:nm}:${m.text}`).join('\n');const raw=await callPhoneLLM(`设定：\n${getContactCardPrompt(ct)}\n${h?'最近聊天：\n'+h+'\n':''}第一人称写500~800字私密日记，第一行标题，第二行起正文。`,[{role:'user',content:'写日记'}],nm);const ls=raw.trim().split('\n').map(s=>s.trim()).filter(Boolean),d=new Date();S.diaries.unshift({author:nm,date:`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`,title:ls.length>1?ls[0]:'今日心事',text:ls.length>1?ls.slice(1).join('\n'):raw.trim()});saveState(true);rDiary(c);}catch(e){alertBox('失败',e.message);}};
  }
  function rNotes(c){
    const rows=S.todos.length?S.todos.map(t=>`<div class="card nR" data-id="${t.id}" style="cursor:pointer;${t.done?'opacity:.5;text-decoration:line-through;':''}">${t.done?'[已完成]':'[待办]'} ${escHtml(t.text)}</div>`).join(''):'<div class="card" style="text-align:center;color:var(--sub);padding:24px;">暂无备忘</div>';
    c.innerHTML=`<div style="padding:14px;"><button class="bmini" id="nA" style="margin-bottom:10px;">新增待办</button>${rows}</div>`;
    c.querySelector('#nA').onclick=()=>openFormModal('新增待办',[{key:'t',label:'待办内容'}],d=>{if(d.t&&d.t.trim()){S.todos.push({id:Date.now(),text:d.t.trim(),done:false});saveState(true);rNotes(c);}});
    c.querySelectorAll('.nR').forEach(r=>r.onclick=()=>{const x=S.todos.find(i=>i.id===Number(r.dataset.id));if(x){x.done=!x.done;saveState(true);rNotes(c);}});
  }
  function rAlbum(c){
    c.innerHTML=`<div style="padding:14px;"><button class="btn" id="pA" style="margin-bottom:12px;">导入照片</button><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">${S.photos.map(s=>`<div class="zoom-bg" data-src="${s}" style="aspect-ratio:1;border-radius:8px;background:url(${s}) center/cover;cursor:pointer;"></div>`).join('')}</div></div>`;
    c.querySelector('#pA').onclick=()=>pickImage(b=>{S.photos.push(b);saveState(true);rAlbum(c);},1200);
    c.querySelectorAll('.zoom-bg').forEach(el=>el.onclick=()=>openImgView(el.dataset.src));
  }
  function rShop(c){
    const gHtml=S.goods.length?`<div class="shop-grid">${S.goods.map(g=>`<div class="gcard"><b>${escHtml(g.name)}</b><div style="color:var(--gold);font-weight:700;">¥${g.price.toLocaleString()}</div><button class="btn gb" data-id="${g.id}" style="padding:6px 0;font-size:12px;">购买</button></div>`).join('')}</div>`:'<div class="card" style="text-align:center;color:var(--sub);padding:24px;">暂无商品</div>';
    c.innerHTML=`<div style="padding:14px;"><button class="bmini" id="gA" style="margin-bottom:10px;">上架商品</button>${gHtml}</div>`;
    c.querySelector('#gA').onclick=()=>openFormModal('上架商品',[{key:'n',label:'商品名称'},{key:'p',label:'价格',type:'number',value:'100'}],d=>{if(d.n&&d.n.trim()){S.goods.push({id:'g_'+Date.now(),name:d.n.trim(),price:Number(d.p)||0});saveState(true);rShop(c);}});
    c.querySelectorAll('.gb').forEach(b=>b.onclick=()=>{const g=S.goods.find(x=>x.id===b.dataset.id);S.wallet.bal-=g.price;S.wallet.tx.unshift({t:g.name,a:-g.price,time:'刚刚'});saveState(true);toast('已购入：'+g.name);});
  }
  function rWallet(c){
    const txHtml=S.wallet.tx.length?S.wallet.tx.map(x=>`<div class="card" style="display:flex;justify-content:space-between;"><span>${escHtml(x.t)}</span><span style="color:${x.a>=0?'var(--ok)':'var(--danger)'};">${x.a>0?'+':''}${x.a.toLocaleString()}</span></div>`).join(''):'<div class="card" style="text-align:center;color:var(--sub);">暂无账单</div>';
    c.innerHTML=`<div style="padding:16px;text-align:center;"><div style="color:var(--sub);font-size:12px;">可用余额</div><div style="font-size:28px;font-weight:800;color:var(--gold);margin:8px 0;">¥${S.wallet.bal.toLocaleString()}</div><button class="bmini" id="wB" style="margin-bottom:14px;">修改余额</button><div style="text-align:left;">${txHtml}</div></div>`;
    c.querySelector('#wB').onclick=()=>openFormModal('修改余额',[{key:'v',label:'设置余额',type:'number',value:String(S.wallet.bal)}],d=>{if(d.v!==''&&!isNaN(Number(d.v))){S.wallet.bal=Number(d.v);saveState(true);rWallet(c);}});
  }
  function rTheme(c){
    const u=S.uiTheme,pCol=u.phoneTextColor||'#ffffff';
    c.innerHTML=`<div style="padding:14px;display:flex;flex-direction:column;gap:10px;"><div class="card" style="border-color:var(--b-gold);"><div class="ctitle"><b style="color:var(--gold);">手机壁纸（同步三屏）</b></div><div style="display:flex;gap:8px;"><button class="btn" id="bgB" style="flex:2;">选择壁纸</button><button class="bmini danger" id="bgC" style="flex:1;">恢复默认</button></div></div><div class="card" style="border-color:var(--b-gold);"><div class="ctitle"><b style="color:var(--gold);">手机主屏字体颜色</b><span id="pCH" style="font-size:11px;color:var(--sub);">${pCol}</span></div><div class="color-row"><input type="color" id="pTC" value="${pCol}"><span style="font-size:12px;color:var(--sub);">自由选色或点下方：</span></div><div class="preset-dots"><span class="pdot" data-c="#ffffff" style="background:#fff;color:#111;">纯白</span><span class="pdot" data-c="#1c1c1e" style="background:#1c1c1e;color:#fff;">深黑</span><span class="pdot" data-c="#4a3728" style="background:#4a3728;color:#fff;">奶茶棕</span><span class="pdot" data-c="#d4af37" style="background:#d4af37;color:#111;">香槟金</span><span class="pdot" data-c="#ffb7c5" style="background:#ffb7c5;color:#222;">樱花粉</span><span class="pdot" data-c="#2b4c7e" style="background:#2b4c7e;color:#fff;">海盐蓝</span></div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;padding-top:10px;border-top:1px solid var(--b-light);"><span style="font-size:12px;">开启主屏文字微阴影</span><input type="checkbox" id="pTS" ${u.phoneTextShadow!==false?'checked':''} style="width:19px;height:19px;accent-color:var(--gold);"></div></div></div>`;
    c.querySelector('#bgB').onclick=()=>pickImage(b=>{u.phoneBgImg=b;applyUiTheme();saveState(true);toast('壁纸已同步三屏');});
    c.querySelector('#bgC').onclick=()=>{u.phoneBgImg='';applyUiTheme();saveState(true);};
    const ci=c.querySelector('#pTC'),he=c.querySelector('#pCH'),sc=v=>{u.phoneTextColor=v;ci.value=v;he.textContent=v;applyUiTheme();saveState(true);};
    ci.oninput=e=>sc(e.target.value);
    c.querySelector('#pTS').onchange=e=>{u.phoneTextShadow=e.target.checked;applyUiTheme();saveState(true);};
    c.querySelectorAll('.pdot').forEach(p=>p.onclick=()=>sc(p.dataset.c));
  }
  function rPhone(c){
    c.innerHTML=`<div style="padding:24px;text-align:center;"><div id="dd" style="font-size:22px;color:var(--gold);margin-bottom:16px;">拨号盘</div><div class="numpad" style="margin:0 auto;">${['1','2','3','4','5','6','7','8','9','*','0','#'].map(k=>`<button class="num-key pk" data-k="${k}">${k}</button>`).join('')}</div><button class="btn" id="pG" style="max-width:220px;margin-top:16px;">呼叫</button></div>`;
    let n='';c.querySelectorAll('.pk').forEach(b=>b.onclick=()=>{n+=b.dataset.k;c.querySelector('#dd').textContent=n;});
    c.querySelector('#pG').onclick=()=>toast('呼出 '+n);
  }
  function rContacts(c){
    const rows=S.contacts.length?S.contacts.map(x=>{const av=getCtAv(x);return `<div class="card" style="display:flex;justify-content:space-between;align-items:center;"><div style="display:flex;align-items:center;gap:9px;"><div class="av" style="width:32px;height:32px;${avStyle(av.img)}">${av.img?'':escHtml(av.txt)}</div><span>${escHtml(x.name)}</span></div><button class="bmini qC" data-id="${x.id}">微信通话</button></div>`;}).join(''):'<div class="card" style="text-align:center;color:var(--sub);padding:24px;">暂无联系人</div>';
    c.innerHTML=`<div style="padding:14px;">${rows}</div>`;
    c.querySelectorAll('.qC').forEach(b=>b.onclick=()=>{
      window.StoryWechat?.unlockAudio();
      openApp('wechat');
      setTimeout(()=>{const r=document.querySelector(`[data-cid="${b.dataset.id}"]`);if(r){r.click();setTimeout(()=>{const cb=$('wpCall');if(cb)cb.click();},150);}},80);
    });
  }

  $('imgIn').onchange=e=>{const f=e.target.files[0];if(!f||!imgCb)return;const cb=imgCb,mx=imgResize;imgCb=null;imgResize=0;const r=new FileReader();r.onload=ev=>resizeDataUrl(ev.target.result,mx,cb);r.readAsDataURL(f);};
  $('jsonIn').onchange=e=>{const fs=Array.from(e.target.files||[]);if(!fs.length||!jsonCb)return;const cb=jsonCb;jsonCb=null;fs.forEach(f=>{const r=new FileReader();r.onload=ev=>{try{cb(JSON.parse(String(ev.target.result||'').replace(/^\uFEFF/,'').trim()),f.name.replace(/\.json$/i,''));}catch(er){alertBox(`解析失败:${f.name}`,er.message);}};r.readAsText(f,'utf-8');});};

  function refreshAllUI(){
    applyUiTheme();syncQuickModelBar();syncSendBtn();renderTopLoc();renderPhoneHome();renderStory(false);updatePhoneUnread();
    if($('win').classList.contains('open'))closeApp();
  }

  /* === 通用插件接口 window.StoryApp（含微信独立插件桥接 wxBridge） === */
  window.StoryApp={
    getState:()=>S,
    normalizeData,
    saveState,
    refreshAllUI,
    applyRecoveredStory,
    openSessSidebar,
    openBackendHub,
    setDrawerHead,
    stopAllGens,
    makeSess,
    defaults:{UI:DEFAULT_UI,FORUM:DEFAULT_FORUM,BROWSER:DEFAULT_BROWSER},
    ui:{ic,escHtml,toast,alertBox,confirmBox,openFormModal},
    onSave:fn=>pluginHooks.onSave.push(fn),
    onSidebarTop:fn=>pluginHooks.onSidebarTop.push(fn),
    onBackendHub:fn=>pluginHooks.onBackendHub.push(fn),
    wxBridge:{
      smartFetch,
      getPhoneSess,
      callPhoneLLM,
      getContactCardPrompt,
      cleanWxText,
      showWxBanner,
      getWin:()=>$('win'),
      getWRight:()=>$('wRight'),
      pickImage,
      openEditModal,
      getOrCreateCardForMemory,
      getCtAv,
      avStyle,
      addFrCard,
      getNameAv,
      openImgView,
      openCreamCardByName,
      extractJson,
      buildMessages,
      applyUiTheme,
      consumePendingCall:()=>{const x=pendingIncomingCall;pendingIncomingCall=null;return x;}
    }
  };
  window.dispatchEvent(new Event('StoryAppReady'));
});
