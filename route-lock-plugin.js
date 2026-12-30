(function(){
  function initRouteLockPlugin(){
    const App=window.StoryApp;
    if(!App||!App.core)return;
    const {escHtml,toast}=App.ui;

    function getCfg(sess){
      if(!sess)return {enabled:false,allowFallbacks:false,providerOrder:'',stickyUser:true,verifyModel:true};
      if(!sess.routeLock||typeof sess.routeLock!=='object'){
        sess.routeLock={enabled:false,allowFallbacks:false,providerOrder:'',stickyUser:true,verifyModel:true};
      }
      return sess.routeLock;
    }

    function applyRouteLock(bodyObj,sess,prov,isClaude){
      const cfg=getCfg(sess);
      if(!cfg.enabled||!bodyObj||typeof bodyObj!=='object')return bodyObj;

      if(!isClaude){
        const isOr=/openrouter\.ai/i.test(String(prov?.base||''));
        const orderList=String(cfg.providerOrder||'').split(/[,，\n]/).map(s=>s.trim()).filter(Boolean);
        if(isOr||orderList.length){
          const pObj={allow_fallbacks:!!cfg.allowFallbacks};
          if(orderList.length)pObj.order=orderList;
          bodyObj.provider={...(bodyObj.provider||{}),...pObj};
        }
        if(cfg.stickyUser&&sess?.id){
          bodyObj.user=`sess_${sess.id}`;
        }
      }
      return bodyObj;
    }

    function normModelName(m){
      return String(m||'').trim().toLowerCase().replace(/^[^/]+\//,'');
    }

    function checkReturnedModel(reqModel,actualModel,sess){
      const cfg=getCfg(sess);
      if(!cfg.enabled||!cfg.verifyModel||!actualModel)return {swapped:false,label:reqModel};
      const r=normModelName(reqModel),a=normModelName(actualModel);
      if(!r||!a||r===a||a.startsWith(r)||r.startsWith(a)){
        return {swapped:false,label:reqModel};
      }
      toast(`注意：请求 ${reqModel}，实际返回 ${actualModel}（可能被渠道路由）`);
      return {swapped:true,label:`${reqModel} ⚠实返:${actualModel}`};
    }

    function mountWindowSetting(slot,sess){
      if(!slot||!sess)return;
      const cfg=getCfg(sess);
      slot.innerHTML=`
        <div class="card" style="border-color:rgba(64,169,255,.45);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <b style="color:var(--blue);">防渠道路由锁定（保缓存 · 模型核验）</b>
            <input type="checkbox" id="rlEn" ${cfg.enabled?'checked':''} style="width:18px;height:18px;accent-color:var(--blue);">
          </div>
          <div style="font-size:11px;color:var(--sub);line-height:1.5;margin-bottom:8px;">防止聚合平台/中转站自动切换上游节点导致缓存失效或文笔突变，并实时核验接口返回的真实模型名。</div>
          <div id="rlBody" style="${cfg.enabled?'':'display:none;'}">
            <label style="display:flex;justify-content:space-between;align-items:center;font-size:12px;padding:5px 0;border-top:1px solid var(--b-light);">
              <span>禁止自动回退到其他供应商 (allow_fallbacks: false)</span>
              <input type="checkbox" id="rlNoFb" ${!cfg.allowFallbacks?'checked':''} style="width:17px;height:17px;accent-color:var(--blue);">
            </label>
            <label style="display:flex;justify-content:space-between;align-items:center;font-size:12px;padding:5px 0;border-top:1px solid var(--b-light);">
              <span>发送固定会话粘性标识（稳定中转站节点与缓存）</span>
              <input type="checkbox" id="rlSticky" ${cfg.stickyUser!==false?'checked':''} style="width:17px;height:17px;accent-color:var(--blue);">
            </label>
            <label style="display:flex;justify-content:space-between;align-items:center;font-size:12px;padding:5px 0;border-top:1px solid var(--b-light);">
              <span>实时核验返回模型名（被偷换渠道时标红提醒）</span>
              <input type="checkbox" id="rlVerify" ${cfg.verifyModel!==false?'checked':''} style="width:17px;height:17px;accent-color:var(--blue);">
            </label>
            <div style="margin-top:6px;">
              <div style="font-size:11px;color:var(--sub);margin-bottom:4px;">指定供应商顺序（OpenRouter 等聚合站可用，逗号分隔，留空不指定）</div>
              <input class="inp" id="rlOrder" value="${escHtml(cfg.providerOrder||'')}" placeholder="例如：Anthropic, Google Vertex" style="padding:6px 8px;font-size:12px;">
            </div>
          </div>
        </div>`;

      const sync=()=>{
        cfg.enabled=!!slot.querySelector('#rlEn').checked;
        cfg.allowFallbacks=!slot.querySelector('#rlNoFb').checked;
        cfg.stickyUser=!!slot.querySelector('#rlSticky').checked;
        cfg.verifyModel=!!slot.querySelector('#rlVerify').checked;
        cfg.providerOrder=slot.querySelector('#rlOrder').value.trim();
        slot.querySelector('#rlBody').style.display=cfg.enabled?'block':'none';
        App.saveState(true);
      };
      slot.querySelector('#rlEn').onchange=sync;
      slot.querySelector('#rlNoFb').onchange=sync;
      slot.querySelector('#rlSticky').onchange=sync;
      slot.querySelector('#rlVerify').onchange=sync;
      slot.querySelector('#rlOrder').oninput=sync;
    }

    window.StoryRouteLock={
      getCfg,
      applyRouteLock,
      checkReturnedModel,
      mountWindowSetting
    };
  }

  if(window.StoryApp)initRouteLockPlugin();
  else window.addEventListener('StoryAppReady',initRouteLockPlugin,{once:true});
})();
