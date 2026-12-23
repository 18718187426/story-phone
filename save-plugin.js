(function(){
  const SLOT_DB='StoryPhoneSlotsDB',SLOT_STORE='slots',META_KEY='__meta__';
  const SLOT_KEYS=['uiTheme','sessions','activeSessionId','phoneLinkedSessionId','contacts','groups','chats','moments','forum','browser','diaries','todos','goods','wallet','history','photos','collections','owner'];

  const slotDB={
    open(){
      return new Promise((res,rej)=>{
        if(!window.indexedDB)return rej(new Error('no indexedDB'));
        const r=indexedDB.open(SLOT_DB,1);
        r.onupgradeneeded=e=>{if(!e.target.result.objectStoreNames.contains(SLOT_STORE))e.target.result.createObjectStore(SLOT_STORE);};
        r.onsuccess=()=>res(r.result);
        r.onerror=()=>rej(r.error);
      });
    },
    async get(k){
      try{
        const db=await this.open();
        return await new Promise((res,rej)=>{
          const r=db.transaction(SLOT_STORE,'readonly').objectStore(SLOT_STORE).get(k);
          r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);
        });
      }catch(_){return null;}
    },
    async put(k,v){
      try{
        const db=await this.open();
        await new Promise((res,rej)=>{
          const tx=db.transaction(SLOT_STORE,'readwrite');
          tx.objectStore(SLOT_STORE).put(v,k);
          tx.oncomplete=()=>res(true);tx.onerror=()=>rej(tx.error);
        });
      }catch(_){}
    },
    async del(k){
      try{
        const db=await this.open();
        await new Promise((res,rej)=>{
          const tx=db.transaction(SLOT_STORE,'readwrite');
          tx.objectStore(SLOT_STORE).delete(k);
          tx.oncomplete=()=>res(true);tx.onerror=()=>rej(tx.error);
        });
      }catch(_){}
    }
  };

  function extractSlotData(S){
    const d={unreadPhone:S.story?.unreadPhone||0,cardMemories:{}};
    SLOT_KEYS.forEach(k=>{d[k]=JSON.parse(JSON.stringify(S[k]));});
    (S.cards||[]).forEach(c=>{d.cardMemories[c.id]=JSON.parse(JSON.stringify(c.memories||[]));});
    return d;
  }

  function applySlotData(S,d,App){
    SLOT_KEYS.forEach(k=>{if(d[k]!==undefined)S[k]=JSON.parse(JSON.stringify(d[k]));});
    if(S.story)S.story.unreadPhone=Number(d.unreadPhone)||0;
    const cm=d.cardMemories||{};
    (S.cards||[]).forEach(c=>{c.memories=JSON.parse(JSON.stringify(cm[c.id]||[]));});
    App.normalizeData();
  }

  function createBlankSlotData(App){
    const S=App.getState();
    const s0=App.makeSess('窗口 1');
    return{
      uiTheme:JSON.parse(JSON.stringify(App.defaults.UI)),
      sessions:[s0],
      activeSessionId:s0.id,
      phoneLinkedSessionId:s0.id,
      contacts:[],groups:[],chats:{},moments:[],
      forum:JSON.parse(JSON.stringify(App.defaults.FORUM)),
      browser:JSON.parse(JSON.stringify(App.defaults.BROWSER)),
      diaries:[],todos:[],goods:[],
      wallet:{bal:0,tx:[]},
      history:[],photos:[],collections:[],
      owner:{name:S.owner?.name||'我',avatar:S.owner?.avatar||'我',customAv:null,sig:'',pin:S.owner?.pin||'1224',payPin:S.owner?.payPin||'1224'},
      unreadPhone:0,
      cardMemories:{}
    };
  }

  async function initPlugin(){
    const App=window.StoryApp;
    if(!App)return;
    const {ic,escHtml,toast,confirmBox,openFormModal}=App.ui;

    let meta=await slotDB.get(META_KEY);
    if(!meta||!Array.isArray(meta.slots)||!meta.slots.length){
      const id='slot_'+Date.now();
      meta={activeId:id,slots:[{id,name:'存档 1',updatedAt:Date.now()}]};
      await slotDB.put(id,extractSlotData(App.getState()));
      await slotDB.put(META_KEY,meta);
    }

    let switching=false,syncTimer=null;
    function syncActiveSlotNow(){
      if(switching||!meta?.activeId)return;
      const cur=meta.slots.find(x=>x.id===meta.activeId);
      if(cur)cur.updatedAt=Date.now();
      slotDB.put(meta.activeId,extractSlotData(App.getState()));
      slotDB.put(META_KEY,meta);
    }
    App.onSave(()=>{
      if(switching)return;
      clearTimeout(syncTimer);
      syncTimer=setTimeout(syncActiveSlotNow,260);
    });

    async function switchSlot(targetId){
      if(switching||targetId===meta.activeId)return;
      switching=true;
      try{
        App.stopAllGens();
        await slotDB.put(meta.activeId,extractSlotData(App.getState()));
        const targetData=await slotDB.get(targetId);
        if(!targetData){toast('读取存档失败');return;}
        meta.activeId=targetId;
        await slotDB.put(META_KEY,meta);
        applySlotData(App.getState(),targetData,App);
        App.refreshAllUI();
        App.saveState(true);
        const info=meta.slots.find(x=>x.id===targetId);
        document.getElementById('sessDrawer')?.classList.remove('show');
        toast(`已切换至：${info?.name||'存档'}`);
      }finally{switching=false;}
    }

    App.onSidebarTop(container=>{
      const cur=meta.slots.find(x=>x.id===meta.activeId)||meta.slots[0];
      const wrap=document.createElement('div');
      wrap.innerHTML=`
        <div class="slot-box">
          <div class="slot-head">
            <span style="font-size:12px;font-weight:700;color:var(--gold);display:inline-flex;align-items:center;gap:5px;">${ic('layers',14)} 平行存档 (${meta.slots.length})</span>
            <span style="font-size:10.5px;color:var(--sub);">全局库共享</span>
          </div>
          <div class="slot-list">
            ${meta.slots.map(sl=>{
              const isAct=sl.id===meta.activeId;
              return `<div class="slot-row ${isAct?'active':''}" data-slid="${sl.id}">
                <div style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                  <b>${escHtml(sl.name)}</b>${isAct?'<span class="sess-badge cur">当前</span>':''}
                </div>
                <div style="display:flex;gap:4px;flex-shrink:0;">
                  <button class="bmini sl-ren" data-slid="${sl.id}" style="padding:2px 6px;font-size:10px;">改名</button>
                  ${meta.slots.length>1?`<button class="bmini danger sl-del" data-slid="${sl.id}" style="padding:2px 6px;font-size:10px;">删</button>`:''}
                </div>
              </div>`;
            }).join('')}
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
            <button class="bmini" id="slNewBlank" style="padding:7px 4px;">新建空白存档</button>
            <button class="bmini" id="slClone" style="padding:7px 4px;">复制当前存档</button>
          </div>
        </div>`;
      container.prepend(wrap);

      wrap.querySelectorAll('.slot-row').forEach(row=>row.onclick=e=>{
        if(e.target.closest('button'))return;
        switchSlot(row.dataset.slid);
      });
      wrap.querySelectorAll('.sl-ren').forEach(btn=>btn.onclick=e=>{
        e.stopPropagation();
        const sl=meta.slots.find(x=>x.id===btn.dataset.slid);if(!sl)return;
        openFormModal('重命名存档',[{key:'n',label:'存档名称',value:sl.name}],async d=>{
          if(d.n&&d.n.trim()){sl.name=d.n.trim();await slotDB.put(META_KEY,meta);App.openSessSidebar();toast('存档已改名');}
        });
      });
      wrap.querySelectorAll('.sl-del').forEach(btn=>btn.onclick=e=>{
        e.stopPropagation();
        if(meta.slots.length<=1)return;
        const sl=meta.slots.find(x=>x.id===btn.dataset.slid);if(!sl)return;
        confirmBox('删除存档',`确定永久删除存档【${escHtml(sl.name)}】？全局世界书、角色卡与 API 不会受影响。`,async()=>{
          const wasAct=sl.id===meta.activeId;
          meta.slots=meta.slots.filter(x=>x.id!==sl.id);
          await slotDB.del(sl.id);
          if(wasAct){
            const nextId=meta.slots[0].id;
            meta.activeId='';
            await slotDB.put(META_KEY,meta);
            await switchSlot(nextId);
          }else{
            await slotDB.put(META_KEY,meta);
            App.openSessSidebar();
            toast('已删除存档');
          }
        });
      });
      wrap.querySelector('#slNewBlank').onclick=async()=>{
        if(switching)return;
        const id='slot_'+Date.now(),name=`存档 ${meta.slots.length+1}`;
        await slotDB.put(id,createBlankSlotData(App));
        meta.slots.unshift({id,name,updatedAt:Date.now()});
        await slotDB.put(META_KEY,meta);
        await switchSlot(id);
      };
      wrap.querySelector('#slClone').onclick=async()=>{
        if(switching)return;
        const id='slot_'+Date.now(),name=`${cur?.name||'存档'} · 副本`;
        await slotDB.put(id,extractSlotData(App.getState()));
        meta.slots.unshift({id,name,updatedAt:Date.now()});
        await slotDB.put(META_KEY,meta);
        await switchSlot(id);
      };
    });
  }

  if(window.StoryApp)initPlugin();
  else window.addEventListener('StoryAppReady',initPlugin,{once:true});
})();
