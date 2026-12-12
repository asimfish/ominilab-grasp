(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const root = "data/gesture-review-v1/";
  const player = $("rv-video"), canvas = $("rv-points"), ctx = canvas.getContext("2d");
  const handView=element("details"), handImage=element("canvas");
  handView.hidden=true;handView.className="gb-details";
  handImage.width=432;handImage.height=264;handImage.style.width="100%";handImage.style.height="auto";
  handImage.setAttribute("aria-label","当前视频帧的手部相机画面");
  handView.append(element("summary","放大同一帧的手部相机"),handImage);player.after(handView);
  handView.addEventListener("toggle",drawHandView);
  player.addEventListener("loadeddata",drawHandView);
  const group = $("rv-group"), asset = $("rv-asset"), side = $("rv-side"), run = $("rv-run");
  const statGroup = $("stat-group"), statSide = $("stat-side");
  const labels = {"source-band-left":"左手 · 按源网格接触带校准","source-band-right":"右手 · 按源网格接触带校准",unseen:"首次遇到新玻璃器皿","beaker100-placements":"100 mL 烧杯 · 同手指垫重新拟合","calibrated-closure-left":"左手工位 · 闭合控制校准","calibrated-closure-right":"右手工位 · 闭合控制校准","source-drive":"左手 · 沿用已实测闭合控制","radius-calibrated":"3 cm 接触参考 · 右手","shape-calibrated":"透明瓶实测校准 · 左手","pipette-rack":"移液管架 · 相邻孔抓放","tactile-left":"左手 · 指尖接触反馈","tactile-right":"右手 · 指尖接触反馈","exterior-placements":"外表面与指垫拟合 · 独立摆位","fixed-approach":"工位偏航 · 独立十次","station-left":"左手工位 · 独立十次","station-right":"右手工位 · 独立十次",live:"求解时同步录像 · 已知摆位",wide:"3 cm 与 5 cm · 稳定抓放验收","certified-placements":"源表面复核样本 · 独立摆位","surface-placement":"补充玻璃仪器 · 独立摆位","rack-placements":"试管架 · 相邻孔抓放",sampled:"新种子蒙特卡洛采样", room:"耗材台 · 固定控制器扰动", base:"基准台 · 固定控制器扰动", extra:"补充试验"};
  const hands = {left:"左手 · hand1",right:"右手 · hand2"};
  const phase = {INITIALIZE:"静置",APPROACH:"接近",REGISTER_OPEN:"张手对位",CLOSE:"闭合",PRELOAD:"预载",LIFT:"抬升",AIR_HOLD:"悬停",CARRY:"搬运",PLACE:"放回",SETTLE:"落稳",OPEN:"松手",CLEAR_FINGERS:"撤指",RETREAT:"退回",OBSERVE:"观察"};
  let wide, unseen, unseenNative, unseenTransfer, unseenStream, encounter, data, cameraRuns=[], cameras={}, current, frames = [], generation = 0, report = "efficiency", callback;
  const listing = new URLSearchParams(location.search);
  const unique = values => [...new Set(values)];
  const name = key => data.names[key] || window.graspGlasswareNames?.[key] || key;
  const pretty = r => r.complete ? "完成取放" : r.hold ? "已悬停" : r.lift ? "已抓起" : "未达抓起标准";
  const num = (v, digits=1) => Number.isFinite(v) ? v.toFixed(digits) : "—";
  const rate = (a,b) => b ? a+" / "+b+"（"+num(100*a/b)+"%）" : "—";
  const sum = (rows, key) => rows.reduce((v,r)=>v+Number(r[key]||0),0);
  function element(tag, text) {const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;}
  function options(input, pairs, preferred) {
    input.replaceChildren(...pairs.map(([id,label])=>new Option(label,id)));
    if(pairs.some(([v])=>v===preferred))input.value=preferred;
  }
  function table(headers, rows) {
    const box=element("div"), t=element("table"), tr=t.createTHead().insertRow();
    box.className="gb-scroll";t.className="gb-table";
    headers.forEach(h=>{const th=element("th",h);th.scope="col";tr.append(th);});
    const body=t.createTBody();rows.forEach(values=>{const row=body.insertRow();values.forEach(v=>row.insertCell().textContent=v);});box.append(t);return box;
  }
  async function json(path, prefix=root, version=window.OL_BUILD||"1") {
    const r=await fetch(prefix+path+"?v="+encodeURIComponent(version));
    if(!r.ok)throw Error(String(r.status));return r.json();
  }
  function isInverted(row){
    return /^glass_test_tube_/.test(row.asset) && row.pose?.[2]?.[2]<0;
  }
  function setup(requested) {
    const groups=unique(cameraRuns.map(r=>r.group));
    options(group,groups.map(g=>[g,labels[g]||g]),requested?.group||(cameraRuns.some(r=>r.sync)?"live":"sampled"));
    changeAssetList(requested);
  }
  function changeAssetList(preferred) {
    const rows=cameraRuns.filter(r=>r.group===group.value);
    const assets=unique(rows.map(r=>r.asset)).sort((a,b)=>name(a).localeCompare(name(b),"zh"));
    options(asset,assets.map(a=>[a,name(a)]),preferred?.asset||asset.value||"clear_reagent_bottle_large");
    changeSideList(preferred);
  }
  function changeSideList(preferred) {
    const rows=cameraRuns.filter(r=>r.group===group.value && r.asset===asset.value);
    options(side,unique(rows.map(r=>r.side)).sort().map(s=>[s,hands[s]]),preferred?.side||side.value||"right");
    changeRunList(preferred);
  }
  function changeRunList(preferred) {
    const rows=cameraRuns.filter(r=>r.group===group.value && r.asset===asset.value && r.side===side.value)
      .sort((a,b)=>(a.n??0)-(b.n??0)||a.id.localeCompare(b.id));
    const featured=rows.find(r=>r.complete && r.projected_overlay)||rows.find(r=>r.complete)||rows.find(r=>r.hold)||rows[0];
    const title=r=>r.support?[(r.support==="rack_seats"?"带托座试管架 · 开发试次":r.support==="rack_adjacent"?"试管架相邻孔":"台面"),r.radius/10+" cm",r.projected_overlay?"同步近景":"",r.feedback==="contact"?"接触反馈":"",pretty(r)].filter(Boolean).join(" · "):(r.n!=null?"第 "+r.n+" 次":r.id)+" · "+pretty(r);
    options(run,rows.map(r=>[r.id,title(r)]),preferred?.id||featured.id);
    show();
  }
  function stroke(points,color,width,close=false) {
    if(!points.length)return;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    if(close)ctx.closePath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  function dot(x,y,r,color) {ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle=color;ctx.fill();}
  function drawHandView(){
    if(!handView.open || handView.hidden || player.readyState<2 || player.seeking)return;
    const rect=current?.hand_camera_rect;
    if(!rect || player.videoWidth!==1280 || player.videoHeight!==720)return;
    handImage.getContext("2d").drawImage(player,...rect,0,0,handImage.width,handImage.height);
  }
  function draw(time) {
    if(!current||!frames.length)return;
    drawHandView();
    const i=Math.max(0,Math.min(frames.length-1,Math.floor(time*current.fps+.00001)));
    const f=frames[i];ctx.fillStyle="#f0f5f6";ctx.fillRect(0,0,canvas.width,canvas.height);
    stroke(f.outline,"#87a6b2",2,true);ctx.fillStyle="rgba(101,156,170,.10)";ctx.fill();
    const joints=new Map(current.joints.map((k,j)=>[k,f.joints[j]]));
    for(let d=1;d<=5;d++){
      const points=[joints.get(current.hand+"_link_base")];
      for(let k=1;k<=4;k++){const p=joints.get(current.hand+"_link_"+d+"_"+k);if(p)points.push(p);}
      stroke(points,d===1?"#c59a76":"#9db0b4",2);
    }
    for(const [,x,y] of f.target)stroke([[x,y-7],[x+7,y],[x,y+7],[x-7,y]],"#ad550b",3,true);
    for(const [,x,y] of f.candidate||[]){stroke([[x-5,y],[x+5,y]],"#6f4090",2);stroke([[x,y-5],[x,y+5]],"#6f4090",2);}
    for(const [,x,y] of f.raw)dot(x,y,3,"#627783");
    for(const j of f.keep){
      const [link,x,y]=f.raw[j];dot(x,y,7,"#fff");dot(x,y,5,"#087675");
      const digit=link.match(/_link_([1-5])_/);if(digit){ctx.fillStyle="#104f53";ctx.font="bold 16px sans-serif";ctx.fillText(["","拇","食","中","环","小"][Number(digit[1])],x+9,y-6);}
    }
    const label=(phase[f.phase]||f.phase)+" · "+num(f.t/480,2)+" 秒 · 物体抬升 "+num(f.dz)+" mm · "+f.target.length+" 个参考目标 · "+f.raw.length+" 个实测指垫接触 · "+(f.keep.length?"力学简化后 "+f.keep.length+" 点":"本帧无可行简化集");
    $("rv-frame").textContent=label;canvas.setAttribute("aria-label",label);
    canvas.dataset.tick=String(f.t);
  }
  function seek(i) {if(player.readyState){player.pause();player.currentTime=(i+.02)/current.fps;draw(player.currentTime);}}
  function jumps() {
    const bar=$("rv-jumps");bar.replaceChildren();
    function add(label,i){const b=element("button",label);b.type="button";b.onclick=()=>seek(i);bar.append(b);}
    add("从起始帧看",0);
    const touched=frames.findIndex(f=>f.raw.length);
    if(touched>=0)add("首次实测接触",touched);
    for(const key of ["CLOSE","PRELOAD","LIFT","AIR_HOLD","CARRY","PLACE","OPEN"]){
      let pick=-1;
      frames.forEach((f,i)=>{if(f.phase===key && (pick<0||f.raw.length>frames[pick].raw.length))pick=i;});
      if(pick>=0)add(phase[key],pick);
    }
  }
  function verifiedDownload(link,file,filename,mime,version) {
    link.hidden=!file;
    if(!file){link.removeAttribute("href");link.onclick=null;return;}
    link.href=file.src;link.download=filename;
    link.onclick=async event=>{
      event.preventDefault();
      try{
        const response=await fetch(file.src);
        if(!response.ok)throw Error("读取文件失败");
        const bytes=await response.arrayBuffer();
        const digest=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("");
        if(digest!==file.sha)throw Error("文件校验失败");
        const url=URL.createObjectURL(new Blob([bytes],{type:mime}));
        const save=element("a");save.href=url;save.download=filename;save.click();
        setTimeout(()=>URL.revokeObjectURL(url),60000);
      }catch(e){if(version===generation)$("review-state").textContent=e.message+"，请重试。";}
    };
  }
  async function show() {
    document.getElementById("rv-view-toggle")?.remove();
    const v=++generation, selected=data.runs.find(r=>r.id===run.value);
    player.onloadedmetadata=null;player.onerror=null;player.pause();
    if(callback && player.cancelVideoFrameCallback)player.cancelVideoFrameCallback(callback);
    handView.hidden=true;handView.open=false;
    current=selected;frames=[];$("rv-evidence").hidden=true;$("review-state").textContent="正在读取该试次的视频与接触点…";
    try {
      const folder=encodeURIComponent(selected.id)+"/";
      const prefix=selected.sync?"data/grasp-stability-v2/":root;
      const [meta,samples]=await Promise.all([json(folder+"trial.json",prefix),json(folder+"frames.json",prefix)]);
      if(v!==generation)return;
      if(meta.id!==selected.id||meta.plan!==selected.plan||meta.side!==selected.side||meta.frames!==samples.length||!samples.length)throw Error("试次标识不一致");
      const audited=wide.camera_surfaces?.[meta.native];
      if(!meta.surface && audited?.native_sha256===meta.native)meta.surface=audited;
      current={...selected,...meta};frames=samples;
      handView.hidden=!meta.hand_camera_rect;
      const start=meta.poster_frame;
      let camera=cameras[meta.id];
      if(meta.sync){
        const m=await dashboardPromise;
        if(v!==generation)return;
        const film=m.movies.find(x=>x.id===meta.id);
        if(!film||film.native!==meta.native||film.plan!==meta.plan||film.side!==meta.side)throw Error("未找到对应的统一机位录像");
        camera={...film,src:"data/grasp-stability-v2/"+film.file+".mp4?v="+encodeURIComponent(OL_BUILD)};
        meta.hand_camera_rect=null;current.hand_camera_rect=null;handView.hidden=true;
        meta.projected_overlay=null;meta.frame_data={src:"data/grasp-stability-v2/"+film.file+".json?v="+encodeURIComponent(OL_BUILD),sha:film.sampleSha};
      }
      if(!camera || camera.plan!==meta.plan || camera.native!==meta.native || camera.side!==meta.side ||
         camera.frames!==samples.length || camera.fps!==meta.fps)throw Error("Isaac Sim 录像与本次物理回执不匹配");
      player.removeAttribute("poster");
      player.onerror=()=>{if(v===generation)$("review-state").textContent="Isaac Sim 录像加载失败。";};
      let seekTime=start/meta.fps, resume=false;
      player.onloadedmetadata=()=>{
        if(v!==generation)return;
        if(Math.abs(player.duration-samples.length/meta.fps)>.51/meta.fps){
          $("rv-evidence").hidden=true;$("review-state").textContent="录像时长与该试次的物理帧数不一致。";return;
        }
        player.currentTime=Math.min(seekTime,player.duration-.001);draw(player.currentTime);
        if(resume)player.play().catch(()=>{});
      };
      verifiedDownload($("rv-download"),camera,meta.id+"_"+meta.side+".mp4","video/mp4",v);
      verifiedDownload($("rv-contact-film"),meta.projected_overlay,meta.id+"_keypoints.mp4","video/mp4",v);
      verifiedDownload($("rv-contact-data"),meta.frame_data,meta.id+"_keypoints.json","application/json",v);
      const optical=new URL("https://asimfish.github.io/ominilab-status/grasp-sampling.html");
      optical.searchParams.set("trial",meta.id);optical.hash="front-camera";$("rv-optical").href=meta.sync?"#rv-points":optical.href;
      if(meta.sync){
        $("rv-optical").href="./?trial="+encodeURIComponent(meta.id)+"#replay";
        $("rv-optical").textContent="在统一机位录像上叠加关键点";
      }else $("rv-optical").textContent="查看同一录像的关键点投影";
      player.src=camera.src;player.load();draw(start/meta.fps);jumps();
      if(player.requestVideoFrameCallback){
        function paint(_,frame){if(v!==generation)return;if(!player.seeking && Math.abs(frame.mediaTime-player.currentTime)<=1/current.fps)draw(frame.mediaTime);callback=player.requestVideoFrameCallback(paint);}
        callback=player.requestVideoFrameCallback(paint);
      }
      $("review-state").textContent=name(meta.asset)+" · "+hands[meta.side]+" · "+pretty(meta);
      $("rv-meta").textContent=meta.proposal?"种子 "+meta.seed+"，"+meta.draws+" 次抽样得到 "+meta.valid+" 个有效候选，执行第 "+meta.rank+" 名。菱形为同手参考目标，十字为所选候选预测的接触位置。":"本次有实测接触记录。该回放未关联独立的新采样候选。";
      const metrics=meta.sync?meta:(data.protocols[meta.group]||[]).find(row=>row.id===meta.id);
      if(Number.isFinite(metrics?.sampling))$("rv-meta").textContent+=" 本次纯自动采样 "+num(1000*metrics.sampling,2)+" ms（整批候选）。";
      if(Number.isFinite(metrics?.wall))$("rv-meta").textContent+=" 本次原生验证 "+num(metrics.wall,1)+" 秒。";
      if(meta.sync){
        $("rv-caption").textContent="Isaac Sim · 同步轨迹的统一机位回放";
        $("rv-meta").textContent+=" 物体水平摆位 "+num(meta.radius/10,0)+" cm。";
        if(meta.candidate_source_asset)$("rv-meta").textContent+=" 同手初始候选来自"+name(meta.candidate_source_asset)+"，这段录像、接触和运动均实测于"+name(meta.asset)+"。";
        if(meta.support==="rack_seats")$("rv-meta").textContent+=" 开发夹具在原试管架相邻孔内各增加 52 mm 高的托座。";
        if(meta.collision_variant)$("rv-meta").textContent+=" 该试次在原试管碰撞体上加入由许可外壁生成的接触面。";
        if(meta.support==="rack_adjacent")$("rv-meta").textContent+=" 从试管架取出，放回相邻孔。";
        if(meta.feedback==="contact")$("rv-meta").textContent+=" 接触指垫按实测力调整闭合。";
        if(Number.isFinite(meta.peak_lift_mm))$("rv-meta").textContent+=" 最大抬升 "+num(meta.peak_lift_mm,1)+" mm。";
        if(Number.isFinite(meta.landing_error_mm))$("rv-meta").textContent+=" 落位误差 "+num(meta.landing_error_mm,2)+" mm。";
        if(meta.stability.max_air_axis_deg!=null)$("rv-meta").textContent+=" 空中最大轴线偏转 "+num(meta.stability.max_air_axis_deg,2)+"°。";
      }else $("rv-caption").textContent="Isaac Sim 原生相机 · 源模型与实测运动";
      if(isInverted(meta))$("review-state").textContent+=" · 历史试管开口朝下，未通过正向验收";
      const link=new URL(location.href);link.searchParams.delete("clip");link.searchParams.set("trial",meta.id);link.hash="replay";$("rv-link").href=link.href;
      const lines=[["试次",meta.id],["视频",meta.sync?"同一物理试次的源模型和逐帧刚体实测变换，以正面俯视 24° 统一机位重新渲染。":"Isaac Sim RTX 相机，由同一次 PhysX 记录的源场景、刚体世界变换和物理帧生成。"],["简化方法",meta.sync?"使用本帧实测法向、接触点与质心。同时满足重力与四个方向的 1 m/s² 水平加速度后才保留精简点集。":"用该手的指垫接触和实际物体质心逐帧验算。按法向力从小到大尝试去点，保留拇指对指接触和重力平衡可行性。"],
        ["控制计划 SHA-256",meta.plan],["原生物理回执 SHA-256",meta.native],["Isaac Sim 录像 SHA-256",camera.sha],["已复核的控制器阶段快照",meta.native_snapshot_checks+" 个"]];
      if(meta.sync && meta.surface?.phase_feasibility){
        const phaseStats=meta.surface.phase_feasibility;
        for(const [id,txt] of [["AIR_HOLD","悬停"],["CARRY","搬运"]]){
          const f=phaseStats[id];if(f?.ticks)lines.push([txt+"时的重力平衡",f.passed+" / "+f.ticks+" 个原生步满足指垫力学约束"]);
        }
      }
      if(meta.source_geometry?.native_sha256===meta.native && meta.source_geometry.source_sha256===meta.source){
        const geometry=meta.source_geometry, distance=geometry.geometry_distance_mm;
        lines.push(["实测接触到源模型的距离",geometry.native_witnesses.toLocaleString("zh-CN")+" 个受力点。中位数 "+num(distance.median,3)+" mm，95% 分位数 "+num(distance.p95,3)+" mm，最大 "+num(distance.maximum,3)+" mm。"]);
        lines.push(["原始网格",geometry.visual_triangles.toLocaleString("zh-CN")+" 个三角面。距离按每个受力点到完整可视网格的最近点计算。"]);
      }
      if(meta.surface?.status==="missing_source_profile"){
        const n=meta.surface.annotated_regions;
        lines.push(["源玻璃表面复核","源标注含 "+n+" 个抓握区域。逐面复核所需的源表面配置待补。"]);
      }
      if(meta.surface?.status==="missing_source_band")lines.push(["源玻璃表面复核","原模型已提供抓握区域，逐面验收所用的高度区间仍待补齐。"]);
      if(meta.sync && Number.isFinite(meta.surface?.tested)){
        const audit=meta.surface;
        const failures=Object.keys(audit.issues||{}).map(k=>({source_face:"许可表面",whole_pad_clip:"指垫边界",height_band:"高度区间",normal:"表面法向",signed_deviation:"表面距离"}[k]||k));
        const band=audit.allowed_band_m.map(v=>num(1000*v,1)).join("–");
        const verdict=audit.failed===0?"全部通过":audit.failed+" 个未通过（"+failures.join("、")+"）";
        $("rv-meta").textContent+=" 接触面复核"+(audit.failed===0?"通过。":"未通过。");
        lines.push(["源玻璃表面复核",audit.tested+" 个受载接触记录，"+verdict+"。许可高度 "+band+" mm。"],["表面复核 SHA-256",audit.surface_sha256]);
      }
      if(meta.sync && meta.visual_mesh){
        const mesh=meta.visual_mesh;
        lines.push(["实测接触距原始 USD 网格",mesh.native_witnesses+" 个受载接触中，"+mesh.within_1mm+" 个距源表面不超过 1 mm。P95 为 "+num(mesh.geometry_distance_mm.p95,3)+" mm。"]);
      }
      if(meta.proposal)lines.push(["所选候选 SHA-256",meta.proposal],["同手参考试次 SHA-256",meta.donor]);
      $("rv-source").replaceChildren(...lines.flatMap(([k,val])=>[element("dt",k),element("dd",val)]));
      $("rv-evidence").hidden=false;
    } catch(e){if(v===generation)$("review-state").textContent="无法加载该试次的对照记录。"+e.message;}
  }
  for(const e of ["timeupdate","seeking","seeked"])player.addEventListener(e,()=>{if(frames.length)draw(player.currentTime);});
  function encounterReport(hand,panel){
    if(!encounter || !["efficiency","coverage","stages"].includes(report))return;
    const section=element("section");section.id="encounter-validation";section.className="encounter-report";
    const note=t=>{const e=element("p",t);e.className="rv-note";return e;};
    const duration=s=>Number.isFinite(s)?(s<1?num(s*1000,1)+" ms":num(s,1)+" 秒"):"—";
    const clock=s=>Number.isFinite(s)?Math.floor(s/60)+" 分 "+num(s%60,1)+" 秒":"未达到";
    const pose=s=>s==="side"?"横放 90°":"竖放 0°";
    const failure={unsupported_body:"多刚体或固定模型",unsupported_units:"未适配源单位",missing_body_mass:"源刚体缺质量",no_candidate:"未采到候选",no_arm_route:"机械臂无法到达",arm_clearance:"机械臂路径间隙不足",hand_posture:"拇指姿态未通过",
      CUP_TILT:"抬升时倾斜超限",NATIVE_LIFECYCLE_COMPLETE_KEYPOINT_CERTIFICATE_INCOMPLETE:"动作完成，关键点判定未通过",NO_STABLE_MEASURED_OPPOSED_GRAVITY_CERTIFICATE:"预载接触未能平衡重力",DIGIT_PRESSURE_LIMIT:"指垫受力超限",UNEXPECTED_ROBOT_CONTACT:"发生意外碰撞",
      NATIVE_LIFECYCLE_COMPLETE_PENDING_SURFACE_AUDIT:"完成抓放"};
    const title=report==="coverage"?"每件器皿的竖放与横放覆盖":report==="stages"?"三个未见物体的抓放进度":"三个未见物体从采样到稳定抓放";
    section.setAttribute("aria-label",title);section.append(element("h3",title));
    const groupTable=gs=>table(["未见物体","起始姿态","有手势","进入原生仿真","抓起","稳放 / 登记","首次 6/10","整组十次用时"],
      gs.map(g=>[g.title,pose(g.pose),g.sampled+"/10",g.simulated+"/10",g.lifted+"/10",rate(g.stable,10),clock(g.threshold_s),clock(g.ten_s)]));
    function matrix(){
      const summary=element("details");summary.open=report==="coverage";
      summary.append(element("summary","逐件查看物体与两种起始姿态"));
      const group=table(["模型集","独立模型数","竖放有候选","横放有候选","改进前横放有候选"],unique(encounter.catalog.map(r=>r.group)).map(label=>{
        const c=encounter.catalog.filter(r=>r.group===label);
        const hit=(r,field,p)=>["left","right"].filter(s=>hand==="all"||s===hand).some(s=>r[field]?.[s+"_"+p]>0);
        return [label,c.length,c.filter(r=>hit(r,"sides","upright")).length,c.filter(r=>hit(r,"sides","side")).length,c.filter(r=>hit(r,"baseline","side")).length];
      }));
      const sides=["left","right"].filter(s=>hand==="all"||hand===s);
      const certification=(asset,radius)=>{
        const groups=wide.groups.filter(g=>g.asset===asset && g.radius_mm===radius && g.trials.length===10 && g.measured>0 &&
          (hand==="all"||g.trials.every(t=>t.side===hand)));
        if(!groups.length)return "无整组实测记录";
        const ended=groups.filter(g=>g.trials.every(t=>!["scheduled","ready","running"].includes(t.state)));
        if(!ended.length)return "在测";
        const best=Math.max(...ended.map(g=>g.passed));
        return best+"/10（"+ended.length+" 组中的最高值）";
      };
      const screenMaps=[encounter.side_screen,encounter.side_local,encounter.side_directed].map(exp=>new Map((exp?.rows||[]).map(r=>[r.asset,r])));
      function measuredSide(r,stage){
        if(r.group!=="SafeLab")return "—";
        const x=screenMaps[stage].get(r.asset);
        if(!x)return stage===2?"未登记":"待完成";
        if(hand!=="all"&&x.side!==hand)return "此手未登记";
        return hands[x.side]+" · "+(x.stable?"稳定放回":failure[x.reason]||x.reason);
      }
      const rows=encounter.catalog.map(r=>[r.group,name(r.asset),...sides.flatMap(s=>["upright","side"].map(p=>r.sides[s+"_"+p]+"/3")),
        ...[30,50].map(radius=>r.group==="SafeLab"?certification(r.asset,radius):"—"),...screenMaps.map((_,i)=>measuredSide(r,i))]);
      encounter.missing.forEach(a=>rows.push(["SafeLab",a==="burette"?"滴定管":name(a),...sides.flatMap(()=>["缺独立源模型","缺独立源模型"]),"—","—","缺独立源模型","缺独立源模型","缺独立源模型"]));
      summary.append(note("每个模型按原始几何旋转后采样。逐件表显示每只手三个固定种子中有多少次产生候选。历史抓放列引用已结束的原生工位测试组，并注明组数和最佳成绩。这些历史测试有各自的初始姿态。横放前两轮各给每件实际 USD 登记一次。第三轮选择五类器皿，用右手搜索可进入的接近方位。每列展示本轮的首个阻塞环节或实测结果。"),group,
        table(["模型集","物体",...sides.flatMap(s=>["竖放 · "+hands[s],"横放 · "+hands[s]]),"历史原生抓放 · 3 cm","历史原生抓放 · 5 cm","横放 · 初始路径","横放 · 从预抓位接近","横放 · 右手方位搜索"],rows));return summary;
    }
    const list=encounter.groups;
    if(report==="coverage"){section.append(matrix());panel.prepend(section);return;}
    section.append(note("离心管、塑料量筒和抽滤瓶均在采样前登记。每件分别竖放、横放，各做 10 次，改变水平朝向，左右手交替，采用 3 / 5 cm 两档偏移。工位机器人已就绪，计时从每组第一个试次打开目标 USD 前开始。下表保留整组分母，包含无候选和规划失败。"),
      groupTable(list));
    if(report==="efficiency"){
      const median=(rs,k)=>{
        const v=rs.map(r=>r[k]).filter(Number.isFinite).sort((a,b)=>a-b);
        if(!v.length)return "—";const mid=Math.floor(v.length/2);
        return duration(v.length%2?v[mid]:(v[mid-1]+v[mid])/2);
      };
      section.append(table(["每件物体 · 两种姿态共 20 次","读入与几何准备","纯采样（同种子重测）","首轮采样环节","规划 · 已执行","原生验证 · 已执行","原生验收回执数"],
        unique(list.map(g=>g.asset)).map(asset=>{
          const gs=list.filter(g=>g.asset===asset),rows=gs.flatMap(g=>g.rows);
          return [gs[0].title,median(rows,"prepare_s"),median(rows,"pure_s"),median(rows,"sample_call_s"),median(rows,"plan_s"),median(rows,"native_s"),rows.filter(r=>r.simulated).length+" / 20"];
        })),note("各环节按实际执行该环节的试次取中位数。十次总用时直接读取墙钟，包含失败和排队。"));
      if(encounter.cli_replay?.length){
        const audit=element("details");audit.append(element("summary","改进后的采样器重新读入这三件物体"),
          note("逐次启动上线命令行，使用原先的 60 个手别、姿态和种子。完整调用包含启动、读入、各轮筛选和写回，下表同时保留无候选的调用。这次重测只测采样器。"),
          table(["器皿","起始姿态","有候选 / 10","读入与几何准备 · 中位","纯采样 · 中位","完整调用 · 中位"],list.map(g=>{
            const rs=encounter.cli_replay.filter(r=>r.asset===g.asset&&r.pose===g.pose);
            return [g.title,pose(g.pose),rate(rs.filter(r=>r.valid).length,rs.length),median(rs,"prepare_s"),median(rs,"pure_s"),median(rs,"one_shot_wall_s")];
          })));section.append(audit);
      }
    }
    if(encounter.paired.length){
      const dev=element("details");dev.append(element("summary","同一组摆位的新策略复测"),note("根据首轮结果调整手势方向和机械臂接近路径后，按原来的 60 个种子重跑。两轮分别计时和统计。"),groupTable(encounter.paired));section.append(dev);
    }
    const validation=encounter.calibration;
    const cal=validation?.group,follow=encounter.forward?.group;
    if(validation){
      const pilot=validation.pilot.find(r=>r.id==="tube_upright_03");
      if(pilot){
        section.append(element("h4","离心管从首次失败到实测抓放"),
          note("竖放第 3 次采到了左手候选，预载时受力简化未通过。诊断试验复用完全相同的轨迹，让物理求解器继续抬升。实测抬起 "+num(pilot.lift_mm,1)+" mm、悬停 "+num(pilot.hold_ticks/480,2)+" 秒、搬运 "+num(pilot.carry_mm,1)+" mm，落点误差 "+num(pilot.landing_mm,1)+" mm，最大倾斜 "+num(pilot.max_tilt_deg,2)+"°。这次运动完成，关键点受力判定仍未通过。"),
          note("随后以这一试次为校准样本，重新登记十个左手竖放摆位，分别改变朝向和 3 / 5 cm 偏移。单次诊断和同物体校准复验均单独统计。"));
        if(cal)section.append(groupTable([cal]),note("校准后 "+cal.rows.filter(r=>r.keypoint_certificate).length+" / 10 同时通过原生关键点受力判定。"));
        if(follow){
          const forwardTitle=element("h4","离心管 · 调低指垫力并改变撤手方向后的十次验收");forwardTitle.id="encounter-new-case";
          section.append(forwardTitle,groupTable([follow]),
            note("以同一根离心管为对象重新登记 10 个随机种子。物体已用于校准，本轮使用左手竖放。在每次完全独立的物理执行中，受力简化和运动结果分别记录，"+
              follow.rows.filter(r=>r.keypoint_certificate).length+" / 10 同时通过关键点受力判定。从这件物体首次登记试次启动到本轮最后回执共 "+clock(encounter.forward.elapsed_from_first_encounter_s)+
              "，包括前面各轮失败和调试等待。累计首次达到 6/10 用时为"+clock(encounter.forward.threshold_from_first_encounter_s)+"。"));
        }
        if(encounter.reduced_load_probes?.length){
          const check=element("details");check.append(element("summary","按离心管质量降低预载力的原生诊断"),
            table(["复用摆位","峰值抬升","搬运距离","落点误差","诊断结果"],encounter.reduced_load_probes.map(r=>[r.id,num(r.lift_mm)+" mm",num(r.carry_mm)+" mm",Number.isFinite(r.landing_mm)?num(r.landing_mm)+" mm":"—",r.complete?"完成抓放":failure[r.reason]||r.reason])));
          section.append(check);
        }
      }
    }
    const caseTitle=element("h4","全过程案例 · 初次迁移到 500 mL 容量瓶");caseTitle.id="encounter-case";section.append(caseTitle);
    const p=encounter.pilot;
    section.append(note("该历史案例只用试管和试剂瓶的抓取示例。首次读入容量瓶模型 "+duration(p.prepare_s)+"，纯采样 "+duration(p.sampling_s)+"，机械臂规划 "+duration(p.ik_s)+"，原生验证 "+duration(p.native_s)+"，首轮全程 "+duration(p.total_s)+"。随后独立登记了左手 3 cm 和 5 cm 两组。"),
      table(["独立摆位","首次累计 6 次稳定成功","整组十次用时","最终稳定抓放"],encounter.historical.map(g=>[g.rows[0].radius_mm/10+" cm",clock(g.threshold_s),clock(g.ten_s),rate(g.stable,10)])),
      note("达标时间从本组第一个任务启动量到第六个稳定成功回执，十次用时量到最后一个回执，包含并行调度和等待。首轮探索单独计时。稳定抓放要求抬起至少 25 mm、悬停至少 0.5 秒、搬运至少 20 mm、空中倾斜不超过 5°，并在目标 15 mm 内释放落稳。"));
    const choose=element("select");choose.setAttribute("aria-label","全过程逐次记录");const groups=[...encounter.historical,...list,...encounter.paired,...(cal?[cal]:[]),...(follow?[follow]:[])];
    options(choose,groups.map((g,i)=>[String(i),g.title+" · "+pose(g.pose)+(g.source==="historical"?" · 左手 "+g.rows[0].radius_mm/10+" cm":g.source==="calibrated"?" · 独立十次":i>=2+list.length?" · 复测":" · 首轮")]),"0");
    const detail=element("div"),progress=element("p");section.append(choose,progress,detail);
    function trials(){
      const g=groups[Number(choose.value)],subset=g.rows.filter(r=>hand==="all"||r.side===hand);
      const ordered=[...g.rows].sort((a,b)=>a.end_s-b.end_s),success=ordered.filter(r=>r.stable);
      progress.textContent=success.length?"首个稳定成功来自第 "+success[0].n+" 次（"+clock(success[0].end_s)+"）。"+
        (success.length>=6?"第六个成功来自第 "+success[5].n+" 次（"+clock(success[5].end_s)+"）。":"其余结果见逐次回执。"):
        "十次均结束，稳定成功为零。";
      detail.replaceChildren(table(["试次","物理手","偏移","读入 / 几何准备","纯采样","采样环节","机械臂规划","原生验证","回执审计","从组开始至该回执","结果"],
        subset.map(r=>[r.n,hands[r.side],r.radius_mm/10+" cm",duration(r.prepare_s),duration(r.pure_s),duration(r.sample_call_s),duration(r.plan_s),duration(r.native_s),duration(r.audit_s),clock(r.end_s),r.stable?"稳定抓放":failure[r.reason]||r.reason])));
      if(subset.some(r=>r.clock_interrupted))detail.append(note("本组有一次补充验证在预载时进程中断，已用相同计划重跑。整组墙钟保留中断等待，该次缺失的分项用时以横线标出。"));
      if(g.source==="paired")detail.append(note("复测记录采样环节的实际用时，几何求解未单列计时。"));
      if(!subset.length)detail.append(note("这组容量瓶验收使用左手。切换上方手别可查看十次明细。"));
      if(g.source==="new")detail.append(note("纯采样耗时来自同一源模型、手和种子的独立重测，已核对返回候选逐项相同。采样环节记录首轮实际调用和写出候选的耗时。横线表示该环节未执行或未单列计时。"));
    }
    choose.onchange=trials;trials();
    const movieSelect=element("select");movieSelect.setAttribute("aria-label","原生轨迹与关键点");
    options(movieSelect,[["flask500-run01","容量瓶 · 3 cm 第 1 次 · 完成抓放"],["tube_upright_03","离心管 · 竖放第 3 次 · 预载失败"],["tube-diagnostic","离心管 · 同一手势 · 诊断抓放完成"],["tube-side-lift","20 mL 试管 · 横放右手 · 放回姿态超限"],["paired-cylinder_side_05","塑料量筒 · 横放第 5 次 · 接近时受力超限"],["bottle-view","试剂瓶 · 右手 · 完成抓放"],...(encounter.movies["tube-forward-example"]?[["tube-forward-example","离心管 · 降载撤手复验 · 稳定抓放"]]:[])],"flask500-run01");
    const video=element("video");video.controls=true;video.playsInline=true;video.preload="metadata";video.style.width="100%";video.setAttribute("aria-label","原生物理轨迹的关键点近景");
    const jump=element("button","跳到实测接触"),caption=note(""),points=element("a","下载此录像逐帧投影（JSON）");
    const seekMovie=()=>{const m=encounter.movies[movieSelect.value];if(video.readyState){video.pause();video.currentTime=m.best_contact;}};
    const phases=element("div"),frameStatus=note("");phases.className="front-jump";
    let activeFrames=[],activeFPS=0,viewNumber=0;
    function updateFrame(){
      if(!activeFrames.length)return;
      const f=activeFrames[Math.min(activeFrames.length-1,Math.floor(Math.max(0,video.currentTime)*activeFPS+1e-5))];
      frameStatus.textContent=(phase[f.phase]||f.phase)+" · 原生步 "+f.tick+" · "+f.targets.filter(Boolean).length+" 个采样目标 · "+f.contacts.length+" 个实测接触 · "+f.kept.length+" 个简化受力点";
    }
    video.addEventListener("timeupdate",updateFrame);
    jump.onclick=seekMovie;
    function selectMovie(){
      const m=encounter.movies[movieSelect.value],request=++viewNumber;
      activeFrames=[];phases.replaceChildren();frameStatus.textContent="正在读取对应的原生步与关键点。";
      video.pause();video.removeAttribute("src");video.load();points.removeAttribute("href");
      const label=m.label==="bottle-view"?"two_cam_force_touch_qual1211_clear_reagent_bottle_large_30_05":m.label;
      const prefix="data/grasp-stability-v2/front-v1/";
      json(label+".json",prefix).then(data=>{
        if(request!==viewNumber)return;
        if(data.plan!==m.plan||data.native!==m.native||data.frames!==m.frames||data.fps!==m.fps)throw Error("录像和关键点的试次记录不一致");
        activeFrames=data.samples;activeFPS=data.fps;updateFrame();
        const full=element("a","打开同帧关键点");full.href="./?trial="+encodeURIComponent(label)+"#replay";phases.append(full);
        video.onloadedmetadata=seekMovie;video.src=prefix+label+".mp4?v="+encodeURIComponent(OL_BUILD);
        points.href=prefix+label+".json?v="+encodeURIComponent(OL_BUILD);points.download=label+".json";
        for(const key of ["APPROACH","CLOSE","PRELOAD","LIFT","AIR_HOLD","CARRY","PLACE","OPEN","OBSERVE"]){
          const i=activeFrames.findIndex(f=>f.phase===key);if(i<0)continue;
          const b=element("button",phase[key]||key);b.type="button";b.onclick=()=>{video.pause();video.currentTime=(i+.01)/activeFPS;};phases.append(b);
        }
      }).catch(()=>{if(request===viewNumber)frameStatus.textContent="该录像的逐帧数据校验失败。";});
      jump.disabled=m.peak_contacts===0;
      jump.textContent=jump.disabled?"采集帧未记录到指垫接触":"跳到实测接触";
      caption.textContent="请在统一机位回放中查看关键点叠加。Isaac Sim RTX 按同一物理试次的 "+m.frames+" 个原生采集帧回放。主视角有 "+m.visibility.clear_weighted_sightlines+" / "+m.visibility.total_weighted_sightlines+" 条加权检查视线避开机械臂。";
      if(m.label==="tube-side-lift"&&encounter.side_example){
        const x=encounter.side_example;caption.textContent+=" 右手抬起 "+num(x.lift_mm)+" mm，悬停 "+num(x.hold_s)+" 秒，搬运 "+num(x.carry_mm)+" mm。放回位置误差 "+num(x.landing_mm)+" mm，姿态偏差 "+num(x.final_tilt_deg)+"° 超过 5° 验收上限。";
      }
    }
    movieSelect.onchange=selectMovie;selectMovie();
    const evidence=element("figure");evidence.id="encounter-side-case";evidence.append(video,frameStatus,phases,caption);
    section.append(movieSelect,evidence,jump,document.createTextNode("　"),points,matrix());
    function matchTrial(){
      const g=groups[Number(choose.value)],rs=g.rows.filter(r=>hand==="all"||r.side===hand);
      const k=Object.keys(encounter.movies).find(k=>rs.some(r=>r.native_sha256===encounter.movies[k].native));
      if(k){movieSelect.value=k;selectMovie();}
      evidence.hidden=!k;movieSelect.hidden=!k;jump.hidden=!k;points.hidden=!k;
      availability.textContent=k?"录像与所选组的一条原生回执匹配。选择其他录像可查看独立试次。":"所选组暂无配套录像，可在逐次记录中查看该组证据。";
    }
    const availability=note("");section.insertBefore(availability,movieSelect);
    const allMovies=element("button","浏览全部实测录像");
    allMovies.onclick=()=>{movieSelect.hidden=false;evidence.hidden=false;jump.hidden=false;points.hidden=false;selectMovie();availability.textContent="正在浏览独立试次录像。";};
    section.insertBefore(allMovies,movieSelect);
    choose.onchange=()=>{trials();matchTrial();};matchTrial();
    const download=element("a","下载三件物体、容量瓶案例与阶段计时（JSON）");download.href="data/grasp-stability-v2/encounter-lifecycle.json";download.download="encounter-lifecycle.json";section.append(download);
    panel.prepend(section);
    if(["#encounter-case","#encounter-new-case","#encounter-side-case"].includes(location.hash) && !window.encounterCaseOpened){
      window.encounterCaseOpened=true;
      if(location.hash==="#encounter-new-case" && follow){choose.value=String(groups.indexOf(follow));choose.onchange();}
      if(location.hash==="#encounter-side-case"){allMovies.click();movieSelect.value="tube-side-lift";selectMovie();}
      requestAnimationFrame(()=>(document.querySelector(location.hash)||caseTitle).scrollIntoView());
    }
  }
  function unseenReport(hand,panel){
    const stats=unseen.summary[hand];
    const groups=unseen.groups.filter(g=>g.family!=="额外器具" && (hand==="all" || g.side===hand));
    const rows=unseen.rows.filter(r=>r.family!=="额外器具" && (hand==="all" || r.side===hand));
    const note=text=>{const p=element("p",text);p.className="rv-note";return p;};
    const ms=value=>num(value,2);
    const paired=unseenNative?.paired_rows||[];
    const bySeed=new Map(paired.map(r=>[r.asset+"/"+r.side+"/"+r.seed,r]));
    const percentile=(values,p)=>{
      if(!values.length)return null;values=values.slice().sort((a,b)=>a-b);
      const position=(values.length-1)*p,i=Math.floor(position);
      return values[i]+(position-i)*(values[Math.min(i+1,values.length-1)]-values[i]);
    };
    const nativeRows=(unseenNative?.trials||[]).filter(r=>hand==="all"||r.side===hand);
    panel.replaceChildren();
    if(report==="efficiency"){
      panel.append(element("h3",paired.length?"首次读入模型的基准测量":"首次遇到新物体的采样效率"),
        note("每个玻璃模型首次在独立进程中读取原始 USD。左右手各用 10 个固定种子，每次最多抽取 2,048 个姿势。手指姿势库只读取机器人模型，目标及同类器皿的抓取示例均为 0。"),
        table(["玻璃器皿","有候选 / 全部","首次读取与几何准备 · 中位 ms","首个几何候选 · P50 / P95 ms","读取至首个候选 · 中位 ms","完整采样 · P50 / P95 ms"],[
          [stats.assets+" 个模型",rate(stats.hits,stats.trials),ms(stats.prepare_median_ms),
           ms(stats.first_p50_ms)+" / "+ms(stats.first_p95_ms),ms(stats.total_first_p50_ms),
           ms(stats.batch_p50_ms)+" / "+ms(stats.batch_p95_ms)]]),
        note("首个候选按命中的种子统计，候选条件包括指垫贴合、拇指对向和间隙。完整采样计时包含耗尽预算的试次。读取和几何准备按模型计时，操作系统文件缓存可能已预热。机械臂规划与 Isaac Sim 验证另计。"),
        element("h3",paired.length?"各器皿的已上线采样器耗时":"各器皿的采样耗时"),
        table(["器皿","手别","有候选 / 10","耗尽预算","模型准备 ms","首个候选 P50 ms","首个候选 P95 ms","完整采样 P50 ms"],groups.map(g=>{
          const rr=paired.filter(r=>r.asset===g.asset&&r.side===g.side);
          const first=rr.map(r=>r.first_after_ms).filter(Number.isFinite),batch=rr.map(r=>r.batch_after_ms);
          return [name(g.asset),hands[g.side],g.sampled+" / "+g.registered,g.budget_exhausted,ms(g.prepared_ms),ms(rr.length?percentile(first,.5):g.first_p50_ms),ms(rr.length?percentile(first,.95):g.first_p95_ms),ms(rr.length?percentile(batch,.5):g.batch_p50_ms)];
        })));
      if(unseenNative?.paired){
        const timing=unseenNative.paired[hand];
        panel.prepend(element("h3","新物体采样提速实测"),
          note("在相同原始模型、手别和种子上交替运行两个版本。每个种子的候选数量、最优手势、指垫和关键点逐项一致。"),
          table(["玻璃器皿 · "+stats.trials+" 次","原采样器","已上线采样器"],[
            ["命中时首个候选 · P50 ms",ms(timing.first_before_ms.p50),ms(timing.first_after_ms.p50)],
            ["命中时首个候选 · P95 ms",ms(timing.first_before_ms.p95),ms(timing.first_after_ms.p95)],
            ["含失败的完整采样 · P50 ms",ms(timing.batch_before_ms.p50),ms(timing.batch_after_ms.p50)],
            ["每秒产出候选的种子数",ms(timing.before_rate),ms(timing.after_rate)]]));
        const challenge=unseenNative.prospective[hand];
        panel.append(element("h3","算法冻结后生成的新器皿"),
          note("12 个新建 CAD 模型、6 种外形。每个模型独立生成并匿名交给采样器。"),
          table(["有候选 / 全部种子","首个候选 P50 ms","首个候选 P95 ms","完整采样 P50 ms"],
            [[rate(challenge.hits,challenge.trials),ms(challenge.first_p50_ms),ms(challenge.first_p95_ms),ms(challenge.batch_p50_ms)]]));
      }
    }else if(report==="coverage"){
      const families=unique(groups.map(g=>g.family));
      panel.append(element("h3","首次遇物采样覆盖"),note("每个模型都有独立源文件指纹。下表按器皿类别和手别统计，位姿扰动 3 cm、5 cm 的数据可在工位验收组查看。"),
        table(["器皿类别","模型数","至少一次有候选的模型","有候选 / 全部种子"],families.map(f=>{
          const gs=groups.filter(g=>g.family===f);return [f,unique(gs.map(g=>g.asset)).length,unique(gs.filter(g=>g.sampled>0).map(g=>g.asset)).length,rate(sum(gs,"sampled"),sum(gs,"registered"))];
        })));
    }else{
      panel.append(element("h3","首次遇物候选的执行验证"),
        note("宽范围采样中，"+rate(stats.hits,stats.trials)+" 的种子取得几何候选。第一轮执行筛查单独预排每个玻璃模型、每只手的第一个种子。"));
      if(unseenNative){
        const measured=nativeRows.filter(r=>r.state==="native_measured");
        const pending=nativeRows.filter(r=>r.state==="pending").length;
        panel.append(table(["预排执行筛查","待完成","有原生回执","已抓起","完成抓放"],[[nativeRows.length,pending,measured.length,measured.filter(r=>r.pickup).length,measured.filter(r=>r.complete).length]]),
          table(["器皿","手别","筛查阶段","张手搜索 秒","机械臂规划 秒","原生验证 秒"],nativeRows.map(r=>[name(r.asset),hands[r.side],unseenNative.labels[r.state]||r.state,num(r.opening_s),num(r.arm_s),num(r.physics_s)])));
      }else panel.append(note("首次遇物候选的原生执行筛查数据待发布。"));
    }
    if(unseenTransfer){
      if(report==="efficiency" && unseenTransfer.cold_cli){
        const cold=unseenTransfer.cold_cli.summary;
        panel.prepend(element("h3","第一次输入新模型，到程序返回手势需要多久"),
          note("每个模型、每只手单独启动已上线的命令行程序，只用预先固定的第一个种子。完整调用计入启动、加载手模型、解析 USD、全部采样和写出结果，也计入无候选的调用。"),
          table(["陌生模型集","有候选 / 调用","读取模型至首候选 P50 ms（命中项）","完整调用 P50 ms","完整调用 P95 ms","每秒返回候选的调用数"],[["SafeLab 玻璃器皿",cold.glass[hand]],["冻结后新建 CAD",cold.prospective[hand]]].map(([name,g])=>[name,rate(g.hits,g.registered),ms(g.first_from_model_read_p50_ms),ms(g.command_p50_ms),ms(g.command_p95_ms),ms(g.completed_hit_per_wall_s)])));
      }
      const trials=unseenTransfer.trials.filter(r=>hand==="all"||r.side===hand);
      const native=trials.filter(r=>r.state==="native_measured");
      const completed=native.filter(r=>r.complete);
      const gs=unseenTransfer.groups.filter(g=>hand==="all"||g.side===hand);
      panel.append(element("h3","跨类别抓取与放回"),
        note("示例仅来自试剂瓶和试管。采样器从首次读取的其他类别模型上定位接触点，保留示例的真实手别。每组十次使用独立种子和固定工位，围绕工位实测 3 cm 或 5 cm 的水平位移。"),
        table(["单次筛查预排","已完成筛查","已获原生回执","完成抓放"],[[trials.length,trials.filter(r=>r.state!=="pending").length,native.length,completed.length]]));
      if(report==="efficiency"){
        panel.append(table(["已抓放的器皿","手别","模型准备 ms","纯采样 ms","机械臂规划 秒","原生验证 秒"],completed.map(r=>[name(r.asset),hands[r.side],ms(r.prepare_ms),ms(r.sample_ms),num(r.plan_s),num(r.native_s)])),
          table(["十次独立位姿复测","手别","半径","已结束 / 预排","纯采样 P50 ms","十次端到端墙钟 分钟","组内峰值并行数","实际原生执行累计 分钟"],gs.map(g=>[name(g.asset),hands[g.side],g.radius_mm/10+" cm",g.finished+" / "+g.registered,ms(g.median_sampling_ms),g.ten_elapsed_s==null?"待完成":num(g.ten_elapsed_s/60,2),g.peak_parallel,num(g.native_sum_s/60,2)])));
      }else if(report==="coverage"){
        panel.append(table(["首次读入的类别","模型数","运行原生物理的模型","完成抓放的模型"],unique(trials.map(r=>r.family)).map(f=>{
          const rr=trials.filter(r=>r.family===f);return [f,unique(rr.map(r=>r.asset)).length,unique(rr.filter(r=>r.state==="native_measured").map(r=>r.asset)).length,unique(rr.filter(r=>r.complete).map(r=>r.asset)).length];
        })));
      }else{
        panel.append(table(["器皿","手别","摆位半径","已结束 / 预排","已获回执","抓起","悬停","搬运","放回","稳定 / 预排"],gs.map(g=>[name(g.asset),hands[g.side],g.radius_mm/10+" cm",g.finished+" / "+g.registered,g.measured,g.picked,g.held,g.carried,g.placed,rate(g.stable,g.registered)])));
      }
      if(report==="stages" && hand!=="left" && unseenTransfer.paired_groups){
        panel.append(element("h3","右手复测 · 未参与抓取的手指保持张开"),note("沿用上表每次试验的同一只手、候选、机械臂路线和摆位。前两项用于定位小指的提前接触，其余八项单独统计。初次规划失败保留在分母中。"),
          table(["器皿","半径","已结束 / 预排","原生回执","抓起","悬停","搬运","放回","稳定完成 / 10","后八次稳定完成"],unseenTransfer.paired_groups.map(g=>[name(g.asset),g.radius_mm/10+" cm",g.finished+" / "+g.registered,g.measured,g.picked,g.held,g.carried,g.placed,rate(g.stable,g.registered),rate(g.extension_stable,g.extension_registered)])));
      }
      const exportGroup=element("button","下载跨类别抓放逐次数据（JSON）");exportGroup.type="button";
      exportGroup.onclick=()=>{
        const payload={as_of:unseenTransfer.as_of,pilot:trials,groups:gs,repeat:unseenTransfer.repeat.filter(r=>hand==="all"||r.side===hand),right_hand_paired:hand==="left"?[]:unseenTransfer.paired_right,repeat_protocol_sha256:unseenTransfer.repeat_protocol};
        if(unseenTransfer.cold_cli){
          payload.cold_cli_registration_sha256=unseenTransfer.cold_cli.registration_sha256;
          payload.cold_cli_trials=unseenTransfer.cold_cli.rows.filter(r=>hand==="all"||r.side===hand);
        }
        const url=URL.createObjectURL(new Blob([JSON.stringify(payload)],{type:"application/json"}));
        const save=element("a");save.href=url;save.download="unseen-transfer-"+hand+".json";save.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
      };
      panel.append(exportGroup);
      const inspected=completed.filter(r=>r.source_geometry);
      if(report==="stages" && inspected.length){
        panel.append(element("h3","实测受力接触与原始玻璃网格"),note("每个原生受力点按物体当步姿态投回原始网格，统计到玻璃表面的最近距离。许可抓握区域另行核验。"),
          table(["器皿","手别","受力接触数","距离 P50 mm","距离 P95 mm","最大距离 mm","1 mm 以内"],inspected.map(r=>{
            const g=r.source_geometry;return [name(r.asset),hands[r.side],g.witnesses,num(g.distance_mm.median,3),num(g.distance_mm.p95,3),num(g.distance_mm.maximum,3),rate(g.within_1mm,g.witnesses)];
          })));
      }
      const films=unseenTransfer.movies.filter(r=>hand==="all"||r.side===hand);
      if(films.length){
        panel.append(element("h3","首次遇物的 Isaac Sim 录像"));
        const choose=element("select");choose.setAttribute("aria-label","首次遇物录像");
        options(choose,films.map(f=>[f.id,name(f.asset)+" · "+hands[f.side]+" · "+(f.completed?"已放回":"未抓起")]),films[0].id);
        const media=element("video");media.controls=true;media.preload="none";media.playsInline=true;media.style.cssText="display:block;width:100%;max-width:800px;margin:12px 0;";
        const links=element("p"),check=note("");const refresh=()=>{
          const f=films.find(r=>r.id===choose.value);media.src=f.overlay.src;
          const g=f.source_geometry;
          check.textContent=f.frames+" 个录像帧均绑定到原生求解步。"+(Number.isFinite(f.verify_palm_mm)?"录像变换与求解器位姿逐帧核对，掌心最大误差为 "+num(f.verify_palm_mm,5)+" mm，物体最大误差为 "+num(f.verify_object_mm,5)+" mm。":"")+(g?"同一试次的 "+g.native_witnesses+" 个受力点到源玻璃网格的距离 P95 为 "+num(g.geometry_distance_mm.p95,3)+" mm。":"");
          const controls=[[f.movie,"下载原生录像",".mp4","video/mp4"],[f.overlay,"下载关键点对照","-keypoints.mp4","video/mp4"],[f.points,"下载逐帧关键点","-keypoints.json","application/json"]];
          links.replaceChildren(...controls.map(([file,label,ext,type])=>{const a=element("a",label);a.style.marginRight="1em";verifiedDownload(a,file,f.id+ext,type,generation);return a;}));
        };
        choose.onchange=refresh;refresh();panel.append(choose,media,links,check);
      }
    }
    if(report==="efficiency" && unseenStream){
      const selected=unseenStream.rows.filter(r=>hand==="all"||r.side===hand);
      const blind=selected.filter(r=>r.dataset==="prospective");
      const models=unique(blind.map(r=>r.asset)).length;
      const hits=rows=>rows.filter(r=>r.valid>0);
      const times=(rows,mode,key)=>rows.map(r=>r[mode][key]).filter(Number.isFinite);
      const pair=values=>ms(percentile(values,.5))+" / "+ms(percentile(values,.95));
      const modes=[["stream","机器人已就绪"],["cold","每次启动程序"]];
      const first=element("section");
      first.setAttribute("aria-label","陌生物体采样效率");
      first.append(element("h3","陌生物体首次采样效率"),
        note("采样器冻结后生成 "+models+" 个匿名 CAD 模型，覆盖六种器形。每只手首次接收每个模型时只获得原始 USD。两种运行方式使用相同的手、种子和 "+unseenStream.budget+" 次采样预算，逐次核对候选与关键点。"),
        table(["运行方式","有候选 / 全部请求","纯采样至首个候选 P50 / P95（ms）","读取模型至首个候选 P50 / P95（ms）","完整返回 P50 / P95（ms）","有效请求 / 秒"],modes.map(([mode,title])=>{
          const wall=times(blind,mode,"wall_ms");
          return [title,rate(hits(blind).length,blind.length),pair(times(blind,mode,"first_sample_ms")),
            pair(times(blind,mode,"first_from_read_ms")),pair(wall),ms(1000*hits(blind).length/wall.reduce((a,b)=>a+b,0))];
        })),
        note("首个候选耗时取自命中的请求。完整返回计到调用方收到排好序的候选或空结果，包含耗尽预算的耗时。有效请求 / 秒等于有候选的请求数除以全部请求的累计耗时。候选的物理抓放结果见分阶段成功率。"));
      const sides=hand==="all"?["left","right"]:[hand];
      first.append(note("机器人已就绪时只复用对应手的模型，每件器皿都重新读取并计算几何。常驻进程的一次性启动用时为 "+sides.map(s=>hands[s]+" "+ms(unseenStream.startup_ms[s])+" ms").join("、")+"。两种方式交替测量，操作系统文件缓存可能已预热。"));
      const familyNames={straight_vial:"直身小瓶",necked_flask:"细颈烧瓶",flared_funnel:"扩口漏斗",bulbed_pipette:"带球移液管",offset_neck:"偏颈瓶",lipped_cup:"带嘴杯"};
      const breakdown=element("details");
      breakdown.append(element("summary","按器形查看首次采样结果"),table(["新模型器形","有候选 / 全部请求","完整返回 P50 / P95（ms）","每次启动 P50 / P95（ms）"],
        unique(blind.map(r=>r.family)).sort().map(f=>{
          const rs=blind.filter(r=>r.family===f);
          return [familyNames[f]||f,rate(hits(rs).length,rs.length),pair(times(rs,"stream","wall_ms")),pair(times(rs,"cold","wall_ms"))];
        })));
      const catalog=selected.filter(r=>r.dataset==="glass");
      const real=element("details");
      real.append(element("summary","SafeLab 实际 USD 的首次读取对照"),note("这些模型曾用于项目开发。本组在相同手别和种子下复测两种方式，覆盖实际资产的网格复杂度。"),
        table(["运行方式","有候选 / 全部请求","读取与几何准备 P50（ms）","完整返回 P50 / P95（ms）"],modes.map(([mode,label])=>
          [label,rate(hits(catalog).length,catalog.length),ms(percentile(times(catalog,mode,"prepare_ms"),.5)),pair(times(catalog,mode,"wall_ms"))])));
      const download=element("button","下载陌生物体逐次计时（JSON）");download.type="button";
      download.onclick=()=>{
        const url=URL.createObjectURL(new Blob([JSON.stringify({...unseenStream,rows:selected})],{type:"application/json"}));
        const a=element("a");a.href=url;a.download="first-encounter-"+hand+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
      };
      first.append(breakdown,real,download);
      panel.prepend(first);
    }
    const dl=element("button","下载首次遇物逐次数据（CSV）");dl.type="button";
    dl.onclick=()=>{
      const exported=rows.map(r=>{
        const pair=bySeed.get(r.asset+"/"+r.side+"/"+r.seed);
        return pair?{...r,paired_original_first_ms:pair.first_before_ms,paired_deployed_first_ms:pair.first_after_ms,paired_original_batch_ms:pair.batch_before_ms,paired_deployed_batch_ms:pair.batch_after_ms}:r;
      });
      const cols=Object.keys(exported[0]);const cell=x=>'"'+String(x??"").replace(/"/g,'""')+'"';
      const csv=[cols,...exported.map(r=>cols.map(k=>r[k]))].map(r=>r.map(cell).join(",")).join("\r\n");
      const url=URL.createObjectURL(new Blob(["\uFEFF",csv],{type:"text/csv;charset=utf-8"}));
      const a=element("a");a.href=url;a.download="unseen-glass-"+hand+".csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
    };
    panel.append(dl);
    encounterReport(hand,panel);
  }
  function reportView() {
    const groupKey=statGroup.value, s=statSide.value, panel=$("rv-report");
    if(groupKey==="unseen"){unseenReport(s,panel);return;}
    if(groupKey==="wide" || wide?.groups.some(g=>g.series===groupKey)){wideReport(s,panel);return;}
    const rows=data.protocols[groupKey].filter(r=>s==="all"||r.side===s);
    const assets=unique(rows.map(r=>r.asset)).sort((a,b)=>name(a).localeCompare(name(b),"zh"));
    const split=a=>rows.filter(r=>r.asset===a);
    const note=t=>{const p=element("p",t);p.className="rv-note";return p;};
    panel.replaceChildren();
    if(report==="efficiency"){
      if(groupKey==="sampled"){
        panel.append(element("h3","生成一个可执行手势的采样耗时"),note("每次从一个新种子生成并排序整批候选。纯采样时间来自采样器内部计时。机械臂规划单独计时。"));
        panel.append(table(["器皿","有采样计时的批次","每批候选数","纯采样中位数 ms","纯采样 P90 ms","平均规划 ms"],assets.map(a=>{
          const rr=split(a).filter(r=>Number.isFinite(r.sampling)), times=rr.map(r=>1000*r.sampling).sort((x,y)=>x-y);
          const n=times.length, planning=rr.filter(r=>Number.isFinite(r.planning));
          const median=n?(times[Math.floor((n-1)/2)]+times[Math.floor(n/2)])/2:NaN;
          return [name(a),n,unique(rr.map(r=>r.draws)).join(" / "),num(median,2),num(times[Math.ceil(.9*n)-1],2),num(1000*sum(planning,"planning")/planning.length,2)];
        })));
      }
      panel.append(element("h3","完成仿真验证的时间"),note("累计实跑时间是每次原生验证耗时之和，包含失败试次。十次整组墙钟时间从第一项启动到最后一项结束。历史试验没有记录这个计时。"));
      panel.append(table(["器皿","实跑计时 / 预排","平均单次（秒）","累计实跑（分钟）","十次整组墙钟"],assets.map(a=>{
        const all=split(a), rr=all.filter(r=>Number.isFinite(r.wall));
        return [name(a),rr.length+" / "+all.length,num(sum(rr,"wall")/rr.length),rr.length?num(sum(rr,"wall")/60):"—","未记录"];
      })));
    }else if(report==="coverage"){
      const measured=rows.filter(r=>r.measured);
      panel.append(element("h3","测试过的器皿、手别和位姿"),note("范围限于表中列出的已知器皿。每次在标称位姿附近改变 X、Y（各 ±2 mm）和偏航（±3°）。表内列出实际执行的手别和扰动范围。"));
      const range=(r,key)=>{const vals=r.map(x=>x[key]).filter(Number.isFinite);return vals.length?num(Math.min(...vals),2)+" 至 "+num(Math.max(...vals),2):"—";};
      panel.append(table(["器皿","实跑 / 预排","左 / 右实跑","不同初始位姿","X 扰动 mm","Y 扰动 mm","偏航 °"],assets.map(a=>{const rr=split(a),m=measured.filter(r=>r.asset===a);return[name(a),m.length+" / "+rr.length,m.filter(r=>r.side==="left").length+" / "+m.filter(r=>r.side==="right").length,unique(m.filter(r=>r.pose).map(r=>JSON.stringify(r.pose))).length,range(m,"dx"),range(m,"dy"),range(m,"yaw")];})));
    }else{
      panel.append(element("h3","从预排试次到完成取放"),note("总通过率以预排试次为分母。条件通过率以同组上一阶段的通过数为分母。失败和缺少回执的试次都保留在预排数中。"));
      if(rows.some(isInverted))panel.append(note("历史试管有开口朝下的试次。下表保留原工况计数，正向试管需按新工况单独验收。"));
      let last=rows.length;
      const gates=groupKey==="sampled"?[["有效候选",r=>r.valid>0],["机械臂规划通过",r=>r.rank>0]]:[];
      gates.push(["已执行并取得原生回执",r=>r.measured],["抓起 ≥25 mm",r=>r.lift],["连续悬停 ≥0.5 s",r=>r.hold],["水平搬运 ≥20 mm",r=>r.carry],["放回并松手",r=>r.complete]);
      panel.append(table(["阶段","占全部预排","占上一阶段"],gates.map(([label,fn])=>{const n=rows.filter(fn).length, result=[label,rate(n,rows.length),rate(n,last)];last=n;return result;})));
      panel.append(table(["器皿","抓起 / 预排","悬停 / 预排","完成 / 预排"],assets.map(a=>{const rr=split(a);return[name(a),...["lift","hold","complete"].map(k=>rate(sum(rr,k),rr.length))];})));
    }
  }
  function wideReport(hand,panel){
    const source=statGroup.value==="wide"?"qualification":statGroup.value;
    const groups=wide.groups.filter(g=>g.series===source);
    const filter=g=>g.trials.filter(r=>hand==="all"||r.side===hand);
    const rows=[], heading=element("h3"), note=element("p");note.className="rv-note";
    const measured=r=>r.state==="measured", stable=r=>r.stability?.stable_complete===true;
    const display=v=>v==null?"—":num(v,2);
    const aggregate=(r,k)=>{const v=r.map(x=>x[k]).filter(Number.isFinite).sort((a,b)=>a-b);return v.length?(v[(v.length-1)>>1]+v[v.length>>1])/2:null;};
    const cols=report==="efficiency"?["器皿","水平摆位","生成候选 / 有采样记录","纯采样中位数 ms","有原生回执","单次仿真墙钟中位数 秒","十次整组验证 分钟"]:
      report==="coverage"?["器皿","目标位移","预排","左 / 右实测","实测初始半径 mm","覆盖状态"]:
      ["器皿","水平摆位","预排","抓起 ≥25 mm","悬停 ≥0.5 s","搬运 ≥20 mm","放回并松手","稳定完成 / 预排","源表面复核通过 / 已复核","实测手型通过 / 已复核"];
    for(const g of groups){
      const r=filter(g);
      if(!r.length)continue;
      const m=r.filter(measured),label=g.radius_mm/10+" cm"+(Number.isFinite(g.bearing_deg)?" · 工位偏航 "+g.bearing_deg+"°":"")+
        (Number.isFinite(g.station_edge_mm)?" · 中心距台边 "+g.station_edge_mm+" mm":"");
      if(report==="efficiency"){
        const timed=r.filter(x=>Number.isFinite(x.sampling_s)), generated=timed.filter(x=>x.valid>0);const sampling=aggregate(generated,"sampling_s");rows.push([name(g.asset),label,generated.length+" / "+timed.length,display(sampling==null?null:sampling*1000),m.length,display(aggregate(m,"validation_s")),r.length===10 && Number.isFinite(g.ten_physics_wall_s)?num(g.ten_physics_wall_s/60):"未取得"]);
      }else if(report==="coverage"){
        const dist=m.map(x=>x.stability?.settled_radius_mm??x.radius_measured_mm).filter(Number.isFinite);
        const missing=r.every(x=>x.state==="missing_asset_identity") || wide.missing?.includes(g.asset);
        rows.push([name(g.asset),label,r.length,m.filter(x=>x.side==="left").length+" / "+m.filter(x=>x.side==="right").length,
          dist.length?num(Math.min(...dist),2)+" 至 "+num(Math.max(...dist),2):"—",missing?(wide.inventory[g.asset].note||"缺少独立源模型"):m.length===r.length?"已完成本组实跑":m.length?"部分已实跑":"尚无原生回执"]);
      }else{
        const finished=r.every(x=>!["scheduled","ready","running"].includes(x.state));
        const audited=m.filter(x=>x.surface),missingProfile=m.filter(x=>x.surface_unavailable==="missing_source_profile");
        const surfaceStatus=[audited.length?rate(audited.filter(x=>x.surface.failed===0).length,audited.length):"",
          missingProfile.length?"缺源模型抓握区参数（"+missingProfile.length+" 次）":""].filter(Boolean).join(" · ")||"待复核";
        rows.push([name(g.asset),label,r.length,...["lift","pickup","carry","full"].map(k=>rate(m.filter(x=>x[k]).length,r.length)),
          rate(m.filter(stable).length,r.length)+(finished?"":" · 进行中"),surfaceStatus,
          m.some(x=>x.hand_posture)?rate(m.filter(x=>x.hand_posture?.qualified && (x.side!=="right" || x.hand_posture.min_thumb_tip_to_base_mm>0)).length,m.filter(x=>x.hand_posture).length):"待复核"]);
      }
    }
    heading.textContent=report==="efficiency"?"生成手势与完成验证的用时":report==="coverage"?"SafeLab 玻璃仪器与已知摆位范围":"分器皿、分摆位的完整抓放";
    note.textContent=report==="efficiency"?"纯采样从读取内存中的同手参考开始，计入新种子的候选生成和排序。中位数取产出有效手势的批次。源模型预处理与机械臂规划另计。十次整组时间从规划完成后启动首个原生验证，计到最后一次返回。":
      report==="coverage"?"每档沿十个方向平移物体，机械臂按已知位姿重新规划。表内列出该组预排与实际执行的手别，半径来自原生位姿读数。":
      "每档目标 8 / 10。稳定完成要求抓起、悬停、搬运、放回和松手，空中轴线偏转上限 5°。失败始终保留在分母。";
    panel.replaceChildren(heading,note,table(cols,rows));
    if(source==="qualification"){
      const passed=wide.groups.filter(g=>g.series!=="placements" && g.series!=="qualification" && g.passed>=8 && g.measured===10 && (hand==="all" || g.trials.every(t=>t.side===hand)));
      if(report==="coverage"){
        const transfer=(unseenTransfer?.groups||[]).filter(g=>g.finished===10 && g.registered===10 && g.measured===10 && g.stable>=8 && (hand==="all" || hand===g.side))
          .map(g=>({...g,series:"跨类别参考 · "+hands[g.side],passed:g.stable}));
        const allPassed=[...passed,...transfer];
        const qualifying=wide.assets.map(asset=>{
          const matches=allPassed.filter(g=>g.asset===asset);
          const at=radius=>matches.filter(g=>g.radius_mm===radius).sort((a,b)=>b.passed-a.passed);
          const near=at(30),far=at(50);
          const paired=near.filter(g=>far.some(h=>h.series===g.series));
          return {asset,near,far,paired};
        }).filter(r=>r.near.length && r.far.length);
        const comparison=element("details");comparison.open=true;comparison.className="gb-details";
        const show=g=>(labels[g.series]||g.series)+" · "+g.passed+"/10";
        comparison.append(element("summary","两档各完成十次仿真并达到 80% 的器皿（"+qualifying.length+"/"+wide.assets.length+"）"),
          table(["器皿","3 cm 达标组","5 cm 达标组","同一分组两档达标"],qualifying.map(r=>[
            name(r.asset),show(r.near[0]),show(r.far[0]),r.paired.map(g=>labels[g.series]||g.series).join("、")||"仅在不同分组达标"
          ])));
        panel.append(comparison);
      }
      const list=element("ul");
      for(const g of passed){
        const item=element("li"),button=element("button",labels[g.series]+" · 查看本组");
        button.type="button";button.onclick=()=>{statGroup.value=g.series;statSide.value="all";reportView();};
        item.append(name(g.asset)+"在 "+g.radius_mm/10+" cm 下稳定完成 "+g.passed+"/10。 ",button);
        list.append(item);
      }
      if(passed.length)note.after(list);
    }
    const pilot=wide.groups.filter(g=>g.series==="placements").flatMap(g=>filter(g).filter(measured).map(r=>[name(g.asset),hands[r.side],g.radius_mm/10+" cm",num(r.stability?.max_air_axis_deg,2),r.full?"已完成取放":"取放未完成",r.outcome]));
    if(pilot.length){
      const details=element("details");details.className="gb-details";details.append(element("summary","开发试次的原生回执"),table(["器皿","手别","水平摆位","空中最大偏转 °","结果","原生终态"],pilot));panel.append(details);
    }
    if(report==="efficiency" && wide.sampler_benchmark){
      const benchmark=wide.sampler_benchmark;
      const subset=benchmark.rows.filter(r=>hand==="all"||hand===r.side);
      const details=element("details"),desc=element("p","每只手有同手参考时，用十个新种子各生成并排序 256 个候选。成功批次须满足拇指方向与参考接触点的偏差要求。耗时包含手形筛选，机械臂规划和仿真另计。");
      details.className="gb-details";details.open=true;
      const produced=subset.filter(r=>r.successful_batches>0);
      details.append(element("summary","全目录纯采样测速 · "+unique(produced.map(r=>r.asset)).length+" 类器皿生成有效候选"),desc,
        table(["器皿","手别","成功批次 / 实测批次","中位数 ms","P90 ms","状态"],subset.map(r=>[
          name(r.asset),hands[r.side],r.successful_batches+" / "+r.runs.length,display(r.median_ms),display(r.p90_ms),
          r.status==="missing_source"?"缺独立源模型":r.status==="missing_hand_reference"?"缺该手参考":r.successful_batches?"已生成候选":"本轮无有效候选"
        ])));
      panel.append(details);
    }
    const download=element("button","下载本组逐次数据（JSON）");
    download.type="button";
    download.onclick=()=>{
      const selected=groups.map(g=>({...g,trials:filter(g)})).filter(g=>g.trials.length);
      const payload={captured_utc:wide.captured_utc,series:source,selected_hand:hand,groups:selected};
      const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:"application/json"}));
      const save=element("a");save.href=url;save.download=source+"-"+hand+".json";save.click();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
    };
    panel.append(download);
    if(wide.captured_utc)panel.append(element("p","数据更新时间（UTC） "+wide.captured_utc));
  }
  function selectReport(value){report=value;document.querySelectorAll("button[data-report]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.report===report)));if(data)reportView();}
  document.querySelectorAll("[data-report]").forEach(el=>el.addEventListener("click",()=>{if(el.dataset.cohort && unseen)statGroup.value=el.dataset.cohort;selectReport(el.dataset.report);}));
  group.onchange=()=>changeAssetList();asset.onchange=()=>changeSideList();side.onchange=()=>changeRunList();run.onchange=show;
  statGroup.onchange=reportView;statSide.onchange=reportView;
  if(listing.has("clip")||["#front-camera","#simulation","#repeat-trials","#sampling-speed","#gesture-library"].includes(location.hash))$("records").open=true;
  const dashboardPromise=json("dashboard.json","data/grasp-stability-v2/");
  const acceptance = json("acceptance.json","data/grasp-stability-v2/");
  acceptance.then(results=>{
    window.graspArchiveCameras=results.archive_cameras || {};
    window.dispatchEvent(new Event("grasp-archive-cameras"));
  },()=>{});
  Promise.all([window.graspReviewIndex,json("cameras.json",root,"optical-v6"),json("live.json","data/grasp-stability-v2/"),acceptance,json("glass-trials.json","data/"),json("additional-live.json","data/grasp-stability-v2/").catch(()=>[]),json("unseen-efficiency.json","data/grasp-stability-v2/").catch(()=>null),json("unseen-native.json","data/grasp-stability-v2/").catch(()=>null),json("unseen-transfer.json","data/grasp-stability-v2/").catch(()=>null),json("unseen-stream.json","data/grasp-stability-v2/").catch(()=>null),json("encounter-lifecycle.json","data/grasp-stability-v2/").catch(()=>null)]).then(([d,originals,sync,results,catalog,extra,first,native,transfer,stream,study])=>{
    unseen=first;unseenNative=native;unseenTransfer=transfer;unseenStream=stream;encounter=study;
    sync=[...sync,...extra.filter(x=>!sync.some(old=>old.run.id===x.run.id))];
    wide={...results,missing:Object.keys(catalog.inventory).filter(a=>!catalog.inventory[a].source_sha256),inventory:catalog.inventory};d={...d,runs:[...sync.map(x=>x.run),...d.runs]};originals={...originals,...Object.fromEntries(sync.map(x=>[x.run.id,x.camera]))};
    cameras=originals;data=d;cameraRuns=d.runs.filter(r=>Object.hasOwn(cameras,r.id));if(!cameraRuns.length)throw Error("没有已核对的原生录像");options(statGroup,[...(unseen?["unseen"]:[]),"wide",...unique(results.groups.map(g=>g.series)).filter(g=>g!=="placements" && g!=="qualification"),...Object.keys(d.protocols)].map(g=>[g,labels[g]||g]),listing.get("cohort")||(unseen && (!listing.get("metric") || listing.get("metric")==="efficiency")?"unseen":"wide"));
    if(!statGroup.value)statGroup.value="wide";
    const metric=listing.get("metric");
    selectReport(["efficiency","coverage","stages"].includes(metric)?metric:"efficiency");
    const requested=data.runs.find(r=>r.id===listing.get("trial"));
    setup(requested && cameras[requested.id]?requested:undefined);$("review-tools").hidden=false;
    if(requested && !cameras[requested.id]){
      ++generation;player.pause();player.removeAttribute("src");player.load();current=null;frames=[];$("rv-evidence").hidden=true;
      $("review-state").textContent="该历史试次暂无配对的 Isaac Sim 录像。请选择上方试次，或展开原始记录。";
      $("records").open=true;
    }
  }).catch(()=>{$("review-state").textContent="无法读取试次索引，请刷新重试。";});
})();
