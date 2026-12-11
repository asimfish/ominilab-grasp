(() => {
  "use strict";
  const root = document.getElementById("front-content");
  const names = {glass_beaker_50ml:"玻璃烧杯 · 50 mL", glass_beaker_100ml:"玻璃烧杯 · 100 mL",glass_beaker_250ml:"玻璃烧杯 · 250 mL",glass_beaker_500ml:"玻璃烧杯 · 500 mL",erlenmeyer_flask:"锥形瓶",glass_test_tube_20ml:"玻璃试管 · 20 mL",three_neck_flask:"三颈烧瓶",clear_reagent_bottle_small:"透明试剂瓶 · 小",clear_reagent_bottle_large:"透明试剂瓶 · 大",brown_reagent_bottle_small:"棕色试剂瓶 · 小",brown_reagent_bottle_large:"棕色试剂瓶 · 大",Glass_Graduated_Cylinder_500ml:"玻璃量筒 · 500 mL"};
  Object.assign(names,{burette:"滴定管",Mercury_Thermometer:"玻璃温度计",Funnel:"漏斗",glass_cylinder_100ml:"玻璃量筒 · 100 mL",glass_test_tube_50ml:"玻璃试管 · 50 mL",Erlenmeyer_Flask_With_Stopper:"带塞锥形瓶",straight_condenser:"直形冷凝管",spherical_condenser:"球形冷凝管",coiled_condenser:"蛇形冷凝管",dropper:"滴管",Pipette:"移液管",Alcohol_Lamp:"酒精灯",brown_volumetric_flask_250ml:"棕色容量瓶 · 250 mL",clear_volumetric_flask_250ml:"透明容量瓶 · 250 mL",clear_volumetric_flask_500ml:"透明容量瓶 · 500 mL",clear_volumetric_flask_1000ml:"透明容量瓶 · 1000 mL",Thermometer_Sleeve:"温度计套管",Sample_Tube_With_Stopper:"带塞样品管"});
  window.graspGlasswareNames=Object.freeze(names);
  const sideName = side => side === "right" ? "右手" : "左手";
  function recordingLabel(row) {
    let label=sideName(row.side)+" · 第 "+row.n+" 次";
    if(row.thumb_axis_offset_rad) {
      label+=row.thumb_axis_offset_rad.some(v=>v!==0)?" · 调整拇指后":" · 原始拇指角度";
    } else if(row.id.startsWith("guarded_bottle_right_")) {
      label+=" · 减速闭合";
    } else if(row.id.startsWith("room_retarget_") || row.id.startsWith("wide_")) {
      if(row.yaw!=null)label+=" · 偏航 "+row.yaw+"°";
    } else if(row.id.includes("_ranked")) {
      label+=" · 新采样手势";
    }
    return label;
  }
  function node(tag, value, cls) {
    const el=document.createElement(tag);
    if (value!==undefined) el.textContent=value;
    if (cls) el.className=cls;
    return el;
  }
  function select(label,options,onchange) {
    const wrap=node("label",label+" "), input=node("select");
    for(const [id,title] of options){const opt=node("option",title);opt.value=id;input.append(opt);}
    input.onchange=()=>onchange(input.value);wrap.append(input);return wrap;
  }
  function rotationDegrees(matrix) {
    if(!matrix)return '—';
    const [a,b,c]=matrix;
    const pitch=Math.atan2(-c[0],Math.hypot(a[0],b[0]));
    const aligned=Math.hypot(a[0],b[0])>1e-8;
    const roll=aligned?Math.atan2(c[1],c[2]):Math.atan2(-b[2],b[1]);
    const yaw=aligned?Math.atan2(b[0],a[0]):0;
    return [roll,pitch,yaw].map(v=>(v*180/Math.PI).toFixed(1)+'°').join(' / ');
  }
  function table(headers,rows) {
    const box=node("div",undefined,"front-overflow"),t=node("table"),head=node("thead"),tr=node("tr"),body=node("tbody");
    headers.forEach(h=>tr.append(node("th",h)));head.append(tr);t.append(head,body);
    for(const row of rows){const tr=node("tr");for(const x of row){const td=node("td");if(x instanceof Node)td.append(x);else td.textContent=x;tr.append(td);}body.append(tr);}
    box.append(t);return box;
  }
  
  function showFrameMeasurements(figure, video, trace) {
    const phases={INITIALIZE:"静置",APPROACH:"接近",REGISTER_OPEN:"张手对位",CLOSE:"闭合",PRELOAD:"预载",LIFT:"抬升",AIR_HOLD:"悬停",CARRY:"搬运",PLACE:"放回",SETTLE:"落稳",OPEN:"松开",CLEAR_FINGERS:"手指撤离",RETREAT:"退回",OBSERVE:"观察"};
    const values=node("p",undefined,"front-readout");
    function draw(time) {
      const index=Math.min(trace.samples.length-1,Math.max(0,Math.floor(time*trace.fps+1e-6)));
      const [phase,height,thumb,force]=trace.samples[index];
      const parts=[phases[phase]||phase,"物体质心抬升 "+height.toFixed(1)+" mm"];
      if(thumb!=null)parts.push("拇指尖相对指根 "+thumb.toFixed(1)+" mm");
      parts.push("最大单指受力 "+force.toFixed(2)+" N");
      values.textContent=parts.join("　·　");
    }
    for(const event of ["timeupdate","seeked","loadedmetadata"])video.addEventListener(event,()=>draw(video.currentTime));
    if(video.requestVideoFrameCallback){
      function frame(_,meta){
        if(!video.isConnected)return;
        if(!video.seeking && Math.abs(meta.mediaTime-video.currentTime)<=1/trace.fps)draw(meta.mediaTime);
        video.requestVideoFrameCallback(frame);
      }
      video.requestVideoFrameCallback(frame);
    }
    draw(0);figure.append(values);
    const jumps=node("div",undefined,"front-jump");
    for(const [phase,title] of [["CLOSE","闭合"],["LIFT","抬升"],["AIR_HOLD","悬停"],["PLACE","放回"]]){
      const first=trace.samples.findIndex(r=>r[0]===phase);
      if(first<0)continue;
      const jump=node("button","看"+title);jump.type="button";
      jump.onclick=()=>{video.currentTime=(first+.25)/trace.fps;draw(video.currentTime);};
      jumps.append(jump);
    }
    if(jumps.childElementCount)figure.append(jumps);
  }
  function render(data) {
    root.replaceChildren();
    const control=node("div",undefined,"front-control"),detail=node("div");
    const sets=data.series, first=sets.find(s=>s.id==="room" && Object.values(s.assets).some(a=>a.trials.some(r=>r.video))) || sets.find(s=>s.id==="tracked" && s.assets.glass_test_tube_20ml?.trials.some(r=>r.video && r.pickup)) || sets.find(s=>s.id==="upright") || sets[0];
    let series=first.id,asset="glass_test_tube_20ml",trial=null;
    const preferredMovie=rows=>rows.find(r=>r.side==="right" && r.posture && r.complete) || rows.find(r=>r.posture && r.complete) || rows.find(r=>r.posture && r.pickup) || rows.find(r=>r.complete) || rows.find(r=>r.pickup) || rows[0];
    if(series==="room"){
      const films=Object.values(first.assets).flatMap(a=>a.trials.filter(r=>r.video));
      const featured=preferredMovie(films);
      if(featured)asset=Object.keys(first.assets).find(k=>first.assets[k].trials.includes(featured));
    }
    root.append(control,detail);
    function refreshControls() {
      const batch=sets.find(s=>s.id===series),ids=Object.keys(batch.assets);
      if(!ids.includes(asset))asset=ids[0];
      control.replaceChildren(select("实验",sets.map(s=>[s.id,s.title]),v=>{series=v;trial=null;refreshControls();}),select("器皿",ids.map(k=>[k,names[k]||k]),v=>{asset=v;trial=null;refreshControls();}));
      control.querySelectorAll("select")[0].value=series;control.querySelectorAll("select")[1].value=asset;
      const sample=batch.assets[asset],rows=sample.trials,run=rows.filter(r=>r.state==="measured");
      const filmed=rows.filter(r=>r.video);
      if(trial===null || !filmed.some(r=>r.id===trial))trial=preferredMovie(filmed)?.id || null;
      const selected=filmed.find(r=>r.id===trial);
      detail.replaceChildren(node("p",batch.protocol,"gs-note"));
      const metrics=node("div",undefined,"front-metrics");
      const show=(title,number)=>{const b=node("div");b.append(node("small",title),node("strong",number));metrics.append(b);};
      const passed=run.filter(r=>r.pickup).length;
      show("实抓并悬停",run.length?passed+" / "+run.length:"暂无实跑");const audited=run.filter(r=>typeof r.posture==="boolean");show("拇指朝上且抓起",audited.length?audited.filter(r=>r.pickup&&r.posture).length+" / "+audited.length+" 已复核":"待复核");show("放回并释放",run.filter(r=>r.complete).length+" / "+run.length);show("已实际执行",run.length+" / "+rows.length+" 个排定位姿");
      const finished=rows.filter(r=>r.state!=="pending").length;if(finished===rows.length)show("按全部排定位姿",passed+" / "+rows.length+"（"+Math.round(100*passed/rows.length)+"%）");
      detail.append(metrics);
      const handStats=["left","right"].map(side=>{
        const scheduled=rows.filter(r=>r.side===side), measured=scheduled.filter(r=>r.state==="measured");
        const success=measured.filter(r=>r.pickup).length;
        return sideName(side)+"悬停 "+success+" / "+measured.length+" 次实跑（预排 "+scheduled.length+" 次）";
      });
      detail.append(node("p",handStats.join("　·　"),"gs-note"));
      const thumbPair=data.thumb_comparisons?.[asset];
      if(thumbPair){
        const link=node("a","看右手拇指调整前后的手部特写");link.href=thumbPair.video;detail.append(link);
      }
      if(selected){
        const holder=node("figure",undefined,"front-film");const video=node("video");
        video.controls=true;video.playsInline=true;video.preload="metadata";video.src=selected.video;
        if(selected.poster)video.poster=selected.poster;
        const caption=node("figcaption",recordingLabel(selected)+" · "+(selected.pickup?"成功悬停":"未达悬停标准")+" · "+selected.capture+(selected.thumb_tip_to_base==null?"":" 抓取期间拇指尖相对指根最低 "+selected.thumb_tip_to_base.toFixed(1)+" mm。"));
        holder.append(video);
        if(selected.frame_measurements)showFrameMeasurements(holder,video,selected.frame_measurements);
        holder.append(caption);detail.append(holder);window.graspReviewLink(selected,caption);
        if(selected.thumb_axis_offset_rad) {
          detail.append(node("p","该次右手拇指两个主动关节的指令偏移为 "+selected.thumb_axis_offset_rad.map(v=>(v*180/Math.PI).toFixed(2)+"°").join("、")+"。同一机械臂与腕部轨迹下，模型预计拇指尖相对指根最低 "+selected.source_prediction_mm.toFixed(2)+" mm。实测高度见录像下方读数。","gs-note"));
        }
        if(selected.observed_bodies?.length>1) {
          detail.append(node("p","本次按原始 "+selected.observed_bodies.length+" 个独立刚体共同悬停计分。主体与其他部件分别参与物理求解。","gs-note"));
        }
        if(selected.arm_ik_s!=null){
          const sampled=selected.proposal_valid+" / "+selected.proposal_draws+" 个几何候选";
          detail.append(node("p",sampled+"，本批采样 "+(1000*selected.proposal_compute_s).toFixed(1)+" ms。第 "+selected.selected_rank+" 个候选通过双臂工位中对应机械臂的轨迹检查，求解用时 "+selected.arm_ik_s.toFixed(1)+" s。实际物理过程 "+selected.simulated_s.toFixed(2)+" s，含初始化的求解墙钟 "+selected.native_wall_s.toFixed(1)+" s。","gs-note"));
        }
        if(selected.support_facet)detail.append(node("p","原始模型的静置支撑面为 "+selected.support_facet+"，器皿的实测横滚、俯仰与偏航见逐次记录。","gs-note"));
        if(selected.minimum_contact_sets || selected.surface_witnesses!=null || selected.visual_contact_geometry){
          const contact=node("details");contact.append(node("summary","这次实抓的接触关键点复核"));
          if(selected.minimum_contact_sets){
            const phases={PRELOAD:"预载",AIR_HOLD:"悬停",CARRY:"搬运"};
            contact.append(table(["阶段","实测接触点","最小可行点数","逐步重力支撑通过 / 检查"],Object.entries(selected.minimum_contact_sets).map(([phase,m])=>{
              const ticks=selected.airborne_contact_feasibility?.[phase];
              return [phases[phase]||phase,m.raw,m.minimum,ticks?ticks.passed+" / "+ticks.ticks:"—"];
            })));
          }
          if(selected.surface_witnesses!=null)contact.append(node("p","原模型表面接触点共 "+selected.surface_witnesses+" 个，其中 "+selected.failed_surface_witnesses+" 个未满足材料、法向或距离要求。"));
          if(selected.visual_contact_geometry){
            const g=selected.visual_contact_geometry;
            contact.append(node("p","原始可见网格复核了 "+g.tested+" 个受力点。其中 "+g.both+" 个距表面不超过 1 mm 且切面夹角不超过 10°，距离的第 95 百分位为 "+g.distance_p95_mm.toFixed(2)+" mm。"+(g.grasp_semantics_complete?"":"模型尚缺 F1 可抓区域标注。")));
          }
          detail.append(contact);
        }
        if(filmed.length>1){
          const controls=select("相机记录",filmed.map(r=>[r.id,recordingLabel(r)]),id=>{trial=id;refreshControls();});controls.querySelector("select").value=trial;detail.append(controls);
        }
      }else{detail.append(node("p","此器皿在本实验下暂无已核验的视频。","gs-note"));}
      const roomTen=sets.find(s=>s.id==="room_ten");
      if(roomTen && ["room","room_ten"].includes(series)){
        detail.append(node("h3","物化耗材台 · 每类十个位姿"));
        if(data.room_five_movie){
          const link=node("a","观看五类器皿第一个位姿的完整试抓（"+Math.round(data.room_five_movie.duration)+" 秒）");link.href=data.room_five_movie.video;
          detail.append(link);
        }
        detail.append(table(["器皿","已实跑 / 预排","抓起并悬停","完整取放","左手悬停 / 实跑","右手悬停 / 实跑","两个摆位的同期录像"],Object.entries(roomTen.assets).map(([id,a])=>{
          const ran=a.trials.filter(t=>t.state==="measured");
          const button=node("button",names[id]||id);button.type="button";
          button.onclick=()=>{series=roomTen.id;asset=id;trial=null;refreshControls();};
          const hand=side=>{const h=ran.filter(t=>t.side===side);return h.length?h.filter(t=>t.pickup).length+" / "+h.length:"—";};
          const result=key=>ran.length===a.trials.length?ran.filter(t=>t[key]).length+" / "+ran.length+"（"+Math.round(100*ran.filter(t=>t[key]).length/ran.length)+"%）":ran.length?ran.filter(t=>t[key]).length+" / "+ran.length+" 已实跑":"待实跑";
          const pair=data.room_pose_pairs?.[id];
          let movie="待渲染";
          if(pair){
            const hands=new Set(pair.sources.map(r=>r.side));
            movie=node("a",hands.size===2?"左右手并排播放":"左手两个摆位并排播放");
            movie.href=pair.video;
          }
          return [button,ran.length+" / "+a.trials.length,result("pickup"),result("complete"),hand("left"),hand("right"),movie];
        })));
      }
      detail.append(node("h3","逐次记录"));
      detail.append(table(["次数","使用的源手与机械臂","初始扰动 x / y / 偏航","器皿实测横滚 / 俯仰 / 偏航","房间实测位置 x / y / z","峰值抬升","最长合格悬停","拇指尖相对小指 · 最低","拇指尖相对指根 · 最低","接触点在掌心侧 / 有效帧","悬停接触点 · 原始→保留","有效候选 / 抽样","仿真时长 / 求解墙钟","结果","终止原因"],rows.map(r=>[
        r.n,sideName(r.side)+(r.actual_hand?" · "+r.actual_hand+" / "+r.actual_arm:"（预排）"),r.dx==null?"源控制器初始位姿":[r.dx,r.dy].map(x=>Number(x).toFixed(1)).join(" / ")+" mm · "+Number(r.yaw).toFixed(1)+"°",rotationDegrees(r.initial_room_from_object || r.initial_world_from_object),r.initial_room_from_object?r.initial_room_from_object.slice(0,3).map(v=>v[3].toFixed(4)).join(" / ")+" m":"—",
        r.peak==null?"—":r.peak.toFixed(1)+" mm",r.hold==null?"—":r.hold.toFixed(3)+" s",r.thumb==null?"—":r.thumb.toFixed(1)+" mm",r.thumb_tip_to_base==null?"—":r.thumb_tip_to_base.toFixed(1)+" mm",
        r.palm_measured?r.palm_positive+" / "+r.palm_measured:"—",
        (r.keypoints?.AIR_HOLD?.raw!=null ? r.keypoints.AIR_HOLD.raw+" → "+r.keypoints.AIR_HOLD.retained : r.preload_cert?.tested!=null ? "预载 "+r.preload_cert.passed+"/"+r.preload_cert.tested+" 帧通过" : "—"),
        r.proposal_draws==null?"—":(r.proposal_valid??0)+" / "+r.proposal_draws+(r.proposal_compute_s!=null?" · "+(1000*r.proposal_compute_s).toFixed(1)+" ms":""),
        r.native_wall_s==null?"—":r.simulated_s.toFixed(2)+" s / "+r.native_wall_s.toFixed(1)+" s",
        r.state==="measured"?(r.pickup?"抓起":r.primary_pickup?"仅主体抓起":"未达悬停")+(r.posture===false?" · 手势未过":""):({unavailable:"无对应手控制器",no_candidates:"未产生朝上候选",no_arm_route:"无可执行轨迹",pending:"待实测"}[r.state] || r.state), r.outcome && !r.complete ? r.outcome : "—"
      ])));
      const overview=node("details");overview.append(node("summary","查看本实验全部器皿"));
      overview.append(table(["器皿","预排","已实跑","左手悬停 / 实跑","右手悬停 / 实跑","拇指朝上且抓起 / 已复核"],Object.entries(batch.assets).map(([k,a])=>{
        const run=a.trials.filter(r=>r.state==="measured"),aud=run.filter(r=>typeof r.posture==="boolean");
        const score=side=>{const h=run.filter(r=>r.side===side);return h.filter(r=>r.pickup).length+" / "+h.length;};
        return [names[k]||k,a.trials.length,run.length,score("left"),score("right"),aud.filter(r=>r.pickup && r.posture).length+" / "+aud.length];
      })));detail.append(overview);
      if(data.inventory){
        const inventory=node("details");inventory.append(node("summary","玻璃仪器源模型覆盖（"+Object.keys(data.inventory).length+" 个目录）"));
        const evidence=h=>h?h.solved+" / "+h.pickup+" / "+h.complete:"—";
        inventory.append(node("p","各实验组按原生求解回执去重汇总件数。不同控制器、摆位和工位的汇总用于查看覆盖范围，每类十次的成功率见上方耗材台表。"));
        inventory.append(table(["源模型","原始刚体数","质量","左手 · 实跑 / 悬停 / 完整取放","右手 · 实跑 / 悬停 / 完整取放","物化耗材台 · 实跑 / 录像","实测状态"],Object.entries(data.inventory).map(([k,r])=>{
          let lab=(r.lab_executions??0)+" / "+(r.lab_recordings??0);
          const group=sets.find(g=>g.id==="room" && g.assets[k]?.trials.some(t=>t.video)) || sets.find(g=>g.id==="room_ten" && g.assets[k]?.trials.some(t=>t.video));
          if(group){
            const button=node("button",lab+" · 看录像");button.type="button";
            button.onclick=()=>{series=group.id;asset=k;trial=null;refreshControls();detail.querySelector("video")?.scrollIntoView({block:"center"});};
            lab=button;
          }
          return [names[k]||k,r.parts??"—",r.mass_g==null?"—":r.mass_g+" g",evidence(r.hands?.left),evidence(r.hands?.right),lab,(r.note?r.note+" ":"")+(r.upright?"已有拇指朝上抓起记录":r.pickup?"已有抓起记录":r.measured?"已实跑，尚无抓起记录":"待实测")];
        })));detail.append(inventory);
      }
      const released=(data.certified_replays||[]).filter(r=>r.asset===asset);
      if(released.length){
        const panel=node("details");panel.append(node("summary","可直接复现的同手抓姿（已通过原始表面与独立回放复核）"));
        for(const side of ["right","left"]){
          const rows=released.filter(r=>r.hand===side);if(!rows.length)continue;
          const r=rows[0];panel.append(node("p",sideName(side)+"共有 "+rows.length+" 条朝上抓姿。以下一条通过 "+r.witnesses+" 个原始表面受力点检查。"),
            node("code","python f2_monte_carlo_grasp.py --release "+data.certified_catalog+" run sl:"+asset+" "+r.plan_sha256+" replay-output --hand "+side+" --sample-id "+r.sample_id));
        }
        detail.append(panel);
      }
      detail.append(node("h3","采样速度"));
      const speed=(data.timing[asset]||[]);
      if(data.inventory_batch){
        const rows=data.inventory_batch.results.filter(r=>r.asset==="sl:"+asset);
        if(rows.length)detail.append(node("p","正式批量入口，种子 27011，每只手请求 256 抽。"+rows.map(r=>sideName(r.hand)+(r.draws?"实际抽样 "+r.draws+" 次，保留 "+r.valid+" 个候选":"缺少该器皿同手的实测接触点")).join("；")+"。","gs-note"));
      }
      if(speed.length)detail.append(table(["采样方式","源手","批次数","有效候选 / 实际抽样","耗时中位数 / 次","有效候选 / 秒"],speed.map(r=>[r.method,sideName(r.side),r.batches,r.draws==null?r.valid:r.draws===0?"无同手关键点":r.valid+" / "+r.draws+"（"+(100*r.valid/r.draws).toFixed(1)+"%）",(r.median_s<.1?(r.median_s*1000).toFixed(1)+" ms":r.median_s.toFixed(2)+" s"),r.rate.toFixed(3)])));
      else detail.append(node("p","该器皿尚无完整计时记录。","gs-note"));
      const comparison=[];
      for(const [key,methods] of Object.entries(data.timing)){
        for(const side of ["left","right"]){
          const cold=methods.find(m=>m.side===side && m.method==="正式快速入口 · 冷启动");
          const warm=methods.find(m=>m.side===side && m.method==="正式快速入口 · 已载入");
          if(!warm || !cold)continue;
          comparison.push([names[key]||key,sideName(side),warm.draws?warm.valid+" / "+warm.draws:"缺少同手实测接触点",warm.draws?(100*warm.valid/warm.draws).toFixed(1)+"%":"—",cold.median_s.toFixed(2)+" s",warm.draws?(1000*warm.median_s).toFixed(2)+" ms":"—",warm.draws && warm.min_s!=null?(1000*warm.min_s).toFixed(2)+"–"+(1000*warm.max_s).toFixed(2)+" ms":"—",warm.draws?Math.round(warm.rate):"—"]);
        }
      }
      if(comparison.length){
        const panel=node("details");panel.append(node("summary","比较正式采样入口在不同器皿上的速度"));
        panel.append(table(["器皿","源手","有效候选 / 抽样","几何通过率","冷启动中位数","已载入中位数","已载入实测范围","有效候选 / 秒"],comparison));detail.append(panel);
      }
      const runnable=speed.find(r=>r.method==="正式快速入口 · 已载入" && r.valid>0 && r.side===(selected?.side || "right")) || speed.find(r=>r.method==="正式快速入口 · 已载入" && r.valid>0);
      if(data.sampler_release && runnable){
        const cli=node("details");cli.append(node("summary","复现正式采样计时"));
        if(data.strict_right_thumb)cli.append(node("p","当前正式前向入口还要求右手拇指尖至少与自己的指根等高。网页按接近、闭合、预载、抬升和悬停阶段的原生关节记录复核手姿。左、右源手分别采样。"));
        cli.append(node("p","在 F2 接口目录运行。默认用同手实测关键点，--batch 可复用同一份已载入数据。"),node("code","python f2_front_sample.py samples.json --release "+data.sampler_release+" --asset sl:"+asset+" --hand "+runnable.side+" --seed 27010 --exponent 8"));detail.append(cli);
      }
      detail.append(node("p","冷启动包含进程启动、读取输入和生成候选。已载入耗时只计本次采样计算。逐次记录中的求解墙钟包含控制器初始化和物理执行，同步录像时也包含等候相机的时间。接触邻域通过轻微改变腕位和指关节，在已实测的同手材料关键点附近生成新候选。有效候选须另经仿真核验。悬停要求为离台至少 25 mm、接触手指且不接触支撑面，连续保持 0.5 秒。拇指高差取实际执行中拇指尖减小指尖的世界高度。","gs-note"));
    }
    refreshControls();
  }
  fetch("data/glass-trials.json"+(window.OL_BUILD?"?v="+encodeURIComponent(window.OL_BUILD):""))
    .then(r=>{if(!r.ok)throw Error(r.status);return r.json();}).then(render).catch(()=>{root.textContent="暂时无法读取玻璃仪器实验记录，请刷新重试。";});
})();
