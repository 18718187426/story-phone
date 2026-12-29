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

  const storyInpEl=$('storyInput');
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
      openEditModal('编辑剧情输入内容',storyInpEl.value,nv=>{
        storyInpEl.value=nv;
        autoGrowStoryInput();
        storyInpEl.focus();
      },true);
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
    {id:'add_todo',scope:'phone',name:'写入备忘录',desc:'往手机备忘录添加一条待办/约定提醒',schema:'{"text":"待办内容"}'},
    {id:'wallet_transfer',scope:'phone',name:'财富支付转账',desc:'给用户转账/发红包（正数收款，负数消费）',schema:'{"title":"转账说明","amount":520}'},
    {id:'write_diary',scope:'phone',name:'写入角色日记',desc:'角色在手机日记本里写下一篇私密日记',schema:'{"author":"角色名","title":"日记标题","text":"日记正文"}'},
    {id:'save_worldbook',scope:'global',name:'编写/保存后台世界书',desc:'新建或向指定后台世界书追加/替换条目（需用户弹窗确认）',schema:'{"book_name":"世界书名称","mode":"append","entries":[{"comment":"条目标题","constant":false,"key":["关键词1"],"content":"正文内容","order":100}]}'},
    {id:'save_character_card',scope:'global',name:'编写/保存后台角色卡',desc:'新建或更新后台角色卡（需用户弹窗确认）',schema:'{"name":"角色全名","triggerMode":"keyword","keys":["关键词"],"description":"外貌与基础设定","personality":"性格与口癖","scenario":"背景","system_prompt":"专属指令","first_mes":"开场白"}'},
    {id:'save_map_region',scope:'global',name:'编写/保存后台地图地区库',desc:'新建或向指定地图地区追加/替换小地点（需用户弹窗确认）',schema:'{"region_name":"地区名称","mode":"append","places":[{"name":"小地点名","desc":"地点简介"}]}'},
    {id:'save_stat_def',scope:'global',name:'编写/保存后台角色数值维度',desc:'新建或更新后台角色数值维度库（需用户弹窗确认）',schema:'{"mode":"append","stats":[{"name":"数值名称如黑化值","max":100,"desc":"计算与变化规则说明"}]}'},
    {id:'save_phone_app',scope:'global',name:'创建/编辑小手机新软件',desc:'用单文件HTML在小手机桌面创建或更新软件（内置window.StoryBridge数据桥梁）',schema:'{"id":"英文标识","name":"软件名","icon":"单字","html":"完整单文件网页代码"}'}
  ];
  const DEFAULT_MCP=()=>({enabled:true,builtin:{send_wechat_msg:true,make_voice_call:true,post_moment:true,add_todo:true,wallet_transfer:true,write_diary:true,save_worldbook:true,save_character_card:true,save_map_region:true,save_stat_def:true,save_phone_app:true},servers:[]});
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

  let imgCb=null,imgResize=0,jsonCb=null,pasteCb=null,editCb=null,formCb=null,bannerTarget=null,incomingCallData=null,pendingIncomingCall=null,drawerBackFn=null,previewHtmlList=[],curPreviewCode='',storyDraftAtts=[];
  storyInpEl.value='';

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

  function formatCardBase(card){
    if(!card)return '';const p=[`【角色卡 · ${card.name}】`];
    if(card.description)p.push(`【设定】：\n${card.description}`);
    if(card.personality)p.push(`【性格】：\n${card.personality}`);
    if(card.scenario)p.push(`【背景】：\n${card.scenario}`);
    if(card.system_prompt)p.push(`【指令】：\n${card.system_prompt}`);
    if(card.mes_example)p.push(`【示例】：\n${card.mes_example}`);
    return p.join('\n\n');
  }
  function formatCardMemories(card){
    if(!card)return '';
    const ms=(card.memories||[]).filter(m=>m.enabled!==false&&m.text&&m.text.trim());
    return ms.length?(`【${card.name} 与用户的长期记忆】：\n`+ms.map((m,i)=>`${i+1}. ${m.text.trim()}`).join('\n')):'';
  }
  function formatCardWithMemories(card){
    if(!card)return '';
    return [formatCardBase(card),formatCardMemories(card)].filter(Boolean).join('\n\n');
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
    out.sort((a,b)=>(Number(b.order)||0)-(Number(a.order)||0)||String(a.id||'').localeCompare(String(b.id||'')));return out;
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
    const urls=base.endsWith('/v1')
      ?[base+'/models',base.replace(/\/v1$/,'')+'/v1/models',base.replace(/\/v1$/,'')+'/models']
      :[base+'/v1/models',base+'/models'];
    const uniqUrls=[...new Set(urls)];
    const hdrSets=vendor==='claude'
      ?[
        {'x-api-key':key,'anthropic-version':'2023-06-01'},
        {'Authorization':`Bearer ${key}`,'anthropic-version':'2023-06-01'},
        {'Authorization':`Bearer ${key}`}
      ]
      :[
        {'Authorization':`Bearer ${key}`},
        {'x-api-key':key,'anthropic-version':'2023-06-01'}
      ];
    let err='';
    for(const u of uniqUrls){
      for(const hdr of hdrSets){
        try{
          const r=await smartFetch(u,{method:'GET',headers:hdr},true);
          const raw=await r.text().catch(()=>'');
          if(r.ok){
            let d=null;
            try{d=JSON.parse(raw);}catch(_){err='返回非JSON: '+raw.slice(0,80);continue;}
            const arr=Array.isArray(d)?d:(Array.isArray(d?.data)?d.data:(Array.isArray(d?.models)?d.models:[]));
            const ls=arr.map(x=>typeof x==='string'?x:(x?.id||x?.name||'')).filter(Boolean);
            if(ls.length)return [...new Set(ls)];
          }else{
            err=`HTTP ${r.status}: ${raw.slice(0,120)}`;
          }
        }catch(e){err=e.message;}
      }
    }
    throw new Error(err||'未拉取到模型列表，请检查地址和 Key');
  }

  /* === 酒馆级多断点 Prompt Caching：同时支持 Claude 原生 & OpenAI 兼容跑 Claude === */
  function markCacheBp(msg){
    if(!msg)return;
    if(typeof msg.content==='string'){
      if(msg.content.trim())msg.content=[{type:'text',text:msg.content,cache_control:{type:'ephemeral'}}];
    }else if(Array.isArray(msg.content)&&msg.content.length){
      const cp=msg.content.slice();
      cp[cp.length-1]={...cp[cp.length-1],cache_control:{type:'ephemeral'}};
      msg.content=cp;
    }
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
    const out={model,max_tokens:8192,messages:msgs,temperature:safeTemp,stream:!!stream};
    if(sysStr){
      out.system=useCache?[{type:'text',text:sysStr,cache_control:{type:'ephemeral'}}]:sysStr;
    }
    if(useCache){
      if(msgs.length>=5)markCacheBp(msgs[msgs.length-4]);
      if(msgs.length>=3)markCacheBp(msgs[msgs.length-2]);
    }
    return out;
  }

  function applyOpenAiClaudeCache(msgs){
    const out=msgs.map(m=>({...m}));
    if(out.length&&out[0].role==='system')markCacheBp(out[0]);
    const chatIdxs=[];
    out.forEach((m,i)=>{if(m.role!=='system')chatIdxs.push(i);});
    if(chatIdxs.length>=5)markCacheBp(out[chatIdxs[chatIdxs.length-4]]);
    if(chatIdxs.length>=3)markCacheBp(out[chatIdxs[chatIdxs.length-2]]);
    return out;
  }

  async function callPhoneLLM(sysPrompt,msgs,extra){
    if(!S.api.enabled)throw new Error('手机 API 未启用');
    if(!S.api.key.trim())throw new Error('请先在手机【设置 -> 手机 API】填写 Key');
    const isClaude=S.api.vendor==='claude'||/\/messages\/?$/i.test(S.api.path||'');
    const url=apiUrl(S.api.base,S.api.path||(isClaude?'/v1/messages':'/v1/chat/completions'));
    const headers=isClaude
      ?{'Content-Type':'application/json','x-api-key':S.api.key.trim(),'anthropic-version':'2023-06-01'}
      :{'Content-Type':'application/json','Authorization':`Bearer ${S.api.key.trim()}`};
    const built=buildMessages(sysPrompt,msgs,extra,getPhoneSess());
    let bodyObj=isClaude
      ?convertToClaudePayload(built,S.api.model,0.9,0.95,false,true)
      :{model:S.api.model,messages:built};
    let r=await smartFetch(url,{method:'POST',headers,body:JSON.stringify(bodyObj)},isClaude);
    if(isClaude&&r.status===400){
      bodyObj=convertToClaudePayload(built,S.api.model,0.9,0.95,false,false);
      r=await smartFetch(url,{method:'POST',headers,body:JSON.stringify(bodyObj)},true);
    }
    if(isClaude&&(r.status===401||r.status===403||r.status===502)){
      r=await smartFetch(url,{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${S.api.key.trim()}`,'anthropic-version':'2023-06-01'},body:JSON.stringify(bodyObj)},true);
    }
    const tx=await r.text().catch(()=>'');
    if(!r.ok)throw new Error(`HTTP ${r.status}: ${tx.slice(0,180)}`);
    let d=null;try{d=JSON.parse(tx);}catch(_){throw new Error('返回非JSON: '+tx.slice(0,120));}
    if(d?.error)throw new Error(d.error.message||JSON.stringify(d.error).slice(0,160));
    const out=isClaude?(d?.content?.map(x=>x.text||'').join('')||''):(d?.choices?.[0]?.message?.content||'');
    if(!out)throw new Error('返回为空');
    return out;
  }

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
          if(Array.isArray(obj.choices))obj.choices.forEach(c=>{const t=cleanOptTxt(c);if(t&&!/^用户自定义$|^自定义$/i.test(t))choices.push(t);});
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
        while((m=re.exec(inner))!==null){const t=cleanOptTxt(m[2]);if(t&&!/^用户自定义$|^自定义$/i.test(t))choices.push(t);}
      }
      return '';
    });
    const tailRe=/(?:\n\s*(?:\*{3,}|-{3,}|={4,})\s*)*(?:\n\s*(?:\*{0,2}(?:请选择(?:接下来的)?行动|当前行动选项|接下来(?:你打算|你的行动)|行动选项|可选行动)[^\n]*\*{0,2}|【当前行动选项】[^\n]*))?\s*\n\s*1[.、．]\s+([^\n]+)(?:\s*\n\s*2[.、．]\s+([^\n]+))?(?:\s*\n\s*3[.、．]\s+([^\n]+))?(?:\s*\n\s*4[.、．]\s+[^\n]+)?\s*$/;
    const tm=s.match(tailRe);
    if(tm){
      if(!choices.length)[tm[1],tm[2],tm[3]].forEach(x=>{const t=cleanOptTxt(x);if(t&&!/^用户自定义$|^自定义$/i.test(t))choices.push(t);});
      s=s.slice(0,tm.index);
    }
    s=s.replace(/(?:\n\s*(?:\*{3,}|-{3,}|={4,})\s*)+$/g,'').replace(/\n\s*\*{0,2}请选择(?:接下来的)?行动[：:]*\*{0,2}\s*$/,'').trim();
    return{text:s,statusCard,choices:choices.slice(0,3)};
  }

  function sendChoiceDirect(actText){
    const tx=cleanOptTxt(actText);if(!tx)return;
    if(isSessBusy(getCurSess().id)){toast('当前窗口正在生成中，请先暂停');return;}
    if($('phoneOverlay').classList.contains('open'))closePhoneOverlay();
    storyInpEl.value=tx;$('btnStorySend').click();
  }

  function collectPhoneMem(sess){
    if(!sess||sess.id!==S.phoneLinkedSessionId)return '';
    const since=sess.lastSyncTs||0,b=[];
    S.contacts.forEach(ct=>{const ns=(S.chats[ct.id]||[]).filter(m=>m.ts&&m.ts>since&&!m.isCallEnd);if(ns.length)b.push(`与【${ct.name}】的最新微信/通话：\n`+ns.map(m=>`- ${m.from==='me'?S.owner.name:ct.name.split(' ')[0]}${m.isCall?'(通话)':(m.isVoiceReply?'(语音)':'')}: ${m.isSticker?'[表情包] ':(m.img?'[图片] ':'')}${m.text}`).join('\n'));});
    (S.groups||[]).forEach(g=>{const ns=(S.chats[g.id]||[]).filter(m=>m.ts&&m.ts>since&&!m.isCallEnd);if(ns.length)b.push(`群聊【${g.name}】最新记录：\n`+ns.map(m=>`- ${m.from==='me'?S.owner.name:(m.senderName||'群友')}: ${m.isSticker?'[表情包] ':(m.img?'[图片] ':'')}${m.text}`).join('\n'));});
    return b.length?`\n\n【手机端最新微信、群聊与通话同步记忆】：\n${b.join('\n')}`:'';
  }
  function findOrCreateCt(name){const cl=String(name||'').trim();if(!cl)return null;let ct=S.contacts.find(x=>x.name.includes(cl)||cl.includes(x.name.split(' ')[0]));if(!ct){const id='c_'+Date.now()+'_'+Math.floor(Math.random()*999),k=findCardByName(cl);ct={id,name:k?k.name:cl,av:cl.slice(0,1),voice:S.mm.voice,cardId:k?k.id:null,prompt:k?'':`你是${cl}。`,last:'',proactive:false,voiceReply:false,voiceLang:'zh'};S.contacts.unshift(ct);S.chats[id]=[];}return ct;}

  function showIncomingCall(ct,openingText){if(!ct)return;incomingCallData={ct,text:openingText};const av=getCtAv(ct),avEl=$('incallAv');avEl.style.backgroundImage=av.img?`url(${av.img})`:'';avEl.textContent=av.img?'':av.txt;$('incallName').textContent=ct.name;$('incallHint').textContent='邀请你进行微信语音通话...';$('incallMask').classList.add('show');}
  $('incallDecline').onclick=()=>{$('incallMask').classList.remove('show');if(!incomingCallData)return;const {ct}=incomingCallData;incomingCallData=null;S.chats[ct.id]=S.chats[ct.id]||[];S.chats[ct.id].push({from:'me',text:'（已拒绝语音通话）',isCall:true,ts:Date.now()});S.chats[ct.id].push({isCallEnd:true,text:'语音通话已结束（未接听）',ts:Date.now()+1});ct.last='[已拒绝语音通话]';saveState(true);toast(`已挂断 ${ct.name.split(' ')[0]} 的来电`);};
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
    if(mcpCalls.length)window.StoryExtra?.executeMcpCalls(mcpCalls,sess);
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
      const isHidden=!!m.hiddenFromAi;
      const hideTag=isHidden?` <button class="bmini s-unhide" data-idx="${i}" style="padding:1px 6px;font-size:10px;border-color:var(--gold);color:var(--gold);margin-left:4px;" title="点击恢复发送给模型">已隐藏·不发送</button>`:'';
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
      const errMsg=ai&&!isGenHere&&curSw?.error?String(curSw.error):'';
      const interruptHtml=isInterrupted
        ?`<div class="interrupt-banner"><span>${errMsg?`请求中断：${escHtml(errMsg.slice(0,120))}`:'输出曾中断，已保留当前正文'}</span><button class="btn s-cont" data-idx="${i}" style="width:auto;padding:5px 12px;font-size:11.5px;flex-shrink:0;">一键续写</button></div>`
        :(errMsg?`<div class="interrupt-banner"><span>模型报错：${escHtml(errMsg)}</span><button class="btn s-roll" data-idx="${i}" style="width:auto;padding:5px 12px;font-size:11.5px;flex-shrink:0;">重试</button></div>`:'');
      const choicesHtml=(ai&&showChoices&&i===lastIdx&&!curBusy&&!isInterrupted&&!errMsg&&choices.length)?`<div class="story-choices-wrap">${choices.slice(0,3).map((ch,ci)=>`<div class="story-opt-row"><button class="story-opt-btn s-opt-go" data-mi="${i}" data-ci="${ci}"><span class="story-opt-num">${ci+1}</span><span style="flex:1;">${escHtml(cleanOptTxt(ch))}</span></button><button class="story-opt-cp s-opt-cp" data-mi="${i}" data-ci="${ci}" title="复制此选项">${ic('copy',14)}</button></div>`).join('')}</div>`:'';

      let bubBody='';
      if(isGenHere&&!dispText)bubBody=`[${escHtml(cm||'模型')}] 生成中...`;
      else if(errMsg&&!dispText)bubBody=`<div style="color:#ff4d4f;font-weight:600;line-height:1.6;">请求失败：${escHtml(errMsg)}</div>`;
      else bubBody=rich?renderRichContent(dispText):escHtml(dispText);

      return `<div class="s-msg ${m.role}" data-idx="${i}"><div class="s-meta"><span>${ai?'剧情':'我'} · #${i+1}${tsStr?` · ${tsStr}`:''}${hideTag}</span>${swH}</div><div class="s-bubble ${rich?'rendered':'plain'}" id="sb_${i}" style="${isHidden?'opacity:.72;':''}">${bubBody}${attHtml}</div>${interruptHtml}${genImgHtml}${statusCardHtml}${avStripHtml}${choicesHtml}<div class="s-actions"><button class="s-act s-copy" data-idx="${i}" title="复制">${ic('copy',13)}</button><button class="s-act s-edit" data-idx="${i}" title="编辑">${ic('edit',13)}</button><button class="s-act s-fork" data-idx="${i}" title="从此条创建分支窗口">${ic('fork',13)}</button>${hasHtml?`<button class="s-act eye s-eye" data-idx="${i}" title="预览HTML">${ic('eye',13)}</button>`:''}${ai?`<button class="s-act imgb s-genimg" data-idx="${i}" title="生成竖屏画面">${ic('image',13)}</button>`:''}${ai?`<button class="s-act gold s-roll" data-idx="${i}" title="原地重Roll此楼">${ic('refresh',13)}</button>`:''}${ai&&!isGenHere?`<button class="s-act s-cont" data-idx="${i}" title="从此处无缝续写">${ic('play',13)}</button>`:''}${isGenHere?`<button class="s-act stop-on s-stop" title="暂停输出">${ic('pause',13)}</button>`:''}${!ai?`<button class="s-act gold s-uroll" data-idx="${i}" title="修改并重Roll下方回复">${ic('refresh',13)}</button>`:''}${st>1?`<button class="s-act s-ds" data-idx="${i}" title="删此页">${ic('x',13)}</button>`:''}<button class="s-act s-del" data-idx="${i}" title="删整楼">${ic('trash',13)}</button></div></div>`;
    }).join('');
    hydrateCachedVideos(feedEl);
    feedEl.querySelectorAll('.s-unhide').forEach(b=>b.onclick=()=>{const idx=Number(b.dataset.idx),m=getCurSess().messages[idx];if(!m)return;delete m.hiddenFromAi;saveState(true);renderStory(true);toast(`#${idx+1} 已恢复发送给模型`);});
    feedEl.querySelectorAll('.zoom-img').forEach(img=>img.onclick=()=>openImgView(img.src));
    feedEl.querySelectorAll('.s-st-card').forEach(el=>el.onclick=()=>{const m=getCurSess().messages[Number(el.dataset.mi)],sw=m?.swipes?.[m.swipeIdx||0],sc=sw?.statusCard||stripMetaAndChoices(m?.content||'').statusCard;if(sc)openStatusCreamCard(sc);});
    feedEl.querySelectorAll('.s-opt-go').forEach(b=>b.onclick=()=>{const m=getCurSess().messages[Number(b.dataset.mi)],sw=m?.swipes?.[m.swipeIdx||0],chs=(Array.isArray(sw?.choices)&&sw.choices.length)?sw.choices:stripMetaAndChoices(m?.content||'').choices,txt=chs[Number(b.dataset.ci)];if(txt)sendChoiceDirect(txt);});
    feedEl.querySelectorAll('.s-opt-cp').forEach(b=>b.onclick=e=>{e.stopPropagation();const m=getCurSess().messages[Number(b.dataset.mi)],sw=m?.swipes?.[m.swipeIdx||0],chs=(Array.isArray(sw?.choices)&&sw.choices.length)?sw.choices:stripMetaAndChoices(m?.content||'').choices,txt=cleanOptTxt(chs[Number(b.dataset.ci)]||'');if(txt)copyText(txt);});
    feedEl.querySelectorAll('.g-gal').forEach(el=>el.onclick=()=>{const ss=getCurSess(),m=ss.messages[Number(el.dataset.mi)],sw=m?.swipes?.[m.swipeIdx||0],gi=sw?.genImgs?.[Number(el.dataset.gi)];if(gi)window.StoryExtra?.openGalTheater({src:gi.src,videoUrl:gi.videoUrl||'',videoId:gi.videoId||'',storyText:sw.text||m.content||'',choices:sw.choices||[],readOnly:false,hideChoices:ss.choicesEnabled===false});});
    feedEl.querySelectorAll('.g-anim').forEach(b=>b.onclick=()=>window.StoryExtra?.animateCgImage(Number(b.dataset.mi),Number(b.dataset.gi)));
    feedEl.querySelectorAll('.g-col').forEach(b=>b.onclick=()=>{const m=getCurSess().messages[Number(b.dataset.mi)],sw=m?.swipes?.[m.swipeIdx||0],gi=sw?.genImgs?.[Number(b.dataset.gi)];if(gi)window.StoryExtra?.saveToCollections(gi.src,gi.videoUrl||'',gi.videoId||'',sw.text||m.content||'');});
    feedEl.querySelectorAll('.g-del').forEach(b=>b.onclick=()=>{const m=getCurSess().messages[Number(b.dataset.mi)],sw=m?.swipes?.[m.swipeIdx||0];if(sw&&Array.isArray(sw.genImgs)){sw.genImgs.splice(Number(b.dataset.gi),1);saveState(true);renderStory(true);}});
    feedEl.querySelectorAll('.s-genimg').forEach(b=>b.onclick=()=>window.StoryExtra?.generateTurnImage(Number(b.dataset.idx)));
    feedEl.querySelectorAll('.s-fork').forEach(b=>b.onclick=()=>forkSessionAt(Number(b.dataset.idx)));
    feedEl.querySelectorAll('.char-av-chip').forEach(el=>el.onclick=()=>{const m=getCurSess().messages[Number(el.dataset.mi)],sw=m?.swipes?.[m.swipeIdx||0],cc=sw?.charCards?.[Number(el.dataset.ci)];if(cc)openCreamCard(cc,getCurSess());});
    feedEl.querySelectorAll('.html-eye-btn').forEach(b=>b.onclick=()=>{const c=previewHtmlList[Number(b.dataset.pid)];if(c!==undefined)openHtmlPreview(c);});
    feedEl.querySelectorAll('.html-cp-btn').forEach(b=>b.onclick=()=>{const c=previewHtmlList[Number(b.dataset.pid)];if(c!==undefined)copyText(c);});
    feedEl.querySelectorAll('.s-eye').forEach(b=>b.onclick=()=>{const m=getCurSess().messages[Number(b.dataset.idx)],c=extractFirstHtmlCode(m?.content);if(c)openHtmlPreview(c);});
    feedEl.querySelectorAll('.s-copy').forEach(b=>b.onclick=()=>{
      const m=getCurSess().messages[Number(b.dataset.idx)];
      if(!m)return;
      const curSw=m.swipes?.[m.swipeIdx||0];
      const txt=(m.content&&m.content.trim())?m.content:(curSw?.error?`请求失败：${curSw.error}`:'');
      copyText(txt);
    });
    feedEl.querySelectorAll('.s-prev').forEach(b=>b.onclick=()=>{const m=getCurSess().messages[Number(b.dataset.idx)];if(m&&m.swipes&&m.swipeIdx>0){m.swipeIdx--;m.content=m.swipes[m.swipeIdx].text;saveState(true);renderStory(true);}});
    feedEl.querySelectorAll('.s-next').forEach(b=>b.onclick=()=>{const m=getCurSess().messages[Number(b.dataset.idx)];if(m&&m.swipes&&m.swipeIdx<m.swipes.length-1){m.swipeIdx++;m.content=m.swipes[m.swipeIdx].text;saveState(true);renderStory(true);}});
    feedEl.querySelectorAll('.s-edit').forEach(b=>b.onclick=()=>{const idx=Number(b.dataset.idx),m=getCurSess().messages[idx];if(!m)return;openEditModal(`编辑 #${idx+1}`,m.content,nv=>{m.content=nv;if(m.swipes&&m.swipes[m.swipeIdx]){m.swipes[m.swipeIdx].text=nv;m.swipes[m.swipeIdx].interrupted=false;m.swipes[m.swipeIdx].error='';}saveState(true);renderStory(true);toast('已保存修改');},true);});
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
    let msgs=sanitizeOpenAiPayload(payload,!!cleanMode);
    if(!cleanMode&&/claude|anthropic/i.test(model))msgs=applyOpenAiClaudeCache(msgs);
    const body={model,messages:msgs,stream:!!streamFlag};
    const isReasoning=/^(?:o[134]|gpt-5)/i.test(model)||/reasoner/i.test(model);
    const noTopP=/claude|anthropic|gemini/i.test(model)||isReasoning||cleanMode;
    if(!isReasoning&&Number.isFinite(Number(cfg.temp)))body.temperature=Math.min(2,Math.max(0,Number(cfg.temp)));
    if(!noTopP&&Number.isFinite(Number(cfg.topP)))body.top_p=Math.min(1,Math.max(0,Number(cfg.topP)));
    return body;
  }

  function applyRecoveredStory(job,text,errMsg){
    const sess=(S.sessions||[]).find(x=>x.id===job.sid)||getCurSess();
    if(!sess)return;
    let tm=sess.messages[job.aiIdx];
    if(!tm||tm.role!=='assistant'){
      const ns={text:'',model:sess.storyModel||'后台代跑',ts:Date.now(),charCards:[],genImgs:[],statusCard:null,choices:[],generating:false,interrupted:false,error:''};
      tm={id:'m_'+Date.now(),role:'assistant',content:'',swipes:[ns],swipeIdx:0,ts:Date.now()};
      sess.messages.push(tm);
    }
    const ns=tm.swipes[tm.swipeIdx||0];
    const fullRaw=(job.prefixText||'')+(text||'');
    if(errMsg){
      ns.error=errMsg;
      ns.generating=false;
      if(fullRaw.trim()){
        const out=procStoryOutput(fullRaw,sess,getBoundCardsForSess(sess));
        ns.text=out.text;ns.charCards=out.charCards;ns.statusCard=sess.statusCardEnabled!==false?out.statusCard:null;ns.choices=sess.choicesEnabled!==false?out.choices:[];ns.interrupted=true;
        tm.content=out.text;
      }else{
        ns.text='';tm.content='';
      }
      saveState(true);
      if(S.activeSessionId===sess.id)renderStory(false);
      toast(`后台生成报错：${errMsg.slice(0,40)}`);
      return;
    }
    if(!fullRaw.trim())return;
    const out=procStoryOutput(fullRaw,sess,getBoundCardsForSess(sess));
    ns.text=out.text;ns.charCards=out.charCards;ns.statusCard=sess.statusCardEnabled!==false?out.statusCard:null;ns.choices=sess.choicesEnabled!==false?out.choices:[];ns.generating=false;ns.interrupted=false;ns.error='';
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
      prefixText=String(ns.text||tm.content||'');ns.interrupted=false;ns.error='';ns.generating=true;ns.model=model;
    }else if(targetIdx>=0&&sess.messages[targetIdx]&&sess.messages[targetIdx].role==='assistant'){
      aiIdx=targetIdx;tm=sess.messages[aiIdx];
      ns={text:'',model,ts:Date.now(),charCards:[],genImgs:[],statusCard:null,choices:[],generating:true,interrupted:false,error:''};
      if(freshInserted){tm.swipes=[ns];tm.swipeIdx=0;tm.content='';isReroll=false;}
      else{isReroll=true;if(!Array.isArray(tm.swipes))tm.swipes=[{text:tm.content,model:'旧版',ts:tm.ts,charCards:[],genImgs:[],statusCard:null,choices:[]}];pi=tm.swipeIdx||0;tm.swipes.push(ns);tm.swipeIdx=tm.swipes.length-1;tm.content='';}
    }else{
      ns={text:'',model,ts:Date.now(),charCards:[],genImgs:[],statusCard:null,choices:[],generating:true,interrupted:false,error:''};
      tm={id:'m_'+Date.now(),role:'assistant',content:'',swipes:[ns],swipeIdx:0,ts:Date.now()};
      sess.messages.push(tm);aiIdx=sess.messages.length-1;isReroll=false;
    }

    const job={ctrl,aiIdx,tm,ns,userAborted:false};
    runningGens[sid]=job;
    updateWakeLock();syncSendBtn();

    const isMiddle=aiIdx<sess.messages.length-1;
    const hist=sess.messages.slice(0,aiIdx).filter(m=>!m.hiddenFromAi).slice(-Math.max(2,Number(cfg.maxTurns)||500)).map(m=>{const csw=m.swipes?.[m.swipeIdx||0];return{role:m.role,content:m.content,attachments:csw?.attachments||m.attachments||[]};});
    if(isContinue&&prefixText){
      hist.push({role:'assistant',content:prefixText});
      hist.push({role:'user',content:'（系统提示：上一段生成因网络中断停在了半截。请紧接着上面最后一句话自然无缝续写完剩下的剧情，不要重复前文已写内容，并在最末尾正常附带隐藏标签。）'});
    }

    const triggeredCards=getMatchedCards(sess,hist,'');
    const isPh=sess.id===S.phoneLinkedSessionId,pMem=isPh?collectPhoneMem(sess):'';
    const lmList=(sess.longMemories||[]).filter(m=>m.enabled!==false&&m.text&&m.text.trim());
    const lmBlock=lmList.length?`【当前窗口长期剧情记忆】：\n`+lmList.map((m,i)=>`${i+1}. ${m.range?`[${m.range}] `:''}${m.text.trim()}`).join('\n'):'';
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
    const mcpProto=window.StoryExtra?window.StoryExtra.buildMcpPrompt(sess):'';

    /* === 酒馆级冻结前缀缓存：静态常驻区 + 长期剧情记忆放 System；动态/关键词/数值放最后一轮输入 === */
    const constCards=triggeredCards.filter(k=>k.triggerMode==='constant');
    const dynCards=triggeredCards.filter(k=>k.triggerMode!=='constant');
    const constCardBaseBlk=constCards.map(formatCardBase).filter(Boolean).join('\n\n---\n\n');
    const dynCardBlk=[
      ...constCards.map(formatCardMemories),
      ...dynCards.map(formatCardWithMemories)
    ].filter(Boolean).join('\n\n---\n\n');

    const matchedWb=getMatchedWb(sess,[sess.sysPrompt,constCardBaseBlk].filter(Boolean).join('\n'),hist,'',false);
    const isDepthWb=e=>e.position===4||String(e.position).startsWith('at_depth');
    const constWbBef=matchedWb.filter(e=>e.constant&&!isDepthWb(e)&&(e.position===0||e.position===2||e.position==='before_char')).map(e=>`[${e.comment}]\n${e.content}`);
    const constWbAft=matchedWb.filter(e=>e.constant&&!isDepthWb(e)&&!(e.position===0||e.position===2||e.position==='before_char')).map(e=>`[${e.comment}]\n${e.content}`);
    const dynWbBlk=matchedWb.filter(e=>!e.constant||isDepthWb(e)).map(e=>`[${e.comment}]\n${e.content}`).join('\n\n');

    const frozenSys=[...constWbBef,sess.sysPrompt,metaProto,phoneProto,mcpProto,constCardBaseBlk,...constWbAft,lmBlock].filter(Boolean).join('\n\n').trim();
    const dynamicTail=[dynWbBlk,dynCardBlk,locBlock,savedMem,pMem].filter(Boolean).join('\n\n').trim();

    const apiHist=toApiMsgs(hist.filter(x=>x.role==='user'||x.role==='assistant'));
    if(!apiHist.length)apiHist.push({role:'user',content:'继续'});
    const payload=frozenSys?[{role:'system',content:frozenSys},...apiHist]:apiHist;
    if(dynamicTail&&payload.length){
      const lastM=payload[payload.length-1];
      if(lastM&&lastM.role==='user'){
        if(typeof lastM.content==='string')lastM.content=`${dynamicTail}\n\n${lastM.content}`;
        else if(Array.isArray(lastM.content))lastM.content=[{type:'text',text:dynamicTail},...lastM.content];
      }else{
        payload.push({role:'user',content:dynamicTail});
      }
    }

    if(S.activeSessionId===sid){
      renderStory(isMiddle);
      const bub=$('sb_'+aiIdx);
      if(bub&&!prefixText)bub.textContent=useCloud?`[云端代跑 · ${model}${useStream?' · 流式':' · 非流式'}] 生成中（可切后台）...`:`[${prov.name} · ${model}${useStream?'':' · 非流式'}] 生成中...`;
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

    const isClaude=prov.vendor==='claude'||/\/messages\/?$/i.test(prov.path||'');
    const reqTag=`[${prov.name} | ${model} | ${isClaude?'Claude':'OpenAI'}]`;
    try{
      const url=apiUrl(prov.base,prov.path||(isClaude?'/v1/messages':'/v1/chat/completions'));
      const headers=isClaude
        ?{'Content-Type':'application/json','x-api-key':prov.key.trim(),'anthropic-version':'2023-06-01'}
        :{'Content-Type':'application/json','Authorization':`Bearer ${prov.key.trim()}`};
      const reqStream=!!useStream;
      let bodyObj=buildStoryBodyObj(isClaude,payload,model,cfg,reqStream,false);

      if(useCloud){
        saveState(true);
        appended=await window.StoryPush.runStoryCloud({
          url,headers,bodyObj,isClaude,sessionTitle:sess.title,signal:ctrl.signal,sid,aiIdx,prefixText,
          onChunk:fullCloudText=>{
            appended=fullCloudText;
            ns.text=prefixText+appended;
            tm.content=ns.text;
            scheduleStreamPaint();
          }
        });
        ns.text=prefixText+appended;
      }else{
        let res=await smartFetch(url,{method:'POST',signal:ctrl.signal,headers,body:JSON.stringify(bodyObj)},isClaude);
        if(isClaude&&(res.status===401||res.status===403||res.status===502)&&!ctrl.signal.aborted){
          const altHdrs={'Content-Type':'application/json','Authorization':`Bearer ${prov.key.trim()}`,'anthropic-version':'2023-06-01'};
          const res2=await smartFetch(url,{method:'POST',signal:ctrl.signal,headers:altHdrs,body:JSON.stringify(bodyObj)},true);
          if(res2.ok||res2.status!==401)res=res2;
        }
        if(res.status===400&&!ctrl.signal.aborted){
          const errPreview=await res.clone().text().catch(()=>'');
          if(!/prohibited_content|safety|blocked|policy/i.test(errPreview)){
            bodyObj=buildStoryBodyObj(isClaude,payload,model,cfg,reqStream,true);
            res=await smartFetch(url,{method:'POST',signal:ctrl.signal,headers,body:JSON.stringify(bodyObj)},isClaude);
          }
        }
        if(!res.ok){const tx=await res.text().catch(()=>'');throw new Error(`${reqTag} HTTP ${res.status}: ${tx.slice(0,260)}`);}
        if(reqStream&&res.body){
          const rd=res.body.getReader(),dec=new TextDecoder('utf-8');let buf='';
          while(true){
            const{done,value}=await rd.read();if(done)break;
            buf+=dec.decode(value,{stream:true});const ls=buf.split('\n');buf=ls.pop();
            for(const ln of ls){
              const l=ln.trim();if(!l.startsWith('data:'))continue;
              const ds=l.slice(5).trim();if(ds==='[DONE]')continue;
              try{
                const obj=JSON.parse(ds);
                if(obj?.error){
                  const em=typeof obj.error==='string'?obj.error:(obj.error.message||JSON.stringify(obj.error));
                  throw new Error(em);
                }
                const dl=isClaude?(obj?.delta?.text||''):(obj?.choices?.[0]?.delta?.content||'');
                if(dl){
                  appended+=dl;ns.text=prefixText+appended;tm.content=ns.text;
                  scheduleStreamPaint();
                }
              }catch(pe){if(pe&&pe.name!=='SyntaxError')throw pe;}
            }
          }
        }else{
          const rawTxt=await res.text().catch(()=>'');
          let d=null;try{d=JSON.parse(rawTxt);}catch(_){throw new Error(`${reqTag} 返回非JSON: ${rawTxt.slice(0,200)}`);}
          if(d?.error)throw new Error(d.error.message||JSON.stringify(d.error).slice(0,200));
          appended=isClaude?(d?.content?.map(x=>x.text||'').join('')||''):(d?.choices?.[0]?.message?.content||'');
          ns.text=prefixText+appended;
        }
      }
      if(!ns.text.trim())throw new Error(`${reqTag} 模型返回为空`);
      const out=procStoryOutput(ns.text,sess,triggeredCards);
      ns.text=out.text;ns.charCards=out.charCards;ns.statusCard=stCardOn?out.statusCard:null;ns.choices=chOn?out.choices:[];ns.generating=false;ns.interrupted=false;ns.error='';tm.content=out.text;
      if(isPh)sess.lastSyncTs=Date.now();
      delete runningGens[sid];updateWakeLock();saveState(true);
      if(S.activeSessionId===sid){syncSendBtn();renderStory(isMiddle||!userAtBottom);}
      else toast(`后台窗口【${sess.title}】已生成完毕`);
    }catch(err){
      const userAborted=job.userAborted||ctrl.signal.aborted;
      delete runningGens[sid];updateWakeLock();ns.generating=false;
      if(err&&err.partialText&&!ns.text)ns.text=prefixText+err.partialText;
      const hasPartial=!!(ns.text&&ns.text.trim());
      const errStr=userAborted?'':(err?.message||'网络断开或上游接口异常，请重试');
      if(hasPartial){
        const out=procStoryOutput(ns.text,sess,triggeredCards);
        ns.text=out.text;ns.charCards=out.charCards;ns.statusCard=stCardOn?out.statusCard:null;ns.choices=chOn?out.choices:[];ns.interrupted=true;ns.error=errStr;tm.content=out.text;
        saveState(true);
        if(S.activeSessionId===sid){syncSendBtn();renderStory(true);}
        toast(userAborted?'已暂停，已保留当前内容':`【${sess.title}】生成中断`);
      }else if(userAborted){
        if(!isContinue){
          if(isReroll){tm.swipes.pop();tm.swipeIdx=Math.min(pi,tm.swipes.length-1);tm.content=tm.swipes[tm.swipeIdx].text;}
          else sess.messages.splice(aiIdx,1);
        }
        saveState(true);
        if(S.activeSessionId===sid){syncSendBtn();renderStory(true);}
        toast('已暂停输出');
      }else{
        ns.text='';ns.error=errStr;ns.interrupted=false;tm.content='';
        saveState(true);
        if(S.activeSessionId===sid){syncSendBtn();renderStory(true);}
        toast(`【${sess.title}】请求失败，报错已显示在气泡中`);
      }
    }
  }

  $('btnStorySend').onclick=()=>{
    const ss=getCurSess();
    if(isSessBusy(ss.id)){stopStoryGen(ss.id);return;}
    const tx=storyInpEl.value.trim();if(!tx&&!storyDraftAtts.length)return;
    const atts=storyDraftAtts.slice();
    storyInpEl.value='';setTimeout(()=>{storyInpEl.value='';autoGrowStoryInput();},0);
    storyDraftAtts=[];renderStoryAttachBar();
    const now=Date.now(),disp=tx||(atts.some(a=>a.type==='image')?'[发送了图片]':'[发送了文件]');
    ss.messages.push({id:'u_'+now,role:'user',content:disp,attachments:atts,swipes:[{text:disp,attachments:atts,model:'我的行动',ts:now}],swipeIdx:0,ts:now});
    saveState(true);renderStory(false);runStoryGen(-1,false,false);
  };
  storyInpEl.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();if(!isSessBusy(getCurSess().id))$('btnStorySend').click();}});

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
    applyUiTheme();syncQuickModelBar();syncSendBtn();renderTopLoc();renderPhoneHome();renderStory(false);updatePhoneUnread();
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

  window.StoryApp={
    getState:()=>S,
    setState:nextS=>{S=nextS;},
    normalizeData,
    saveState,
    refreshAllUI,
    applyRecoveredStory,
    openSessSidebar:(...a)=>window.StoryBackend?.openSessSidebar(...a),
    openBackendHub:(...a)=>window.StoryBackend?.openBackendHub(...a),
    setDrawerHead,
    stopAllGens,
    makeSess,
    registerPluginBackup,
    exportAllPluginBackups,
    importAllPluginBackups,
    defaults:{UI:DEFAULT_UI,FORUM:DEFAULT_FORUM,BROWSER:DEFAULT_BROWSER,MCP:DEFAULT_MCP,CG_API:DEFAULT_CG_API,S:DEFAULT_S},
    ui:{ic,escHtml,toast,alertBox,confirmBox,openFormModal},
    onSave:fn=>pluginHooks.onSave.push(fn),
    onSidebarTop:fn=>pluginHooks.onSidebarTop.push(fn),
    onBackendHub:fn=>pluginHooks.onBackendHub.push(fn),
    core:{
      $,getPR,MAX_CTX,BUILTIN_MCP_DEFS,mediaDB,hydrateCachedVideos,pluginHooks,
      getCurSess,getPhoneSess,getSessStoryProv,getSessImgProv,getProvActiveModels,
      getActiveRegionsForSess,getActiveStatsForSess,getActiveBooksForSess,getBoundCardsForSess,
      getMatchedCards,getMatchedWb,buildMessages,parseEntries,autoKeys,
      formatCardWithMemories,getContactCardPrompt,findCardByName,getOrCreateCardForMemory,findOrCreateCt,
      getCtAv,getNameAv,avStyle,impCard,bindCard,addFrCard,
      apiUrl,smartFetch,fetchModelsForProvider,callPhoneLLM,extractJson,cleanOptTxt,cleanWxText,
      stripMetaAndChoices,collectPhoneMem,estTokens,fmtNum,fmtSize,fmtMsgTime,isLightHex,hexRgba,
      applyUiTheme,syncQuickModelBar,syncSendBtn,renderTopLoc,renderStory,renderPhoneHome,updatePhoneUnread,runSearch,
      openApp,closeApp,openPhoneOverlay,closePhoneOverlay,sendChoiceDirect,stopStoryGen,isSessBusy,
      showIncomingCall,showWxBanner,openCreamCardByName,
      openEditModal,bindBigEdit,openPaste,openImgView,openHtmlPreview,pickImage,resizeDataUrl,pickJson,copyText
    },
    wxBridge:{
      smartFetch,getPhoneSess,callPhoneLLM,getContactCardPrompt,cleanWxText,showWxBanner,
      getWin:()=>$('win'),getWRight:()=>$('wRight'),
      pickImage,openEditModal,getOrCreateCardForMemory,getCtAv,avStyle,addFrCard,getNameAv,
      openImgView,openCreamCardByName,extractJson,buildMessages,applyUiTheme,
      consumePendingCall:()=>{const x=pendingIncomingCall;pendingIncomingCall=null;return x;}
    }
  };
  window.dispatchEvent(new Event('StoryAppReady'));
});
