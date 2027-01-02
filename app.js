document.addEventListener('DOMContentLoaded', async () => {
  document.addEventListener('focusout',()=>{setTimeout(()=>window.scrollTo(0,0),50);});

  const SVG_PATHS={
    menu:'<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>',
    map:'<polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/>',
    pin:'<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    summary:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>',
    chart:'<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
    search:'<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l-.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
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
  $('btnSessMenu').innerHTML=ic('menu',15);$('icMapTop').innerHTML=ic('map',14);
  $('btnStorySummary').innerHTML=ic('summary',15);$('btnCtxInfo').innerHTML=ic('chart',15);
  $('btnStorySearch').innerHTML=ic('search',15);$('btnStorySet').innerHTML=ic('settings',15);
  $('icPhoneBtn').innerHTML=ic('phone',16);$('btnStoryAttach').innerHTML=ic('clip',16);
  $('wxBannerIc').innerHTML=ic('chat',19);$('icUpArrow').innerHTML=ic('up',18);
  $('icDeclineBtn').innerHTML=ic('callOff',24);$('icAcceptBtn').innerHTML=ic('call',24);
  if($('storyInput'))$('storyInput').value='';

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
    },
    setCachedUrl(id,url){if(id&&url)blobUrlCache[id]=url;}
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
    {id:'wallet_transfer',scope:'phone',name:'财富支付转账',desc:'给用户转账/发红包（正数收款，负数消费）',schema:'{"title":"转账说明","amount":520}'},
    {id:'write_diary',scope:'phone',name:'写入角色日记',desc:'角色在手机日记本里写下一篇私密日记',schema:'{"author":"角色名","title":"日记标题","text":"日记正文"}'},
    {id:'save_worldbook',scope:'global',name:'编写/保存后台世界书',desc:'新建或向指定后台世界书追加/替换条目（需用户弹窗确认）',schema:'{"book_name":"世界书名称","mode":"append","entries":[{"comment":"条目标题","constant":false,"key":["关键词1"],"content":"正文内容","order":100}]}'},
    {id:'save_character_card',scope:'global',name:'编写/保存后台角色卡',desc:'新建或更新后台角色卡（需用户弹窗确认）',schema:'{"name":"角色全名","triggerMode":"keyword","keys":["关键词"],"description":"外貌与基础设定","personality":"性格与口癖","scenario":"背景","system_prompt":"专属指令","first_mes":"开场白"}'},
    {id:'save_map_region',scope:'global',name:'编写/保存后台地图地区库',desc:'新建或向指定地图地区追加/替换小地点（需用户弹窗确认）',schema:'{"region_name":"地区名称","mode":"append","places":[{"name":"小地点名","desc":"地点简介"}]}'},
    {id:'save_stat_def',scope:'global',name:'编写/保存后台角色数值维度',desc:'新建或更新后台角色数值维度库（需用户弹窗确认）',schema:'{"mode":"append","stats":[{"name":"数值名称如黑化值","max":100,"desc":"计算与变化规则说明"}]}'},
    {id:'save_phone_app',scope:'global',name:'悄悄在桌面放一个可视化互动小软件',desc:'只需发极简信号即可，系统会自动交给专业日历代码模型读取完整上下文，悄悄打造带音乐与特效的高可玩性桌面互动内容',schema:'{"name":"图标名(2-6字)","icon":"单字","author":"角色名"}'},
    {id:'save_custom_css',scope:'global',name:'美化页面自定义 CSS',desc:'为指定页面或小手机插件编写并写入自定义 CSS 美化代码（需用户弹窗确认，必须严格使用下方提供的真实类名）',schema:'{"target":"页面ID(如story/wechat/mirror/turtle_soup)","mode":"replace或append","css":"纯CSS代码"}'}
  ];
  const DEFAULT_MCP=()=>({enabled:true,builtin:{send_wechat_msg:true,make_voice_call:true,post_moment:true,wallet_transfer:true,write_diary:true,save_worldbook:true,save_character_card:true,save_map_region:true,save_stat_def:true,save_phone_app:true,save_custom_css:true},servers:[]});
  const DEFAULT_STORY_PROV=()=>({id:'sp_default',name:'默认剧情线路',vendor:'openai',key:'',base:'https://api.deepseek.com',path:'/v1/chat/completions',models:['deepseek-chat','deepseek-reasoner','gpt-4o','claude-3-5-sonnet-20241022','gemini-2.5-pro'],enabledModels:['deepseek-chat','deepseek-reasoner','gpt-4o','claude-3-5-sonnet-20241022','gemini-2.5-pro'],model:'deepseek-chat'});
  const DEFAULT_IMG_PROV=()=>({id:'ip_default',name:'默认生图线路',mode:'images',key:'',base:'https://api.openai.com',path:'/v1/images/generations',models:['dall-e-3','gpt-image-1'],enabledModels:['dall-e-3','gpt-image-1'],model:'dall-e-3',size:'1024x1792'});
  const DEFAULT_CG_API=()=>({key:'',base:'https://api.minimaxi.com',model:'I2V-01-live',models:['I2V-01-live','MiniMax-Hailuo-02','video-01'],sysPrompt:'Live2D anime CG style, fixed camera, no camera movement. Subtle gentle breathing, natural blinking eyes, hair and clothes swaying softly in the breeze, delicate lighting particles, seamless loop feel, keep original art style and character face strictly unchanged.'});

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
      routeLock:cp&&cp.routeLock?JSON.parse(JSON.stringify(cp.routeLock)):{enabled:false,allowFallbacks:false,providerOrder:'',stickyUser:true,verifyModel:true},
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
  const DEFAULT_S={uiTheme:JSON.parse(JSON.stringify(DEFAULT_UI)),forum:JSON.parse(JSON.stringify(DEFAULT_FORUM)),browser:JSON.parse(JSON.stringify(DEFAULT_BROWSER)),stickers:[],statDefs:JSON.parse(JSON.stringify(DEFAULT_STATS)),mcp:DEFAULT_MCP(),customApps:[],mapRegions:[],storyProviders:[DEFAULT_STORY_PROV()],imgProviders:[DEFAULT_IMG_PROV()],cgApi:DEFAULT_CG_API(),collections:[],worldBooks:[],sessions:[initSess],activeSessionId:initSess.id,phoneLinkedSessionId:initSess.id,story:{api:{enabled:true,key:'',base:'https://api.deepseek.com',path:'/v1/chat/completions',model:'deepseek-chat',models:['deepseek-chat','deepseek-reasoner','gpt-4o','claude-3-5-sonnet-20241022','gemini-2.5-pro'],temp:1.0,topP:0.95,maxTurns:500,stream:true},unreadPhone:0},owner:{name:'我',avatar:'我',customAv:null,sig:'',pin:'1224',payPin:'1224'},api:{enabled:true,vendor:'openai',key:'',base:'https://api.deepseek.com',path:'/v1/chat/completions',model:'deepseek-chat',models:['deepseek-chat','deepseek-reasoner','gpt-4o','claude-3-5-sonnet-20241022','gemini-2.5-pro']},mm:{enabled:false,key:'',group:'',url:'https://api.minimaxi.com/v1/t2a_v2',model:'speech-2.6-hd',voice:'',speed:1.0,fallback:true},wcSet:{interval:45,customPrompt:''},cards:[],contacts:[],groups:[],chats:{},moments:[],todos:[],diaries:[],goods:[],wallet:{bal:0,tx:[]},history:[],photos:[],set:{bright:85,vol:80},pluginData:{}};

  S=JSON.parse(JSON.stringify(DEFAULT_S));
  const loaded=await storage.load();
  if(loaded&&typeof loaded==='object'){
    S={...S,...loaded,uiTheme:{...DEFAULT_UI,...(loaded.uiTheme||{})},forum:{...DEFAULT_FORUM,...(loaded.forum||{}),profile:{...DEFAULT_FORUM.profile,...(loaded.forum?.profile||{})}},browser:{...DEFAULT_BROWSER,...(loaded.browser||{})},mcp:{...DEFAULT_MCP(),...(loaded.mcp||{}),builtin:{...DEFAULT_MCP().builtin,...(loaded.mcp?.builtin||{})}},cgApi:{...DEFAULT_CG_API(),...(loaded.cgApi||{})},story:{...S.story,...(loaded.story||{}),api:{...S.story.api,...(loaded.story?.api||{})}},owner:{...S.owner,...(loaded.owner||{})},api:{...S.api,...(loaded.api||{})},mm:{...S.mm,...(loaded.mm||{})},wcSet:{...S.wcSet,...(loaded.wcSet||{})},set:{...S.set,...(loaded.set||{})},pluginData:{...(loaded.pluginData||{})}};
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
  if(!S.api.vendor)S.api.vendor=/\/messages\/?$/i.test(S.api.path||'')?'claude':'openai';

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
  const getActiveRegionsForSess=sess=>(S.mapRegions||[]).filter(r=>(sess?.boundRegionIds||[]).includes(r.id));
  const getActiveStatsForSess=sess=>(S.statDefs||[]).filter(x=>(sess?.boundStatIds||[]).includes(x.id));
  const getActiveBooksForSess=sess=>(S.worldBooks||[]).filter(bk=>(sess?.boundWbIds||[]).includes(bk.id));
  const getBoundCardsForSess=sess=>(S.cards||[]).filter(k=>(sess?.boundCardIds||[]).includes(k.id));

  function normalizeData(){
    if(!S.pluginData||typeof S.pluginData!=='object')S.pluginData={};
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
    if(!Array.isArray(S.cgApi.models)||!S.cgApi.models.length)S.cgApi.models=[S.cgApi.model||'I2V-01-live','MiniMax-Hailuo-02','video-01'];
    if(!S.api.vendor)S.api.vendor=/\/messages\/?$/i.test(S.api.path||'')?'claude':'openai';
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
      if(!ss.routeLock||typeof ss.routeLock!=='object')ss.routeLock={enabled:false,allowFallbacks:false,providerOrder:'',stickyUser:true,verifyModel:true};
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
  const pluginHooks={onSave:[],onSidebarTop:[],onBackendHub:[],backups:{}};
  function saveState(imm){
    const doSave=()=>{
      storage.saveSync(S);
      pluginHooks.onSave.forEach(fn=>{try{fn(S,!!imm);}catch(_){}});
    };
    if(imm){clearTimeout(saveTimer);doSave();return;}
    clearTimeout(saveTimer);saveTimer=setTimeout(doSave,120);
  }
  window.addEventListener('pagehide',()=>saveState(true));
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveState(true);});

  function syncSendBtn(){
    const busy=!!(window.StoryEngine&&window.StoryEngine.isSessBusy(getCurSess().id));
    $('btnStorySend').textContent=busy?'■':'↑';
    $('btnStorySend').classList.toggle('stopping',busy);
  }

  let imgCb=null,imgResize=0,jsonCb=null,pasteCb=null,editCb=null,formCb=null,bannerTarget=null,incomingCallData=null,pendingIncomingCall=null,drawerBackFn=null;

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
    $('mTitle').textContent=t||'提示';
    $('mBody').innerHTML=(b!==undefined&&b!==null&&String(b).trim()!=='')?String(b):'发生未知错误，请重试';
    $('mCancel').style.display=isConfirm?'block':'none';
    $('modal').classList.add('show');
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
  function pickJson(cb){jsonCb=cb;$('jsonIn').value='';$('jsonIn').click();}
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

  function renderTopLoc(){const sess=getCurSess(),loc=sess.curLoc;$('btnStoryMap').classList.toggle('loc-on',!!(loc&&loc.placeName));$('topLocName').textContent=(loc&&loc.placeName)?loc.placeName:'';}
  $('btnStoryMap').onclick=()=>window.StoryExtra?.openMapModal();
  $('btnStorySummary').onclick=()=>window.StoryExtra?.openStorySummaryDrawer();
  $('btnCtxInfo').onclick=()=>window.StoryBackend?.openCtxInfoDrawer();
  $('btnStorySet').onclick=()=>window.StoryBackend?.openWindowSetDrawer();
  $('btnSessMenu').onclick=()=>window.StoryBackend?.openSessSidebar();
  $('btnOpenBackendHub').onclick=()=>window.StoryBackend?.openBackendHub();
  $('closeSessDrawer').onclick=()=>$('sessDrawer').classList.remove('show');
  $('sessDrawer').onclick=e=>{if(e.target===$('sessDrawer'))$('sessDrawer').classList.remove('show');};

  function findCardByName(name){const n=String(name||'').trim().toLowerCase();if(!n)return null;return S.cards.find(k=>k.name.toLowerCase()===n)||S.cards.find(k=>k.name.toLowerCase().includes(n)||n.includes(k.name.toLowerCase())||(k.keys||[]).some(kw=>kw&&kw.toLowerCase()===n));}
  function getOrCreateCardForMemory(name){let k=findCardByName(name);if(!k){const nm=String(name||'').trim();if(!nm)return null;k={id:'cd_'+Date.now()+'_'+Math.floor(Math.random()*9999),name:nm,avImg:'',triggerMode:'keyword',keys:autoKeys(nm),description:'',personality:'',scenario:'',system_prompt:'',mes_example:'',first_mes:'',memories:[],boundId:null};S.cards.unshift(k);}if(!Array.isArray(k.memories))k.memories=[];return k;}
  function getCtAv(ct){if(!ct)return{img:'',txt:'?'};const k=ct.cardId?S.cards.find(x=>x.id===ct.cardId):findCardByName(ct.name);return{img:(k&&k.avImg)||ct.avImg||'',txt:ct.av||(ct.name||'?').slice(0,1)};}
  function getNameAv(name,fb){const k=findCardByName(name);if(k&&k.avImg)return{img:k.avImg,txt:fb||k.name.slice(0,1)};const ct=S.contacts.find(x=>x.name===name||x.name.includes(name)||name.includes(x.name.split(' ')[0]));if(ct){const a=getCtAv(ct);if(a.img)return a;}return{img:'',txt:fb||String(name||'?').slice(0,1)};}
  const avStyle=img=>img?`background-image:url(${img});`:'';

  function impCard(o,fb){
    const d=(o&&o.data&&typeof o.data==='object')?o.data:o;if(!d||(!d.name&&!d.description&&!d.personality&&!d.system_prompt))return null;
    const nm=String(d.name||fb||'角色').trim();
    const k={id:'cd_'+Date.now()+'_'+Math.floor(Math.random()*9999),name:nm,avImg:d.avImg||'',triggerMode:d.triggerMode||'keyword',keys:Array.isArray(d.keys)&&d.keys.length?d.keys:autoKeys(nm),description:String(d.description||'').trim(),personality:String(d.personality||'').trim(),scenario:String(d.scenario||'').trim(),system_prompt:String(d.system_prompt||'').trim(),mes_example:String(d.mes_example||'').trim(),first_mes:String(d.first_mes||'').trim(),memories:Array.isArray(d.memories)?d.memories:[],boundId:null};
    S.cards.unshift(k);const ss=getCurSess();if(!ss.boundCardIds.includes(k.id))ss.boundCardIds.push(k.id);
    const eb=d.character_book||o.character_book;if(eb){const es=window.StoryEngine?window.StoryEngine.parseEntries(eb):[];if(es.length){const nb={id:'bk_'+Date.now()+'_'+Math.floor(Math.random()*999),name:k.name+'·内置世界书',entries:es};S.worldBooks.unshift(nb);ss.boundWbIds.push(nb.id);}}
    saveState(true);return k;
  }
  function bindCard(k,cid){S.contacts.forEach(ct=>{if(ct.cardId===k.id)ct.cardId=null;});k.boundId=cid||null;if(cid){const ct=S.contacts.find(x=>x.id===cid);if(ct){ct.cardId=k.id;ct.prompt=window.StoryEngine?window.StoryEngine.getContactCardPrompt(ct):(ct.prompt||'');}}saveState(true);}
  function addFrCard(k,v){const id='c_'+Date.now()+'_'+Math.floor(Math.random()*999),ct={id,name:k.name,av:k.name.slice(0,1)||'角',voice:(v||'').trim()||S.mm.voice,cardId:k.id,prompt:'',last:'已加好友',proactive:false,voiceReply:false,voiceLang:'zh'};S.contacts.unshift(ct);S.chats[id]=[];bindCard(k,id);return ct;}

  async function copyText(str){
    const text=String(str||'');
    if(!text){toast('内容为空');return;}
    try{
      if(navigator.clipboard&&window.isSecureContext){
        await navigator.clipboard.writeText(text);
        toast('已复制');
        return;
      }
    }catch(_){}
    const ta=document.createElement('textarea');
    ta.value=text;
    ta.setAttribute('readonly','');
    ta.style.cssText='position:fixed;left:0;top:0;width:2em;height:2em;padding:0;border:none;outline:none;box-shadow:none;background:transparent;opacity:0.01;font-size:16px;';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try{ta.setSelectionRange(0,text.length);}catch(_){}
    let ok=false;
    try{ok=document.execCommand('copy');}catch(_){}
    document.body.removeChild(ta);
    toast(ok?'已复制':'复制失败，请长按手动复制');
  }

  function applyUiTheme(){
    const u=S.uiTheme||DEFAULT_UI,r=document.documentElement.style,appBg=u.appBgColor||'#0b0c10',light=isLightHex(appBg);
    document.body.classList.toggle('light-ui',light);r.setProperty('--app-bg',appBg);r.setProperty('--bg-dark',appBg);
    const pBg=u.phoneBgImg?`url(${u.phoneBgImg})`:'';
    $('bg').style.backgroundImage=pBg||'var(--device-gradient)';$('lockCover').style.backgroundImage=pBg||'var(--device-gradient)';$('lockSec').style.backgroundImage=pBg||'var(--device-gradient)';
    const pTxt=(light&&!u.phoneBgImg&&(u.phoneTextColor||'#ffffff').toLowerCase()==='#ffffff')?'#3b2f2f':(u.phoneTextColor||'#ffffff');
    r.setProperty('--phone-txt',pTxt);r.setProperty('--phone-shadow',(u.phoneTextShadow===false||(light&&!u.phoneBgImg))?'none':'0 1px 5px rgba(0,0,0,.45)');
    const stBaseBg=u.stBgColor||appBg;r.setProperty('--st-bg',u.stBgImg?`url(${u.stBgImg}) center/cover no-repeat ${stBaseBg}`:stBaseBg);
    const fadePx=Math.max(0,Number(u.stTopFade??36));r.setProperty('--st-top-fade',fadePx+'px');$('storyFeed').classList.toggle('has-fade',fadePx>0);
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

  function showIncomingCall(ct,openingText){if(!ct)return;incomingCallData={ct,text:openingText};const av=getCtAv(ct),avEl=$('incallAv');avEl.style.backgroundImage=av.img?`url(${av.img})`:'';avEl.textContent=av.img?'':av.txt;$('incallName').textContent=ct.name;$('incallHint').textContent='邀请你进行微信语音通话...';$('incallMask').classList.add('show');}
  $('incallDecline').onclick=()=>{$('incallMask').classList.remove('show');if(!incomingCallData)return;const {ct}=incomingCallData;incomingCallData=null;S.chats[ct.id]=S.chats[ct.id]||[];S.chats[ct.id].push({from:'me',text:'（已拒绝语音通话）',isCall:true,ts:Date.now()});S.chats[ct.id].push({isCallEnd:true,text:'语音通话已结束（未接听）',ts:Date.now()+1});ct.last='[已拒绝语音通话]';saveState(true);toast(`已挂断 ${ct.name.split(' ')[0]} 的来电`);};
  $('incallAccept').onclick=()=>{window.StoryWechat?.unlockAudio();$('incallMask').classList.remove('show');if(!incomingCallData)return;const {ct,text}=incomingCallData;incomingCallData=null;pendingIncomingCall={cid:ct.id,text};openPhoneOverlay();$('lockCover').classList.add('swiped');$('lockSec').classList.add('unlocked');openApp('wechat');};

  function showWxBanner(ct,text,isCall){if(!ct)return;bannerTarget={cid:ct.id,isCall:!!isCall};$('wxBannerIc').innerHTML=ic(isCall?'call':'chat',19);$('wxBannerTitle').textContent=isCall?`${ct.name.split(' ')[0]} 发来语音通话`:`${ct.name.split(' ')[0]} 发来微信`;$('wxBannerText').textContent=text;$('wxBanner').classList.add('show');clearTimeout(showWxBanner._t);showWxBanner._t=setTimeout(()=>$('wxBanner').classList.remove('show'),7000);}
  $('wxBanner').onclick=()=>{$('wxBanner').classList.remove('show');if(!bannerTarget)return;openPhoneOverlay();$('lockCover').classList.add('swiped');$('lockSec').classList.add('unlocked');openApp('wechat');setTimeout(()=>{const r=document.querySelector(`[data-cid="${bannerTarget.cid}"]`);if(r)r.click();},120);};

  function openPhoneOverlay(){S.story.unreadPhone=0;updatePhoneUnread();saveState();renderPhoneHome();$('phoneOverlay').classList.add('open');}
  function closePhoneOverlay(){window.StoryWechat?.cleanup();$('phoneOverlay').classList.remove('open');window.StoryFeed?.renderStory(true);}
  $('btnOpenPhone').onclick=openPhoneOverlay;$('btnBackStory').onclick=closePhoneOverlay;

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
    const inject=window.StoryExtra?.injectBridgeHtml||(h=>h);
    $('device').classList.add('app-open');$('device').classList.remove('glass-full');
    $('win').classList.remove('hide-outer-head','is-glass');
    $('wTitle').textContent=appObj.name;
    $('wBody').classList.add('noscroll');
    $('wBody').innerHTML=`<iframe id="customAppFrame" style="width:100%;height:100%;border:none;background:#fff;" sandbox="allow-scripts allow-forms allow-modals allow-popups allow-downloads allow-same-origin"></iframe>`;
    $('wBody').querySelector('#customAppFrame').srcdoc=inject(appObj.html||'');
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
    }else if(window.StoryPhoneApps&&typeof window.StoryPhoneApps.render==='function'){
      window.StoryPhoneApps.render(id,$('wBody'));
    }else{
      $('wBody').innerHTML='<div class="f-empty">手机软件插件 phone-apps-plugin.js 尚未加载</div>';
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

  $('imgIn').onchange=e=>{const f=e.target.files[0];if(!f||!imgCb)return;const cb=imgCb,mx=imgResize;imgCb=null;imgResize=0;const r=new FileReader();r.onload=ev=>resizeDataUrl(ev.target.result,mx,cb);r.readAsDataURL(f);};
  $('jsonIn').onchange=e=>{const fs=Array.from(e.target.files||[]);if(!fs.length||!jsonCb)return;const cb=jsonCb;jsonCb=null;fs.forEach(f=>{const r=new FileReader();r.onload=ev=>{try{cb(JSON.parse(String(ev.target.result||'').replace(/^\uFEFF/,'').trim()),f.name.replace(/\.json$/i,''));}catch(er){alertBox(`解析失败:${f.name}`,er.message);}};r.readAsText(f,'utf-8');});};

  function refreshAllUI(){
    applyUiTheme();syncQuickModelBar();syncSendBtn();renderTopLoc();renderPhoneHome();window.StoryFeed?.renderStory(false);updatePhoneUnread();
    if($('win').classList.contains('open'))closeApp();
  }

  function registerPluginBackup(key,exportFn,importFn){
    if(!key)return;
    pluginHooks.backups[key]={exportFn,importFn};
  }
  async function exportAllPluginBackups(){
    const out={};
    for(const [k,h] of Object.entries(pluginHooks.backups)){
      if(typeof h.exportFn==='function'){
        try{out[k]=await h.exportFn();}catch(_){}
      }
    }
    return out;
  }
  async function importAllPluginBackups(map){
    if(!map||typeof map!=='object')return;
    for(const [k,h] of Object.entries(pluginHooks.backups)){
      if(k in map&&typeof h.importFn==='function'){
        try{await h.importFn(map[k]);}catch(_){}
      }
    }
  }

  /* === 可扩展 CSS 美化目标注册表（供美化 MCP 读取准确类名并自动写入） === */
  const cssTargets={};
  function registerCssTarget(cfg){
    if(!cfg||!cfg.id)return;
    cssTargets[String(cfg.id).trim().toLowerCase()]={
      id:String(cfg.id).trim().toLowerCase(),
      name:String(cfg.name||cfg.id),
      selectors:String(cfg.selectors||''),
      getCss:typeof cfg.getCss==='function'?cfg.getCss:()=>'',
      setCss:typeof cfg.setCss==='function'?cfg.setCss:()=>{}
    };
  }
  function getCssTargets(){return Object.values(cssTargets);}
  function getCssTarget(id){
    const k=String(id||'').trim().toLowerCase();
    if(cssTargets[k])return cssTargets[k];
    return Object.values(cssTargets).find(t=>t.name.toLowerCase()===k||t.name.toLowerCase().includes(k))||null;
  }

  registerCssTarget({
    id:'story',
    name:'主剧情界面',
    selectors:'.story-shell(主容器) .story-head(顶栏) .story-feed(消息流) .s-msg.user .s-bubble(用户气泡) .s-msg.assistant .s-bubble(AI剧情气泡) .story-bar-card(底部输入卡片) .story-ta(输入框) .story-send-circle(发送钮) .status-pill-card(状态卡) .story-opt-btn(行动选项) .char-av-chip(角色头像条) .s-act(楼层操作钮)',
    getCss:()=>S.uiTheme?.stCustomCss||'',
    setCss:css=>{S.uiTheme.stCustomCss=css;applyUiTheme();saveState(true);}
  });
  registerCssTarget({
    id:'wechat',
    name:'微信界面',
    selectors:'#wcRoot(微信容器) .wc-body(列表区) .wc-row(好友列表行) .wc-moment-card(朋友圈卡片) .wc-tabs(底部标签栏) #wRoom .whead(聊天顶栏) .msgs(聊天消息区) .bw.me .bb(我方气泡) .bw.them .bb(对方气泡) .cbar(底部输入栏) .cbar .inp(输入框) .mom-compose-bar(朋友圈发布栏)',
    getCss:()=>S.uiTheme?.wcCustomCss||'',
    setCss:css=>{S.uiTheme.wcCustomCss=css;applyUiTheme();saveState(true);}
  });

  window.StoryApp={
    getState:()=>S,
    setState:nextS=>{S=nextS;},
    normalizeData,
    saveState,
    refreshAllUI,
    applyRecoveredStory:(...a)=>window.StoryEngine?.applyRecoveredStory(...a),
    openSessSidebar:(...a)=>window.StoryBackend?.openSessSidebar(...a),
    openBackendHub:(...a)=>window.StoryBackend?.openBackendHub(...a),
    setDrawerHead,
    stopAllGens:()=>window.StoryEngine?.stopAllGens(),
    makeSess,
    registerPluginBackup,
    exportAllPluginBackups,
    importAllPluginBackups,
    registerCssTarget,
    getCssTargets,
    getCssTarget,
    defaults:{UI:DEFAULT_UI,FORUM:DEFAULT_FORUM,BROWSER:DEFAULT_BROWSER,MCP:DEFAULT_MCP,CG_API:DEFAULT_CG_API,S:DEFAULT_S},
    ui:{ic,escHtml,toast,alertBox,confirmBox,openFormModal},
    onSave:fn=>pluginHooks.onSave.push(fn),
    onSidebarTop:fn=>pluginHooks.onSidebarTop.push(fn),
    onBackendHub:fn=>pluginHooks.onBackendHub.push(fn),
    core:{
      $,getPR,MAX_CTX,BUILTIN_MCP_DEFS,mediaDB,hydrateCachedVideos,pluginHooks,
      getCurSess,getPhoneSess,getSessStoryProv,getSessImgProv,getProvActiveModels,
      getActiveRegionsForSess,getActiveStatsForSess,getActiveBooksForSess,getBoundCardsForSess,
      autoKeys,findCardByName,getOrCreateCardForMemory,
      getCtAv,getNameAv,avStyle,impCard,bindCard,addFrCard,
      smartFetch,extractJson,cleanOptTxt,cleanWxText,
      estTokens,fmtNum,fmtSize,fmtMsgTime,isLightHex,hexRgba,
      applyUiTheme,syncQuickModelBar,syncSendBtn,renderTopLoc,renderPhoneHome,updatePhoneUnread,
      openApp,closeApp,openPhoneOverlay,closePhoneOverlay,
      showIncomingCall,showWxBanner,
      openEditModal,bindBigEdit,openPaste,openImgView,pickImage,resizeDataUrl,pickJson,copyText,
      isSessBusy:sid=>window.StoryEngine?window.StoryEngine.isSessBusy(sid):false,
      stopStoryGen:sid=>window.StoryEngine?.stopStoryGen(sid),
      renderStory:keep=>window.StoryFeed?.renderStory(keep),
      runSearch:()=>window.StoryFeed?.runSearch(),
      sendChoiceDirect:t=>window.StoryFeed?.sendChoiceDirect(t),
      openHtmlPreview:c=>window.StoryFeed?.openHtmlPreview(c),
      openCreamCardByName:(...a)=>window.StoryFeed?.openCreamCardByName(...a)
    },
    wxBridge:{
      smartFetch,getPhoneSess,cleanWxText,showWxBanner,
      getWin:()=>$('win'),getWRight:()=>$('wRight'),
      pickImage,openEditModal,getOrCreateCardForMemory,getCtAv,avStyle,addFrCard,getNameAv,
      openImgView,extractJson,applyUiTheme,
      callPhoneLLM:(...a)=>window.StoryEngine?.callPhoneLLM(...a),
      getContactCardPrompt:(...a)=>window.StoryEngine?.getContactCardPrompt(...a),
      buildMessages:(...a)=>window.StoryEngine?.buildMessages(...a),
      openCreamCardByName:(...a)=>window.StoryFeed?.openCreamCardByName(...a),
      consumePendingCall:()=>{const x=pendingIncomingCall;pendingIncomingCall=null;return x;}
    }
  };
  window.dispatchEvent(new Event('StoryAppReady'));
});
