(function(){
  function injectMusicStyle(){
    if(document.getElementById('wxMusicStyle'))return;
    const st=document.createElement('style');
    st.id='wxMusicStyle';
    st.textContent=`
      .wx-song-card{width:216px;padding:10px 12px;border-radius:14px;background:linear-gradient(135deg,rgba(28,32,44,.92),rgba(18,21,30,.96));border:1px solid rgba(212,175,55,.45);color:#fff;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.22);user-select:none;}
      .wx-song-hd{display:flex;align-items:center;gap:9px;}
      .wx-song-disc{width:36px;height:36px;border-radius:50%;background:radial-gradient(circle,#f3d27a 0%,#d4af37 32%,#1c202a 36%,#2b3142 100%);display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:13px;color:#14161a;font-weight:700;box-shadow:0 0 10px rgba(212,175,55,.35);}
      .wx-song-card.playing .wx-song-disc{animation:wxSongSpin 4s linear infinite;}
      @keyframes wxSongSpin{from{transform:rotate(0deg);}to{transform:rotate(360deg);}}
      .wx-song-title{font-size:13px;font-weight:700;color:#f3d27a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
      .wx-song-sub{font-size:10.5px;color:rgba(255,255,255,.72);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
      .wx-song-lrc{font-size:11px;color:rgba(255,255,255,.86);margin-top:8px;padding-top:7px;border-top:1px solid rgba(255,255,255,.12);line-height:1.5;max-height:66px;overflow:hidden;white-space:pre-wrap;word-break:break-word;}
      .wx-song-ft{display:flex;justify-content:space-between;align-items:center;margin-top:6px;font-size:10px;color:rgba(243,210,122,.85);}
    `;
    document.head.appendChild(st);
  }

  const songAudio=new Audio();
  let playingKey='',generatingKey='';

  function showErrBox(title,msg){
    const App=window.StoryApp;
    const text=String(msg||'未知错误');
    App?.ui?.alertBox?.(title,text);
    const mp=document.querySelector('#modal p');
    if(mp)mp.textContent=text;
  }

  function ensureSongbook(S){
    if(!Array.isArray(S.songbook))S.songbook=[];
    return S.songbook;
  }

  function getSongbookCatalog(S){
    return ensureSongbook(S).map((x,i)=>({
      id:String(x.id||('sg_'+i)),
      title:String(x.title||'').trim(),
      style:String(x.style||'').trim(),
      lyrics:String(x.lyrics||'').trim()
    })).filter(x=>x.title);
  }

  function buildSingPrompt(S,opts){
    const o=opts||{};
    const list=getSongbookCatalog(S);
    const sbTxt=list.length
      ?`\n【用户喜欢的歌单（优先从中挑选最应景的一首翻唱，也可自由选其他歌）】：\n`+list.map((x,i)=>`${i+1}. 《${x.title}》${x.style?`（风格：${x.style}）`:''}${x.lyrics?`\n歌词参考：${x.lyrics.slice(0,180)}`:''}`).join('\n')
      :'';
    const triggerRule=o.spontaneous
      ?'此刻你心血来潮，非常想给对方唱一小段歌！请先自然说一两句铺垫的话，然后在回复最末尾附上唱歌标签。'
      :'当对方让你唱歌、点歌，或你自己情绪到了想唱歌给对方听时，可在回复最末尾另起一行附上唱歌标签（平时普通聊天不要乱用）。';

    return `【唱歌翻唱权限（MiniMax 音乐引擎）】：
${triggerRule}
发送格式（必须严格遵守，系统会自动隐藏标签并合成真实歌声）：
<sing title="歌曲名" style="曲风与人声描述，如：温柔男声、粤语木吉他抒情翻唱、轻柔舒缓">
[verse]
4到20行适合演唱的歌词（不要写旁白或括号动作）
</sing>
注意：style 请结合你的性别、声线与语言（中文/日语/粤语）写清楚；歌词控制在 4~20 行短小精悍、适合清唱或弹唱。${sbTxt}`;
  }

  function extractSongsFromRaw(raw){
    const songs=[];
    const text=String(raw||'').replace(/<sing\b([^>]*)>([\s\S]*?)<\/sing>/gi,(_,attrs,body)=>{
      const tm=String(attrs||'').match(/title=["']([^"']+)["']/i);
      const sm=String(attrs||'').match(/style=["']([^"']+)["']/i);
      const title=(tm?tm[1]:'即兴翻唱').trim().slice(0,30);
      const style=(sm?sm[1]:'温柔抒情翻唱，自然人声，吉他轻伴奏').trim().slice(0,120);
      const lyrics=String(body||'').trim().slice(0,600);
      if(lyrics)songs.push({title,style,lyrics});
      return '';
    });
    return{text:text.trim(),songs};
  }

  function makeSongMsgObj(song,extra){
    return{
      from:'them',
      isSong:true,
      songTitle:song.title||'即兴翻唱',
      songStyle:song.style||'温柔抒情翻唱',
      songLyrics:song.lyrics||'',
      audioId:'',
      text:`[唱歌] 《${song.title||'即兴翻唱'}》`,
      ts:Date.now(),
      ...(extra||{})
    };
  }

  function renderSongBubbleHtml(m,isPlaying,isGen){
    const title=m.songTitle||'即兴翻唱';
    const sub=isGen?'正在录制歌声（约30~60秒）...':(isPlaying?'正在播放 · 点击暂停':(m.audioId?'已录制 · 点击播放':'点击录制并播放歌声'));
    const lrcPreview=String(m.songLyrics||'').replace(/\[[^\]]+\]\s*/g,'').trim();
    const esc=window.StoryApp?.ui?.escHtml||String;
    return `<div class="wx-song-card ${isPlaying?'playing':''}">
      <div class="wx-song-hd">
        <div class="wx-song-disc">${isPlaying?'❚❚':'♪'}</div>
        <div style="flex:1;min-width:0;">
          <div class="wx-song-title">《${esc(title)}》</div>
          <div class="wx-song-sub">${sub}</div>
        </div>
      </div>
      ${lrcPreview?`<div class="wx-song-lrc">${esc(lrcPreview)}</div>`:''}
      <div class="wx-song-ft"><span>MiniMax 翻唱</span><span>${m.audioId?'本地已缓存':'首次点击生成'}</span></div>
    </div>`;
  }

  function stopSong(){
    try{songAudio.pause();songAudio.currentTime=0;}catch(_){}
    playingKey='';
  }

  async function generateSongBlob(songTitle,songStyle,songLyrics){
    const App=window.StoryApp;
    const S=App.getState();
    const B=App.wxBridge;
    const key=(S.mm?.key||'').trim();
    if(!key)throw new Error('请先在手机【设置 -> MiniMax 语音】填写 API Key');
    let origin='https://api.minimaxi.com';
    try{if(S.mm?.url)origin=new URL(S.mm.url).origin;}catch(_){}
    let url=`${origin}/v1/music_generation`;
    if(S.mm?.group&&S.mm.group.trim()){
      url+=`?GroupId=${encodeURIComponent(S.mm.group.trim())}`;
    }

    let prompt=String(songStyle||'').trim();
    if(prompt.length<12)prompt=(prompt?prompt+'，':'')+'温柔抒情翻唱，自然柔和人声，轻柔木吉他伴奏';
    prompt=prompt.slice(0,260);

    let lyrics=String(songLyrics||'').trim();
    if(!/^\[/m.test(lyrics))lyrics='[verse]\n'+lyrics;
    if(lyrics.length<12)lyrics+=`\n${songTitle||'为你唱一首歌'}\n温柔的夜色里轻轻哼唱`;
    lyrics=lyrics.slice(0,580);

    const models=['music-2.5','music-2.5+','music-2.0'];
    const errs=[];
    for(const mdl of models){
      try{
        const bodyObj={
          model:mdl,
          prompt,
          lyrics,
          audio_setting:{sample_rate:44100,bitrate:256000,format:'mp3'},
          output_format:'hex'
        };
        const r=await B.smartFetch(url,{
          method:'POST',
          headers:{'Content-Type':'application/json','Authorization':`Bearer ${key}`},
          body:JSON.stringify(bodyObj)
        },true);
        const rawTxt=await r.text().catch(()=>'');
        if(!r.ok){errs.push(`[${mdl}] HTTP ${r.status}: ${rawTxt.slice(0,120)}`);continue;}
        let d=null;try{d=JSON.parse(rawTxt);}catch(_){errs.push(`[${mdl}] 返回非JSON`);continue;}
        if(d?.base_resp?.status_code&&d.base_resp.status_code!==0){
          errs.push(`[${mdl}] ${d.base_resp.status_code}: ${d.base_resp.status_msg||'失败'}`);
          continue;
        }
        const a=d?.data?.audio||d?.audio_file||d?.audio;
        if(!a){errs.push(`[${mdl}] 未返回音频`);continue;}
        if(/^https?:\/\//i.test(a)){
          const ar=await fetch(a);
          if(!ar.ok)throw new Error('下载歌曲音频失败');
          return await ar.blob();
        }
        if(/^[0-9a-fA-F]+$/.test(a.trim())){
          const cl=a.trim().replace(/^0x/i,''),bs=new Uint8Array(cl.length/2);
          for(let i=0;i<bs.length;i++)bs[i]=parseInt(cl.substr(i*2,2),16);
          return new Blob([bs],{type:'audio/mpeg'});
        }
        const bin=atob(a),bs=new Uint8Array(bin.length);
        for(let i=0;i<bin.length;i++)bs[i]=bin.charCodeAt(i);
        return new Blob([bs],{type:'audio/mpeg'});
      }catch(err){
        errs.push(`[${mdl}] ${err?.message||String(err)}`);
      }
    }
    throw new Error(errs.join('\n')||'MiniMax 音乐接口调用失败');
  }

  async function playOrGenSong(msgObj,keyId,onRefresh){
    const App=window.StoryApp;
    const {toast}=App.ui;
    const mediaDB=App.core?.mediaDB;
    if(playingKey===keyId&&!songAudio.paused){
      stopSong();
      if(onRefresh)onRefresh();
      return;
    }
    window.StoryWechatVoice?.stopTts?.();
    stopSong();

    let playUrl='';
    if(msgObj.audioId&&mediaDB){
      playUrl=await mediaDB.getUrl(msgObj.audioId);
    }
    if(!playUrl){
      if(generatingKey){toast('正在录制另一首歌，请稍候...');return;}
      generatingKey=keyId;
      if(onRefresh)onRefresh();
      toast(`正在用 MiniMax 录制《${msgObj.songTitle||'歌曲'}》（约30~60秒）...`);
      try{
        const blob=await generateSongBlob(msgObj.songTitle,msgObj.songStyle,msgObj.songLyrics);
        const aid='song_'+Date.now()+'_'+Math.floor(Math.random()*999);
        if(mediaDB){
          await mediaDB.put(aid,blob);
          playUrl=URL.createObjectURL(blob);
          mediaDB.setCachedUrl(aid,playUrl);
          msgObj.audioId=aid;
          App.saveState(true);
        }else{
          playUrl=URL.createObjectURL(blob);
        }
      }catch(e){
        generatingKey='';
        if(onRefresh)onRefresh();
        showErrBox('唱歌生成失败',e?.message||String(e)||'未知错误');
        return;
      }finally{
        generatingKey='';
      }
    }

    const S=App.getState();
    songAudio.src=playUrl;
    songAudio.volume=Math.max(0.05,(Number(S.set?.vol)||80)/100);
    playingKey=keyId;
    songAudio.onended=()=>{playingKey='';if(onRefresh)onRefresh();};
    songAudio.onerror=()=>{playingKey='';if(onRefresh)onRefresh();};
    if(onRefresh)onRefresh();
    try{await songAudio.play();}catch(_){playingKey='';if(onRefresh)onRefresh();toast('请再次点击播放');}
  }

  function openSongbookModal(onRequestSing){
    const App=window.StoryApp;
    const S=App.getState();
    const {escHtml,toast,openFormModal}=App.ui;
    const list=ensureSongbook(S);
    if(!App.setDrawerHead){toast('无法打开歌单');return;}
    App.setDrawerHead(`翻唱歌单 (${list.length})`,null);
    const b=document.getElementById('storyDrawerBody');
    const draw=()=>{
      const curList=ensureSongbook(S);
      b.innerHTML=`
        <div class="card" style="border-color:var(--b-gold);">
          <div style="font-size:11.5px;color:var(--sub);line-height:1.55;margin-bottom:9px;">
            这里放你想听角色翻唱的歌。不填也能随时让角色自由发挥；填了歌单后，角色点歌或定时心血来潮时会优先从这里挑歌！
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button class="btn" id="sbAddBtn">+ 添加歌曲</button>
            <button class="bmini" id="sbAskFree" style="padding:9px;">让TA自由唱一首</button>
          </div>
        </div>
        <div class="card">
          <div class="ctitle"><b>我的歌单 (${curList.length})</b></div>
          ${curList.length?curList.map((sg,i)=>`
            <div class="mem-item">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;">
                <b style="color:var(--gold);font-size:13px;">《${escHtml(sg.title)}》</b>
                <div style="display:flex;gap:4px;">
                  ${onRequestSing?`<button class="bmini sb-sing" data-i="${i}" style="padding:2px 7px;">点这首</button>`:''}
                  <button class="bmini sb-ed" data-i="${i}" style="padding:2px 7px;">改</button>
                  <button class="bmini danger sb-dl" data-i="${i}" style="padding:2px 7px;">删</button>
                </div>
              </div>
              ${sg.style?`<div style="font-size:11px;color:var(--sub);margin-bottom:3px;">风格：${escHtml(sg.style)}</div>`:''}
              ${sg.lyrics?`<div style="font-size:11.5px;line-height:1.45;white-space:pre-wrap;opacity:.88;">${escHtml(sg.lyrics.slice(0,100))}${sg.lyrics.length>100?'...':''}</div>`:''}
            </div>`).join(''):'<div style="font-size:12px;color:var(--sub);text-align:center;padding:20px 0;">歌单还是空的，点上方「+ 添加歌曲」或直接让角色自由唱</div>'}
        </div>`;

      b.querySelector('#sbAddBtn').onclick=()=>openFormModal('添加歌曲到歌单',[
        {key:'title',label:'歌名',placeholder:'例如：Lemon / 富士山下 / 晴天'},
        {key:'style',label:'曲风与声线提示（可选）',placeholder:'例如：温柔日语男声，木吉他清唱，舒缓'},
        {key:'lyrics',label:'副歌/片段歌词（6~20行，可选）',type:'textarea',placeholder:'粘贴你想让角色唱的几句歌词...'}
      ],d=>{
        const title=String(d.title||'').trim();if(!title){toast('请填写歌名');return;}
        curList.unshift({id:'sg_'+Date.now(),title,style:String(d.style||'').trim(),lyrics:String(d.lyrics||'').trim()});
        App.saveState(true);window.StoryPush?.syncToCloud?.(false);draw();toast(`已添加《${title}》`);
      },'加入歌单');

      b.querySelector('#sbAskFree').onclick=()=>{
        document.getElementById('storyDrawer')?.classList.remove('show');
        if(onRequestSing)onRequestSing('唱首歌给我听吧');
      };
      b.querySelectorAll('.sb-sing').forEach(btn=>btn.onclick=()=>{
        const sg=curList[Number(btn.dataset.i)];if(!sg)return;
        document.getElementById('storyDrawer')?.classList.remove('show');
        if(onRequestSing)onRequestSing(`我想听你唱《${sg.title}》`);
      });
      b.querySelectorAll('.sb-ed').forEach(btn=>btn.onclick=()=>{
        const sg=curList[Number(btn.dataset.i)];if(!sg)return;
        openFormModal('编辑歌曲',[
          {key:'title',label:'歌名',value:sg.title},
          {key:'style',label:'曲风与声线提示',value:sg.style||''},
          {key:'lyrics',label:'歌词片段',type:'textarea',value:sg.lyrics||''}
        ],d=>{
          const title=String(d.title||'').trim();if(!title)return;
          sg.title=title;sg.style=String(d.style||'').trim();sg.lyrics=String(d.lyrics||'').trim();
          App.saveState(true);window.StoryPush?.syncToCloud?.(false);draw();toast('已更新');
        },'保存');
      });
      b.querySelectorAll('.sb-dl').forEach(btn=>btn.onclick=()=>{
        curList.splice(Number(btn.dataset.i),1);
        App.saveState(true);window.StoryPush?.syncToCloud?.(false);draw();
      });
    };
    draw();
  }

  injectMusicStyle();
  window.StoryWechatMusic={
    getSongbookCatalog,
    buildSingPrompt,
    extractSongsFromRaw,
    makeSongMsgObj,
    renderSongBubbleHtml,
    playOrGenSong,
    stopSong,
    openSongbookModal,
    isPlaying:k=>playingKey===k&&!songAudio.paused,
    isGenerating:k=>generatingKey===k
  };
})();
