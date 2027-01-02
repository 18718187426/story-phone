(function(){
  function initStoryEngine(){
    const App=window.StoryApp;
    if(!App||!App.core)return;
    const C=App.core;
    const $=C.$;
    const {escHtml,toast,alertBox}=App.ui;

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
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')updateWakeLock();});

    function stopStoryGen(sid){const id=sid||C.getCurSess().id,job=runningGens[id];if(job&&job.ctrl){job.userAborted=true;job.ctrl.abort();}}
    function stopAllGens(){Object.keys(runningGens).forEach(id=>stopStoryGen(id));}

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
    const getContactCardPrompt=ct=>{
      const S=App.getState();
      if(!ct)return '';
      if(ct.cardId){const k=S.cards.find(x=>x.id===ct.cardId);if(k)return formatCardWithMemories(k);}
      const k2=C.findCardByName(ct.name);if(k2)return formatCardWithMemories(k2);
      return ct.prompt||'';
    };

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
      const cards=C.getBoundCardsForSess(sess),dp=sess?.wbScanDepth||6;
      const locTxt=sess?.curLoc?`${sess.curLoc.regionName} ${sess.curLoc.placeName} ${sess.curLoc.desc||''}`:'';
      const hay=((msgs||[]).slice(-dp).map(msgPlainText).join('\n')+'\n'+locTxt+'\n'+(extra||'')).toLowerCase();
      return cards.filter(k=>{if(k.triggerMode==='constant')return true;const ks=(k.keys&&k.keys.length)?k.keys:C.autoKeys(k.name);return ks.some(kw=>kw&&hay.includes(kw.toLowerCase()));});
    }
    function getMatchedWb(sess,sysPrompt,msgs,extra,det){
      const wbs=C.getActiveBooksForSess(sess),dp=sess?.wbScanDepth||6;
      const locTxt=sess?.curLoc?`${sess.curLoc.regionName} ${sess.curLoc.placeName} ${sess.curLoc.desc||''}`:'';
      const hay=((msgs||[]).slice(-dp).map(msgPlainText).join('\n')+'\n'+locTxt+'\n'+(extra||'')+'\n'+sysPrompt).toLowerCase();
      const out=[];
      wbs.forEach(bk=>{(bk.entries||[]).forEach(e=>{if(e.disable||!e.content.trim())return;if(!det&&e.useProbability&&e.probability<100&&Math.random()*100>e.probability)return;if(e.constant){out.push(e);return;}if((e.key||[]).some(k=>k&&hay.includes(k.toLowerCase())))out.push(e);});});
      out.sort((a,b)=>(Number(b.order)||0)-(Number(a.order)||0)||String(a.id||'').localeCompare(String(b.id||'')));return out;
    }
    function buildMessages(sysPrompt,msgs,extra,sess){
      const m=getMatchedWb(sess||C.getCurSess(),sysPrompt,msgs,extra,false);
      const bef=m.filter(e=>e.position===0||e.position===2||e.position==='before_char').map(e=>`[${e.comment}]\n${e.content}`);
      const aft=m.filter(e=>e.position===1||e.position===3||e.position==='after_char').map(e=>`[${e.comment}]\n${e.content}`);
      const dep=m.filter(e=>e.position===4||String(e.position).startsWith('at_depth'));
      const out=toApiMsgs((msgs||[]).filter(x=>x.role==='user'||x.role==='assistant'));
      dep.forEach(e=>{const r=e.position==='at_depth_user'?'user':(e.position==='at_depth_assistant'?'assistant':'system');if(r==='system')aft.push(`[${e.comment}]\n${e.content}`);else out.splice(Math.max(0,out.length-(parseInt(e.depth)||0)),0,{role:r,content:`[${e.comment}]\n${e.content}`});});
      const sysTxt=[sysPrompt,...bef,...aft].filter(Boolean).join('\n\n').trim();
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
            const r=await C.smartFetch(u,{method:'GET',headers:hdr},true);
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
      const S=App.getState();
      if(!S.api.enabled)throw new Error('手机 API 未启用');
      if(!S.api.key.trim())throw new Error('请先在手机【设置 -> 手机 API】填写 Key');
      const isClaude=S.api.vendor==='claude'||/\/messages\/?$/i.test(S.api.path||'');
      const url=apiUrl(S.api.base,S.api.path||(isClaude?'/v1/messages':'/v1/chat/completions'));
      const headers=isClaude
        ?{'Content-Type':'application/json','x-api-key':S.api.key.trim(),'anthropic-version':'2023-06-01'}
        :{'Content-Type':'application/json','Authorization':`Bearer ${S.api.key.trim()}`};
      const built=buildMessages(sysPrompt,msgs,extra,C.getPhoneSess());
      let bodyObj=isClaude
        ?convertToClaudePayload(built,S.api.model,0.9,0.95,false,true)
        :{model:S.api.model,messages:built};
      let r=await C.smartFetch(url,{method:'POST',headers,body:JSON.stringify(bodyObj)},isClaude);
      if(isClaude&&r.status===400){
        bodyObj=convertToClaudePayload(built,S.api.model,0.9,0.95,false,false);
        r=await C.smartFetch(url,{method:'POST',headers,body:JSON.stringify(bodyObj)},true);
      }
      if(isClaude&&(r.status===401||r.status===403||r.status===502)){
        r=await C.smartFetch(url,{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${S.api.key.trim()}`,'anthropic-version':'2023-06-01'},body:JSON.stringify(bodyObj)},true);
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
          const obj=C.extractJson(inner);
          if(obj&&typeof obj==='object'){
            if(Array.isArray(obj.choices))obj.choices.forEach(c=>{const t=C.cleanOptTxt(c);if(t&&!/^用户自定义$|^自定义$/i.test(t))choices.push(t);});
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
          while((m=re.exec(inner))!==null){const t=C.cleanOptTxt(m[2]);if(t&&!/^用户自定义$|^自定义$/i.test(t))choices.push(t);}
        }
        return '';
      });
      const tailRe=/(?:\n\s*(?:\*{3,}|-{3,}|={4,})\s*)*(?:\n\s*(?:\*{0,2}(?:请选择(?:接下来的)?行动|当前行动选项|接下来(?:你打算|你的行动)|行动选项|可选行动)[^\n]*\*{0,2}|【当前行动选项】[^\n]*))?\s*\n\s*1[.、．]\s+([^\n]+)(?:\s*\n\s*2[.、．]\s+([^\n]+))?(?:\s*\n\s*3[.、．]\s+([^\n]+))?(?:\s*\n\s*4[.、．]\s+[^\n]+)?\s*$/;
      const tm=s.match(tailRe);
      if(tm){
        if(!choices.length)[tm[1],tm[2],tm[3]].forEach(x=>{const t=C.cleanOptTxt(x);if(t&&!/^用户自定义$|^自定义$/i.test(t))choices.push(t);});
        s=s.slice(0,tm.index);
      }
      s=s.replace(/(?:\n\s*(?:\*{3,}|-{3,}|={4,})\s*)+$/g,'').replace(/\n\s*\*{0,2}请选择(?:接下来的)?行动[：:]*\*{0,2}\s*$/,'').trim();
      return{text:s,statusCard,choices:choices.slice(0,3)};
    }

    function collectPhoneMem(sess){
      const S=App.getState();
      if(!sess||sess.id!==S.phoneLinkedSessionId)return '';
      const since=sess.lastSyncTs||0,b=[];
      S.contacts.forEach(ct=>{const ns=(S.chats[ct.id]||[]).filter(m=>m.ts&&m.ts>since&&!m.isCallEnd);if(ns.length)b.push(`与【${ct.name}】的最新微信/通话：\n`+ns.map(m=>`- ${m.from==='me'?S.owner.name:ct.name.split(' ')[0]}${m.isCall?'(通话)':(m.isVoiceReply?'(语音)':'')}: ${m.isSticker?'[表情包] ':(m.img?'[图片] ':'')}${m.text}`).join('\n'));});
      (S.groups||[]).forEach(g=>{const ns=(S.chats[g.id]||[]).filter(m=>m.ts&&m.ts>since&&!m.isCallEnd);if(ns.length)b.push(`群聊【${g.name}】最新记录：\n`+ns.map(m=>`- ${m.from==='me'?S.owner.name:(m.senderName||'群友')}: ${m.isSticker?'[表情包] ':(m.img?'[图片] ':'')}${m.text}`).join('\n'));});
      return b.length?`\n\n【手机端最新微信、群聊与通话同步记忆】：\n${b.join('\n')}`:'';
    }
    function findOrCreateCt(name){
      const S=App.getState(),cl=String(name||'').trim();if(!cl)return null;
      let ct=S.contacts.find(x=>x.name.includes(cl)||cl.includes(x.name.split(' ')[0]));
      if(!ct){const id='c_'+Date.now()+'_'+Math.floor(Math.random()*999),k=C.findCardByName(cl);ct={id,name:k?k.name:cl,av:cl.slice(0,1),voice:S.mm.voice,cardId:k?k.id:null,prompt:k?'':`你是${cl}。`,last:'',proactive:false,voiceReply:false,voiceLang:'zh'};S.contacts.unshift(ct);S.chats[id]=[];}
      return ct;
    }

    function parseFallbackPanelCards(text,activeStats){
      const S=App.getState(),out=[],re=/▸\s*([^\n（(]+?)(?:[（(]([^）)\n]*)[）)])?\s*\n([\s\S]*?)(?=\n▸|\n```|\n={4,}|$)/g;let m;
      while((m=re.exec(text))!==null){
        const nm=m[1].trim(),role=(m[2]||'').trim(),blk=m[3],stats={};
        (activeStats||S.statDefs).forEach(sd=>{const sm=blk.match(new RegExp(sd.name+'[：:]\\s*([^\\n]+)'));if(sm){const line=sm[1].trim(),numM=line.match(/(-?\d+)\s*(?:\/\s*\d+)?/),dltM=line.match(/([+-]\d+)/),locked=/未解锁/.test(line),lblM=line.match(/[（(]([^）)]+)[）)]/);stats[sd.name]={val:locked?null:(numM?Number(numM[1]):0),delta:dltM?dltM[1]:'',label:locked?'未解锁':(lblM?lblM[1]:line.replace(/^\d+\/\d+\s*/,''))};}});
        const thM=blk.match(/(?:当前内心动态|内心动态|心声)[：:]\s*([\s\S]+?)(?=\n\s*[-▸]|$)/);
        if(nm)out.push({name:nm,role,stats,thought:thM?thM[1].trim():''});
      }
      return out;
    }

    function procStoryOutput(raw,sess,triggeredCards){
      const S=App.getState();
      let d=String(raw||''),msgTr=null,callTr=null,ok=sess&&sess.id===S.phoneLinkedSessionId,cards=[],memAdded=0,mcpCalls=[];
      const activeStats=C.getActiveStatsForSess(sess);
      d=d.replace(/<phone_msg\s+from=["']([^"']+)["']>([\s\S]*?)<\/phone_msg>/gi,(_,f,bd)=>{if(!ok)return '';const ct=findOrCreateCt(f),t=C.cleanWxText(bd);if(ct&&t){S.chats[ct.id]=S.chats[ct.id]||[];S.chats[ct.id].push({from:'them',text:t,ts:Date.now()});ct.last=t;S.story.unreadPhone++;msgTr={ct,t};}return '';});
      d=d.replace(/<phone_call\s+from=["']([^"']+)["']>([\s\S]*?)<\/phone_call>/gi,(_,f,bd)=>{if(!ok)return '';const ct=findOrCreateCt(f),t=bd.trim();if(ct&&t)callTr={ct,t};return '';});
      d=d.replace(/<mcp_call\s+name=["']([^"']+)["']>([\s\S]*?)<\/mcp_call>/gi,(_,nm,bd)=>{let args={};try{args=C.extractJson(bd);}catch(_){args={text:bd.trim()};}mcpCalls.push({name:String(nm||'').trim(),args});return '';});
      d=d.replace(/<char_cards>([\s\S]*?)<\/char_cards>/gi,(_,inner)=>{try{const arr=C.extractJson(inner);if(Array.isArray(arr))cards.push(...arr);else if(arr&&typeof arr==='object')cards.push(arr);}catch(_){}return '';});
      if(!cards.length)cards=parseFallbackPanelCards(d,activeStats);
      const metaOut=stripMetaAndChoices(d);d=metaOut.text;

      const dLow=d.toLowerCase();
      const isNameInBody=(nm)=>{
        const k=C.findCardByName(nm);
        const ks=new Set([nm,...C.autoKeys(nm)]);
        if(k){ks.add(k.name);(k.keys||[]).forEach(x=>ks.add(x));}
        return [...ks].some(kw=>kw&&kw.trim().length>=2&&dLow.includes(kw.trim().toLowerCase()));
      };

      const finalCards=[];
      cards.forEach(it=>{
        if(!it||!it.name)return;
        const nm=String(it.name).trim();
        if(!isNameInBody(nm))return;
        const st={},prev=sess.charStats[nm]?.stats||{},rawStats=it.stats||{};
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
        if(newMem&&newMem.length>=4&&!/^(无|暂无|没有|null|none)$/i.test(newMem)){const card=C.getOrCreateCardForMemory(nm);if(card&&!card.memories.some(m=>m.text===newMem)){card.memories.push({id:'m_'+Date.now()+'_'+Math.floor(Math.random()*999),text:newMem,enabled:true,auto:true});memAdded++;}}
      });
      if(mcpCalls.length)window.StoryExtra?.executeMcpCalls(mcpCalls,sess);
      if(memAdded>0)toast(`已自动收录 ${memAdded} 条角色记忆`);
      if(callTr)C.showIncomingCall(callTr.ct,callTr.t);
      else if(msgTr){C.updatePhoneUnread();C.showWxBanner(msgTr.ct,msgTr.t,false);}
      return{text:d.trim(),charCards:finalCards,statusCard:metaOut.statusCard,choices:metaOut.choices};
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

    function buildStoryBodyObj(isClaude,payload,model,cfg,streamFlag,cleanMode,sess,prov){
      let body;
      if(isClaude){
        body=convertToClaudePayload(payload,model,cfg.temp,cfg.topP,streamFlag,!cleanMode);
      }else{
        let msgs=sanitizeOpenAiPayload(payload,!!cleanMode);
        if(!cleanMode&&/claude|anthropic/i.test(model))msgs=applyOpenAiClaudeCache(msgs);
        body={model,messages:msgs,stream:!!streamFlag};
        const isReasoning=/^(?:o[134]|gpt-5)/i.test(model)||/reasoner/i.test(model);
        const noTopP=/claude|anthropic|gemini/i.test(model)||isReasoning||cleanMode;
        if(!isReasoning&&Number.isFinite(Number(cfg.temp)))body.temperature=Math.min(2,Math.max(0,Number(cfg.temp)));
        if(!noTopP&&Number.isFinite(Number(cfg.topP)))body.top_p=Math.min(1,Math.max(0,Number(cfg.topP)));
      }
      if(!cleanMode&&window.StoryRouteLock?.applyRouteLock){
        body=window.StoryRouteLock.applyRouteLock(body,sess,prov,isClaude);
      }
      return body;
    }

    function applyRecoveredStory(job,text,errMsg){
      const S=App.getState();
      const sess=(S.sessions||[]).find(x=>x.id===job.sid)||C.getCurSess();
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
          const out=procStoryOutput(fullRaw,sess,C.getBoundCardsForSess(sess));
          ns.text=out.text;ns.charCards=out.charCards;ns.statusCard=sess.statusCardEnabled!==false?out.statusCard:null;ns.choices=sess.choicesEnabled!==false?out.choices:[];ns.interrupted=true;
          tm.content=out.text;
        }else{
          ns.text='';tm.content='';
        }
        App.saveState(true);
        if(S.activeSessionId===sess.id)C.renderStory(false);
        toast(`后台生成报错：${errMsg.slice(0,40)}`);
        return;
      }
      if(!fullRaw.trim())return;
      const out=procStoryOutput(fullRaw,sess,C.getBoundCardsForSess(sess));
      ns.text=out.text;ns.charCards=out.charCards;ns.statusCard=sess.statusCardEnabled!==false?out.statusCard:null;ns.choices=sess.choicesEnabled!==false?out.choices:[];ns.generating=false;ns.interrupted=false;ns.error='';
      tm.content=out.text;
      if(sess.id===S.phoneLinkedSessionId)sess.lastSyncTs=Date.now();
      App.saveState(true);
      if(S.activeSessionId===sess.id)C.renderStory(false);
      toast(`已自动补回后台生成的剧情（${sess.title}）`);
    }

    async function runStoryGen(targetIdx=-1,freshInserted=false,isContinue=false){
      const S=App.getState(),cfg=S.story.api,sess=C.getCurSess(),sid=sess.id,prov=C.getSessStoryProv(sess);
      if(isSessBusy(sid)){toast('当前窗口正在生成中');return;}
      if(!prov||!prov.key.trim()){alertBox('未配置 API Key','请在「后台全局设置 -> 剧情 API 线路」填写 Key');return;}
      const activeMs=C.getProvActiveModels(prov),model=activeMs.includes(sess.storyModel)?sess.storyModel:activeMs[0],useStream=sess.stream!==false;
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
      updateWakeLock();C.syncSendBtn();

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
      const activeRegions=C.getActiveRegionsForSess(sess);
      const mapRegionsBlock=activeRegions.length
        ?`【当前窗口已勾选地图地区库】：\n`+activeRegions.map(r=>`- ${r.name}：`+((r.places&&r.places.length)?r.places.map(p=>`${p.name}${p.desc?`(${p.desc})`:''}`).join('、'):'暂无小地点')).join('\n')
        :'';
      const locBlock=sess.curLoc?`【用户当前所在地图位置】：${sess.curLoc.regionName} - ${sess.curLoc.placeName}${sess.curLoc.desc?`（${sess.curLoc.desc}）`:''}。请严格以该地点为当前场景展开剧情。`:'';
      const savedEntries=Object.entries(sess.charStats||{});
      const savedMem=savedEntries.length?`【后台永久存档·各角色当前数值】：\n`+savedEntries.map(([nm,v])=>`- ${nm}: `+Object.entries(v.stats||{}).map(([k,o])=>`${k}=${o.val===null?'未解锁':o.val}${o.label?`(${o.label})`:''}`).join('，')).join('\n'):'';
      const activeStats=C.getActiveStatsForSess(sess);
      const statFieldsDesc=activeStats.map(sd=>`"${sd.name}":{"val":数字或null,"delta":"+2或空","label":"等级/阶段"}（上限${sd.max}，${sd.desc||'按世界书计算'}）`).join('，');
      const stCardOn=sess.statusCardEnabled!==false,chOn=sess.choicesEnabled!==false;
      const chJsonPart=chOn?',"choices":["选项1具体行动（纯文本不要星号）","选项2具体行动","选项3具体行动"]':'';
      const cardRule='（重要：<char_cards> 仅输出本轮正文中实际出场并与用户有互动的角色，严禁输出未出场或仅被提及的角色卡！）';
      const metaProto=stCardOn
        ?`【前端卡片与选项渲染协议】：\n1. 正文部分只写纯净细腻的剧情正文，严禁在正文末尾输出任何 \`\`\`text 代码框、分隔符 ***、状态面板文字或 1. 2. 3. 选项列表！${chOn?'':'\n本窗口已关闭行动选项，无需提供任何行动选项！'}\n2. 回复最末尾必须另起一行附加以下隐藏标签：\n<story_meta>{"时空节点":"当前时间","当前地点":"具体地点","角色档案":"档案","当前状态":"衣着或状态","随身物品":"携带物品"${chJsonPart}}</story_meta>\n（若世界书有额外状态栏目，请直接作为键写进 <story_meta> JSON 里。）\n<char_cards>[{"name":"角色全名","role":"学校或身份","stats":{${statFieldsDesc}},"thought":"角色第一人称1~3句真实心声","new_memory":"若本轮有值得铭记的新互动用一句简练话总结；若无留空"}]</char_cards>${cardRule}`
        :`【前端卡片与选项协议】：\n1. 本窗口已关闭状态卡，严禁输出任何状态面板或 \`\`\`text 代码框，也不要在正文末尾输出 1. 2. 3. 选项列表！${chOn?'':'本窗口已关闭行动选项，无需提供任何行动选项！'}\n2. 回复最末尾请另起一行附加隐藏标签：\n${chOn?'<story_meta>{"choices":["选项1具体行动","选项2具体行动","选项3具体行动"]}</story_meta>\n':''}<char_cards>[{"name":"角色全名","role":"学校或身份","stats":{${statFieldsDesc}},"thought":"角色第一人称1~3句真实心声","new_memory":"若本轮有值得铭记的新互动用一句简练话总结；若无留空"}]</char_cards>${cardRule}`;
      const phoneProto=isPh?`【手机联动协议】：若剧情中角色给用户发微信或打电话，在末尾附加：\n发微信：<phone_msg from="角色名">消息</phone_msg>\n打电话：<phone_call from="角色名">开场台词</phone_call>`:'';
      const mcpProto=window.StoryExtra?window.StoryExtra.buildMcpPrompt(sess):'';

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

      const frozenSys=[
        sess.sysPrompt,
        ...constWbBef,
        constCardBaseBlk,
        ...constWbAft,
        lmBlock,
        mapRegionsBlock,
        metaProto,
        phoneProto,
        mcpProto
      ].filter(Boolean).join('\n\n').trim();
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
        C.renderStory(isMiddle);
        const bub=$('sb_'+aiIdx);
        if(bub&&!prefixText)bub.textContent=useCloud?`[云端代跑 · ${model}${useStream?' · 流式':' · 非流式'}] 生成中（可切后台）...`:`[${prov.name} · ${model}${useStream?'':' · 非流式'}] 生成中...`;
      }

      let appended='',rafPending=false,returnedModel='';
      const cleanStreamView=t=>t.replace(/<story_meta>[\s\S]*$/i,'').replace(/<char_cards>[\s\S]*$/i,'').replace(/<phone_(?:msg|call)[\s\S]*$/i,'').replace(/<mcp_call[\s\S]*$/i,'');
      const scheduleStreamPaint=()=>{
        if(rafPending)return;
        rafPending=true;
        requestAnimationFrame(()=>{
          rafPending=false;
          if(S.activeSessionId===sid){
            const bub=$('sb_'+aiIdx);
            if(bub){bub.style.whiteSpace='pre-wrap';bub.textContent=cleanStreamView(ns.text);}
            if(!isMiddle&&window.StoryFeed?.isUserAtBottom())window.StoryFeed.scrollToBottom();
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
        let bodyObj=buildStoryBodyObj(isClaude,payload,model,cfg,reqStream,false,sess,prov);

        if(useCloud){
          App.saveState(true);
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
          let res=await C.smartFetch(url,{method:'POST',signal:ctrl.signal,headers,body:JSON.stringify(bodyObj)},isClaude);
          if(isClaude&&(res.status===401||res.status===403||res.status===502)&&!ctrl.signal.aborted){
            const altHdrs={'Content-Type':'application/json','Authorization':`Bearer ${prov.key.trim()}`,'anthropic-version':'2023-06-01'};
            const res2=await C.smartFetch(url,{method:'POST',signal:ctrl.signal,headers:altHdrs,body:JSON.stringify(bodyObj)},true);
            if(res2.ok||res2.status!==401)res=res2;
          }
          if(res.status===400&&!ctrl.signal.aborted){
            const errPreview=await res.clone().text().catch(()=>'');
            if(!/prohibited_content|safety|blocked|policy/i.test(errPreview)){
              bodyObj=buildStoryBodyObj(isClaude,payload,model,cfg,reqStream,true,sess,prov);
              res=await C.smartFetch(url,{method:'POST',signal:ctrl.signal,headers,body:JSON.stringify(bodyObj)},isClaude);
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
                  if(!returnedModel){
                    const rm=obj?.model||obj?.message?.model||'';
                    if(rm)returnedModel=String(rm);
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
            if(d?.model)returnedModel=String(d.model);
            appended=isClaude?(d?.content?.map(x=>x.text||'').join('')||''):(d?.choices?.[0]?.message?.content||'');
            ns.text=prefixText+appended;
          }
        }
        if(!ns.text.trim())throw new Error(`${reqTag} 模型返回为空`);
        if(returnedModel&&window.StoryRouteLock?.checkReturnedModel){
          const chk=window.StoryRouteLock.checkReturnedModel(model,returnedModel,sess);
          if(chk&&chk.swapped)ns.model=chk.label;
        }
        const out=procStoryOutput(ns.text,sess,triggeredCards);
        ns.text=out.text;ns.charCards=out.charCards;ns.statusCard=stCardOn?out.statusCard:null;ns.choices=chOn?out.choices:[];ns.generating=false;ns.interrupted=false;ns.error='';tm.content=out.text;
        if(isPh)sess.lastSyncTs=Date.now();
        delete runningGens[sid];updateWakeLock();App.saveState(true);
        if(S.activeSessionId===sid){C.syncSendBtn();C.renderStory(isMiddle||!(window.StoryFeed?.isUserAtBottom()));}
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
          App.saveState(true);
          if(S.activeSessionId===sid){C.syncSendBtn();C.renderStory(true);}
          toast(userAborted?'已暂停，已保留当前内容':`【${sess.title}】生成中断`);
        }else if(userAborted){
          if(!isContinue){
            if(isReroll){tm.swipes.pop();tm.swipeIdx=Math.min(pi,tm.swipes.length-1);tm.content=tm.swipes[tm.swipeIdx].text;}
            else sess.messages.splice(aiIdx,1);
          }
          App.saveState(true);
          if(S.activeSessionId===sid){C.syncSendBtn();C.renderStory(true);}
          toast('已暂停输出');
        }else{
          ns.text='';ns.error=errStr;ns.interrupted=false;tm.content='';
          App.saveState(true);
          if(S.activeSessionId===sid){C.syncSendBtn();C.renderStory(true);}
          toast(`【${sess.title}】请求失败，报错已显示在气泡中`);
        }
      }
    }

    const engineApi={
      getRunningJob:sid=>runningGens[sid]||null,
      isSessBusy,stopStoryGen,stopAllGens,
      formatCardBase,formatCardMemories,formatCardWithMemories,getContactCardPrompt,
      parseEntries,msgPlainText,toApiMsgs,getMatchedCards,getMatchedWb,buildMessages,
      apiUrl,fetchModelsForProvider,callPhoneLLM,
      normalizeStatusFields,stripMetaAndChoices,collectPhoneMem,findOrCreateCt,
      procStoryOutput,applyRecoveredStory,runStoryGen
    };
    window.StoryEngine=engineApi;
    Object.assign(C,engineApi);
    App.stopAllGens=stopAllGens;
    App.applyRecoveredStory=applyRecoveredStory;
    if(App.wxBridge){
      App.wxBridge.callPhoneLLM=callPhoneLLM;
      App.wxBridge.getContactCardPrompt=getContactCardPrompt;
      App.wxBridge.buildMessages=buildMessages;
    }
  }

  if(window.StoryApp)initStoryEngine();
  else window.addEventListener('StoryAppReady',initStoryEngine,{once:true});
})();
