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
    if (n >= 3600) return Math.floor(n/3600)+" 小时 "+Math.floor(n%3600/60)+" 分";
    return Math.floor(n/60)+" 分 "+n%60+" 秒";
  };
  const number = (value,n=1,unit="") => Number.isFinite(value) ? value.toFixed(n)+unit : "—";
  const frac = (v,n=10) => v+"/"+n;
  const pct = (v,n=10) => Math.round(100*v/n)+"%";
  const grade = (v,n=10) => v/n>=.8 ? "pass" : v/n>=.6 ? "partial" : "miss";
  const stages = {INITIALIZE:"静置",APPROACH:"接近",REGISTER_OPEN:"对位",CLOSE:"合指",PRELOAD:"施力",LIFT:"抬升",AIR_HOLD:"悬停",CARRY:"搬运",PLACE:"放回",SETTLE:"落稳",OPEN:"松手",CLEAR_FINGERS:"撤指",RETREAT:"退回",OBSERVE:"观察"};
  const reasons = {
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
  function clearVideo() {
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
    clearVideo();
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
      $("film-note").textContent=[hand(m.side),m.pose==="side"?"横放":"竖放",m.radius?m.radius/10+" cm 偏移":"",outcome(m),
        m.stable?(m.keypoint_certificate?"受力复核通过":"受力未完整通过"):""].filter(Boolean).join(" · ");
      sampleDetails(m,videoBytes,sampleBytes);
      url=URL.createObjectURL(new Blob([videoBytes],{type:"video/mp4"}));
      frame.onerror=()=>fail("当前设备无法播放这段录像");
      frame.onloadedmetadata=()=>{
        if(id!==generation)return;
        if(frame.videoWidth!==1280||frame.videoHeight!==720||Math.abs(frame.duration-m.frames/m.fps)>.01)return fail("时长或画幅不匹配");
        frame.playbackRate=Number($("speed").value);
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
  frame.onended=()=>{if(proof){draw(proof.frames-1);showControls();}};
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
    if(proof)draw(playingFrame);
  }
  for(const b of layers)b.onclick=()=>{b.setAttribute("aria-pressed",String(b.getAttribute("aria-pressed")!=="true"));refreshLayers();};
  $("clean").onclick=()=>{
    const visible=$("clean").getAttribute("aria-pressed");
    for(const b of layers)b.setAttribute("aria-pressed",visible);
    refreshLayers();
  };
  function describe(m) {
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
    const html='<div class="detail-lead"><h2>'+esc(outcome(m))+'</h2><p>Isaac Sim · '+hand(m.side)+' · '+(m.pose==="side"?"横放":"竖放")+'</p></div>'+
      stats([["最大抬升",number(m.lift_mm,1," mm")],["搬运距离",number(m.carry_mm,1," mm")],["稳定悬停",number(m.hold_s,2," 秒")],["落点误差",number(m.landing_mm,2," mm")]])+
      pairs([["空中最大偏斜",m.pickup?number(m.max_tilt_deg,2,"°"):"—"],["关键点受力",m.keypoint_certificate?"通过":"未完整通过"],["控制手",m.side==="left"?"hand1 · 左手":"hand2 · 右手"]])+
      '<p class="muted-line">统一正面机位，俯视 24°。播放时可按动作跳转，或切换三类关键点。录像来自对应物理记录的逐帧重渲染。</p>';
    $("analysis").innerHTML=html;
    $("more").replaceChildren();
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
      chooseMovie([m],m.id);metrics(m);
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
  function coverage() {
    const groups=unique(data.catalog.map(r=>r.group));
    const list=[...data.catalog,...data.missing.map(id=>({asset:id,title:title(id),group:"SafeLab",missing:true}))];
    const names=["upright","side"];
    const has=(r,pose)=>["left","right"].some(h=>r.sides?.[h+"_"+pose]>0);
    const bench=(r,mm)=>{
      if(r.missing)return "—";
      const found=data.cases.find(c=>c.id===r.asset);
      if(found){
        const verified=last(found.validation)?.groups.find(g=>g.radius===mm);
        return verified?frac(verified.stable):"待复验";
      }
      const groups=r.batches.filter(g=>g.radius===mm);
      if(!groups.length)return "未满 10 次";
      return groups.filter(g=>g.stable>=8).length+" / "+groups.length+" 组";
    };
    const posed=(r,p)=>r.missing?"缺模型":r.sides["left_"+p]+" / "+r.sides["right_"+p];
    $("scope").innerHTML='<div class="surface overview" id="scope-overview"></div>'+
      '<div class="filters"><input type="search" id="find-asset" aria-label="搜索物体" placeholder="搜索名称或编号">'+
      '<select aria-label="模型来源" id="catalog-source">'+options([["all","全部模型"],...groups.map(g=>[g,g])],"SafeLab")+'</select>'+
      '<select aria-label="筛选位姿" id="pose-filter">'+options([["all","全部位姿"],["upright","竖放有候选"],["side","横放有候选"],["gap","横放无候选"]],"all")+'</select><small id="total-count"></small></div>'+
      '<p>候选列按左手 / 右手显示，每只手各采样 3 次。新物体列出最新独立复验的成功次数。历史器皿显示达到 8/10 的批次数和全部完整实测批次数。</p>'+
      '<div class="surface" id="catalog-rows"></div>';
    const filter=()=>{
      const q=$("find-asset").value.toLocaleLowerCase().trim(),source=$("catalog-source").value,pose=$("pose-filter").value;
      const set=list.filter(r=>(source==="all"||r.group===source) && (r.title+" "+r.asset+" "+r.family).toLocaleLowerCase().includes(q));
      const valid=set.filter(r=>!r.missing);
      const selected=set.filter(r=>pose==="all"||(pose==="gap"?!has(r,"side"):has(r,pose)));
      $("total-count").textContent="显示 "+selected.length+" 项";
      $("scope-overview").innerHTML=[["有独立模型",frac(valid.length,set.length)],...names.map((p,i)=>[i?"横放有候选":"竖放有候选",frac(valid.filter(r=>has(r,p)).length,valid.length)]),
        ["可查看录像",valid.filter(r=>data.movies.some(m=>m.asset===r.asset)).length+" 种"]].map(([k,v])=>"<div><span class=small>"+k+"</span><b>"+v+"</b></div>").join("");
      $("catalog-rows").innerHTML=selected.length?table(["物体","竖放候选","横放候选","3 cm 抓放","5 cm 抓放","横放实测"],selected.map(r=>{
        const video=data.movies.find(m=>m.asset===r.asset && m.stable)||data.movies.find(m=>m.asset===r.asset);
        const label=video?'<a href="?trial='+encodeURIComponent(video.id)+'#replay">'+esc(r.title)+' ↗</a>':esc(r.title);
        const fresh=data.cases.find(c=>c.id===r.asset);
        return [label+'<small>'+esc(r.group)+'</small>',...names.map(p=>posed(r,p)),bench(r,30),bench(r,50),
          fresh?frac(last(fresh.side).stable):r.sideTested?frac(r.sideSuccess,r.sideTested):"—"];
      }),"物体覆盖与实际验证"):'<p class="note-text" style="padding:12px">没有匹配的物体。</p>';
    };
    $("find-asset").oninput=$("catalog-source").onchange=$("pose-filter").onchange=filter;filter();
    $("more").innerHTML=fold("覆盖范围与缺口",
      '<p>几何采样、进入仿真、完整抓放分别统计。横放实测为新物体最近一轮 10 次的结果，或历史器皿进入仿真的尝试。破折号表示没有实测记录。缺独立源模型的条目不与相似物体合并。</p>'+
      '<p><a href="records.html?metric=coverage&cohort=unseen#performance">查看历史测试和各轮采样数据 ↗</a></p>');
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
    $("intro").textContent={performance:"每轮重测 10 个竖放摆位。抓起、搬运、放回并撤手后仍稳定才算成功。",replay:"选择物体与执行手，查看同一试次的采样目标和实测接触。",coverage:"按来源、物体和位姿查看采样与仿真进度。"}[page];
    document.title=$("heading").textContent+" · OminiLab";
    $("comparison").hidden=page!=="performance";$("gallery").hidden=page!=="replay";
    $("scope").hidden=page!=="coverage";$("case-panel").hidden=page==="coverage";
    if(page==="performance"){
      compare();inspection(q.get("object")||(anchor==="encounter-new-case"?"tube":"cylinder"),q.get("film"));
    }else if(page==="replay")gallery(selected);
    else{clearVideo();coverage();}
    window.scrollTo(0,0);
  }
  for(const a of all("#views a"))a.onclick=e=>{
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
