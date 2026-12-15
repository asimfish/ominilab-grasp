(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const root = "data/grasp-stability-v2/";
  const build = "?v=" + encodeURIComponent(window.OL_BUILD || "");
  const esc = v => OL.esc(String(v ?? ""));
  const unique = values => [...new Set(values)];
  const last = values => values[values.length - 1];
  const hand = s => s === "left" ? "左手" : s === "right" ? "右手" : "双手";
  const clock = s => Number.isFinite(s) ? Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0") : "—";
  const duration = s => {
    if (!Number.isFinite(s)) return "未达到";
    if (s < 1) return (s*1000).toFixed(s < .01 ? 2 : 1)+" ms";
    if (s < 60) return s.toFixed(1)+" 秒";
    const n = Math.round(s);
    if (n >= 3600) return Math.floor(n/3600)+" 小时 "+Math.floor(n%3600/60)+" 分 "+n%60+" 秒";
    return Math.floor(n/60)+" 分 "+n%60+" 秒";
  };
  const number = (value,n=1,unit="") => Number.isFinite(value) ? value.toFixed(n)+unit : "—";
  const frac = (v,n=10) => v+"/"+n;
  const pct = (v,n=10) => Math.round(100*v/n)+"%";
  const grade = (v,n=10) => v/n>=.8 ? "pass" : v/n>=.6 ? "partial" : "miss";
  const stages = {INITIALIZE:"静置",APPROACH:"接近",REGISTER_OPEN:"对位",CLOSE:"合指",PRELOAD:"施力",LIFT:"抬升",AIR_HOLD:"悬停",CARRY:"搬运",PLACE:"放回",SETTLE:"落稳",OPEN:"松手",CLEAR_FINGERS:"撤指",RETREAT:"退回",OBSERVE:"观察"};
  const reasons = {
    CONTROLLER_PREFLIGHT:"控制参数未通过校验",COMPANION_UNSTABLE:"附属部件未放稳",PAYLOAD_CONTACT_INCOMPLETE:"整件受力未通过",
    no_candidate:"无可用候选",no_material_fit:"指垫未贴合",no_arm_route:"无可达路径",
    arm_clearance:"路径间隙不足",hand_posture:"手势方向未通过",CUP_TILT:"物体倾斜",
    CARRY_LOST:"搬运中失稳",AIR_HOLD_FAILED:"悬停未达标",NO_CONFIRMED_LANDING_SUPPORT:"未确认桌面支撑",
    PLACEMENT_OR_RELEASE_FAILED:"放回或撤手失稳",DIGIT_PRESSURE_LIMIT:"指尖压力超限",AXIS_DRIFT:"空中偏斜超限",
    NO_STABLE_MEASURED_OPPOSED_GRAVITY_CERTIFICATE:"关键点受力未通过",UNEXPECTED_ROBOT_CONTACT:"意外碰撞",
    LIFT_FAILED:"抬升失败",NO_LIFT:"未抓起",ARM_LIMIT:"关节达到限位",UNSUPPORTED:"尚未支持"
  };
  const outcome = d => d.stable ? "稳定放回" : reasons[d.reason] || (d.complete ? "偏斜超限" : d.lifted || d.pickup ? "抓起后失稳" : "未达标");
  const frame = $("film"), overlay = $("overlay"), ctx=overlay.getContext("2d");
  let data, page, active, chart="rounds", clip, generation=0, url, proof, playingFrame, callback, pending, preview=false;
  let currentView;
  OL.initTheme($("themeBtn"));
  document.querySelector('#views [data-view="performance"]').textContent="抓放评测";
  if($("signOut"))$("signOut").textContent="退出";
  function themeLabel(){
    const current=document.documentElement.dataset.theme;
    $("themeBtn").textContent=current==="dark"?"◑ 深色":current==="light"?"◐ 浅色":"◐ 自动";
    $("themeBtn").setAttribute("aria-label","切换外观");
  }
  themeLabel();
  $("themeBtn").addEventListener("click",themeLabel);
  const title = key => data.names[key] || key;
  function table(head,body,label) {
    return '<div class="grid-scroll"><table aria-label="'+esc(label)+'"><thead><tr>'+
      head.map(h=>'<th scope="col">'+h+'</th>').join("")+'</tr></thead><tbody>'+
      body.map(cells=>Array.isArray(cells) ? "<tr>"+cells.map(c=>"<td>"+c+"</td>").join("")+"</tr>" : cells).join("")+
      '</tbody></table></div>';
  }
  function options(items,selected) {
    return items.map(([key,text])=>'<option value="'+esc(key)+'"'+(String(key)===String(selected)?" selected":"")+'>'+esc(text)+'</option>').join("");
  }
  function dropdown(id,label,items,selected) {
    return '<label class="filter-label">'+esc(label)+'<select id="'+id+'">'+options(items,selected)+'</select></label>';
  }
  const fold=(label,body,id="")=>'<details class="surface" '+(id?'id="'+id+'"':"")+'><summary>'+esc(label)+'</summary>'+body+'</details>';
  const rates = rows => table(["阶段","通过次数","占全部试次"],["sampled","simulated","lifted","stable","certified"].map((key,i)=>
    [["有采样候选","进入仿真","成功抓起","稳定放回","放稳且受力复核通过"][i],frac(rows[key]),pct(rows[key])]),"阶段通过率");
  const pairs = entries => table(["指标","测量值"], entries.map(([label,v])=>[esc(label),esc(v)]),"指标明细");
  function stats(entries) {
    return '<div class="quick-stats">'+entries.map(([k,v])=>'<div><span>'+esc(k)+'</span><b>'+esc(v)+'</b></div>').join("")+'</div>';
  }
  function save(value,filename,mime) {
    const u=URL.createObjectURL(new Blob([value],{type:mime}));
    const a=document.createElement("a");
    a.href=u; a.download=filename; a.click();
    setTimeout(()=>URL.revokeObjectURL(u),60000);
  }
  function listing() {return new URLSearchParams(location.search);}
  function link(view,query={},replace=false) {
    const u=new URL(location.href);
    u.search=new URLSearchParams(query).toString();
    u.hash=view;
    if(u.href!==location.href)history[replace?"replaceState":"pushState"](null,"",u);
    currentView=location.href;
  }
  function mark(node,attribute,value) {
    if(value)node.setAttribute(attribute,"page");
    else node.removeAttribute(attribute);
  }
  async function bytes(path,hash,signal) {
    const res=await fetch(root+path+build,{signal});
    if(!res.ok)throw Error("试次文件暂时无法读取");
    const value=await res.arrayBuffer();
    if(hash){
      const digest=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",value)),x=>x.toString(16).padStart(2,"0")).join("");
      if(digest!==hash)throw Error("试次校验未通过，请刷新后重试");
    }
    return value;
  }
  // Only complete, hash-verified trials may be placed in a chronological reel.
  // Wall time belongs to the experiment and never comes from the movie clock.
  let runningReel=null;
  function endReel(){
    if(!runningReel)return;
    clearTimeout(runningReel.timer);
    runningReel=null;
    $("reel-status")?.remove();
  }
  function queueItem(i){
    const reel=runningReel;
    if(!reel||i<0||i>=reel.rows.length||reel.group!==journey)return;
    clearTimeout(reel.timer);
    reel.index=i;reel.done=false;reel.autoplay=reel.rows[i].id;
    const menu=$("selection");
    menu.value=reel.autoplay;
    if(menu.value!==reel.autoplay){endReel();return;}
    menu.onchange();
  }
  function startReel(g,rows){
    endReel();
    runningReel={group:g,rows,index:0,timer:null};
    section="sampler";
    queueItem(0);
    $("viewer").scrollIntoView({block:"start"});
  }
  function updateReel(){
    const reel=runningReel;
    if(!reel||reel.group!==journey)return;
    const {index:i,rows,group:g,done}=reel;
    const r=rows[i];
    if(r.id!==episodeFilm.id)return;
    const successes=rows.slice(0,i+1).filter(x=>x.credited).length;
    const six=successes===6&&r.credited;
    const label=six?"首次达到 60%":done?"本组结束":r.credited?"本次通过":outcome(r);
    const place=$("film-steps");
    place.innerHTML='<section id="reel-status" aria-label="整组回放">'+
      '<div class="reel-head"><strong>'+(done?"已播完":"连播")+' '+(i+1)+' / '+rows.length+'</strong><span>摆位 '+r.n+' · 第 '+r.attempt+' 次 · '+hand(r.side)+'</span>'+
      '<button type="button" id="end-reel">'+(done?"关闭":"退出连播")+'</button></div>'+
      '<div class="reel-line" role="group" aria-label="按实测结束时间选试次">'+rows.map((v,j)=>
        '<button type="button" data-clip="'+j+'" aria-pressed="'+(i===j)+'" title="摆位 '+v.n+'，第 '+v.attempt+' 次，'+shortTime(v.end_s)+'" aria-label="第 '+(j+1)+' 条，摆位 '+v.n+'，第 '+v.attempt+' 次" class="'+(v.credited?"succeeded":"missed")+'"><span></span></button>'
      ).join("")+'</div><div class="reel-brief" aria-live="polite"><span>实测至 '+shortTime(r.end_s)+' · '+esc(label)+'</span><b>累计 '+frac(successes)+'</b></div></section>';
    $("end-reel").onclick=()=>{
      endReel();frame.pause();if(mode==="bench"&&benchRender)benchRender();else journeySide();
    };
    for(const b of all("#reel-status [data-clip]"))b.onclick=()=>queueItem(Number(b.dataset.clip));
    const attach=$("journey-chart");
    $("reel-measures")?.remove();
    const box=document.createElement("div");
    box.id="reel-measures";
    box.innerHTML='<p class="small">按结束时间连播。5 个进程并行，用时有重叠。</p>'+
      pairs([["本次开始",duration(r.start_s)],["纯采样",duration(r.pure)],["规划",duration(r.timing.plan)],
        ["物理验证",duration(r.timing.sim)],["累计通过摆位",frac(successes)]]);
    if(section==="sampler")attach.append(box);
    if(section==="timing"){
      const panel=$("journey-chart").querySelector("svg.journey-clock");
      if(panel){
        panel.querySelector(".cursor")?.remove();
        const x=32+324*r.end_s/g.ten;
        const mark=document.createElementNS("http://www.w3.org/2000/svg","path");
        mark.setAttribute("d","M"+x+" 15V119");mark.setAttribute("class","cursor");
        panel.append(mark);
      }
    }
  }
  function finishReelClip(){
    const reel=runningReel;
    if(!reel||reel.group!==journey||reel.rows[reel.index].id!==clip?.id)return;
    clearTimeout(reel.timer);
    if(reel.index+1===reel.rows.length){
      reel.done=true;
      section="timing";journeyLink();journeySide();return;
    }
    const n=reel.index+1;
    reel.timer=setTimeout(()=>{
      if(reel===runningReel&&frame.ended&&journey===reel.group)queueItem(n);
    },650);
  }
  function offerReel(g){
    if(g.kind!=="cold"||section!=="timing"||runningReel)return;
    const rows=g.episodes.flatMap(e=>e.attempts).sort((a,b)=>a.end_s-b.end_s);
    if(rows.length!==g.total||!rows.every(r=>g.films.includes(r.id)&&r.simulated&&data.proposals[r.id]?.native===r.native))return;
    const c=rows.filter(r=>r.credited);
    if(c.length!==g.solved||c.length<6||Math.abs(c[5].end_s-g.six)>.001||Math.abs(rows.at(-1).end_s-g.ten)>.001)return;
    const wrap=document.createElement("div");
    wrap.className="full-replay";
    const start=document.createElement("button");
    start.id="begin-reel";start.type="button";start.className="trace-run";
    start.textContent="▶ 按完成时间连播全部 "+rows.length+" 次";
    start.onclick=()=>startReel(g,rows);
    wrap.append(start);
    const panel=$("journey-chart");
    panel.insertBefore(wrap,panel.querySelector("svg.journey-clock")?.nextSibling||null);
  }
  function stepButtons(g,m,original){
    if(m.kind==="repair")return original;
    const list=g.episodes.find(e=>e.n===m.n)?.attempts;
    if(!list||list.length<2)return original;
    const index=new Map(g.films.map(id=>[id,data.movies.find(x=>x.id===id)]));
    if(list.filter(r=>index.has(r.id)).length<2)return original;
    return '<div class="segments retry-list" role="group" aria-label="同一摆位各次尝试"><span>摆位 '+m.n+'</span>'+list.map(r=>{
      const v=index.get(r.id);
      if(!v)return '<span class="no-record" title="'+esc(outcome(r))+'">第'+r.attempt+'次 · '+(r.simulated?"无片":"未入仿真")+'</span>';
      return '<button type="button" data-attempt="'+esc(v.id)+'" data-cleared="'+!!v.credited+'" aria-pressed="'+(v.id===m.id)+'" title="'+esc(filmLabel(v))+'">第'+r.attempt+'次</button>';
    }).join("")+'</div>';
  }

  const focusButton=document.createElement("button");
  focusButton.type="button";
  focusButton.id="focus-points";
  focusButton.setAttribute("aria-controls","picture");
  focusButton.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10" cy="10" r="7.3"/><path d="M15.3 15.3 21 21M6.8 10h6.4"/><path id="mag-plus" d="M10 6.8v6.4"/></svg>';
  $("full").before(focusButton);
  let focusBox="";
  // Use a single crop covering the entire trajectory, in the original image coordinates.
  // Apply the same transform to decoded video and measured point overlays in all layouts.
  function cropOf(samples){
    let x0=1280,x1=0,y0=720,y1=0;
    for(const row of samples)for(const list of [row.targets,row.contacts])for(const point of list){
      if(!point||!point.every(Number.isFinite))continue;
      const [x,y]=point;
      x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);
    }
    if(x1<x0||y1<y0)return "";
    const scale=Math.min(2.25,1280/(x1-x0+190),720/(y1-y0+150));
    if(!(scale>1.03))return "";
    const shift=f=>(100*Math.min(0,Math.max(1-scale,.5-f*scale)))+"%";
    return "translate("+shift((x0+x1)/2560)+","+shift((y0+y1)/1440)+") scale("+scale+")";
  }
  function toggleFocus(enable){
    const zoomed=!!(enable&&focusBox);
    for(const layer of [frame,overlay])layer.style.transform=zoomed?focusBox:"";
    focusButton.disabled=!focusBox;
    focusButton.setAttribute("aria-pressed",String(zoomed));
    focusButton.title=zoomed?"恢复完整画面":"放大抓取区域";
    focusButton.setAttribute("aria-label",focusButton.title);
  }
  focusButton.onclick=()=>toggleFocus(focusButton.getAttribute("aria-pressed")!=="true");
  toggleFocus(false);


  function clearVideo(id) {
    focusBox="";toggleFocus(false);
    if(!id||runningReel?.autoplay!==id)endReel();
    frame.onloadeddata=null;
    ++generation;
    pending?.abort();
    if(callback && frame.cancelVideoFrameCallback)frame.cancelVideoFrameCallback(callback);
    callback=null;
    frame.onloadedmetadata=null;frame.onerror=null;frame.onseeked=null;
    frame.pause();frame.removeAttribute("src");frame.load();
    if(url)URL.revokeObjectURL(url);
    url=null;proof=null;preview=false;playingFrame=-1;
    ctx.clearRect(0,0,overlay.width,overlay.height);
    $("center-play").hidden=true;
    $("film-state").textContent="正在校验录像与同帧数据…";
    $("film-detail").open=false;
    $("phase").textContent="";$("jumps").replaceChildren();$("clock").textContent="";
    $("film-note").textContent="";$("proof").replaceChildren();$("progress").value=0;
  }
  function showControls() {
    $("play").textContent=frame.paused?"▶":"Ⅱ";
    $("play").setAttribute("aria-label",frame.paused?"播放":"暂停");
    $("center-play").hidden=!proof||!frame.paused||!preview;
  }
  function setFrame(index) {
    if(!proof || !Number.isFinite(index))return;
    frame.pause();
    preview=false;showControls();
    frame.currentTime=Math.min(index/proof.fps+.001,Math.max(0,frame.duration-.001));
    draw(index);
  }
  function play() {
    if(!proof||frame.readyState<1)return;
    if(frame.paused){
      if(preview||frame.ended||frame.currentTime>=frame.duration-.01)frame.currentTime=0;
      preview=false;
      frame.play().catch(()=>showControls());
    }else frame.pause();
  }
  function draw(index) {
    if(!proof)return;
    const i=Math.min(proof.frames-1,Math.max(0,index));
    const sample=proof.samples[i];
    playingFrame=i;
    ctx.clearRect(0,0,1280,720);
    const raw=sample.contacts, keep=sample.kept.map(k=>raw[k]);
    const markers={targets:sample.targets,contacts:raw,kept:keep};
    const symbols={targets:"采样目标",contacts:"实测接触",kept:"简化保留"};
    for(const item of all("#layers [data-layer]")) {
      const kind=item.dataset.layer;
      const points=markers[kind]||[];
      if(!item.querySelector("span"))item.append(document.createElement("span"));
      item.querySelector("span").textContent=" "+points.length;
      item.setAttribute("aria-label",symbols[kind]+" "+points.length+" 个点");
      if(item.getAttribute("aria-pressed")!=="true")continue;
      for(const point of points) {
        if(!point || !point.every(Number.isFinite))continue;
        const [x,y]=point;
        ctx.save();ctx.translate(x,y);ctx.lineJoin="round";ctx.lineCap="round";
        ctx.beginPath();
        if(kind==="targets"){ctx.moveTo(0,-17);ctx.lineTo(17,0);ctx.lineTo(0,17);ctx.lineTo(-17,0);ctx.closePath();}
        else ctx.arc(0,0,kind==="contacts"?5:11,0,Math.PI*2);
        ctx.strokeStyle="#122438";ctx.lineWidth=kind==="contacts"?3:7;ctx.stroke();
        if(kind==="contacts"){ctx.fillStyle="#ffbc36";ctx.fill();}
        else{ctx.strokeStyle=kind==="kept"?"#36ffdb":"#ff70b4";ctx.lineWidth=4;ctx.stroke();}
        ctx.restore();
      }
    }
    $("phase").textContent=(stages[sample.phase]||"实测")+" · "+(i+1)+"/"+proof.frames;
    $("progress").value=i;
    $("clock").textContent=clock(i/proof.fps)+" / "+clock(proof.frames/proof.fps);
    for(const jump of all("#jumps button"))mark(jump,"aria-current",jump.dataset.phase===sample.phase);
  }
  function indexAt(seconds) {return Math.floor(seconds*proof.fps+.0001);}
  function sampleDetails(m, movie, samples) {
    const list=[["物体",title(m.asset)],["控制手",hand(m.side)+" · "+(m.side==="left"?"hand1":"hand2")],
      ["机位","正面 · 俯视 24°"],["视频",m.frames+" 帧 · "+m.fps+" fps"],["关键点受力复核",m.keypoint_certificate?"通过":"未完整通过"]];
    if(Number.isFinite(m.seed))list.push(["随机种子",m.seed]);
    if(m.draws)list.push(["有效候选 / 抽样",m.valid+" / "+m.draws]);
    $("proof").innerHTML=pairs(list)+'<p class="note-text">按源模型和物理轨迹重渲染。粉色菱形标出采样位置，橙点为实测接触，青圈标出保留点。同一台相机按物体高度调整距离。</p>'+
      [["试次",m.id],["物体 SHA-256",m.source],["控制计划 SHA-256",m.plan],["物理记录 SHA-256",m.native],["录像 SHA-256",m.sha]]
        .map(([k,v])=>'<p class="small">'+k+'</p><p class="hash">'+esc(v)+'</p>').join("")+
      '<div class="dlset"><button id="save-video" type="button">录像 MP4</button><button id="save-data" type="button">逐帧数据 JSON</button><a id="solo-film">单独打开 ↗</a></div>';
    $("save-video").onclick=()=>save(movie,m.id+".mp4","video/mp4");
    $("save-data").onclick=()=>save(samples,m.id+".json","application/json");
    $("solo-film").href="?trial="+encodeURIComponent(m.id)+"#replay";
  }
  function validate(m,p) {
    if(!["native","source","side","plan","frames","id","fps","sha"].every(k=>p[k]===m[k])||p.samples.length!==m.frames||
       !p.samples.every((s,i)=> (!i||p.samples[i-1].tick<s.tick)&&s.kept.every(n=>Number.isInteger(n)&&s.contacts[n]))||
       p.angle[0]!==0||p.angle[1]!==24)throw Error("回放和试次不匹配，已停止加载");
  }
  async function loadFilm(m) {
    clearVideo(m.id);
    clip=m;
    $("film-title").textContent=title(m.asset);
    const id=generation;
    pending=new AbortController();
    const fail=message=>{
      if(id!==generation)return;
      clearVideo();
      $("film-state").textContent=message;
    };
    try{
      const [videoBytes,sampleBytes]=await Promise.all([bytes(m.file+".mp4",m.sha,pending.signal),bytes(m.file+".json",m.sampleSha,pending.signal)]);
      if(id!==generation)return;
      const parsed=JSON.parse(new TextDecoder().decode(sampleBytes));
      validate(m,parsed);
      proof=parsed;
      const frames=proof.samples;
      focusBox=cropOf(frames);toggleFocus(false);
      const center=phase=>{
        const start=frames.findIndex(s=>s.phase===phase);
        return start<0 ? -1 : start+Math.floor(frames.filter(s=>s.phase===phase).length/2);
      };
      let best=center("AIR_HOLD");
      if(best<0||!frames[best].contacts.length)best=frames.reduce((a,s,i)=>s.contacts.length>frames[a].contacts.length?i:a,0);
      for (const [phase,label] of [["INITIALIZE","开始"],["CLOSE","合指"],["LIFT","抓起"],["AIR_HOLD","悬停"],["PLACE","放回"],["OBSERVE","结果"]]) {
        const index=phase==="INITIALIZE"?0:center(phase);
        if(index<0)continue;
        const b=document.createElement("button");b.type="button";b.textContent=label;b.dataset.phase=phase;
        b.onclick=()=>setFrame(index);$("jumps").append(b);
      }
      $("progress").max=frames.length-1;
      $("film-note").textContent=[hand(m.side),m.pose==="side"?"横放":"竖放",m.same_pose===false?"换位，未计入通过率":"",m.radius?m.radius/10+" cm 偏移":"",outcome(m),
        m.stable?(m.keypoint_certificate?"受力复核通过":"受力未完整通过"):""].filter(Boolean).join(" · ");
      sampleDetails(m,videoBytes,sampleBytes);
      url=URL.createObjectURL(new Blob([videoBytes],{type:"video/mp4"}));
      frame.onerror=()=>fail("当前设备无法播放这段录像");
      frame.onloadedmetadata=()=>{
        if(id!==generation)return;
        if(frame.videoWidth!==1280||frame.videoHeight!==720||Math.abs(frame.duration-m.frames/m.fps)>.01)return fail("时长或画幅不匹配");
        frame.playbackRate=Number($("speed").value);
        if(runningReel?.autoplay===m.id){
          const queue=runningReel;
          runningReel.autoplay=null;
          preview=false;frame.muted=true;
          const playStart=()=>{
            if(id!==generation||!proof||queue!==runningReel)return;
            frame.onloadeddata=null;
            $("film-state").textContent="";draw(0);showControls();
            frame.play().catch(()=>{if(id===generation){preview=true;showControls();}});
          };
          if(frame.readyState>=2)playStart();else frame.onloadeddata=playStart;
          return;
        }
        preview=true;
        frame.currentTime=best/m.fps+.001;
        draw(best);
      };
      frame.onseeked=()=>{
        if(id!==generation||!proof)return;
        $("film-state").textContent="";draw(indexAt(frame.currentTime));showControls();
      };
      if(frame.requestVideoFrameCallback){
        const tick=(_,metadata)=>{
          if(id!==generation||!proof)return;
          if(!frame.seeking && !frame.paused)draw(indexAt(metadata.mediaTime));
          callback=frame.requestVideoFrameCallback(tick);
        };
        callback=frame.requestVideoFrameCallback(tick);
      }
      frame.src=url;frame.load();
    }catch(e){if(e.name!=="AbortError")fail(e.message);}
  }
  frame.onplay=frame.onpause=showControls;
  frame.onended=()=>{if(proof){draw(proof.frames-1);showControls();finishReelClip();}};
  frame.ontimeupdate=()=>{if(proof&&!frame.requestVideoFrameCallback&&!frame.seeking)draw(indexAt(frame.currentTime));};
  $("play").onclick=$("center-play").onclick=frame.onclick=play;
  $("progress").oninput=e=>setFrame(Number(e.target.value));
  $("speed").onchange=e=>{frame.playbackRate=Number(e.target.value);};
  $("full").onclick=async()=>{
    const screen=$("screen");
    try{
      if(document.fullscreenElement)return await document.exitFullscreen();
      if(screen.requestFullscreen)return await screen.requestFullscreen();
    }catch{}
    screen.classList.toggle("expanded");
  };
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape")$("screen").classList.remove("expanded");
  });
  const layers=all("#layers [data-layer]");
  function refreshLayers(){
    const clean=layers.every(b=>b.getAttribute("aria-pressed")==="false");
    $("clean").textContent=clean?"显示关键点":"看原片";
    $("clean").setAttribute("aria-pressed",String(clean));
    if(clean)toggleFocus(false);
    if(proof)draw(playingFrame);
  }
  for(const b of layers)b.onclick=()=>{b.setAttribute("aria-pressed",String(b.getAttribute("aria-pressed")!=="true"));refreshLayers();};
  $("clean").onclick=()=>{
    const visible=$("clean").getAttribute("aria-pressed");
    for(const b of layers)b.setAttribute("aria-pressed",visible);
    refreshLayers();
  };
  function describe(m) {
    if(m.kind==="digits"&&m.pose==="side")return "横放探索 · "+hand(m.side)+" · "+outcome(m);
    if(m.kind==="digits")return (m.digits===5?"五指":"三指")+"对照 · "+hand(m.side)+" · "+m.radius/10+" cm · #"+m.n+" · "+(m.credited?"通过":outcome(m));
    const postfix=m.radius?" · "+m.radius/10+" cm":"";
    if(m.kind==="adapted")return "适配后 "+filmLabel(m)+postfix;
    if(m.kind==="diagnostic")return "原位对照 · "+hand(m.side)+" · 摆位 "+m.n+postfix;
    if(m.kind==="repair")return "补测 "+filmLabel(m)+postfix;
    if(m.kind==="control")return "调整后 · "+hand(m.side)+" · 摆位 "+m.n+postfix;
    if(m.pair&&m.version==="before")return "调整前 · "+hand(m.side)+" · 摆位 "+m.n+postfix;
    if(m.kind==="support")return "支座复验 "+filmLabel(m)+postfix;
    if(m.kind==="validation")return (m.pose==="side"?"横放复验 ":m.pose==="inverted"?"轴向校正 ":"独立复验 ")+filmLabel(m)+postfix;
    if(m.series==="system-v2")return "第 2 批 "+filmLabel(m)+postfix;
    if(m.kind==="guide")return "试管架 "+filmLabel(m)+postfix;
    if(m.kind==="guide_demo")return (m.fixture==="sleeve"?"导向套试抓":"试管架试抓")+" · "+hand(m.side)+" · #"+m.n+" · "+outcome(m);
    if(m.kind==="pilot")return (m.pose==="side"?"横放试抓":"开发试抓")+" · "+hand(m.side)+" · #"+m.n+" · "+(m.credited?"通过":m.stable?"受力未过":outcome(m));
    if(m.kind==="retry"||m.kind==="cold")return filmLabel(m)+(m.radius?" · "+m.radius/10+" cm":"");
    const stage = m.kind==="paired" && m.k ? (m.k===1?"首轮":"第 "+m.k+" 轮") :
      m.kind==="forward" ? "复验 "+(m.batch||"") : m.kind==="flask" ? "历史验证" :
      m.id==="tube-forward-example"?"早期试验":m.id==="tube-diagnostic"?"调参对照":m.pose==="side"?"横放":"竖放";
    return [stage,hand(m.side),m.radius?m.radius/10+" cm":"",m.n?"#"+m.n:"",m.stable?"放稳":m.pickup?"已抓起":"失败"].filter(Boolean).join(" · ");
  }
  function chooseMovie(movies,preferred) {
    const m=movies.find(x=>x.id===preferred)||movies[0];
    if(!m){clearVideo();$("film-state").textContent="此组暂无录像";return;}
    const names=movies.map(describe), seen={};
    $("selection").innerHTML=options(movies.map((v,i)=>{
      const label=names[i], same=names.filter(n=>n===label).length>1;
      seen[label]=(seen[label]||0)+1;
      return [v.id,label+(same?" · "+seen[label]:"")];
    }),m.id);
    $("selection").hidden=page==="replay";
    $("selection").onchange=()=>{
      const selected=movies.find(x=>x.id===$("selection").value);
      link(page,{object:active.id,film:selected.id,detail:chart});
      loadFilm(selected);
    };
    loadFilm(m);
  }
  function compare() {
    const cases=data.cases, latest=cases.map(x=>last(x.rounds).k);
    const kth=unique(latest).length===1?"第 "+latest[0]+" 轮":"最新一轮";
    const head=["物体","首轮",kth,"累计解决","新摆位 · 3 / 5 cm"];
    const rows=cases.map(c=>{
      const initial=c.rounds[0],g=last(c.rounds),fresh=last(c.validation);
      const label=latest.every(k=>k===g.k)?pct(g.stable):"第 "+g.k+" 轮 · "+pct(g.stable);
      const forward=fresh ? '<span class="pair-rate" title="'+esc(fresh.policy)+'">'+fresh.groups.map(r=>'<span class="'+grade(r.stable)+'">'+frac(r.stable)+'</span>').join("")+'</span>' : "待复验";
      return '<tr data-object="'+esc(c.id)+'"><td><button type="button" aria-pressed="false">'+esc(c.title)+'<span class="select-indicator">›</span></button></td>'+
        '<td>'+frac(initial.stable)+'</td><td><span class="big '+grade(g.stable)+'">'+frac(g.stable)+'</span><span class="rate-note">'+label+'</span>'+(unique(latest).length>1?'<span class="k-short">第'+g.k+'轮</span>':'')+'</td>'+
        '<td>'+frac(g.unique)+'</td><td>'+forward+'</td></tr>';
    });
    $("comparison").innerHTML='<div class="surface">'+table(head,rows,"竖放固定摆位，首轮与最新轮的稳定抓放结果")+'</div>';
    for(const row of all("#comparison tr[data-object]")){
      row.onclick=()=>{
        if(row.dataset.object===active?.id)return;
        link(page,{object:row.dataset.object,detail:chart});
        inspection(row.dataset.object);
      };
    }
  }
  const roundLabel = g => g.k===1?"首轮":"第 "+g.k+" 轮";
  const handCounts = g => ["left","right"].filter(s=>g.byHand[s][1]>0).map(s=>hand(s)+" "+frac(...g.byHand[s])).join(" · ");
  function timings(c,g) {
    const t=g.times;
    const tasks=[["读取模型与准备",duration(t.prep)],["自动采样与拟合",duration(t.sample)],["机械臂规划",duration(t.plan)],["物理测试",duration(t.sim)],["结果校验",duration(t.audit)]];
    const timed=g.records.filter(r=>Number.isFinite(r.pure));
    if(t.previous>0)tasks.push(["中断与恢复",duration(t.previous)]);
    const pure=timed.length===10 ? timed.reduce((sum,r)=>sum+r.pure,0)/10 : null;
    return '<div class="detail-lead">'+stats([[pure!==null?"单次纯采样均值":"单次采样与拟合均值",duration(pure??t.sample/10)],["10 次整组用时",duration(g.ten)],["本组第 6 次成功",duration(g.six)],["稳定抓放",frac(g.stable)]])+'</div>'+
      pairs(tasks)+'<p class="copy">'+(pure!==null?"纯采样只计候选生成和排序，不含指垫拟合。":"本组未分开计时。")+'各环节为 10 次耗时之和，整组按实际起止时间计算，并行任务会重叠。</p>';
  }
  function attr(group) {
    return group.kind==="forward" ? group.radius/10+" cm · "+handCounts(group) : roundLabel(group)+" · "+handCounts(group);
  }
  function groups(c) {return [...c.rounds,...c.validation.flatMap(v=>v.groups)];}
  function threshold(c) {
    const t=c.threshold;
    if(!t)return '<p class="muted-line">还没有单轮完成 6/10。每轮的计划失败也计入分母。</p>';
    return '<p class="muted-line">首次达到 6/10 在第 '+t.k+' 轮，用时 '+duration(t.within)+'。从首轮开始计入前序失败和调试等待，共 '+duration(t.elapsed)+'。</p>';
  }
  function filmSide(c) {
    const g=last(c.rounds);
    const entries=[["rounds","逐轮结果"],["timing","耗时"],["test","独立复验"],["stages","各阶段"]];
    $("analysis").innerHTML='<div class="tabset" role="group" aria-label="详细指标">'+entries.map(([id,label])=>
      '<button type="button" data-chart="'+id+'" aria-pressed="'+String(id===chart)+'">'+label+'</button>').join("")+'</div><div id="chart"></div>';
    for(const b of all("button[data-chart]"))b.onclick=()=>{
      chart=b.dataset.chart;
      link(page,{object:c.id,film:$("selection").value,detail:chart});
      filmSide(c);
    };
    if(chart==="rounds"){
      const films=data.movies.filter(m=>m.kind==="paired"&&m.pose==="upright"&&m.asset===c.id);
      const recordLink=r=>{
        const video=films.filter(m=>m.k===r.k).sort((a,b)=>(+b.stable- +a.stable)||(+b.keypoint_certificate- +a.keypoint_certificate))[0];
        return video?'<button type="button" data-record="'+esc(video.id)+'" aria-label="播放'+roundLabel(r)+'录像">'+roundLabel(r)+' <span>▶</span></button>':roundLabel(r);
      };
      $("chart").innerHTML='<div class="detail-lead"><b class="'+grade(g.stable)+'">'+pct(g.stable)+'</b>'+roundLabel(g)+'稳定放回<p>'+handCounts(g)+' · 受力复核 '+frac(g.certified)+'</p></div>'+
        '<div class="round-log">'+table(["轮次","抓起","稳定放回","累计解决"],[...c.rounds].reverse().map(r=>[recordLink(r),frac(r.lifted),
        '<div class="meter"><span class="track-grip"><i style="width:'+pct(r.stable)+'"></i></span>'+frac(r.stable)+'</div>',frac(r.unique)]),"逐轮抓放")+'</div>'+
        '<p class="muted-line">累计解决只统计至少成功过一次的摆位，每个摆位只算一次。每轮都重跑原来的 10 个摆位。</p>'+
        (c.threshold?'<p class="copy">第 '+c.threshold.k+' 轮首次达到 6/10。</p>':'<p class="copy">尚无单轮达到 6/10。</p>');
      for(const button of all("#chart [data-record]"))button.onclick=()=>{
        const select=$("selection");
        select.value=button.dataset.record;
        select.onchange();
        if(frame.getBoundingClientRect().top<0)frame.scrollIntoView({block:"center",behavior:"smooth"});
      };
    }else if(chart==="test"){
      if(!c.validation.length){$("chart").innerHTML='<p class="copy">独立复验尚未形成完整的两组记录。</p>';return;}
      const forward=last(c.validation);
      const set=forward.groups;
      $("chart").innerHTML='<div class="detail-lead"><h3>新角度与新随机种子</h3><p>第 '+c.validation.length+' 批 · '+esc(forward.policy)+'。每档 10 次，每个摆位只试一次。</p></div>'+
        table(["偏移","抓起","稳定放回","达到 6/10"],set.map(r=>[r.radius/10+" cm",frac(r.lifted),'<b class="'+grade(r.stable)+'">'+frac(r.stable)+'</b>',duration(r.six)]),"最新独立复验")+
        set.map(r=>'<p class="copy">'+attr(r)+'，整组 '+duration(r.ten)+'</p>').join("")+
        '<p class="muted-line">不重复使用开发摆位。每档达到 8/10 为验收目标。新摆位与固定摆位分开统计。</p>'+
        (c.validation.length>1?fold("查看此前独立复验",table(["方案","3 cm","5 cm"],c.validation.slice(0,-1).map((v,i)=>[esc(v.policy),...v.groups.map(r=>frac(r.stable))]),"历史结果")):"");
    }else{
      const set=groups(c);
      const picks=set.map((row,i)=>[i,row.kind==="forward"?"复验 "+(Math.floor((i-c.rounds.length)/2)+1)+" · "+row.radius/10+" cm":roundLabel(row)]);
      $("chart").innerHTML=dropdown("group-choice","选择试验组",picks,c.rounds.length-1)+'<div id="measurements"></div>';
      const render=()=>{
        const selected=set[Number($("group-choice").value)];
        $("measurements").innerHTML=chart==="timing" ? timings(c,selected)+threshold(c):
          rates(selected)+'<p class="copy">'+handCounts(selected)+'</p><p class="muted-line">物体放稳后再复核简化接触点能否承重。只通过抓放的试次不会计入最后一项。</p>';
      };
      $("group-choice").onchange=render;render();
    }
  }
  function records(c) {
    const set=[...groups(c),...c.side];
    const choices=set.map((g,i)=>[i,(g.kind==="forward"?"独立复验 "+(Math.floor((i-c.rounds.length)/2)+1)+" · "+g.radius/10+" cm":(i>=set.length-c.side.length?"横放 · ":"竖放 · ")+roundLabel(g))]);
    $("more").innerHTML=fold("逐次结果与失败原因",
      dropdown("raw-group","试验组",choices,c.rounds.length-1)+'<div id="trials"></div>'+
      '<div class="dlset"><button type="button" id="save-group">下载本物体全部轮次 JSON</button><a href="records.html?metric=efficiency&cohort=unseen#performance">早期实验记录 ↗</a></div>',"all-runs")+
      fold("怎么看成功率和计时",
       '<p>首轮使用此前未参与训练的源模型。各轮间有人工修改算法的时间。第 2 轮起保留手别、角度和摆位，调整搜索或控制策略后重新采样。第 2 轮沿用初始种子扩大搜索，之后每轮更换种子。调试中调整过策略，各轮之间包含人工开发时间。</p>'+
       '<p>单轮的 10 次包含未生成候选、路径不可达和所有物理失败。累计数只对原有摆位去重。独立复验另取 3 cm、5 cm 的新摆位，各运行 10 次。横放不与竖放合并。</p>'+
       '<p>稳定抓放要求实际抓起，悬停至少 1 秒，水平搬运至少 20 mm，空中偏斜不超过 5°。落桌、松手、撤手后，要求物体静止，落点误差不超过 5 mm，最终姿态偏差不超过 5°。仿真过程没有附着约束或辅助外力。</p>'+
       '<p>单次纯采样只计候选生成与排序。较早轮次记录整段采样用时，包含手势调整。整组用时包括模型准备、采样、路径规划、仿真和复核。达到 6/10 指同一组内第 6 次成功回执到达的时间。录像渲染和网页发布单独进行。</p>'+
       (c.threshold?'<p>从首轮到首次达标，扣除轮与轮之间的空档，按各轮实测时长累加为 '+duration(c.threshold.working)+'。包含开发、排队和跨轮等待的实际跨度为 '+duration(c.threshold.elapsed)+'。完整达标轮的 10 次全部结束时为 '+duration(c.threshold.validationElapsed)+'。</p>':"")+
       (c.id==="tube"?'<p>单独的离心管对照沿用原接触方案和摆位，仅增加落桌前的姿态反馈，成功次数从 '+frac(data.control.initial)+' 变为 '+frac(data.control.servo)+'。此对照不计入采样轮次或独立复验。</p>':""));
    const render=()=>{
      const g=set[Number($("raw-group").value)];
      $("trials").innerHTML='<p class="copy">稳定放回 '+frac(g.stable)+' · '+handCounts(g)+' · 整组 '+duration(g.ten)+'</p>'+
        table(["序号","手别","偏移","采样","规划","仿真","空中最大偏斜","结果","受力复核","录像"],g.records.map(r=>{
          const film=r.native && data.movies.find(m=>m.native===r.native);
          return [r.n,hand(r.side),r.radius/10+" cm",duration(r.timing.sample),r.timing.plan?duration(r.timing.plan):"—",
            r.simulated?duration(r.timing.sim):"—",r.lifted?number(r.peak,2,"°"):"—",esc(outcome(r)),r.certified?"通过":r.stable?"未通过":"—",
            film?'<a href="?trial='+encodeURIComponent(film.id)+'#replay">回放</a>':"—"];
        }),"逐次实测记录");
    };
    $("raw-group").onchange=render;render();
    $("save-group").onclick=()=>save(JSON.stringify(c,null,2),c.id+"-grasp-runs.json","application/json");
  }
  function inspection(id,preferred) {
    active=data.cases.find(c=>c.id===id)||data.cases[0];
    for(const row of all("#comparison [data-object]")){
      const selected=row.dataset.object===active.id;
      row.classList.toggle("current",selected);row.querySelector("button").setAttribute("aria-pressed",String(selected));
    }
    const order=m=>m.kind==="paired"?100*m.k+(m.stable?10:0)+(m.keypoint_certificate?1:0):m.kind==="forward"?0:-1;
    const movies=data.movies.filter(m=>m.asset===active.id&&m.kind==="paired"&&m.pose==="upright").sort((a,b)=>order(b)-order(a));
    const extra=data.movies.filter(m=>m.asset===active.id&&m.kind==="forward");
    chooseMovie([...movies,...extra],preferred);
    filmSide(active);records(active);
  }
  function metrics(m) {
    const html='<div class="detail-lead"><h2>'+esc(m.same_pose===false?"换位未计入":outcome(m))+'</h2><p>Isaac Sim · '+hand(m.side)+' · '+(m.pose==="side"?"横放":"竖放")+'</p></div>'+
      stats([["最大抬升",number(m.lift_mm,1," mm")],["搬运距离",number(m.carry_mm,1," mm")],["稳定悬停",number(m.hold_s,2," 秒")],["落点误差",number(m.landing_mm,2," mm")]])+
      pairs([["空中最大偏斜",m.pickup?number(m.max_tilt_deg,2,"°"):"—"],["关键点受力",m.keypoint_certificate?"通过":"未完整通过"],["控制手",m.side==="left"?"hand1 · 左手":"hand2 · 右手"]])+
      '<p class="muted-line">统一正面机位，俯视 24°。播放时可按动作跳转，或切换三类关键点。录像来自对应物理记录的逐帧重渲染。</p>';
    $("analysis").innerHTML=html;
    if(m.pair)showReceiptComparison(m);
    if(m.loadEvidence||m.counterpart||m.kind==="adapted")reviewPayload(m);
    if(m.pose==="side"&&m.series?.startsWith("horizontal-"))$("analysis").insertAdjacentHTML("beforeend",'<p class="muted-line">横放平桌 · '+hand(m.side)+'从上方接近，无支架。</p>');
    if(m.series?.startsWith("cad-")||data.catalog.find(c=>c.asset===m.asset)?.physical==="estimated")$("analysis").insertAdjacentHTML("beforeend",'<p class="muted-line">CAD 估计物性，未使用实测质量和摩擦。</p>');
    if(m.singleBottle)$("analysis").insertAdjacentHTML("beforeend",'<p class="muted-line">源模型中瓶盖与瓶身为同一刚体。这里只验证整瓶抓放，无法测试瓶盖松动。</p>');
    if(["reagent004","stockclear"].includes(m.asset))$("analysis").insertAdjacentHTML("beforeend",'<p class="muted-line">本次只抓瓶身。与已测小号试剂瓶共用瓶身网格，独立瓶盖未装入。</p>');
    if(m.fixture||m.kind==="repair"){
      const label=m.kind==="repair"?"此片为调试补测，不计入五次内结果。":m.fixture==="sleeve"?"采用带导向套的试管架，平桌盲测单独统计。":m.fixture==="receiver"?"物体从平板上提起，放入接收孔。此项独立计分。":m.fixture==="dual"?(m.kind==="support"?"双孔支座复验。":"双孔支座开发试抓。")+"两处孔壁均参与碰撞，与平桌分开统计。":"试管架开发试抓。";
      $("analysis").insertAdjacentHTML("beforeend",'<p class="muted-line">'+label+'</p>');
    }
    $("more").replaceChildren();
    if(data.proposals[m.id]){
      $("more").innerHTML=fold("本次采样和用时",proposalPanel(null,m),"replay-proposal");
    }
    if(m.kind==="flask"){
      const p=data.pilot;
      $("more").innerHTML=fold("首次采样与后续复验",pairs([["模型准备",duration(p.prepare_s)],["候选采样",duration(p.sampling_s)],["规划",duration(p.ik_s)],["物理验证",duration(p.native_s)],["首次全流程",duration(p.total_s)]])+
        table(["复验","抓起","放稳","第 6 次成功","整组用时"],data.historical.map(g=>[g.rows[0].radius_mm/10+" cm",frac(g.lifted),frac(g.stable),duration(g.threshold_s),duration(g.ten_s)]),"历史容量瓶验收"));
      $("more").firstElementChild.open=true;
    }
  }
  function gallery(requested) {
    const movies=data.movies;
    const best=requested || movies.find(m=>m.asset==="clear_reagent_bottle_large"&&m.side==="right"&&m.stable) || movies[0];
    const ids=unique(movies.map(m=>m.asset)).sort((a,b)=>title(a).localeCompare(title(b),"zh"));
    $("gallery").innerHTML='<div class="filters">'+dropdown("object-pick","物体",ids.map(id=>[id,title(id)]),best.asset)+
      dropdown("side-pick","执行手",[],null)+dropdown("trial-pick","位姿与试次",[],null)+'</div>';
    const asset=$("object-pick"),side=$("side-pick"),trial=$("trial-pick");
    const show=(sync=true)=>{
      const m=movies.find(r=>r.id===trial.value);
      if(sync)link("replay",{trial:m.id});
      chooseMovie([m],m.id);metrics(m);replayStatus(m);
    };
    const refresh=(preferred)=>{
      const selected=movies.filter(m=>m.asset===asset.value && m.side===side.value);
      const labels=selected.map(m=>describe(m).replace(hand(m.side)+" · ",""));
      trial.innerHTML=options(selected.map((m,i)=>[m.id,labels[i]+(labels.indexOf(labels[i])!==labels.lastIndexOf(labels[i])?" · "+(i+1):"")]),preferred?.id);
      show(!preferred);
    };
    const change=preferred=>{
      const sides=unique(movies.filter(m=>m.asset===asset.value).map(m=>m.side));
      side.innerHTML=options(sides.map(s=>[s,hand(s)]),preferred?.side||side.value);
      refresh(preferred);
    };
    asset.onchange=()=>change();side.onchange=()=>refresh();trial.onchange=()=>show();
    change(best);
  }
  // Each visualized cohort has its own fixed denominators, registrations and movie IDs.
  function measuredSeries(){
    return [{index:1,cases:data.cold,models:data.coldRegistration?.models},
      {index:2,cases:data.coldNext,models:data.coldNextRegistration?.models},...(data.timedGroups||[])]
      .filter(b=>b.cases?.length);
  }
  const coldSeries=n=>measuredSeries().find(b=>b.index===n);
  function timedChoice(q){
    const rows=measuredSeries(),key=q.get("object"),film=q.get("film");
    const byFilm=film&&rows.find(b=>b.cases.some(c=>c.groups.some(g=>g.films.includes(film))||adaptationFor(c.id)?.films.includes(film)));
    if(byFilm)return byFilm.index;
    const byName=key&&rows.find(b=>b.cases.some(c=>c.id===key));
    if(byName)return byName.index;
    const given=coldSeries(Number(q.get("batch")));
    if(given)return given.index;
    return 1;
  }
  function timedNames(){
    const rows=measuredSeries();
    return rows.map((b,i)=>[b.index,"第 "+b.index+" 组"+(b.cases.length<3?" · "+b.cases.length+"/3":i===rows.length-1?" · 最新":"")]);
  }
  function timedOptions(selected){
    const rows=measuredSeries();
    const active=options(timedNames(),selected);
    const byObject=rows.map(b=>{
      const values=b.cases.map(c=>{
        const g=c.groups[0], foot=g.reusedSurfaces?.length?" · 复用网格":g.related?" · 相近模型":g.registration?.loadFailure?" · 修复接入":g.intervention?" · 适配接入":"";
        return ["asset-"+c.id,c.title+"　"+g.first+" → "+frac(g.solved)+foot];
      });
      return '<optgroup label="第 '+b.index+' 组 · 首试 → 5 次内">'+options(values,null)+'</optgroup>';
    });
    return '<optgroup label="按组查看">'+active+'</optgroup>'+byObject.join("");
  }
  function tableTime(s,long=false){
    if(!Number.isFinite(s))return "未达标";
    const n=Math.round(s);
    const h=Math.floor(n/3600);
    const mm=String(Math.floor(n/60)%60);
    const text=(h||long?h+":"+mm.padStart(2,"0"):mm)+":"+String(n%60).padStart(2,"0");
    return '<time datetime="PT'+n+'S" aria-label="'+esc(duration(n))+'" title="'+esc(duration(n))+'">'+text+'</time>';
  }

  function visitNotes(g){
    const r=g.registration;
    if(!r)return "";
    const scope=r.bodyOnly?"原场景中的瓶盖是独立部件。本组只测试 "+number(r.body_g,1," g")+" 的瓶身，不计作带盖抓放。":"";
    const meta=r.shared?"引用原场景中的实体，保留碰撞、质量及物理材质。":"使用登记过的源文件。";
    const process=r.loadFailure?"首次加载失败后人工修复了场景接入。保留最初的计时起点，至重新登记用时 "+duration(r.resume_s)+"，包含排队。":"";
    const close=r.related?"该量筒与第 1 组的量筒等高、等重。抓取半径相差 "+number(r.difference_mm,3," mm")+"，属于近似模型。":"";
    return "<p>"+scope+meta+process+close+"共 "+r.workers+" 个验证进程。</p>";
  }
  function supportedRates(r){
    const groups=r.supports||[];
    if(!groups.length)return "";
    const all=groups.flatMap(g=>g.episodes.flatMap(e=>e.attempts));
    const films=all.filter(t=>t.film);
    const seat=groups.some(g=>g.fixture==="receiver")?"收纳孔座":"双孔支座";
    return '<section class="lateral-result supported-result"><h3>竖放 · '+seat+'</h3>'+
      table(["偏移","首试","3 次内","最终","用时"],groups.map(g=>[
        g.radius/10+" cm",frac(g.first),frac(g.stages[2]?.solved??g.solved),frac(g.solved),shortTime(g.ten)
      ]),"每档十个摆位，支座单独计分")+
      '<p class="small">有实体支座参与碰撞，与平桌分开统计。'+unique(groups.map(g=>"每个摆位最多 "+g.limit+" 次")).join("，")+'。</p>'+
      (films.length?'<div class="series-steps">'+films.map(v=>'<a href="?trial='+encodeURIComponent(v.film)+'#replay">'+v.radius/10+' cm · '+hand(v.side)+' · '+esc(certificate(v))+' ↗</a>').join("")+'</div>':"")+
      fold("展开支座测试记录",table(["偏移","摆位","次数","手别","结果"],all.map(v=>[v.radius/10+" cm",v.n,v.attempt,hand(v.side),esc(certificate(v))]),"带支座逐次明细"))+'</section>';
  }
  function latestProgress(r,list){
    if(!list.length)return "";
    const current=[30,50].map(mm=>last(list.filter(g=>g.radius===mm))).filter(Boolean);
    const history=list.filter(g=>!current.includes(g));
    const stats=items=>table(["偏移","首试","3 次内","5 次内","用时"],items.map(g=>[
      g.radius/10+" cm",frac(g.first),frac(g.stages[2]?.solved??g.solved),'<b class="'+grade(g.solved)+'">'+frac(g.solved)+'</b>',shortTime(g.ten)
    ]),"每档十个摆位，时间为分和秒");
    const trials=current.flatMap(g=>g.episodes.map(e=>({g,e,runs:e.attempts.filter(v=>v.film)}))).filter(t=>t.runs.length>=2);
    const pick=trials.sort((a,b)=>Number(b.e.passed)-Number(a.e.passed)||b.runs.length-a.runs.length)[0];
    const highlight=pick?'<div class="series-steps highlight-sequence"><span>'+pick.g.radius/10+' cm · 摆位 '+pick.e.n+'</span>'+
      pick.runs.map(x=>'<a href="?trial='+encodeURIComponent(x.film)+'#replay">第 '+x.attempt+' 次'+(x.credited?"通过":"失败")+' ↗</a>').join("")+'</div>':"";
    const shown=unique(list.map(g=>g.series||g.tag));
    const older=history.length?fold("查看往期批次",table(["批次","偏移","首试","3 次内","5 次内","用时"],history.map(g=>[
      shown.indexOf(g.series||g.tag)+1,g.radius/10+" cm",frac(g.first),frac(g.stages[2]?.solved??g.solved),frac(g.solved),shortTime(g.ten)
    ]),"历次完整试验，未合并计分"),"earlier-rates"):"";
    return '<section class="latest-rates"><h3>竖放 · 平桌</h3>'+stats(current)+highlight+older+'</section>';
  }
  function recoveryCell(g){
    if(!g)return '<span class="small">—</span>';
    const text=g.first===g.solved?"":'<span class="rate-before">'+frac(g.first)+' → </span>';
    return text+'<b class="'+grade(g.solved)+'">'+frac(g.solved)+'</b>';
  }


  let batch=1;
  const requestedBatch=(q,isAuto)=>{
    if(!(isAuto?data.repeatReady:data.coldNextReady))return 1;
    if(!isAuto)return timedChoice(q);
    const next=data.second;
    const id=q.get("object"), movie=q.get("film");
    if(movie){
      const hit=g=>g.films.includes(movie)||g.corrections?.some(e=>e.runs.some(r=>r.film===movie));
      if(next.some(c=>c.groups.some(hit))||(!isAuto&&data.adapted?.some(c=>c.groups.some(hit))))return 2;
      return 1;
    }
    if(q.get("setup")==="guide")return 1;
    if(q.get("setup")==="adapted"||q.get("batch")==="2")return 2;
    if(q.get("panel")==="repairs")return 1;
    if(q.get("batch")==="1")return 1;
    if(isAuto||q.get("batch")==="2")return 2;
    return next.some(c=>c.id===id)?2:1;
  };
  function addBatchChooser(q,isAuto,open){
    document.querySelector(".titleline")?.classList.remove("with-batch");
    $("batch-selector")?.remove();
    batch=1;
    if(mode==="development"||!(isAuto?data.repeatReady:data.coldNextReady))return;
    const select=document.createElement("select");
    batch=requestedBatch(q,isAuto);
    select.id="batch-selector";select.setAttribute("aria-label",isAuto?"切换独立复验批次":"按批次或物体切换新模型");
    select.innerHTML=isAuto?options([[2,"第 2 批 · 最新"],[1,"第 1 批"]],batch):timedOptions(batch);
    const head=document.querySelector(".titleline");
    head.classList.add("with-batch");head.append(select);
    select.onchange=()=>{
      const params={batch:select.value,panel:section==="repairs"?"progress":section};
      if(isAuto)Object.assign(params,{object:active.id,offset:radius});
      else if(select.value.startsWith("asset-")){
        params.object=select.value.slice(6);
        params.batch=measuredSeries().find(b=>b.cases.some(c=>c.id===params.object)).index;
      }
      open(mode,params);
    };
  }
  function showReceiptComparison(m){
    const prior=m.version==="before", s=m.support;
    const card=document.createElement("section");
    card.id="pair-comparison";
    const label=prior?"原搬运方向":"调整后";
    const mm=val=>number(Math.abs(val),1," mm");
    const outside=s.legacy_target_mm<0;
    const line=(name,position,here)=>'<div class="result-line'+(here?" here":"")+'"><span>'+name+'</span><b>'+position+'</b></div>';
    card.innerHTML='<div class="flexline"><h3>落点对照 · 摆位 '+m.n+'</h3><span class="small">正在看'+label+'</span></div>'+
      line("调整前", (outside?"越出桌边 ":"距桌边 ")+mm(s.legacy_target_mm),prior)+
      line("调整后","距桌边 "+mm(s.planned_mm),!prior)+
      '<p>同一初始位置、朝向和手势，搬运 '+mm(s.step_mm)+'。仅改变搬运方向，按计划瓶底中心到桌边的距离比较。对照单列。</p>'+
      (m.partner?'<button type="button" id="pair-switch">切换到'+(prior?"调整后":"调整前")+'录像 ↗</button>':"");
    $("analysis").prepend(card);
    if(m.partner)$("pair-switch").onclick=()=>{
      const p=data.movies.find(x=>x.id===m.partner);
      if(!p||m.pair!==p.pair||p.side!==m.side||p.source!==m.source)return;
      link("replay",{trial:p.id});currentView=null;route();
      $("pair-switch")?.focus({preventScroll:true});
    };
  }
  function comparisons(r){
    if(!r.comparisons?.length)return "";
    const list=r.comparisons;
    const rows=list.map(c=>{
      const h=c.margin;
      const click=(rec,txt)=>rec.film?'<a class="trial-film" href="?trial='+encodeURIComponent(rec.film)+'#replay">▶ '+txt+'</a>':txt;
      return ["#"+c.n,click(c.prior,"失败"),click(c.current,c.current.credited?"通过":"失败"),number(h.legacy_target_mm,1)+" → "+number(h.planned_mm,1)];
    });
    const demo=list.find(c=>c.prior.film&&c.current.film);
    const ribbon=demo?'<p class="comparison-link"><a href="?trial='+encodeURIComponent(demo.current.film)+'#replay">对照回放 · 放下时为何滑落？ ↗</a></p>':"";
    return ribbon+fold("搬运方向对照 · "+list.length+" 个原摆位",
        '<p>仅针对早期 5 cm 放置失败的摆位。保持位置、朝向、手势和搬运距离，调整搬运方向。表中负值表示计划落点在桌外。该组不计入独立复验。</p>'+
        table(["摆位","调整前","调整后","距桌边（mm）"],rows,"同一摆位对照"),"carry-tests");
  }
  function sideName(g){
    return unique(g.episodes.flatMap(e=>e.attempts).map(t=>hand(t.side))).join("、");
  }
  function sideLatest(r){
    const groups=new Map();
    for(const g of r.sideTests||[])groups.set(sideName(g)+"-"+g.radius,g);
    return [...groups.values()];
  }
  function sideComplete(r){
    const tests=sideLatest(r);
    return tests.length>0&&unique(tests.map(sideName)).every(h=>[30,50].every(mm=>tests.some(g=>sideName(g)===h&&g.radius===mm)));
  }
  function lateralResults(r){
    const set=r.sideTests||[];
    if(!set.length)return "";
    const labels=unique(set.map(sideName));
    const rows=set.map(g=>{
      const demo=g.episodes.flatMap(e=>e.attempts).find(t=>t.credited&&t.film);
      return [(labels.length>1?sideName(g)+" · ":"")+g.radius/10+" cm",frac(g.first),frac(g.stages[2]?.solved??g.solved),frac(g.solved),demo?'<a href="?trial='+encodeURIComponent(demo.film)+'#replay">▶ 播放</a>':"—"];
    });
    const lo=Math.min(...set.map(g=>g.yaw[0])),hi=Math.max(...set.map(g=>g.yaw[1]));
    const start=set.flatMap(g=>g.episodes).find(e=>e.attempts.filter(x=>x.film).length>=2);
    return '<section class="lateral-result"><h3>横放 · '+(labels.length>1?"分手验收":labels[0]+"从上方接近")+'</h3>'+
      table([labels.length>1?"手别与偏移":"偏移","首试","3 次内","5 次内","录像"],rows,"独立横放试管无支撑")+
      '<p class="small">直接放置在平桌上，无试管架。实测水平朝向 '+number(lo,1)+'° 到 '+number(hi,1)+'°。'+
      (labels.length>1?"两只手独立测试，各档均需通过 8 个摆位。":"这组结果只计入"+labels[0]+"横抓。")+'</p>'+
      (start?'<div class="series-steps">摆位 '+start.n+' · '+start.radius/10+' cm '+start.attempts.filter(x=>x.film).map(x=>'<a href="?trial='+encodeURIComponent(x.film)+'#replay">'+hand(x.side)+'第 '+x.attempt+' 次'+(x.credited?"通过":"失败")+' ↗</a>').join("")+'</div>':"")+'</section>'+
      groupTimes(r,set);
  }

  function groupTimes(r,set){
    if(!set.length)return "";
    const series=unique(set.map(g=>g.series||g.tag));
    const labels=set.map((g,i)=>[i,"第 "+(series.indexOf(g.series||g.tag)+1)+" 批 · "+g.radius/10+" cm"+(g.pose==="side"?" · "+sideName(g):"")]);
    return fold("分项用时与逐次结果",table(["批次","偏移","平均纯采样","仿真次数","整组用时"],set.map(g=>[
      1+series.indexOf(g.series||g.tag),g.radius/10+" cm",g.pure_mean==null?"—":duration(g.pure_mean),g.simulated,shortTime(g.ten)
    ]),"纯采样不含规划和物理验证")+'<p>纯采样只计候选生成与排序。整组时间含排队，保留重启前耗时。</p>'+
      dropdown("run-select","逐次记录",labels,set.length-1)+'<div class="asset-rows" id="asset-rows"></div>',"asset-timing");
  }
  function showAssetSteps(set){
    const select=$("run-select");
    if(!select)return;
    select.onchange=()=>{
      const shots=set[Number(select.value)].episodes.flatMap(e=>e.attempts);
      $("asset-rows").innerHTML=table(["摆位 · 次数","手别","纯采样","仿真","结果"],shots.map(a=>[
        "#"+a.n+" · "+a.attempt,hand(a.side),a.pure==null?"—":duration(a.pure),a.simulated?duration(a.timing.sim):"—",
        a.film?'<a href="?trial='+encodeURIComponent(a.film)+'#replay">▶ '+esc(certificate(a))+'</a>':esc(certificate(a))]),"同一批次与偏移的尝试");
    };
    select.onchange();
  }

  function initialEvaluation(r){
    if(!r.received?.length)return "";
    const first=r.received[0],after=r.received[1];
    const jump=h=>h.films.length?'<a class="trial-film" href="?mode=cold&amp;batch='+r.arrival+'&amp;object='+encodeURIComponent(r.asset)+
      (h.kind==="adapted"?"&amp;setup=adapted":"")+'&amp;panel=timing#performance">看用时 ↗</a>':"—";
    const rows=r.received.map(h=>[h===first?"初测":"适配后",frac(h.first),frac(h.third),frac(h.solved),jump(h)]);
    return '<section class="arrival-result"><h3>新模型计时 · 第 '+r.arrival+' 组</h3>'+
      table(["条件","首试","3 次内","5 次内","评测"],rows,"混合偏移的 10 个摆位")+
      '<p class="small">每组 3 cm、5 cm 各 5 个摆位，单列于每档 10 次的验收之外。'+(after?"适配后使用新摆位。":"")+'</p>'+
      (first.related?'<p class="small">与第 1 组量筒的质量和高度相同，按相近模型展示。</p>':"")+
      (first.intervention&&r.asset!=="vol50"?'<p class="small">接入时修复了场景加载，保留最初的计时起点。</p>':"")+
      (r.asset==="vol50"?'<p class="small">容量瓶初测经过人工加载适配，原始接触判定的问题和对照录像见计时详情。</p>':"")+
      fold("每次试验的左右手分工",table(["条件","执行手","尝试","通过"],r.received.flatMap(h=>["left","right"].map(k=>[
        h===first?"初测":"适配后",hand(k),h.hands[k].count,h.hands[k].passed
      ])),"按执行手统计尝试数和通过的摆位数"))+'</section>';
  }

  function coverage(){
    const groups=unique(data.catalog.map(r=>r.group));
    const list=[...data.catalog,...data.missing.map(id=>({asset:id,title:title(id),group:"SafeLab",missing:true}))];
    const lookup=id=>({groups:[...data.auto,...(data.repeatReady?data.second:[])].filter(c=>c.id===id).flatMap(c=>c.groups)});
    let condition="table";
    const tableGroups=r=>[...(r.tests||[]),...(lookup(r.asset)?.groups||[])];
    const tests=r=>condition==="side"?(r.sideTests||[]):condition==="seat"?(r.supports||[]):tableGroups(r);
    const latest=(r,mm)=>last(tests(r).filter(g=>g.radius===mm));
    const complete=r=>condition==="side"?sideComplete(r):[30,50].every(mm=>latest(r,mm));
    const passed=r=>condition==="side"?complete(r)&&sideLatest(r).every(g=>g.solved>=8):[30,50].every(mm=>latest(r,mm)?.solved>=8);
    const pilots=r=>r.pilots||[];
    const flat=r=>pilots(r).filter(v=>v.pose==="side");
    const pilotMatches=v=>condition==="side"?v.pose==="side":condition==="seat"?v.apparatus===true:!v.apparatus&&v.pose!=="side";
    const movieMatches=m=>condition==="side"?m.pose==="side":condition==="seat"?!!m.fixture:!m.fixture&&m.pose!=="side";
    const partial=r=>(r.unfinished||[]).filter(g=>g.condition===condition);
    const partialDetail=r=>{
      const rows=partial(r);
      if(!rows.length)return "";
      return '<section class="lateral-result in-progress"><h3>本批快照 · 尚未计分</h3>'+
        table(["偏移","已测完摆位","尝试","仿真","放稳"],rows.map(g=>[
          g.radius/10+" cm",frac(g.completed),g.attempts,g.simulated,g.stable
        ]),"本批已完成的摆位及尝试数")+
        '<p class="small">同一摆位可能尝试多次。放稳次数包含未通过关键点受力复核的尝试。测满 10 个摆位并完成复核后，再更新该档成绩。</p></section>';
    };
    const physical=r=>!!(partial(r).some(g=>g.simulated)||(condition==="table"&&r.received?.some(g=>g.simulated))||
      (condition==="side"&&lateral(r))||tests(r).some(g=>g.simulated)||pilots(r).some(v=>pilotMatches(v)&&v.simulated));
    const has=(r,pose)=>["left","right"].some(h=>r.sides?.[h+"_"+pose]>0);
    const lateral=r=>r.sideTests?.length>0||r.sideTested>0||flat(r).some(v=>v.simulated)||data.cases.find(c=>c.id===r.asset)?.side.some(g=>g.simulated>0);
    const shots=r=>data.movies.filter(m=>m.asset===r.asset);
    const bench=(r,mm)=>{
      if(condition==="table"&&r.received?.length){
        const n=last(r.received).split[mm];
        return '<b class="'+grade(n,5)+'">'+frac(n,5)+'</b>';
      }
      if(condition==="side"){
        const gs=sideLatest(r).filter(g=>g.radius===mm);
        if(gs.length>1)return gs.map(g=>'<div class="side-score">'+sideName(g).slice(0,1)+' '+recoveryCell(g)+'</div>').join("");
      }
      const g=latest(r,mm);
      return recoveryCell(g);
    };
    const stage=r=>partial(r).length?"复验中":condition==="table"&&r.arrival?(r.received.length>1?"5+5 复验":"5+5 初测"):r.missing?"缺独立源":passed(r)?"两档达标":complete(r)?"待提升":tests(r).length?"一档完成":
      physical(r)?"已试抓":condition!=="table"?"待测试":pilots(r).length?"未入仿真":"待复验";
    const videoLink=m=>'<a href="?trial='+encodeURIComponent(m.id)+'#replay">'+esc(describe(m))+' ↗</a>';
    const introduction=listing();
    const opened=list.find(r=>r.asset===introduction.get("asset"));
    condition=["seat","side"].includes(introduction.get("condition"))?introduction.get("condition"):"table";
    $("scope").innerHTML='<div class="surface overview" id="scope-overview"></div>'+
      '<div class="filters"><input type="search" id="find-asset" aria-label="搜索物体" placeholder="搜索名称或编号">'+
      '<select aria-label="模型来源" id="catalog-source">'+options([["all","全部模型"],...groups.map(g=>[g,g])],opened?.group||"SafeLab")+'</select>'+
      '<select aria-label="筛选位姿与进度" id="pose-filter">'+options([["all","全部进度"],["passed","两档达标"],["pending","未达标或缺测试"],["actual","横放有仿真"],["movie","有录像"],["side","横放有候选"],["gap","横放无候选"],["upright","竖放有候选"]],"all")+'</select><small id="total-count"></small></div>'+
      '<div class="pose-bench" role="group" aria-label="选择验收条件">'+
      [["table","竖放 · 平桌"],["side","横放 · 平桌"],["seat","竖放 · 支座"]].map(([k,v])=>
        '<button type="button" data-condition="'+k+'" aria-pressed="'+(k===condition)+'">'+v+'</button>').join("")+'</div>'+
      '<section class="surface" id="catalog-card" aria-live="polite" hidden></section>'+
      '<p id="coverage-rule"></p>'+
      '<div class="surface" id="catalog-rows"></div>';
    const close=(sync,focus=false)=>{
      const id=$("catalog-card").dataset.current;
      $("catalog-card").hidden=true;
      $("catalog-card").replaceChildren();
      if(sync)link("coverage",condition==="table"?{}:{condition});
      if(focus)all("#catalog-rows button").find(b=>b.dataset.asset===id)?.focus();
    };
    const details=(r,sync=true)=>{
      const card=$("catalog-card");
      const set=tableGroups(r),dev=pilots(r).filter(pilotMatches),videos=shots(r).filter(movieMatches);
      const selectedShot=videos.find(m=>m.credited&&(condition==="side"?m.pose==="side":condition==="seat"?m.kind==="support":m.pose!=="side"&&m.kind==="validation"));
      const pre='<div class="flexline"><h2>'+esc(r.title)+'</h2><button id="catalog-close" type="button">收起 ×</button></div>';
      const tagged=r.physical==="estimated"?"由 CAD 几何推算质量、碰撞和摩擦，结果仅适用于该物性模型。":"使用源模型。";
      const validation=condition==="table"?latestProgress(r,set):"";
      const alternative=condition==="side"?lateralResults(r):condition==="seat"?supportedRates(r):"";
      const missingText=condition==="side"?"横放":condition==="seat"?"带支座竖放":"平桌竖放";
      const absent=!validation&&!alternative&&!(condition==="table"&&r.received?.length)?
        '<p class="small">暂无'+missingText+'的整组验收结果。'+(r.sideTests?.length&&condition!=="side"?"可切到横放查看平桌实测。":r.supports?.length&&condition!=="seat"?"可切到支座查看独立试验。":"")+'</p>':"";

      const handTable=set.length?table(["偏移","执行手","尝试","抓起","放稳","原位通过"],[30,50].flatMap(mm=>{
        const g=last(set.filter(t=>t.radius===mm));if(!g)return [];
        const a=g.episodes.flatMap(e=>e.attempts);
        return ["left","right"].map(s=>{
          const xs=a.filter(v=>v.side===s);
          return [mm/10+" cm",hand(s),xs.length,...["lifted","stable","credited"].map(k=>xs.filter(v=>v[k]).length)];
        });
      }),"最新批次按手分列的尝试数"):"";
      const diag=dev.length?fold("开发试抓（单独统计）",
        table(["试验","执行手","姿态","结果"],dev.map(v=>[esc(v.stage),hand(v.side),v.pose==="side"?"横放":v.pose==="inverted"?"轴向校正":"竖放",esc(certificate(v))]),"未并入独立验收的筛选记录"),"dev-records"):"";
      const base=r.missing||r.arrival?"":fold("几何候选和历史记录",table(["候选","左手","右手"],["upright","side"].map((p,i)=>[i?"横放":"竖放",...["left","right"].map(h=>frac(r.sides[h+"_"+p],3))]),"每只手各三次几何搜索")+
        '<p>候选表示几何搜索找到姿势。'+(r.sideTested?"历史横放仿真放稳 "+frac(r.sideSuccess,r.sideTested)+"。":"")+'<a href="records.html?metric=coverage&cohort=unseen#performance">历史记录 ↗</a></p>');
      const films=videos.length?fold("仿真录像 · "+videos.length+' 条','<div class="catalog-movies">'+videos.map(videoLink).join("")+'</div>',"catalog-films"):"";
      const evidence=selectedShot||videos.find(m=>m.kind==="control"&&m.credited)||videos.find(m=>m.credited)||videos.find(m=>m.stable)||videos[0];
      card.innerHTML=pre+(r.missing?'<p>目录中的滴定管和移液管指向同一份模型。缺少可独立核验的滴定管，暂不计入。</p>':
        '<p>'+esc(stage(r))+' · '+tagged+(evidence?' <a href="?trial='+encodeURIComponent(evidence.id)+'#replay">播放录像 ↗</a>':"")+'</p>'+
        partialDetail(r)+alternative+(partial(r).length?"":absent)+
        validation+(condition==="table"&&set.length?fold("最新一批的左右手与阶段结果",handTable+'<p>按尝试次数统计，同一摆位可能重采多次。换手时物体位置或方向有变化的尝试不记为原位通过。</p>'):"")+
        (condition==="table"?initialEvaluation(r)+comparisons(r)+groupTimes(r,set):"")+films+diag+base+
        '<div class="dlset"><button id="save-asset" type="button">下载本物体数据 JSON</button></div>');
      card.dataset.current=r.asset;card.hidden=false;
      showAssetSteps(condition==="side"?r.sideTests||[]:set);
      $("catalog-close").onclick=()=>close(true,true);
      if(!r.missing)$("save-asset").onclick=()=>save(JSON.stringify({...r,tests:set,movies:shots(r).map(m=>m.id)},null,2),r.asset+".json","application/json");
      if(sync){link("coverage",{asset:r.asset,...(condition==="table"?{}:{condition})});card.scrollIntoView({block:"nearest"});}
    };
    const filter=()=>{
      const q=$("find-asset").value.toLocaleLowerCase().trim(),source=$("catalog-source").value,pose=$("pose-filter").value;
      const set=list.filter(r=>(source==="all"||r.group===source)&&(r.title+" "+r.asset+" "+(r.family||"")).toLocaleLowerCase().includes(q));
      const valid=set.filter(r=>!r.missing);
      const selected=set.filter(r=>pose==="all"||(pose==="passed"?passed(r):pose==="pending"?!passed(r):pose==="movie"?shots(r).some(movieMatches):pose==="actual"?lateral(r):pose==="gap"?!has(r,"side"):has(r,pose)));
      if(!$("catalog-card").hidden)close(true);
      $("total-count").textContent="显示 "+selected.length+" 项";
      const mixed=valid.filter(r=>r.arrival);
      const measures=condition==="table"&&source==="新模型计时"?[["初测物体",mixed.length],["初测达 60%",mixed.filter(r=>r.received[0].solved>=6).length],
          ["独立复验",mixed.filter(r=>r.received.length>1).length],["复验达 60%",mixed.filter(r=>r.received[1]?.solved>=6).length]]:
          [["独立模型",frac(valid.length,set.length)],["已进仿真",valid.filter(physical).length],["两档测完",valid.filter(complete).length],["两档均达标",valid.filter(passed).length]];
      $("coverage-rule").textContent=condition==="table"&&source==="新模型计时"?"每个偏移量 5 个摆位，下表取最近一次整组结果。点名称查看初测与复验。":
        "首试 → 重采后。每档 10 个摆位，至少通过 8 个算达标。横线表示未测满。"+(condition==="table"&&mixed.length?"新模型计时每档 5 个，单列。":"");
      $("scope-overview").innerHTML=measures.map(([k,v])=>"<div><span class=small>"+k+"</span><b>"+v+"</b></div>").join("");
      $("catalog-rows").innerHTML=selected.length?table(["物体","3 cm","5 cm","进度"],selected.map(r=>[
        '<button type="button" data-asset="'+esc(r.asset)+'">'+esc(r.title)+' ›</button>'+(r.physical==="estimated"?'<small>估计物性</small>':""),
        bench(r,30),bench(r,50),esc(stage(r))
      ]),"物体覆盖与实际验证"):'<p class="note-text" style="padding:12px">没有匹配的物体。</p>';
      for(const b of all("#catalog-rows button"))b.onclick=()=>details(selected.find(r=>r.asset===b.dataset.asset));
    };
    for(const el of all(".pose-bench button"))el.onclick=()=>{
      if(condition===el.dataset.condition)return;
      const row=list.find(r=>r.asset===$("catalog-card").dataset.current);
      const keep=!$("catalog-card").hidden&&row;
      condition=el.dataset.condition;
      for(const b of all(".pose-bench button"))b.setAttribute("aria-pressed",String(b===el));
      filter();
      if(keep)details(row,false);
      link("coverage",{...(keep?{asset:row.asset}:{}),...(condition==="table"?{}:{condition})});
    };
    $("find-asset").oninput=$("catalog-source").onchange=$("pose-filter").onchange=filter;filter();
    if(opened)details(opened,false);
    $("more").innerHTML=fold("覆盖范围与缺口",
      '<p>本轮进入仿真包括开发试抓和独立评测，表格只列已测满 10 个摆位的整组数据。模型的几何候选、横放试验和历史批次可在物体详情里查看。CAD 物体按估计物性单列，缺独立源模型的物体不与相似器皿合并。</p>'+
      '<p><a href="records.html?metric=coverage&cohort=unseen#performance">查看历史测试和各轮采样数据 ↗</a></p>');
  }

  // Retry results use distinct placements as the denominator. A verified placement leaves the queue.
  let mode="auto", radius=30, section="progress", journey, episodeFilm;
  const certificate = r => r.same_pose===false ? (r.certified?"换位通过，未计入":"换位未过") : r.certified ? "通过" : r.stable ? "受力未通过" : outcome(r);
  const filmLabel = m => "#"+m.n+" · 第"+m.k+"次 · "+hand(m.side)+" · "+(m.same_pose===false?"换位未计入":m.stable && m.keypoint_certificate?"通过":m.stable?"受力未过":m.pickup?"未放稳":m.reason==="AIR_HOLD_FAILED"?"悬停中止":m.lift_mm>=25?"已抬升，未通过":"未抓起");
  const shortTime = s => {
    if(!Number.isFinite(s))return "未达标";
    const t=Math.round(s);
    if(t<3600)return clock(t);
    return Math.floor(t/3600)+"时"+String(Math.floor(t/60)%60).padStart(2,"0")+"分"+String(t%60).padStart(2,"0")+"秒";
  };
  function modeBar(q,anchor) {
    const enabled=!!data.auto?.length, transfer=!!data.cold?.length;
    const fallback=transfer&&q.get("cohort")==="unseen"&&q.get("metric")==="efficiency"?"cold":
      anchor==="encounter-new-case"||q.has("detail")||q.has("object")||q.has("metric")?"development":"auto";
    mode=["auto","cold","development"].includes(q.get("mode"))?q.get("mode"):fallback;
    if(!enabled)mode="development";
    if(mode==="cold"&&!transfer)mode="auto";
    radius=q.get("offset")==="50"?50:30;
    section=["progress","timing","sampler","repairs"].includes(q.get("panel"))?q.get("panel"):mode==="cold"?"timing":"progress";
    const isAuto=mode==="auto", reporting=mode!=="development";
    const host=$("modes");
    host.hidden=!enabled;
    $("comparison").className=reporting?"retry-view "+mode:"";
    if(!enabled)return;
    const modes=[["auto","旧版摆位复测"],...(transfer?[["cold","历史接入计时"]]:[]),["development","开发记录"]];
    host.innerHTML='<div class="modes" role="group" aria-label="选择评测">'+modes.map(([id,t])=>
      '<button type="button" data-mode="'+id+'" aria-pressed="'+(id===mode)+'">'+t+'</button>').join("")+'</div>'+
      (isAuto?'<div class="segments offsets" role="group" aria-label="摆位偏移"><span>偏移</span>'+[30,50].map(mm=>'<button type="button" data-offset="'+mm+'" aria-pressed="'+(mm===radius)+'">'+mm/10+' cm</button>').join("")+'</div>':"");
    function open(next,params={}) {
      link("performance",{mode:next,...params});currentView=null;route();
    }
    addBatchChooser(q,isAuto,open);
    for(const el of all("#modes [data-mode]"))el.onclick=()=>{
      if(el.dataset.mode!==mode)open(el.dataset.mode);
    };
    for(const el of all("#modes [data-offset]"))el.onclick=()=>{
      if(+el.dataset.offset!==radius) open("auto",{object:active.id,offset:el.dataset.offset,panel:section,batch});
    };
    if(reporting){
      $("heading").textContent=isAuto?"自动重采通过率":"新模型达到 60% 的用时";
      $("intro").textContent=isAuto?"每种偏移各测 10 个新摆位。放稳且受力复核通过就停止，每个摆位最多试 5 次。":
        "从首次读取模型开始计时。3 cm 和 5 cm 各测 5 个摆位，第 6 个通过时达到 60%。";
    }else{
      $("heading").textContent="开发轮次对比";
      $("intro").textContent="每轮重复测同一组 10 个摆位，轮间有算法调整。这里单独统计稳定放回，受力复核见分阶段结果。";
    }
    document.title=$("heading").textContent+" · OminiLab";
  }
  // The development sweep and the original validation are never pooled as the same test.
  const adaptationFor=id=>data.adapted?.find(c=>c.id===id)?.groups[0];
  const labChanges={
    vol50:"按瓶身和瓶塞分别核对接触，复核两者总重。",
    filter500:"检查侧管间隙后，选择手指接触面和接近方向。",
    cup50:"按杯壁的 40 个面选择接近角度，避开杯嘴和桌面。",
    roomwash:"根据初测中通过的接触点，自动匹配瓶壁的 24 个重复面。",
    glassmeas:"从原场景读取 32 个侧壁和圆柱底面，再按已通过的接触位置匹配朝向。",
    workflask:"按新摆位的朝向调整瓶颈接触位置。",
    crucible:"把目标接触点移到坩埚主体下方的外壁，避开盖沿。"
  };
  function setEvaluation(c,original,supplement,current,choose){
    const holder=document.createElement("div"),active=supplement===current;
    holder.id="conditions";holder.className="surface conditions adaptation";
    const tag=active?"适配后复验":"首次接入";
    const copy=active?(labChanges[c.id]||"使用初测反馈调整接触位置。")+"另外抽取 10 个摆位并独立计时。":
      original.registration?.loadFailure?"首次加载失败，修复接入后继续计时。":
      original.intervention?"加载器经人工适配，计时未重置。接触判定问题见下方对照。":
      "在同一个摆位最多尝试 5 次，首次成功即停止。";
    holder.innerHTML='<div><h3>'+esc(c.title)+' · '+tag+'</h3><p class="small">'+copy+'</p></div>'+
      '<div class="segments" role="group" aria-label="切换试验条件">'+[original,supplement].map((g,i)=>
        '<button type="button" data-adapted="'+i+'" aria-pressed="'+(g===current)+'">'+(i?"适配后":"初测")+' '+frac(g.solved)+'</button>').join("")+'</div>';
    $("comparison").append(holder);
    for(const b of holder.querySelectorAll("[data-adapted]"))b.onclick=()=>{
      if(b.getAttribute("aria-pressed")==="true")return;
      choose(b.dataset.adapted==="1");
    };
  }
  function reviewPayload(m){
    const report=m.counterpart,load=m.loadEvidence||report?.load;
    const stopper=m.stopper||report?.stopper, monitor=m.reports||report?.reports;
    const before=m.reading==="initial";
    if(m.kind==="adapted")$("analysis").insertAdjacentHTML("beforeend",'<p class="muted-line">适配后的独立新摆位，未计入新模型初测。</p>');
    if(report){
      const other=before?report.repeated:report.initial;
      const text=before?"原测试在悬停时停止。":"按两部分分别核对接触后，完整抓放通过。";
      const linkText=before?"看修正后的完整抓放":"回看原测试";
      $("analysis").insertAdjacentHTML("beforeend",'<section id="signal-comparison"><h3>同一采样 · '+(before?"原判定":"修正后")+
        '</h3><p class="copy">'+text+'两次使用相同模型、手势、摆位和关节计划，后一次只修正接触记录的核对方式。结果单列。</p>'+
        '<button type="button" class="trace-run" id="switch-reading">'+linkText+' ↗</button></section>');
      $("switch-reading").onclick=()=>{link("replay",{trial:other});currentView=null;route();};
    }
    if(before||!load||!stopper||!monitor)return;
    $("analysis").insertAdjacentHTML("beforeend",'<div class="payload-evidence">'+pairs([
      [m.asset==="vol50pp"||m.asset==="vol50"?"瓶身和瓶塞总质量":"组件总质量",number(load.mass_kg*1e3,2," g")],
      ["受力复核",frac(load.feasible,load.checked)],[m.asset==="vol50pp"||m.asset==="vol50"?"瓶塞相对位移":"附属部件相对位移",number(stopper.displacement_mm,3," mm")]])+
      '<p class="small">核对 '+monitor.ticks+' 个物理步，两种接触记录有 '+monitor.inconsistent+' 步不一致。</p></div>');
  }
  function extraNotes(g){
    if(g.kind==="adapted"){
      return '<p>本次复验使用独立摆位和随机种子。'+(labChanges[g.asset]||"使用初测反馈调整接触位置。")+'用时从首个新试次开始算，不包含初测、调试或人工适配耗时。'+(g.overlap_s?"两组并行 "+duration(g.overlap_s)+"，两组用时不能相加。":"")+'</p>';
    }
    if(g.registration)return visitNotes(g);
    if(!g.intervention)return "";
    const v=g.intervention;
    return '<p>初次读取后 '+duration(v.model_s)+' 完成双部件加载适配。经过 '+v.rejected+' 条未进入物理步的质量检查，至 '+duration(v.ready_s)+' 完成质量适配。其间有人工参与，计时连续，包括等待和重启。</p>';
  }
  function inspectionPairs(g){
    if(!g.pairs?.length)return "";
    const anchor=(id,msg)=>'<a href="?trial='+encodeURIComponent(id)+'#replay">'+msg+' ↗</a>';
    const rows=g.pairs.map(p=>["#"+p.n+" · "+hand(p.side),anchor(p.initial,"悬停中断"),anchor(p.repeated,"完整通过"),number(p.stopper.displacement_mm,3," mm")]);
    return fold("容量瓶接触判定的两组对照",
      '<p>初测把预报接触和实际承力接触合并计数，悬停检查会提前中止。这里对同样的两份动作计划重新仿真，按瓶身和瓶塞分别核对实际受力，并检查瓶塞是否移位。没有修改原测试成绩。</p>'+
      table(["摆位","原判定","修正后","瓶塞位移"],rows,"同一计划的接触核对方式对照")+
      '<p>复验保留相同的质量、摩擦、起始姿态、随机种子和关节目标。两次原位复核之外的独立摆位，见上方“适配后”。</p>',"signal-details");
  }

  const fixtureFor=id=>data.guided?.find(c=>c.id===id)?.groups[0];
  function journeyLink(){
    link("performance",{mode,object:active.id,batch,...(mode==="auto"?{offset:radius}:{}),
      ...(journey.kind==="guide"?{setup:"guide"}:journey.kind==="adapted"?{setup:"adapted"}:{}),panel:section,film:episodeFilm.id},!!runningReel&&runningReel.index>0);
  }
  function journeyTable(q){
    const cold=mode==="cold",cases=cold?coldSeries(batch).cases:batch===2?data.second:data.auto,supplement=!cold&&radius===50&&cases.some(c=>c.groups.some(g=>g.corrections?.length));
    const hasReview=cold&&cases.some(c=>adaptationFor(c.id));
    const longTimes=cold&&cases.some(c=>Math.round(c.groups[0].ten)>=3600);
    const head=cold?["新模型",hasReview?"初测首试":"首试","5 次内",'达 60%<span class="rate-note">'+(longTimes?'时:分:秒':'分:秒')+'</span>',"整组用时",...(hasReview?["适配后"]:[])]:
      supplement?["物体","首试","3 次内","5 次内","另行补测"]:["物体","首试","2 次内","3 次内","5 次内"];
    const group=c=>cold?c.groups[0]:c.groups.find(g=>g.radius===radius);
    if(!cold){
      const combined=cases.flatMap(c=>c.groups);
      const total=combined.reduce((n,g)=>n+g.episodes.length,0);
      const sums=field=>combined.reduce((v,g)=>v+g[field],0);
      $("intro").textContent="本批合计，首试通过 "+frac(sums("first"),total)+"，5 次内通过 "+frac(sums("solved"),total)+"。下表为 "+radius/10+" cm 偏移，每种物体 10 个摆位。";
    }
    const readable=c=>esc(c.title).replace(/^([0-9]+ mL) /,'<span class="vol">$1 </span>');
    const rows=cases.map(c=>{
      const g=group(c),rescue=g.corrections?.length;
      const adapted=hasReview&&adaptationFor(c.id);
      const status=adapted?'<button class="review-row" type="button" data-followup="'+esc(c.id)+'" aria-label="查看'+esc(c.title)+'适配后独立复验，首试通过'+
        adapted.first+'个，5 次内通过'+adapted.solved+'个，共 10 个摆位"><b class="'+grade(adapted.solved)+'">'+frac(adapted.solved)+'</b> ↗</button>':'<span class="small">'+(g.solved===10?"—":"待复验")+'</span>';
      const final='<td><b class="big '+grade(g.solved)+'">'+frac(g.solved)+'</b><span class="rate-note">'+pct(g.solved)+'</span></td>';
      const fixed=rescue?'<button class="more-retests" data-retest="'+esc(c.id)+'" type="button" aria-label="查看'+esc(c.title)+'的补测">'+'+'+(g.after-g.solved)+' ↗</button>':'<span class="small">—</span>';
      return '<tr data-object="'+esc(c.id)+'"><td><button type="button" aria-pressed="false">'+readable(c)+'<span class="select-indicator">›</span></button></td><td>'+frac(g.first)+'</td>'+
       (cold?final+'<td class="threshold">'+tableTime(g.six,longTimes)+'</td><td>'+tableTime(g.ten,longTimes)+'</td>'+(hasReview?'<td>'+status+'</td>':''):
       (supplement?"":'<td>'+frac(g.stages[1].solved)+'</td>')+'<td>'+frac(g.stages[2].solved)+'</td>'+final+(supplement?'<td>'+fixed+'</td>':""))+'</tr>';
    });
    $("comparison").innerHTML='<div class="surface">'+table(head,rows,cold?"从模型读取到第 6 个通过及全部结束的实测时间":"首次和最多五次自动采样的累计结果")+'</div>';
    if(cold&&batch===1)$("comparison").insertAdjacentHTML("beforeend",cases.map(alternativeTests).join(""));
    if(hasReview)$("comparison").querySelector("table").classList.add("visit-table");
    const note=str=>{const p=document.createElement("p");p.className="queue-info";p.textContent=str;$("comparison").append(p);};
    if(supplement)note("补测只列调整后新增通过的原摆位，未计入五次内成绩。");
    if(cold&&batch>2){
      const waiting=coldSeries(batch).models.filter(m=>!cases.some(c=>c.id===m.id));
      if(waiting.length)note("登记 3 个模型，本版尚缺完整验收或录像的有"+waiting.map(w=>w.title).join("、")+"。");
      const entered=cases.map(group);
      const assisted=entered.some(g=>g.registration?.loadFailure);
      const near=entered.some(g=>g.related);
      $("intro").textContent="每种模型共 10 个摆位，3 cm 和 5 cm 各 5 个。"+
        (assisted?"首次接入时修复了场景加载，计时包含重启和排队。":near?"100 mL 量筒与第 1 组复用网格，单列计时。":"从首次读取到第 6 个摆位通过，含规划与仿真。");
    }
    if(cold && data.coldRegistration && batch===1){
      const pending=data.coldRegistration.models.filter(r=>!cases.some(c=>c.id===r.id));
      if(pending.length)note("已预登记 "+data.coldRegistration.models.length+" 个模型，本版待验收 "+pending.map(o=>o.title).join("、")+"。");
    }
    if(cold&&batch===2){
      $("intro").textContent="3 cm 和 5 cm 各 5 个摆位，从首次读取计时。适配后另测 10 个新摆位，单列 5 次内通过数。";
    }
    if(cold&&batch>3){
      const shared=cases.filter(c=>c.groups[0].meshStatus==="shared").map(c=>c.title.split("（")[0]);
      if(shared.length)$("intro").textContent+=shared.join("、")+"复用已测网格，不计入全新外形。";
    }
    const select=(c,preferred,sync,guide=false,retest=false,adapted=false)=>{
      const alternative=cold&&adaptationFor(c.id);
      const after=alternative&&(adapted||alternative.films.includes(preferred));
      active=c;journey=after?alternative:(guide&&cold&&fixtureFor(c.id))||group(c);
      for(const row of all("#comparison tr[data-object]")){
        const selected=row.dataset.object===c.id;
        row.classList.toggle("current",selected);row.querySelector("button").setAttribute("aria-pressed",String(selected));
      }
      const extra=(journey.corrections||[]).flatMap(row=>row.runs.filter(r=>r.film).map(r=>r.film));
      const movies=[...journey.films,...extra].map(id=>data.movies.find(m=>m.id===id)).filter(Boolean);
      const wants=retest||section==="repairs"||preferred&&extra.includes(preferred);
      const wins=movies.filter(m=>m.credited&&((wants&&extra.length)?m.kind==="repair":m.kind!=="repair"));
      if(retest)section="repairs";
      if(!extra.length&&section==="repairs")section="progress";
      episodeFilm=movies.find(m=>m.id===preferred)||(cold?wins[0]:wins.sort((a,b)=>b.k-a.k)[0])||movies[0];
      if(!episodeFilm)throw Error("缺少可核对的试次录像");
      chooseMovie(movies,episodeFilm.id);
      $("selection").onchange=()=>pick($("selection").value);
      function pick(id){
        episodeFilm=movies.find(m=>m.id===id);
        if(episodeFilm.kind==="repair"&&section==="progress")section="repairs";
        if(episodeFilm.kind!=="repair"&&section==="repairs")section="progress";
        $("selection").value=id;loadFilm(episodeFilm);journeyLink();journeySide();
      }
      const old=$("conditions");if(old)old.remove();
      if(alternative)setEvaluation(c,group(c),alternative,journey,value=>select(c,null,true,false,false,value));
      if(cold&&fixtureFor(c.id)){
        const holder=document.createElement("div");holder.className="surface conditions";holder.id="conditions";
        const isGuide=journey.kind==="guide";
        holder.innerHTML='<div><h3>'+esc(c.title)+' · '+(isGuide?"试管架独立复验":"平桌盲测")+'</h3>'+
          '<p class="small">'+(isGuide?"采用可见导向套和新摆位。独立计时，未并入上表。":"试管在平桌上无法放稳。可切换至独立的试管架测试。")+'</p></div>'+
          '<div class="segments">'+[group(c),fixtureFor(c.id)].map((g,i)=>'<button type="button" data-guide="'+i+'" aria-pressed="'+(journey===g)+'">'+(i?"试管架":"平桌")+" "+frac(g.solved)+'</button>').join("")+'</div>';
        $("comparison").append(holder);
        for(const btn of holder.querySelectorAll("button"))btn.onclick=()=>select(c,null,true,btn.dataset.guide==="1");
      }
      journeySide();journeyMore();
      if(sync)journeyLink();
    };
    for(const row of all("#comparison tr[data-object]")){
      const item=cases.find(c=>c.id===row.dataset.object);
      row.onclick=()=>{
        if(row.dataset.object!==active.id){
          if(section==="repairs")section="progress";
          select(item,null,true);
        }
      };
      const review=row.querySelector("[data-followup]");
      if(review)review.onclick=e=>{
        e.stopPropagation();select(item,null,true,false,false,true);
        $("conditions")?.scrollIntoView({block:"nearest"});
      };
      const retry=row.querySelector("[data-retest]");
      if(retry)retry.onclick=e=>{e.stopPropagation();select(item,null,true,false,true);};
    }
    for(const button of all("#comparison [data-open-guide]"))button.onclick=()=>{
      const c=cases.find(v=>v.id===button.dataset.openGuide);
      select(c,null,true,true);
      $("conditions")?.scrollIntoView({block:"nearest"});
    };
    select(cases.find(c=>c.id===(q.get("object")||(cold?"measure100":"filter")))||cases[0],q.get("film"),false,q.get("setup")==="guide",false,q.get("setup")==="adapted");
  }
  function repairPanel(g,m){
    const count=g.corrections.length;
    const rows=g.corrections.map(e=>{
      const best=e.runs.find(r=>r.film&&r.credited)||e.runs.find(r=>r.film);
      const tag=best?'<button class="trial-film" type="button" data-proof="'+esc(best.film)+'">▶ 回看</button>':"—";
      return ["#"+e.n,e.runs.length,frac(e.wins,e.runs.length),tag];
    });
    const record=g.corrections.flatMap(e=>e.runs).find(r=>r.film===m.id);
    return '<div class="detail-lead"><h2>补测通过 '+(g.after-g.solved)+' 个摆位</h2><p>五次内通过 '+frac(g.solved)+'，另行补测 '+count+' 个原摆位。</p></div>'+
      table(["摆位","尝试数","补测通过","录像"],rows,"针对性补测，按实际尝试数计算")+
      (record?'<p class="muted-line">当前播放摆位 '+record.n+' 的第 '+record.attempt+' 次补测。'+hand(m.side)+' · '+certificate(record)+'。</p>'+
        pairs([["空中最大偏斜",number(record.peak,2,"°")],["落点误差",number(record.landing,3," mm")]]):"")+
      '<p class="copy">补测沿用原物体、房间位置和朝向，调整换手坐标、接触角或闭合方式。补测后合计有 '+frac(g.after)+' 个摆位曾通过。规划或控制参数检查未通过也计入尝试。</p>';
  }
  function journeySide(){
    const g=journey,m=episodeFilm;
    const tabs=[["progress","重试结果"],["sampler","采样过程"],["timing","实测用时"]];
    if(g.corrections?.length)tabs.push(["repairs","补测"]);
    const layout='<div class="tabset" role="group" aria-label="查看评测详情">'+tabs.map(([key,label])=>
      '<button type="button" data-panel="'+key+'" aria-pressed="'+(section===key)+'">'+label+'</button>').join("")+'</div>';
    const entries=m.kind==="repair"?g.corrections.find(r=>r.n===m.n).runs.filter(r=>r.film).map(r=>r.film):g.films;
    const parts=entries.map(id=>data.movies.find(x=>x.id===id)).filter(v=>v.n===m.n);
    const playlist=parts.length<=1?"":'<div class="segments retry-list" role="group" aria-label="同一摆位不同次录像"><span>摆位 '+m.n+'</span>'+parts.map(v=>
      '<button type="button" data-attempt="'+esc(v.id)+'" data-cleared="'+!!v.credited+'" aria-pressed="'+(v.id===m.id)+'" title="'+esc(filmLabel(v))+'">'+(v.kind==="repair"?"补测":"第")+v.k+'次</button>').join("")+'</div>';
    const body=section==="progress"?progressPanel(g):section==="timing"?timePanel(g):section==="repairs"?repairPanel(g,m):proposalPanel(g,m);
    $("analysis").innerHTML=layout+'<div id="journey-chart">'+body+'</div>';
    $("film-steps").innerHTML=stepButtons(g,m,playlist);
    const switchTo=id=>{
      if(!id||id===episodeFilm.id)return false;
      $("selection").value=id;$("selection").onchange();return true;
    };
    for(const el of all("#analysis [data-panel]"))el.onclick=()=>{
      if(el.dataset.panel===section)return;
      section=el.dataset.panel;
      let requested;
      if(section==="repairs"&&m.kind!=="repair")requested=g.corrections.flatMap(r=>r.runs).find(r=>r.credited&&r.film)?.film;
      if(["progress","timing"].includes(section)&&m.kind==="repair")requested=g.films[0];
      if(!switchTo(requested)){journeyLink();journeySide();}
      $("analysis").querySelector("[data-panel="+section+"]")?.focus({preventScroll:true});
    };
    for(const el of all("#film-steps [data-attempt]"))el.onclick=()=>switchTo(el.dataset.attempt);
    for(const el of all("#analysis [data-proof]"))el.onclick=()=>switchTo(el.dataset.proof);
    if(runningReel)updateReel();
    offerReel(g);
    if(!runningReel&&section==="timing"&&["cold","adapted"].includes(g.kind)){
      const groups=g.episodes.filter(e=>e.passed&&e.films===e.attempts.length&&e.films>1).sort((a,b)=>b.films-a.films);
      if(groups.length){
        const target=groups[0];
        const start=document.createElement("button"); start.className="trace-run"; start.type="button";start.id="trace-run";
        start.textContent="从首试开始看摆位 "+target.n+" 的 "+target.films+" 次采样 →";
        start.onclick=()=>{
          section="sampler";if(!switchTo(target.attempts[0].id)){journeyLink();journeySide();}
          $("viewer").scrollIntoView({block:"start"});
        };
        $("journey-chart").append(start);
      }
    }
  }
  function repairDetails(g){
    if(!g.corrections?.length)return "";
    let rows=g.corrections.flatMap(e=>e.runs.map(r=>["#"+e.n,r.attempt,hand(r.side),duration(r.pure),duration(r.sim_s),
      r.film?'<button class="trial-film" data-movie="'+esc(r.film)+'" type="button">▶ '+certificate(r)+'</button>':esc(certificate(r))]));
    return fold("补测明细与原位复核",'<p>以下为事后调试，未计入上方五次内和耗时指标。同一摆位不重复计入覆盖数。仿真前核对源模型及其在场景中的位置和朝向，误差须小于 0.001 毫米和 0.0001°。</p>'+
      table(["摆位","补测序号","执行手","纯采样","仿真","结果"],rows,"所有补测试次"),"retest-details");
  }

  function progressPanel(g){
    const supplements=(g.otherTests||[]).map((h,i)=>{
      const stage=h.series==="after-transfer-03"?"下移接触带":h.series==="after-transfer-04"?"复用同手腕姿":"调整抓法";
      return '<p class="muted-line">'+stage+'后另测 10 个新摆位，首试 '+frac(h.first)+'，5 次内 '+frac(h.solved)+'。共 '+h.total+' 次尝试，'+h.simulated+' 次进入仿真，耗时 '+duration(h.ten)+'。该批暂无录像，独立计分。</p>';
    }).join("");
    const remaining=10-g.solved;
    const counts=g.stages.map(s=>[s.attempt===1?"首试":"第 "+s.attempt+" 次",s.started||"—",s.started?("+"+s.wins):"—","<b>"+frac(s.solved)+"</b>"]);
    const summary=g.solved===g.first?(g.first===10?"首试全部通过":"后续未新增通过"):"重采多解决 "+(g.solved-g.first)+" 个摆位";
    return '<div class="detail-lead"><h2>'+summary+'</h2><p>'+g.total+' 次尝试 · '+g.simulated+' 次进入仿真'+(remaining?" · "+remaining+" 个仍未通过":"")+'</p></div>'+
      table(["采样","参与摆位","新增通过","累计通过"],counts,"各次重采通过数")+supplements+
      '<p class="muted-line">每次失败后重置仿真，换种子重采。只统计原位置和朝向下的通过结果。</p>'+
      '<p class="copy">'+(g.displaced?'换手后有 '+g.displaced+' 次偏离原位，其中 '+g.extra+' 次放稳且受力通过，已剔除。':'共 '+g.stages.reduce((s,v)=>s+v.stable,0)+' 次放稳，其中 '+g.solved+' 次也通过受力复核。')+'</p>';
  }
  function elapsedRows(g){
    const b=g.milestones;
    if(!b)return "";
    const incomplete=!b.six, cells=[b.six,b.ten];
    const at=(name,fn)=>[name,...cells.map(m=>m?fn(m):"—")];
    const secs=(name,fn)=>at(name,m=>duration(fn(m)));
    const row=(name,key)=>secs(name,m=>m.stages_s[key]);
    const steps=[
      secs("实际经过",m=>m.wall_s),
      ...(b.ten.before_s>.0001?[secs(g.intervention?"接入、重启与排队":"首个试次开始前",m=>m.before_s)]:[]),
      at("结束的尝试",m=>String(m.completed)),
      at("其中进入仿真",m=>String(m.simulated)),
      at("通过的摆位",m=>frac(m.native_passes)),
      row("模型准备","prep"),
      row("采样与拟合","sample"),
      at("其中纯采样",m=>m.pure_n?duration(m.pure_s):"—"),
      row("机械臂规划","plan"),
      row("物理验证","sim"),
      row("受力与落点复核","audit")
    ];
    if(b.ten.stages_s.previous)steps.push(row("重启前用时","previous"));
    return '<section class="stage-comparison" id="milestone-split"><h3>达到 60% 与整组完成</h3>'+
      table(["统计项",incomplete?"未达 60%":"第 6 个通过","整组结束"],steps,"达到 6 个通过时和完成全部 10 个摆位时的分项用时")+
      '<p class="small">'+(incomplete?"本组通过的摆位少于 6 个。":"第 6 个通过时，"+(b.six.in_flight?"另有 "+b.six.in_flight+" 次尝试仍在进行。":"没有其他正在进行的尝试。"))+
      "分项只累加当时已结束的尝试。各进程并行，分项相加可能超过实际经过的时间。纯采样只计蒙特卡洛搜索，已包含在采样与拟合内。</p></section>";
  }
  function alternativeTests(c){
    const guided=fixtureFor(c.id);
    if(!guided)return "";
    const r=data.catalog.find(v=>v.asset===c.id);
    const byHand=sideLatest(r||{});
    const pairs=unique(byHand.map(sideName)).flatMap(side=>{
      const tests=byHand.filter(g=>sideName(g)===side);
      return tests.length===2?[side+" "+frac(tests.reduce((v,g)=>v+g.solved,0),20)]:[];
    });
    const links=[];
    if(pairs.length)links.push('<a data-open-horizontal href="?asset='+encodeURIComponent(c.id)+'&amp;condition=side#coverage">平桌横放 · '+pairs.join(" · ")+' ↗</a>');
    links.push('<button type="button" data-open-guide="'+esc(c.id)+'">试管架 '+frac(guided.solved)+' ↗</button>');
    return '<div class="other-tests"><span>'+esc(c.title)+' · 独立测试</span>'+links.join("")+'</div>';
  }


  function timePanel(g){
    const cold=g.kind==="cold";
    const mesh=g.meshStatus==="shared"?"主网格与"+esc(g.reusedSurfaces.join("、"))+"相同，按新工况计时。":
      g.meshStatus==="uncompared"?"缺少可比的主网格，外形是否重复尚未核实。":
      g.meshStatus==="noMatch"?"所查模型中未发现完全相同的主网格，相似外形仍可能存在。":"";
    const key=g.kind==="adapted"?"适配后，从本组首个新试次开始，单独计时。":g.intervention?
      "从首次读取开始，包含人工适配加载器和等待。":cold?"从首次解析模型开始，"+(g.registration?.workers||5)+" 个进程并行。":"从本组首个试次开始，包含进程排队。";
    const points=g.timeline;
    const scale=t=>Math.min(356,32+324*t/g.ten).toFixed(2);
    const path=points.map(({t},i)=>"H"+scale(t)+"V"+(119-(i+1)*10)).join("");
    const svg='<svg class="journey-clock" role="img" aria-label="按实测完成时间累计通过摆位，'+(g.six==null?'未达 60%':'达到 60% 用时 '+duration(g.six))+'" viewBox="0 0 374 150">'+
      [0,6,10].map(n=>'<path d="M32 '+(119-n*10)+'h324" class="guide '+(n===6?"target":"")+'"/><text x="25" y="'+(123-n*10)+'" text-anchor="end">'+n+'</text>').join("")+
      '<path class="ladder" d="M32 119'+path+'H356"/>'+
      points.map(({t,n},i)=>'<circle cx="'+scale(t)+'" cy="'+(109-i*10)+'" r="'+(i===5?4.3:2.5)+'"><title>摆位 '+n+' · '+duration(t)+'</title></circle>').join("")+
      '<text x="32" y="140">0:00</text><text x="356" text-anchor="end" y="140">'+shortTime(g.ten)+'</text>'+
      (g.six!=null?'<text class="mark" x="'+(g.six/g.ten>.55?Number(scale(g.six))-8:Number(scale(g.six))+8)+'" y="'+(g.six/g.ten>.55?50:78)+'" text-anchor="'+(g.six/g.ten>.55?"end":"start")+'">60% · '+shortTime(g.six)+'</text>':"")+'</svg>';
    const first=g.episodes[0].attempts[0];
    return '<div class="detail-lead"><h2>'+ (g.six!=null?"达到 60% 用时 "+duration(g.six):"本组未达到 60%")+'</h2><p>累计通过摆位数 · 横轴为实际经过时间</p></div>'+svg+
      pairs([["摆位 1 首次纯采样",first.pure==null?"—":duration(first.pure)],["平均每次纯采样",g.pure_mean==null?"—":duration(g.pure_mean)],["全部 10 个摆位",duration(g.ten)]])+
      '<p class="muted-line">'+mesh+key+'共 '+g.total+' 次尝试，'+g.simulated+' 次进入仿真。纯采样仅计蒙特卡洛搜索，分段耗时见下方明细。</p>';
  }
  function proposalPanel(g,m){
    const p=data.proposals[m.id];
    if(!p)return '<p>本条录像没有可核对的候选记录。</p>';
    const z=p.height_mm, horizontal=p.orientation==="horizontal";
    const scale=Math.min(120/z,90/Math.max(...p.slices.map(r=>r[2]-r[1])));
    const v=(y,h)=>horizontal?(63+(h-z/2)*scale).toFixed(2)+","+(78-y*scale).toFixed(2):(60+y*scale).toFixed(2)+","+(134-h*scale).toFixed(2);
    const shape=[...p.slices.map(a=>v(a[1],a[0])),...p.slices.slice().reverse().map(a=>v(a[2],a[0]))].join(" ");
    const dots=p.cloud.filter(a=>Number.isFinite(a[2])), winner=p.choice;
    const xmax=Math.max(.01,...dots.concat([winner]).map(a=>Math.abs(a[1])));
    const ymax=Math.max(.001,...dots.concat([winner]).map(a=>a[2]));
    const px=a=>(261+94*a[1]/xmax).toFixed(2),py=a=>(126-100*a[2]/ymax).toFixed(2);
    const axis='<path d="M159 18v113h204M261 20v111" class="guide"/>';
    const diagram='<svg class="proposal" viewBox="0 0 380 182" role="img" aria-label="物体侧面轮廓与三指目标，候选相对高度和表面最大间距。菱形标出执行候选。">'+
      '<polygon points="'+shape+'"/>'+(p.chart_targets_mm||p.targets_mm).map(a=>'<circle class="finger" cx="'+v(a[1],a[2]).split(",")[0]+'" cy="'+v(a[1],a[2]).split(",")[1]+'" r="3.4"/>').join("")+
      '<text x="60" y="154" text-anchor="middle">三指目标</text>'+axis+
      '<text x="155" y="13">最大间距（mm）</text><text x="154" y="32" text-anchor="end">'+number(ymax,ymax<.1?3:2)+'</text>'+
      dots.map(a=>'<circle cx="'+px(a)+'" cy="'+py(a)+'" r="1.6" class="'+(a[3]?"ok":"out")+'"/>').join("")+
      '<path class="choice" d="M'+px(winner)+' '+py(winner)+'l5 5 -5 5 -5 -5z" transform="translate(0,-5)"/>'+
      '<text x="162" y="146">−'+number(xmax,1)+'</text><text x="261" y="146" text-anchor="middle">0</text><text x="358" y="146" text-anchor="end">+'+number(xmax,1)+'</text>'+
      '<text x="261" y="166" text-anchor="middle">高度偏移（mm）</text></svg>';
    const integer=x=>x.toLocaleString("zh-CN");
    return '<div class="detail-lead"><h2>摆位 '+m.n+' · '+(m.kind==="repair"?"补测":"第")+' '+m.k+' 次采样</h2><p>'+(horizontal?"管长 ":"模型高 ")+number(z,1,' mm')+' · '+number(p.mass_g,1," g")+' · '+hand(p.side)+'</p></div>'+
      diagram+'<p class="copy">'+(horizontal?"沿管轴、竖直方向和微小滚转角采样 ":"从 "+p.windows.length+" 个方向共采样 ")+integer(p.draws)+' 次，'+integer(p.valid)+' 个通过几何筛选。菱形为录像中执行的第 '+integer(p.ordinal)+' 个候选。</p>'+
      pairs([["纯蒙特卡洛搜索",duration(p.pure_s)],["搜索与手指拟合",duration(p.timings.sampling)],["机械臂规划",duration(p.timings.planning)],["Isaac Sim 验证",duration(p.timings.physics)]])+
      '<p class="muted-line">左图为模型轮廓和三指目标，右图为选中方向的 '+dots.length+' 个抽样点。用原种子复算并核对三指目标，耗时取自初次运行。视频可切换目标、实测接触与简化保留点。</p>';
  }
  function journeyMore(){
    const g=journey;
    const attempt=r=>g.films.includes(r.id)?'<button class="trial-film" type="button" data-movie="'+esc(r.id)+'" aria-label="播放摆位 '+r.n+' 第 '+r.attempt+' 次">▶ '+certificate(r)+'</button>':esc(certificate(r));
    const episodes=g.episodes.map(e=>["#"+e.n+" · "+e.radius/10+" cm",...Array.from({length:g.limit},(_,i)=>{
      const r=e.attempts[i];return r?attempt(r)+'<small class="attempt-side">'+hand(r.side)+'</small>':"—";
    })]);
    const t=g.times;
    const staged=[["模型准备",duration(t.prep)],["采样与手指拟合",duration(t.sample)],["其中纯蒙特卡洛搜索",duration(g.pure_s)],["机械臂规划",duration(t.plan)],["物理仿真",duration(t.sim)],["结果复核",duration(t.audit)]];
    if(t.previous)staged.push(["重启前用时",duration(t.previous)]);
    const shots=g.episodes.flatMap(e=>e.attempts).sort((a,b)=>a.end_s-b.end_s);
    const byTime=shots.map(r=>["#"+r.n+" · "+r.attempt,hand(r.side),duration(r.start_s),duration(r.pure),duration(r.timing.sample),duration(r.timing.plan),duration(r.timing.sim),duration(r.end_s),esc(certificate(r))]);
    const latency=g.latency;
    const setup=g.registration||g.intervention||g.kind==="adapted"?extraNotes(g):Number.isFinite(latency.geometry)?'<p>新模型解析 '+duration(latency.geometry)+'，策略选择 '+duration(latency.config)+'，启动进程至首次尝试 '+duration(latency.workers)+'。此次测量使用新模型，抓取方法参考相近器型。</p>':"";
    const split=[30,50].map(d=>g.episodes.filter(e=>e.radius===d)).filter(x=>x.length).map(es=>es[0].radius/10+" cm 通过 "+frac(es.filter(e=>e.passed).length,es.length)).join(" · ");
    $("more").innerHTML=fold("10 个摆位的逐次结果",'<p>'+split+'。三角按钮可回看该次录像，横线表示未继续重试。</p>'+
      table(["摆位","首次","第 2 次","第 3 次","第 4 次","第 5 次"],episodes,"逐摆位成功、失败和录像")+
      '<div class="dlset"><button type="button" id="save-ladder">下载全部试次 JSON</button><button type="button" id="save-sampling">下载采样记录 JSON</button></div>',"ladder-details")+
      fold("从采样到验收的分段耗时",setup+elapsedRows(g)+'<p>下表按尝试结束顺序排列。开始和结束时间均相对本组起点，纯采样包含在采样与拟合中。</p>'+
        table(["摆位 · 次数","执行手","开始","纯采样","采样与拟合","规划","物理验证","结束","结果"],byTime,"实际时间线")+
        (g.milestones?"":'<p>以下为各进程分段用时之和。并行任务的时间有重叠，整组实际用时为 '+duration(g.ten)+'。</p>'+pairs(staged)),"ladder-time")+
      fold("验收规则与数据来源",'<p>每个竖放摆位在执行前确定偏移、旋转、种子和最多 5 次的策略。逐次核对模型在房间坐标系下的初始位置和朝向，换手后出现的位置或朝向变化会单独列出。失败后会重置到原摆位，未验证连续跌落后的自主恢复。左右手分别使用 hand1 和 hand2 的关节模型。</p>'+
        '<p>Isaac Sim 中抬升至少 25 mm，悬停 1 秒，搬运至少 20 mm，空中偏斜不超过 5°，落点误差不超过 5 mm，撤手后保持稳定。实测接触简化为关键点后还须通过受力复核。视频取自同次物理轨迹的统一机位重渲染。</p>'+
        '<p class="hash">USD SHA-256 '+esc(g.source)+'</p><p class="hash">试验方案 SHA-256 '+esc(g.protocol)+'</p>');
    $("more").insertAdjacentHTML("beforeend",repairDetails(g));
    if(g.pairs?.length)$("more").insertAdjacentHTML("afterbegin",inspectionPairs(g));
    if(g.kind==="guide")$("more").insertAdjacentHTML("afterbegin",fold("试管架测试条件",
      '<p>采用实体双孔试管架和可见的被动导向套，管子在两孔间搬运约 34 mm。使用左手和独立的 10 个摆位，3 cm 和 5 cm 各 5 个。没有施加额外抓力或附着约束。导向套和接触间距均有变化，不能将这一组当作平桌验收。</p>'));
    $("save-ladder").onclick=()=>save(JSON.stringify(g,null,2),g.tag+"-"+g.asset+"-"+(g.radius||"mixed")+".json","application/json");
    $("save-sampling").onclick=()=>save(JSON.stringify(data.proposals[episodeFilm.id],null,2),episodeFilm.id+"-samples.json","application/json");
    for(const el of all("#more [data-movie]"))el.onclick=()=>{
      $("selection").value=el.dataset.movie;$("selection").onchange();
      $("viewer").scrollIntoView({block:"start"});
    };
  }

  let benchRender=null;
  function useBench(q,anchor){
    if(!data.bench)return false;
    if(q.get("mode")==="bench")return true;
    if(q.has("mode")||q.has("detail")||q.has("object")||anchor==="encounter-new-case")return false;
    return !q.has("metric")||(q.get("metric")==="efficiency"&&q.get("cohort")==="unseen");
  }
  function replayStatus(m){
    $("replay-evidence")?.remove();
    const row=data.catalog.find(x=>x.asset===m.asset&&x.source===m.source);
    const groups=m.pose==="side"?row?.sideTests:m.fixture?row?.supports:row?.tests;
    const actual=(groups||[]).find(g=>g.episodes.some(e=>e.attempts.some(a=>a.native===m.native)));
    const comparable=(groups||[]).filter(g=>actual&&g.series===actual.series);
    const tested=[30,50].map(mm=>comparable.find(g=>g.radius===mm));
    const ok=tested.every(g=>g&&g.episodes.length===10&&g.solved>=8);
    const one=m.credited===true?"本次计分通过":m.credited===false?"本次未通过":m.stable?"放稳记录":"调试或失败记录";
    const tag=ok?"同批两档达到物体目标":actual?"同批未满足双档要求":"未绑定双档评测";
    const section=document.createElement("section");section.id="replay-evidence";
    section.innerHTML='<b>'+one+'</b><span>'+tag+'</span><span>未确认入库</span>'+
      '<p>'+(actual?tested.map((g,i)=>(i?"5":"3")+" cm　"+(g?frac(g.solved):"未测齐")).join("　·　")+"。":"")+
      '录像只对应一次动作。整组允许重采，不能据此认证某个固定手势。</p>';
    $("analysis").prepend(section);
    if(data.digits){
      if(m.kind==="digits"&&m.pose==="side"){
        section.insertAdjacentHTML("beforeend",'<div class="btools"><a href="?mode=horizontal&amp;test='+encodeURIComponent(m.id)+'#performance">查看量筒横放试验 ↗</a></div>');
      }
      const pair=[...data.digits.pairs.items,...data.digits.exploration.flatMap(t=>t.items)].find(x=>x.five.film===m.id||x.three?.film===m.id);
      if(pair){
        const isFive=pair.five.film===m.id;
        const href="?mode=digits&test="+encodeURIComponent(pair.id)+"&pads="+(isFive?5:3)+"#performance";
        section.insertAdjacentHTML("beforeend",'<div class="btools"><a href="'+esc(href)+'">查看同次实测的五指受力与对照结果 ↗</a></div>');
      }
    }
  }
  function bench(q){
    mode="bench";endReel();
    const meta=data.bench, known=q.get("set")==="repeat";
    const primary=[...data.cold,...data.coldNext,...data.timedGroups.flatMap(t=>t.cases)];
    const source=meta.primary.map(id=>primary.find(c=>c.id===id));
    const repeated=data.catalog.filter(r=>meta.eligible[r.asset]&&r.tests?.some(g=>g.clock_ns)).map(r=>({
      id:r.asset,title:r.title,groups:[30,50].map(mm=>last(r.tests.filter(g=>g.radius===mm&&g.clock_ns)))
    })).filter(r=>r.groups.every(Boolean));
    let compareView=q.get("view")==="time"?"time":"outcome";
    let detail=["sample","method","timing"].includes(q.get("tab"))?q.get("tab"):"timing";
    let c=(known?repeated:source).find(r=>r.id===q.get("asset"))||(known?repeated:source)[0];
    let alternate=!known&&q.get("round")==="follow"&&!!meta.follow[c.id];
    let offset=q.get("offset")==="50"?50:30;
    const time=t=>Number.isFinite(t)?duration(t):"—";
    const secs=t=>Number.isFinite(t)?(t>=1?t.toFixed(2)+" 秒":duration(t)):"—";
    const clockText=t=>Number.isFinite(t)?shortTime(t):"未达";
    const delta=t=>Number.isFinite(t)?"+"+secs(t):"—";
    const pick=(value,label,attr,on)=>'<button type="button" '+attr+'="'+esc(value)+'" aria-pressed="'+!!on+'">'+esc(label)+'</button>';
    const nav=(pairs,attr,active)=>'<div class="bseg">'+pairs.map(([v,t])=>pick(v,t,attr,v===active)).join("")+'</div>';
    const columns=(titles,rows)=>'<div class="btable"><table><thead><tr>'+titles.map(t=>'<th scope="col">'+t+'</th>').join("")+'</tr></thead><tbody>'+rows.join("")+'</tbody></table></div>';
    const facts=pairs=>'<dl class="bfacts">'+pairs.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join("")+'</dl>';
    const groupFor=item=>item.groups[known&&offset===50?1:0];
    const which=()=>alternate?meta.follow[c.id]:groupFor(c);
    const recipeLabel=a=>a.recipe?.ref||"未登记";
    const result=a=>a.credited?"通过":a.same_pose===false?"换位剔除":a.stable?"受力未过":
      ({no_candidate:"无合格候选",no_material_fit:"指垫未贴合",no_arm_route:"无可行路径",ASSEMBLY_DIGIT_PRESSURE_LIMIT:"组件压力超限",COMPANION_UNSTABLE:"附属件失稳",CUP_TILT:"倾角超限"})[a.reason]||reasons[a.reason]||"未通过";
    const allRows=g=>g.episodes.flatMap(e=>e.attempts);
    let g,n,k,cur,episode,film,stack;
    const top=document.createElement("section");top.id="bench-top";$("comparison").before(top);
    $("comparison").hidden=true;$("gallery").hidden=true;$("scope").hidden=true;
    $("case-panel").hidden=false;document.body.classList.add("benchmark");
    $("heading").textContent=known?"已知物体 · 新摆位复测":"资产库 · 首次接入评测";
    document.title=$("heading").textContent+" · OminiLab";
    $("intro").textContent=known?"同一模型可使用既有经验。每档 10 个新摆位，按同一摆位累积计算。":
      "三件资产分别来自三批首次接入记录。每件 10 个摆位，3 cm 和 5 cm 各 5 个。";
    document.querySelector(".archive").hidden=true;
    const blank=document.createElement("article");blank.id="bench-placeholder";blank.className="surface";blank.hidden=true;
    $("viewer").after(blank);
    function sync(replace=false){
      const query={mode:"bench",asset:c.id,n,k,view:compareView,tab:detail};
      if(known)Object.assign(query,{set:"repeat",offset});
      if(alternate)query.round="follow";
      link("performance",query,replace);
    }
    function renderTable(){
      const rows=known?[c]:source;
      const times=compareView==="time";
      const cols=times?["物体","首次纯采样","达 60%","全部 10 个","进入仿真"]:["物体","首试","2 次内","3 次内","4 次内","5 次内"];
      const items=rows.map(item=>{
        const adapted=alternate&&c.id===item.id,h=adapted?which():groupFor(item),t=allRows(h).sort((a,b)=>a.start_s-b.start_s)[0];
        const numbers=times?[time(t.pure),clockText(h.six),clockText(h.ten),h.simulated+" / "+h.total]:
          h.stages.map(s=>frac(s.solved));
        return '<tr data-choice="'+esc(item.id)+'" class="'+(item.id===c.id?"selected":"")+'"><td>'+
          pick(item.id,item.title+(adapted?" · 复验":""),"data-subject",item.id===c.id)+'</td>'+numbers.map((v,i)=>'<td class="'+(!times&&i===4?"bfinal "+grade(h.solved):"")+'">'+v+'</td>').join("")+'</tr>';
      });
      const switcher=known?'<select id="b-known" aria-label="选择已知物体">'+options(repeated.map(t=>[t.id,t.title]),c.id)+'</select>'+nav([[30,"3 cm"],[50,"5 cm"]],"data-mm",offset):"";
      top.innerHTML='<div class="btoolbar">'+nav([["outcome","自动重采"],["time","逐次用时"]],"data-facet",compareView)+
        '<div class="btools"><a id="digits-link" href="?mode=digits#performance">三指与五指 ↗</a>'+switcher+'<a href="'+(known?'?mode=bench':'?mode=bench&amp;set=repeat')+'#performance">'+(known?"看首次接入":"已知物体复测 · "+repeated.length+" 件")+' ↗</a></div></div>'+
        '<div class="surface bsummary">'+columns(cols,items)+'</div>'+
        '<div class="bnote"><span>'+(times?'时钟从'+(alternate?"单独的复验起点，其他行从读取模型":known?'本档首个试次':'读取模型')+'开始，仿真列为进入次数 / 尝试次数。':'首试取每个摆位的第 1 次。失败才重采，通过即停止。')+
        '</span><button type="button" id="b-help">参考抓姿与重试规则 ↓</button></div>'+
        '<div id="b-current"></div>';
      for(const tr of all("[data-choice]"))tr.onclick=()=>{
        if(c.id===tr.dataset.choice)return;
        c=source.find(x=>x.id===tr.dataset.choice);alternate=false;startGroup();sync();
      };
      if(known)$("b-known").onchange=e=>{c=repeated.find(x=>x.id===e.target.value);startGroup();sync();};
      for(const btn of all("[data-mm]"))btn.onclick=()=>{offset=+btn.dataset.mm;startGroup();sync();};
      for(const btn of all("[data-facet]"))btn.onclick=()=>{
        compareView=btn.dataset.facet;detail="timing";renderTable();renderSelection();renderAnalysis();ledger();sync();
      };
      $("b-help").onclick=()=>{detail="method";renderAnalysis();sync();$("analysis").scrollIntoView({block:"start"});};
    }
    function renderSelection(){
      const follow=meta.follow[c.id];
      const trialButtons=episode.attempts.map(t=>pick(t.attempt,"第 "+t.attempt+" 次"+(t.credited?" ✓":""),"data-step",t===cur)).join("");
      const label=known?offset/10+" cm 复测":alternate?"另测新摆位":"首次接入";
      const replay=allRows(g).length===g.films.length&&allRows(g).every(t=>t.film===t.id)&&g.six!=null;
      $("b-current").innerHTML='<div class="bcurrent"><div class="bname"><h2>'+esc(c.title)+'</h2>'+
         (follow?nav([["initial","首次 "+frac(groupFor(c).solved)],["follow","适配后 "+frac(follow.solved)]],"data-round",alternate?"follow":"initial"):'<span>'+label+'</span>')+
         (replay?'<button id="b-reel" type="button">▶ 连播 '+g.total+' 次</button>':"")+'</div>'+
         '<div class="bselect"><select id="b-pose" aria-label="选择摆位">'+options(g.episodes.map(e=>[e.n,"摆位 "+e.n+" · "+e.radius/10+" cm · "+(e.passed?"第 "+e.attempts.length+" 次通过":"未通过")]),n)+'</select>'+
         '<div class="bseg">'+trialButtons+'</div></div></div>'+
         (alternate?'<p class="bnotice">本轮沿用该模型的实测经验，重新抽取 10 个摆位。首试 '+frac(g.first)+'，五次内 '+frac(g.solved)+'。上表该行随选择切换，不与首次接入合并。'+(g.films.length?'':'本轮无对应录像。')+'</p>':"");
      $("b-pose").onchange=e=>show(+e.target.value,1,true);
      for(const btn of all("[data-step]"))btn.onclick=()=>show(n,+btn.dataset.step,true);
      for(const btn of all("[data-round]"))btn.onclick=()=>{
        alternate=btn.dataset.round==="follow";startGroup();sync();
      };
      if(replay)$("b-reel").onclick=()=>startReel(g,allRows(g).sort((a,b)=>a.end_s-b.end_s));
    }
    function process(){
      const a=cur,v=a.recipe,b=meta.eligible[c.id];
      return '<div class="bsteps">'+[
        ["读取并核对资产",b.code+" · "+b.points.toLocaleString("zh-CN")+" 个主网格顶点。核对台账中的源文件、静态验收、场景验收和可见网格。"],
        ["选择同手参考",hand(a.side)+"从"+recipeLabel(a)+"的手腕和关节姿态开始。"+(v.sameModel?"使用过本模型的实测记录。":"参考来自另一个模型。")+"首次接入仅指本批首次读取该源文件。"],
        ["拟合并随机采样","按目标外形拟合指垫，再随机改变位置和朝向，按表面误差筛选。"+(a.draws?"本次共 "+a.draws.toLocaleString("zh-CN")+" 个候选，"+(a.valid==null?"未记录":a.valid.toLocaleString("zh-CN"))+" 个通过几何筛选。":"本次没有完成随机搜索。")],
        ["规划与实测","检查拇指方向、机械臂可达性和碰撞。通过后在 Isaac Sim 合指、抬升、悬停、搬运、放回并撤手。"],
        ["复核接触与重试","没有将物体绑定到手指。用实测接触点复核重力、力矩和指尖负载，逐个去掉冗余点。任一环节不通过，复位后执行预先登记的下一组参数。没有按上次失败原因在线训练。"]
      ].map(([h,s],i)=>'<div><span>'+String(i+1).padStart(2,"0")+'</span><div><b>'+h+'</b><p>'+esc(s)+'</p></div></div>').join("")+'</div>';
    }
    function renderAnalysis(){
      const a=cur,v=a.recipe,t=a.timing,prev=episode.attempts[k-2],w=prev?.recipe;
      const change=[];
      const compare=(key,description,format=x=>x)=>{if(w&&JSON.stringify(v[key])!==JSON.stringify(w[key]))change.push(description+" "+format(w[key])+" → "+format(v[key]));};
      if(prev){
        if(prev.side!==a.side)change.push(hand(prev.side)+" → "+hand(a.side));
        compare("ref","参考",x=>x);
        if(v.ref===w.ref&&v.refDigest!==w.refDigest)change.push("换用同型号的另一条参考");
        compare("height","目标高度",x=>number(x,1," mm"));
        compare("angle","搜索中心角",x=>number(x,1,"°"));
        compare("preload","拇指预载",x=>x?number(x[1],2," N"):"默认");
        compare("spread","搜索范围",x=>x?x.join(" × ")+" mm":"默认");
        compare("close","合指时长",x=>x==null?"默认":x+" 步");
        if(prev.seed!==a.seed)change.push("更换随机种子");
      }
      const intro=prev?"上次"+result(prev)+"。"+change.join("，")+"。":
        "首试从"+hand(a.side)+"参考抓姿开始。"+(g.scopeFresh?"本批没有沿用该物体的历史成功手势。":"本组允许使用该模型的既有经验。");
      const head='<div class="bhead"><strong>摆位 '+n+' · 第 '+k+' 次 · '+hand(a.side)+'</strong><b class="'+(a.credited?"pass":"miss")+'">'+esc(result(a))+'</b></div>';
      const stats=facts([["参考抓姿",v.ref],["准备",secs(t.prep)],["纯蒙特卡洛采样",a.pure==null?"未执行":time(a.pure)],["拟合和采样合计",secs(t.sample)],["机械臂规划",t.plan?secs(t.plan):"未执行"],["Isaac Sim 验证",a.simulated?secs(t.sim):"未进入"],["受力复核",t.audit?secs(t.audit):"未执行"],...(t.previous?[["此前中断与重启",secs(t.previous)]]:[]),["本次总耗时",secs(a.end_s-a.start_s)],["计时起点至本次结束",clockText(a.end_s)]]);
      const text=head+stats+'<p class="bexplain">'+esc(intro)+'</p>'+
        (a.checks?'<p class="bsilent">受力复核 '+a.checks.join(" / ")+' 个检查点通过，完整验收需要 60 个。</p>':"");
      const diagram=film&&data.proposals[film.id]?proposalPanel(g,film):'<p class="bexplain">本次没有完整的采样图记录，可核对下方搜索参数。</p>';
      const params=facts([["目标高度",number(v.height,1," mm")],["中心角",number(v.angle,1,"°")],["随机种子",a.seed],["实际搜索数量",a.draws??"—"],["几何筛选通过",a.valid??"—"],["参考与目标同模型",v.sameModel?"是":"否"],["计划用指",v.pads.length?v.pads.join(" · "):"未生成执行计划"]]);
      $("analysis").innerHTML='<div class="tabset">'+[["timing","本次用时"],["sample","采样参数"],["method","技术流程"]].map(([id,label])=>pick(id,label,"data-info",detail===id)).join("")+'</div><div id="journey-chart">'+(detail==="method"?'<p class="bexplain">'+esc(intro)+'</p>'+process():detail==="sample"?diagram+params:text)+'</div>';
      for(const el of all("[data-info]"))el.onclick=()=>{detail=el.dataset.info;renderAnalysis();sync();};
    }
    function ledger(){
      const h=g;
      const rows=allRows(h);
      const origin=g.scopeFresh?"读取资产":"本组首个试次";
      const timing=compareView==="time";
      const t=g.latency||{};
      const asset=meta.eligible[c.id];
      const startTime=new Date(g.begin).toISOString().replace("T"," ").replace(/Z$/," UTC");
      const line='<div class="bline">'+[
        ["开始计时",origin],["首次纯采样",time([...rows].sort((a,b)=>a.start_s-b.start_s)[0].pure)],
        ["达到 6/10",h.six===null?"未达到":clockText(h.six)],["10 个摆位测完",clockText(h.ten)]
      ].map(([k,v])=>'<div><span>'+k+'</span><strong>'+v+'</strong></div>').join("")+'</div>';
      const cells=h.episodes.map(e=>'<tr><td>'+e.n+' · '+e.radius/10+' cm</td>'+h.stages.map(s=>{
        const r=e.attempts[s.attempt-1];
        return '<td>'+(r?'<button type="button" class="'+(r.credited?"pass":"miss")+'" data-a="'+e.n+'-'+r.attempt+'" aria-pressed="'+(r===cur)+'" title="'+esc(result(r))+'">'+
          (r.film?'▶ ':'')+(timing?secs(r.end_s-r.start_s):esc(result(r)))+'</button>':'<span class="bsilent">—</span>')+'</td>';
      }).join("")+'</tr>');
      const durations=rows.map(r=>{
        const t=r.timing;
        const val=[hand(r.side),secs(r.start_s),t.previous?secs(t.previous):"—",secs(t.prep),time(r.pure),secs(t.sample),t.plan?secs(t.plan):"—",r.simulated?secs(t.sim):"未进入",t.audit?secs(t.audit):"—",secs(r.end_s-r.start_s),secs(r.end_s)];
        return '<tr><td><button data-a="'+r.n+'-'+r.attempt+'" type="button">摆位 '+r.n+' · '+r.attempt+' 次</button></td>'+
          val.map(v=>'<td>'+esc(v)+'</td>').join("")+'</tr>';
      });
      const full='<details id="b-log" '+(timing?"open":"")+'><summary>每次尝试的分段用时 · '+rows.length+' 条</summary>'+
        '<p class="bsilent">'+startTime+' 起计。开始、结束均为相对时间。仿真用时包含启动与运行。纯采样包含在拟合与采样中。并行执行会产生时间重叠，不能把各行相加作为整组用时。</p>'+
        (h.scopeFresh?'<p class="bsilent">解析外形 '+time(t.geometry)+'　生成策略 '+time(t.config)+'　启动与等待 '+time(t.workers)+'</p>':"")+
        columns(["摆位 · 尝试","执行手","开始","中断与重启","准备","纯采样","拟合与采样","规划","仿真","复核","本次耗时","结束"],durations)+'</details>';
      const setup=h.scopeFresh?"该源文件在本批首次接入。可沿用其他形状的同手参考，未核验所有历史项目从未使用过该模型。":
        "使用开发阶段的经验。复测单独计时，未追溯模型首次导入的时间。";
      $("more").innerHTML='<section class="surface blog"><div class="bhead"><h2>'+esc(c.title)+' · '+(timing?"每次耗时":"逐次结果")+'</h2>'+
        '<button id="b-json" type="button">下载本组记录 ↓</button></div>'+line+
        '<p class="bsilent">点选任一尝试查看参数和用时。▶ 有对应录像，横线表示未执行。共 '+rows.length+' 次尝试，'+h.simulated+' 次进入仿真。</p>'+
        columns(["摆位",...h.stages.map(s=>"第 "+s.attempt+" 次")],cells)+full+
        '<details><summary>来源、手别与入库条件</summary><p>'+esc(setup)+'</p>'+
        '<p>台账第 164 轮的正式型号通过静态和场景检查。附加单项操作记录通过，整套物理操作尚未签收。首次评测排除已识别的重复主网格、没有可核对主网格的模型和仅碰撞代理。仅对前述三件计时，不代表整个资产库。</p>'+
        '<p>坐标以资产源模型为准。同一摆位复位后只计入位置差小于 0.001 mm、旋转差小于 0.0001° 的结果。每指压力上限 9.5 N。撤手后放稳还要通过预载 10 点、悬停 12 点和搬运 38 点的承重复核。</p>'+
        '<p>每档 10 个摆位至少 8 个通过为物体达标。首次接入每档仅 5 个，不计双档达标。重采可能改变手型或执行手，单个手势的可复用性还需要固定手别、抓姿和摆放条件进行独立验收。</p>'+
        '<p class="bsilent">'+esc(asset.code)+' · 台账 '+esc(meta.version.slice(0,12))+' · 资产 '+esc(asset.source.slice(0,12))+' · 协议 '+esc(g.protocol.slice(0,12))+'</p></details></section>'+
        '<div class="boldlinks"><a href="?mode=auto&amp;batch=2#performance">旧版摆位试验</a><a href="?mode=cold&amp;batch=1#performance">全部历史接入记录</a><a href="?mode=development#performance">开发记录</a></div>';
      $("b-json").onclick=()=>save(JSON.stringify({asset,registry:meta.version,evaluation:g},null,2),c.id+"-attempts.json","application/json");
      for(const btn of all("#more [data-a]"))btn.onclick=()=>{
        const [p,i]=btn.dataset.a.split("-").map(Number);show(p,i,true);
        $("b-current").scrollIntoView({block:"start"});
      };
    }
    function show(p,i,write,queued=false){
      if(!queued)endReel();
      episode=g.episodes.find(e=>e.n===p)||g.episodes[0];
      cur=episode.attempts.find(r=>r.attempt===i)||episode.attempts[0];n=cur.n;k=cur.attempt;
      film=stack.find(m=>m.id===cur.film);episodeFilm=film;
      $("viewer").hidden=!film;blank.hidden=!!film;
      $("film-steps").replaceChildren();
      if(film){
        chooseMovie(stack,film.id);
        $("selection").onchange=()=>{
          const attempt=allRows(g).find(a=>a.film===$("selection").value);
          if(attempt)show(attempt.n,attempt.attempt,true,runningReel?.autoplay===attempt.id);
        };
      }else{
        clearVideo();$("selection").replaceChildren();
        const next=allRows(g).find(r=>r.film&&r.n===n)||allRows(g).find(r=>r.film);
        blank.innerHTML='<div><span class="bsilent">摆位 '+n+' · 第 '+k+' 次</span><h2>'+esc(result(cur))+'</h2>'+
          '<p>'+(cur.simulated?'本次已进入 Isaac Sim，保留了实测记录，未收录对应的录像。':'本次在物理仿真前停止，没有仿真画面。')+'</p>'+
          (next?'<button type="button" id="b-move">看摆位 '+next.n+' 第 '+next.attempt+' 次的录像 →</button>':"")+'</div>';
        if(next)$("b-move").onclick=()=>show(next.n,next.attempt,true);
      }
      renderSelection();renderAnalysis();ledger();
      if(queued)updateReel();
      if(write)sync(queued);
    }
    function startGroup(want,attempt){
      active=c;g=which();journey=g;section="progress";
      stack=g.films.map(id=>data.movies.find(m=>m.id===id)).filter(Boolean);
      const preferred=g.episodes.find(e=>e.attempts.length>1&&e.attempts.every(t=>t.film))||g.episodes.find(e=>e.attempts[0].film)||g.episodes[0];
      renderTable();show(want||preferred.n,attempt||1,false);
    }
    benchRender=()=>{renderSelection();renderAnalysis();sync(true);};
    startGroup(+q.get("n"),+q.get("k"));
  }

  function digitStudy(q){
    endReel();mode="digits";
    const study=data.digits, paired=study.pairs.items, exploration=study.exploration.flatMap(h=>h.items);
    const stage=r=>study.exploration[0].items.includes(r)?"初版":r.baseline?"路径调整":"旋转摆位";
    const short=r=>r.asset==="Glass_Graduated_Cylinder_500ml"?"500 mL 量筒（未入评测）":title(r.asset);
    let sideBySide=!exploration.some(r=>r.id===q.get("test"))&&paired.length>0;
    let list=sideBySide?paired:exploration;
    let r=list.find(a=>a.id===q.get("test"))||list.find(a=>a.five.film&&a.three?.film&&!a.development)||list.find(a=>a.five.film&&a.five.credit)||list[0];
    let digit=sideBySide&&q.get("pads")==="3"?"three":"five";
    const choice=(a,v,on,label)=>'<button type="button" '+a+'="'+esc(v)+'" aria-pressed="'+(v===on)+'">'+esc(label)+'</button>';
    const rows=(head,html)=>'<div class="btable"><table><thead><tr>'+head.map(t=>'<th scope="col">'+t+'</th>').join("")+'</tr></thead><tbody>'+html+'</tbody></table></div>';
    const msec=t=>Number.isFinite(t)?duration(t):"—";
    const count=(l,k)=>l.filter(a=>a[k].credit).length+"/"+l.length;
    const outcomeText=t=>t.credit?"通过":reasons[t.reason]||(t.wins!=null&&t.wins<t.tests?"承重复核未过":"未通过");
    const top=document.createElement("section");top.id="bench-top";$("comparison").before(top);
    const blank=document.createElement("article");blank.id="bench-placeholder";blank.className="surface";$("viewer").after(blank);
    $("comparison").hidden=true;$("gallery").hidden=true;$("scope").hidden=true;
    $("case-panel").hidden=false;document.body.classList.add("benchmark");
    document.querySelector(".archive").hidden=true;
    const where=a=>a.radius_mm/10+" cm · 摆位 "+a.n+" · "+hand(a.side);
    const label=a=>(a.five.film?"▶ ":"")+(sideBySide?where(a):stage(a)+" · "+short(a)+" · "+hand(a.side));
    function steadiness(){
      const common=paired.filter(e=>e.three.credit&&e.five.credit);
      if(!common.length)return "";
      const median=(k,field,unit)=>{
        const ordered=common.map(e=>e[k][field]).sort((a,b)=>a-b);
        if(!ordered.every(Number.isFinite))return "—";
        return number((ordered[Math.floor((ordered.length-1)/2)]+ordered[Math.floor(ordered.length/2)])/2,field==="tilt"?2:3,unit);
      };
      const result=["three","five"].map(k=>'<tr><td>'+(k==="three"?"三指":"五指")+'</td><td>'+median(k,"tilt","°")+'</td><td>'+median(k,"landing"," mm")+'</td></tr>').join("");
      const wins=k=>paired.filter(e=>e[k].credit&&e.three.credit!==e.five.credit).length;
      const support=phase=>{
        const a=paired.filter(e=>e.five.credit).map(e=>e.five.support[phase]);
        return a.reduce((x,y)=>x+y.allFive,0)+" / "+a.reduce((x,y)=>x+y.ticks,0)+" 步";
      };
      return '<details class="dstability"><summary>两组都通过的 '+common.length+' 个摆位 · 比较倾角与落点</summary>'+
        rows(["方案","最大倾角中位数","落点误差中位数"],result)+
        '<p>最大倾角取每次抬升、悬停和搬运期间的最大值。仅三指通过 '+wins("three")+' 个，仅五指通过 '+wins("five")+' 个，这些摆位单独计入上表的成功率。</p>'+
        '<p>通过的五指试次中，五个指垫同时达到受力阈值的步数为悬停 '+support("AIR_HOLD")+'，搬运 '+support("CARRY")+'。</p></details>';
    }
    function header(){
      $("heading").textContent=sideBySide?"三指与五指 · 同摆位对照":"五指抓放 · 调参记录";
      document.title=$("heading").textContent+" · OminiLab";
      $("intro").textContent=sideBySide?"100 mL 玻璃量筒。同一源模型、手别、初始位姿和采样种子，每组只计首试。":"模型已知。对照接触高度、接近角和搬运路线的调整，保留规划失败和起始压力超限的记录。";
      const tested=paired.filter(a=>!a.development);
      const vals=sideBySide?["合计","左手","右手","3 cm","5 cm"]:["合计","初版","路径调整","旋转摆位"];
      const sub=sideBySide?[paired,...["left","right"].map(h=>paired.filter(a=>a.side===h)),...[30,50].map(rad=>paired.filter(a=>a.radius_mm===rad))]:
         [exploration,...vals.slice(1).map(key=>exploration.filter(a=>stage(a)===key))];
      const kinds=sideBySide?["three","five"]:["five"];
      const html=kinds.map(k=>'<tr><td>'+(k==="five"?"五指":"三指")+'</td>'+sub.map(t=>'<td>'+count(t,k)+'</td>').join("")+'</tr>').join("");
      const detail=sideBySide?"五指方案也调整了指垫拟合、路径与预载。去掉用于调参的两个摆位，三指 "+count(tested,"three")+"，五指 "+count(tested,"five")+"。只比较两套方案，不能单独推断手指数的影响。":
        "初版和路径调整有重复摆位。旋转组同时改变了位置与方向，未计入同摆位对照。初版有一件未进入评测库的开发模型。";
      top.innerHTML='<div class="btoolbar"><div class="bseg">'+choice("data-study","paired",sideBySide?"paired":"dev","同摆位对照")+choice("data-study","dev",sideBySide?"paired":"dev","调参记录")+
        '</div><div class="btools"><a id="h-link" href="?mode=horizontal#performance">量筒横放 ↗</a><a href="?mode=bench#performance">首次接入 ↗</a><a href="?mode=bench&amp;set=repeat#performance">已知物体复测 ↗</a></div></div>'+
        '<div class="surface dgrid">'+rows(["方案",...vals],html)+'</div><p class="bsilent dcontext">'+detail+'</p>'+(sideBySide?steadiness():'')+'<div id="b-current"></div>';
      for(const b of all("[data-study]"))b.onclick=()=>{
        const on=b.dataset.study==="paired";
        if(sideBySide===on||!paired.length)return;
        sideBySide=on;list=on?paired:exploration;
        r=on?(list.find(e=>e.five.film&&e.three.film&&!e.development)||list[0]):(list.find(e=>e.five.film&&e.five.credit&&e.asset==="glass_beaker_250ml")||list[0]);
        digit="five";header();show(true);
      };
    }
    function show(write){
      const t=r[digit],movie=data.movies.find(m=>m.id===t.film);
      const name=digit==="five"?"五指":"三指";
      $("b-current").innerHTML='<div class="bcurrent"><div class="bname"><h2>'+esc(short(r))+'</h2><span>'+hand(r.side)+' · 竖放 · 旋转 '+number(r.yaw,1,"°")+'</span></div><div class="bselect"><select id="d-pose" aria-label="选择对照试次">'+
        options(list.map(a=>[a.id,label(a)]),r.id)+'</select>'+(sideBySide?'<div class="bseg">'+choice("data-pads","three",digit,"三指")+choice("data-pads","five",digit,"五指")+'</div>':"")+'</div></div>';
      $("d-pose").onchange=e=>{r=list.find(a=>a.id===e.target.value);show(true);};
      for(const b of all("[data-pads]"))b.onclick=()=>{digit=b.dataset.pads;show(true);};
      $("viewer").hidden=!movie;blank.hidden=!!movie;
      if(movie)chooseMovie([movie],movie.id);
      else{
        clearVideo();$("selection").replaceChildren();
        const next=list.find(e=>e[digit].film);
        blank.innerHTML='<div><h2>'+esc(outcomeText(t))+'</h2><p>'+(t.simulated?'本次有原生仿真记录，未收录录像。':'在仿真启动前停止。')+'</p>'+
          (next?'<button type="button" id="b-move">查看同组有录像的试次 →</button>':"")+'</div>';
        if(next)$("b-move").onclick=()=>{r=next;show(true);};
      }
      const contact=k=>{const a=t.support?.[k];return a?a.allFive+" / "+a.ticks+" 步":"未到达";};
      const items=[["摆位",where(r)],["纯采样",msec(t.pure)],["仿真",t.simulated?msec(t.timing.physics):"未进入"],["本次总耗时",msec(t.elapsed)]];
      if(t.simulated)items.push(["悬停 · 五指同时受力",contact("AIR_HOLD")],["搬运 · 五指同时受力",contact("CARRY")],["受力复核通过",t.wins+" / 60"],["搬运最大倾角",t.pickup?number(t.tilt,2,"°"):"—"],["落点误差",number(t.landing,2," mm")],["撤手后稳定",t.release+" / 120 步"]);
      const last=t.terminal_finger_N?.findIndex(n=>n>=.05);
      const msg=t.reason==="PLACEMENT_OR_RELEASE_FAILED"&&last>=0?"最后一帧"+["拇指","食指","中指","无名指","小指"][last]+"仍有 "+number(t.terminal_finger_N[last],2," N")+" 接触力。":"";
      $("analysis").innerHTML='<div class="bhead"><strong>'+name+' · '+hand(r.side)+'</strong><b class="'+(t.credit?"pass":"miss")+'">'+esc(outcomeText(t))+'</b></div>'+
       '<dl class="bfacts">'+items.map(([l,v])=>'<div><dt>'+l+'</dt><dd>'+esc(v)+'</dd></div>').join("")+'</dl>'+
       '<p class="bsilent">'+msg+'按每步五个末端指垫同时各受力至少 '+study.threshold+' N 统计。简化后保留的承重点可少于接触手指数，物体无绑定和外力辅助。</p>';
      const btn=(e,k)=>'<button type="button" data-pick="'+e.id+'" data-d="'+k+'" aria-pressed="'+(r===e&&k===digit)+'" class="'+(e[k].credit?"pass":"miss")+'">'+(e[k].film?"▶ ":"")+esc(outcomeText(e[k]))+'</button>';
      $("more").innerHTML='<section class="surface blog"><div class="bhead"><h2>'+list.length+' 个试次 · 点选结果查看实测</h2><button id="b-json">下载对照记录 ↓</button></div>'+
        '<p class="bsilent">'+(sideBySide?'每档 10 个摆位，左右手各 5 个。每档摆位 1 参与过开发。':'此组保留每次实际尝试，计划失败也计入。')+' ▶ 有录像。全部记录均为开发试验，未作为新模型或固定手势入库。</p>'+
        rows(sideBySide?["摆位","绕竖轴旋转","三指","五指"]:["阶段","模型","手别","旋转","五指"],list.map(e=>'<tr>'+ (sideBySide?'<td>'+where(e)+'</td>':'<td>'+stage(e)+'</td><td>'+esc(short(e))+'</td><td>'+hand(e.side)+'</td>')+
          '<td>'+number(e.yaw,1,"°")+'</td>'+(sideBySide?'<td>'+btn(e,"three")+'</td>':'')+'<td>'+btn(e,"five")+'</td></tr>').join(""))+
        '<details><summary>如何判断通过</summary><p>两套方案沿用同一套 Isaac Sim 检查。悬停至少 480 步、搬运至少 20 mm、空中倾角不超过 5°、落点误差不超过 5 mm、撤手后稳定 120 步。每指压力不超过 9.5 N，预载、悬停与搬运合计 60 个检查点全部通过。</p><p>五指方案分别求解左右手，拇指与其余四指对握。五指同时受力的步数是额外的诊断指标。它不替代抓放验收。表中旋转是输入模型的绕竖轴旋转角，横放试验另见覆盖范围。</p></details></section>';
      $("b-json").onclick=()=>save(JSON.stringify(study,null,2),"digit-study.json","application/json");
      for(const b of all("[data-pick]"))b.onclick=()=>{r=list.find(e=>e.id===b.dataset.pick);digit=b.dataset.d;show(true);$("b-current").scrollIntoView({block:"start"});};
      if(write)link("performance",{mode:"digits",test:r.id,pads:digit==="three"?3:5});
    }
    header();show(false);
  }
  function horizontalStudy(q){
    endReel();mode="horizontal";
    const cases=data.digits.horizontal;
    let activeCase=cases.find(e=>e.id===q.get("test"))||cases.find(e=>e.three.credit&&e.three.film)||cases.find(e=>e.three.film)||cases[0];
    $("comparison").hidden=true;$("gallery").hidden=true;$("scope").hidden=true;
    $("case-panel").hidden=false;document.body.classList.add("benchmark");
    document.querySelector(".archive").hidden=true;
    const top=document.createElement("section");top.id="bench-top";$("comparison").before(top);
    const blank=document.createElement("article");blank.id="bench-placeholder";blank.className="surface";$("viewer").after(blank);
    const batch=e=>e.base?"按底座支撑面":"初始摆放";
    const status=t=>t.credit?"通过":reasons[t.reason]||"未通过";
    $("heading").textContent="100 mL 玻璃量筒 · 横放试抓";
    $("intro").textContent="右手三指从上方接近。量筒直接放在桌面上，无支架、固定或外力辅助。每个摆位只试一次。";
    document.title=$("heading").textContent+" · OminiLab";
    const metric=(caption,predicate)=>'<div><span>'+caption+'</span><strong>'+cases.filter(e=>predicate(e.three)).length+' / '+cases.length+'</strong></div>';
    top.innerHTML='<div class="btoolbar"><div class="btools"><a href="?mode=digits#performance">← 三指与五指</a><a href="?mode=bench#performance">首次接入 ↗</a><a href="?asset=glass_test_tube_20ml&amp;condition=side#coverage">试管横放 ↗</a></div></div>'+
      '<section class="surface blog"><div class="bline">'+metric("进入仿真",t=>t.simulated)+metric("抓起",t=>t.pickup)+metric("悬停 1 秒",t=>t.hold>=480)+metric("最终通过",t=>t.credit)+'</div></section>'+
      '<p class="bsilent dcontext">两个阶段分别试验不同的朝向和抓姿，统一计入探索记录。本组仅测试三指方案。</p><div id="b-current"></div>';
    const trials=cases.filter(a=>a.recheck);
    const repeat=trials.length?'<section class="surface blog"><h2>移到质心附近 · 单独复测</h2><p>选择两次初始转动较小的摆位，沿量筒轴线把抓取目标移到距底部 '+number(trials[0].recheck.comMM,1," mm")+' 附近。同一手、随机种子与起始姿态，只改变目标位置。复测不计入上面的十次结果，暂无复测视频。</p><div class="btable"><table><thead><tr>'+["原试次","首试","复测","复核通过","复测用时"].map(v=>'<th>'+v+'</th>').join("")+'</tr></thead><tbody>'+trials.map(a=>{
        const x=a.recheck.trial;
        return '<tr><td>'+(cases.indexOf(a)+1)+'</td><td>'+esc(status(a.three))+'</td><td>'+esc(status(x))+'</td><td>'+(x.wins??0)+' / 60</td><td>'+duration(x.elapsed)+'</td></tr>';
      }).join("")+'</tbody></table></div></section>':"";
    function show(replace){
      const e=activeCase,t=e.three,m=data.movies.find(a=>a.id===t.film);
      $("b-current").innerHTML='<div class="bcurrent"><h2>'+esc(batch(e))+' · '+e.radius_mm/10+' cm</h2><select id="h-pose" aria-label="选择横放试次">'+
        options(cases.map((a,i)=>[a.id,(a.three.film?"▶ ":"")+"试次 "+(i+1)+" · "+status(a.three)]),e.id)+'</select></div>';
      $("h-pose").onchange=ev=>{activeCase=cases.find(a=>a.id===ev.target.value);show(true);};
      $("viewer").hidden=!m;blank.hidden=!!m;
      if(m)chooseMovie([m],m.id);
      else{
        clearVideo();$("selection").replaceChildren();
        blank.innerHTML='<div><h2>'+esc(status(t))+'</h2><p>'+(t.simulated?"本次保留了仿真数据，未收录录像。":"本次没有进入仿真。")+'</p></div>';
      }
      const lines=[["平面朝向",number(e.yaw,1,"°")],["绕筒轴旋转",number(e.roll,1,"°")],["相对水平面的仰角",number(e.pitch,2,"°")],
       ["初始静置后角度变化",number(e.rest,2,"°")],["纯采样",t.pure==null?"未执行":duration(t.pure)],["仿真",t.simulated?duration(t.timing.physics):"未进入"],["本次总耗时",duration(t.elapsed)],
       ["受力复核通过",t.tests?t.wins+" / 60":"未到达"]];
      $("analysis").innerHTML='<div class="bhead"><strong>右手 · 三指</strong><b class="'+(t.credit?"pass":"miss")+'">'+esc(status(t))+'</b></div>'+
        '<dl class="bfacts">'+lines.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+esc(v)+'</dd></div>').join("")+'</dl><p class="bsilent">初始静置后的变化相对输入姿态计算。物体若在接触前滚动，系统仍按原采样目标执行，该次结果保留。</p>';
      $("more").innerHTML='<section class="surface blog"><div class="bhead"><h2>横放摆位 · 逐次结果</h2><button id="b-json">下载记录 ↓</button></div><div class="btable"><table>'+
        '<thead><tr>'+["试次","设置","偏移","平面朝向","绕筒轴旋转","静置后角度变化","结果"].map(s=>'<th scope="col">'+s+'</th>').join("")+'</tr></thead><tbody>'+
        cases.map((a,i)=>'<tr><td>'+(i+1)+'</td><td>'+batch(a)+'</td><td>'+a.radius_mm/10+' cm</td><td>'+number(a.yaw,1,"°")+'</td><td>'+number(a.roll,1,"°")+'</td><td>'+number(a.rest,2,"°")+'</td><td>'+
          '<button type="button" aria-pressed="'+(a===e)+'" data-h="'+i+'">'+(a.three.film?"▶ ":"")+esc(status(a.three))+'</button></td></tr>').join("")+'</tbody></table></div></section>'+repeat;
      for(const b of all("[data-h]"))b.onclick=()=>{activeCase=cases[+b.dataset.h];show(true);$("b-current").scrollIntoView({block:"start"});};
      $("b-json").onclick=()=>save(JSON.stringify(cases,null,2),"horizontal-cylinder.json","application/json");
      if(replace)link("performance",{mode:"horizontal",test:e.id});
    }
    show(false);
  }

  function route() {
    if(!data||currentView===location.href)return;
    const q=listing(), anchor=location.hash.slice(1);
    const aliases={"encounter-case":"flask500-run01","encounter-side-case":"tube-side-lift","bottle-view":"two_cam_force_touch_qual1211_clear_reagent_bottle_large_30_05"};
    const id=q.get("trial")||aliases[anchor];
    const selected=id && data.movies.find(r=>r.id===id);
    if((id&&!selected)||q.has("clip")||q.has("group")&&!selected||anchor.includes("=")||
        ["simulation","records","repeat-trials","sampling-speed","gesture-library"].includes(anchor)||
        (q.has("cohort")&&q.get("cohort")!=="unseen"&&!selected)){
      location.replace("records.html"+location.search+location.hash);return;
    }
    currentView=location.href;
    page=selected||anchor==="replay"||anchor==="front-camera"?"replay":anchor==="coverage"||q.get("metric")==="coverage"?"coverage":"performance";
    chart=["test","timing","stages","rounds"].includes(q.get("detail"))?q.get("detail"):
      q.get("metric")==="stages"?"stages":q.get("metric")==="efficiency"?"timing":"rounds";
    for(const button of all("#views a"))mark(button,"aria-current",button.dataset.view===page);
    $("heading").textContent={performance:"新物体抓放评测",replay:"仿真回放",coverage:"物体与位姿覆盖"}[page];
    $("intro").textContent={performance:"每轮重测 10 个竖放摆位。抓起、搬运、放回并撤手后仍稳定才算成功。",replay:"单次录像包含成功、失败和开发试抓。手势库资格按物体、手别和位姿另行验收。",coverage:"按来源、物体和位姿查看采样与仿真进度。"}[page];
    document.title=$("heading").textContent+" · OminiLab";
    $("comparison").hidden=page!=="performance";$("gallery").hidden=page!=="replay";
    $("scope").hidden=page!=="coverage";$("case-panel").hidden=page==="coverage";
    $("film-steps").replaceChildren();
    document.body.classList.remove("benchmark");
    $("viewer").hidden=false;
    $("bench-placeholder")?.remove();
    $("bench-top")?.remove();
    $("archive-note")?.remove();
    $("replay-evidence")?.remove();
    benchRender=null;
    document.querySelector(".archive").hidden=false;
    $("modes").hidden=true;
    $("batch-selector")?.remove();
    document.querySelector(".titleline")?.classList.remove("with-batch");
    if(page==="performance"){
      if(q.get("mode")==="horizontal"&&data.digits?.horizontal?.length){horizontalStudy(q);window.scrollTo(0,0);return;}if(q.get("mode")==="digits"&&data.digits){digitStudy(q);window.scrollTo(0,0);return;}
      if(useBench(q,anchor)){bench(q);window.scrollTo(0,0);return;}
      modeBar(q,anchor);
      const notice=document.createElement("div");
      notice.id="archive-note";notice.className="archive-note";
      notice.innerHTML='<a href="?mode=bench#performance">← 返回资产评测</a>　历史试验含非台账模型、简化外观和开发批次。';
      $("modes").before(notice);
      if(mode!=="development")journeyTable(q);
      else {compare();inspection(q.get("object")||(anchor==="encounter-new-case"?"tube":"cylinder"),q.get("film"));}
    }else if(page==="replay")gallery(selected);
    else{clearVideo();coverage();}
    window.scrollTo(0,0);
  }
  for(const a of all("#views a[data-view]"))a.onclick=e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
    e.preventDefault();
    history.pushState(null,"",location.pathname+"#"+a.dataset.view);
    currentView=null;route();
  };
  window.addEventListener("popstate",route);window.addEventListener("hashchange",route);
  bytes("dashboard.json").then(buffer=>{
    data=JSON.parse(new TextDecoder().decode(buffer));
    if(data.schema!==1 || !data.movies.length||!data.cases.every(c=>c.rounds.every(g=>g.records.length===10)))throw Error("报告校验失败");
    $("state").hidden=true;route();
  }).catch(error=>{
    $("state").hidden=false;$("state").textContent="暂时无法打开评测，请刷新重试。";
    console.error(error);
  });
})();
