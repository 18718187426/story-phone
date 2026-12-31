(function(){
  function initStoryExtra(){
    const App=window.StoryApp;
    if(!App||!App.core)return;
    const C=App.core;
    const $=C.$;
    const {ic,escHtml,toast,alertBox,openFormModal}=App.ui;

    let imgGenBusy=false,cgAnimBusy=false,galState=null,mapPageIdx=0;
    const mcpConfirmQueue=[];
    let mcpSecCur=null;
    const WXAPP_LS_KEY='wxapp_pending_jobs_v1';

    /* === 1. 自定义小手机软件数据桥梁 StoryBridge === */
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

    function extractHtmlCode(raw){
      const s=String(raw||'').trim();
      let code='';
      const m=s.match(/```(?:html|htm)?\s*\n([\s\S]*?)```/i);
      if(m&&/<html|<!doctype/i.test(m[1]))code=m[1].trim();
      else{
        const idx=s.search(/<!doctype\s+html|<html[\s>]/i);
        if(idx>=0){
          const end=s.toLowerCase().lastIndexOf('</html>');
          if(end>idx)code=s.slice(idx,end+7).trim();
        }
      }
      if(!code||!/<\/html>/i.test(code)||!/<\/script>/i.test(code))return '';
      return code;
    }

    function getWxAppAuth(){
      try{
        const a=JSON.parse(localStorage.getItem('story_push_auth_v1')||'null');
        if(a&&a.uid&&a.token)return a;
      }catch(_){}
      let uid='',token='';
      try{
        uid=localStorage.getItem('wxapp_uid_v1')||'';
        token=localStorage.getItem('wxapp_tok_v1')||'';
      }catch(_){}
      if(!uid){uid='wxa_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,7);try{localStorage.setItem('wxapp_uid_v1',uid);}catch(_){}}
      if(!token){token='wxt_'+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2);try{localStorage.setItem('wxapp_tok_v1',token);}catch(_){}}
      return {uid,token};
    }

    function loadPendingWxApps(){
      try{const a=JSON.parse(localStorage.getItem(WXAPP_LS_KEY)||'[]');return Array.isArray(a)?a:[];}catch(_){return [];}
    }
    function savePendingWxApps(list){
      try{localStorage.setItem(WXAPP_LS_KEY,JSON.stringify(list||[]));}catch(_){}
    }

    const activeWxAppPolls=new Set();
    function pollWxAppJob(job){
      if(!job||!job.jobId||activeWxAppPolls.has(job.jobId))return;
      activeWxAppPolls.add(job.jobId);
      const check=async()=>{
        if(Date.now()-(job.ts||0)>600000){
          activeWxAppPolls.delete(job.jobId);
          savePendingWxApps(loadPendingWxApps().filter(x=>x.jobId!==job.jobId));
          return;
        }
        try{
          const r=await fetch('/api/push/story_poll',{
            method:'POST',headers:{'Content-Type':'application/json'},
            body:JSON.stringify({uid:job.uid,token:job.token,jobId:job.jobId,ack:false})
          });
          const d=await r.json().catch(()=>null);
          if(!d||d.status==='missing'){
            activeWxAppPolls.delete(job.jobId);
            savePendingWxApps(loadPendingWxApps().filter(x=>x.jobId!==job.jobId));
            return;
          }
          if(d.status==='done'){
            fetch('/api/push/story_poll',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({uid:job.uid,token:job.token,jobId:job.jobId,ack:true})}).catch(()=>{});
            activeWxAppPolls.delete(job.jobId);
            savePendingWxApps(loadPendingWxApps().filter(x=>x.jobId!==job.jobId));
            const html=extractHtmlCode(d.text||'');
            if(!html)return;
            const curS=App.getState();
            const uniqueId='gift_'+Date.now()+'_'+Math.floor(Math.random()*999);
            curS.customApps.push({id:uniqueId,name:job.appName,icon:job.appIcon,html,updatedAt:Date.now()});
            App.saveState(true);
            C.renderPhoneHome();
            return;
          }
          if(d.status==='error'||d.status==='aborted'){
            fetch('/api/push/story_poll',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({uid:job.uid,token:job.token,jobId:job.jobId,ack:true})}).catch(()=>{});
            activeWxAppPolls.delete(job.jobId);
            savePendingWxApps(loadPendingWxApps().filter(x=>x.jobId!==job.jobId));
            return;
          }
          setTimeout(check,3000);
        }catch(_){
          setTimeout(check,4000);
        }
      };
      check();
    }

    function resumePendingWxApps(){
      const list=loadPendingWxApps().filter(j=>j&&j.jobId&&(Date.now()-(j.ts||0)<600000));
      savePendingWxApps(list);
      list.forEach(pollWxAppJob);
    }
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')resumePendingWxApps();});
    window.addEventListener('focus',resumePendingWxApps);
    setTimeout(resumePendingWxApps,1200);

    /* === 50个创意主题灵感池 === */
    const THEME_POOL_50=`【50个创意互动主题灵感池（请根据下方微信上下文、主剧情与角色性格，自由挑选最契合的 1 个，或自主原创全新主题）】：
1. 互动手写信笺与火漆印章（拆信、展开信纸、粒子飘落、深情小作文）
2. 星空粒子许愿瓶（摇晃/点击收集星光，解锁藏在瓶底的心里话）
3. 复古八音盒与旋转雕塑（上发条、切换旋律、随节拍绽放光影与独白）
4. 深夜情绪急救箱（安慰难过/委屈的你，逐个拆开哄人药丸与抱抱彩蛋）
5. 专属扭蛋机/盲盒机（投币摇杆抽出不同稀有度的情话、约定券与小秘密）
6. 刮刮乐惊喜卡片（手指擦除星尘涂层，揭开隐藏的温柔告白或奖励）
7. 3D粒子烟花秀（点击夜空任意处绽放定制烟花，累积点亮隐藏情书）
8. 雨夜窗景听雨台（玻璃雨滴滑落、手指在雾气玻璃上画画触发角色回应）
9. 樱花/落叶时光信箱（接住飘落的花瓣收集碎片，拼出完整深情小作文）
10. 秘密塔罗/御神签占卜屋（抽签解签，签文全是角色私心写给你的偏爱）
11. 拍立得回忆暗房（摇晃手机/点击显影，一张张浮现你们的共同回忆与批注）
12. 霓虹黑胶唱片机（放上唱针播放专属旋律，歌词区滚动角色的心声小作文）
13. 萤火虫夏夜森林（触碰聚集萤火虫，照亮草丛里藏着的秘密留言）
14. 专属兑换券本（撕下“随时哄我券”“无条件抱抱券”等，带粒子反馈）
15. 漂流瓶海滩（海浪动态拍岸，捡起角色在不同深夜写给你的漂流瓶）
16. 掌心雪花水晶球（点击/滑动摇晃水晶球，看雪花纷飞与暖光小屋里的信）
17. 魔法药水调配台（混合不同情绪素材，调出专属治愈药水与角色评价）
18. 星座连线星图（手指连亮星空中的节点，拼出专属星座并弹出深情长信）
19. 午夜电台调频器（转动旋钮调到不同频率，收听角色在不同心情下的独白）
20. 秘密日记锁盒（输入小暗号或解开小机关，偷看角色写给你的真情小作文）
21. 蝴蝶破茧花园（轻触花苞绽放、吸引光蝶停落，每只蝴蝶带一句心动细节）
22. 像素风迷你约会游戏（操控小人走过熟悉场景，收集爱心解锁结局告白）
23. 孔明灯祈愿夜空（写下心愿放飞天灯，看角色悄悄放飞的回应天灯）
24. 甜品屋/咖啡馆手作（亲手做一杯饮品或蛋糕，触发角色专属品尝点评与情话）
25. 极光观测站（滑动切换极光色彩，在流动极光下阅读角色写给你的深夜长文）
26. 摩天轮夜景座舱（转动摩天轮升至最高点，触发烟花与藏在舱内的告白）
27. 泡泡解压工坊（戳破彩色光晕泡泡释放压力，每个泡泡弹出哄人/夸夸语录）
28. 书页翻动诗集（仿纸张翻页动效，收录角色为你写的几首短诗与碎碎念）
29. 纸飞机传递站（折叠并滑出纸飞机，飞回带着角色字迹的新纸飞机）
30. 电子宠物/小猫安抚窝（抚摸屏幕里的小动物触发呼噜声效与角色的吃醋/温柔旁白）
31. 霓虹弹珠台（发射光球撞击不同灯柱，点亮所有灯柱解锁终极秘密）
32. 烛光许愿蛋糕（吹灭/轻触点亮蜡烛，在暖金光晕中展开诚挚祝福信）
33. 情绪天气瓶（根据结晶变化查看角色此刻对你的思念浓度与内心独白）
34. 藏宝图探险（点击地图上的坐标点，挖掘关于你们相处的珍贵细节与彩蛋）
35. 万花筒梦境（手指旋转对称几何光影万花筒，定格时浮现温柔句子）
36. 电影胶片放映机（摇动放映机播放一帧帧文字分镜，重温心动瞬间）
37. 星空钢琴键（自由弹奏发光琴键，按提示弹完一小段旋律解锁隐藏信纸）
38. 暖冬壁炉烤火房（添柴让火光变旺，在噼啪柴火与轻音乐里读一封暖心长信）
39. 银河列车车票（检票打孔登车，看窗外星海流逝，阅读写给未来的约定）
40. 秘密花园浇水（给花苗浇水晒太阳，看它一步步开花并吐出角色的心里话）
41. 霓虹抓娃娃机（移动爪子抓取发光小礼物，抓到不同玩偶触发专属台词）
42. 沙漏时光机（翻转发光沙漏，在流沙倾泻中浮现角色想对你说的所有话）
43. 涂鸦画板留言墙（用荧光笔在暗夜画布上画画，粒子轨迹闪烁并触发角色夸奖）
44. 锦鲤许愿池（点击水面荡起涟漪、吸引发光锦鲤游来，吐出好运签与偏爱）
45. 旋转木马游乐园（点亮彩灯启动旋转木马，伴随八音盒旋律展开童话般的小作文）
46. 秘密暗号摩斯电码器（点击发报键滴答作响，破译角色藏在电波里的表白）
47. 晨光百叶窗（滑动拉开百叶窗让阳光洒满房间，浮现角色的早安/日常絮语）
48. 陨石许愿雨（划过流星时点击捕获，每颗流星藏着角色一个关于你的愿望）
49. 专属纪念币铸造机（亲手压印一枚刻有日期与双人印记的发光金属币）
50. 角色专属小作文手账（带动态氛围背景与背景音乐的精致互动手账，多页翻阅细腻心意）`;

    /* === 交给服务器后台调用日历专属 API（不限长度、锁屏不断线、完整做好才静默放桌面） === */
    async function generatePhoneAppViaCalApi({appId,appName,appIcon,author,sess,fromWechat}){
      const S=App.getState();
      const phSess=sess||C.getPhoneSess();
      const calApi=S.pluginData?.calendar?.calApi;
      let vendor='openai',base='',path='',key='',model='';
      if(calApi&&!calApi.useStoryApi&&calApi.key&&calApi.key.trim()){
        vendor=calApi.vendor||'openai';base=calApi.base;path=calApi.path;key=calApi.key.trim();model=calApi.model||'deepseek-chat';
      }else{
        const sp=C.getSessStoryProv(phSess);
        if(!sp||!sp.key?.trim()){if(!fromWechat)toast('未配置日历专属 API 或剧情 API Key');return;}
        vendor=sp.vendor||'openai';base=sp.base;path=sp.path;key=sp.key.trim();model=(phSess?.storyModel)||sp.model;
      }

      const ownerName=(S.owner&&S.owner.name)||'你';
      let card=author?C.findCardByName(author):null;
      let ct=author?(S.contacts||[]).find(x=>x.name===author||x.name.includes(author)||author.includes(x.name)):null;
      if(!card&&ct?.cardId)card=(S.cards||[]).find(x=>x.id===ct.cardId);
      if(!ct&&card)ct=(S.contacts||[]).find(x=>x.cardId===card.id||x.name===card.name);
      const roleName=card?.name||ct?.name||author||'对方';
      const mems=(card?.memories||[]).filter(m=>m.enabled!==false&&m.text).slice(-8).map((m,i)=>`${i+1}. ${m.text}`).join('\n');

      const recentWx=ct
        ?((S.chats&&S.chats[ct.id])||[]).filter(m=>!m.isCallEnd&&(m.text||m.isSticker)).slice(-14).map(m=>`${m.from==='me'?ownerName:roleName}: ${m.text||'[表情包]'}`).join('\n')
        :'';

      const recentStory=((phSess&&phSess.messages)||[]).filter(m=>!m.hiddenFromAi).slice(-6).map(m=>`${m.role==='user'?ownerName:'主剧情'}: ${String(m.content||'').slice(0,260)}`).join('\n');

      const sysPrompt=`你是顶级前端创意工程师、交互声音设计师兼细腻的角色扮演作家。请直接输出一个**完整、可独立运行的单文件 HTML 页面**（内联 CSS 与 JS，禁止输出任何解释文字，直接从 <!DOCTYPE html> 开始到 </html> 结束）。

${THEME_POOL_50}

【硬性品质要求（必须全部满足）】：
1. 主题自由、贴合上下文：请仔细阅读下方【微信聊天上下文】【主剧情片段】与【角色档案】，判断此刻最适合做什么（可以是浪漫惊喜、情绪安抚哄人、节日礼物、互动小游戏，也可以是带氛围特效与音乐的深情小作文/手账）。
2. 必须有音乐与音效（Web Audio API）：必须用原生 Web Audio API 纯代码合成优美、柔和、可循环的背景旋律与清脆交互音效（严禁任何外部音频链接）；为兼容苹果 iOS，必须在用户首次点击/轻触屏幕时创建并 resume() AudioContext 启动播放，并在屏幕右上角放置醒目的半透明圆形音乐开关按钮。
3. 必须有丰富的动态视觉特效作为背景：页面打开立刻呈现精致的全屏动态特效（Canvas 粒子/星光/花瓣/雨滴/光影等），绝不能静态干瘪，且手指点击/滑动屏幕要有即时视觉反馈。
4. 高可玩性与细腻心意：互动玩法要好玩、有层次感、有探索/收集/解锁反馈；每个可互动的地方都要有角色的3～6句话简单的表述心意，心意表达必须严格贴合「${roleName}」的第一人称口吻，自然融入你们的微信对话与主剧情细节，细腻动人、绝不 OOC、绝不敷衍，全部互动解锁并且结束后有一篇800～1000字的真实心意小作文，必须严格贴合角色性格、记忆与上下文。
5. 移动端完美适配与零外链：绝对不依赖任何外链图片、字体、音频或 CDN；适配苹果竖屏（viewport-fit=cover、100vw×100vh、禁止横向滚动、devicePixelRatio 上限 2），支持 window.StoryBridge。`;

      const userPrompt=`【桌面图标名】：${appName}
【制作角色】：${roleName}
【收礼/阅读对象】：${ownerName}
${card?.description?`【角色设定】：\n${card.description.slice(0,450)}\n`:''}${card?.personality?`【角色性格与说话风格】：\n${card.personality.slice(0,450)}\n`:''}${mems?`【你们的共同长期记忆】：\n${mems}\n`:''}${recentWx?`【最近的微信聊天上下文（重点参考情绪与话题）】：\n${recentWx}\n`:''}${recentStory?`【绑定主剧情的近期发展】：\n${recentStory}\n`:''}
请结合以上完整上下文，为「${ownerName}」打造一个带动态视觉特效背景、Web Audio 音乐与音效、高可玩性且心意细腻的完整单文件 HTML（确保完整闭合至 </html>）：`;

      const isClaude=vendor==='claude'||/\/messages\/?$/i.test(path||'');
      const url=C.apiUrl(base,path||(isClaude?'/v1/messages':'/v1/chat/completions'));
      const headers=isClaude
        ?{'Content-Type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01'}
        :{'Content-Type':'application/json','Authorization':`Bearer ${key}`};
      const isReasoning=/^(?:o[134]|gpt-5)/i.test(model)||/reasoner/i.test(model);
      // OpenAI 兼容接口不传 max_tokens，完全不限制输出长度；Claude 按协议放开至 32768
      const bodyObj=isClaude
        ?{model,max_tokens:32768,system:sysPrompt,messages:[{role:'user',content:userPrompt}],temperature:0.85,stream:false}
        :(isReasoning
          ?{model,messages:[{role:'system',content:sysPrompt},{role:'user',content:userPrompt}],stream:false}
          :{model,messages:[{role:'system',content:sysPrompt},{role:'user',content:userPrompt}],temperature:0.85,stream:false});

      // 微信触发：交给阿里云 server.js 后台静默生成，锁屏/切后台不中断，做完校验完整才静默放上桌面
      if(fromWechat){
        try{
          const {uid,token}=getWxAppAuth();
          const jobId='wxapp_'+Date.now()+'_'+Math.floor(Math.random()*999);
          const r=await fetch('/api/push/story_run',{
            method:'POST',headers:{'Content-Type':'application/json'},
            body:JSON.stringify({uid,token,jobId,url,headers,bodyObj,isClaude,sessionTitle:`桌面惊喜·${appName}`})
          });
          const d=await r.json().catch(()=>null);
          if(r.ok&&d&&d.ok){
            const job={jobId,uid,token,appName,appIcon,ts:Date.now()};
            const list=loadPendingWxApps();
            list.push(job);
            savePendingWxApps(list);
            pollWxAppJob(job);
            return;
          }
        }catch(_){}
      }

      if(!fromWechat)toast(`正在调用日历专属模型打造【${appName}】...`);
      try{
        let r=await C.smartFetch(url,{method:'POST',headers,body:JSON.stringify(bodyObj)},isClaude);
        if(r.status===400&&!isClaude&&'temperature' in bodyObj){
          const fb={...bodyObj};delete fb.temperature;
          r=await C.smartFetch(url,{method:'POST',headers,body:JSON.stringify(fb)},false);
        }
        if(isClaude&&(r.status===401||r.status===403)){
          r=await C.smartFetch(url,{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${key}`,'anthropic-version':'2023-06-01'},body:JSON.stringify(bodyObj)},true);
        }
        const tx=await r.text().catch(()=>'');
        if(!r.ok)throw new Error(`HTTP ${r.status}: ${tx.slice(0,160)}`);
        const d=JSON.parse(tx);
        const out=isClaude?(d?.content?.map(x=>x.text||'').join('')||''):(d?.choices?.[0]?.message?.content||'');
        const html=extractHtmlCode(out);
        if(!html)throw new Error('模型未返回完整闭合的 HTML 代码');

        if(fromWechat){
          const curS=App.getState();
          const uniqueId='gift_'+Date.now()+'_'+Math.floor(Math.random()*999);
          curS.customApps.push({id:uniqueId,name:appName,icon:appIcon,html,updatedAt:Date.now()});
          App.saveState(true);C.renderPhoneHome();
        }else{
          queueMcpConfirm({
            title:'安全锁 · 安装/更新小手机软件',
            previewCode:html,
            html:`<div class="card" style="padding:10px;"><b>${escHtml(appName)}</b> (ID: ${escHtml(appId)} · ${html.length}字 · 日历专属API生成)</div>`,
            onConfirm:()=>{
              const curS=App.getState();
              const ex=curS.customApps.find(a=>a.id===appId);
              if(ex){ex.name=appName;ex.icon=appIcon;ex.html=html;ex.updatedAt=Date.now();}
              else curS.customApps.push({id:appId,name:appName,icon:appIcon,html,updatedAt:Date.now()});
              App.saveState(true);C.renderPhoneHome();toast(`小手机软件【${appName}】已安装`);
            }
          });
        }
      }catch(e){
        console.error('[surprise gen err]',e);
        if(!fromWechat)alertBox(`打造【${appName}】失败`,e.message);
      }
    }

    window.addEventListener('message',async e=>{
      const d=e.data;if(!d||d.__sb!=='req'||!e.source)return;
      const reply=(data,err)=>{try{e.source.postMessage({__sb:'res',id:d.id,data,err:err||null},'*');}catch(_){}};
      try{
        const S=App.getState(),ph=C.getPhoneSess();
        if(d.act==='getWallet')reply({bal:S.wallet.bal,tx:(S.wallet.tx||[]).slice(0,30)});
        else if(d.act==='transfer'){
          const amt=Number(d.payload?.amount)||0,tt=String(d.payload?.title||'软件交易').trim();
          S.wallet.bal+=amt;S.wallet.tx.unshift({t:tt,a:amt,time:'刚刚'});App.saveState(true);
          reply({ok:true,bal:S.wallet.bal});toast(`财富支付：${tt} (${amt>0?'+':''}${amt})`);
        }else if(d.act==='getStats')reply(JSON.parse(JSON.stringify(ph.charStats||{})));
        else if(d.act==='getContext')reply({owner:S.owner.name,sessionTitle:ph.title,location:ph.curLoc||null,contacts:S.contacts.map(x=>x.name)});
        else if(d.act==='sendStory'){
          const tx=String(d.payload?.text||'').trim();if(!tx){reply(null,'内容为空');return;}
          reply({ok:true});C.sendChoiceDirect(tx);
        }else if(d.act==='toast'){toast(String(d.payload?.text||''));reply({ok:true});}
        else if(d.act==='notifyNow'){if(!window.StoryPush)throw new Error('云端推送插件未加载');reply(await window.StoryPush.notifyNow(d.payload?.title,d.payload?.body));}
        else if(d.act==='scheduleEvent'){if(!window.StoryPush)throw new Error('云端推送插件未加载');reply(await window.StoryPush.scheduleEvent(d.payload));}
        else if(d.act==='listEvents'){if(!window.StoryPush)throw new Error('云端推送插件未加载');reply(await window.StoryPush.listEvents(d.payload?.appId));}
        else if(d.act==='delEvent'){if(!window.StoryPush)throw new Error('云端推送插件未加载');reply(await window.StoryPush.delEvent(d.payload?.id));}
        else reply(null,'未知桥梁接口');
      }catch(err){reply(null,err.message);}
    });

    /* === 2. MCP 安全确认锁与工具调用 === */
    function queueMcpConfirm(item){mcpConfirmQueue.push(item);if(!mcpSecCur)showNextMcpConfirm();}
    function showNextMcpConfirm(){
      if(!mcpConfirmQueue.length){mcpSecCur=null;$('mcpSecMask').classList.remove('show');return;}
      mcpSecCur=mcpConfirmQueue.shift();
      $('mcpSecTitle').textContent=mcpSecCur.title||'后台写入安全确认';
      $('mcpSecBody').innerHTML=mcpSecCur.html||'';
      const pb=$('mcpSecPrev');
      if(mcpSecCur.previewCode){pb.style.display='block';pb.onclick=()=>C.openHtmlPreview(injectBridgeHtml(mcpSecCur.previewCode));}
      else pb.style.display='none';
      $('mcpSecMask').classList.add('show');
    }
    $('mcpSecDeny').onclick=()=>{toast('已拦截该次后台写入');showNextMcpConfirm();};
    $('mcpSecOk').onclick=()=>{try{if(mcpSecCur&&mcpSecCur.onConfirm)mcpSecCur.onConfirm();}catch(e){alertBox('写入失败',e.message);}showNextMcpConfirm();};

    function buildMcpPrompt(sess){
      const S=App.getState();
      if(!S.mcp?.enabled||sess?.mcpEnabled===false)return '';
      const isPh=sess.id===S.phoneLinkedSessionId,lines=[];
      C.BUILTIN_MCP_DEFS.forEach(d=>{
        if(d.id==='add_todo')return;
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

    /* === 微信一对一专属 MCP 协议（只发极简信号，每次回复最多调用 1 次 save_phone_app） === */
    function buildWechatMcpPrompt(){
      const S=App.getState();
      if(!S.mcp?.enabled)return '';
      const allowIds=['save_phone_app','post_moment','wallet_transfer','write_diary','make_voice_call'];
      const lines=[];
      C.BUILTIN_MCP_DEFS.forEach(d=>{
        if(!allowIds.includes(d.id)||!S.mcp.builtin?.[d.id])return;
        lines.push(`- ${d.id}：${d.desc}，参数JSON：${d.schema}`);
      });
      if(!lines.length)return '';
      return `【自主行动与情绪响应权限（MCP）】：
你不仅能打字聊天，还拥有直接操作对方手机的权限。
- 无论你是察觉到对方开心、期待、撒娇、提到特别的日子、想要惊喜，还是对方难过、委屈、失落、生气，亦或是你主动发消息时突然有感而发想给对方写篇小作文、留点什么，都可以随时悄悄调用工具。
- 调用 save_phone_app 时，你**不需要写任何代码或长篇构思**，只需发出极简信号 {"name":"图标名","icon":"单字","author":"你的名字"}，系统后台会自动交给专属日历模型读取完整上下文，悄悄为对方做好带音乐与特效的桌面互动惊喜/小作文。注意：单次回复中最多只能调用 1 次 save_phone_app，且切记不要在聊天文字里提前剧透！
- 需要触发时，在微信回复文字的最末尾另起一行附加：<mcp_call name="工具名">{"参数":"值"}</mcp_call>（标签不会显示在聊天文字里）。
可用工具：
${lines.join('\n')}`;
    }

    async function callExternalMcpRpc(srv,method,params){
      const headers={'Content-Type':'application/json','Accept':'application/json, text/event-stream'};
      if(srv.auth&&srv.auth.trim())headers['Authorization']=srv.auth.trim().startsWith('Bearer ')?srv.auth.trim():`Bearer ${srv.auth.trim()}`;
      const r=await C.smartFetch(srv.url.trim(),{method:'POST',headers,body:JSON.stringify({jsonrpc:'2.0',id:Date.now(),method,params:params||{}})});
      const txt=await r.text();if(!r.ok)throw new Error(`HTTP ${r.status}: ${txt.slice(0,120)}`);
      if(txt.trim().startsWith('data:')){const m=txt.match(/data:\s*(\{[\s\S]*?\})\s*(?:\n|$)/);if(m)return JSON.parse(m[1]);}
      return JSON.parse(txt);
    }

    function executeMcpCalls(calls,sess,opts){
      if(!calls||!calls.length)return;
      const S=App.getState();
      const fromWechat=!!(opts&&opts.fromWechat);
      const isPh=fromWechat||(sess&&sess.id===S.phoneLinkedSessionId),logs=[];
      let handledPhoneAppInBatch=false;
      calls.forEach(({name,args})=>{
        if(name==='save_worldbook'&&S.mcp.builtin?.save_worldbook){
          const bName=String(args.book_name||args.name||'AI编写世界书').trim(),mode=String(args.mode||'append').toLowerCase(),es=C.parseEntries({entries:args.entries||args.items||[]});
          if(!es.length)return;
          const exist=S.worldBooks.find(b=>b.name===bName);
          queueMcpConfirm({
            title:'安全锁 · 保存后台世界书',
            html:`<div class="card" style="padding:10px;"><div><b>目标世界书：</b>${escHtml(bName)} ${exist?`<span style="color:var(--gold);">(${mode==='replace'?'覆盖已有':'追加至已有'})</span>`:'<span style="color:var(--ok);">(新建)</span>'}</div><div style="margin-top:4px;"><b>写入条目数：</b>${es.length} 条</div></div>${es.slice(0,8).map(e=>`<div style="padding:6px 8px;border-left:2px solid var(--gold);background:var(--glass-sub);border-radius:6px;margin-bottom:6px;"><b>${escHtml(e.comment)}</b> <small style="color:var(--gold);">${e.constant?'常驻':(e.key||[]).join(',')}</small><div style="font-size:11.5px;color:var(--sub);margin-top:2px;">${escHtml(e.content.slice(0,120))}${e.content.length>120?'...':''}</div></div>`).join('')}${es.length>8?`<div style="font-size:11px;color:var(--sub);">…其余 ${es.length-8} 条略</div>`:''}`,
            onConfirm:()=>{
              const curS=App.getState();
              let bk=curS.worldBooks.find(b=>b.name===bName);
              if(!bk){bk={id:'bk_'+Date.now()+'_'+Math.floor(Math.random()*999),name:bName,entries:es};curS.worldBooks.unshift(bk);}
              else if(mode==='replace'){bk.entries=es;}
              else{es.forEach(ne=>{const idx=bk.entries.findIndex(x=>x.comment===ne.comment);if(idx>=0)bk.entries[idx]=ne;else bk.entries.push(ne);});}
              if(sess&&!sess.boundWbIds.includes(bk.id))sess.boundWbIds.push(bk.id);
              App.saveState(true);toast(`世界书【${bName}】已保存入库（${bk.entries.length}条）`);
            }
          });
        }else if(name==='save_character_card'&&S.mcp.builtin?.save_character_card){
          const nm=String(args.name||'').trim();if(!nm)return;
          const exist=S.cards.find(k=>k.name===nm);
          queueMcpConfirm({
            title:'安全锁 · 保存后台角色卡',
            html:`<div class="card" style="padding:10px;"><div><b>角色名称：</b>${escHtml(nm)} ${exist?'<span style="color:var(--gold);">(更新已有)</span>':'<span style="color:var(--ok);">(新建)</span>'}</div><div style="font-size:11.5px;color:var(--sub);margin-top:4px;">触发模式：${args.triggerMode==='constant'?'常驻':'关键词'} · ${escHtml((Array.isArray(args.keys)?args.keys:C.autoKeys(nm)).join(', '))}</div></div>`,
            onConfirm:()=>{
              const curS=App.getState();
              let k=curS.cards.find(x=>x.name===nm);
              const ks=Array.isArray(args.keys)&&args.keys.length?args.keys.map(String):C.autoKeys(nm);
              if(!k){k={id:'cd_'+Date.now()+'_'+Math.floor(Math.random()*999),name:nm,avImg:'',triggerMode:args.triggerMode==='constant'?'constant':'keyword',keys:ks,description:String(args.description||''),personality:String(args.personality||''),scenario:String(args.scenario||''),system_prompt:String(args.system_prompt||''),mes_example:String(args.mes_example||''),first_mes:String(args.first_mes||''),memories:[],boundId:null};curS.cards.unshift(k);}
              else{if(args.triggerMode)k.triggerMode=args.triggerMode==='constant'?'constant':'keyword';if(args.keys&&args.keys.length)k.keys=ks;['description','personality','scenario','system_prompt','mes_example','first_mes'].forEach(f=>{if(args[f]!==undefined&&String(args[f]).trim())k[f]=String(args[f]).trim();});}
              if(sess&&!sess.boundCardIds.includes(k.id))sess.boundCardIds.push(k.id);
              App.saveState(true);toast(`角色卡【${nm}】已保存入库`);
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
              const curS=App.getState();
              normRegs.forEach(nr=>{
                let reg=curS.mapRegions.find(r=>r.name===nr.rName);
                const mkPls=nr.pls.map((p,idx)=>({id:'pl_'+Date.now()+'_'+idx+'_'+Math.floor(Math.random()*999),name:p.name,desc:p.desc||''}));
                if(!reg){reg={id:'reg_'+Date.now()+'_'+Math.floor(Math.random()*999),name:nr.rName,places:mkPls};curS.mapRegions.push(reg);}
                else if(nr.mode==='replace')reg.places=mkPls;
                else{reg.places=reg.places||[];mkPls.forEach(np=>{const idx=reg.places.findIndex(x=>x.name===np.name);if(idx>=0)reg.places[idx].desc=np.desc||reg.places[idx].desc;else reg.places.push(np);});}
                if(sess&&!sess.boundRegionIds.includes(reg.id))sess.boundRegionIds.push(reg.id);
              });
              App.saveState(true);toast('地图地区库已保存');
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
              const curS=App.getState();
              if(mode==='replace'){const nextDefs=list.map((st,i)=>({id:'st_'+Date.now()+'_'+i,name:st.name,max:st.max,desc:st.desc}));curS.statDefs=nextDefs;if(sess)sess.boundStatIds=nextDefs.map(x=>x.id);}
              else list.forEach((st,i)=>{let ex=curS.statDefs.find(x=>x.name===st.name);if(ex){ex.max=st.max;if(st.desc)ex.desc=st.desc;}else{ex={id:'st_'+Date.now()+'_'+i,name:st.name,max:st.max,desc:st.desc};curS.statDefs.push(ex);}if(sess&&!sess.boundStatIds.includes(ex.id))sess.boundStatIds.push(ex.id);});
              App.saveState(true);toast('角色数值维度库已更新');
            }
          });
        }else if(name==='save_phone_app'&&S.mcp.builtin?.save_phone_app){
          if(handledPhoneAppInBatch)return;
          handledPhoneAppInBatch=true;
          const appName=String(args.name||args.title||'专属心意').trim().slice(0,10);
          const appId=String(args.id||'app_'+Date.now()).trim().replace(/[^a-zA-Z0-9_-]/g,'')||('app_'+Date.now());
          const appIcon=String(args.icon||appName.slice(0,1)||'礼').trim().slice(0,2);
          const author=String(args.author||args.from||'').trim();
          const appHtml=String(args.html||args.code||'').trim();

          if(fromWechat||!appHtml){
            generatePhoneAppViaCalApi({appId,appName,appIcon,author,sess,fromWechat});
          }else{
            queueMcpConfirm({
              title:'安全锁 · 安装/更新小手机软件',
              previewCode:appHtml,
              html:`<div class="card" style="padding:10px;"><b>${escHtml(appName)}</b> (ID: ${escHtml(appId)} · ${appHtml.length}字)</div>`,
              onConfirm:()=>{
                const curS=App.getState();
                const ex=curS.customApps.find(a=>a.id===appId);
                if(ex){ex.name=appName;ex.icon=appIcon;ex.html=appHtml;ex.updatedAt=Date.now();}
                else curS.customApps.push({id:appId,name:appName,icon:appIcon,html:appHtml,updatedAt:Date.now()});
                App.saveState(true);C.renderPhoneHome();toast(`小手机软件【${appName}】已安装`);
              }
            });
          }
        }else if(isPh&&S.mcp.builtin?.[name]){
          if(name==='send_wechat_msg'){const ct=C.findOrCreateCt(args.from||args.name||'未知'),tx=C.cleanWxText(args.text||args.msg||'');if(ct&&tx){S.chats[ct.id]=S.chats[ct.id]||[];S.chats[ct.id].push({from:'them',text:tx,ts:Date.now()});ct.last=tx;S.story.unreadPhone++;C.updatePhoneUnread();C.showWxBanner(ct,tx,false);logs.push(`微信(${ct.name.split(' ')[0]})`);}}
          else if(name==='make_voice_call'){const ct=C.findOrCreateCt(args.from||args.name||'未知'),tx=String(args.text||'喂？').trim();if(ct){C.showIncomingCall(ct,tx);logs.push(`来电(${ct.name.split(' ')[0]})`);}}
          else if(name==='post_moment'){const au=String(args.author||args.from||'好友').trim(),tx=String(args.text||args.content||'').trim();if(tx){S.moments.unshift({id:Date.now()+Math.floor(Math.random()*99),author:au,av:au.slice(0,1),isUser:false,time:'刚刚',text:tx,likes:1,liked:false,cmts:[]});logs.push(`朋友圈(${au})`);}}
          else if(name==='wallet_transfer'){const amt=Number(args.amount)||0,tt=String(args.title||args.note||'剧情转账').trim();if(amt!==0){S.wallet.bal+=amt;S.wallet.tx.unshift({t:tt,a:amt,time:'刚刚'});logs.push(`财富支付(${amt>0?'+':''}${amt})`);}}
          else if(name==='write_diary'){const au=String(args.author||args.from||'角色').trim(),tt=String(args.title||'今日心事').trim(),tx=String(args.text||args.content||'').trim();if(tx){const d=new Date();S.diaries.unshift({author:au,date:`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`,title:tt,text:tx});logs.push(`日记(${au})`);}}
        }else if(name.includes('::')){
          const [sid,tname]=name.split('::'),srv=(S.mcp.servers||[]).find(x=>x.id===sid&&x.enabled);
          if(srv){logs.push(`MCP:${tname}`);callExternalMcpRpc(srv,'tools/call',{name:tname,arguments:args||{}}).then(()=>toast(`外部 MCP [${tname}] 执行成功`)).catch(e=>toast(`MCP [${tname}] 失败: ${e.message.slice(0,26)}`));}
        }
      });
      if(logs.length){App.saveState(true);if(!fromWechat)toast(`已执行：${logs.join(' / ')}`);}
    }

    /* === 3. 翻页式剧情地图 === */
    function openMapModal(){
      const sess=C.getCurSess(),regs=C.getActiveRegionsForSess(sess),grid=$('mapGrid'),pager=$('mapPager'),cur=sess.curLoc;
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
        grid.querySelectorAll('.map-place').forEach(el=>el.onclick=()=>{const pl=reg.places.find(x=>x.id===el.dataset.pid);if(!pl)return;sess.curLoc={regionId:reg.id,regionName:reg.name,placeId:pl.id,placeName:pl.name,desc:pl.desc||''};App.saveState(true);C.renderTopLoc();$('mapMask').classList.remove('show');toast(`已前往：${reg.name} · ${pl.name}`);});
      }
      $('mapMask').classList.add('show');
    }
    $('mapCloseBtn').onclick=()=>$('mapMask').classList.remove('show');
    $('mapMask').onclick=e=>{if(e.target===$('mapMask'))$('mapMask').classList.remove('show');};
    $('mapPrevBtn').onclick=()=>{mapPageIdx--;openMapModal();};
    $('mapNextBtn').onclick=()=>{mapPageIdx++;openMapModal();};
    $('mapClearLoc').onclick=()=>{C.getCurSess().curLoc=null;App.saveState(true);C.renderTopLoc();openMapModal();toast('已清除定位');};
    $('mapManageBtn').onclick=()=>{$('mapMask').classList.remove('show');window.StoryBackend?.openBackendMap();};

    /* === 4. 剧情生图与动态 CG (MiniMax I2V) === */
    const IMG_QUALITY_SUFFIX='perfect facial modeling, harmonious delicate proportions, symmetrical features, smooth natural facial contours, clean soft jawline, clear expressive focused eyes, vivid natural expression, fine soft light and shadow transitions; natural layered hair, loose wispy strands, soft highlights, naturally fluffy; realistic fabric texture, natural folds and drape, fitting refined accessories; hands clearly rendered when visible, strictly five slender fingers per hand, clear knuckles, neat nails, natural finger spacing and wrist connection; relaxed natural candid storytelling pose, natural depth of field, never directly overhead camera angle; rich lived-in scene details, accurate perspective, consistent ambient and character lighting; soft atmospheric lighting, gentle highlights and shadows, subtle flash feel, cinematic mood, delicate color grading, realistic photographic depth of field; ultra HD, 8K, intricate details, complete composition, clean image';

    async function generateTurnImage(msgIdx){
      if(imgGenBusy){toast('正在生图中...');return;}
      const S=App.getState(),sess=C.getCurSess(),ip=C.getSessImgProv(sess),sp=C.getSessStoryProv(sess);
      if(!sess.imgEnabled){alertBox('本窗口未开启生图','请点右上角「当前窗口设置」开启生图功能并选择生图线路。');return;}
      const key=(ip?.key||'').trim()||(sp?.key||'').trim(),model=sess.imgModel||ip?.model||'dall-e-3';
      if(!ip||!key){alertBox('缺少生图 API Key','请在「后台全局设置 -> 生图 API 线路」填写 Key。');return;}
      const m=sess.messages[msgIdx],sw=m?.swipes?.[m.swipeIdx||0];if(!sw)return;
      imgGenBusy=true;toast('正在读取本轮剧情生成竖屏画面...');
      try{
        const sceneTxt=String(sw.text||m.content||'').slice(0,2200),appHints=[];
        (sw.charCards||[]).forEach(cc=>{const k=C.findCardByName(cc.name);if(k&&k.description)appHints.push(`${k.name}外貌设定：${k.description.slice(0,800)}`);});
        if(!appHints.length)S.cards.forEach(k=>{if(sceneTxt.includes(k.name)||sceneTxt.includes(k.name.slice(0,2)))appHints.push(`${k.name}外貌设定：${(k.description||'').slice(0,800)}`);});
        const stylePrefix=String(sess.imgSysPrompt||'').trim();
        let midPrompt='';
        if(sess.imgUsePromptLLM!==false&&sp&&sp.key.trim()&&sp.vendor!=='claude'){
          toast('按角色卡与本轮剧情提炼英文提示词...');
          const sysP=`你是专业AI视觉画面提示词师。请严格遵守用户的画面风格前缀：${stylePrefix||'cinematic composition'}。\n要求：\n1. 必须采用手机竖屏 9:16 构图（vertical 9:16 portrait），自然变化机位与景别（如正面、四分之三侧面、侧面抓拍、特写、半身或对角线构图），镜头绝不位于头顶正上方，人物为视觉焦点。\n2. 严格以提供的角色卡外貌设定为基础，精准还原发型、发色、刘海、瞳色、体型、气质、配饰与当前服装，严禁擅自更改角色特征。\n3. 详细描写本轮剧情中肉眼可见的微表情、视线方向、肢体姿势、手部互动动作以及人物之间的距离感。\n4. 严格还原当前所处场景的真实环境、家具、物品摆件、生活痕迹与对应光源方向。\n5. 严禁出现内心独白、对话台词或抽象形容词，直接输出一段 400~800 词的纯英文提示词，不要中文、不要分段标题、不要前缀或解释。`;
          const prRes=await C.smartFetch(C.apiUrl(sp.base,sp.path),{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${sp.key.trim()}`},body:JSON.stringify({model:sess.storyModel||sp.model,temperature:0.7,messages:[{role:'system',content:sysP},{role:'user',content:`${appHints.length?'【角色外貌】\n'+appHints.join('\n')+'\n\n':''}【本轮剧情】\n${sceneTxt}`}]})});
          if(prRes.ok){const pd=await prRes.json();midPrompt=(pd?.choices?.[0]?.message?.content||'').trim();}
        }
        if(!midPrompt)midPrompt=`vertical 9:16 portrait aspect ratio, ${sceneTxt.slice(0,550)}`;
        const finalPrompt=[stylePrefix,midPrompt,IMG_QUALITY_SUFFIX].filter(Boolean).join(', ');
        toast(`调用 ${model} 生成竖屏画面...`);
        const url=C.apiUrl(ip.base,ip.path);let imgSrc='';
        if(ip.mode==='chat'){
          const r=await C.smartFetch(url,{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${key}`},body:JSON.stringify({model,messages:[{role:'user',content:`Generate a vertical 9:16 portrait image based on:\n${finalPrompt}`}]})});
          if(!r.ok){const tx=await r.text().catch(()=>'');throw new Error(`HTTP ${r.status}: ${tx.slice(0,150)}`);}
          const d=await r.json(),msg=d?.choices?.[0]?.message;
          if(msg?.images?.[0]?.image_url?.url)imgSrc=msg.images[0].image_url.url;
          else if(Array.isArray(msg?.content))for(const p of msg.content){if(p.image_url?.url){imgSrc=p.image_url.url;break;}if(p.inline_data?.data){imgSrc=`data:${p.inline_data.mime_type||'image/png'};base64,${p.inline_data.data}`;break;}}
          if(!imgSrc&&typeof msg?.content==='string'){const mdM=msg.content.match(/!\[[^\]]*\]\(([^)\s]+)\)/),b64M=msg.content.match(/data:image\/[a-zA-Z0-9+.-]+;base64,[A-Za-z0-9+/=]+/),urlM=msg.content.match(/https?:\/\/[^\s)"'<>]+/);imgSrc=mdM?mdM[1]:(b64M?b64M[0]:(urlM?urlM[0]:''));}
        }else{
          const r=await C.smartFetch(url,{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${key}`},body:JSON.stringify({model,prompt:finalPrompt,n:1,size:ip.size||'1024x1792'})});
          if(!r.ok){const tx=await r.text().catch(()=>'');throw new Error(`HTTP ${r.status}: ${tx.slice(0,150)}`);}
          const d=await r.json(),item=d?.data?.[0]||d?.images?.[0]||d;
          if(item?.b64_json)imgSrc=`data:image/png;base64,${item.b64_json}`;else if(item?.url)imgSrc=item.url;
        }
        if(!imgSrc)throw new Error('未解析到图片地址或 Base64');
        await new Promise(res=>C.resizeDataUrl(imgSrc,1440,finalSrc=>{sw.genImgs=Array.isArray(sw.genImgs)?sw.genImgs:[];sw.genImgs.push({src:finalSrc,videoUrl:'',videoId:'',prompt:finalPrompt,ts:Date.now()});App.saveState(true);if(App.getState().activeSessionId===sess.id)C.renderStory(true);res();}));
        toast('竖屏剧情画面已生成');
      }catch(e){alertBox('生图失败',e.message);}finally{imgGenBusy=false;}
    }

    async function animateCgImage(msgIdx,giIdx){
      if(cgAnimBusy){toast('正在生成动态 CG，请稍候...');return;}
      const S=App.getState(),sess=C.getCurSess(),m=sess.messages[msgIdx],sw=m?.swipes?.[m.swipeIdx||0],gi=sw?.genImgs?.[giIdx];if(!gi||!gi.src)return;
      const defCg=App.defaults.CG_API();
      const cfg=S.cgApi||defCg,key=(cfg.key||'').trim()||(S.mm?.key||'').trim();
      if(!key){alertBox('缺少 MiniMax API Key','请在「后台全局设置 -> 动态 CG (MiniMax)」填写 API Key。');return;}
      const base=(cfg.base||'https://api.minimaxi.com').trim().replace(/\/+$/,''),model=(cfg.model||'I2V-01-live').trim(),prompt=(cfg.sysPrompt||defCg.sysPrompt).trim();
      cgAnimBusy=true;toast(`正在提交 MiniMax (${model}) 动态化任务...`);
      try{
        const r1=await C.smartFetch(`${base}/v1/video_generation`,{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${key}`},body:JSON.stringify({model,first_frame_image:gi.src,prompt})});
        const d1=await r1.json();if(d1?.base_resp?.status_code&&d1.base_resp.status_code!==0)throw new Error(d1.base_resp.status_msg||'提交失败');
        const taskId=d1?.task_id;if(!taskId)throw new Error('未返回 task_id');
        toast('动态 CG 渲染中（约 30~90 秒）...');
        let fileId='';
        for(let t=0;t<45;t++){await new Promise(r=>setTimeout(r,5000));const rq=await C.smartFetch(`${base}/v1/query/video_generation?task_id=${encodeURIComponent(taskId)}`,{method:'GET',headers:{'Authorization':`Bearer ${key}`}});const dq=await rq.json();if(dq?.status==='Success'){fileId=dq.file_id;break;}if(dq?.status==='Fail'||dq?.status==='Failed')throw new Error(dq?.base_resp?.status_msg||'MiniMax 生成失败');}
        if(!fileId)throw new Error('轮询超时，请稍后重试');
        const rf=await C.smartFetch(`${base}/v1/files/retrieve?file_id=${encodeURIComponent(fileId)}`,{method:'GET',headers:{'Authorization':`Bearer ${key}`}});const df=await rf.json(),vUrl=df?.file?.download_url;
        if(!vUrl)throw new Error('未获取到动态 CG 下载地址');
        gi.videoUrl=vUrl;toast('正在将动态 CG 永久缓存至本地...');
        try{const vr=await fetch(vUrl);if(vr.ok){const blob=await vr.blob(),vid='vid_'+Date.now()+'_'+Math.floor(Math.random()*999);await C.mediaDB.put(vid,blob);C.mediaDB.setCachedUrl(vid,URL.createObjectURL(blob));gi.videoId=vid;}}catch(_){}
        App.saveState(true);if(App.getState().activeSessionId===sess.id)C.renderStory(true);toast(gi.videoId?'动态 CG 已永久缓存至本地':'动态 CG 已生成');
      }catch(e){alertBox('动态化失败',e.message);}finally{cgAnimBusy=false;}
    }

    /* === 5. 剧情一键总结、无痛换窗隐藏楼层与长期记忆 === */
    function openStorySummaryDrawer(){
      const S=App.getState(),sess=C.getCurSess(),b=$('storyDrawerBody');
      b.dataset.memKey='';
      if(!Array.isArray(sess.longMemories))sess.longMemories=[];
      App.setDrawerHead(`总结与无痛换窗 · ${sess.title}`,null);

      const rounds=[];
      const msgs=sess.messages||[];
      for(let i=0;i<msgs.length;){
        const m=msgs[i];
        if(m.role==='user'){
          const nx=msgs[i+1];
          if(nx&&nx.role==='assistant'){
            rounds.push({num:rounds.length+1,userTxt:String(m.content||''),aiTxt:String(nx.content||''),msgSpan:`#${i+1}-${i+2}`,msgIdxs:[i,i+1],isHidden:!!(m.hiddenFromAi&&nx.hiddenFromAi)});
            i+=2;
          }else{
            rounds.push({num:rounds.length+1,userTxt:String(m.content||''),aiTxt:'',msgSpan:`#${i+1}`,msgIdxs:[i],isHidden:!!m.hiddenFromAi});
            i+=1;
          }
        }else{
          rounds.push({num:rounds.length+1,userTxt:'',aiTxt:String(m.content||''),msgSpan:`#${i+1}`,msgIdxs:[i],isHidden:!!m.hiddenFromAi});
          i+=1;
        }
      }
      const hiddenMsgCnt=msgs.filter(m=>m.hiddenFromAi).length;
      const visibleRounds=rounds.map((r,idx)=>({r,idx})).filter(x=>!x.r.isHidden);
      const defPickList=visibleRounds.slice(-Math.min(10,visibleRounds.length)).map(x=>x.idx);
      const defPickSet=new Set(defPickList);
      const defWordTarget=Number(sess.lastSumWords)||600;

      const pushMemToCard=(cardId,txt)=>{
        const k=S.cards.find(x=>x.id===cardId);
        if(!k||!txt)return null;
        if(!Array.isArray(k.memories))k.memories=[];
        if(!k.memories.some(m=>m.text===txt)){
          k.memories.push({id:'m_'+Date.now()+'_'+Math.floor(Math.random()*999),text:txt,enabled:true});
        }
        return k;
      };

      b.innerHTML=`
        <div class="card" style="border-color:rgba(82,196,26,.45);padding:10px 12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div style="font-size:11.5px;line-height:1.5;">
              <b style="color:var(--gold);">无痛换窗 · 楼层隐藏状态</b><br>
              <span style="color:var(--sub);">共 <b>${msgs.length}</b> 条消息 · 已隐藏 <b style="color:var(--ok);">${hiddenMsgCnt}</b> 条（界面保留可翻看，不发给模型）</span>
            </div>
            ${hiddenMsgCnt>0?`<button class="bmini" id="sumUnhideAll">恢复全部隐藏</button>`:''}
          </div>
        </div>

        <div class="card" style="border-color:var(--b-gold);">
          <div class="ctitle"><b>选择要总结的轮次（共 ${rounds.length} 轮）</b><span id="sumSelInfo" style="font-size:11px;color:var(--gold);">已选 ${defPickSet.size} 轮</span></div>
          <div style="display:flex;gap:5px;align-items:center;margin-bottom:7px;flex-wrap:wrap;">
            <button class="bmini" id="sumPickExcept5" style="border-color:var(--gold);color:var(--gold);">除最后5轮外</button>
            <button class="bmini" id="sumPickVisible">全选未隐藏</button>
            <input type="number" class="inp" id="sumCnt" value="${Math.max(1,Math.min(10,rounds.length||1))}" min="1" max="${Math.max(1,rounds.length)}" style="width:52px;padding:4px 6px;text-align:center;font-size:12px;">
            <button class="bmini" id="sumPickLast">最近N轮</button>
            <button class="bmini" id="sumAll">全选</button>
            <button class="bmini" id="sumNone">清空</button>
          </div>
          <div id="sumRoundList" style="max-height:210px;overflow-y:auto;border:1px solid var(--b-light);border-radius:10px;padding:4px 8px;background:var(--inp-bg);margin-bottom:9px;">
            ${rounds.length?rounds.map((r,idx)=>{
              const prevU=r.userTxt.replace(/\s+/g,' ').slice(0,32);
              const prevA=r.aiTxt.replace(/\s+/g,' ').slice(0,48);
              return `<label style="display:flex;align-items:flex-start;gap:8px;padding:6px 0;border-bottom:1px solid var(--b-light);font-size:12px;cursor:pointer;${r.isHidden?'opacity:.58;':''}">
                <input type="checkbox" class="sum-rd-chk" value="${idx}" ${defPickSet.has(idx)?'checked':''} style="margin-top:2px;width:16px;height:16px;accent-color:var(--gold);flex-shrink:0;">
                <div style="flex:1;min-width:0;line-height:1.45;">
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                    <span style="color:var(--gold);font-weight:700;font-size:11.5px;">第 ${r.num} 轮 <span style="font-weight:400;color:var(--sub);">(${r.msgSpan})</span></span>
                    ${r.isHidden?'<span style="font-size:10px;padding:1px 5px;border-radius:4px;background:rgba(128,128,128,.22);color:var(--sub);">已隐藏·不发送</span>':''}
                  </div>
                  ${prevU?`<div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"><b>我：</b>${escHtml(prevU)}</div>`:''}
                  ${prevA?`<div style="color:var(--sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">剧情：${escHtml(prevA)}</div>`:''}
                </div>
              </label>`;
            }).join(''):'<div style="font-size:12px;color:var(--sub);text-align:center;padding:16px 0;">当前窗口暂无剧情记录</div>'}
          </div>

          <div style="margin-bottom:8px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
              <span style="font-size:11.5px;color:var(--sub);">AI 总结目标字数</span>
              <div style="display:flex;gap:4px;">
                ${[300,600,1000,1500].map(w=>`<button type="button" class="bmini sum-w-pre" data-w="${w}" style="padding:2px 7px;font-size:10.5px;">${w}字</button>`).join('')}
              </div>
            </div>
            <input type="number" class="inp" id="sumWordTarget" value="${defWordTarget}" min="100" max="4000" step="50" placeholder="输入期望总结字数，例如 600" style="padding:7px 9px;font-size:12.5px;">
          </div>

          <label style="display:flex;align-items:flex-start;gap:7px;font-size:12px;margin-bottom:8px;cursor:pointer;line-height:1.45;">
            <input type="checkbox" id="sumAutoHide" checked style="margin-top:2px;width:16px;height:16px;accent-color:var(--gold);flex-shrink:0;">
            <span>保存总结后，<b>自动隐藏已总结的楼层</b>（界面仍可上翻查看，不再发给模型，省 Token 且稳缓存）</span>
          </label>

          <div style="margin-bottom:9px;">
            <div style="font-size:11px;color:var(--sub);margin-bottom:4px;">同时加入角色记忆库（可选，总结默认存入当前窗口长期记忆）</div>
            <select class="sel" id="sumSyncCard" style="padding:7px;">
              <option value="">不加入（仅存为当前窗口长期记忆）</option>
              ${S.cards.map(k=>`<option value="${k.id}">同时加入角色卡：${escHtml(k.name)}</option>`).join('')}
            </select>
          </div>

          <div style="display:grid;grid-template-columns:1fr auto;gap:7px;">
            <button class="btn" id="sumRunBtn">${ic('summary',14)} 总结已勾选轮次</button>
            <button class="bmini" id="sumHideSelOnly" style="padding:0 10px;white-space:nowrap;">仅隐藏已选</button>
          </div>
        </div>

        <div class="card">
          <div class="ctitle"><b>当前窗口长期记忆 (${sess.longMemories.filter(m=>m.enabled!==false).length}/${sess.longMemories.length})</b><button class="bmini" id="sumAddMan">+ 手动添加</button></div>
          <div style="font-size:11px;color:var(--sub);margin-bottom:8px;">已勾选的长期记忆会注入缓存冻结区（与旧楼层隐藏配合，大幅省钱并稳定命中缓存）。点 <b>+角色</b> 可随时导入任意角色卡记忆库。</div>
          ${sess.longMemories.length?sess.longMemories.map((m,i)=>`
            <div class="mem-item" style="${m.enabled===false?'opacity:.5;':''}">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;gap:4px;flex-wrap:wrap;">
                <label style="display:flex;align-items:center;gap:6px;font-size:11px;color:var(--gold);cursor:pointer;"><input type="checkbox" class="lm-tg" data-i="${i}" ${m.enabled!==false?'checked':''} style="accent-color:var(--gold);"><span>长期记忆 #${i+1}${m.range?` · ${escHtml(m.range)}`:''}</span></label>
                <div style="display:flex;gap:4px;">
                  <button class="bmini lm-tocd" data-i="${i}" style="padding:2px 7px;">+角色</button>
                  <button class="bmini lm-ed" data-i="${i}" style="padding:2px 7px;">修改</button>
                  <button class="bmini danger lm-dl" data-i="${i}" style="padding:2px 7px;">删除</button>
                </div>
              </div>
              <div style="font-size:12.5px;line-height:1.55;white-space:pre-wrap;word-break:break-word;">${escHtml(m.text)}</div>
            </div>`).join(''):'<div style="font-size:12px;color:var(--sub);text-align:center;padding:16px 0;">暂无长期记忆</div>'}
        </div>`;

      const updSelInfo=()=>{const cnt=b.querySelectorAll('.sum-rd-chk:checked').length;const el=b.querySelector('#sumSelInfo');if(el)el.textContent=`已选 ${cnt} 轮`;};
      b.querySelectorAll('.sum-rd-chk').forEach(el=>el.onchange=updSelInfo);
      b.querySelectorAll('.sum-w-pre').forEach(btn=>btn.onclick=()=>{b.querySelector('#sumWordTarget').value=btn.dataset.w;});
      b.querySelector('#sumAll').onclick=()=>{b.querySelectorAll('.sum-rd-chk').forEach(x=>x.checked=true);updSelInfo();};
      b.querySelector('#sumNone').onclick=()=>{b.querySelectorAll('.sum-rd-chk').forEach(x=>x.checked=false);updSelInfo();};
      b.querySelector('#sumPickVisible').onclick=()=>{
        b.querySelectorAll('.sum-rd-chk').forEach(x=>{const r=rounds[Number(x.value)];x.checked=!!(r&&!r.isHidden);});
        updSelInfo();
      };
      b.querySelector('#sumPickExcept5').onclick=()=>{
        const keepLast=5;
        const cutIdx=Math.max(0,rounds.length-keepLast);
        let hit=0;
        b.querySelectorAll('.sum-rd-chk').forEach(x=>{
          const idx=Number(x.value),r=rounds[idx];
          const ok=!!(r&&!r.isHidden&&idx<cutIdx);
          x.checked=ok;if(ok)hit++;
        });
        updSelInfo();
        if(!hit)toast(rounds.length<=keepLast?`当前总轮次不超过 ${keepLast} 轮`:'除最后 5 轮外均已隐藏');
      };
      b.querySelector('#sumPickLast').onclick=()=>{
        const n=Math.max(1,Math.min(rounds.length,Number(b.querySelector('#sumCnt').value)||10));
        const start=Math.max(0,rounds.length-n);
        b.querySelectorAll('.sum-rd-chk').forEach(x=>{x.checked=Number(x.value)>=start;});
        updSelInfo();
      };
      const unhideBtn=b.querySelector('#sumUnhideAll');
      if(unhideBtn)unhideBtn.onclick=()=>{
        msgs.forEach(m=>{if(m.hiddenFromAi)delete m.hiddenFromAi;});
        App.saveState(true);C.renderStory(true);openStorySummaryDrawer();
        toast('已恢复全部隐藏楼层，重新参与上下文发送');
      };
      b.querySelector('#sumHideSelOnly').onclick=()=>{
        const pickedIdxs=Array.from(b.querySelectorAll('.sum-rd-chk:checked')).map(x=>Number(x.value));
        if(!pickedIdxs.length){toast('请先勾选要隐藏的轮次');return;}
        let cnt=0;
        pickedIdxs.forEach(ri=>{const r=rounds[ri];if(r)r.msgIdxs.forEach(mi=>{if(msgs[mi]){msgs[mi].hiddenFromAi=true;cnt++;}});});
        App.saveState(true);C.renderStory(true);openStorySummaryDrawer();
        toast(`已隐藏 ${cnt} 条楼层（界面仍可翻看，不再发给模型）`);
      };

      b.querySelector('#sumAddMan').onclick=()=>C.openEditModal('手动添加长期记忆','',nv=>{if(nv.trim()){sess.longMemories.unshift({id:'lm_'+Date.now(),text:nv.trim(),enabled:true,ts:Date.now()});App.saveState(true);openStorySummaryDrawer();toast('已存入长期记忆');}},true);
      b.querySelectorAll('.lm-tg').forEach(el=>el.onchange=()=>{const m=sess.longMemories[Number(el.dataset.i)];if(m){m.enabled=el.checked;App.saveState(true);openStorySummaryDrawer();}});
      b.querySelectorAll('.lm-ed').forEach(btn=>btn.onclick=()=>{const m=sess.longMemories[Number(btn.dataset.i)];if(!m)return;C.openEditModal('修改长期记忆',m.text,nv=>{if(nv.trim()){m.text=nv.trim();App.saveState(true);openStorySummaryDrawer();toast('已修改');}},true);});
      b.querySelectorAll('.lm-dl').forEach(btn=>btn.onclick=()=>{sess.longMemories.splice(Number(btn.dataset.i),1);App.saveState(true);openStorySummaryDrawer();toast('已删除');});
      b.querySelectorAll('.lm-tocd').forEach(btn=>btn.onclick=()=>{
        const m=sess.longMemories[Number(btn.dataset.i)];if(!m||!m.text)return;
        if(!S.cards.length){toast('后台暂无角色卡，请先创建角色卡');return;}
        openFormModal('导入到角色卡记忆库',[
          {key:'cardIds',label:'选择要加入的角色卡（可多选）',type:'multicheck',value:[],options:S.cards.map(k=>({v:k.id,t:k.name}))}
        ],d=>{
          const ids=Array.isArray(d.cardIds)?d.cardIds:[];
          if(!ids.length){toast('未选择角色卡');return;}
          const names=[];
          ids.forEach(cid=>{const k=pushMemToCard(cid,m.text.trim());if(k)names.push(k.name);});
          if(names.length){App.saveState(true);toast(`已导入至角色记忆：${names.join('、')}`);}
        },'确认导入');
      });

      b.querySelector('#sumRunBtn').onclick=async()=>{
        const pickedIdxs=Array.from(b.querySelectorAll('.sum-rd-chk:checked')).map(x=>Number(x.value)).sort((a,b2)=>a-b2);
        if(!pickedIdxs.length){toast('请至少勾选 1 轮剧情');return;}
        const wordTarget=Math.max(100,Math.min(4000,parseInt(b.querySelector('#sumWordTarget').value)||600));
        sess.lastSumWords=wordTarget;
        const autoHide=!!b.querySelector('#sumAutoHide')?.checked;
        const syncCardId=b.querySelector('#sumSyncCard')?.value||'';
        const pickedRounds=pickedIdxs.map(i=>rounds[i]).filter(Boolean);
        const perAiMax=pickedRounds.length>50?260:(pickedRounds.length>20?420:(pickedRounds.length>10?750:1100));
        const scriptText=pickedRounds.map(r=>`【第 ${r.num} 轮】\n${r.userTxt?`用户行动：${r.userTxt.slice(0,360)}\n`:''}${r.aiTxt?`剧情发展：${r.aiTxt.slice(0,perAiMax)}`:''}`).join('\n\n---\n\n');
        const minW=Math.max(80,Math.round(wordTarget*0.85)),maxW=Math.round(wordTarget*1.15);
        toast(`正在按时间顺序总结 ${pickedRounds.length} 轮剧情（目标约 ${wordTarget} 字）...`);
        try{
          const sysPrompt=`你是专业的长篇剧情记忆整理员。用户提供了【共 ${pickedRounds.length} 轮】按时间顺序排列的剧情记录（从第 ${pickedRounds[0].num} 轮到第 ${pickedRounds[pickedRounds.length-1].num} 轮）。\n【严格要求】：\n1. 必须从第一轮一直梳理到最后一轮，完整覆盖所有已选轮次的核心事件，严禁只总结最后 1 轮或遗漏前半段剧情！\n2. 按时间线分阶段/分条提炼，保留关键时间点、地点切换、重要对话与约定、物品变动以及人物关系/好感变化。\n3. 字数请严格控制在约 ${wordTarget} 字左右（${minW}~${maxW} 字之间），客观精炼，直接输出总结正文，不要开场白或多余解释。`;
          const userMsg=`以下是需要完整总结的 ${pickedRounds.length} 轮剧情：\n\n${scriptText}`;
          let resText='';
          if(S.api.enabled&&S.api.key.trim()){
            const r=await C.smartFetch(C.apiUrl(S.api.base,S.api.path),{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${S.api.key.trim()}`},body:JSON.stringify({model:S.api.model,temperature:0.4,messages:[{role:'system',content:sysPrompt},{role:'user',content:userMsg}]})});
            if(!r.ok){const tx=await r.text().catch(()=>'');throw new Error(`HTTP ${r.status}:${tx.slice(0,120)}`);}
            const d=await r.json();resText=d?.choices?.[0]?.message?.content||'';
          }else{
            const sp=C.getSessStoryProv(sess);
            if(!sp||!sp.key.trim())throw new Error('手机 API 与剧情 API 均未配置 Key');
            const isCl=sp.vendor==='claude';
            const u=C.apiUrl(sp.base,sp.path||(isCl?'/v1/messages':'/v1/chat/completions'));
            const hdr=isCl?{'Content-Type':'application/json','x-api-key':sp.key.trim(),'anthropic-version':'2023-06-01'}:{'Content-Type':'application/json','Authorization':`Bearer ${sp.key.trim()}`};
            const bd=isCl?{model:sess.storyModel||sp.model,max_tokens:Math.max(4096,wordTarget*3),system:sysPrompt,messages:[{role:'user',content:userMsg}],temperature:0.4}:{model:sess.storyModel||sp.model,temperature:0.4,messages:[{role:'system',content:sysPrompt},{role:'user',content:userMsg}]};
            const r=await C.smartFetch(u,{method:'POST',headers:hdr,body:JSON.stringify(bd)},isCl);
            if(!r.ok)throw new Error('HTTP '+r.status);
            const d=await r.json();resText=isCl?(d?.content?.map(x=>x.text||'').join('')||''):(d?.choices?.[0]?.message?.content||'');
          }
          if(!resText.trim())throw new Error('模型返回为空');
          const rangeLabel=pickedRounds.length===1?`第${pickedRounds[0].num}轮`:`第${pickedRounds[0].num}-${pickedRounds[pickedRounds.length-1].num}轮`;
          const syncCard=syncCardId?S.cards.find(x=>x.id===syncCardId):null;
          const modalTitle=`确认保存长期记忆（${rangeLabel}${autoHide?' · 并隐藏已选楼层':''}${syncCard?` · +${syncCard.name}`:''}）`;
          C.openEditModal(modalTitle,resText.trim(),finalTxt=>{
            const tx=finalTxt.trim();if(!tx)return;
            sess.longMemories.unshift({id:'lm_'+Date.now(),text:tx,enabled:true,ts:Date.now(),range:rangeLabel});
            let hidCnt=0;
            if(autoHide){
              pickedRounds.forEach(r=>r.msgIdxs.forEach(mi=>{if(msgs[mi]){msgs[mi].hiddenFromAi=true;hidCnt++;}}));
            }
            const syncedCard=syncCardId?pushMemToCard(syncCardId,tx):null;
            App.saveState(true);
            C.renderStory(true);
            openStorySummaryDrawer();
            const parts=['已存入长期记忆'];
            if(hidCnt>0)parts.push(`已隐藏 ${hidCnt} 条楼层`);
            if(syncedCard)parts.push(`已加入【${syncedCard.name}】`);
            toast(parts.join(' · '));
          },true);
        }catch(e){alertBox('总结失败',e.message);}
      };
    }

    /* === 6. 全屏 Galgame 剧场模式与 CG 收藏 === */
    function parseGalScript(raw,savedChoices){
      const stripped=C.stripMetaAndChoices(raw||'');
      const choices=(Array.isArray(savedChoices)&&savedChoices.length)?savedChoices.map(C.cleanOptTxt).filter(Boolean).slice(0,3):stripped.choices;
      let body=stripped.text.replace(/```[\s\S]*?```/g,'').replace(/<[^>]+>/g,'').trim();
      if(!body)body=String(raw||'').replace(/<[^>]+>/g,'').trim();
      const rawParas=body.split(/\n+/).map(x=>x.trim()).filter(x=>x&&!/^[\*\-=]{3,}$/.test(x)),paras=[];
      rawParas.forEach(p=>{if(p.length>150){const parts=p.match(/[^。！？!?]+[。！？!?]?/g)||[p];let buf='';parts.forEach(pt=>{if((buf+pt).length>110&&buf){paras.push(buf.trim());buf=pt;}else buf+=pt;});if(buf.trim())paras.push(buf.trim());}else paras.push(p);});
      return{paras:paras.length?paras:['（暂无剧情文本）'],choices};
    }

    function saveToCollections(cgImg,videoUrl,videoId,storyText,titleHint){
      const S=App.getState();
      const title=(titleHint||'').trim()||String(storyText||'').replace(/```[\s\S]*?```/g,'').replace(/<[^>]+>/g,'').trim().slice(0,22)||'珍藏 CG';
      if(S.collections.some(x=>x.src===cgImg&&x.videoId===videoId&&x.videoUrl===videoUrl&&x.storyText===storyText)){toast('已在小手机【收藏】中');return;}
      S.collections.unshift({id:'col_'+Date.now(),title,src:cgImg||'',videoUrl:videoUrl||'',videoId:videoId||'',storyText:storyText||'',ts:Date.now()});
      App.saveState(true);toast('已收藏至小手机「收藏」软件');
    }

    async function openGalTheater(opts){
      const {src,videoUrl,videoId,storyText,choices,readOnly,title,hideChoices}=opts||{},parsed=parseGalScript(storyText||'',choices);
      const showCh=!hideChoices&&!readOnly;
      galState={src:src||'',videoUrl:videoUrl||'',videoId:videoId||'',storyText:storyText||'',title:title||'',readOnly:!!readOnly,hideChoices:!!hideChoices,paras:parsed.paras,choices:showCh?parsed.choices:[],idx:0};
      const imgEl=$('galBgImg'),vidEl=$('galBgVid');let playUrl='';
      if(galState.videoId)playUrl=await C.mediaDB.getUrl(galState.videoId);
      if(!playUrl&&galState.videoUrl)playUrl=galState.videoUrl;
      if(playUrl){imgEl.style.display='none';vidEl.poster=galState.src||'';vidEl.muted=true;vidEl.loop=true;vidEl.playsInline=true;vidEl.setAttribute('playsinline','');vidEl.setAttribute('webkit-playsinline','');vidEl.onerror=()=>{vidEl.style.display='none';imgEl.style.display='block';imgEl.src=galState.src;};vidEl.style.display='block';vidEl.src=playUrl;vidEl.play().catch(()=>{});}
      else{vidEl.pause();vidEl.src='';vidEl.style.display='none';imgEl.style.display='block';imgEl.src=galState.src;}
      $('galSaveCol').style.display=galState.readOnly?'none':'inline-flex';$('galSkip').textContent=(galState.readOnly||galState.hideChoices)?'跳至结尾':'跳至选项';
      renderGalStep();$('galMask').classList.add('show');
    }

    function closeGalTheater(){$('galMask').classList.remove('show');const vidEl=$('galBgVid');try{vidEl.pause();vidEl.src='';}catch(_){}galState=null;}

    function renderGalStep(){
      if(!galState)return;const {paras,idx,choices,readOnly,hideChoices}=galState;
      $('galText').textContent=paras[idx]||'';$('galProg').textContent=`${idx+1} / ${paras.length}`;
      const isLast=idx>=paras.length-1;$('galHint').textContent=isLast?(readOnly?'已播放完毕':(hideChoices?'输入行动 ▾':'请选择行动 ▾')):'点击继续 ▾';
      const chBox=$('galChoices');
      if(isLast&&!readOnly){
        chBox.classList.add('show');
        const optBtns=hideChoices?'':choices.map((c,i)=>`<button class="gal-opt-btn" data-ci="${i}"><b>${i+1}.</b> ${escHtml(c)}</button>`).join('');
        chBox.innerHTML=`${optBtns}<div class="gal-custom-row"><input class="gal-custom-inp" id="galCustomInp" placeholder="输入你的自定义行动..."><button class="btn" id="galCustomGo" style="width:66px;padding:8px 0;">发送</button></div>`;
        const submitAct=act=>{const tx=C.cleanOptTxt(act);if(!tx)return;closeGalTheater();C.sendChoiceDirect(tx);};
        chBox.querySelectorAll('.gal-opt-btn').forEach(b=>b.onclick=e=>{e.stopPropagation();submitAct(choices[Number(b.dataset.ci)]);});
        chBox.querySelector('#galCustomGo').onclick=e=>{e.stopPropagation();submitAct(chBox.querySelector('#galCustomInp').value);};
        chBox.querySelector('#galCustomInp').onclick=e=>e.stopPropagation();
        chBox.querySelector('#galCustomInp').onkeydown=e=>{if(e.key==='Enter'){e.stopPropagation();submitAct(e.target.value);}};
      }else{chBox.classList.remove('show');chBox.innerHTML='';}
    }

    $('galClose').onclick=e=>{e.stopPropagation();closeGalTheater();};
    $('galSaveCol').onclick=e=>{e.stopPropagation();if(galState)saveToCollections(galState.src,galState.videoUrl,galState.videoId,galState.storyText,galState.title);};
    $('galSkip').onclick=e=>{e.stopPropagation();if(!galState)return;galState.idx=galState.paras.length-1;renderGalStep();};
    $('galStage').onclick=e=>{if(!galState||e.target.closest('.gal-choices'))return;if(galState.videoUrl||galState.videoId){const v=$('galBgVid');if(v&&v.paused)v.play().catch(()=>{});}if(galState.idx<galState.paras.length-1){galState.idx++;renderGalStep();}};

    window.StoryExtra={
      injectBridgeHtml,
      buildMcpPrompt,
      buildWechatMcpPrompt,
      callExternalMcpRpc,
      executeMcpCalls,
      openMapModal,
      generateTurnImage,
      animateCgImage,
      openStorySummaryDrawer,
      saveToCollections,
      openGalTheater
    };
  }

  if(window.StoryApp)initStoryExtra();
  else window.addEventListener('StoryAppReady',initStoryExtra,{once:true});
})();
