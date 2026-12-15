(()=>{
"use strict";
const $=x=>document.getElementById(x),el=(q,root=document)=>root.querySelector(q),all=(q,root=document)=>Array.from(root.querySelectorAll(q));
const root=document.querySelector('meta[name="report-root"]').content;
const pages={pour:'烧杯倒液',cap:'试剂瓶开盖',move:'五指抓放',scope:'泛化复测'};
const names={pourFirst:'首轮带液 · 回程碰撞',water:'避障复测 · 原接收位置',aim:'调整落点 · 接收杯预移',opened:'掌心横移 1.1 mm',balanced:'末轮分指预载',five4:'初版五指 · 四次旋拧',arc4:'三指方案 · 独立抓姿',pull44:'三指直拉对照',pull5:'初版五指 · 直拉对照',matchedpull:'同姿态 · 直拉对照',seated:'原球形螺纹 · 接触间隙校准',regrip:'3 cm · 承力恢复后再旋拧',prior:'3 cm · 原始节拍',glassA:'平躺 · 20 mL 玻璃试管',glassB:'平躺 · 50 mL 玻璃试管',plastic:'平躺 · 20 mL 塑料试管',softB:'透明试剂瓶 · 柔性指垫',right5:'透明试剂瓶 · 原指垫',offset6:'500 mL 量筒 · +6° 腕角',offset:'500 mL 量筒 · −3° 腕角',g500pos:'500 mL 量筒 · 位移 3 cm 与偏航 +12°',t20pos:'20 mL 玻璃试管 · 独立摆位 01'};
const hues=['#037864','#146bb8','#9b7003','#bd4d25','#9255a6'],digits=['拇指','食指','中指','无名指','小指'];
const txt=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(v,n=1)=>v==null?'—':Number(v).toFixed(n),pct=v=>v==null?'—':fmt(v,1)+'%',clock=v=>v>=60?Math.floor(v/60)+' 分 '+String(Math.floor(v%60)).padStart(2,'0')+' 秒':fmt(v,1)+' 秒';
const mm=v=>v==null?'—':fmt(v,2)+' mm',deg=v=>v==null?'—':fmt(v,2)+'°',tag=(t,yes=true)=>'<span class="badge '+(yes?'':'bad')+'">'+txt(t)+'</span>';
const roundTime=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function table(head,body){
 return '<div class="tablebox" tabindex="0"><table><thead><tr>'+head.map(x=>'<th scope="col">'+txt(x)+'</th>').join('')+'</tr></thead><tbody>'+body.map(r=>'<tr>'+r.map(t=>'<td>'+t+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
function csv(name,rows){
 const value=s=>'"'+String(s??'').replaceAll('"','""')+'"';
 const blob=new Blob(['\ufeff'+rows.map(a=>a.map(value).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
 const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
const download=(id,label='下载 CSV')=>'<button class="csv" id="'+id+'">'+label+' ↓</button>';
function sum(v,k){return v.reduce((acc,t)=>acc+(t[k]||0),0)}
function median(values){
 if(!values.length)return null;
 const v=values.slice().sort((a,b)=>a-b),n=v.length;return .5*(v[(n-1)>>1]+v[n>>1]);
}
function metrics(data){
 return '<dl class="metrics">'+data.map(([a,b,c])=>'<div><dt>'+txt(a)+'</dt><dd>'+txt(b)+(c?'<small>'+txt(c)+'</small>':'')+'</dd></div>').join('')+'</dl>';
}
function blocks(rows){return '<div class="method">'+rows.map(([name,info],i)=>'<article><em>0'+(i+1)+'</em><h3>'+txt(name)+'</h3><p>'+txt(info)+'</p></article>').join('')+'</div>'}
function border(v){return v?'pass':'fail'}
let db,seq=0,currentURL='',cancel=()=>{};
async function digest(v){if(!crypto.subtle)throw new Error('当前环境无法校验视频，请使用支持 Web Crypto 的浏览器。');return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',v)),q=>q.toString(16).padStart(2,'0')).join('')}
async function video(file,token){
 let body;
 const local=window.OL_FILMS?.[file.id];
 if(local){const binary=atob(local);body=new Uint8Array(binary.length);for(let i=0;i<body.length;i++)body[i]=binary.charCodeAt(i)}
 else{
  let base=root;
  if(file.folder&&!window.OL_DATA){
   if(!/^dex-[0-9a-f]{14}$/.test(file.folder))throw Error('实验媒体路径无效');
   base=new URL('../'+file.folder+'/',new URL(root,document.baseURI)).href;
  }
  const r=await fetch(base+encodeURIComponent(file.id)+'.mp4',{cache:'no-store'});
  if(!r.ok)throw new Error('视频请求未完成，请确认站点登录状态后重试。');
  body=await r.arrayBuffer();
 }
 if(token!==seq)return;
 if(body.byteLength!==file.size||await digest(body)!==file.hash)throw new Error('影片校验未通过，已停止播放。');
 if(token!==seq)return;
 currentURL=URL.createObjectURL(new Blob([body],{type:'video/mp4'}));
 const player=$('play');player.src=currentURL;player.load();
 $('loading').hidden=true;
}
function headline(f){
 const m=f.metrics,wet=f.task==='pour',cap=f.task==='cap',pull=m.pull;
 let flag,lead,unit,note,ins,stats,bar='',status=m.strict;
 if(wet){
  flag=status?'全程通过':'全程未通过';lead=fmt(m.transfer,2);unit='%';
  note='B 杯接收率 · '+m.b+' / '+m.water+' 个粒子';
  bar='<div class="meter"><b style="width:'+m.transfer+'%"></b><b class="cream" style="width:'+(m.escaped*100/m.water)+'%"></b></div><div class="legend"><span><i></i>B 杯 '+m.b+'</span><span><i style="--clr:#e39342"></i>两杯外 '+m.escaped+'</span><span>A 杯剩余 '+m.a+'</span></div>';
  stats=[['最大倾倒角',fmt(m.tip),'°'],['五垫同时承力',fmt(m.spin,2),'%'],['杯相对手掌滑移',fmt(m.slip,2),'mm'],['单指峰值',fmt(m.peak,2),'N'],['接收杯最大位移',fmt(m.drift,2),'mm'],[status?'放回误差':'结束阶段',status?fmt(m.landing,2):stageName(f.phases.at(-1)),status?'mm':'']];
  ins=status?'A 杯已回正、放回并松手。最后 12 次粒子盘点的接收率均达到 80%，末次杯外不超过 5%。':f.id==='pourFirst'?'倒液完成后，无名指在回程碰到台面道具。仿真中止，未完成松手验收。':'完整流程未通过。失败项可在下方记录中核对。';
 } else if(cap){
  status=pull?m.function:m.strict;
  flag=pull?(m.function?'直拉仍锁合':'直拉对照异常'):m.strict?'五指开盖通过':m.function?'功能通过':'未通过';
  lead=fmt(pull?m.lift:m.rotate,pull?2:1);unit=pull?'mm':'°';
  note=pull?'直拉结束时的相对抬升':'瓶盖相对瓶身的累计净转角';
  stats=pull?[['相对转角',fmt(m.rotate),'°'],['轴线横距',fmt(m.shift,2),'mm'],['单指峰值',fmt(m.peak,2),'N'],['瓶身偏移',fmt(m.drift,2),'mm']]:[['瓶盖抬升',fmt(m.lift),'mm'],['移离瓶口',fmt(m.shift),'mm'],['旋拧五垫同载',fmt(m.spin,2),'%'],['移离五垫同载',fmt(m.endDuty),'%'],['单指峰值',fmt(m.peak,2),'N'],['瓶身最大倾角',fmt(m.bottleTilt,2),'°']];
  ins=f.outcome==='PULL_LIFTS_BOTTLE'?'瓶身随直拉动作向上移动超过 1.5 mm，触发停机。瓶盖未分离，完整对照未走完。':pull?'手腕仅上提约 6.3 mm，未施加旋转。结束时检查盖与瓶口是否持续接触。该对照不计入开盖次数。':m.strict?'移离后持续握稳。旋拧全段和移离阶段分别达到 95% 同载要求。下方列出每次旋拧的接触情况。':m.contacts===3?'这条三指方案使用另一组接触位置。可用于对照动作，不能单独证明五指的因果优势。':m.function?'功能开盖完成，但五垫承力或稳定性仍有未达标项。':'末态分离、持稳和载荷需要同时复核。';
 } else {
  flag=status?'完整抓放通过':'未通过';lead=fmt(m.held,2);unit='%';note='悬停与横移时五个指垫同时承力的时间占比';
  stats=[['重力平衡检查',m.supports+' / '+m.tested,''],['单指峰值',fmt(m.peak,2),'N'],['水平搬运',fmt(m.travel),'mm'],['放回误差',fmt(m.landing,2),'mm'],['最大偏角',fmt(m.tilt,2),'°'],['松手末态偏角',fmt(m.end,2),'°']];
  ins=f.id.startsWith('offset')?'物体实际偏移 (−6, +4) mm。腕部命令采用存档 RGB 观测重新计算，本次未重新拍摄定位帧。':f.id==='softB'?'本次在原碰撞形状和摩擦系数上使用被动柔性指垫，刚度 14 kN/m，阻尼 5.8 N·s/m。':f.name.includes('试管')?'试管平放，偏角相对其初始方向计算。放手后连续观察 '+fmt(m.observed/480,2)+' 秒，未评估更长时间的滚动。':'保持原指垫模型。完成提起、悬停、横移和撤手后，再检查桌面承托和终态速度。';
 }
 return '<aside class="card padded"><div class="row">'+tag(flag,status)+'<span class="muted">单次实测</span></div><div class="headline"><div class="primaryVal">'+lead+'<small>'+unit+'</small></div><p>'+note+'</p></div>'+bar+metrics(stats)+'<p class="callout '+(status?'':'caution')+'">'+txt(ins)+'</p></aside>';
}
const stageName=p=>p.title;
const getName=f=>f.label||names[f.id]||f.name;
function chapters(f){
 const cap=f.task==='cap',m=f.metrics;
 const wanted=cap?(m.pull?['CLOSE','EXTRACT','OBSERVE']:['CLOSE','TWIST','EXTRACT','SEPARATE']):f.task==='pour'?['LIFT','TIP','UNTIP','CARRY','PLACE','OPEN']:['CLOSE','LIFT','AIR_HOLD','CARRY','PLACE','OPEN'];
 const points=f.phases.filter(p=>wanted.includes(p.phase)&&!(p.phase==='CLOSE'&&p.k>1));
 return points.map((p,i)=>'<button data-go="'+p.start+'" data-last="'+(points[i+1]?.start||m.steps+1)+'"><span class="time">'+roundTime(p.start/480)+'</span>'+(p.phase==='TWIST'?'旋拧 '+p.k:p.title)+'</button>').join('');
}
function controls(f){
 return '<div class="controls"><button id="toggle" title="播放或暂停" aria-label="播放" disabled>▶</button><div class="counter" id="watch">0:00 / '+roundTime(f.metrics.sim_s)+'</div><input type="range" id="scrub" aria-label="定位仿真时刻" min="0" max="'+(f.samples.length-1)+'" step="1" value="0"><button aria-label="上一帧" title="上一帧" id="prev">‹</button><button aria-label="下一帧" title="下一帧" id="next">›</button><button id="full" title="全屏" aria-label="全屏"><svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 8V2h6m4 0h6v6m0 4v6h-6M8 18H2v-6"/></svg></button></div>';
}
function wireControls(f,vid,jump){
 const container=$('screen'),m=f.metrics,play=$('toggle'),range=$('scrub');
 const switchState=()=>{if(vid.paused){vid.play().catch(()=>{if(vid.isConnected)$('loading').hidden=false})}else vid.pause()};
 function flag(){
  const on=!vid.paused&&!vid.ended;
  play.textContent=on?'Ⅱ':'▶';play.setAttribute('aria-label',on?'暂停':'播放');
 }
 function seek(n){vid.pause();jump(f.samples[Math.max(0,Math.min(f.samples.length-1,n))][0])}
 function update(){
  if(!vid.isConnected||$('play')!==vid)return;
  const n=Math.min(f.samples.length-1,Math.floor(vid.currentTime*m.fps+1e-4));
  range.value=String(n);
  const sim=vid.ended?m.sim_s:f.samples[n][0]/480;
  $('watch').textContent=roundTime(sim)+' / '+roundTime(m.sim_s);
  range.setAttribute('aria-valuetext',fmt(sim,2)+' 秒');
 }
 vid.addEventListener('loadedmetadata',()=>{if(vid.isConnected){play.disabled=false;update()}});
 vid.addEventListener('play',flag);vid.addEventListener('pause',flag);
 vid.addEventListener('seeked',update);vid.addEventListener('timeupdate',update);
 play.onclick=switchState;vid.onclick=switchState;
 $('prev').onclick=()=>seek(Math.floor(vid.currentTime*m.fps+.001)-1);$('next').onclick=()=>seek(Math.floor(vid.currentTime*m.fps+.001)+1);
 range.oninput=()=>seek(+range.value);
 const full=$('full');
 if(!document.fullscreenEnabled&&!vid.webkitEnterFullscreen)full.hidden=true;
 full.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.fullscreenEnabled)await container.requestFullscreen();else vid.webkitEnterFullscreen()}catch(e){full.hidden=true}};
 container.onkeydown=e=>{if(e.target===range||e.target.tagName==='BUTTON')return;if(e.key===' '){e.preventDefault();switchState()}else if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();seek(+range.value+(e.key==='ArrowLeft'?-1:1))}};
 for(const k of all('[data-crop]'))k.onclick=()=>{
  for(const b of all('[data-crop]'))b.setAttribute('aria-pressed',String(k===b));
  container.dataset.crop=k.dataset.crop;
 };
}

function chartBody(f){
 return '<section class="card padded"><div class="row"><h2>五指承力随时间的变化</h2><span class="now" id="cursor"></span></div><div class="forceLegend">'+digits.map((a,i)=>'<div><i class="dot" style="--clr:'+hues[i]+'"></i>'+a+' <strong id="digit'+i+'">—</strong></div>').join('')+'</div><div class="chart"><canvas tabindex="0" id="graph" aria-label="五条指垫受力时间曲线。点击定位或按左右键逐帧跳转"></canvas></div><div class="row wraprow"><small>点曲线定位视频。横轴用仿真秒，曲线与视频同频。峰值按 480 Hz 全部物理步和全指连杆统计。</small>'+download('signal','逐帧指力')+'</div></section>';
}
function drawCurve(f,player){
 const c=$('graph'),ctx=c.getContext('2d'),m=f.metrics,s=f.samples;
 const duration=m.steps/480,px=window.devicePixelRatio||1;
 const r=c.getBoundingClientRect(),w=r.width,h=r.height,l=38,t=12,b=h-27,end=w-15;
 if(!w)return;
 c.width=w*px;c.height=h*px;ctx.scale(px,px);
 const peak=Math.max(1,Math.ceil(Math.max(...s.map(d=>Math.max(...d[2])))*1.05));
 const x=v=>l+(end-l)*v/duration,y=v=>b-v*(b-t)/peak;
 ctx.lineWidth=1;ctx.font='11px system-ui';ctx.textBaseline='middle';
 for(let i=0;i<=4;i++){
  const v=i*peak/4;
  ctx.fillStyle='#506571';ctx.textAlign='right';ctx.fillText(fmt(v,peak%4===0?0:peak%2===0?1:2),l-9,y(v));
  ctx.strokeStyle='#dfebec';ctx.beginPath();ctx.moveTo(l,y(v));ctx.lineTo(end,y(v));ctx.stroke();
 }
 ctx.textAlign='left';ctx.fillText('N',0,t);const interval=duration<12?2:5;
 for(let n=0;n<=Math.floor(duration/interval);n++){ctx.textAlign='center';ctx.fillText(n*interval+'s',x(n*interval),h-10)}
 hues.forEach((color,j)=>{ctx.strokeStyle=color;ctx.lineWidth=1.8;ctx.lineJoin='round';ctx.beginPath();s.forEach(([u,ph,P],i)=>{let a=x(u/480),b=y(P[j]);i?ctx.lineTo(a,b):ctx.moveTo(a,b)});ctx.stroke()});
 const poster=ctx.getImageData(0,0,c.width,c.height);
 let prev=-1;
 const update=()=>{
  if(!player.isConnected||$('play')!==player)return;
  const i=Math.min(s.length-1,Math.max(0,Math.floor(player.currentTime*m.fps+1e-4)));if(i===prev)return;prev=i;
  const [tick,phase,loads]=s[i];
  ctx.putImageData(poster,0,0);
  ctx.lineWidth=1.35;ctx.strokeStyle='#142f3d';ctx.beginPath();ctx.moveTo(x(tick/480),t-4);ctx.lineTo(x(tick/480),b);ctx.stroke();
  loads.forEach((a,j)=>{ctx.fillStyle=hues[j];ctx.beginPath();ctx.arc(x(tick/480),y(a),3.6,0,2*Math.PI);ctx.fill();$('digit'+j).textContent=fmt(a,2)+' N'});
  const ph=f.phases.find(p=>p.start<=tick&&tick<p.start+p.n);
  $('cursor').textContent=(ph?.title||phase)+'  ·  '+fmt(tick/480,2)+' s  /  '+fmt(duration,2)+' s';
  all('[data-go]').forEach(k=>k.classList.toggle('active',tick>=+k.dataset.go&&tick<+k.dataset.last));
 };
 c.onclick=e=>player.currentTime=Math.max(0,Math.min(duration,(e.offsetX-l)/(end-l)*duration))/m.speed;
 c.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();player.pause();player.currentTime=Math.max(0,Math.min((s.length-1)/m.fps,player.currentTime+(e.key==='ArrowLeft'?-1:1)/m.fps))}};
 update();return update;
}
function pointsView(f){
 if(!f.points.length)return '';
 return '<section class="card padded"><div class="row"><h2>关键点简化</h2><div class="buttons" id="phases">'+f.points.map((p,i)=>'<button data-snap="'+i+'">'+(f.phases.find(h=>h.phase===p.phase)?.title||p.phase)+'</button>').join('')+'</div></div><p class="blurb">在同一帧上切换原始点和保留点。检查重力平衡时逐个尝试移除弱接触，控制器仍然使用五指真实接触。</p><div class="keyline"><div class="buttons"><button data-layer="both">叠加</button><button data-layer="raw">全部接触</button><button data-layer="kept">简化保留</button></div><div class="legend"><span><i style="--clr:#869ca5"></i>原始接触</span><span><i style="--clr:#079671"></i>保留点</span><span>＋ 合成重心</span></div></div><div class="stagephoto" id="photo"></div><div class="row wraprow pointslabel" id="pointnotes"></div><p class="blurb">标记为三维接触点的相机投影，包括被遮挡的背面。重叠的点可能落在同一像素。'+(f.task==='pour'?'额外复算纳入当时仍在杯中的液体质量与重心。':'')+'法向力与力矩平衡为该时刻的静态检验，动态通过还要求完整物理轨迹。</p></section>';
}
function wirePoints(f,jump){
 if(!f.points.length)return;
 let index=0,mode='both';
 function show(){
  const a=f.points[index],mark=(v,r,c,w)=>'<circle cx="'+(v[0]*1664)+'" cy="'+(v[1]*624)+'" r="'+r+'" fill="'+c+'" stroke="#0a2232" stroke-width="'+w+'"/>';
  const shapes=[];
  if(mode!=='kept')for(const p of a.points)for(const v of p.xy)if(v)shapes.push(mark(v,7.5,'#f0f7fb',3));
  if(mode!=='raw')for(const p of a.points)if(p.keep)for(const v of p.xy)if(v)shapes.push(mark(v,12,'#04f2b3',4),mark(v,3.5,'#122430',0));
  for(const v of a.com)if(v)shapes.push('<g transform="translate('+(v[0]*1664)+' '+(v[1]*624)+')" stroke-linecap="round"><path d="M-10 0h20M0-10v20" stroke="#16313c" stroke-width="8"/><path d="M-10 0h20M0-10v20" stroke="#ffdc6b" stroke-width="4"/></g>');
  $('photo').innerHTML='<img alt="同一步的两个实测视角" src="data:image/jpeg;base64,'+a.image+'"><svg aria-hidden="true" viewBox="0 0 1664 624">'+shapes.join('')+'</svg>';
  $('pointnotes').innerHTML='<span><strong>'+a.raw+' 个接触 → '+(a.kept?a.kept+' 个保留点':'重力平衡不可行')+'</strong> 参与检查的质量 '+fmt(a.model_g,2)+' g</span><button id="pointJump" class="plainBtn">视频定位至第 '+a.tick+' 步 ↗</button>';
  $('pointJump').onclick=()=>{jump(a.tick);$('play').pause();$('play').scrollIntoView({block:'center'})};
  all('[data-layer]').forEach(k=>k.setAttribute('aria-pressed',String(mode===k.dataset.layer)));
  all('[data-snap]').forEach(k=>k.setAttribute('aria-pressed',String(index===+k.dataset.snap)));
 }
 all('[data-snap]').forEach(k=>k.onclick=()=>{index=+k.dataset.snap;show()});all('[data-layer]').forEach(k=>k.onclick=()=>{mode=k.dataset.layer;show()});show();
}
function compare(f){
 const m=f.metrics;
 const row=t=>'<button class="plainBtn" data-video="'+txt(t.id)+'">'+txt(getName(t))+'</button>';
 let body='',lead='',title='';
 if(f.task==='cap'&&!m.pull){
  title='每次旋拧都稳吗';
  body=table(['轮次','实测转角','五垫同载','拇指','食指','中指','无名指','小指','最大相对转角'],m.turns.map(t=>['<button class="plainBtn" data-spin="'+t.first+'">第 '+t.phase+' 次 ↗</button>',deg(t.turn),'<span class="'+border(t.duty>=95)+'">'+fmt(t.duty,2)+'%</span>',...t.digits.map(v=>fmt(v,2)+'%'),deg(t.slip)]));
  lead='指垫载荷达到 0.05 N 视为承力。每轮单独统计，旋拧全段按物理步合并，松开换手位期间不计。'+(m.recontact?.length?'本次四轮分别追加 '+m.recontact.map(x=>fmt(x.extra/480,2)).join('、')+' 秒恢复承力。':'');
 }else if(f.task==='pour'){
  title='同一批粒子去了哪里';
  body=table(['阶段','A 杯','B 杯','两杯外','仿真时刻'],f.phases.filter(p=>['INITIALIZE','AIR_HOLD','TIP','DRAIN','UNTIP','RETURN','OBSERVE'].includes(p.phase)).map(p=>{
   const s=f.samples.filter(d=>d[1]===p.phase).at(-1);
   return s?['<button class="plainBtn" data-spin="'+s[0]+'">'+p.title+' ↗</button>',...s[4],fmt(s[0]/480,2)+' s']:null;
  }).filter(Boolean));
  lead='每行取该阶段最后一个视频帧。杯外包含还在飞行的粒子。终态数据使用更密集的物理记录。';
 }else if(f.task==='move'){
  title='抓放与指力对照';
  body=table(['回放','单指峰值','五垫同载','最大偏角','落点误差','仿真墙钟'],db.films.filter(t=>t.task==='move').map(t=>[row(t),fmt(t.metrics.peak,2)+' N',pct(t.metrics.held),deg(t.metrics.tilt),mm(t.metrics.landing),clock(t.metrics.wall_s)]));
  lead='每行对应一次仿真。腕角、指垫材料或初始位姿不同的回放分别展示。';
 }
 return title?'<section class="card padded"><h2>'+title+'</h2><p class="blurb">'+lead+'</p>'+body+'</section>':'';
}
function method(f){
 const m=f.metrics;
 return f.task==='cap'?[
  ['搜索短盖接触','从左手模型和瓶口几何出发，联合搜索掌心位置、姿态与指关节。原始批次含 60 个不同指数组合的候选，随后筛查手腕可达范围。'],
  ['分次旋拧','以原资产测出的 6.4 mm 螺距规划旋转与轴向进给。手指依据实测力调节闭合量，换位时暂时松开。瓶身可自由移动。'],
  ['检查真正分离','末段需要盖子脱离瓶口，仍与手接触，至少连续 180 步稳住。五指版本另检查旋拧和移离承力率、盖子倾角及掌内相对转角。']
 ]:f.task==='pour'?[
  ['从同手抓姿出发','复用 250 mL 烧杯的左手抓姿，重新求解上方抬升、倾倒、回正及返回。另一只同型号烧杯也由重力和桌面支撑。'],
  ['跟踪实际流动','PhysX PBD 计算粒子与杯壁碰撞。每 16 个物理步及阶段结束时，将粒子转换到两个移动杯体的坐标系内分别计数。'],
  ['把失败反馈给下一轮','根据回程碰撞调整操作区，再根据上一轮粒子向下穿过杯口平面的分布，预先调整 B 杯位置。运行期间不移动接收杯来追水流。']
 ]:[
  ['按左右手分开规划','从同侧手的原始抓取候选出发，将手腕轨迹重定位到物体当前摆位。左右手有各自的关节轴、拇指方向和机械臂模型。'],
  ['控制五指法向力','以真实碰撞数据做分指预载与过载反馈。悬停和横移阶段，拇指与另外四个末端指垫同时承力的时间占比需达到 95%。'],
  ['验收松手后的结果','全程单指峰值不超过 9.5 N，抬升与运输期间偏角不超过 5°，横移至少 20 mm，终点水平误差不超过 5 mm，并验证桌面承托和脱手。']
 ];
}
function proof(f){
 const m=f.metrics;
 const rule=f.task==='cap'?'该任务使用资产库中瓶身和盖子分体的空瓶版本。'+(m.thread==='helix'?'原始球形螺纹碰撞体初始互穿。本组按原中心线重建螺旋碰撞面，校正盖内顶间隙。结果只适用于这个物理模型。':m.thread==='seated'?'保留原始球形螺纹、内顶网格和全部 448 个碰撞体。螺纹和盖内顶接触静止偏移量分别为 −0.49 和 −1.20 mm，内部静摩擦系数为 0.12。':'保留原资产的球形螺纹碰撞体。')+'渲染中调整瓶盖、瓶身的检查材质，并增加橙色转角标记。五指要求旋拧和移离均达到 95% 同载，盖子最大倾角与掌内相对转角各不超过 5°。':f.task==='pour'?'两杯内区取半径 33 mm、轴向 2 至 95 mm。初始 '+m.water+' 个粒子约等效 '+fmt(m.vol,3)+' mL，按初始粒子格体积换算，未做实物量具标定。末次盘点在物理步 '+m.lastCountTick+'。静态承力附加复算含液体后的重心最大变化 '+mm(m.maxCom)+'，通过 '+m.loaded+' / '+m.checks+' 个记录时刻。':'重力平衡在预载末段、悬停和横移分别检查 10、12、38 次。手指直接承载物体，关键点仅用于复核。没有附着、吸附或跟随约束。';
 return '<section class="card padded"><h2>这条动作是怎么生成的</h2>'+blocks(method(f))+'</section><details><summary>物理模型、耗时与复核依据</summary><p>'+txt(rule)+'</p><p>仿真采用 Isaac Sim '+txt(f.sim)+' · '+txt(f.physics)+' / '+txt(f.solver)+'，每秒 480 步。受控机械臂与手合计 18 个关节。物体质量为 '+f.bodies.map(q=>fmt(q.mass_g,2)+' g').join('、')+'。'+(f.soft?'本条使用柔性指垫，刚度 '+f.soft[0]+' N/m，阻尼 '+f.soft[1]+' N·s/m。':'保留原指垫。')+'受测物体都是自由动态刚体，无附着关节。</p><p>单次仿真实际耗时 '+clock(m.wall_s)+'，包含启动、场景载入、求解与记录，不含后期渲染。模拟时间为 '+fmt(m.sim_s,2)+' 秒。'+(m.path_s?'本条保存的路径生成耗时 '+fmt(m.path_s,3)+' 秒。':'此条未分开记录路径生成耗时。')+'这些是同手已知器型的复测，不能代表陌生物体从零采样的效率。</p><p>用 Isaac Sim 5.1 RTX 重渲染同一条物理轨迹，只为观看调整机位、遮挡和材质。共核对 '+f.recordedFrames+' 组场景矩阵，与物理记录的最大差异为 '+fmt(f.errorMM,5)+' mm 和 '+fmt(f.errorDeg,4)+'°。影片按 '+m.speed+' 倍模拟速度播放，最后的定格不计入通过时间。</p><p class="hash">计划 SHA-256　'+f.plan+'<br>物理结果 SHA-256　'+f.native+'<br>录像 SHA-256　'+f.hash+'</p></details>';
}
function labelTrial(t){
 if(t.state==='audit')return '复核中';
 if(t.state!=='done')return outcome(t);
 if(t.ok)return '通过';
 return outcome({...t,result:t.end});
}
const trialTag=t=>t.state==='done'?tag(labelTrial(t),t.ok):txt(labelTrial(t));
const ns=(list,key)=>list.filter(v=>v[key]).length;
const sampleRate=(yes,n)=>n?yes+' / '+n+(n===10?'　'+fmt(100*yes/n,0)+'%':''):'—';
const stamp=x=>x==null?'—':clock(x);
const exactPct=x=>x==null?'—':fmt(x,2)+'%';
function trajectory(f){
 if(f.task==='move')return '';
 const liquid=f.task==='pour',ids=liquid?['pourFirst','water','aim']:['five4','opened','balanced'];
 const films=ids.map(id=>db.films.find(v=>v.id===id)).filter(Boolean);
 if(films.length<2)return '';
 const lines=films.map(v=>{
  const m=v.metrics;
  const name='<button class="plainBtn" data-video="'+v.id+'"'+(f.id===v.id?' aria-current="true"':'')+'>'+txt(getName(v))+' ↗</button>';
  const status=tag(m.strict?'通过':m.function?'已开盖 · 同载未达标':'未通过',m.strict);
  return liquid?[name,status,exactPct(m.transfer),m.escaped+' 个',m.strict?mm(m.landing):'未放回',stamp(m.wall_s)]:
   [name,status,exactPct(m.spin),exactPct(m.turns.at(-1)?.duty),deg(m.bodyYaw),fmt(m.peak,2)+' N',stamp(m.wall_s)];
 });
 return '<section class="card padded"><h2>'+ (liquid?'避障和落点修正的效果':'同一瓶位的五指调整')+'</h2><p class="blurb">'+(liquid?'每次均从同一左手抓姿出发。接收量、回程避障和松手验收分别核对。':'首次修正将掌心横移 1.1 mm，下一步重新分配末次旋拧时各指的预载。表内为开发过程中的单次试验。')+'</p>'+table(liquid?['切换回放','全程','接收率','两杯外','放回误差','仿真墙钟']:['切换回放','全程','旋拧五垫同载','末轮同载','瓶身最大自转','单指峰值','仿真墙钟'],lines)+'</section>';
}
function experiments(f,ready=false){
 if(f.task==='move')return '';
 if(f.task==='pour'){
  const rows=db.pourSet.cases;const valid=rows.map(r=>r.trial).filter(v=>v.state==='done');
  const body=rows.map(v=>{
   const t=v.trial;
   return [txt(v.id.slice(-2)),fmt(v.ml,3),v.dx+'，'+v.dy,trialTag(t),exactPct(t.received),t.outside==null?'—':t.outside+' 个',exactPct(t.duty),t.com==null?'—':t.com+' / '+t.samples,t.ok?mm(t.landing):'—',stamp(t.wall)];
  });
  return '<section class="card padded" id="prospective"><div class="row"><h2>不同液量和落点的复测</h2>'+download('registered','倒液试次')+'</div><p class="blurb">预先固定 10 组条件，已判定 '+valid.length+' 组，完整通过 '+ns(valid,'ok')+' 组。五种液量各测两个相反的接收杯偏移。A 杯初始位置与腕部轨迹固定，机器人事先不知道偏移。</p>'+
   '<details><summary>查看液量、偏移和逐次结果</summary>'+table(['试次','初始 mL','B 杯 Δx，Δy (mm)','全程','接收率','杯外','同载','载荷复核','放回误差','墙钟'],body)+'<p>接收率按粒子数核算。最后连续 12 次盘点均须达到 80%，末次在两杯外的粒子不超过 5%。还需满足五指同载、载荷复算、避障、回正、放回和松手要求。待复核与运行故障单列。</p></details></section>';
 }
 const set=ready?db.readySet:db.lidSet;
 const sample=set.cases,paired=sample.filter(v=>v.five.state==='done'&&v.three.state==='done');
 const summary=[30,50].map(rad=>{
  const pairs=paired.filter(v=>v.r===rad),n=pairs.length,five=pairs.map(v=>v.five),three=pairs.map(v=>v.three);
  return [rad/10+' cm',n+' / 10',sampleRate(ns(five,'ok'),n),sampleRate(ns(three,'ok'),n),sampleRate(ns(five,'five'),n),pairs.filter(v=>v.five.ok&&!v.three.ok).length+' / '+pairs.filter(v=>!v.five.ok&&v.three.ok).length];
 });
 const rows=sample.map(v=>{
  const h=v.five,l=v.three;
  return [v.r/10+' cm · '+String(v.n).padStart(2,'0'),deg(v.az),deg(v.yaw),trialTag(h),trialTag(l),exactPct(h.duty),exactPct(h.leave),h.state==='done'?tag(h.five?'通过':'未通过',h.five):'—',deg(h.bodyYaw),deg(l.bodyYaw),fmt(v.solve,2)+' s'];
 });
 const title=ready?'新瓶位复测 · 按接触状态启动旋拧':'同一瓶位，五指与三指';
 const extra=ready?'每轮预载结束时，若任一主动指垫未持续承力，则等待恢复，最多增加 1.50 秒。使用新瓶位和新工作区中心。两批结果分开看。':'本批使用固定时长的预载。';
 return '<section class="card padded" id="'+(ready?'regulated':'prospective')+'"><div class="row"><h2>'+title+'</h2>'+download(ready?'readyExport':'registered','开盖试次')+'</div><p class="blurb">已完成 '+paired.length+' / '+sample.length+' 对。'+extra+'两种方案使用相同的瓶位、腕部路径和总目标预载。三指使用拇指、中指、无名指。功能验收同时检查分离和持稳，五指另查指垫承力与角度。</p>'+
  table(['偏移','成对完成','五指功能','三指功能','五指严格通过','仅五指通过 / 仅三指通过'],summary)+
  '<details><summary>逐瓶位查阅接触、旋转与失败原因</summary>'+table(['试次','位置方位','腕部偏航变化','五指功能','三指功能','旋拧同载','移离同载','五指严格','五指瓶身自转','三指瓶身自转','轨迹求解'],rows)+'<p>同载按指垫法向接触力均达到 0.05 N 的物理步占比计算。旋拧和移离各需至少 95%，瓶盖相对瓶身倾角及旋拧时掌内转角上限均为 5°。未成对的试次只在明细展示。三指的独立优化抓姿另看回放。</p></details></section>';
}
function wireExperiments(f,ready=false){
 const key=ready?'readyExport':'registered';
 if(!$(key))return;
 const set=ready?db.readySet:db.lidSet;
 $(key).onclick=()=>{
  if(f.task==='pour')csv('ominilab-liquid.csv',[['id','volume_ml','B_dx_mm','B_dy_mm','state','accepted','end','issues','transfer_pct','A','B','outside','total','tip_deg','contact_pct','peak_N','slip_mm','landing_mm','static_ok','static_n','wall_s','physics_s','plan_sha256','native_sha256','registration_sha256'],...db.pourSet.cases.map(v=>{
   const x=v.trial;return [v.id,v.ml,v.dx,v.dy,x.state,x.state==='done'?x.ok:null,x.end,x.issues?.join('|'),x.received,x.a,x.b,x.outside,x.count,x.tip,x.duty,x.peak,x.slip,x.landing,x.com,x.samples,x.wall,x.sim_s,x.plan,x.native,db.pourSet.frozen];
  })]);
  else csv(ready?'ominilab-cap-feedback.csv':'ominilab-cap-pairs.csv',[['id','offset_mm','azimuth_deg','wrist_delta_deg','x_mm','y_mm','arm_s','commanded_digits','state','functional','five_strict','end','issues','rotation_deg','rise_mm','offset_from_neck_mm','bottle_drift_mm','bottle_tilt_deg','bottle_yaw_deg','lid_tilt_deg','slip_deg','peak_N','active_spin_pct','active_leave_pct','round_pct','wall_s','physics_s','plan_sha256','native_sha256','registration_sha256'],...set.cases.flatMap(v=>[5,3].map(n=>{
   const x=n===5?v.five:v.three;return [v.id,v.r,v.az,v.yaw,...v.xy,v.solve,n,x.state,x.ok,n===5?x.five:null,x.end,x.issues?.join('|'),x.turn,x.height,x.shift,x.drift,x.body,x.bodyYaw,x.tilt,x.slipDeg,x.peak,x.duty,x.leave,x.cycles?.join('|'),x.wall,x.sim_s,x.plan,x.native,set.frozen];
  }))]);
 };
}
function action(f,list,token){
 const m=f.metrics;
 const title=f.task==='cap'?(m.pull?'试剂瓶盖直拉对照':'旋开试剂瓶盖并移离瓶口'):f.task==='pour'?'从烧杯 A 倒入烧杯 B':f.name+' · '+(f.name.includes('试管')?'平躺':'直立')+'抓放';
 const display=f.task==='pour'?'两只 250 mL 玻璃烧杯':f.task==='cap'?'分体式瓶身与螺纹盖':'真实工作台接触';
 $('out').innerHTML='<div class="titlebar"><div><h1>'+txt(title)+'</h1><p>'+txt(display)+'　/　'+f.side+'　/　'+txt(f.physics)+'　/　480&nbsp;Hz</p></div><label><span class="label">切换实测回放</span><select id="variant" aria-label="切换实测回放">'+list.map(t=>'<option value="'+txt(t.id)+'" '+(f.id===t.id?'selected':'')+'>'+txt(getName(t))+'</option>').join('')+'</select></label></div><div class="theater"><div class="card"><div id="screen" tabindex="0"><div class="movie"><video id="play" playsinline preload="metadata" aria-label="双视角仿真回放" poster="data:image/jpeg;base64,'+f.cover+'"></video><span id="loading" class="mediaLoading">正在校验实测视频…</span></div>'+controls(f)+'</div><div class="under"><div class="row wraprow"><div class="cropline" aria-label="切换镜头"><button data-crop="0" aria-pressed="true">双视角</button><button data-crop="1" aria-pressed="false">放大 01</button><button data-crop="2" aria-pressed="false">放大 02</button></div><small>'+m.speed+'× 回放　·　模拟时长 '+fmt(m.sim_s,2)+' 秒</small></div><div class="stepnav">'+chapters(f)+'</div></div></div>'+headline(f)+'</div>'+chartBody(f)+pointsView(f)+trajectory(f)+compare(f)+experiments(f)+(f.task==='cap'&&db.readySet?experiments(f,true):'')+proof(f);
 const vid=$('play');let update=drawCurve(f,vid),request=0;
 function refresh(){update?.();if(!vid.paused&&!vid.ended)request=requestAnimationFrame(refresh)}
 vid.onplay=()=>{cancelAnimationFrame(request);refresh()};vid.onpause=()=>cancelAnimationFrame(request);vid.onseeked=()=>update?.();vid.ontimeupdate=()=>update?.();
 const observer=new ResizeObserver(()=>{if(seq===token)update=drawCurve(f,vid)});observer.observe($('graph'));
 const jump=t=>{
  const go=()=>{vid.currentTime=Math.min((f.samples.length-1)/m.fps,Math.ceil(t/m.step)/m.fps+.0001);update?.()};
  if(vid.readyState>=1)go();else vid.addEventListener('loadedmetadata',go,{once:true});
 };
 for(const b of all('[data-go]'))b.onclick=()=>jump(+b.dataset.go);
 for(const b of all('[data-spin]'))b.onclick=()=>{jump(+b.dataset.spin);vid.scrollIntoView({block:'center'})};
 $('variant').onchange=e=>location.hash=f.task+'/'+e.target.value;
 for(const b of all('[data-video]'))b.onclick=()=>{location.hash=f.task+'/'+b.dataset.video;window.scrollTo(0,0)};
 $('signal').onclick=()=>csv(f.id+'-telemetry.csv',[['tick','phase','thumb_N','index_N','middle_N','ring_N','little_N','cumulative_digit_peak_N','A','B','outside'],...f.samples.map(([t,s,p,n,v])=>[t,s,...p,n,...(v||['','',''])])]);
 wireControls(f,vid,jump);wirePoints(f,jump);wireExperiments(f);wireExperiments(f,true);
 cancel=()=>{observer.disconnect();cancelAnimationFrame(request);vid.pause();vid.onplay=vid.onpause=vid.ontimeupdate=vid.onseeked=vid.onerror=null;vid.removeAttribute('src');vid.load();if(currentURL)URL.revokeObjectURL(currentURL);currentURL=''};
 vid.onerror=()=>{if(token===seq){$('loading').hidden=false;$('loading').textContent='当前浏览器无法解码这段 H.264 视频'}};
 video(f,token).catch(e=>{if(token===seq){$('loading').hidden=false;$('loading').textContent=e.message}});
}
const reason={UNEXPECTED_ROBOT_CONTACT:'手或机械臂意外碰撞',DIGIT_PRESSURE_LIMIT:'单指过载',CARRY_LOST:'搬运中失去悬空条件',AIR_HOLD_FAILED:'悬停失败',CUP_TILT:'倾角过大',PLACEMENT_OR_RELEASE_FAILED:'放回或松手失败',NATIVE_LIFECYCLE_COMPLETE_KEYPOINT_CERTIFICATE_INCOMPLETE:'静态承力未全部通过',BOTTLE_MOVED:'瓶身移动或倾斜',PULL_LIFTS_BOTTLE:'直拉带起瓶身',OFF_AXIS:'偏离瓶口轴线',DROPPED:'滑脱',INADEQUATE_TURN:'旋转进给不足',UNSTABLE_THREAD_SEAT:'初始螺纹不稳定'};
const flagNames={five_loaded:'五垫同载',force_peak:'峰值力',upright:'运输偏角',static_support:'承力检查',placement:'落位',release:'释放',bottle_pose:'瓶身稳定',speed:'末态速度',rotation:'转角',retention:'分离后持稳',runtime:'运行故障',observation:'观察时长',air_pour:'倾倒持稳',transfer:'接收率',airborne:'悬空',five_pour_stability:'倒液稳定性',cap_separation:'盖子分离',angular_tracking:'旋拧跟踪',pull_was_not_locked:'直拉对照',other:'其他',pre_tip_leak:'提前漏液'};
function outcome(x){
 if(x.state==='runtime')return '运行故障';
 if(x.state==='waiting')return '尚未复核';
 if(x.state==='IK')return '轨迹不可达';
 if(x.ok)return x.control?'仍锁合':'通过';
 if(reason[x.outcome||x.result])return reason[x.outcome||x.result];
 if(x.issues?.length)return x.issues.map(k=>flagNames[k]).filter(Boolean).slice(0,2).join('、')||'未通过';
 if(x.opened)return x.motions===5?'已开盖 · 稳定性未过':'已开盖 · 少指';
 return '未通过';
}
function scope(){
 const allCases=db.rings.flatMap(x=>x.items),graded=allCases.filter(x=>['IK','done'].includes(x.state)),valid=graded.filter(x=>x.state==='done'),success=graded.filter(x=>x.ok),size=allCases.length;
 const getCount=r=>r.items.filter(x=>x.state!=='waiting'&&x.state!=='runtime').length;
 const overview=r=>r.items.filter(x=>x.ok).length;
 const finished=db.rings.filter(r=>getCount(r)===r.items.length);
 const qualified=finished.filter(q=>overview(q)>=8);
 const body=db.rings.map((r,k)=>{
  const n=getCount(r),ok=overview(r),t=r.items.filter(x=>x.state==='done');
  const flags=r.items.map((x,j)=>'<i class="'+(x.state==='waiting'?'':x.state==='runtime'?'norun':x.ok?'yes':'no')+'" title="'+(j+1)+' · '+outcome(x)+'"></i>').join('');
  return ['<button data-group="'+k+'" class="plainBtn">'+txt(r.title)+'</button>',r.side,r.radius/10+' cm','<div class="chips">'+flags+'</div>',ok+' / '+n,n===r.items.length?'<span class="'+border(ok>=8)+'">'+(ok>=8?'达标':'未达标')+'</span>':'待复测',fmt(median(r.items.map(x=>x.solve_s))*1000,0)+' ms',t.length===10?clock(sum(t,'t')):'—'];
 });
 const rows=allCases.length?table(['型号 · 点开明细','手别','偏移','独立摆位','通过 / 已判定','8/10','规划中位数','10 次累计'],body):'';
 const history=table(['历史资产','3 cm 最佳批次','5 cm 最佳批次'],db.history.map(v=>[txt(v.name),...v.values.map(([s])=>s==null?'—':'<span class="'+border(s>=8)+'">'+s+' / 10</span>')]));
 const src=db.trials.filter(t=>t.state==='graded');
 const m=src.filter(x=>x.task==='cap'&&x.kind==='open'&&x.motions===5),pk=m.filter(x=>x.functional),rejected=src.filter(x=>!x.ok);
 $('out').innerHTML='<div class="titlebar"><div><h1>泛化复测</h1><p>已知位姿 · 同手重规划 · 3 cm 与 5 cm 分开评测</p></div>'+download('ringExport','下载全部摆位')+'</div><div class="trio"><article class="card padded"><h3>物理复核</h3><h2>'+valid.length+' / '+size+'</h2><p>预登记 '+new Set(db.rings.map(r=>r.asset)).size+' 个型号，每个半径 10 次。</p></article><article class="card padded"><h3>五指完整通过</h3><h2>'+success.length+' / '+graded.length+'</h2><p>仅列已判定条目，尚未完成的批次不报最终成功率。</p></article><article class="card padded"><h3>达到 8/10 的组</h3><h2>'+qualified.length+' / '+db.rings.length+'</h2><p>已完成 '+finished.length+' 组。每组独立统计完整抓放。</p></article></div><section class="card padded"><div class="row"><h2>不同摆位的结果</h2><span class="legend"><span><i></i>通过</span><span><i style="--clr:#de843f"></i>未过</span><span><i style="--clr:#dfe7e9"></i>待复核</span></span></div><p class="blurb">每圈等间隔 10 个方向，起始方位随机，物体额外偏航在 ±6° 内。先固定各工位的中心，随后冻结目标。仅重算同侧机械臂轨迹，不把位姿输入计作视觉识别或未知物体采样。</p>'+rows+'<div id="groupDetail"></div></section>'+
 '<section class="card padded"><h2>规划与仿真分别计时</h2>'+blocks([['同手重规划','包含机械臂逆解和工作台间隙检查。场景与模型已载入，起点是给定物体位姿。没有测量未知模型的冷启动。'],['仿真验收','每次从独立 Isaac Sim 进程启动到物理结果保存。10 次累计为逐次实际耗时相加，不含视频制作和等待其他任务的时间。'],['过关标准','每档达到 8/10 才列为达标。每项都检查 60 次静态承力、五垫同载、过载、偏角、悬空、落点与松手稳定。']])+'</section>'+
 '<details><summary>开发试验与失败原因 · '+db.trials.length+' 条</summary><p>这些实验中改变过抓姿、材料、螺纹碰撞模型或控制器，包含失败和对照。它们不进入上方的预登记复测。五指开盖开发试验在 '+m.length+' 条有效记录中功能通过 '+pk.length+' 条，同时达到五指标准 '+pk.filter(x=>x.ok).length+' 条。运行故障单列。</p><div class="row wraprow"><select id="type" aria-label="筛选开发试验"><option value="cap">旋盖</option><option value="pour">双烧杯</option><option value="move">抓放</option><option value="issues">未过及故障</option></select>'+download('devExport','开发记录')+'</div><div id="development"></div></details>'+
 '<details><summary>30 类仪器的历史覆盖</summary><p>历史表固定于 2026 年 12 月 11 日。这里按旧标准列出各档完整十次批次中的最高通过次数，未完成十次的档位标记为横线。旧记录不包含本轮五个指定指垫同时承力的要求，不能与本轮合并。</p>'+history+'</details>';
 function show(k){
  const r=db.rings[k];$('groupDetail').innerHTML='<hr class="rule"><div class="row"><h3>'+txt(r.title)+'　·　'+r.radius/10+' cm</h3><small>台面中心 ('+r.center.join(', ')+') mm　·　'+(r.soft?'柔性指垫':'原指垫')+'</small></div>'+table(['序号','方位角','附加偏航','同载','峰值力','偏角','落点误差','重规划','物理用时','结果'],r.items.map(x=>[x.index,deg(x.az),deg(x.yaw),pct(x.duty),x.peak==null?'—':fmt(x.peak,2)+' N',x.tilt==null?'—':deg(x.tilt),x.err==null?'—':mm(x.err),fmt(x.solve_s*1000,0)+' ms',x.t==null?'—':clock(x.t),outcome(x)]));
 }
 all('[data-group]').forEach(b=>b.onclick=()=>{show(+b.dataset.group);$('groupDetail').scrollIntoView({block:'nearest'})});
 function develop(){
  const filter=$('type').value;const chosen=db.trials.filter(x=>filter==='issues'?!x.ok:x.task===filter);
  $('development').innerHTML=table(['记录','物体','手别','参与手指','类型','五垫同载','峰值力','实际用时','结果'],chosen.map(t=>[txt(t.id),txt(t.title),t.side,t.motions,({open:'开盖',pull:'直拉',turn:'单次旋拧',grasp:'抓放',wet:'带液',dry:'空杯'})[t.kind],pct(t.duty),fmt(t.peak,2)+' N',clock(t.time),outcome(t)]));
 }
 $('type').onchange=develop;develop();
 $('ringExport').onclick=()=>csv('ominilab-placements.csv',[['asset','hand','radius_mm','center_x_mm','center_y_mm','trial','az_deg','yaw_deg','state','passed','duty_percent','peak_N','max_tilt_deg','landing_error_mm','plan_s','physics_s','status','plan_sha256','receipt_sha256'],...db.rings.flatMap(r=>r.items.map(x=>[r.title,r.side,r.radius,...r.center,x.index,x.az,x.yaw,x.state,x.ok,x.duty,x.peak,x.tilt,x.err,x.solve_s,x.t,outcome(x),x.plan,x.receipt]))]);
 $('devExport').onclick=()=>csv('ominilab-development.csv',[['id','asset','task','hand','commanded_digits','result','functional','strict_or_control','five_pad_percent','peak_N','tilt_deg','travel_mm','lift_mm','rotation_deg','wall_s','plan_sha256','native_sha256'],...db.trials.map(t=>[t.id,t.title,t.kind,t.side,t.motions,outcome(t),t.functional,t.ok,t.duty,t.peak,t.tilt,t.travel,t.rise,t.turn,t.time,t.plan,t.native])]);
}
function route(){
 ++seq;cancel();cancel=()=>{};let [q,id]=location.hash.slice(1).split('/');
 if(!Object.hasOwn(pages,q))q='pour';
 document.title=pages[q]+' · OminiLab';
 if($('signOut'))$('signOut').textContent='退出';
 $('nav').innerHTML=Object.entries(pages).map(([k,v])=>'<a href="#'+k+'" '+(k===q?'aria-current="page"':'')+'>'+v+'</a>').join('');
 if(q==='scope')scope();
 else{
  const options=db.films.filter(t=>t.task===q);
  if(!options.length){$('out').innerHTML='<div class="boot">本批次没有此类回放。</div>';return}
  action(options.find(x=>x.id===id)||options[0],options,seq);
 }
 $('stamp').textContent='数据快照　'+db.generated.slice(0,10)+'　'+db.generated.slice(11,16)+' UTC';
}
async function init(){
 if(window.OL_DATA)db=window.OL_DATA;
 else{const resp=await fetch(root+'report.json',{cache:'no-store'});if(!resp.ok)throw new Error('数据未能解密，请刷新并确认访问权限。');db=await resp.json()}
 if(db.schema!==3||!db.films.length)throw new Error('数据格式与页面版本不一致。');
 window.addEventListener('hashchange',route);route();
}
init().catch(e=>{$('out').innerHTML='<div class="boot">'+txt(e.message)+'</div>'});
})();
