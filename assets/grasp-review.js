(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const root = "data/gesture-review-v1/";
  const player = $("rv-video"), canvas = $("rv-points"), ctx = canvas.getContext("2d");
  const group = $("rv-group"), asset = $("rv-asset"), side = $("rv-side"), run = $("rv-run");
  const statGroup = $("stat-group"), statSide = $("stat-side");
  const labels = {sampled:"新种子蒙特卡洛采样", room:"耗材台 · 固定控制器扰动", base:"基准台 · 固定控制器扰动", extra:"补充试验"};
  const hands = {left:"左手 · hand1",right:"右手 · hand2"};
  const phase = {INITIALIZE:"静置",APPROACH:"接近",REGISTER_OPEN:"张手对位",CLOSE:"闭合",PRELOAD:"预载",LIFT:"抬升",AIR_HOLD:"悬停",CARRY:"搬运",PLACE:"放回",SETTLE:"落稳",OPEN:"松手",CLEAR_FINGERS:"撤指",RETREAT:"退回",OBSERVE:"观察"};
  let data, cameraRuns=[], cameras={}, current, frames = [], generation = 0, report = "efficiency", callback;
  const listing = new URLSearchParams(location.search);
  const unique = values => [...new Set(values)];
  const name = key => data.names[key] || key;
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
  async function json(path, version=window.OL_BUILD||"1") {
    const r=await fetch(root+path+"?v="+encodeURIComponent(version));
    if(!r.ok)throw Error(String(r.status));return r.json();
  }
  function isInverted(row){
    return /^glass_test_tube_/.test(row.asset) && row.pose?.[2]?.[2]<0;
  }
  function setup(requested) {
    const groups=unique(cameraRuns.map(r=>r.group));
    options(group,groups.map(g=>[g,labels[g]]),requested?.group||"sampled");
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
    const featured=rows.find(r=>r.complete)||rows.find(r=>r.hold)||rows[0];
    options(run,rows.map(r=>[r.id,(r.n!=null?"第 "+r.n+" 次":r.id)+" · "+pretty(r)]),preferred?.id||featured.id);
    show();
  }
  function stroke(points,color,width,close=false) {
    if(!points.length)return;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    if(close)ctx.closePath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  function dot(x,y,r,color) {ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle=color;ctx.fill();}
  function draw(time) {
    if(!current||!frames.length)return;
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
    for(const key of ["CLOSE","PRELOAD","LIFT","AIR_HOLD","CARRY","PLACE","OPEN"]){
      let pick=-1;
      frames.forEach((f,i)=>{if(f.phase===key && (pick<0||f.raw.length>frames[pick].raw.length))pick=i;});
      if(pick>=0)add(phase[key],pick);
    }
  }
  async function show() {
    const v=++generation, selected=data.runs.find(r=>r.id===run.value);
    player.onloadedmetadata=null;player.onerror=null;player.pause();
    if(callback && player.cancelVideoFrameCallback)player.cancelVideoFrameCallback(callback);
    current=selected;frames=[];$("rv-evidence").hidden=true;$("review-state").textContent="正在读取该试次的视频与接触点…";
    try {
      const folder=encodeURIComponent(selected.id)+"/";
      const [meta,samples]=await Promise.all([json(folder+"trial.json"),json(folder+"frames.json")]);
      if(v!==generation)return;
      if(meta.id!==selected.id||meta.plan!==selected.plan||meta.side!==selected.side||meta.frames!==samples.length||!samples.length)throw Error("试次标识不一致");
      current={...selected,...meta};frames=samples;
      const start=meta.poster_frame;
      const camera=cameras[meta.id];
      if(!camera || camera.plan!==meta.plan || camera.native!==meta.native || camera.side!==meta.side ||
         camera.frames!==samples.length || camera.fps!==meta.fps)throw Error("Isaac Sim 录像与本次物理回执不匹配");
      player.removeAttribute("poster");
      player.onerror=()=>{if(v===generation)$("review-state").textContent="Isaac Sim 录像加载失败。";};
      player.onloadedmetadata=()=>{
        if(v!==generation)return;
        if(Math.abs(player.duration-samples.length/meta.fps)>.51/meta.fps){
          $("rv-evidence").hidden=true;$("review-state").textContent="录像时长与该试次的物理帧数不一致。";return;
        }
        player.currentTime=Math.min(start/meta.fps,player.duration-.001);draw(player.currentTime);
      };
      const download=$("rv-download");
      download.href=camera.src;download.download=meta.id+"_"+meta.side+".mp4";
      download.onclick=async event=>{
        event.preventDefault();
        const filename=meta.id+"_"+meta.side+".mp4";
        try{
          const response=await fetch(camera.src);
          if(!response.ok)throw Error("读取录像失败");
          const bytes=await response.arrayBuffer();
          const digest=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("");
          if(digest!==camera.sha)throw Error("录像校验失败");
          const url=URL.createObjectURL(new Blob([bytes],{type:"video/mp4"}));
          const a=document.createElement("a");a.href=url;a.download=filename;a.click();
          setTimeout(()=>URL.revokeObjectURL(url),60000);
        }catch(e){if(v===generation)$("review-state").textContent=e.message+"，请重试。";}
      };
      const optical=new URL("https://asimfish.github.io/ominilab-status/grasp-sampling.html");
      optical.searchParams.set("trial",meta.id);optical.hash="front-camera";$("rv-optical").href=optical.href;
      player.src=camera.src;player.load();draw(start/meta.fps);jumps();
      if(player.requestVideoFrameCallback){
        function paint(_,frame){if(v!==generation)return;if(!player.seeking && Math.abs(frame.mediaTime-player.currentTime)<=1/current.fps)draw(frame.mediaTime);callback=player.requestVideoFrameCallback(paint);}
        callback=player.requestVideoFrameCallback(paint);
      }
      $("review-state").textContent=name(meta.asset)+" · "+hands[meta.side]+" · "+pretty(meta);
      $("rv-meta").textContent=meta.proposal?"种子 "+meta.seed+"，"+meta.draws+" 次抽样得到 "+meta.valid+" 个有效候选，执行第 "+meta.rank+" 名。菱形为同手参考目标，十字为所选候选预测的接触位置。":"本次有实测接触记录。该回放未关联独立的新采样候选。";
      const metrics=(data.protocols[meta.group]||[]).find(row=>row.id===meta.id);
      if(Number.isFinite(metrics?.sampling))$("rv-meta").textContent+=" 本次纯自动采样 "+num(1000*metrics.sampling,2)+" ms（整批候选）。";
      if(Number.isFinite(metrics?.wall))$("rv-meta").textContent+=" 本次原生验证 "+num(metrics.wall,1)+" 秒。";
      if(isInverted(meta))$("review-state").textContent+=" · 历史试管开口朝下，未通过正向验收";
      const link=new URL(location.href);link.searchParams.delete("clip");link.searchParams.set("trial",meta.id);link.hash="replay";$("rv-link").href=link.href;
      const lines=[["试次",meta.id],["视频","Isaac Sim RTX 相机，由同一次 PhysX 记录的源场景、刚体世界变换和物理帧生成。"],["简化方法","用该手的指垫接触和实际物体质心逐帧验算。按法向力从小到大尝试去点，保留拇指对指接触和重力平衡可行性。"],
        ["控制计划 SHA-256",meta.plan],["原生物理回执 SHA-256",meta.native],["Isaac Sim 录像 SHA-256",camera.sha],["已复核的控制器阶段快照",meta.native_snapshot_checks+" 个"]];
      if(meta.proposal)lines.push(["所选候选 SHA-256",meta.proposal],["同手参考试次 SHA-256",meta.donor]);
      $("rv-source").replaceChildren(...lines.flatMap(([k,val])=>[element("dt",k),element("dd",val)]));
      $("rv-evidence").hidden=false;
    } catch(e){if(v===generation)$("review-state").textContent="无法加载该试次的对照记录。"+e.message;}
  }
  for(const e of ["timeupdate","seeking","seeked"])player.addEventListener(e,()=>{if(frames.length)draw(player.currentTime);});
  function reportView() {
    const groupKey=statGroup.value, s=statSide.value, panel=$("rv-report");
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
  function selectReport(value){report=value;document.querySelectorAll("button[data-report]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.report===report)));if(data)reportView();}
  document.querySelectorAll("[data-report]").forEach(el=>el.addEventListener("click",()=>selectReport(el.dataset.report)));
  group.onchange=()=>changeAssetList();asset.onchange=()=>changeSideList();side.onchange=()=>changeRunList();run.onchange=show;
  statGroup.onchange=reportView;statSide.onchange=reportView;
  if(listing.has("clip")||["#front-camera","#simulation","#repeat-trials","#sampling-speed","#gesture-library"].includes(location.hash))$("records").open=true;
  Promise.all([window.graspReviewIndex,json("cameras.json", "optical-v6")]).then(([d,originals])=>{
    cameras=originals;data=d;cameraRuns=d.runs.filter(r=>Object.hasOwn(cameras,r.id));if(!cameraRuns.length)throw Error("没有已核对的原生录像");options(statGroup,Object.keys(d.protocols).map(g=>[g,labels[g]]),"sampled");reportView();
    const requested=data.runs.find(r=>r.id===listing.get("trial"));
    setup(requested && cameras[requested.id]?requested:undefined);$("review-tools").hidden=false;
    if(requested && !cameras[requested.id]){
      ++generation;player.pause();player.removeAttribute("src");player.load();current=null;frames=[];$("rv-evidence").hidden=true;
      $("review-state").textContent="该历史试次暂无配对的 Isaac Sim 录像。请选择上方试次，或展开原始记录。";
      $("records").open=true;
    }
  }).catch(()=>{$("review-state").textContent="无法读取试次索引，请刷新重试。";});
})();
