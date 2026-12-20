(()=>{
"use strict";
const $=x=>document.getElementById(x),el=(q,root=document)=>root.querySelector(q),all=(q,root=document)=>Array.from(root.querySelectorAll(q));
const root=document.querySelector('meta[name="report-root"]').content;
const pages={pour:'烧杯倒液',cap:'试剂瓶开盖',move:'五指抓放',scope:'总验收'};
const names={gentle:'量筒 · 视觉纠偏与逐指卸载',conical:'锥形瓶 · 直颈五指抓放',shiftCap:'分指调力 · 稳定开盖',jammed:'首次换握 · 丢盖',longer:'调整腕角 · 五指同载不足',heavyOff:'增重漏斗 · 无视觉',stemThree:'增重漏斗 · 三指对照',straight:'平躺 · 直形冷凝管',vol500:'500 mL 容量瓶',coil:'平躺 · 蛇形冷凝管',lower:'平躺 · 球形冷凝管',amberCap:'右手 · 棕色大试剂瓶',miniCap:'左手 · 棕色小试剂瓶',liter:'1 L 容量瓶',short50:'50 mL 烧杯平躺 · 调整后',shortOld:'50 mL 烧杯平躺 · 首试',avoid:'5 cm · 拇指延后收拢',wetTrial3:'37.40 mL · B 杯偏移 5 mm',wetTrial4:'14.96 mL · B 杯偏移 10 mm',wide:'右手量筒 · 偏移 5 cm 在线重规划',higher:'右手量筒 · 偏移 3 cm 加入避碰',stemHeavy:'漏斗增重 30% · 视觉闭环',stemLow:'低摩擦漏斗 · 视觉闭环',stopper:'带塞锥形瓶 · 五指抓放',guarded:'5 cm · 五指开盖与移离阻尼',unsettled:'5 cm · 取下后速度超限',opposite:'5 cm · 同位三指对照',wetB:'22.44 mL · 接收杯偏移 10 mm',largeMatte:'大号试剂瓶 · 右手整瓶抓放',equalFunnel:'漏斗 · 对指平均预载',largeR:'大试剂瓶 · 右手柔性指垫',pairFive:'同瓶位 · 原螺纹五指',pairThree:'同瓶位 · 原螺纹三指',unmarked:'500 mL 量筒 · 无标记视觉对位',threadOpen:'原螺纹 · 食指预载优化',sphereFirm:'原螺纹 · 摩擦变化',spherePull:'原螺纹 · 直拉 2.1 mm',vol250:'250 mL 容量瓶 · 分阶段松手',beak100:'100 mL 玻璃烧杯 · 左手',funnelMesh:'漏斗 · 网格接触与力矩优化',visionNew:'500 mL 量筒 · 实时 RGB',pourFirst:'首轮带液 · 回程碰撞',water:'避障复测 · 原接收位置',aim:'调整落点 · 接收杯预移',opened:'掌心横移 1.1 mm',balanced:'末轮分指预载',five4:'初版五指 · 四次旋拧',arc4:'三指方案 · 独立抓姿',pull44:'三指直拉对照',pull5:'初版五指 · 直拉对照',matchedpull:'同姿态 · 直拉对照',seated:'原球形螺纹 · 接触间隙校准',regrip:'3 cm · 承力恢复后再旋拧',prior:'3 cm · 原始节拍',glassA:'平躺 · 20 mL 玻璃试管',glassB:'平躺 · 50 mL 玻璃试管',plastic:'平躺 · 20 mL 塑料试管',softB:'透明试剂瓶 · 柔性指垫',right5:'透明试剂瓶 · 原指垫',offset6:'500 mL 量筒 · +6° 腕角',offset:'500 mL 量筒 · −3° 腕角',g500pos:'500 mL 量筒 · 位移 3 cm 与偏航 +12°',t20pos:'20 mL 玻璃试管 · 独立摆位 01'};
Object.assign(names,{
 guided50:'B 杯移动 5 cm · 视觉重规划',new30:'B 杯移动 3 cm · 视觉重规划',fixed50:'移动 5 cm · 固定路径对照',wetTrial5:'44.87 mL · 预设杯位',wetTrial6:'29.92 mL · 预设杯位',
 setDown:'旋开小透明瓶并放好盖子',setDownNew:'第二个瓶位 · 松手放盖',touchFour:'小透明瓶 · 调整后',glideCenter:'同位 · 首次纠偏',shiftBefore:'同位 · 调整前',brownSpin:'小棕瓶 · 旋开',amberPull:'小棕瓶 · 直拉对照',bigClear:'大透明瓶 · 旋开',bigBrown:'大棕瓶 · 旋开',amberLoss:'大棕瓶 · 盖子倾斜',
 level50:'500 mL 量筒 · 5 cm 视控',verifiedBlue:'右手 · 大透明试剂瓶',straight50:'直形冷凝管 · 平躺 5 cm',alcohol:'酒精灯 · 右手',alcoholL:'酒精灯 · 左手',funnelBack:'长颈漏斗 · 退回避碰'
});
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
async function mediaBytes(file,token){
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
 return body;
}
let moviePending=null;
function movieBytes(file,token){
 if(moviePending?.token===token&&moviePending.id===file.id)return moviePending.data;
 const work={token,id:file.id,data:mediaBytes(file,token)};
 moviePending=work;
 work.data.then(()=>{if(moviePending===work)moviePending=null},()=>{if(moviePending===work)moviePending=null});
 return work.data;
}
async function video(file,token){
 const body=await movieBytes(file,token);
 if(token!==seq||!body)return;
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
  status=pull||m.contacts===3?m.function:m.strict;
  flag=pull?(m.function?'直拉仍锁合':'直拉对照异常'):m.strict?'五指开盖通过':m.function?(m.contacts===3?'三指开盖通过':'功能通过'):'未通过';
  lead=fmt(pull?m.lift:m.rotate,pull?2:1);unit=pull?'mm':'°';
  note=pull?'直拉结束时的相对抬升':'瓶盖相对瓶身的累计净转角';
  stats=pull?[['相对转角',fmt(m.rotate),'°'],['轴线横距',fmt(m.shift,2),'mm'],['单指峰值',fmt(m.peak,2),'N'],['瓶身偏移',fmt(m.drift,2),'mm']]:[['瓶盖抬升',fmt(m.lift),'mm'],['移离瓶口',fmt(m.shift),'mm'],[m.contacts===3?'旋拧三指同载':'旋拧五垫同载',fmt(m.spin,2),'%'],[m.contacts===3?'移离三指同载':'移离五垫同载',fmt(m.endDuty,2),m.endDuty==null?'':'%'],['单指峰值',fmt(m.peak,2),'N'],['瓶身最大倾角',fmt(m.bottleTilt,2),'°']];
  ins=f.outcome==='PULL_LIFTS_BOTTLE'?'瓶身随直拉动作向上移动超过 1.5 mm，触发停机。瓶盖未分离，完整对照未走完。':pull?'手腕计划上提 '+fmt(m.pullTravel||6.3,2)+' mm，未施加旋转。结束时检查盖与瓶口是否持续接触。该对照不计入开盖次数。':m.strict?'移离后持续握稳。旋拧全段和移离阶段分别达到 95% 同载要求。下方列出每次旋拧的接触情况。':m.contacts===3?'这条三指方案使用另一组接触位置。可用于对照动作，不能单独证明五指的因果优势。':m.function?'功能开盖完成，但五垫承力或稳定性仍有未达标项。':'末态分离、持稳和载荷需要同时复核。';
  if(m.dock){
   flag=m.dock.passed?'旋开并放盖通过':'放盖未通过';status=m.dock.passed;
   note='移离瓶口时相对瓶身的累计净转角';
   ins='放到桌面的目标误差 '+mm(m.dock.horizontal_error_mm)+'。松手并撤离后，继续观察 '+fmt(m.dock.dwell_ticks/480)+' 秒，水平漂移 '+mm(m.dock.drift_mm)+'。';
  }
 } else {
  if(m.contacts===3)status=m.pairedPass;
  flag=m.contacts===3?(status?'三指对照通过':'三指对照未通过'):status?'完整抓放通过':'未通过';lead=fmt(m.contacts===3?m.activeDuty:m.held,2);unit='%';note=m.contacts===3?'悬停与横移时三个指垫同时承力的时间占比':'悬停与横移时五个指垫同时承力的时间占比';
  stats=[['重力平衡检查',m.supports+' / '+m.tested,''],['单指峰值',fmt(m.peak,2),'N'],['水平搬运',fmt(m.travel),'mm'],['放回误差',fmt(m.landing,2),'mm'],['最大偏角',fmt(m.tilt,2),'°'],['松手末态偏角',fmt(m.end,2),'°']];
  ins=m.contacts===3?'三指对照只要求拇指、食指和中指参与，分别检查另外两个手指的载荷。本次两指峰值为 '+fmt(m.inactive,3)+' N。':f.id==='avoid'?'手臂在线重新规划，拇指在接近阶段再向外张开 0.18 rad，确认对准后渐进收拢。':f.id==='vol500'||f.id==='liter'?'用五个指垫接触瓶颈，放回时以实测支撑力控制松指。':f.id==='amberCap'||f.id==='miniCap'||f.id==='largeMatte'?'瓶盖与瓶身属于同一个刚体。按原网格重绘为不透明检视材质，便于确认手指前后关系。这一试次只评抓放。':m.live?'右手根据本次 RGB 图像中的物体和手腕标记重新定位。最后一帧的相对误差 '+fmt(m.live.last_error_mm,3)+' mm。随后由五指接触反馈控制。':f.id==='funnelMesh'?'拟合漏斗真实网格，联合调整六轴手腕与手指。按触点法向分配各指预载，使用被动柔性指垫。':f.id==='vol250'?'参考上次放回的误差固定手腕补偿量，落桌后分阶段松指。物体目标位置保持不变。':f.id.startsWith('offset')?'物体实际偏移 (−6, +4) mm。腕部命令采用存档 RGB 观测重新计算，本次未重新拍摄定位帧。':f.id==='softB'?'本次在原碰撞形状和摩擦系数上使用被动柔性指垫，刚度 14 kN/m，阻尼 5.8 N·s/m。':m.pose==='平躺'?'器材平放，偏角相对其初始方向计算。放手后连续观察 '+fmt(m.observed/480,2)+' 秒，未评估更长时间的滚动。' :(f.soft?'按实测接触力调节柔性指垫。':'保持原指垫模型。')+'完成提起、悬停、横移和撤手后，再检查桌面承托和终态速度。';
 }
 if(f.id==='gentle')ins='同一量筒、同一 3 cm 摆位。搬运后由相机测量口沿偏移并调整腕角，落桌后随接触力逐步张开手指。下方可查 480 步卸载数据。';
 if(f.id==='conical')ins='拇指、食指和中指移到直颈段，无名指和小指沿下方瓶壁支撑。单次通过后，另以 3 cm 和 5 cm 各十个位姿检验。';
 if(['amberCap','miniCap'].includes(f.id))ins='保持瓶盖闭合，五指抓取瓶身。两路回放沿用资产原网格，改用不透明的棕色瓶身和蓝盖，便于查看指尖遮挡。';
 if(f.id==='equalFunnel')ins='保持相同抓姿，四根对指平均分配预载。搬运时漏斗倾斜，松手后落位超限。';
 if(['largeR','largeMatte'].includes(f.id))ins='使用右手专属参考抓姿和柔性指垫。抓取完整的带盖试剂瓶，瓶盖在这个抓放试验中不单独转动。';
 if(f.id==='largeMatte')ins+=' 为看清瓶盖，这段复核录像将瓶身和盖子的表面改为不透明，网格和实测位姿保留。';
 if(f.id==='pairThree')ins='用拇指、中指、无名指旋转瓶盖。上提时丢失接触，未完成移离。下表可切换到同瓶位的五指试验。';
 if(f.id==='pairFive')ins='与三指对照使用同一瓶位、腕部路径和总预载。五指完成旋开、提起、移离和末段握持。';
 if(f.id==='guarded')ins='取下后限制手指继续收紧，移离后静置 180 步。末段峰速 '+fmt(m.obsPeak,2)+' mm/s，通过 20 mm/s 的速度检查。';
 if(f.id==='unsettled')ins='已提起并移开瓶盖，末段峰速达到 '+fmt(m.obsPeak,2)+' mm/s。因超出 20 mm/s 的上限，整次未通过。';
 if(f.id==='opposite')ins='同一瓶位和总预载，三指完成开盖。三指共载率只统计拇指、中指与无名指。';
 if(f.id==='guided50')ins='B 杯偏移 5 cm。相机两次重新定位，A 杯回正后已放回并松手。最终两杯外没有粒子。';
 if(f.id==='fixed50')ins='B 杯偏移 5 cm，手腕沿用原瞄准路径。虽然 A 杯已放回，最终仍有 '+m.escaped+' 个粒子在两杯外，接收率不达标。';
 if(f.id==='wetTrial3')ins='预登记第 3 组，B 杯纵向偏移 −5 mm。按冻结计划复跑，最初的 GPU 初始化错误单独记录。蓝色粒子追踪到放回结束。';
 if(f.id==='wetTrial4')ins='预登记第 4 组，B 杯沿 X、Y 方向偏移 +6、+8 mm。初始液量按粒子体积折算，接收杯保持自由动态。';
 if(f.id==='wetB')ins='预先登记的第 2 次倒液，接收杯向横向偏移 8 毫米，纵向偏移 −6 毫米。液量按粒子体积折算。';
 const eye=eyeData(f);
 if(eye?.markless)ins=(eye.method==='stem'?'用俯视相机跟踪漏斗管口，修正接触前的台面滑移。':eye.knots?'前两帧估计量筒位置，用 '+fmt(eye.path_ms,1)+' 毫秒重算 '+eye.knots+' 个七轴路径点。':'从透明量筒口沿定位，七轴编码器提供腕部读数。')+'末次对位残差 '+fmt(eye.rows.at(-1).relative,3)+' 毫米。下方可查看 29 帧相机输入。';
 if(cap&&!pull&&f.id==='threadOpen')ins+=' 额外静态复核中，按较保守的摩擦系数计算，47 次都未能支撑瓶盖。';
 return '<aside class="card padded"><div class="row">'+tag(flag,status)+'<span class="muted">单次实测</span></div><div class="headline"><div class="primaryVal">'+lead+'<small>'+unit+'</small></div><p>'+note+'</p></div>'+bar+metrics(stats)+'<p class="callout '+(status?'':'caution')+'">'+txt(ins)+'</p></aside>';
}
const stageName=p=>p.title;
const getName=f=>f.label||names[f.id]||f.name;
function chapters(f){
 const cap=f.task==='cap',m=f.metrics;
 const wanted=cap?(m.pull?['CLOSE','EXTRACT','OBSERVE']:['CLOSE','TWIST','EXTRACT','SEPARATE']):f.task==='pour'?['LIFT','TIP','UNTIP','CARRY','PLACE','OPEN']:['CLOSE','LIFT','AIR_HOLD','CARRY','PLACE','OPEN'];
 if(m.dock)wanted.push('MOVE_OUT','SET_CAP','FREE_CAP','LIFT_EMPTY','AT_REST');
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
 return '<section class="card padded"><div class="row"><h2>关键点简化</h2><div class="buttons" id="phases">'+f.points.map((p,i)=>'<button data-snap="'+i+'">'+(f.phases.find(h=>h.phase===p.phase)?.title||p.phase)+'</button>').join('')+'</div></div><p class="blurb">'+(f.task==='cap'?'旋拧和上提阶段可查看实测指垫接触。这里仅复核由手指独立抗重力的可行性，未计瓶颈支承、螺纹扭矩与加速度。':'')+'在同一帧上切换原始点和保留点。检查重力平衡时逐个尝试移除弱接触，控制器仍然使用五指真实接触。</p><div class="keyline"><div class="buttons"><button data-layer="both">叠加</button><button data-layer="raw">全部接触</button><button data-layer="kept">简化保留</button></div><div class="legend"><span><i style="--clr:#869ca5"></i>原始接触</span><span><i style="--clr:#079671"></i>保留点</span><span>＋ 合成重心</span></div></div><div class="stagephoto" id="photo"></div><div class="row wraprow pointslabel" id="pointnotes"></div><p class="blurb">标记为三维接触点的相机投影，包括被遮挡的背面。重叠的点可能落在同一像素。'+(f.task==='pour'?'额外复算纳入当时仍在杯中的液体质量与重心。':'')+'法向力与力矩平衡为该时刻的静态检验，动态通过还要求完整物理轨迹。</p></section>';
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
  body=table(['轮次','实测转角',m.contacts===3?'三垫同载':'五垫同载','拇指','食指','中指','无名指','小指','最大相对转角'],m.turns.map(t=>['<button class="plainBtn" data-spin="'+t.first+'">第 '+t.phase+' 次 ↗</button>',deg(t.turn),'<span class="'+border(t.duty>=95)+'">'+fmt(t.duty,2)+'%</span>',...t.digits.map((v,k)=>m.active.includes(k+1)?fmt(v,2)+'%':'停用'),deg(t.slip)]));
  lead='指垫载荷达到 0.05 N 视为承力。每轮单独统计，旋拧全段按物理步合并，松开换手位期间不计。'+(m.recontact?.length?'各轮分别追加 '+m.recontact.map(x=>fmt(x.extra/480,2)).join('、')+' 秒恢复承力。':'');
 }else if(f.task==='pour'){
  title='同一批粒子去了哪里';
  body=table(['阶段','A 杯','B 杯','两杯外','仿真时刻'],f.phases.filter(p=>['INITIALIZE','AIR_HOLD','TIP','DRAIN','UNTIP','RETURN','OBSERVE'].includes(p.phase)).map(p=>{
   const s=f.samples.filter(d=>d[1]===p.phase).at(-1);
   return s?['<button class="plainBtn" data-spin="'+s[0]+'">'+p.title+' ↗</button>',...s[4],fmt(s[0]/480,2)+' s']:null;
  }).filter(Boolean));
  lead='每行取该阶段最后一个视频帧。杯外包含还在飞行的粒子。终态数据使用更密集的物理记录。';
 }else if(f.task==='move'){
  title='抓放与指力对照';
  body=table(['回放','手指','单指峰值','同时承力','最大偏角','落点误差','仿真墙钟'],db.films.filter(t=>t.task==='move').map(t=>[row(t),t.metrics.contacts===3?'三指':'五指',fmt(t.metrics.peak,2)+' N',pct(t.metrics.activeDuty??t.metrics.held),deg(t.metrics.tilt),mm(t.metrics.landing),clock(t.metrics.wall_s)]));
  lead='同载率按实际参与的手指计算。每行对应一次仿真。腕角、指垫材料或初始位姿不同的回放分别展示。';
 }
 return title?'<section class="card padded"><h2>'+title+'</h2><p class="blurb">'+lead+'</p>'+body+'</section>':'';
}
function method(f){
 const m=f.metrics;
 if(m.pull)return [['保持瓶身自由','使用同一原始瓶盖和瓶身，均由物理接触约束。'],['只上提','保持抓握状态，手腕不施加旋转。'],['核对锁合','观察瓶身是否随盖抬升，以及盖与螺纹是否保持接触。直拉不计入旋开的成功率。']];
 return f.task==='cap'?[
  ['搜索短盖接触','从左手模型和瓶口几何出发，联合搜索掌心位置、姿态与指关节。原始批次含 60 个不同指数组合的候选，随后筛查手腕可达范围。'],
  ['分次旋拧','以原资产测出的 6.4 mm 螺距规划旋转与轴向进给。手指依据实测力调节闭合量，换位时暂时松开。瓶身可自由移动。'],
  m.dock?['确认分离与落稳','移离瓶口后将盖子搬至目标点，放低并松手。机械臂撤离，再连续观察 720 步。检查桌面接触、落点、倾角、速度与瓶盖到瓶口的距离。']:['检查真正分离','末段需要盖子脱离瓶口，仍与手接触，至少连续 180 步稳住。五指版本另检查旋拧和移离承力率、盖子倾角及掌内相对转角。']
 ]:f.task==='pour'?[
  ['从同手抓姿出发','复用 250 mL 烧杯的左手抓姿，重新求解上方抬升、倾倒、回正及返回。另一只同型号烧杯也由重力和桌面支撑。'],
  ['跟踪实际流动','PhysX PBD 计算粒子与杯壁碰撞。每 16 个物理步及阶段结束时，将粒子转换到两个移动杯体的坐标系内分别计数。'],
  m.camera?['对移动的 B 杯重新瞄准','接近前和悬停时各测一次杯口位置，依据图像重新规划 A 杯轨迹。B 杯在仿真期间可以自由移动。']:f.id==='fixed50'?['固定路径对照','把接收杯放在与视觉实验相同的偏移位置。使用原瞄准轨迹，不根据图像修正。']:['把失败反馈给下一轮','根据回程碰撞调整操作区，再根据上一轮粒子向下穿过杯口平面的分布，预先调整 B 杯位置。运行期间不移动接收杯来追水流。']
 ]:[
  ['按左右手分开规划','从同侧手的原始抓取候选出发，将手腕轨迹重定位到物体当前摆位。左右手有各自的关节轴、拇指方向和机械臂模型。'],
  ['控制五指法向力','以真实碰撞数据做分指预载与过载反馈。悬停和横移阶段，拇指与另外四个末端指垫同时承力的时间占比需达到 95%。'],
  ['验收松手后的结果','全程单指峰值不超过 9.5 N，抬升与运输期间偏角不超过 5°，横移至少 20 mm，终点水平误差不超过 5 mm，并验证桌面承托和脱手。']
 ];
}
function connectLid232(root,trials,meta,nav){
  const box=root.querySelector('.f198'), controls=box.querySelector('.stage198');
  const grid=document.createElement('div'),chart=document.createElement('div'),view=document.createElement('div');
  const end=box.querySelector('[data-role=links]');
  grid.className='pair232'; chart.className='curves232'; view.className='view232';
  let node=controls.nextElementSibling;
  while(node && node!==end){const next=node.nextElementSibling;chart.appendChild(node);node=next}
  grid.append(view,chart);box.insertBefore(grid,end);
  view.innerHTML='<video id="vid232" muted playsinline controls controlsList="nodownload" aria-label="当前开盖实测双机位"></video><div class="bar232"><b id="status232"></b><button id="restart232" type="button">从头看</button></div><div id="pos232"></div><div id="pads232" class="pads232"></div>';
  const hint=document.createElement('p');hint.className='hint232';hint.textContent='点击任意受力曲线可定位到最近的录像帧。曲线保留 480 Hz 原始数据，录像每 40 步取一帧。录像时间栏标注了当前画面与所选力数据相差的步数。';end.after(hint);
  const v=view.querySelector('video'),status=view.querySelector('#status232'),where=view.querySelector('#pos232'),pads=view.querySelector('#pads232');
  const phase={INITIALIZE:'静置',APPROACH:'接近',CLOSE:'闭合',PRELOAD:'预载',TWIST:'旋拧',OPEN:'松开',REWIND:'换握',EXTRACT:'提起',SEPARATE:'移离',OBSERVE:'观察'};
  const labels=['原控制','首次纠偏','调整后'],keys=['拇','食','中','无名','小'];
  const manual={idx:-1,piece:-1,tick:-1};
  let progress=false,epoch=0;
  const stamp=(k,source,exact)=>{
    const f=meta[manual.idx],frame=f.samples[k],n=frame[0],delta=exact-n;
    status.textContent=labels[manual.idx]+' · '+(phase[frame[1]]||frame[1])+' · '+(n/480).toFixed(2)+' s';
    where.textContent='画面第 '+n+' 步'+(source==='curve'?' · 与曲线上所选点相差 '+Math.abs(delta)+' 步':' · 2 倍速录像')+'　/　指垫受力 N';
    pads.innerHTML=frame[2].map((x,i)=>'<span>'+keys[i]+'<b class="'+(x>=.05?'good198':'warn198')+'">'+x.toFixed(2)+'</b></span>').join('');
    view.dataset.tick=String(n); view.dataset.kind=source;
  };
  let handle='',pending=null,attachment=-1,dead=false;
  const raw=idx=>{
   if(pending?.idx!==idx)pending={idx,data:movieBytes(meta[idx].file,nav)};
   return pending.data;
  };
  const detach=()=>{
   attachment=-1;v.onpause=null;v.onseeked=null;v.pause();v.removeAttribute('src');v.load();
   if(handle)URL.revokeObjectURL(handle);
   handle='';
  };
  root.drop232=()=>{dead=true;++epoch;pending=null;detach()};
  async function jump(idx,part,tick){
    if(progress)return;
    const seq=++epoch,changed=idx!==manual.idx;
    if(changed)detach();else v.pause();
    manual.idx=idx;manual.piece=part;manual.tick=tick;
    const f=meta[idx],k=Math.min(f.samples.length-1,Math.max(0,Math.round(tick/f.frame_step)));
    const seek=()=>{
      if(seq!==epoch)return;
      v.currentTime=(k+.2)/f.fps;stamp(k,'curve',tick);
      view.dataset.selected=String(tick);view.dataset.trial=String(idx);chart.classList.remove('dim232');
    };
    if(attachment!==idx){
     status.textContent='正在加载并校验录像…';where.textContent='';pads.replaceChildren();
     try{
      const bytes=await raw(idx);
      if(dead||seq!==epoch||!bytes||!root.isConnected)return;
      pending=null;
      handle=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}));
      attachment=idx;v.src=handle;v.onpause=update;v.onseeked=update;
      v.onerror=()=>{if(attachment===idx){status.textContent='录像未能解码，请重试';attachment=-1}};
      v.load();
     }catch(err){if(!dead&&seq===epoch){pending=null;status.textContent=err.message+'　点击下方按钮重试。'}return}
    }
    if(v.readyState>=1)seek();else v.addEventListener('loadedmetadata',seek,{once:true});
  }
  function update(){
    if(dead||attachment!==manual.idx||manual.idx<0||v.readyState<2||v.seeking)return;
    const f=meta[manual.idx],k=Math.min(f.samples.length-1,Math.max(0,Math.floor(v.currentTime*f.fps+1e-5)));
    if(v.paused&&view.dataset.kind==='curve'&&Number(view.dataset.tick)===f.samples[k][0])return;
    const frame=f.samples[k],n=frame[0],pieces=trials[manual.idx].pieces;
    const index=pieces.findIndex(x=>x.samples[0][0]<=n && x.samples.at(-1)[0]>=n);
    progress=true;
    try{
      if(index>=0){
        root.lidSeek232(index,n-pieces[index].samples[0][0]);
        view.dataset.selected=String(n);
      }else view.dataset.selected='';
      chart.classList.toggle('dim232',index<0);
      stamp(k,'movie',n);
    }finally{progress=false}
  }
  const loop=()=>{if(!v.paused&&!v.ended){update();requestAnimationFrame(loop)}};
  v.onplay=()=>{$('play')?.pause();epoch++;view.dataset.kind='movie';loop()};
  v.onseeked=update;v.onpause=update;v.onended=update;
  view.querySelector('#restart232').onclick=()=>{if(attachment!==manual.idx){jump(manual.idx,manual.piece,manual.tick);return}epoch++;view.dataset.kind='movie';v.currentTime=0;v.play().catch(()=>{})};
  return jump;
}

function mountForce198(root, trials, options={}){
 const names=['原控制','首次纠偏','调整后'],steps=['第 1 段','第 2 段','第 3 段','第 4 段','移离'];
 const digits=['拇指','食指','中指','无名指','小指'];
 const fmt=(x,n=2)=>Number(x).toFixed(n),pc=x=>fmt(100*x)+'%',p=(id)=>root.querySelector('[data-role="'+id+'"]');
 const identity=['未纠偏','首次纠偏','调整后'];
 let trial=options.initial??2,section=2,step=630;
 const summary=i=>{
  const t=trials[i];
  return '<button type="button" class="labRow198" data-control="'+i+'"><span>'+names[i]+'</span><b>'+pc(t.spin)+'</b><span>'+pc(t.exit)+'</span><span>'+fmt(t.peak,3)+' N</span><strong class="'+(t.strict?'good198':'warn198')+'">'+(t.strict?'通过':'未通过')+'</strong></button>';
 };
 root.innerHTML='<div class="f198"><div class="fl198"><div><small>左手　/　3 cm 的 2 号位　/　480 Hz</small><h2>换握后的五指受力</h2></div><button type="button" data-role="download">下载三次测力数据</button></div>'+
 '<p>三次都取下了瓶盖。前两次在旋拧时未能持续用上五指。下表按同一瓶位调试，计作一个位置。</p>'+
 '<div class="head198"><span>选择试次</span><span>旋拧同载</span><span>移离同载</span><span>单指峰值</span><span>五指验收</span></div>'+[0,1,2].map(summary).join('')+
 '<div class="note198" data-role="why"></div><div class="stage198">'+steps.map((v,i)=>'<button type="button" data-stage="'+i+'">'+v+'<b></b></button>').join('')+'</div>'+
 '<div class="fl198"><h3 data-role="subtitle"></h3><span data-role="lost"></span></div>'+
 '<div class="tracks198" data-role="track"></div><div class="axis198"><span>段首</span><span>浅红表示指垫受力低于 0.05 N</span><span>段末</span></div>'+
 '<label class="r198"><span data-role="tick"></span><input aria-label="按物理步查看各指受力" data-role="slide" type="range" min="0" step="1"></label>'+
 '<div class="fl198"><span data-role="pose"></span><button type="button" data-role="next">下一次失载</button></div><div data-role="links"></div>'+
 '<details><summary>查看三次换握的测量、指令与编码器误差</summary><div data-role="changes"></div></details>'+
 '<details><summary>验收口径与原始记录</summary><p>每次共旋拧 4 段，各 1,320 步。五个指垫在同一步都达到 0.05 N 时记作同载。按 5,280 步合并判断旋拧同载，移离与保持另计 940 步。两项各需至少 95%，还要通过分离、持盖、力和瓶身运动等物理检查。盖子最大倾角和相对手掌滑转均须不超过 5°。改进后第 2、3 段单独看仍略低于 95%。单指峰值按全程同一指各节合力统计。</p>'+
 '<p>空试剂瓶。瓶身和盖子保持为两个独立、受重力作用的刚体。保留球形螺纹碰撞体，校准初始接触间隙。未使用手部绑定、焊接或外力托举。输入为仿真指尖的接触点、法线和受力。纠偏使用平面圆拟合，这是针对该圆盖的算法。三次都从相同的位置与路径计划出发，来自 Isaac Sim 4.5 原生 CPU PhysX，使用 TGS 求解器。</p><div data-role="receipt"></div></details></div>';
 const download=()=>{
  const table=['control,stage,tick,thumb_N,index_N,middle_N,ring_N,little_N,contact_mask,turn_deg,cap_tilt_deg,palm_slip_deg,native_sha256'];
  trials.forEach((t,k)=>t.pieces.forEach((part,i)=>part.samples.forEach(([n,mask,...row])=>table.push([['fixed','tactile','retimed'][k],i<4?'turn_'+(i+1):'exit',n,...row.slice(0,5),mask,...row.slice(5),t.native].join(',')))));
  const url=URL.createObjectURL(new Blob([table.join('\r\n')],{type:'text/csv'})),a=document.createElement('a');
  a.href=url;a.download='OminiLab-lid-30mm-02.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),800);
 };
 p('download').onclick=download;
 function select(){
  const t=trials[trial],v=t.tactile;
  root.querySelectorAll('[data-control]').forEach((x,i)=>x.setAttribute('aria-pressed',i===trial));
  root.querySelectorAll('[data-stage]').forEach((x,i)=>{x.setAttribute('aria-pressed',i===section);x.querySelector('b').textContent=pc(t.pieces[i].full)});
  p('why').textContent=[
   '第 3、4 段没有一步达到五指同载。保留其他手指的抓力，最终仍旋开并移走了瓶盖。',
   '以第一段末的指垫接触中心为参照，在重新握紧之前平移手腕。第 3 段同载恢复到 '+pc(trials[1].pieces[2].full)+'，移离全程五指承力。',
   '根据小指受力和闭合量调整下一次抓点。将纠偏增益从 0.80 调到 0.78，手腕位移上限从 2.8 降至 2.6 mm，同时调整旋拧的速度曲线。第 3 段同载增至 '+pc(trials[2].pieces[2].full)+'。'
  ][trial];
  const phase=t.pieces[section],records=phase.samples,n=records.length;
  p('changes').innerHTML=!v?'<p>这次没有按接触中心修正手腕。请选择后两次查看输入与输出。</p>':
   '<p>每次旋拧结束前取 96 步指垫接触位置，每指只贡献一个加权中心。用至少三根手指估计盖心，第一段末建立参考。之后仅在盖心估计可靠且小指有失载风险时更新腕部目标。</p>'+
   v.rewinds.map(z=>!z.center?'<p><b>第 '+z.cycle+' 次换握</b>　末端 96 步未获得符合样本量和离散度要求的盖心估计。腕部保持上次目标 ('+z.after.map(x=>fmt(x)).join(', ')+') mm。</p>':'<p><b>第 '+z.cycle+' 次换握</b>　有效 '+z.center.samples+' / 96 步。估计盖心相对初始计划为 ('+z.center.median_mm.map(x=>fmt(x)).join(', ')+') mm，位置离散度 P90 为 '+fmt(z.center.p90_mm,3)+' mm。小指末 48 步平均受力 '+fmt(z.n5,3)+' N。'+(z.alert?'触发纠偏':'维持原位')+'，腕部累计目标位移 ('+z.after.map(x=>fmt(x)).join(', ')+') mm。</p>').join('')+
   '<p>独立复算 '+v.frames+' 步接触观测和 '+v.command_count.toLocaleString('zh-CN')+' 步有效修正。重算命令与记录的最大差值 '+v.command_rad.toExponential(2)+' rad。编码器反馈和指令的最大关节差 '+fmt(v.observed_rad*180/Math.PI,3)+'°。线性化逆解的位置误差最高 '+fmt(v.linearized_mm,3)+' mm。峰值指令速度 '+fmt(v.rate_peak_rad_s,3)+' rad/s。</p>';
  p('receipt').innerHTML='<p>当前试次共转动 '+fmt(t.angle)+'°，相对抬升 '+fmt(t.rise)+' mm，末端横向距离 '+fmt(t.gap)+' mm。最大盖倾角 '+fmt(t.tip)+'°，最大相对滑转 '+fmt(t.slip)+'°。仿真运行耗时 '+fmt(t.time,1)+' 秒。</p><p>初始路径 SHA-256<code>'+t.plan+'</code>结果 SHA-256<code>'+t.native+'</code></p>';
  p('links').innerHTML=options.link?options.link(trial,t):'';
  p('slide').max=n-1;step=Math.min(step,n-1);
  p('subtitle').textContent=identity[trial]+' · '+steps[section]+'的指垫受力';
  p('lost').textContent='最长连续失载 '+fmt(phase.longest/480*1000,1)+' ms';
  const apex=Math.ceil(Math.max(...records.map(v=>Math.max(...v.slice(2,7))))*2)/2;
  p('track').innerHTML=digits.map((d,i)=>{
   let bars='',gap=-1;const width=1000/n;
   for(let k=0;k<=n;k++){
    const clear=k===n||(records[k][1]&(1<<i));
    if(!clear&&gap<0)gap=k;
    if(clear&&gap>=0){bars+='<rect x="'+gap*width+'" width="'+Math.max(1,(k-gap)*width)+'" height="50" fill="#fac9bd"/>';gap=-1}
   }
   const points=records.map((r,k)=>fmt(k*1000/(n-1),2)+','+fmt(47-43*r[i+2]/apex,2)).join(' ');
   return '<div><span>'+d+'</span><div class="spark198"><svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 1000 50">'+bars+'<polyline fill="none" stroke="#087061" stroke-width="1.5" vector-effect="non-scaling-stroke" points="'+points+'"></polyline></svg><i></i></div><b></b></div>';
  }).join('');
  p('track').querySelectorAll('.spark198').forEach(el=>el.onclick=e=>{const rect=el.getBoundingClientRect();step=Math.max(0,Math.min(n-1,Math.round((n-1)*(e.clientX-rect.left)/rect.width)));read()});
  p('next').disabled=phase.longest===0;read();
 }
 function read(){
  const records=trials[trial].pieces[section].samples,r=records[step];
  if(root.lidJump232)root.lidJump232(trial,section,r[0]);
  p('slide').value=step;p('tick').textContent='第 '+r[0].toLocaleString('zh-CN')+' 步　·　段内 '+fmt(step/480,3)+' s';
  p('track').querySelectorAll('i').forEach(v=>v.style.left=(step*100/(records.length-1))+'%');
  p('track').querySelectorAll('b').forEach((v,i)=>{v.textContent=fmt(r[2+i],3)+' N';v.className=r[1]&(1<<i)?'good198':'warn198'});
  p('pose').textContent='转角 '+fmt(r[7])+'°　盖倾角 '+fmt(r[8])+'°　'+(r[1]===31?'五指同载':digits.filter((v,i)=>!(r[1]&(1<<i))).join('、')+'失载');
 }
 p('slide').oninput=e=>{step=Number(e.target.value);read()};
 root.querySelectorAll('[data-control]').forEach((b,i)=>b.onclick=()=>{trial=i;select()});
 root.querySelectorAll('[data-stage]').forEach((b,i)=>b.onclick=()=>{section=i;step=0;select()});
 p('next').onclick=()=>{
  const w=trials[trial].pieces[section].samples;
  for(let k=1;k<=w.length;k++){const j=(k+step)%w.length;if(w[j][1]!==31&&(!j||w[j-1][1]===31)){step=j;break}}
  read()
 };
 root.lidSeek232=(k,n)=>{const refresh=k!==section;section=k;step=n;if(refresh)select();else read()};
 if(options.meta)root.lidJump232=connectLid232(root,trials,options.meta,options.nav);
 select();
}

function capPressure202(f){
 if(f.task!=='cap'||!db.tactile||f.metrics.pull)return '';
 const direct=db.tactile.findIndex(x=>f.native===x.native);
 return '<section class="card padded" id="comparison198"><details'+(direct>=0?' open':'')+'><summary>对比同一瓶位的三次换握控制　·　逐指受力曲线</summary><p class="blurb">'+(direct<0?'下方是另一个 3 cm 瓶位的独立对照。当前回放与本对照分开统计。':'当前回放对应下列第 '+(direct+1)+' 行。')+'</p><div id="scope198"></div></details></section>';
}
function activatePressure202(f){
 const slot=$('scope198');if(!slot)return;
 const drawer=slot.parentElement;
 function load(){
  if(!drawer.open||slot.childElementCount)return;
  const choice=db.tactile.findIndex(t=>t.native===f.native);
  const meta=db.tactile.map(x=>{
   const file=db.films.find(c=>c.native===x.native);
   return file&&{file,samples:file.samples,frame_step:file.metrics.step,fps:file.metrics.fps};
  });
  const enabled=meta.every(item=>item&&(!window.OL_DATA||(!Object.keys(window.OL_FILMS||{}).length&&/^https?:$/.test(location.protocol))||window.OL_FILMS?.[item.file.id]));
  mountForce198(slot,db.tactile,{meta:enabled?meta:null,nav:seq,initial:choice>=0?choice:2,link:(i,t)=>{
   const media=db.films.find(c=>c.native===t.native);
   return media&&media.id!==f.id?'<p><a class="plainBtn" href="#cap/'+txt(media.id)+'">看这次试验的双机位录像 ↗</a></p>':'';
  }});

 }
 drawer.ontoggle=()=>{if(drawer.open)load();else $('vid232')?.pause()};load();
}
function proof(f){
 const m=f.metrics;
 const rule=f.task==='cap'?'该任务使用资产库中瓶身和盖子分体的空瓶版本。'+(m.thread==='helix'?'原始球形螺纹碰撞体初始互穿。本组按原中心线重建螺旋碰撞面，校正盖内顶间隙。结果只适用于这个物理模型。':m.thread==='seated'?'保留原始球形螺纹、内顶网格和全部 '+(m.shapeCount||448)+' 个碰撞体。螺纹和盖内顶接触静止偏移量分别为 −0.49 和 −1.20 mm，内部静摩擦系数为 '+fmt(m.contactSettings.thread_mu,2)+'。'+(m.original?'逐项核对 '+m.original.vertices.toLocaleString('zh-CN')+' 个顶点、面片拓扑、碰撞类型和局部变换。':'')+'':'保留原资产的球形螺纹碰撞体。')+'渲染中调整瓶盖、瓶身的检查材质，并增加橙色转角标记。五指要求旋拧和移离均达到 95% 同载，盖子最大倾角与掌内相对转角各不超过 5°。':f.task==='pour'?'两杯内区取半径 33 mm、轴向 2 至 95 mm。初始 '+m.water+' 个粒子约等效 '+fmt(m.vol,3)+' mL，按初始粒子格体积换算，未做实物量具标定。末次盘点在物理步 '+m.lastCountTick+'。静态承力附加复算含液体后的重心最大变化 '+mm(m.maxCom)+'，通过 '+m.loaded+' / '+m.checks+' 个记录时刻。':'重力平衡在预载末段、悬停和横移分别检查 10、12、38 次。手指直接承载物体，关键点仅用于复核。没有附着、吸附或跟随约束。';
 return '<section class="card padded"><h2>这条动作是怎么生成的</h2>'+blocks(method(f))+'</section><details><summary>物理模型、耗时与复核依据</summary><p>'+txt(rule)+'</p><p>仿真采用 Isaac Sim '+txt(f.sim)+' · '+txt(f.physics)+' / '+txt(f.solver)+'，每秒 480 步。受控机械臂与手合计 18 个关节。物体质量为 '+f.bodies.map(q=>fmt(q.mass_g,2)+' g').join('、')+'。'+(f.soft?'本条使用柔性指垫，刚度 '+f.soft[0]+' N/m，阻尼 '+f.soft[1]+' N·s/m。':(f.requestedPad?'原生执行记录为原指垫。配置中的柔性参数没有加载。':'保留原指垫。'))+(f.visibleLid?' 回放逐帧检查了 '+f.visibleLid.frames+' 组双机位图像，蓝盖最小连续色块分别为 '+f.visibleLid.minimum.join(' 和 ')+' 像素。':'')+'受测物体都是自由动态刚体，无附着关节。</p><p>单次仿真实际耗时 '+clock(m.wall_s)+'，包含启动、场景载入、求解与记录，不含后期渲染。模拟时间为 '+fmt(m.sim_s,2)+' 秒。'+(m.path_s?'本条保存的路径生成耗时 '+fmt(m.path_s,3)+' 秒。':'此条未分开记录路径生成耗时。')+'这些是同手已知器型的复测，不能代表陌生物体从零采样的效率。</p><p>用 Isaac Sim 5.1 RTX 重渲染同一条物理轨迹，只为观看调整机位、遮挡和材质。共核对 '+f.recordedFrames+' 组场景矩阵，与物理记录的最大差异为 '+fmt(f.errorMM,5)+' mm 和 '+fmt(f.errorDeg,4)+'°。影片按 '+m.speed+' 倍模拟速度播放，最后的定格不计入通过时间。</p><p class="hash">计划 SHA-256　'+f.plan+'<br>物理结果 SHA-256　'+f.native+'<br>录像 SHA-256　'+f.hash+'</p></details>';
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
 const liquid=f.task==='pour',original=f.metrics.thread==='seated',restore=['prior','regrip'].includes(f.id);
 const ids=liquid?['pourFirst','water','aim']:original?['seated','threadOpen','sphereFirm']:restore?['prior','regrip']:['five4','opened','balanced'];
 const films=ids.map(id=>db.films.find(v=>v.id===id)).filter(Boolean);
 if(films.length<2)return '';
 const lines=films.map(v=>{
  const m=v.metrics;
  const name='<button class="plainBtn" data-video="'+v.id+'"'+(f.id===v.id?' aria-current="true"':'')+'>'+txt(getName(v))+' ↗</button>';
  const status=tag(m.strict?'通过':m.function?'已开盖 · 稳定性未达标':'未通过',m.strict);
  return liquid?[name,status,exactPct(m.transfer),m.escaped+' 个',m.strict?mm(m.landing):'未放回',stamp(m.wall_s)]:
   [name,status,exactPct(m.spin),exactPct(m.turns.at(-1)?.duty),deg(m.bodyYaw),fmt(m.peak,2)+' N',stamp(m.wall_s)];
 });
 return '<section class="card padded"><h2>'+ (liquid?'避障和落点修正的效果':original?'保留原始螺纹的开发对照':restore?'同一位置的接触恢复对照':'同一瓶位的五指调整')+'</h2><p class="blurb">'+(liquid?'每次均从同一左手抓姿出发。接收量、回程避障和松手验收分别核对。':original?'每行对应一次物理验证。不同控制与摩擦参数分开看，结果不计入下方的预登记批次。':restore?'两条轨迹起点相同。接触反馈版在旋拧前检查五指是否稳定承力，接触不足时延长预载。':'首次修正将掌心横移 1.1 mm，下一步重新分配末次旋拧时各指的预载。表内为开发过程中的单次试验。')+'</p>'+table(liquid?['切换回放','全程','接收率','两杯外','放回误差','仿真墙钟']:['切换回放','全程','旋拧五垫同载','末轮同载','瓶身最大自转','单指峰值','仿真墙钟'],lines)+'</section>';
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
   invalidWater()+'<details><summary>查看液量、偏移和逐次结果</summary>'+table(['试次','初始 mL','B 杯 Δx，Δy (mm)','全程','接收率','杯外','同载','载荷复核','放回误差','墙钟'],body)+'<p>接收率按粒子数核算。最后连续 12 次盘点均须达到 80%，末次在两杯外的粒子不超过 5%。还需满足五指同载、载荷复算、避障、回正、放回和松手要求。待复核与运行故障单列。</p></details></section>';
 }
 const set=ready===3?db.retained:ready===2?db.calibratedSet:ready?db.readySet:db.lidSet;
 const sample=set.cases,paired=sample.filter(v=>['done','IK'].includes(v.five.state)&&['done','IK'].includes(v.three.state));
 const summary=[30,50].map(rad=>{
  const pairs=paired.filter(v=>v.r===rad),n=pairs.length,five=pairs.map(v=>v.five),three=pairs.map(v=>v.three);
  return [rad/10+' cm',n+' / 10',sampleRate(ns(five,'ok'),n),sampleRate(ns(three,'ok'),n),sampleRate(ns(five,'five'),n),pairs.filter(v=>v.five.ok&&!v.three.ok).length+' / '+pairs.filter(v=>!v.five.ok&&v.three.ok).length];
 });
 const rows=sample.map(v=>{
  const h=v.five,l=v.three;
  return [v.r/10+' cm · '+String(v.n).padStart(2,'0'),deg(v.az),deg(v.yaw),trialTag(h),trialTag(l),exactPct(h.duty),exactPct(h.leave),h.state==='done'?tag(h.five?'通过':'未通过',h.five):'—',deg(h.bodyYaw),deg(l.bodyYaw),fmt(v.solve,2)+' s'];
 });
 const title=ready===3?'原螺纹 · 新瓶位与分指调力':ready===2?'保留原螺纹 · 调速与分指反馈':ready?'新瓶位复测 · 按接触状态启动旋拧':'同一瓶位，五指与三指';
 const extra=ready===3?'每档预先固定 10 个新位置。五指版在第一轮把 0.115 N 预载转给食指，三指版保持同一总预载。两种策略共用手臂轨迹与指垫材料。逆解失败同时记作两种方法失败。只统计两种手势均有结论的同位对照。':ready===2?'每个瓶位预选可达且关节余量较大的手腕路径。每次旋拧 96°，关节指令速度上限 2.35 rad/s。旋拧前按各指垫实测压力等待，最多增加 2 秒。螺纹接触间隙、盖内顶偏移与原螺纹开发组一致，内部静摩擦系数 0.26。一个 5 cm 位置在规划时无解，计入两组失败。':ready?'每轮预载结束时，若任一主动指垫未持续承力，则等待恢复，最多增加 1.50 秒。使用新瓶位和新工作区中心。两批结果分开看。':'本批使用固定时长的预载。';
 return '<section class="card padded" id="'+(ready===3?'newTorque':ready===2?'limited':ready?'regulated':'prospective')+'"><div class="row"><h2>'+title+'</h2>'+download(ready===3?'newTorqueCSV':ready===2?'limitsExport':ready?'readyExport':'registered','开盖试次')+'</div><p class="blurb">已判定 '+paired.length+' / '+sample.length+' 对。'+extra+'两种方案使用相同的瓶位、腕部路径和总目标预载。三指使用拇指、中指、无名指。功能验收同时检查分离和持稳，五指另查指垫承力与角度。</p>'+
  table(['偏移','成对完成','五指功能','三指功能','五指严格通过','仅五指通过 / 仅三指通过'],summary)+
  '<details><summary>逐瓶位查阅接触、旋转与失败原因</summary>'+table(['试次','位置方位','腕部偏航变化','五指功能','三指功能','旋拧同载','移离同载','五指严格','五指瓶身自转','三指瓶身自转','轨迹求解'],rows)+'<p>同载按指垫法向接触力均达到 0.05 N 的物理步占比计算。旋拧和移离各需至少 95%，瓶盖相对瓶身倾角及旋拧时掌内转角上限均为 5°。未成对的试次只在明细展示。三指的独立优化抓姿另看回放。</p></details></section>';
}
function wireExperiments(f,ready=false){
 const key=ready===3?'newTorqueCSV':ready===2?'limitsExport':ready?'readyExport':'registered';
 if(!$(key))return;
 const set=ready===3?db.retained:ready===2?db.calibratedSet:ready?db.readySet:db.lidSet;
 $(key).onclick=()=>{
  if(f.task==='pour')csv('ominilab-liquid.csv',[['id','volume_ml','B_dx_mm','B_dy_mm','state','accepted','end','issues','transfer_pct','A','B','outside','total','tip_deg','contact_pct','peak_N','slip_mm','landing_mm','static_ok','static_n','wall_s','physics_s','plan_sha256','native_sha256','registration_sha256'],...db.pourSet.cases.map(v=>{
   const x=v.trial;return [v.id,v.ml,v.dx,v.dy,x.state,x.state==='done'?x.ok:null,x.end,x.issues?.join('|'),x.received,x.a,x.b,x.outside,x.count,x.tip,x.duty,x.peak,x.slip,x.landing,x.com,x.samples,x.wall,x.sim_s,x.plan,x.native,db.pourSet.frozen];
  })]);
  else csv(ready===3?'ominilab-cap-load-shift.csv':ready===2?'ominilab-cap-matched-original.csv':ready?'ominilab-cap-feedback.csv':'ominilab-cap-pairs.csv',[['id','offset_mm','azimuth_deg','wrist_delta_deg','x_mm','y_mm','arm_s','commanded_digits','state','functional','five_strict','end','issues','rotation_deg','rise_mm','offset_from_neck_mm','bottle_drift_mm','bottle_tilt_deg','bottle_yaw_deg','lid_tilt_deg','slip_deg','peak_N','active_spin_pct','active_leave_pct','round_pct','wall_s','physics_s','plan_sha256','native_sha256','registration_sha256'],...set.cases.flatMap(v=>[5,3].map(n=>{
   const x=n===5?v.five:v.three;return [v.id,v.r,v.az,v.yaw,...v.xy,v.solve,n,x.state,x.ok,n===5?x.five:null,x.end,x.issues?.join('|'),x.turn,x.height,x.shift,x.drift,x.body,x.bodyYaw,x.tilt,x.slipDeg,x.peak,x.duty,x.leave,x.cycles?.join('|'),x.wall,x.sim_s,x.plan,x.native,set.frozen];
  }))]);
 };
}
function capEvidence(f){
 if(f.task!=='cap'||!db.matched)return '';
 const same=db.matched,proof=same[0],root=f.metrics.thread==='seated';
 const title=v=>v.name==='turn'?'四次旋拧':('直拉 '+fmt(v.cmd,2)+' mm');
 const line=v=>{
  const id=v.name==='turn'?'threadOpen':v.name==='short'?'spherePull':'';
  const label=id&&db.films.some(q=>q.id===id)?'<button class="plainBtn" data-video="'+id+'">'+title(v)+' ↗</button>':title(v);
  return [label,v.name==='turn'?'移离瓶口':v.ok?'瓶盖仍锁合':v.outcome==='PULL_LIFTS_BOTTLE'?'带起瓶身，停机':'对照未完成',deg(v.turn),mm(v.rise),mm(v.bottle),fmt(v.peak,2)+' N'];
 };
 const reason='<p class="blurb">同一左手、同一抓姿、同一工作台和接触参数。接近到预载的前 '+proof.prefix+' 步逐步一致，之后分成三条轨迹。两次直拉只用于检查螺纹是否锁合。</p>';
 return '<details class="pairProof"'+(root?' open':'')+'><summary>不拧盖子，直接上提会怎样</summary>'+reason+table(['动作','结果','盖相对转角','盖末态抬升','瓶身最大上移','单指峰值'],same.map(line))+'<p class="hash">预载前缀 SHA-256　'+proof.trace+'</p></details>';
}
function sphereTrial(){
 const data=db.sphereSet.cases;
 function rateRow(r){
  const group=data.filter(v=>v.r===r),resolved=group.map(v=>v.trial).filter(v=>v.state==='done'),n=resolved.length;
  return [r/10+' cm',n+' / 10',sampleRate(ns(resolved,'ok'),n),sampleRate(ns(resolved,'five'),n),n===10?(ns(resolved,'five')>=8?tag('达标'):tag('未达标',false)):'待测完'];
 }
 const detail=data.map(v=>{
  const t=v.trial;
  return [v.r/10+' cm · '+String(v.n).padStart(2,'0'),deg(v.az),deg(v.yaw),trialTag(t),t.state==='done'?tag(t.five?'通过':'未通过',t.five):'—',exactPct(t.duty),exactPct(t.leave),deg(t.turn),mm(t.height),deg(t.tilt),deg(t.slipDeg),t.peak==null?'—':fmt(t.peak,2)+' N',stamp(t.wall)];
 });
 return '<section class="card padded" id="sourceThreads"><div class="row"><h2>保留原螺纹几何的偏移试验</h2>'+download('sphereExport','开盖试次')+'</div><p class="blurb">保留 448 个原始碰撞体，校准接触间隙与摩擦，沿用接触反馈组的 20 个位置。只测五指，按两个半径分别计分。校准组的结果单独报告。</p>'+
 table(['偏移','物理复核','开盖并持稳','五指严格通过','目标 8/10'],[30,50].map(rateRow))+
 '<details><summary>每个瓶位的旋拧与持稳</summary>'+table(['瓶位','位置方位','腕部偏航变化','功能','五指','旋拧同载','移离同载','相对转角','盖抬升','最大盖倾角','掌内转角','单指峰值','墙钟'],detail)+'<p class="hash">冻结清单 SHA-256　'+db.sphereSet.frozen+'</p></details></section>';
}
function speedReview(){
 const cases=db.lab.rate;
 const line=t=>t?(t.ok?(t.five?'五指通过':'已开盖'):'未开盖')+' · '+fmt(t.peak,2)+' N':'待复核';
 const rows=cases.map(r=>[r.model==='caps50'?'原螺纹':'重建螺纹',r.target.slice(4).replace('_',' mm · '),r.model.endsWith('tri')?'三指':'五指',fmt(r.baseline,2)+' → '+fmt(r.after,2),line(r.beforeTrial),line(r.afterTrial),r.model.endsWith('tri')?'—':exactPct(r.afterTrial?.spin)]);
 return '<section class="card padded" id="retiming"><h2>同一路径，调整各段速度</h2><p class="blurb">部分关节跟不上旋拧指令，腕部偏移，指力突然升高。这里按关节速度上限重新分配旋拧与换位时间，接触模型、抓姿和判据保持不变。仅用于复查失效机制，不并入独立验收。</p>'+table(['碰撞模型','偏移 · 编号','手指','指令峰值 rad/s','原动作与峰值','重新分配后','新五指同载'],rows)+'</section>';
}
function showUnload174(r){
 if(r.interrupted){
 const note=document.createElement('p');
 note.className='blurb';
 note.textContent='本次在下降阶段检测到单指峰值 '+fmt(r.peak,2)+' N，超过 9.5 N 限制，控制器提前停止。未执行放松和撤手，按失败计。';
 document.getElementById('readback153').append(note);return;
 }
 if(!r.force)return;
 const block=document.createElement('div');block.id='release174';
 const trace=r.force,labels=['拇指','食指','中指','无名指','小指'];
 const colors=['#00715e','#b05220','#5560bd','#a24272','#3773a5'];
 const groups=[['接近对位',r.baseline],['增加落桌前纠偏',r.servo],['再加五指逐步卸载',r]].filter(v=>v[1]);
 const rows=groups.map(([label,v])=>[label,mm(v.landing),v.obs==null?'—':v.obs+' / 120',v.speed==null?'—':fmt(v.speed,2),v.success?'通过':'未通过']);
 block.innerHTML='<h3>松手时，哪根手指还在用力</h3>'+table(['本次摆位的三种控制','落点误差','松手后已观测步数','观测期峰速 (mm/s)','结论'],rows)+
 '<p class="blurb">每种方式在同一摆位各运行一次。接近对位使用原始相机记录，末段纠偏和卸载分别在新试次重新观测。完整验收需连续 120 步无手指接触，量筒速度不超过 20 mm/s。中途停止的试次不补齐剩余观测。</p>'+
 '<div class="row ctlActions"><strong>卸载 1 秒内的五指受力</strong><button id="save174" type="button">下载 480 步数据</button></div>'+
 '<svg id="plot174" viewBox="0 0 673 239" role="img" aria-label="触桌后各指载荷随时间变化。实线是经过滤波的接触力，虚线是目标力。"></svg>'+
 '<label class="row ctlRail"><span id="moment174"></span><input id="seek174" type="range" min="0" max="479" value="0" step="1" aria-label="查看每步五指受力"></label>'+
 '<div class="tips174" id="tips174"></div><p class="blurb">实线为本步下发指令前的实测接触力经低通滤波后的值，虚线为逐步下降的目标力。每 4 步修正一次，逐指限制开指量，避免单指突然推动量筒。已复算 '+r.proof.count+' 步指令，最大差值 '+Number(r.proof.command).toExponential(1)+' rad。</p>';
 document.getElementById('readback153').appendChild(block);
 const peak=Math.max(2,Math.ceil(Math.max(...trace.flatMap(x=>x.slice(1,11)))/2)*2);
 const x=t=>43+t*597/479,y=f=>198-180*f/peak;
 let svg='';
 for(let i=0;i<=4;i++){
  const Y=y(i*peak/4),X=x(479*i/4);
  svg+='<path d="M43 '+Y+' H640" stroke="#d5dfe4" stroke-width="1"/><text x="34" y="'+(Y+4)+'" text-anchor="end">'+fmt(peak*i/4,1)+'</text><text x="'+X+'" y="221" text-anchor="middle">'+(250*i)+'</text>';
 }
 svg+='<text x="48" y="14">N</text><text x="625" y="186">ms</text>';
 for(const shift of [5,0])for(let d=0;d<5;d++){
  const pts=trace.map((q,k)=>x(k).toFixed(2)+','+y(q[1+shift+d]).toFixed(2)).join(' ');
  svg+='<polyline fill="none" stroke="'+colors[d]+'" stroke-width="'+(shift?1.5:2.2)+'" '+(shift?'stroke-dasharray="5 5" opacity=".63"':'')+' points="'+pts+'"/>';
 }
 document.getElementById('plot174').innerHTML=svg+'<g id="pin174"><path stroke="currentColor" stroke-width="1.2" d="M0 14 V199"/>'+colors.map(c=>'<circle r="4" fill="'+c+'" stroke="white"/>').join('')+'</g>';
 function setIndex(i){
  const q=trace[i],g=document.getElementById('pin174');
  g.setAttribute('transform','translate('+x(i)+' 0)');
  g.querySelectorAll('circle').forEach((el,k)=>el.setAttribute('cy',y(q[k+1])));
  document.getElementById('moment174').textContent=fmt(i/480*1000,1)+' ms　·　第 '+q[0]+' 步';
  document.getElementById('tips174').innerHTML=labels.map((f,k)=>'<div><span style="color:'+colors[k]+'">'+f+'</span><b>'+fmt(q[k+1],2)+' N</b><small>目标 '+fmt(q[k+6],2)+'</small></div>').join('');
 }
 document.getElementById('seek174').oninput=e=>setIndex(Number(e.target.value));setIndex(0);
 document.getElementById('save174').onclick=()=>csv('ominilab-'+r.id+'-release-force.csv',[
  ['tick',...['filtered_N','target_N'].flatMap(k=>['thumb','index','middle','ring','little'].map(f=>f+'_'+k)),...Array.from({length:6},(_,i)=>'cmd_'+i+'_rad'),'elapsed_ms','native_sha256'],
  ...trace.map((q,k)=>[...q,k/480*1000,r.native])]);
}

function feedbackRows153(f){
 const groups=db.feedback||{};
 if(f.task==='pour')return groups.receiver||[];
 return f.task==='move'?(groups.returnPose||[]):[];
}
function spatial153(v){return '('+v.map(x=>fmt(x,2)).join(', ')+')'}
function replica153(r){return r.wet?'带液 · '+fmt(r.ml,2)+' mL':r.wet===false?'空杯':'量筒'}
function selector153(r){
 const d=fmt(Math.hypot(...r.setpoint)/10,0)+' cm';
 return r.id.startsWith('view')?d+' · '+Number(r.id.split('_').pop())+' 号位'+(r.interrupted?' · 卸载前超压':r.force?' · 纠偏并卸载':' · 只纠偏'):replica153(r)+' · '+d+(r.camera?' · 视觉':' · 固定路径')+(r.id.endsWith('b')?' 反向':'');
}
function outcome153(r){return r.state==='runtime'?'运行异常':r.state==='waiting'?'待验收':r.success?'通过':'未通过'}
function section153(f){
 const rows=feedbackRows153(f);
 if(!rows.length)return '';
 const isB=f.task==='pour',verified=rows.filter(x=>x.frames?.length);
 const label=isB?'移动 B 杯之后，手腕如何重新瞄准':'量筒落桌前，手腕如何修正倾角';
 const intro=isB?'单独的移位测试。保持 A 杯起点不变，改变 B 杯的位置。初始阶段的 7 帧和悬停 3 帧分别用于定位杯口，两次规划都在物理运行中完成。空杯只验证动作，带液试次另验收流向。':'单独的 500 mL 量筒测试。接近时用 29 帧对位，搬运末段再测 3 帧口沿。中位偏差大于 4.6 mm 时，系统在下降途中逐步修正腕角。“纠偏并卸载”还会在量筒触桌后，用 480 步逐个降低五指受力。';
 const cols=isB?['接收杯位置与控制','B 杯偏移量 x, y (mm)','结果','进入 B 杯','最大倾倒角','B 杯位移','仿真墙钟']:['起始摆位','未纠偏时落点误差','本次落点误差','腕角修正','五指峰值中的最大值','结果'];
 const stats=rows.map(r=>isB?[selector153(r),spatial153(r.setpoint),outcome153(r),r.N==null?'—':r.toB+' / '+r.N,deg(r.tip),mm(r.receiver),r.wall_s?clock(r.wall_s):'—']:[selector153(r),mm(r.baseline?.landing),r.interrupted?'未放回':mm(r.landing),deg(r.rotation),fmt(r.peak,2)+' N',outcome153(r)]);
 const summary=isB?rows.filter(r=>r.wet&&r.state==='done').length+' / '+rows.filter(r=>r.wet).length+' 组带液已复核':rows.length+' 组有原始图像';
 return '<details class="card padded ctl153" id="live153"><summary><b>'+label+'</b><span>'+summary+'</span></summary><p class="blurb">'+intro+'</p>'+
 (verified.length?'<div class="row ctlActions"><label>查看相机记录 <select id="choose153">'+verified.map((r,k)=>'<option value="'+k+'">'+txt(selector153(r))+'</option>').join('')+'</select></label>'+download('csv153','逐帧数据')+'</div><div id="readback153"></div>':'')+
 '<h3>逐次验收</h3>'+table(cols,stats)+'<p class="blurb">'+(isB?'表中 5 cm 的同向对照使用相同的装液量和目标杯位置。先前固定落点的 10 次装液测试另计。':'每种控制在同一摆位各运行一次。相机观测与接触力会变化，单次改善不能证明总体成功率提升。')+'</p></details>';
}
function show153(f){
 const choose=$('choose153');if(!choose)return;
 const data=feedbackRows153(f).filter(v=>v.frames?.length),isB=f.task==='pour';
 const msg=(label,value)=>'<div><small>'+txt(label)+'</small><strong>'+txt(value)+'</strong></div>';
 const load=()=>{
  const r=data[Number(choose.value)],rows=r.frames;
  const parts=isB?r.solves.map((v,i)=>msg((i?'悬停后':'起抓前')+' · '+v.knots+' 个节点',fmt(v.ms,1)+' ms')).join('')+
   msg('最大定位误差',mm(r.worst)):msg('口沿偏移中位数',mm(Math.hypot(...r.drift)))+msg('腕部修正量',deg(r.rotation))+msg(r.rotation?'33 点路径求解':'保持腕角的判断耗时',fmt(r.ik,1)+' ms');
  $('readback153').innerHTML='<div class="sGrid">'+parts+msg('独立复算的关节指令',r.verified+' 步')+'</div>'+
   '<div class="eyeMedia ctlRaw"><img id="image153" alt="物理运行时的俯视和侧视图像"><svg viewBox="0 0 1280 480" aria-hidden="true"><g id="circle153" fill="none" stroke-width="3"><circle stroke="#49ffe1"></circle><path stroke="#ffcb5c" d="M-10 0h20M0 -10v20"/></g></svg></div>'+
   '<div class="ctlRail"><button type="button" id="prev153" aria-label="上一帧">上一帧</button><input type="range" min="0" max="'+(rows.length-1)+'" step="1" id="step153" aria-label="选择闭环图像"><button type="button" id="next153" aria-label="下一帧">下一帧</button><label><input id="lift153" type="checkbox" checked> 提亮显示</label></div>'+
   '<p id="note153" aria-live="polite"></p><p class="blurb">左侧青色圆圈为计算出的口沿，十字标出圆心。右侧是同步侧视图。定位器只读左侧原始 RGB，显示提亮不影响识别。'+
   (isB?'仿真位姿只在试后用于测量误差。悬停时用前后两个物理记录点插值，两个端点与识别值的最大距离为 '+mm(Array.isArray(r.endpoints)?Math.max(...r.endpoints.flat()):r.endpoints)+'。':'旋转补偿只用图像、初始对位和搬运指令。接触力达到阈值后保持手腕，再松手。')+
   ' 全部图像采集用时 '+fmt(rows.reduce((a,x)=>a+x.sensor,0),2)+' 秒，图像处理时间中位数 '+fmt(median(rows.map(x=>x.ms)),2)+' 毫秒。独立复算的关节指令最大差值为 '+Number(r.residual).toExponential(1)+' rad。</p>';
  showUnload174(r);
  let index=0;
  function paint(i){
   index=Math.max(0,Math.min(rows.length-1,i));const x=rows[index];
   $('step153').value=index;$('image153').src='data:image/jpeg;base64,'+x.img;
   $('circle153').setAttribute('transform','translate('+x.uv.join(' ')+')');el('circle',$('circle153')).setAttribute('r',x.r);
   $('note153').textContent=(index+1)+' / '+rows.length+'　'+({INITIALIZE:'起抓前',AIR_HOLD:'悬停',CARRY:'搬运末段'}[x.phase])+' · 第 '+x.tick+' 步　'+(isB?'B 杯位置相对标称值':'口沿相对预期位置')+' '+spatial153(x.xy)+' mm　'+(isB?'误差 '+mm(x.error)+'　':'')+'识别 '+fmt(x.ms,2)+' ms';
   $('prev153').disabled=index===0;$('next153').disabled=index===rows.length-1;
  }
  $('prev153').onclick=()=>paint(index-1);$('next153').onclick=()=>paint(index+1);
  $('step153').oninput=e=>paint(Number(e.target.value));
  const lift=()=>{$('image153').style.filter=$('lift153').checked?'brightness(2.3)':'none'};
  $('lift153').onchange=lift;paint(0);lift();
  $('csv153').onclick=()=>csv('ominilab-'+r.id+'-RGB.csv',[['trial','tick','phase','u_px','v_px','radius_px','dx_mm','dy_mm','error_mm','capture_s','processing_ms','sha256_rgb','sha256_result'],...rows.map(q=>[r.id,q.tick,q.phase,...q.uv,q.r,...q.xy,q.error,q.sensor,q.ms,q.sha,r.native])]);
 };
 const local=data.findIndex(v=>v.native===f.native);
 if(local>=0)choose.value=String(local);
 choose.onchange=load;load();
}

function runPanels(f){
 if(f.task!=='cap')return experiments(f);
 const choices=[['newTorque','新瓶位 · 分指调力'],['limited','原螺纹 · 三指与五指'],['sourceThreads','原螺纹 · 五指'],['regulated','重建螺纹 · 接触反馈'],['prospective','重建螺纹 · 固定节拍'],['retiming','速度对照']];
 return '<div class="panelMenu" role="group" aria-label="选择开盖评测批次">'+choices.map(([key,t])=>'<button type="button" data-batch="'+key+'" aria-controls="'+key+'">'+t+'</button>').join('')+'</div><div id="batches">'+experiments(f,3)+experiments(f,2)+sphereTrial()+experiments(f,true)+experiments(f)+speedReview()+'</div>';
}
function wirePanels(f){
 if(!$('batches'))return;
 const select=k=>{
  for(const block of all('#batches > section'))block.hidden=block.id!==k;
  for(const b of all('[data-batch]'))b.setAttribute('aria-pressed',String(b.dataset.batch===k));
 };
 for(const b of all('[data-batch]'))b.onclick=()=>select(b.dataset.batch);
 select(['jammed','longer','shiftCap'].includes(f.id)?'newTorque':f.metrics.thread==='seated'?'limited':f.metrics.recontact?.length?'regulated':'prospective');
 $('sphereExport').onclick=()=>csv('ominilab-original-thread.csv',[['id','radius_mm','angle_deg','yaw_deg','x_mm','y_mm','solve_s','state','open','five','end','errors','turn_deg','rise_mm','duty_pct','leave_pct','lid_tilt_deg','slip_deg','peak_N','wall_s','plan_sha256','result_sha256'],...db.sphereSet.cases.map(v=>{
  const x=v.trial;return [v.id,v.r,v.az,v.yaw,...v.xy,v.solve,x.state,x.ok,x.five,x.end,x.issues?.join('|'),x.turn,x.height,x.duty,x.leave,x.tilt,x.slipDeg,x.peak,x.wall,x.plan,x.native];
 })]);
}
const assetLabel={Funnel:'玻璃漏斗',glass_beaker_100ml:'100 mL 烧杯',clear_reagent_bottle_large:'透明大试剂瓶',clear_volumetric_flask_250ml:'250 mL 透明容量瓶',clear_volumetric_flask_500ml:'500 mL 透明容量瓶',brown_volumetric_flask_250ml:'250 mL 棕色容量瓶',Erlenmeyer_Flask_With_Stopper:'带塞锥形瓶'};
function sensorWidget(s,solo){
 if(!s)return '';
 const f=s.rows[s.rows.length-1],d=(k,v)=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>';
 const stem=s.method==='stem',target=stem?'漏斗':'量筒';
 const guard=s.method==='guard';
 const note=s.knots?'<p class="blurb"><b>前两帧生成新路径</b>　'+s.knots+' 个七轴关节路径点，用时 '+fmt(s.path_ms,1)+' 毫秒。'+(guard?'同步搜索避碰角度和接触高度，角度变化 '+s.angle+'°，抬高 '+s.height+' 毫米。计划中的工作台最小间隙 '+fmt(s.clearance,2)+' 毫米。':'腕部从同一处出发，根据后续的图像调整接触位置。')+(s.extra_open?' 右手拇指推迟内收，接近时多张开 '+fmt(s.extra_open*180/Math.PI,1)+'°。':'')+'</p>':'';
 const intro=stem?'无标记闭环　·　追踪漏斗管口':s.knots?'无标记闭环　·　在线重规划':s.markless?'无标记闭环　·　口沿定位与腕部纠偏':solo?'校准后的俯视 RGB 与机械臂反馈':'这个抓姿如何用 RGB 对准';
 const grid='<div class="sGrid">'+d('末段连续对位',s.locked+' / 19 帧')+d('最后对位差',fmt(f.relative,3)+' mm')+d('放回位置误差',mm(s.landing))+d('单指峰值力',fmt(s.peak,2)+' N')+'</div>';
 return '<section id="sensor65" class="card padded"><div class="row"><h2>'+intro+'</h2>'+download('eyeCSV','29 帧记录')+'</div>'+note+'<p class="blurb">'+(s.markless?'左侧俯视图用于识别'+(stem?'漏斗管口':'量筒口沿')+'，七个关节的编码器读数用于估计腕部位置。绿色圆圈是复核叠层，可切换查看原始画面。':'紫色是量筒标记，绿色是腕部标记。系统只用俯视图测量两者相对标定位的偏差。')+'右侧为同步侧视图，未输入控制器。每 80 个物理步采一帧，每步更新关节指令。</p>'+
 '<div class="eyeMedia"><img alt="闭环实际观测的双路相机画面" id="eyeRGB">'+(s.markless?'<svg id="rimOverlay" viewBox="0 0 1280 480" aria-hidden="true"><g id="rimOffset" fill="none"><circle id="rimLine" stroke="#4cf4a1" stroke-width="3.2"/><path d="M-12 0H12 M0 -12V12" stroke="black" stroke-width="5"/><path d="M-12 0H12 M0 -12V12" stroke="white" stroke-width="3"/></g></svg>':'')+'<div class="eyeTags"><span>俯视 · 控制输入</span><span>侧视 · 辅助观察</span></div></div>'+
 '<div class="eyeRail"><button type="button" id="eyePlay">播放</button><input id="eyeTime" aria-label="切换相机帧" type="range" min="0" max="'+(s.rows.length-1)+'" step="1" value="0"><span id="eyeCount"></span></div>'+
 '<div class="eyeStep" id="eyePhase"></div>'+(s.markless?'<div class="rimTools"><label><input id="rimSwitch" type="checkbox" checked>显示口沿</label><span id="rimFit"></span></div>':'')+ '<!-- sensor --><div class="eyeVals" id="eyeValues"></div><hr class="eyeRule">'+grid+
 '<p class="blurb">'+target+'初始偏移（'+s.fixture.map(t=>fmt(t,1)).join('，')+'）毫米，实测估计（'+s.est.map(t=>fmt(t,2)).join('，')+'）毫米。接近时的距离包含计划中的手腕运动，从张手对位开始统计误差。对位后，手指根据接触反馈抓放，承重检查通过 '+s.support+'/60，悬停与搬运时'+(s.digits===3?'三指':'五指')+'同时承力 '+fmt(s.hold*100,1)+'%，最大偏角 '+fmt(s.tilt,2)+'°。</p>'+
 '<details><summary>输入、时序与复核</summary><p class="blurb">记录为 480 Hz 动力学试验中的前 4.67 仿真秒。相机频率为每仿真秒 6 帧，播放按仿真时钟。整次物理测试耗时 '+fmt(s.wall,1)+' 秒，其中前段相机请求合计 '+fmt(s.sensor,1)+' 秒。单帧图像处理的中位数为 '+fmt(s.cpu,2)+' 毫秒，第 95 百分位为 '+fmt(s.proc95,2)+' 毫秒。原始 RGB 逐帧校验，界面使用同帧压缩预览。用 RGB、标定'+(s.markless?'与原始编码器读数':'')+'独立重算 '+s.checks+' 个时刻的命令，最大误差小于 10⁻⁹ rad。物体初始偏移只用于设置和评分。'+(s.markless?'已知'+target+'的口径、高度和朝向，当前验证平面位置变化。闭合后改用接触力反馈。这个测试未覆盖未知器型识别和大角度倾斜。':'这项测试使用可见标记和已知高度，未验证通用物体识别。')+'</p><p class="hash">物理记录 SHA-256　'+s.native+'</p><p class="hash" id="eyeHash"></p></details></section>';
}
function activateSensor(s){
 if(!s||!$('sensor65'))return;
 const play=$('eyePlay'),time=$('eyeTime'),phases={INITIALIZE:'静置测量',APPROACH:'手腕接近',REGISTER_OPEN:'张手对位',CLOSE:'开始闭合'};
 let timer=0;
 const pair=a=>a.map(t=>fmt(t,2)).join('，');
 function render(k){
  const a=s.rows[k];time.value=k;
  if(s.markless){
   $('rimOffset').setAttribute('transform','translate('+a.center.join(' ')+')');
   $('rimLine').setAttribute('r',a.diameter/2);
   $('rimFit').textContent='边缘覆盖 '+fmt(a.coverage*100,1)+'%　·　定位用时 '+fmt(a.inference_ms,1)+' ms';
   $('rimSwitch').onchange=e=>$('rimOverlay').style.display=e.target.checked?'':'none';
  }
  $('eyeRGB').src='data:image/jpeg;base64,'+a.img;
  $('eyePhase').textContent=phases[a.phase]+'　·　第 '+a.tick+' 步　·　'+fmt(a.tick/480,2)+' 仿真秒';
  $('eyeCount').textContent=(k+1)+' / '+s.rows.length;
  $('eyeHash').textContent='本帧原始 RGB SHA-256　'+a.rgb;
  $('eyeValues').innerHTML=[['测得物体偏移',pair(a.object_mm)],['测得腕部偏移',pair(a.wrist_mm)],['下步腕部偏移指令',pair(a.command_after_mm)],[k<10?'接近时的相对距离':'相对对位误差',fmt(a.relative,3)]].map(([name,val])=>'<div><small>'+name+' · mm</small><strong>'+val+'</strong></div>').join('');
 }
 function stop(){clearInterval(timer);timer=0;play.textContent='播放'}
 play.onclick=()=>{
  if(timer)return stop();
  if(+time.value===s.rows.length-1)render(0);
  play.textContent='暂停';
  timer=setInterval(()=>{
   if(!play.isConnected||play.closest('details:not([open])'))return stop();
   render(+time.value+1);if(+time.value===s.rows.length-1)stop();
  },1000/6);
 };
 time.oninput=()=>{stop();render(+time.value)};
 $('eyeCSV').onclick=()=>csv(s.markless?'rgb-and-encoders-'+s.method+'.csv':'rgb-simulation-58.csv',[['step','phase','sim_s','object_x_mm','object_y_mm','wrist_x_mm','wrist_y_mm','next_x_mm','next_y_mm','relative_mm','processing_ms','camera_s','rgb_sha256',...(s.markless?['center_u_px','center_v_px','diameter_px','coverage','arm0_rad','arm1_rad','arm2_rad','arm3_rad','arm4_rad','arm5_rad','arm6_rad']:[])],...s.rows.map(a=>[a.tick,a.phase,a.tick/480,...a.object_mm,...a.wrist_mm,...a.command_after_mm,a.relative,a.inference_ms,a.render_s,a.rgb,...(s.markless?[...a.center,a.diameter,a.coverage,...a.enc]:[])])]);
 render(0);
}

function stemPairs(){
 const names={nominal:'基准',heavy:'质量 +30%',light:'质量 −25%',low_mu:'器材摩擦系数 0.40',fast:'搬运用 800 步',very_fast:'搬运用 640 步',shift:'偏移 (+0.30, +0.72) mm',left:'偏移 (−0.65, +0.15) mm',right:'偏移 (+0.65, −0.15) mm',mixed:'增重、降摩擦、偏移和加速'};
 const rows=db.sight?.filter(x=>x.kind==='stem')||[];
 const done=rows.filter(x=>x.state==='done');
 const out=Object.keys(names).map(code=>{
  const a=done.find(x=>x.id===code+'_5'),b=done.find(x=>x.id===code+'_3');
  if(!a||!b)return null;
  const pair=(col,unit)=>[col(a)+unit,col(b)+unit].join(' / ');
  return [names[code],pair(x=>x.success?'通过':'未通过',''),pair(x=>deg(x.tilt),''),pair(x=>fmt(x.slip,3),''),pair(x=>fmt(x.rel,3),''),pair(x=>fmt(x.peak,2),''),pair(x=>fmt(x.land,2),''),pair(x=>exactPct(x.held),'')];
 }).filter(Boolean);
 if(!out.length)return '';
 return '<section class="card padded" id="stemPairs"><h2>同一工况下，漏斗有多稳</h2><p class="blurb">每格先列五指，再列三指。两组用同一左手、腕部路线和总预载，分别读取各自的实时画面与接触力。三指使用拇指、食指和中指，同时检查另两指是否接触。配对结果仅包含两边都已复核的工况。</p>'+table(['工况','验收','最大倾角','手内滑移 mm','相对转角 °','单指峰值 N','落点误差 mm','指垫同载'],out)+'<p class="blurb">最大倾角相对物体初始姿态计算。手内滑移和转角相对手掌计算，覆盖悬停与搬运。每种工况各做一次配对试验，暂不能据此推断同类物体的成功率。</p></section>';
}
function eyeData(f){
 if(f.id==='visionNew')return db.sensor;const d=db.optic?.[f.id];return !d?null:f.metrics.contacts===3?{...d,digits:3,hold:f.metrics.activeDuty/100}:d;
}
function sideBySide(f){
 if(["stemHeavy","stemThree","heavyOff"].includes(f.id))return stemPairs();
 const filmBy=k=>db.films.find(x=>x.id===k);
 const groups=[
  {files:['jammed','longer','shiftCap'],key:'同一瓶位的三次开盖',intro:'先保留失败。第二次调整腕部轨迹，取下瓶盖时五指共同承力的时间仍然不足。第三次在首轮将无名指与小指的部分目标力转给食指，总预载不变。这三次属于开发对照，只代表同一位置。'},
  {files:['pairFive','pairThree'],key:'同一瓶位，五指和三指的差别',intro:'瓶位偏移 3 cm。两种抓法共用腕部路线、指垫材料和总预载。三指只用拇指、中指与无名指。两组均有独立的力反馈，因而松开和再次接触的时刻可能不同。'},
  {files:['guarded','unsettled','opposite'],key:'同一瓶位，取下以后能否握稳',intro:'瓶位偏移 5 cm。两次五指试验在取盖前使用同一控制器。阻尼版在移离时限制手指继续收紧，静置 180 步逐步检查瓶盖速度，要求始终不超过 20 mm/s。另列同腕部路线的三指对照。'},
 ];
 const group=groups.find(q=>q.files.includes(f.id));if(!group)return '';
 const names={jammed:'首次试验',longer:'调整腕角',shiftCap:'重分配预载',pairFive:'五指',pairThree:'三指',guarded:'五指 · 移离阻尼',unsettled:'五指 · 原控制',opposite:'三指 · 同位对照'};
 const rows=group.files.map(filmBy).filter(Boolean).map(q=>{
  const m=q.metrics,k=q.id,link=q===f?'<b>'+names[k]+'　播放中</b>':'<button class="plainBtn" data-video="'+k+'">'+names[k]+' ↗</button>';
  return [link,tag(m.function?'通过':m.obsPeak>20&&m.lift>45?'末段超速':'未通过',m.function),deg(m.rotate),mm(m.lift),exactPct(m.spin),exactPct(m.endDuty),m.obsPeak==null?'—':fmt(m.obsPeak,2),m.contacts===3?'不适用':tag(m.strict?'通过':'未通过',m.strict)];
 });
 if(rows.length<2)return '';
 return '<section class="card padded"><h2>'+group.key+'</h2><p class="blurb">'+group.intro+'</p>'+table(['点选回放','完整开盖','净转角','抬升','旋拧同载','移离同载','末段峰速 mm/s','五指验收'],rows)+'<p class="blurb">同载率按每组实际参与的手指统计。五指验收还检查旋拧和移离各至少 95% 的五指同载率。未进入移离阶段的记录显示为横线。单次对照无法证明一种抓法普遍更好。</p></section>';
}
function visionBoard(){
 const names={thumb:'右手量筒 · 延后拇指闭合',novel:'右手量筒 · 20 个新摆位',rimV:'右手量筒 · 杯口定位复测',rim:'右手量筒 · 8 mm 内',wide:'右手量筒 · 3 与 5 cm',guard:'同位置重测 · 加入避碰',stem:'左手漏斗 · 物性变化'};
 const file={thumb:'avoid',rim:'unmarked',wide:'wide',guard:'higher',stem:'stemHeavy'};
 const rows=db.sight||[];const terms=({nominal:'基准',heavy:'质量 +30%',light:'质量 −25%',low_mu:'器材摩擦系数 0.40',fast:'搬运用 800 步',very_fast:'搬运用 640 步',shift:'偏移 (+0.30, +0.72) mm',left:'偏移 (−0.65, +0.15) mm',right:'偏移 (+0.65, −0.15) mm',mixed:'增重、降摩擦、偏移和加速'});
 if(!rows.length)return '';
 const list=Object.keys(names).flatMap(kind=>[5,3].map(digits=>{
  const group=rows.filter(x=>x.kind===kind&&x.digits===digits);if(!group.length)return '';
  const done=group.filter(x=>x.state==='done'),closed=done.filter(x=>x.locked>=3),passed=done.filter(x=>x.success),k=file[kind];
  const link=digits===5&&db.films.some(f=>f.id===k)?'<a href="#move/'+k+'">双视角与逐帧输入 ↗</a>':'';
  const entries=group.map(x=>{
   const title=x.kind==='stem'?(terms[x.id.replace(/_[35]$/,'')]||x.id):x.xy.map(q=>fmt(q,1)).join('，');
   const state=x.state==='audit'?'待复核':x.state!=='done'?'待验收':tag(x.success?'通过':x.outcome==='UNEXPECTED_ROBOT_CONTACT'?'意外接触':'未通过',x.success);
   return [txt(title),state,x.frames==null?'—':x.frames+'/29',x.locked==null?'—':x.locked+'/19',mm(x.last),fmt(x.cpu,2),fmt(x.solve,1),fmt(x.s,1),exactPct(x.held),mm(x.land)];
  });
  return '<details><summary>'+names[kind]+'　'+digits+' 指　·　通过 '+passed.length+' / '+done.length+'，共 '+group.length+' 次</summary><p>已判定 '+done.length+' 次，完成对位复核 '+closed.length+' 次，完整通过 '+passed.length+' 次。 '+link+'</p>'+table([kind==='stem'?'工况':'偏移 x，y mm','抓放','相机帧','连续对位','末帧残差','图像中位 ms','重规划 ms','仿真总计 s','指垫同载','落点误差'],entries)+'</details>';
 })).join('');
 return '<section class="card padded"><div class="row"><h2>相机闭环能否完成抓放</h2>'+download('sightExport','逐次记录')+'</div><p class="blurb">图像来自仿真中的实时相机。用俯视 RGB 和腕部编码器估计相对位置，接触后切换到力反馈。仅给出器型、标定和初始朝向。下方按已判定试次统计，重测单独列出。图像处理用时不含渲染，仿真总时长包含启动和取帧。</p>'+list+'<p class="blurb">三指按三个指定指垫共同承重评分，并检查另外两个指垫是否意外受力。前段相机捕获不足的失败试次仍计入分母。无标记闭环试验与给定位姿的转移试验分开统计。</p></section>';
}
function wireSight(){
 const button=$('sightExport');if(!button)return;
 const columns=['kind','digits','id','state','success','frames','first','last','locked','cpu','p95','solve','sense','s','support','held','peak','tilt','slip','rel','inactive','land','steps','outcome','native'];
 button.onclick=()=>csv('vision-registration.csv',[['x_mm','y_mm','set','digits','id','state','success','rgb_frames','initial_err_mm','last_err_mm','locked_frames','vision_p50_ms','vision_p95_ms','online_replan_ms','camera_s','wall_s','gravity_checks','active_pad_duty_pct','peak_N','tilt_deg','slip_mm','relative_deg','parked_N','landing_mm','steps','outcome','native_sha256'],...db.sight.map(x=>[...x.xy,...columns.map(k=>x[k]??'')])]);
}

function holdProof(f){
 if(f.task!=='cap'||!db.offAxis||f.metrics.pull)return '';
 const names=['同一抓姿 · 较低摩擦','同一抓姿 · 较高摩擦','移动瓶位 3 cm','超压点重测','失载点重测'];
 const rows=db.offAxis.map((r,k)=>{
  const name=r.id&&db.films.some(t=>t.id===r.id)?'<button type="button" class="plainBtn" data-video="'+r.id+'">'+names[k]+' ↗</button>':names[k];
  return [name,r.model==='seated'?'原螺纹':'重建螺纹',fmt(r.surface,2),deg(r.turn),exactPct(r.spin),tag(r.strict?'通过':'未通过',r.strict),r.static[0]+' / 47',r.static[1]+' / 47'];
 });
 return '<details id="capLP"><summary>移离瓶口后，关键点能否单独支撑瓶盖</summary><p class="blurb">每条记录均已动态开盖。移离期间每 20 步取样，共检查 38 个移动时刻和 9 个静置时刻。按实测指垫位置、接触法向和瓶盖重心，求解重力与力矩平衡。前两行共用同一个抓姿和机械臂轨迹。螺纹内部摩擦改变了手与盖的实际接触，其中一条没有足够的静态余量。</p>'+
 table(['开发试次','模型','螺纹静摩擦','净转角','旋拧同载','动态五指','保守复核','标准复核'],rows)+
 '<p class="blurb">静态复核采用指垫摩擦系数 0.38 以及除以安全系数 1.5 后的 0.2533。它与螺纹摩擦独立。关键点不能通过时，画面只显示原始接触点。复核不改变仿真动作。</p></details>';
}

function loadStudy(f){
 if(!db.loads)return '';
 const data=db.loads,detail=f&&['equalFunnel','funnelMesh'].includes(f.id);
 if(f&&!detail)return '';
 const t=data.mc;
 const jump=(r,word)=>db.films.some(z=>z.id===r.tag)?(f?'<button class="plainBtn" data-video="'+r.tag+'">'+word+' ↗</button>':'<a class="plainBtn" href="#move/'+r.tag+'">'+word+' ↗</a>'):word;
 const count=data.cases.filter(k=>k.five&&k.three);
 const groups=data.dev.map((r,i)=>[jump(r,i?'力矩优化':'对指均分'),r.loads.map(q=>fmt(q,2)).join(' · '),exactPct(r.duty),deg(r.tilt),mm(r.slip),deg(r.angle),mm(r.landing),fmt(r.peak,2)+' N',tag(r.ok?'通过':'未通过',r.ok)]);
 const explain='<p class="blurb">同一左手、同一漏斗、同一腕部运动和柔性指垫，拇指目标力与其余四指目标合力各约 2.61 N。两条试验仅改变对指间的力分配。均分版本的五指同载率已超过 99%，仍然倾斜和偏离目标。</p>'+
 table(['策略','预载目标 N · 拇指至小指','五指同载','最大倾角','掌内位移','掌内转角','落位误差','峰值力','全程'],groups);
 const timing='<details><summary>这个漏斗抓姿是怎样选出的</summary><p>用左手的 100 mL 玻璃量筒抓姿初始化，再把五个指垫拟合到漏斗的碰撞网格。完成腕部三轴平移、三轴旋转的随机搜索后，根据接触法向与力矩求解预载。这个物体参与过开发，不能用它推断未知器型的成功率。</p>'+
 table(['准备资产','完整采样与拟合','其中纯随机搜索','总候选','手臂规划'],[[fmt(t.timing.prepare,2)+' s',fmt(t.timing.sampling,2)+' s',fmt(t.mc,3)+' s',t.draws.toLocaleString('zh-CN'),fmt(t.timing.planning,2)+' s']])+'<p>选中批次的腕部增量为（'+t.delta.slice(0,3).map(v=>fmt(v,3)).join('，')+'）毫米、（'+t.delta.slice(3).map(v=>fmt(v,3)).join('，')+'）度。仿真阶段另计。关键点简化只从真实指垫接触中筛选。</p><p class="hash">几何候选 SHA-256　'+t.candidate+'</p></details>';
 const names={nominal:'基准',heavy:'质量 +30%',light:'质量 −25%',low_mu:'器材摩擦系数 0.40',fast:'搬运用 800 步',very_fast:'搬运用 640 步',shift:'偏移 (+0.30, +0.72) mm',left:'偏移 (−0.65, +0.15) mm',right:'偏移 (+0.65, −0.15) mm',mixed:'增重、降摩擦、偏移和加速'};
 const rate=(v,k)=>sampleRate(count.filter(q=>q[v][k]).length,count.length);
 const cells=r=>!r?['待复核','—','—','—']:[tag(r.ok?'通过':'未通过',r.ok),deg(r.maxTilt),mm(r.slip),mm(r.landing)];
 const pairRows=data.cases.map(r=>[names[r.id],...cells(r.five),...cells(r.three),r.three?fmt(r.three.inactive_peak_N,2)+' N':'—']);
 const paired='<details id="forcePairs"><summary>三指与五指在十种工况下的表现　'+count.length+' / 10 对</summary><p class="blurb">两组使用相同的腕部路径和总预载。三指从六种拇指对指组合中按几何平衡选出拇指、食指与中指。下表的功能通过只要求抓放操作达标。严格接触额外要求主动指垫同载至少 95%，停用指垫全程低于 0.05 N。未完成的配对不能推断哪组更可靠。</p>'+
 table(['已判定配对','五指功能','三指功能','五指严格接触','三指严格接触'],[[count.length+' / 10',rate('five','ok'),rate('three','ok'),rate('five','strict'),rate('three','strict')]])+
 table(['工况','五指功能','倾角','滑移','落位','三指功能','倾角','滑移','落位','停用指峰值'],pairRows)+
 '<p>默认横移用 1,280 步，加速后到达终点并停稳，仍在 1,520 步内完成 38 次搬运承力检查。基准工况的三指在撤手时无名指碰到漏斗，未能在观察阶段完全脱手。</p><div class="row">'+download('loadCSV','逐工况明细')+'</div><p class="hash">配对清单 SHA-256　'+data.design+'</p></details>';
 const intro='<h2>同一漏斗抓姿，怎样分配五指压力</h2>';
 return detail?'<section id="loadStudy" class="card padded">'+intro+explain+timing+paired+'</section>':'<details id="loadStudy"><summary>漏斗五指预载与三指对照</summary>'+explain+timing+paired+'</details>';
}
function wireLoads(){
 if(!$('loadCSV'))return;
 $('loadCSV').onclick=()=>csv('ominilab-funnel-pairs.csv',[['condition','digits','mass_ratio','vessel_friction','motion_ticks','offset_x_mm','offset_y_mm','state','functional','qualified','simultaneous_pct','parked_max_N','end_hand_contacts','end_speed_mm_s','peak_N','tilt_deg','slip_mm','rotation_deg','landing_mm','issues','steps','wall_s','plan_sha256','native_sha256'],...db.loads.cases.flatMap(r=>[5,3].map(n=>{
  const x=n===5?r.five:r.three,s=r.spec;
  return [r.id,n,s.mass_ratio||1,s.surface_mu??.95,s.motion||1280,...(s.xy||[0,0]),x?'done':'pending',x?.ok,x?.strict,x?100*x.simultaneous:null,x?.inactive_peak_N,x?.end_hand_points,x?.end_velocity,x?.overall_peak,x?.maxTilt,x?.slip,x?.angle,x?.landing,x?.issues?.join('|'),x?.steps,x?.time,x?.plan,x?.native];
 }))]);
}

function labDetails(){
 if(!db.lab)return '';
 const {planning,path,camera}=db.lab;
 const states={no_material_fit:'接触未通过',route_ready:'可进入仿真',no_candidate:'无候选',no_arm_route:'无可达轨迹'};
 const plans=planning.map(v=>[txt(assetLabel[v.asset]||v.asset),v.hand==='left'?'左':'右',tag(states[v.state]||v.state,v.ready),fmt(v.prepare,2),fmt(v.fit,2),fmt(v.refine,2),fmt(v.mc,3),v.valid==null?'—':v.valid+' / '+v.draws,fmt(v.route,2)]);
 const pathTime=path.map(v=>[v.id==='fun_L'?'左手漏斗':v.id==='fun_R'?'右手漏斗':'左手容量瓶',v.poses,v.accepted,v.rejected,v.changed,fmt(v.cpu[0],3),fmt(v.cpu[1],3),fmt(v.cpu[0]/v.cpu[1],2)+'×']);
 const timing='<details id="surfaceStudy"><summary>网格接触规划与纯采样时间</summary><p class="blurb">已知器型开发集，从同侧手的参考抓姿开始。先拟合指垫，再对原碰撞网格校正手腕和关节。每个姿态对三个平移和三个转角联合采样。下表各时间单位为秒，未进入的阶段留空。路径可达只表示获得候选。</p>'+
 table(['器材','手别','规划结果','资产准备','初始拟合','网格校正','纯蒙特卡洛','有效 / 抽样','手臂规划'],plans)+
 '<p>碰撞检查按相同的关节姿态逐个比对，其中含有意扰动的姿态。下表使用单进程 CPU 秒，未计入提前编译和模拟器启动。这项加速仅适用于碰撞检查。</p>'+
 table(['任务','姿态数','通过','拦截','判定有差异','旧检查','新检查','速度比'],pathTime)+'</details>';
 const label={vision52:'旧标定',live54:'腕部偏角校正',live58:'位置与偏角校正',live58b:'位置与偏角校正',blind:'关闭相机'};
 const state=t=>!t.steps?'运行故障':t.accepted!=null?tag(t.accepted?'通过':'未通过',t.accepted):'复核中';
 const visions=camera.map(t=>{
  const v=t.camera;
  return [label[t.mode]||txt(t.mode),txt(t.xy.join('，')),v?mm(v.initial_error_mm):'—',v?v.locked_frames+' / '+v.registration_count:'—',v?fmt(v.last_error_mm,3)+' mm':'—',v?fmt(v.proc_p50_ms,2):'—',v?fmt(v.sensor_wall_s,2):'—',state(t),mm(t.land),stamp(t.walls)];
 });
 return timing+'<details id="visualStudy"><summary>实时视觉与最终抓放分开验收</summary><p class="blurb">500 mL 玻璃量筒，右手。闭环读取本次 RTX 相机的俯视 RGB 和两个彩色标记。用独立记录重算 29 帧和 58 个时刻的指令，定位阶段结束后靠接触力控制。表中每一行都是单独一次运行，空格表示缺少完整读数。</p>'+
 table(['控制方式','初始 Δx，Δy (mm)','初测误差','连续锁定帧','末帧相对误差','识别中位 ms','取帧累计 s','完整抓放','放回误差','仿真墙钟'],visions)+'<p>末帧误差由标记相对位置计算。识别计时仅包含已取得图像后的计算。只有满足悬停、承力、角度、放回和撤手要求的才算完整通过。使用了可见标记，尚未验证无标记识别。</p>'+sensorWidget(db.sensor,false)+'</details>';
}

function matched279(f){
 if(!db.feedback?.paired||!['guided50','fixed50'].includes(f.id))return '';
 const both=['fixed50','guided50'].map(id=>db.films.find(v=>v.id===id));if(!both.every(Boolean))return '';
 const keys=['固定路径','视觉重规划'];
 const a=both[0].metrics,b=both[1].metrics;
 const line=(v,i)=>'<div class="pour279"><div><a href="#pour/'+v.id+'">'+keys[i]+' ↗</a><span>末次接收率</span></div><strong>'+fmt(v.metrics.transfer,2)+'%</strong><div><span>进入 B 杯 '+v.metrics.b+' / '+v.metrics.water+'</span><span>两杯外 '+v.metrics.escaped+'</span></div></div>';
 return '<section class="card padded match279"><h2>抓稳了，能倒准吗</h2><p class="blurb">两次使用相同的左手抓姿、基础路径和装液量。B 杯相对原目标横移 40 mm、纵移 −30 mm，两次均放回 A 杯。只有第二次根据相机位置估计重新瞄准。</p>'+
  '<div class="grid279">'+both.map(line).join('')+'</div><p class="blurb">每种条件各一次。接收率按最终粒子数计算，不能据此估计重复试验的成功率。</p>'+
  '<details id="paired279"><summary>并排回放两次倾倒　·　相同的物理步与视角</summary><div id="notice279" role="status"></div>'+
  '<div id="split279" hidden><div class="grid279">'+both.map((v,i)=>'<div><b>'+keys[i]+'</b><div class="crop279"><video muted playsinline preload="auto" aria-label="'+keys[i]+'的实测录像"></video></div><span data-read279="'+i+'"></span></div>').join('')+'</div>'+
  '<div class="events279"><button type="button" id="run279">同步播放</button><button type="button" data-time279="0">从头看</button><button type="button" data-time279="185">悬停</button><button type="button" data-time279="238">出水</button><button type="button" data-time279="248">对比落点</button><button type="button" data-time279="410">放回</button></div>'+
  '<div class="events279"><input type="range" id="seek279" min="0" max="410" step="1" aria-label="定位对照试验的物理步"><b id="now279"></b></div>'+
  '<p class="blurb">每 48 个物理步留一帧，按仿真时间的两倍速播放。两杯外包括飞行中的粒子，等待落定后再判断洒出。</p></div></details></section>';
}
function wire279(f,token){
 const panel=$('paired279');if(!panel)return;
 const files=['fixed50','guided50'].map(id=>db.films.find(v=>v.id===id)), vids=all('#split279 video');
 const button=$('run279'),slider=$('seek279'),read=all('[data-read279]'),time=$('now279');
 let urls=[],running=false,loading=false,ready=false,disposed=false,cursor=238,epoch=0,timeout=null,frame=0;
 const paint=i=>{
  cursor=i;slider.value=String(i);time.textContent=fmt(i*.1,1)+' s　·　第 '+i*48+' 步';
  files.forEach((q,k)=>{
   const [tick,phase,force,peak,counts]=q.samples[i];
   read[k].textContent='A 杯 '+counts[0]+'　B 杯 '+counts[1]+'　两杯外 '+counts[2];
  });
 };
 const stop=()=>{epoch++;running=false;clearTimeout(timeout);cancelAnimationFrame(frame);button.textContent='同步播放';vids.forEach(v=>v.pause())};
 const seek=i=>{
  const k=Math.max(0,Math.min(410,i));
  for(const v of vids)v.currentTime=(k+.12)/20;
  paint(k);
 };
 function show(i){stop();seek(i)}
 async function loop(){
  // Decode the two original videos at an identical physical tick. Wait for both seek events before advancing.
  if(!ready||!panel.open||disposed)return;
  if(running){stop();return}
  $('play')?.pause();running=true;button.textContent='暂停';const job=++epoch;
  if(cursor===410)seek(0);
  const begin=performance.now(),first=cursor;
  const advance=()=>{
   if(job!==epoch||!running||disposed)return;
   if(vids.some(v=>v.seeking||v.readyState<2)){frame=requestAnimationFrame(advance);return}
   if(cursor>=410){stop();return}
   const next=Math.min(410,first+Math.floor((performance.now()-begin)/50));
   if(next>cursor)seek(next);
   frame=requestAnimationFrame(advance);
  };
  advance();
 }
 const release=()=>{
  for(const v of vids){v.pause();v.removeAttribute('src');v.load()}
  urls.forEach(u=>URL.revokeObjectURL(u));urls=[];
 };
 panel.stop279=stop;
 panel.drop279=()=>{disposed=true;stop();release()};
 panel.ontoggle=async()=>{
  if(!panel.open){stop();return}
  if(ready||loading)return;
  const label=$('notice279');label.textContent='正在校验两次录像…';loading=true;
  try{
   const data=await Promise.all(files.map(file=>movieBytes(file,token)));
   if(disposed||seq!==token||!data.every(Boolean))return;
   await Promise.all(vids.map((v,i)=>new Promise((resolve,reject)=>{
    const u=URL.createObjectURL(new Blob([data[i]],{type:'video/mp4'}));urls.push(u);
    v.onloadedmetadata=()=>{v.onloadedmetadata=null;resolve()};
    v.onerror=()=>reject(new Error('录像解码失败，请关闭对照后重试。'));
    v.src=u;v.load();
   })));
   if(disposed||seq!==token)return;
   ready=true;label.textContent='';$('split279').hidden=false;seek(cursor);
  }catch(e){if(!disposed){release();label.textContent=e.message}}
  finally{loading=false}
 };
 slider.oninput=()=>show(Number(slider.value));
 all('[data-time279]').forEach(b=>b.onclick=()=>show(Number(b.dataset.time279)));
 button.onclick=loop;
}

function extra276(key,book,p,link,result,place){
 const pct=q=>p(q),body=(heads,rows)=>table(heads,rows);
 if(key==='landing'){
  const t=book.landing;
  return '<p class="blurb">两种瓶位，三次独立仿真。第 1 和第 3 次沿用相同起点，改变放盖位置。每次先检验旋开和移离，再查搬运、放盖与撤手。</p>'+
  body(['试次','瓶位','开盖净转角','搬运五指同载','落点误差','距瓶口轴线','上抬手掌','撤手后偏移','验收'],t.map((q,i)=>[link(q.native,'第 '+(i+1)+' 次'),place(q),deg(q.removed.angle),pct(q.five_transfer),mm(q.horizontal_error_mm),mm(q.min_axis_gap_mm),mm(q.palm_rise_mm),mm(q.drift_mm),q.passed?'通过':'未通过']))+
  '<p class="blurb">验收要求落点误差不超过 5 mm，盖子距瓶口至少 80 mm。松指后先抬手，再观察 720 个物理步。三次试验各自复核了 5,368 步的实际机械臂关节位置，最后 2,040 步均无手指接触。</p>';
 }
 if(key==='followup'){
  const q=book.followup;
  const desc={amber_1:'最初的失败',fixed:'关闭横向纠偏',index:'重新分配指力',both:'两项同时调整',half:'限制横向纠偏幅度'};
  return '<p class="blurb">大棕瓶在同一摆位重测。末轮总目标力不变，重新分配时从小指向食指移 0.106 N。每项只跑一次，原始失败继续计入换瓶测试。</p>'+
  body(['控制','纠偏上限','食指目标','小指目标','实际纠偏指令','移离时五指同载','最大倾角','结果'],q.map(t=>[link(t.result.native,desc[t.case]),mm(t.max_mm),fmt(t.shares[1],3)+' N',fmt(t.shares[4],3)+' N',t.result.control||'未触发',pct(t.result.exit),deg(t.result.tilt),result(t.result)]))+
  '<p class="blurb">有三次通过五指验收。单独限制手腕移动幅度仍然失败。跨位置的成对实验另列，避免根据单次改善推断整体收益。</p>';
 }
 if(key==='forceTest'){
  const s=book.forceTest,lines=s.items,pairs=lines.filter(x=>x.fixed.state==='done'&&x.index.state==='done');
  const ok=(q,c)=>q.filter(v=>v[c].strict).length+' / '+q.length;
  const bins=[['透明 · 3 cm','clear',30],['透明 · 5 cm','clear',50],['棕色 · 3 cm','amber',30],['棕色 · 5 cm','amber',50]];
  return '<p class="blurb">另选 20 个新位置，每个位置放大透明瓶和大棕瓶，各做两次独立仿真。基准组和调整组都启用同样的触觉纠偏，腕路相同。唯一改动是最后一轮将 0.106 N 的目标力从小指转给食指。计划 80 次，只用已成对复核的结果做比较。</p>'+
   body(['大号瓶','完成配对','原分配通过','调整后通过','失败转通过','通过转失败','两组都失败','路径求解中位数'],bins.map(([name,kind,r])=>{
    const match=t=>t.asset===kind&&t.r===r,qq=pairs.filter(match);
    return [name,qq.length+' / 10',ok(qq,'fixed'),ok(qq,'index'),qq.filter(v=>!v.fixed.strict&&v.index.strict).length,qq.filter(v=>v.fixed.strict&&!v.index.strict).length,qq.filter(v=>!v.fixed.strict&&!v.index.strict).length,fmt(median(lines.filter(match).map(q=>q.planning))*1000,1)+' ms'];
   }))+'<p class="blurb">已完成 '+pairs.length+' 对。路径时间为已知瓶位和小瓶参考姿态后的大瓶手腕求解，不含参考抓姿搜索和仿真。未完成的分组暂不判断优劣。</p>'+
   '<details class="fine263"><summary>逐个物体与瓶位</summary>'+body(['大号瓶','瓶位','原分配','调整后','移离同载 · 原','移离同载 · 调整后','最高倾角 · 原','最高倾角 · 调整后'],lines.map(q=>[q.asset==='clear'?'透明':'棕色',place(q),result(q.fixed),result(q.index),pct(q.fixed.exit),pct(q.index.exit),deg(q.fixed.tilt),deg(q.index.tilt)]))+'<p class="mono263">摆位预登记 SHA-256　'+txt(s.registration)+'</p></details>';
 }
 return '';
}
function download276(key,book){
 if(key==='landing')return csv('release-trials.csv',[['session','radius_mm','azimuth_deg','opening_deg','lift_mm','separation_mm','transport_five','landing_mm','free_palm_rise_mm','final_drift_mm','final_clear_mm','no_hand_steps','rest_steps','wall_s','passed','native_sha256','plan_sha256','audit_sha256'],...book.landing.map(q=>[q.case,q.r,q.az,q.removed.angle,q.removed.height,q.removed.lateral,q.five_transfer,q.horizontal_error_mm,q.palm_rise_mm,q.drift_mm,q.min_axis_gap_mm,q.no_touches,q.dwell_ticks,q.wall,q.passed,q.native,q.plan,q.proof])]);
 if(key==='followup')return csv('same-bottle-adjustments.csv',[['control','cap_mm','thumb_N','index_N','middle_N','ring_N','little_N','commands','five_spin','five_exit','peak_tilt_deg','peak_N','open','strict','native_sha256','plan_sha256'],...book.followup.map(({case:id,max_mm,shares,result:q})=>[id,max_mm,...shares,q.control,q.duty,q.exit,q.tilt,q.peak,q.opened,q.strict,q.native,q.plan])]);
 if(key==='forceTest')return csv('matched-force.csv',[['item','asset','offset_mm','azimuth_deg','case','state','anchoring_s','solver_s','wall_s','open','strict','five_spin','five_exit','tilt_deg','peak_N','commands','native_sha256','plan_sha256'],...book.forceTest.items.flatMap(q=>['fixed','index'].map(key=>[q.id,q.asset,q.r,q.az,key,q[key].state,q.anchorTime,q.planning,q[key].t,q[key].opened,q[key].strict,q[key].duty,q[key].exit,q[key].tilt,q[key].peak,q[key].control,q[key].native,q.plan]))]);
}

function capLab263(f){
 if(f.task!=='cap'||!db.capSeries)return '';
 const now=db.capSeries.transfer.find(x=>x.result.native===f.native);
 const here=now&&now.result, m=f.metrics;
 let summary=m.dock?'左手五指　·　分体空瓶　·　放盖和旋开分别验收':here?('瓶盖 '+fmt(here.mass,1)+' g　·　瓶身 '+fmt(m.bottleMass,0)+' g　·　'+m.shapeCount+' 个碰撞形状'):'左手同一腕部路线　·　三指和五指总目标力一致';
 return '<section class="card padded course263"><div class="row wraprow"><div><h2>换瓶和换姿势后，还能稳定打开吗</h2><small>'+summary+'</small></div>'+download('caps263','逐次数据')+'</div>'+
  '<div class="strip263" role="group" aria-label="开盖对照组"><button type="button" data-lab263="transfer">换瓶</button><button type="button" data-lab263="landing">放盖</button><button type="button" data-lab263="followup">倾斜复测</button><button type="button" data-lab263="forceTest">指力分配</button><button type="button" data-lab263="frozen">独立摆位</button><button type="button" data-lab263="development">调试摆位</button></div><div id="results263" aria-live="polite"></div></section>';
}
function wireLab263(f){
 const region=$('results263');if(!region)return;
 const book=db.capSeries, roles=[['fixed','五指 · 固定腕路'],['touch','五指 · 允许纠偏'],['tri','三指 · 固定腕路']];
 const p=v=>v==null?'—':fmt(v*100,2)+'%';
 const labels={clear_reagent_bottle_small_liquid:'小透明瓶',brown_reagent_bottle_small_liquid:'小棕瓶',clear_reagent_bottle_large_liquid:'大透明瓶',brown_reagent_bottle_large_liquid:'大棕瓶'};
 const place=t=>t.r/10+' cm · '+(t.az>0?'+':'')+fmt(t.az,1)+'°';
 const link=(native,message)=>{
  const file=db.films.find(k=>k.native===native);
  return !file?txt(message):file.id===f.id?'<b>'+txt(message)+' · 当前</b>':'<a class="link263" href="#cap/'+txt(file.id)+'">'+txt(message)+' ↗</a>';
 };
 const result=t=>t.state==='ik'?'路径未解':t.state==='runtime'?'初始化异常':t.state==='pending'?'待运行':t.state==='verify'?'待复核':t.mode==='pull'?(t.ok?'直拉锁合':'直拉未通过'):!t.opened?'未打开':t.act.length===3?'已打开':t.strict?'五指通过':'只通过开盖';
 let tab=f.metrics.dock?'landing':book.transfer.some(q=>q.result.native===f.native)?'transfer':(db.tactile.some(t=>t.native===f.native)?'development':'frozen');
 const met=(a,b,c='')=>'<div><small>'+txt(a)+'</small><strong>'+txt(b)+'</strong><small>'+txt(c)+'</small></div>';
 const done=q=>q.state==='done', valid=q=>done(q)&&q.opened;
 const summary=()=>{
  let text='<p class="blurb">沿用透明小瓶的左手抓姿和四段旋盖方法。大瓶按瓶盖实际高度重求腕部路径。这里检验的是同类器型迁移，均为空瓶。直拉与原始接触测试单列。</p>';
  const tests=book.transfer.filter(v=>v.kind==='open'&&v.label!=='asset');
  const by=[['小棕瓶','brown_reagent_bottle_small_liquid'],['大透明瓶','clear_reagent_bottle_large_liquid'],['大棕瓶','brown_reagent_bottle_large_liquid']];
  text+='<div class="values263">'+by.map(([label,name])=>{
   const set=tests.filter(v=>v.name===name).map(v=>v.result),r=set.filter(done);
   return met(label+' · 五指通过',r.filter(q=>q.strict).length+' / '+r.length,'已打开 '+r.filter(valid).length+' 次　·　计划 '+set.length+' 次');
  }).join('')+'</div>';
  const one=v=>{
   const q=v.result;
   const title=labels[v.name]||v.name;
   const ref=link(q.native,title);
   return [ref,place(v),done(q)?fmt(q.mass,1):'—',result(q),p(q.duty),p(q.exit),deg(q.tilt),q.peak==null?'—':fmt(q.peak,2),q.control==null?'—':q.control?'有':'无'];
  };
  text+=table(['同类迁移','瓶位','盖重 g','结果','旋拧五指','移离五指','盖倾角','峰值 N','手腕纠偏'],tests.map(one));
  const trouble=tests.filter(v=>valid(v.result)&&!v.result.strict);
  if(trouble.length){
   const v=trouble[0],q=v.result;
   text+='<p class="call263">'+link(q.native,labels[v.name])+' 在 '+place(v)+' 位置已打开。旋拧时五指同载 '+p(q.duty)+'，移离期间为 '+p(q.exit)+'，最大倾角 '+deg(q.tilt)+'。本次保留为五指失败。</p>';
  }
  const pull=book.transfer.filter(v=>v.kind==='pull'||v.label==='asset');
  return text+'<details class="fine263"><summary>直拉与原始接触对照</summary>'+table(['瓶型','控制','结果','执行步数','盖子抬升','瓶身最高抬升','峰值 N'],pull.map(v=>{
   const q=v.result;return [link(q.native,labels[v.name]),v.label==='asset'?'原始接触':'不旋转直拉',q.outcome==='BOTTLE_MOVED'?'瓶身先移动':q.outcome==='PULL_LIFTS_BOTTLE'?'连瓶带起':result(q),q.steps||'—',mm(q.height),mm(q.maxLift),fmt(q.peak,2)];
  }))+'<p>小棕瓶第一次直拉因控制参数未初始化，在第 0 步结束。表中保留补齐配置后的实测结果。资产原始接触参数试验在第 15 步、手指接触前已触发保护。其余旋开试验保留原始螺纹形状，校准了接触间隙和摩擦。</p></details>';
 };
 const paired=which=>{
  const frozen=which==='frozen',panel=book[which],items=panel.items;
  const pairs=items.filter(v=>done(v.fixed)&&done(v.tri));
  const all3=items.filter(v=>roles.every(([m])=>done(v[m])));
  const t=x=>x.map(z=>z.touch),sample=t(items).filter(done);
  const measure=(list,k)=>median(list.map(x=>x[k]).filter(v=>Number.isFinite(v)));
  const count=(tr,key)=>{const valid=tr.filter(done);return valid.filter(v=>v[key]).length+' / '+valid.length};
  const rows=roles.map(([m,title])=>{
   const set=items.map(x=>x[m]),x=set.filter(done);
   return [title,count(set,'opened'),m==='tri'?'不适用':count(set,'strict'),p(measure(x,'activeDuty')),p(measure(x,'exit')),fmt(measure(x,'peak'),2),deg(measure(x,'tilt')),deg(measure(x,'slip')),x.length?clock(measure(x,'t')):'—'];
  });
  const qa=items.filter(h=>h.ik).length;
  const retries=items.flatMap(h=>[h.touch,h.fixed,h.tri]).filter(q=>q.fault);
  const notice=retries.length?'<p class="blurb">'+retries.length+' 次因 CUDA 初始化异常而单列，其中 '+retries.filter(q=>q.retry&&q.state==='done').length+' 次已用完全相同的配置重新运行并复核。原始异常不计入分母。</p>':'';
  let text='<p class="blurb">'+(frozen?'提前锁定另一组 20 个摆位，角度和种子与调试组隔离。每个位置都安排三种控制，不根据结果改动测试。':'这组位置参与了调试。部分失败点用来修改手腕纠偏策略，不能作为独立泛化证据。')+' 两档各 10 个位置，'+qa+' 个没有解出路径。分母为已复核的实际试验数，三指使用拇指、中指、无名指。</p>';
  text+=notice+'<div class="values263">'+met('固定腕路五指打开',count(pairs.map(v=>v.fixed),'opened'),'与三指共同完成的摆位')+met('固定腕路三指打开',count(pairs.map(v=>v.tri),'opened'),'同一轨迹、相同总目标力')+met('实际执行手腕修正',sample.filter(v=>v.control>0).length+' / '+sample.length,'允许修正的已复核试验')+'</div>';
  text+=table(['全部已复核','打开','五指通过','旋拧同载','移离五指','峰值 N','最大倾角','掌内转角','每次用时'],rows);
  text+='<p class="blurb">后六列显示各自已复核记录的中位数。旋拧同载按参与手指数计算。五指通过要求旋拧与移离各有至少 95% 的时间五个指垫同时承力，每指至少 0.05 N，盖子倾角和掌内转角均不超过 5°。触觉未触发时，不能把结果归因于手腕修正。</p>';
  const list=items.map(v=>[place(v),fmt(v.yaw,1)+'°',...roles.map(([k])=>link(v[k].native,result(v[k]))),p(v.touch.duty),p(v.touch.exit),deg(v.touch.tilt),v.touch.control==null?'—':v.touch.control||'未触发']);
  text+='<details class="fine263"><summary>逐个瓶位核对　·　三种控制均完成 '+all3.length+' / 20</summary>'+table(['位置','偏航','固定五指','允许纠偏','固定三指','纠偏组旋拧','纠偏组移离','纠偏组倾角','调整指令数'],list)+'<p class="mono263">预登记 SHA-256　'+txt(panel.pre)+'</p></details>';
  return text;
 };
 function select(key){
  tab=key;
  all('[data-lab263]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lab263===key)));
  region.innerHTML=key==='transfer'?summary():['frozen','development'].includes(key)?paired(key):extra276(key,book,p,link,result,place);
 }
 all('[data-lab263]').forEach(b=>b.onclick=()=>select(b.dataset.lab263));
 $('caps263').onclick=()=>{
  if(!['transfer','frozen','development'].includes(tab))return download276(tab,book);
  const records=[['group','location','offset_mm','az_deg','case','state','opened','five_strict','normal_peak_N','tilt_deg','turn_deg','slip_deg','rise_mm','separation_mm','five_spin_fraction','five_exit_fraction','contact_feedback_arm_commands','physics_s','wall_s','solver_s','native_sha256','plan_sha256','invalid_original','invalid_wall_s','replacement']];
  const add=(x,q,caseName)=>records.push([tab,x.id||x.label,x.r,x.az,caseName,q.state,q.opened,q.act?.length===3?'':q.strict,q.peak,q.tilt,q.turn,q.slip,q.height,q.separation,q.duty,q.exit,q.control,q.physics,q.t,x.planning,q.native,q.plan,q.fault,q.lost_s,q.retry]);
  if(tab==='transfer')book.transfer.forEach(x=>add(x,x.result,x.name+' '+x.kind));
  else book[tab].items.forEach(x=>roles.forEach(([k])=>add(x,x[k],k)));
  csv('cap-'+tab+'.csv',records);
 };
 select(tab);
}

function evidence264(f){
 const m=f.metrics,c=m.camera,d=m.dock;
 if(c)return '<section class="card padded course263"><h2>B 杯改变位置后，怎样把液体倒准</h2><p>这次先拍 7 帧，再在悬停时补拍 3 帧。两次都根据杯口图像重新计算手腕路线。以下时间来自当前回放。</p>'+metrics([['图像处理',fmt(c.vision,2)+' ms','单帧中位数'],['相机采集',fmt(c.render_s,2)+' s',c.frames+' 帧合计'],['两次重新规划',fmt(c.solve_ms,1)+' ms','复算 '+c.commands+' 条关节指令'],['整次仿真',clock(m.wall_s),'从启动到保存结果']])+'<p class="blurb">使用已有的左手烧杯抓姿。此处记录定位和重规划时间，没有测量首次遇到新器型的采样时间。</p></section>';
 if(!d)return '';
 return '<section class="card padded course263"><h2>放盖后，手离开了吗</h2><p>瓶身和瓶盖是两个独立刚体。先在瓶口外握稳，继续搬运，接触桌面后释放并撤手。放盖阶段另行检查。</p>'+
 metrics([['搬运中五指同载',fmt(d.five_transfer*100,2)+'%','至少 95%'],['落点误差',mm(d.horizontal_error_mm),'上限 5 mm'],['盖子距瓶口轴线',mm(d.min_axis_gap_mm),'至少 80 mm'],['撤离后盖子最大倾角',deg(d.cap_peak_after_deg),'上限 5°']])+
 '<p class="blurb">第 '+d.first_table_touch+' 步首次接触桌面，接触峰值 '+fmt(d.peak_impact_N,3)+' N。空手撤离后连续观察 '+d.dwell_ticks+' 步。手掌随后上抬 '+mm(d.palm_rise_mm)+'，连续 '+d.no_touches+' 步未再接触瓶盖。上方的抬升与移离距离取自放盖前，落点取自放盖后。</p></section>';
}

function action(f,list,token){
 const m=f.metrics;
 const title=m.dock?'旋开瓶盖并放到桌面':f.task==='cap'?(m.pull?'试剂瓶盖直拉对照':'旋开试剂瓶盖并移离瓶口'):f.task==='pour'?'从烧杯 A 倒入烧杯 B':f.name+' · '+(m.pose||'直立')+'抓放';
 const display=f.task==='pour'?'两只 250 mL 玻璃烧杯':f.task==='cap'&&m.capMass?f.name+' · 分体空瓶':f.task==='cap'?'分体式瓶身与螺纹盖':'真实工作台接触';
 $('out').innerHTML='<div class="titlebar"><div><h1>'+txt(title)+'</h1><p>'+txt(display)+'　/　'+f.side+'　/　'+txt(f.physics)+'　/　480&nbsp;Hz</p></div><label><span class="label">切换实测回放</span><select id="variant" aria-label="切换实测回放">'+list.map(t=>'<option value="'+txt(t.id)+'" '+(f.id===t.id?'selected':'')+'>'+txt(getName(t))+'</option>').join('')+'</select></label></div>'+measuredOverview(f)+'<div class="theater"><div class="card"><div id="screen" tabindex="0"><div class="movie"><video id="play" playsinline preload="metadata" aria-label="双视角仿真回放" poster="data:image/jpeg;base64,'+f.cover+'"></video><span id="loading" class="mediaLoading">正在校验实测视频…</span></div>'+controls(f)+'</div><div class="under"><div class="row wraprow"><div class="cropline" aria-label="切换镜头"><button data-crop="0" aria-pressed="true">双视角</button><button data-crop="1" aria-pressed="false">放大 01</button><button data-crop="2" aria-pressed="false">放大 02</button></div><small>'+m.speed+'× 回放　·　模拟时长 '+fmt(m.sim_s,2)+' 秒</small></div><div class="stepnav">'+chapters(f)+'</div></div></div>'+headline(f)+'</div>'+matched279(f)+evidence264(f)+section153(f)+capPressure202(f)+capLab263(f)+sideBySide(f)+chartBody(f)+pointsView(f)+trajectory(f)+compare(f)+capEvidence(f)+loadStudy(f)+holdProof(f)+(sensorWidget(eyeData(f),false))+runPanels(f)+proof(f);
 const vid=$('play');let update=drawCurve(f,vid),request=0;
 function refresh(){update?.();if(!vid.paused&&!vid.ended)request=requestAnimationFrame(refresh)}
 vid.onplay=()=>{$('paired279')?.stop279?.();$('vid232')?.pause();cancelAnimationFrame(request);refresh()};vid.onpause=()=>cancelAnimationFrame(request);vid.onseeked=()=>update?.();vid.ontimeupdate=()=>update?.();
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
 wire279(f,token);wireLab263(f);activatePressure202(f);wireControls(f,vid,jump);wirePoints(f,jump);wireExperiments(f);wireExperiments(f,true);wireExperiments(f,2);wireExperiments(f,3);wirePanels(f);wireLoads();activateSensor(eyeData(f));show153(f);
 cancel=()=>{$('paired279')?.drop279?.();$('scope198')?.drop232?.();observer.disconnect();cancelAnimationFrame(request);vid.pause();vid.onplay=vid.onpause=vid.ontimeupdate=vid.onseeked=vid.onerror=null;vid.removeAttribute('src');vid.load();if(currentURL)URL.revokeObjectURL(currentURL);currentURL=''};
 vid.onerror=()=>{if(token===seq){$('loading').hidden=false;$('loading').textContent='当前浏览器无法解码这段 H.264 视频'}};
 video(f,token).catch(e=>{if(token===seq){$('loading').hidden=false;$('loading').textContent=e.message}});
}
const reason={UNEXPECTED_ROBOT_CONTACT:'手或机械臂意外碰撞',DIGIT_PRESSURE_LIMIT:'单指过载',CARRY_LOST:'搬运中失去悬空条件',AIR_HOLD_FAILED:'悬停失败',CUP_TILT:'倾角过大',PLACEMENT_OR_RELEASE_FAILED:'放回或松手失败',NATIVE_LIFECYCLE_COMPLETE_KEYPOINT_CERTIFICATE_INCOMPLETE:'静态承力未全部通过',BOTTLE_MOVED:'瓶身移动或倾斜',PULL_LIFTS_BOTTLE:'直拉带起瓶身',OFF_AXIS:'偏离瓶口轴线',DROPPED:'滑脱',INADEQUATE_TURN:'旋转进给不足',UNSTABLE_THREAD_SEAT:'初始螺纹不稳定'};
const flagNames={five_loaded:'五垫同载',force_peak:'峰值力',upright:'运输偏角',static_support:'承力检查',placement:'落位',release:'释放',bottle_pose:'瓶身稳定',speed:'末态速度',rotation:'转角',retention:'分离后持稳',runtime:'运行故障',observation:'观察时长',air_pour:'倾倒持稳',transfer:'接收率',airborne:'悬空',five_pour_stability:'倒液稳定性',cap_separation:'盖子分离',angular_tracking:'旋拧跟踪',pull_was_not_locked:'直拉对照',other:'其他',pre_tip_leak:'提前漏液'};
function outcome(x){
 if(x.state==='audit')return '复核中';if(x.state==='runtime')return '运行故障';
 if(x.state==='waiting')return '尚未复核';
 if(x.state==='IK')return '轨迹不可达';
 if(x.ok)return x.control?'仍锁合':'通过';
 if(reason[x.outcome||x.result])return reason[x.outcome||x.result];
 if(x.issues?.length)return x.issues.map(k=>flagNames[k]).filter(Boolean).slice(0,2).join('、')||'未通过';
 if(x.opened)return x.motions===5?'已开盖 · 稳定性未过':'已开盖 · 少指';
 return '未通过';
}
function inventoryView(){
 const glass=db.cohort;
 const reached=glass.filter(v=>v.records.some(r=>r.passed));
 const horizontal=reached.filter(v=>v.records.some(r=>r.passed&&r.pose==='平躺'));
 const failures=db.rings.flatMap(r=>r.items).filter(x=>x.originalInvalid);
 const recovered=failures.filter(x=>x.retried);
 return '<section class="card padded" id="assetCoverage"><div class="row"><h2>玻璃仪器逐件核对</h2>'+download('inventoryCSV','逐次证据')+'</div>'+
 '<p class="blurb">按资产库里的 29 件玻璃仪器逐一统计。'+reached.length+' 件至少完成过一次五指抓放，其中 '+horizontal.length+' 件完成了平躺姿态的抓放。开发试次和新摆位可能来自同一器型，表中不合并计算成功率。</p>'+
 '<div class="panelMenu" aria-label="筛选玻璃仪器" role="group">'+[['pending','尚未通过 '+(glass.length-reached.length)],['flat','平躺通过 '+horizontal.length],['passed','至少通过一次 '+reached.length],['all','全部 '+glass.length]].map(([key,name])=>'<button type="button" data-coverage="'+key+'">'+name+'</button>').join('')+'</div>'+
 '<div id="assetRows"></div><div id="assetInfo" aria-live="polite"></div>'+
 '<details><summary>单次通过与每档 8/10 的区别</summary><p>一次通过需要完整完成接近、闭合、提起、悬停、横移、放下、撤手和观察，五指在悬停与搬运期间同时有载的时间占比至少 95%，还需通过 60 次重力承载检查。位置评测固定同一手势，3 cm 和 5 cm 各 10 个目标，分别统计。左右手、不同策略和不同姿态互不补分。缺少记录代表尚无经过复核的动态试次。</p>'+
 (failures.length?'<p>登记批次内 '+failures.length+' 个摆位首次运行出现仿真器错误，'+recovered.length+' 个已用原封不动的计划复跑并核对。每个位置只计一次，原始错误记录随下载保留。</p>':'')+'</details></section>';
}
function wireInventory(){
 const items=db.cohort;
 const describe=x=>x.records.some(v=>v.passed);
 const link=m=>m&&db.films.some(t=>t.id===m)?'<a class="plainBtn" href="#move/'+txt(m)+'">看回放 ↗</a>':'—';
 const unique=arr=>Array.from(new Set(arr)).join('、')||'—';
 const groupStatus=(row,r)=>{
  const buckets=db.rings.filter(t=>t.raw===row.asset&&t.radius===r);
  return buckets.map(v=>{
   const n=v.items.filter(t=>['done','IK'].includes(t.state)).length,p=v.items.filter(t=>t.ok).length;
   return txt(v.side.charAt(0))+' · '+(v.soft?'柔性':'原垫')+' '+p+' / '+n+(n===10?' '+tag(p>=8?'达标':'未达标',p>=8):' <small>进行中</small>');
  }).join('<br>')||'未登记';
 };
 function expand(i){
  const item=items[i],trials=item.records;
  $('assetInfo').innerHTML='<hr class="rule"><h3>'+txt(item.label)+' · '+trials.length+' 次已复核</h3>'+
   (trials.length?table(['试次','手别','初始姿态','结果','同载','相对滑移','最大偏角','落点误差','单指峰值','仿真墙钟','回放'],trials.map(r=>[txt(r.id),r.hand,r.pose,tag(r.passed?'通过':'未通过',r.passed),exactPct(r.duty),mm(r.slip),deg(r.tilt),mm(r.landing),fmt(r.peak,2)+' N',clock(r.wall),link(r.movie)])):'<p>尚无通过数据完整性检查的五指动态试次。</p>');
 }
 function apply(mode){
  for(const b of all('[data-coverage]'))b.setAttribute('aria-pressed',String(b.dataset.coverage===mode));
  $('assetInfo').innerHTML='';
  const rows=items.flatMap((a,i)=>{
   if(mode==='passed'&&!describe(a)||mode==='pending'&&describe(a)||mode==='flat'&&!a.records.some(v=>v.passed&&v.pose==='平躺'))return [];
   const ok=a.records.filter(v=>v.passed);
   return [['<button type="button" class="plainBtn" data-asset="'+i+'">'+txt(a.label)+'</button>',ok.length?tag('有通过记录',true):a.records.length?tag('未通过',false):'待验证',unique(ok.map(v=>v.hand+'手')),unique(ok.map(v=>v.pose)),groupStatus(a,30),groupStatus(a,50),link(ok.find(v=>v.movie)?.movie)]];
  });
  $('assetRows').innerHTML=rows.length?table(['器材 · 查看试次','五指抓放','通过的手别','通过的摆姿','3 cm 通过 / 已判','5 cm 通过 / 已判','示例'],rows):'<p>这一筛选下没有记录。</p>';
  for(const b of all('[data-asset]'))b.onclick=()=>{expand(Number(b.dataset.asset));$('assetInfo').scrollIntoView({block:'nearest'})};
 }
 for(const b of all('[data-coverage]'))b.onclick=()=>apply(b.dataset.coverage);
 apply('pending');
 $('inventoryCSV').onclick=()=>csv('ominilab-glass-verified.csv',[['asset','name','trial','side','pose','axis_angle_deg','passed','duty_pct','slip_mm','tilt_deg','landing_mm','peak_N','support_checks','wall_s','issues','native_sha256','asset_sha256','movie'],...items.flatMap(a=>a.records.length?a.records.map(v=>[a.asset,a.label,v.id,v.hand,v.pose,v.angle,v.passed,v.duty,v.slip,v.tilt,v.landing,v.peak,v.checks,v.wall,v.issues.join('|'),v.native,v.source,v.movie]):[[a.asset,a.label]])]);
}
function measuredOverview(f){
 const m=f.metrics;
 const ids=f.task==='pour'?['guided50','fixed50','new30','wetTrial5','wetTrial6','pourFirst']:f.task==='cap'?['setDown','touchFour','brownSpin','bigBrown','bigClear','amberLoss','amberPull']:['level50','straight50','verifiedBlue','funnelBack','alcohol','alcoholL'];
 const available=ids.map(k=>db.films.find(t=>t.id===k)).filter(Boolean);
 if(available.length<2)return '';
 return '<div class="samples140" role="group" aria-label="相关实测">'+available.map(t=>'<button type="button" data-video="'+txt(t.id)+'" aria-pressed="'+(t.id===f.id)+'">'+txt(getName(t))+'</button>').join('')+'</div>';
}
function invalidWater(){
 const entries=db.pourSet.cases.filter(r=>r.fault);
 if(!entries.length)return '';
 return '<p class="blurb">'+entries.map(r=>'第 '+Number(r.id.split('_')[1])+' 组的初次仿真出现 GPU 初始化错误，首次记录无效。'+(r.trial.state==='done'?'表中仅计入相同计划复跑后的记录。':'同计划复跑尚未完成复核。')).join(' ')+'</p>';
}

function actions348(){
 const {water,caps,poses}=db.latest,slot=$('actions348');
 const med=arr=>median(arr).toFixed(2);
 const exportRows=(id,list)=>$(id).onclick=()=>{const keys=Object.keys(list[0]);csv(id+'.csv',[keys,...list.map(r=>keys.map(k=>r[k]??''))])};
 const tests=[['小透明瓶 · 五指触觉','small','caps196'],['小透明瓶 · 五指固定','small','caps196static'],['小透明瓶 · 三指对照','small','caps196tri'],['大棕瓶 · 五指调力','amber','index'],['大棕瓶 · 五指原方案','amber','base'],['大透明瓶 · 五指调力','clear','index'],['大透明瓶 · 五指原方案','clear','base']];
 const score=(q,k)=>q.filter(r=>r[k]).length+'/'+q.length;
 const capRows=tests.map(([label,bottle,kind])=>{
  const q=caps.filter(x=>x.bottle===bottle&&x.kind===kind);
  return [label,...[30,50].flatMap(radius=>{const a=q.filter(x=>x.radius===radius);return [score(a,'opened'),kind==='caps196tri'?'不适用':'<span class="'+border(a.filter(x=>x.strict).length>=8)+'">'+score(a,'strict')+'</span>']})];
 });
 const wRows=[30,50].map(mm=>{const q=water.filter(r=>r.radius===mm);return [mm/10+' cm',score(q,'first'),score(q,'passed'),med(q.map(r=>r.solve)),med(q.map(r=>r.sim/60)),Math.max(...q.map(r=>r.optical)).toFixed(2)]});
 slot.innerHTML='<h2>视觉倾倒　<a href="#pour/guided50">对照回放 ↗</a></h2>'+table(['接收杯偏移','首轮','补测后','规划 ms','仿真 min','最大定位误差 mm'],wRows)+'<p>左手抓 250 mL 烧杯，B 杯沿不同方向偏移，装液 22.4–44.9 mL。每次使用 7+3 帧 RGB，完成两次规划、倾倒和放回。5 cm 有一次显存故障，用同一计划补测。用时为完成试次的中位数。回放是独立对照。</p>'+download('pour348','下载倾倒记录')+
 '<h2>试剂瓶开盖　<a href="#cap/pairFive">配力对照 ↗</a></h2>'+table(['同位对照','3 cm 开盖','3 cm 五指','5 cm 开盖','5 cm 五指'],capRows)+
 '<p>左手旋开并持稳空瓶盖，未考核放盖。严格检查旋拧、提盖、移开与观察三个区间，每段五个指垫同时达到 0.05 N 的占比须 ≥95%，盖倾角和手内滑转均 ≤5°。同位对照不重复计入泛化范围。</p>'+download('cap348','下载开盖记录')+
 '<details><summary>姿态覆盖 · 查看各仪器的历史开发试验</summary><p>按源资产局部 Z 轴与世界竖直方向的夹角分类。含控制器调优、重复摆位和失败。表中为成功数 / 已复核次数，不能用来替代上面的双档验收。倾斜和倒置还缺完整数据。</p>'+table(['仪器','直立','平躺'],poses.map(x=>[txt(db.labels327[x.asset]),x.up,x.flat]))+'</details>';
 exportRows('pour348',water);exportRows('cap348',caps);
}

function progress426(){
 const x=db.latest.progress426;if(!x)return '';
 const sum=k=>x.plans.reduce((s,r)=>s+r[k],0), t=k=>sum(k).toFixed(3);
 const score=i=>{const a=x.right.filter(r=>r.round===i);return a.filter(r=>r.passed).length+' / '+a.length};
 return '<section id="progress426"><h2>五指抓取优化 · 开发组</h2><p>右手烧杯首轮通过 <b>'+score(1)+'</b>，未通过的摆位按中指和无名指承重调整腕部 0.5 mm，重试通过 <b>'+score(2)+'</b>。这组数据单独统计，不计入上方分档验收。</p>'+
 '<details><summary>查看右手重试与规划耗时</summary><p>悬停及搬运共 2,000 帧，要求五指同时承重至少 95%。累计 101 帧不达标后提前结束。</p>'+
 table(['摆位','轮次','切向偏移 mm','峰值 N','物理步','仿真秒','结果'],x.right.map(r=>[r.n,r.round,r.shift,r.peak.toFixed(2),r.steps,r.time.toFixed(1),r.passed?'通过':'指垫承重不足']))+
 '<p>另取左手烧杯 13 条已能规划的任务，用相同随机种子对照。按需采样跳过评分下界已超过当前最优可行解的方向。两组最终路径一致。下表按组累计，规划包含纯采样，不含物理仿真。</p>'+
 table(['方法','候选数','纯采样秒','规划秒'],[['全量',sum('full_draws'),t('full_sample_s'),t('full_plan_s')],['按需',sum('lazy_draws'),t('lazy_sample_s'),t('lazy_plan_s')]])+'</details></section>';
}


function pipette584(el){
 const exp=db.latest?.pipette584;if(!exp)return;
 const box=document.createElement('details');box.id='pipette584';
 box.innerHTML='<summary>平躺移液管 · 对照五指受力、倾角与滑移</summary><p>先选摆位与目标力，再拖动时间轴。点击「首次承力不足」定位低于 0.05 N 的手指。</p><div></div>';
 el.querySelector('#placement551').after(box);
 const root=box.querySelector('div').attachShadow({mode:'open'}),prior=cancel;
 let clean=()=>{};
 cancel=()=>{box.ontoggle=null;clean();prior()};
 box.ontoggle=()=>{
  clean();if(!box.open)return;
  root.innerHTML="<style>\n*{box-sizing:border-box}:host{display:block;margin:auto;max-width:1050px;padding:10px;color:#153649;background:#f1f6f8;font:16px/1.55 system-ui,sans-serif}\nh1{font-size:clamp(22px,4vw,34px);margin:6px 0}h2{font-size:19px}small{color:#435d70}section{padding:10px;margin-top:16px;background:white;border-radius:14px}\nselect,button{font:inherit;padding:6px 9px;border:1px solid #9ab7c5;color:#12485c;background:white;border-radius:7px;margin:4px;cursor:pointer}\nbutton[aria-pressed=true]{background:#12576a;color:white}table{width:100%;text-align:right;border-collapse:collapse;white-space:nowrap;font-variant-numeric:tabular-nums}td,th{padding:7px;border-bottom:1px solid #dfebed}td:first-child,th:first-child{text-align:left}\ntr.active{background:#e4f4f3}.bad{color:#a83222}.good{color:#007465}canvas{width:100%;height:215px;cursor:crosshair;display:block}input{width:100%;accent-color:#007465}.row{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.box{flex:1;min-width:88px;background:#eaf5f4;border-radius:8px;padding:10px}.box.bad{background:#ffebe5}summary{cursor:pointer}details{overflow-wrap:anywhere;margin-top:16px}#v{min-height:52px}\n@media(max-width:550px){:host{padding:0}section{padding:6px}thead{display:none}tr{display:grid;grid-template-columns:1fr 1fr;padding:6px 0}td,td:first-child{text-align:left;padding:3px;font-size:13px;border:0;white-space:normal}td:before{display:block;color:#455e6d;font-size:11px}td:nth-child(1):before{content:\"目标力\"}td:nth-child(2):before{content:\"最大倾角\"}td:nth-child(3):before{content:\"五指承力\"}td:nth-child(4):before{content:\"滑移\"}td:nth-child(5):before{content:\"放回误差\"}td:nth-child(6):before{content:\"结论\"}td[colspan]:before{content:\"状态\"}tr{border-bottom:1px solid #ccdbe2}}</style>\n<small>OMINILAB　 /　 ISAAC SIM　 /　 480 Hz</small>\n<h1>平躺移液管 · 五指力控实测</h1>\n左手抓放，40° V 形支架。以下为同摆位开发对照，未计入独立验收。仅完整记录可切换回放。\n<section><div class=\"row\"><label>摆位 <select id=\"pose\"></select></label><span id=\"pick\"></span></div>\n<div style=\"overflow:auto\"><table><thead><tr><th>目标力</th><th>最大倾角</th><th>五指承力</th><th>滑移</th><th>放回误差</th><th>结论</th></tr></thead><tbody></tbody></table></div>\n<small>100% 为原目标力。最大倾角须 ≤ 5°，五指同时承力须 ≥ 95%。结论来自完整抓放验收。</small></section>\n<section><div class=\"row\"><strong id=\"label\"></strong><select aria-label=\"曲线指标\" id=\"metric\"><option value=\"0\">倾角 °</option><option value=\"5\">小指 N</option><option value=\"4\">无名指 N</option><option value=\"3\">中指 N</option><option value=\"2\">食指 N</option><option value=\"1\">拇指 N</option><option value=\"6\">手内滑移 mm</option><option value=\"7\">手内转角 °</option></select></div>\n<canvas aria-label=\"当前试验的原生逐步曲线\"></canvas>\n<input id=\"tick\" type=\"range\" min=\"0\" max=\"3279\" aria-label=\"时间轴\">\n<div class=\"row\"><button id=\"play\">播放</button><button id=\"peak\">最大倾角</button><button id=\"weak\">首次承力不足</button></div>\n<p id=\"v\"></p><div class=\"row\" id=\"digits\"></div>\n<p id=\"info\"></p>\n<small>时间轴从抬升开始计时。红线段标出五指未同时承力的采样步。悬停和搬运合计 2,000 步，每指指垫受力均 ≥ 0.05 N 才计作同时承力。滑移和相对转角以悬停首帧为基准。</small>\n<details><summary>核对原生记录与手势计划</summary><p id=\"proof\"></p><button id=\"save\">导出当前曲线 CSV</button></details></section>\n";
  const records=exp.records,partial=exp.partial;
const $=id=>root.getElementById(id),pose=$('pose'),tick=$('tick'),metric=$('metric'),canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d');
let r,run=0;const f=(x,n=2)=>x.toFixed(n),names=['拇指','食指','中指','无名指','小指'];
for(const name of [...new Set(records.map(x=>x.name))]){let [,mm,id]=name.split('_');pose.add(new Option(mm+' mm · '+id,name))}
function stop(){cancelAnimationFrame(run);run=0;$('play').textContent='播放'}
function show(scale,keep=false){
 stop();let a=records.filter(x=>x.name===pose.value);r=a.find(x=>x.scale===scale)||a[0];
 $('pick').innerHTML=a.map(x=>'<button aria-pressed="'+(r===x)+'" data-scale="'+x.scale+'">'+x.scale+'%</button>').join('');
 root.querySelectorAll('[data-scale]').forEach(b=>b.onclick=()=>show(+b.dataset.scale,true));
 root.querySelector('tbody').innerHTML=a.map(x=>'<tr class="'+(x===r?'active':'')+'"><td>'+x.scale+'%</td><td>'+f(x.tilt)+'°</td><td>'+f(x.duty*100,2)+'%</td><td>'+f(x.slip,3)+' mm</td><td>'+f(x.landing,3)+' mm</td><td class="'+(x.passed?'good':'bad')+'">'+(x.passed?'通过':x.issues.map(v=>({upright:'倾角超限',five_loaded:'承力不足'}[v]||v)).join('、'))+'</td></tr>').join('');
 for(const item of partial.filter(x=>x.name===pose.value)){
 const row=root.querySelector('tbody').insertRow();row.insertCell().textContent=item.scale+'%';let msg=row.insertCell();msg.colSpan=5;msg.textContent=item.reason;
 }
 $('label').textContent='目标力 '+r.scale+'%';$('weak').disabled=!r.failed;
 $('proof').textContent='原生结果 SHA-256　'+r.native+'　计划 SHA-256　'+r.plan+'　运行耗时 '+r.sim+' 秒';
 $('info').textContent='悬停及搬运中共 '+r.failed+' 步承力不足，累计 '+f(r.failed/480,3)+' 秒。最大手内转角 '+f(r.turn)+'°。';
 if(!keep)tick.value=r.failed?r.rows.findIndex((v,i)=>i>=1280&&!v[8]):peak();draw()
}
function peak(){const y=Math.max(...r.rows.map(z=>z[0]));return r.rows.findIndex(v=>v[0]===y)}
function draw(){
 if(!canvas.isConnected)return;
 let k=+tick.value,m=+metric.value,z=r.rows[k],w=canvas.clientWidth,h=215,D=devicePixelRatio||1;
 canvas.width=w*D;canvas.height=h*D;ctx.scale(D,D);ctx.font='13px system-ui';let X=i=>40+(w-48)*i/3279;
 let gate=m===0?5:m<=5?.05:null,start=m>=6?1280:0,top=Math.max(gate||0,...r.rows.map(v=>v[m]))*1.12||1,Y=y=>183-y*149/top;
 for(const [a,b,n]of [[0,1280,'抬升'],[1280,1760,'悬停'],[1760,3280,'搬运']]){ctx.fillStyle=a===1280?'#dfefee':'#f4f7fa';ctx.fillRect(X(a),26,X(b)-X(a),158);ctx.fillStyle='#234759';ctx.fillText(n,X(a)+3,18)}
 ctx.fillText(f(top),0,38);ctx.fillText('0',10,183);
 if(gate!==null){ctx.fillStyle='#bd4e31';ctx.fillRect(X(m?1280:0),Y(gate),X(3279)-X(m?1280:0),1);ctx.fillText(String(gate),0,Y(gate))}
 ctx.beginPath();ctx.strokeStyle='#00716d';for(let i=start;i<3280;i++){ctx.lineTo(X(i),Y(r.rows[i][m]))}ctx.stroke();
 ctx.fillStyle='#bf4028';for(let i=1280;i<3280;i++)if(!r.rows[i][8])ctx.fillRect(X(i),188,Math.max(1,w/3279),6);
 ctx.fillStyle='#142b43';ctx.fillRect(X(k),23,1.5,175);
 $('v').textContent=(k<1280?'抬升':k<1760?'悬停':'搬运')+' · '+f(k/480,3)+' s · 原生步 '+(r.start+k)+' · 倾角 '+f(z[0])+'°'+(k>=1280?' · 滑移 '+f(z[6],3)+' mm · 相对转角 '+f(z[7])+'°':'');
 $('digits').innerHTML=names.map((n,i)=>'<div class="box '+(k>=1280&&z[i+1]<.05?'bad':'')+'">'+n+'<br><b>'+f(z[i+1],4)+' N</b></div>').join('')
}
function seek(i){stop();tick.value=i;draw()}
pose.onchange=()=>show(r.scale);tick.oninput=()=>seek(+tick.value);metric.onchange=draw;const observer=new ResizeObserver(draw);observer.observe(canvas);
canvas.onclick=e=>seek(Math.round((e.offsetX-40)*3279/(canvas.clientWidth-48)));
$('peak').onclick=()=>{metric.value=0;seek(peak())};
$('weak').onclick=()=>{let i=r.rows.findIndex((v,k)=>k>=1280&&!v[8]);metric.value=1+r.rows[i].slice(1,6).findIndex(v=>v<.05);seek(i)};
$('play').onclick=()=>{if(run)return stop();let i=+tick.value===3279?0:+tick.value,t=performance.now();function step(){tick.value=i+Math.floor((performance.now()-t)*.48);draw();if(+tick.value<3279)run=requestAnimationFrame(step);else stop()}step()};
$('save').onclick=()=>{let lines=['tick,tilt_deg,thumb_N,index_N,middle_N,ring_N,little_N,slip_mm,relative_deg,all_loaded'];r.rows.forEach((v,i)=>lines.push([r.start+i,...v.slice(0,6),...(i>=1280?v.slice(6):['','',''])].join(',')));let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/csv'}));a.download=r.name+'_'+r.scale+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
pose.value='pipe_30_04_v40';show(85);$('weak').click()

  clean=()=>{clean=()=>{};stop();observer.disconnect();root.replaceChildren()};
 };
}
function placement551(el){
 const x=db.latest?.placement551;if(!x)return;
 const panel=document.createElement('section'),token=seq;
 panel.id='placement551';
 panel.innerHTML='<p>每档测满后，至少 8 次通过才达标。500 mL 提高净空前后分开统计。下方同摆位对照不计入独立验收。</p>'+
 '<h3>100 mL 量筒 · 放回误差对照</h3><p>3 cm 偏移，第 1 次。左侧为原轨迹，右侧为腕部补偿后。黄圈标出计划接触点，青色标出实测接触。放回误差从 5.06 mm 降至 2.21 mm，门槛为 5 mm。</p>'+
 '<button id="front551">正面回放</button> <button id="side551">侧面回放</button> <span id="state551" role="status"></span>'+
 '<video hidden controls playsinline style="width:100%;max-width:100%" id="film551"></video>'+
 '<details><summary>查看 3 组同摆位开发复测与五指接触数据</summary><p>两次运行在搬运前的轨迹一致。复测仅用于评估补偿效果，不计入上表。接触记录对应录像中的第一组。</p>'+
 table(['摆位','原误差','补偿后'],x.pairs.map(r=>[r.trial.split('_')[1]+' mm · '+r.trial.split('_')[2],(+r.baseline_mm).toFixed(2)+' mm',(+r.retest_mm).toFixed(2)+' mm']))+
 download('points551','下载五指接触数据')+'</details>';
 el.querySelector('details').before(panel);
 $('points551').onclick=()=>csv('contacts551.csv',[Object.keys(x.contacts[0]),...x.contacts.map(r=>Object.values(r))]);
 const v=$('film551'),buttons=[$('front551'),$('side551')],status=$('state551'),before=cancel;
 let url;
 cancel=()=>{before();if(url){v.pause();v.removeAttribute('src');v.load();URL.revokeObjectURL(url)}};
 buttons.forEach((b,i)=>b.onclick=async()=>{
  buttons.forEach(a=>a.disabled=true);status.textContent='正在校验录像…';
  const play=!url||!v.paused;v.pause();
  try{
   const data=await mediaBytes(x.clips[i],token);if(token!==seq)return;
   const t=v.currentTime;
   if(url)URL.revokeObjectURL(url);
   url=URL.createObjectURL(new Blob([data],{type:'video/mp4'}));
   v.src=url;v.hidden=false;v.currentTime=t;
   status.textContent=i?'侧面':'正面';if(play)await v.play().catch(()=>{});
  }catch(e){status.textContent='加载失败，请重试'}
  finally{buttons.forEach(a=>a.disabled=false)}
 });
}
function contact511(box){
 const exp=db.latest?.contact511;if(!exp)return;
 const el=document.createElement('section');el.id='contact511';
 function score(group,mm){
  const rows=db.acceptance[2].filter(r=>r.group===group&&r.mm===mm&&['通过','失败'].includes(r.status));
  return rows.filter(r=>r.success).length+' / '+rows.length;
 }
 el.innerHTML='<h2>左右手 · 独立新摆位</h2><p>每档计划 10 次，分母仅含已复核的完整结论，包括接近时碰撞中止。快照日期 '+txt(db.generated.slice(0,10))+' UTC。</p>'+
 table(['已知器型','3 cm','5 cm'],[['左手 · 100 mL 量筒','ring484'],['左手 · 500 mL 量筒','ring487'],['左手 · 500 mL 提高净空','ring504'],['右手 · 酒精灯','ring507']].map(([v,g])=>[v,score(g,30),score(g,50)]))+
 '<details><summary>路径筛查耗时 · 同一批 20 条路径</summary><p>逐条检查 205 个关节配置，预热后耗时中位数从 '+exp.old+' ms 降到 '+exp.fast+' ms。最小间距、连杆和路径点逐条复核。此处仅计机械臂与桌面的间距计算。</p></details>'+
 '<h2>右手酒精灯 · 接触高度对照</h2><p>5 cm 偏移，三个已知失败摆位。原试验都在抬升前终止，调整后都完成抓放。这三次开发复测不计入独立验收。</p>'+
 '<label>选择摆位 <select id="choice511"><option value="0">01</option><option value="1">04</option><option value="2">10</option></select></label><p id="stats511"></p>'+
 '<svg viewBox="0 0 800 180" style="width:100%;background:#102632;border-radius:10px" role="img" aria-label="五指接触力随时间变化，纵轴从零到八牛顿"></svg>'+
 '<input id="range511" style="width:100%" aria-label="选择仿真时间" type="range"><p id="at511"></p><div id="digits511" style="display:flex;flex-wrap:wrap;gap:12px;background:#102632;padding:12px;border-radius:8px"></div>'+
 '<p>拖动滑块查看调整后的动作。每秒从 480 个物理步中抽取 60 帧，保留末帧。图中横轴为仿真时间，纵轴为接触力。</p>'+download('export511','下载当前摆位曲线');
 box.querySelector('.trio').after(el);placement551(el);pipette584(el);
 const svg=el.querySelector('svg'),slider=$('range511'),colors=['#7af1bf','#ffae62','#88a7ff','#e383ef','#f3ee76'];
 function render(){
  const a=exp.items[+$('choice511').value],v=a.x;
  $('stats511').textContent='抓取高度上调 '+a.dz+' mm · 放回误差 '+a.err+' mm · 仿真运行耗时 '+a.s+' 秒';
  svg.innerHTML='<g fill="white" font-size="16"><text x="6" y="19">8 N</text><text x="6" y="166">0 N</text></g>'+colors.map((color,j)=>'<polyline fill="none" stroke="'+color+'" stroke-width="1.8" points="'+v.map((r,k)=>[46+k*750/(v.length-1),164-r[4+j]*19].join(',')).join(' ')+'"/>').join('')+'<path stroke="white" d="M0 10V164"/>';
  slider.max=v.length-1;slider.value=v.findIndex(r=>r[1]==='AIR_HOLD');
  slider.oninput=()=>{
   const r=v[+slider.value];svg.querySelector('path').setAttribute('transform','translate('+(46+slider.value*750/slider.max)+' 0)');
   $('at511').textContent=r[0]+' 秒 · '+r[1]+' · 高度变化 '+r[2]+' mm · 倾角 '+r[3]+'°';
   $('digits511').innerHTML=colors.map((c,i)=>'<span style="color:'+c+'">指 '+(i+1)+'　'+r[i+4]+' N</span>').join('');
  };slider.oninput();
  $('export511').onclick=()=>csv(a.id+'.csv',[['time_s','phase','height_mm','tilt_deg','f1_N','f2_N','f3_N','f4_N','f5_N'],...v]);
 }
 $('choice511').onchange=render;render();
}

function feedback446(box){
 const x=db.latest?.feedback446;if(!x)return;
 const root=document.createElement('section'),token=seq;
 root.id='feedback446';
 const scores=(group,mm)=>{
  const rows=db.acceptance[2].filter(r=>r.group===group&&r.mm===mm&&!['待验','运行故障'].includes(r.status));
  return rows.length?rows.filter(r=>r.success).length+' / '+rows.length:'待复核';
 };
 const pair=x.flask[0];
 root.innerHTML='<h2>左手容量瓶 · 放置修正</h2><p>500 mL，5 cm 摆位。相同规划在放置前的 10,698 步完全一致。根据搬运末段的指垫接触法线微调手腕，落点误差从 <b>'+mm(+pair.prior_mm)+'</b> 降至 <b>'+mm(+pair.new_mm)+'</b>，限值 5 mm。</p>'+
 '<button id="load446" type="button">观看 Isaac Sim 同机位对照 · 17 秒</button><video hidden id="film446" controls playsinline aria-label="左侧为原计划，右侧为修正后轨迹"></video>'+
 '<details><summary>4 个已知失败摆位的开发复测</summary><p>录像按 480 Hz 物理记录每 80 步取一帧，2 倍速播放。失败侧末帧定格，数值取各自最后一步。</p>'+table(['摆位','原误差','修正后','手腕修正 Δx, Δy (mm)'],x.flask.map(r=>[txt(r.id),mm(+r.prior_mm),mm(+r.new_mm),txt(r.correction_mm)]))+download('left446')+'</details>'+
 '<h3>独立新摆位 · 仅统计已复核试次</h3>'+table(['容量瓶','3 cm','5 cm','批次'],[['500 mL','ring429'],['1 L','ring434']].map(([v,g])=>[v,scores(g,30),scores(g,50),g]))+
 '<p>已知器型，接触前给定位姿。两款均已独立完成 20 次复测。下方总表可查每次结果。</p>'+download('landing479','下载 40 次分阶段落点')+'<p>松手前有 4 次误差在 5 mm 以内，松手后超限。</p>'+
 '<details><summary>右手烧杯 · 首次 2/10，最多两次累计 8/10</summary><p>5 个已知摆位各施加两个方向的 1 mm 偏移。用首次抓取中最早的三个指垫接触点，与同位成功记录比对，估计平移并修正腕部路径。复位重试通过 6/8，合计 18 次仿真。这组开发实验未计入独立验收。</p>'+
 table(['摆位','偏移 x, y (mm)','首次','重试','估计误差','合计仿真秒'],x.right.map(r=>[txt(r.pose),fmt(+r.dx_mm,2)+', '+fmt(+r.dy_mm,2),r.first_pass==='True'?'通过':'失败',r.attempts==='1'?'无需重试':r.final_pass==='True'?'通过':'失败',mm(+r.error_mm),fmt(+r.physics_s,1)]))+download('right446')+'</details>';
 box.querySelector('.trio').after(root);
 if(x.landing)$('landing479').onclick=()=>csv('landing479.csv',[Object.keys(x.landing[0]),...x.landing.map(r=>Object.values(r))]);
 for(const [id,data]of [['left446',x.flask],['right446',x.right]])$(id).onclick=()=>csv(id+'.csv',[Object.keys(data[0]),...data.map(r=>Object.values(r))]);
 const button=$('load446'),v=$('film446'),before=cancel;
 let url;
 cancel=()=>{before();if(url){v.pause();v.removeAttribute('src');v.load();URL.revokeObjectURL(url)}};
 button.onclick=async()=>{
  button.disabled=true;button.textContent='正在校验录像…';
  try{
   const data=await mediaBytes(x.movie,token);if(token!==seq)return;
   url=URL.createObjectURL(new Blob([data],{type:'video/mp4'}));v.src=url;v.hidden=false;button.hidden=true;
   await v.play().catch(()=>{});
  }catch(e){button.textContent='加载失败，点击重试';button.disabled=false}
 };
}

function therm878(p,a){
 const modes={mesh:'网格积分惯量',auto:'自动估算惯量',curve:'侧向避让',direct:'原接近路径',stand:'原路径',refit:'腕部与拇指重规划',control:'原控制',window:'放宽闭合窗口',preload:'加快拇指预进',both:'同时调整两项',up16:'向上支撑 · 保持 16 帧',up48:'向上支撑 · 保持 48 帧'};
 const labels=['拇指','食指','中指','无名指','小指'],colors=['#126ab1','#ca4b17','#00806a','#9043ad','#986904'];
 const section=p.querySelector('#therm878'),pick=section.querySelector('select'),view=section.querySelector('figure');
 const rows=a.therm;
 for(const r of rows)pick.add(new Option(r.pose+' · '+r.support_deg+'° · '+modes[r.mode]+' · '+(r.passed?'通过':'失败'),r.id));
 pick.value=rows.find(r=>r.mode==='curve')?.id||rows.find(r=>r.mode==='refit'&&r.passed)?.id||rows[0].id;
 const pair=document.createElement('button');pair.id='pair950';pair.className='csv';
 pair.onclick=()=>{const r=rows.find(x=>x.id===pick.value);pick.value=r.mode==='mesh'?'t1075auto':r.mode==='auto'?'t1075mesh':r.mode==='curve'?'t1019direct':r.mode==='direct'?'t1019curve':r.pose+(r.mode==='refit'?'-stand':'-refit');update()};
 function render(){
  const r=rows.find(x=>x.id===pick.value),seq=a.forces.filter(x=>x.id===r.id);
  pair.hidden=!['refit','stand','curve','direct','mesh','auto'].includes(r.mode);
  pair.textContent=r.mode==='auto'?'查看网格积分':r.mode==='mesh'?'对照自动估算':r.mode==='curve'?'对照原接近路径':r.mode==='direct'?'查看侧向避让':r.mode==='refit'?'对照同支架原路径':'查看同支架重规划';
  const last=seq.at(-1).sec,peak=Math.max(1,Math.ceil(r.peak_N));
  const plot=(key,base,factor,color)=>'<polyline fill="none" stroke="'+color+'" stroke-width="2" points="'+seq.map(x=>(46+x.sec*540/last).toFixed(1)+','+(base-x[key]*factor).toFixed(1)).join(' ')+'"/>';
  const span=5*Math.max(1,Math.ceil(Math.max(...seq.map(x=>x.tilt_deg))/5)); const axis=[[22,peak+' N'],[126,'0 N'],[151,span+'°'],[227,'0°']].map(([y,t])=>'<path d="M46 '+y+'h540" stroke="#acbbc4"/><text x="1" y="'+(y+4)+'">'+t+'</text>').join('');
  const times=[0,1,2,3].map(i=>'<text x="'+(46+i*180)+'" text-anchor="middle" y="250">'+fmt(last*i/3,1)+'s</text>').join('');
  const stages={PRELOAD:'预载',LIFT:'抬起',AIR_HOLD:'悬停',CARRY:'搬运',PLACE:'放回',SETTLE:'落座',OPEN:'松手',CLEAR_FINGERS:'撤指',RETREAT:'撤手',OBSERVE:'终态观察'};
  view.innerHTML='<figcaption>'+tag(r.passed?'完整通过':'未通过',r.passed)+'　末阶段 '+txt(stages[r.last]||r.last)+'　预载承重 '+r.preload+'/10 帧　仿真 '+fmt(r.sim_s,1)+' 秒</figcaption>'+
  (r.approach_N!==''&&r.approach_N!=null?'<p>接近阶段单指峰值 '+fmt(+r.approach_N,2)+' N，提前接触 '+r.early_ticks+' 帧。原路径与侧向避让使用相同的抓姿、搬运和松手指令。</p>':'')+
  (r.id.startsWith('t1075')?'<p>内外件最大相对转角 '+fmt(r.relative_deg,2)+'°，上限 5°。视频逐帧显示该窗口峰值，下图显示外壳倾角。</p>':'')+
  (r.mode==='refit'?'<p>腕部高度变化 '+fmt(r.wrist_delta_mm,1)+' mm　拇指根部调整 +'+fmt(r.thumb_delta_rad,3)+' rad</p>':'')+
  '<p>单指峰值 '+fmt(r.peak_N,3)+' N　搬运最大倾角 '+deg(r.transport_deg)+(r.last==='OBSERVE'?'　终态偏角 '+deg(r.end_deg):'')+'</p>'+
  labels.map((t,i)=>'<span style="color:'+colors[i]+'">━ '+t+'</span>').join('　')+
  '<svg viewBox="0 0 610 260" role="img" aria-label="上图为五指力，下图为相对初始姿态的倾角。横轴从预载开始计时。">'+axis+times+colors.map((c,i)=>plot('finger'+(i+1)+'_N',126,104/peak,c)).join('')+plot('tilt_deg',227,76/span,'#13344d')+'</svg>'+
  '<small>上图为五指力，下图为倾角。横轴为预载开始后的仿真内时间，每 25 毫秒取均值。峰值按原始帧计算。记录 '+txt(r.native.slice(0,12))+'</small>';
 }
  const clips=db.latest.thermClips||[],play=document.createElement('button'),movie=document.createElement('video'),state=document.createElement('p');
 const token=seq,previous=cancel;
 let url,version=0;
 play.textContent='播放双机位回放';play.className='csv';movie.controls=true;movie.playsInline=true;movie.hidden=true;movie.style.width='100%';
 state.setAttribute('role','status');view.before(play,pair,state,movie);
 const clear=()=>{
  version++;movie.pause();movie.hidden=true;
  if(url){movie.removeAttribute('src');movie.load();URL.revokeObjectURL(url);url=null}
 };
 cancel=()=>{clear();previous()};
 const update=()=>{
  clear();render();play.disabled=false;
  play.hidden=!clips.some(c=>c.case===pick.value);
  state.textContent=play.hidden?'此试验仅有测量曲线。':/^t(1019|1075)/.test(pick.value)?'原速 RTX 回放，每帧汇总最多 16 个物理步的峰值。黄圈为计划目标，青点为同帧简化接触点。':'2 倍速 RTX 轨迹重渲染。右图黄圈为计划目标，青点为根据同帧接触记录重算的简化关键点。';
 };
 play.onclick=async()=>{
  const id=version,file=clips.find(c=>c.case===pick.value);
  if(!file||file.native!==rows.find(r=>r.id===pick.value).native)return;
  play.disabled=true;state.textContent='正在校验回放…';
  try{
   const data=await mediaBytes(file,token);
   if(id!==version||token!==seq)return;
   url=URL.createObjectURL(new Blob([data],{type:'video/mp4'}));movie.src=url;movie.hidden=false;play.hidden=true;
   state.textContent=/^t(1019|1075)/.test(pick.value)?'原速 RTX 回放。黄色为计划目标，青色为简化关键点，含背面投影。':'2 倍速 RTX 轨迹重渲染。青点来自同帧接触记录，含背面投影。';
   await movie.play().catch(()=>{});
  }catch(e){if(id===version){state.textContent='回放未能加载，请重新登录后重试。';play.disabled=false}}
 };
 const shortcut=document.createElement('button');shortcut.className='csv';shortcut.id='mesh1081';shortcut.textContent='查看 5 cm 内件偏转对照';
 shortcut.onclick=()=>{pick.value='t1075mesh';update()};pair.after(shortcut);
 pick.onchange=update;update();

}

function scope1026(a){
 if(!a.offsets)return '';
 const count=(v,status)=>v.filter(r=>r.status===status).length;
 const line=(label,v)=>[label,count(v,'passed'),count(v,'failed'),count(v,'no_path'),count(v,'pending')].map(String);
 return '<section id="scope1026"><h3>温度计 · 独立新摆位</h3>'+
 table(['偏移','通过','实测失败','无路径','待测'],[30,50].map(mm=>line(mm/10+' cm',a.offsets.filter(r=>+r.radius_mm===mm))))+
 '<p>左手横放，60° 支架，给定物体位姿。每档 10 次，目标 8 次通过。无路径计入失败。5 cm 前两次完成抓放，但部件相对转角超过 5°。</p>'+
 download('offsets819','独立摆位记录')+
 '<h3>开发补测 · 四个无路径摆位</h3>'+
 table(['偏移','腕部转角','抓放结果','部件相对转角'],a.recovery.map(r=>[r.radius_mm/10+' cm · '+r.n,r.angle+'°',({passed:'通过',failed:'未通过',pending:'待测'})[r.status],r.relative_deg!==''?fmt(+r.relative_deg,2)+'°':'—']))+
 '<p>保留独立测试中的原始失败。下方可切换第 7 个 5 cm 摆位的原路径与侧向避让回放。</p>'+download('recovery819','开发补测记录')+
 '<h3>开发计时 · 总耗时（秒）</h3>'+
 table(['步骤','次数','原版','优化版'],[...new Set(a.timed.map(r=>r.metric))].map(name=>{const v=a.timed.filter(r=>r.metric===name),sum=k=>fmt(v.reduce((x,y)=>x+Number(y[k]),0),2);return [name,String(v.length),sum('before_s'),sum('after_s')]}))+
 '<p>温度计拟合与重规划不含模型加载。移液器两条轨迹逐帧一致，整轮耗时还受并发负载影响。各行有重叠，不能相加。这些是已知器型的计时。</p>'+download('timed819','分项计时记录')+'</section>';
}
function progress936(a,done){
 if(!a.profile)return '';
 const count=(rows,k='passed')=>rows.filter(x=>x[k]==='True').length+'/'+rows.length;
 const timing=(method,key)=>a.profile.filter(x=>x.method===method).reduce((sum,r)=>sum+Number(r[key]),0).toFixed(2);
 const band=mm=>{const rows=done.filter(r=>Number(r.radius_mm)===mm);const n=rows.filter(x=>x.status==='passed').length;return [mm/10+' cm',n+'/'+rows.length,(10-rows.length)+' 次',(10-rows.length+n)+'/10']};
 return '<section id="progress936"><h3>独立抓放 · 柔性滴管</h3>'+
 table(['偏移','已通过 / 已测','待测','本轮最高可达'],[band(30),band(50)])+
 '<p>每档目标 8/10。最高可达假设剩余试次全部通过，开发复测单独统计。</p>'+
 '<h3>关键点简化 · 两组配对合计</h3>'+
 table(['用时（秒）','原方法','复用可行解'],[['简化计算','keypoint_s'],['物理步进','advance_s'],['整轮仿真','wall_s']].map(([name,k])=>[name,timing('old',k),timing('fast',k)]))+
 '<p>'+txt(a.profile[0].note)+'</p>'+download('profile819','下载分项计时')+
 '<h3>开发复测 · 完整抓放</h3>'+
 table(['调整','原方案','调整后'],[['提前松指 · 滴管',count(a.early,'before'),count(a.early,'after')],['更换支架 · 温度计',...[27,60].map(angle=>count(a.stands.filter(x=>Number(x.angle)===angle))) ],['60° 支架 · 重规划',...['stand','refit'].map(mode=>{const v=a.therm.filter(x=>x.mode===mode);return v.filter(x=>x.passed).length+'/'+v.length})]])+
 '<p>'+txt(a.stands[0].note)+'</p>'+
 download('early819','滴管配对记录')+download('stands819','支架配对记录')+'</section>';
}

function results819(box){
 const a=db.latest?.results819;if(!a)return;
 const p=document.createElement('details');p.id='results819';
 const done=a.drops.filter(x=>x.native),num=(n,d=2)=>Number(n).toFixed(d);
 const ratio=rows=>rows.filter(r=>r.passed==='True'||r.status==='passed').length+'/'+rows.length;
 const med=k=>{const v=a.bench.map(r=>Number(r[k])).sort((x,y)=>x-y),i=v.length/2;return num((v[i-1]+v[i])/2,3)};
 const pipe=(yaw,r)=>a.pipes.filter(x=>+x.yaw===yaw&&+x.radius===r);
 const fit=(rows,k)=>{const good=rows.filter(x=>x[k]==='True');return ratioFit(good,rows)+' · '+new Set(good.map(r=>r.pose)).size+' 姿态'};
 const ratioFit=(good,rows)=>good.length+'/'+rows.length;
 p.innerHTML='<summary>最新验收 · 温度计五指力、横放移液管 '+a.pipes.length+' 次，柔性滴管已复核 '+done.length+'/'+a.drops.length+'</summary>'+
 '<p>快照时间 '+txt(db.generated.slice(0,16).replace('T',' '))+' UTC。这里只比较指定姿态，不重复计入资产总数。</p>'+
 scope1026(a)+
 '<h3>内件转角 · 同摆位开发复测</h3>'+
 table(['摆位','自动估算','网格积分','整轮结果'],a.inertia1081.map(r=>[r.trial.slice(-5,-3)/10+' cm · '+r.trial.slice(-2),fmt(+r.baseline_relative_deg,2)+'°',fmt(+r.probe_relative_deg,2)+'°',(r.baseline_passed==='True'?'通过':'失败')+' → '+(r.probe_passed==='True'?'通过':'失败')]))+
 '<p>只改变内件质心和惯量的计算方式。5 cm 第 5 组改善，第 4 组退化。下方可切换第 5 组双机位录像。</p>'+download('inertia1081819','惯量复测记录')+''+
 (a.therm?'<section id="therm878"><h3>双刚体温度计 · 开发对照</h3><p>默认显示侧向避让。按对照按钮切换同一摆位的原路径。字母 A 至 E 表示较早的开发摆位，角度表示支架斜面。</p><label>选择试验　<select aria-label="选择温度计试验"></select></label><figure aria-live="polite"></figure>'+download('therm819','下载全部试验')+download('forces819','下载曲线数据')+'</section>':'')+
 '<h3>移液器 · 接近绕行开发复测</h3>'+
 table(['摆位','提前接触步数','绕行后运输峰值','整轮'],a.curve1081.map(r=>[r.case.slice(-5,-3)/10+' cm · '+r.case.slice(-2),r.old_approach_contact_steps+' → '+r.new_approach_contact_steps,deg(r.new_transport_deg),r.new_passed==='True'?'通过':'未通过']))+
 '<p>每秒 480 个物理步。只改接近路径，搬运倾角仍须全程不超过 5°。</p>'+download('curve1081819','绕行对照记录')+''+
 progress936(a,done)+
 '<h3>左手横放移液管 · Isaac Sim 完整抓放</h3>'+
 table(['中心朝向','偏移 3 cm','偏移 5 cm'],[20,32].map(y=>[y+'°',ratio(pipe(y,30)),ratio(pipe(y,50))]))+
 '<p>每格须独立达到 8/10。两个朝向都未通过双档验收。</p>'+download('pipes819','逐次抓放记录')+
 '<h3>柔性滴管 · 提前松指新摆位</h3>'+download('fresh1081819','提前松指独立记录')+''+
 table(['偏移','已测通过','待测'],[30,50].map(mm=>{const all=a.fresh1081.filter(r=>+r.radius_mm===mm),v=all.filter(r=>r.native);return [mm/10+' cm',ratio(v),String(all.length-v.length)]}))+
 '<h3>柔性滴管 · 原策略独立测试</h3><p>已复核样本通过 '+ratio(done)+'，另有 '+(a.drops.length-done.length)+' 次待复核。松手后的终态偏角上限为 5°。</p>'+
 table(['偏移 / 编号','规划 / 仿真（秒）','终态偏角','结果'],done.map(r=>[r.radius_mm/10+' cm / '+txt(r.trial.slice(-2)),num(r.total_plan_s,3)+' / '+num(r.sim_s),num(r.end_deg)+'°',r.status==='passed'?'通过':'失败']))+
 download('drops819','下载计划、计时与接触数据')+
 '<details><summary>开发对照 · 组合资产、搜索速度和拇指控制</summary>'+
 '<h3>组合资产 · 完整抓放通过 '+ratio(a.assemblies)+'</h3>'+
 table(['资产 / 角度','预载帧','峰值力 N','末阶段'],a.assemblies.map(r=>[(r.trial.startsWith('sample')?'样品管':'套筒')+' '+Number(r.trial.split('_')[1])+'°',txt(r.preload)+'/10',num(r.peak_N,3),txt(r.last)]))+
 '<p>预载完成后仍可能在起抬时超力。样品管出现塞体分离和求解器警告，保留失败记录。</p>'+download('assemblies819','组合资产原生记录')+
 '<h3>规划效率 · 静态检查</h3><p>同一批 '+a.bench.length+' 个候选，预热后复查耗时中位数从 '+med('baseline_s')+' 秒降到 '+med('optimized_s')+' 秒。检查结果逐项一致。该计时不含启动、采样、逆运动学及动态仿真。</p>'+
 download('bench819','复查耗时对照')+
 '<p>每个姿态从同一参考抓姿生成五个候选。下表显示静态合格候选数和至少有一个合格候选的姿态数。</p>'+
 table(['资产','修正前','修正后'],['sleeve','sample'].map((id,i)=>{const rows=a.fit.filter(r=>r.asset===id);return [i?'样品管':'套筒',fit(rows,'after'),fit(rows,'corrected_pass')]}))+
 download('fit819','候选拟合记录')+
 '<h3>拇指控制 · 同偏移配对</h3>'+
 table(['偏移 mm','闭合','峰值 N','落点误差 mm'],a.thumb.map(r=>[r.trial.includes('adj1')?'0.85':'1.25',r.trial.endsWith('fast')?'加速':'对照',num(r.peak_N,4),num(r.landing_mm,3)]))+
 '<p>两组加速后的峰值力略降，但落点误差都增加了。还不能据此认定抓放更稳定。</p>'+download('thumb819','拇指控制对照')+'</details>';
 box.querySelector('.trio').after(p);
 if(a.therm)therm878(p,a);
 for(const [key,rows] of Object.entries(a)){
  const keys=[...new Set(rows.flatMap(r=>Object.keys(r)))];
  $(key+'819').onclick=()=>csv(key+'819.csv',[keys,...rows.map(x=>keys.map(k=>x[k]))]);
 }
}

function angle699(box){
 const a=db.latest?.angle699;if(!a)return;
 const panels=document.createElement('details');panels.id='angles699';
 const sums=(rows,k)=>rows.reduce((s,x)=>s+Number(x[k]),0);
 const batches=['previous','replay','new36'].map(g=>a.search.filter(r=>r.group===g));
 const old=sums(batches[0],'wall_s'),now=sums(batches[1],'wall_s');
 const group=['32° · 三轮搜索','32° · 先换角度','36° · 新摆位'];
 const done=a.native.filter(x=>x.native);
 const f=a.flex.find(x=>x.trial==='drop3_b125_base');
 const b=a.batch,t=a.touch;if(!b||!t)return;
 const rows=[30,50].map(mm=>done.filter(x=>Number(x.radius_mm)===mm));
 const wins=r=>r.filter(x=>x.status==='passed').length;
 const rate=(100*(1-sums(b,'new_s')/old)).toFixed(1);
 const tests=[f,...t];
 panels.innerHTML='<summary>早期对照 · 横放移液管 20° · 3 cm 通过 '+wins(rows[0])+'/10，5 cm 通过 '+wins(rows[1])+'/10　查看逐次结果与柔性滴管对照</summary>'+
 '<h3>左手抓放 · 20° 中心朝向</h3><p>Isaac Sim 完整抓放。两档都需要至少 8/10，当前 5 cm 还差两次。用时为逐次累加，规划含拟合和避碰，仿真单独计时。</p>'+
 table(['偏移','通过','规划','仿真'],rows.map((r,i)=>[(3+i*2)+' cm',wins(r)+'/10',sums(r,'plan_s').toFixed(2)+' 秒',sums(r,'sim_s').toFixed(1)+' 秒']))+
 rows.map((r,i)=>'<p>'+(3+i*2)+' cm 失败项 · '+r.filter(x=>x.status==='failed').map(x=>'第 '+Number(x.n)+' 次 '+[['upright','倾角超限'],['five_loaded','五指承力不足'],['release','松手失败']].filter(([k])=>x.reason.includes(k)).map(x=>x[1]).join('、')).join('，')+'</p>').join('')+
 download('nativeData699','20 次抓放与受力记录')+
 '<h3>规划效率 · 32° 和 36°</h3><p>同一器型，每行各 20 次。32° 分批搜索保留原有 20 条轨迹，累计规划耗时减少 '+rate+'%。这是已知摆位的规划复测，未计入仿真和启动时间。</p>'+
 table(['朝向与策略','有路径','求解次数','累计规划'],[...batches.map((r,i)=>[group[i],r.filter(x=>x.path==='True').length+'/'+r.length,sums(r,'attempts'),sums(r,'wall_s').toFixed(2)+' 秒']),['32° · 分批搜索',b.filter(x=>x.identical==='True').length+'/'+b.length,sums(b,'new_attempts'),sums(b,'new_s').toFixed(2)+' 秒']])+
 '<p>先换角度的策略改变了 '+batches[1].filter(x=>x.same_seed_plan==='False').length+' 条轨迹。找到路径只代表规划可行。</p>'+
 download('angleData699','原始规划记录')+download('batchData699','分批搜索对照')+
 '<h3>柔性滴管 · GPU 物理开发试验</h3><p>调整拇指闭合速度，在检测到持续接触后切换。下表列出三个对照样本，最大倾角上限为 5°。</p>'+
 table(['控制与腕偏移','最大倾角','落点误差','结果'],tests.map((x,i)=>[['原版 1.25 mm','切换 0.85 mm','切换 1.25 mm'][i],Number(x.max_tilt).toFixed(2)+'°',Number(x.landing_mm).toFixed(2)+' mm',x.passed==='True'?'通过':'失败']))+
 '<p>通过样本的五指在悬停和搬运时同时承力的帧占 '+(100*Number(t[1].five)).toFixed(1)+'%。单次通过不足以证明改动有效，仍需重复测试。</p>'+
 download('flexData699','原版及变体记录')+download('touchData699','拇指切换记录')+'<p>数据快照 · '+txt(db.generated.slice(0,16).replace('T',' '))+' UTC</p>';
 box.querySelector('.trio').after(panels);
 for(const [id,rows] of [['angle',a.search],['native',a.native],['flex',a.flex],['touch',t],['batch',b]]){
  const keys=[...new Set(rows.flatMap(r=>Object.keys(r)))];
  $(id+'Data699').onclick=()=>csv(id+'699.csv',[keys,...rows.map(x=>keys.map(k=>x[k]))]);
 }
}

function pipe2020(parent,x){
 if(!x)return;
 const box=document.createElement('section');box.id='pipe2020';parent.append(box);
 const fmt=(v,u='',m=1)=>v==null||v===''?'—':(Number(v)*m).toFixed(2)+u;
 const tag={passed:'通过',failed:'失败',no_path:'无路径',pending:'待核验'};
 const strict=r=>r.status==='passed'?(Number(r.whole_peak||r.peak_all)<=5?'通过':'超角'):r.status==='failed'?'失败':'—';
 const rows=[...x.fixed,...x.alt];
 const done=rows.filter(r=>r.native);
 box.innerHTML='<h2>横放玻璃移液管 · 左手五指</h2><p>带支撑，54° ± 6°。独立抓放在 3 cm 和 5 cm 各通过 3/10，均低于目标 8/10。</p>'+
 '<p>开发复测先换用 −20° 腕角和搬运分指补偿，8 个无路径摆位再加密腕角并重选接触点。共 13 个摆位，已核验 '+done.length+' 个，抓放通过 '+done.filter(r=>r.status==='passed').length+' 个，其中全程倾角也在 5° 内的有 '+done.filter(r=>strict(r)==='通过').length+' 个。复测不计入独立成绩。</p>'+
 '<label>偏移距离 <select id="range2020"><option value="50">5 cm</option><option value="30">3 cm</option></select></label><div id="details2020"></div>'+
 '<p>耗时取最终所列策略的规划和原生仿真墙钟时间，未累计先前失败。横线表示未测或无数据。表格可横滑。</p>'+
 '<h3>悬停时补偿弱接触</h3><p>同摆位对照，首对为 36° 组，其余为 54° 组。五指同时承载率统计悬停与搬运，门槛 95%。</p>'+
 table(['摆位','控制','悬停失载步','五指承载','峰值力','全程峰角','抓放','加验全程 ≤5°'],x.hover.map((r,i)=>[r.trial.split('pipe_')[1].replace('_',' mm · '),i%2?'补偿':'原控制',r.phase_loss_hold||'—',fmt(r.duty,'%',100),fmt(r.peak_N,' N'),fmt(r.peak_all,'°'),tag[r.status],strict(r)]))+
 download('csv2020','换姿记录与原生摘要')+download('hold2020','悬停对照与原生摘要');
 const sel=box.querySelector('select');
 sel.onchange=()=>box.querySelector('#details2020').innerHTML=table(['编号','独立结果','原腕角','复测腕角','抓放','加验全程 ≤5°','原搬运峰角','复测搬运峰角','全程峰角','规划','仿真'],x.base.filter(r=>r.offset===sel.value).map(r=>{
 const v=x.alt.find(t=>t.case===r.case)||x.fixed.find(t=>t.case===r.case);
 return [r.case.slice(-2),r.label,r.roll+'°',...(v?[(r.angle||'-20')+'°',tag[v.status],strict(v),fmt(v.original_peak,'°'),fmt(v.tilt,'°'),fmt(v.whole_peak,'°'),fmt(v.plan_s,' s'),fmt(v.sim_s,' s')]:Array(8).fill('—'))]
 }));
 sel.onchange();
 function save(id,a){const keys=Object.keys(a[0]);csv(id+'.csv',[keys,...a.map(r=>keys.map(k=>r[k]))])}
 box.querySelector('#csv2020').onclick=()=>save('wrist',rows.map(r=>({...r,roll:x.fixed.includes(r)?-20:x.base.find(t=>t.case===r.case).angle,baseline_native:x.base.find(t=>t.case===r.case).native})));
 box.querySelector('#hold2020').onclick=()=>save('hold',x.hover);
}

function paired1863(parent,x){
 if(!x)return;
 const box=document.createElement('section');box.id='paired1863';
 box.innerHTML='<h2>五指控制 · 同路径复测</h2><p>左手开盖，3 cm 第 1 个摆位。每项一次，原组保留独立成绩。开发复测保持总预载不变，从食指和小指分别转给中指和无名指，末段沿用原设定。</p>'+
 '<label>选择瓶型 <select id="b1863"><option value="clear">透明瓶</option><option value="amber">棕瓶</option></select></label><div id="read1863"></div>'+
 '<p>旋拧共 5,280 步，任一指垫低于 0.05 N 即计为失载。旋拧与提盖的五指承载率均须达到 95%，并通过完整开盖验收。使用调整过的螺纹接触参数。</p>'+download('cap1863','开盖逐段数据')+
 '<h3>右手小烧杯 · 为什么没有抓起？</h3><p>HARIO 30 mL，两个候选各测两个摆位。三种控制均未形成持续对握。原控制提前终止，不能直接比较终点偏移。</p>'+
 table(['控制','自碰撞','抓放通过','预加载结束时平均水平偏移'],['cup1839','cup1843','cup1846'].map((g,i)=>{
 const r=x.cups.filter(v=>v.group===g);
 return [['原控制','防碰撞','防碰撞与分指时序'][i],r.filter(v=>v.pair).length+'/4',r.filter(v=>v.passed==='True').length+'/4',i?mm(r.reduce((s,v)=>s+Number(v.pre_shift_mm),0)/4):'提前停止']
 }))+'<p>候选 1、摆位 1 的小指在三次预加载中全程没有接触力。下表根据记录的指节和杯身位姿估算间隙，正值表示两者分离。滑块使用三次都有记录的仿真步。</p>'+
 '<label>采样时刻 <input type="range" id="time1863" min="0" value="0" style="width:95%"></label><div id="gap1863"></div>'+download('data1863','抓放逐次记录')+download('trace1863','小指间隙与力');
 parent.before(box);
 function caps(){
 const a=x.caps.filter(v=>v.bottle===$('b1863').value);
 $('read1863').innerHTML=table(['转移量 / N','承载率','失载步数','单指峰值','相对滑转','仿真耗时'],a.map(v=>[({'1830':'原组','1850':'0.02、0.03','1841':'0.04、0.06'})[v.group],tag(fmt(100*v.twist,2)+'%',v.passed==='True'),v.loss,fmt(v.peak,2)+' N',deg(v.slip),clock(Number(v.seconds))]))+
 '<details><summary>查看四段旋拧的失载步数</summary>'+table(['组别','第一段','第二段','第三段','第四段'],a.map(v=>[({'1830':'原组','1850':'小幅','1841':'大幅'})[v.group],...JSON.parse(v.cycles)]))+'</details>';
 }
 const slider=$('time1863'),ts=x.frames.filter(v=>v[0]===1839&&v[1]>=4768).map(v=>v[1]);
 slider.max=ts.length-1;slider.value=ts.length-1;
 function gaps(){
 const k=ts[+slider.value];
 $('gap1863').innerHTML='<p>第 '+k+' 步 · '+fmt(k/480,2)+' 秒</p>'+table(['控制','估算小指间隙','实测小指力'],x.frames.filter(v=>v[1]===k).map(v=>[({1839:'原控制',1843:'防碰撞',1846:'防碰撞与分指时序'})[v[0]],mm(v[2]),fmt(v[4],3)+' N']));
 }
 $('b1863').onchange=caps;slider.oninput=gaps;caps();gaps();
 for(const [id,items] of [['cap1863',x.caps],['data1863',x.cups]])$(id).onclick=()=>csv(id+'.csv',[Object.keys(items[0]),...items.map(v=>Object.values(v))]);
 $('trace1863').onclick=()=>csv('trace1863.csv',[['group','tick','gap_mm','fixed_reference_mm','force_N'],...x.frames]);
}

function study1827(parent,x){
 if(!x)return;
 const box=document.createElement('section');box.id='study1827';
 box.innerHTML='<h2>右手五指抓放 · 透明大试剂瓶</h2><p>新摆位复测，已知器型。每档 10 个位置，包含提起、搬运、松手与稳定放回。耗时为逐次仿真用时之和。</p>'+
 table(['偏移','通过','最大倾角','最大滑移','仿真合计'],[30,50].map(r=>{
 const a=x.rows.filter(t=>t.radius_mm===r);
 return [r/10+' cm',a.filter(t=>t.status==='passed').length+'/10',Math.max(...a.map(t=>t.tilt_deg)).toFixed(2)+'°',Math.max(...a.map(t=>t.slip_mm)).toFixed(3)+' mm',(a.reduce((s,t)=>s+t.sim_s,0)/60).toFixed(1)+' 分钟']
 }))+download('right1827','抓放逐次结果')+
 '<h3>左手开盖 · 同一批 40 个位置</h3><p>参考小瓶求解得到 38 条路径。直接按大瓶盖高求解得到 40 条，单项中位 '+x.median.toFixed(3)+' 秒。计时复用已有抓姿，未计入几何准备和仿真。原两项失败仍计入独立组。</p><p>5 cm 第 1 号位置开发补测，已核验 '+x.fix.length+'/2 项。</p>'+
 table(['瓶型','严格验收','旋拧五指承载','提盖五指承载','仿真耗时'],x.fix.map(v=>[v.trial.includes('amber')?'棕瓶':'透明瓶',tag(v.strict?'通过':'未通过',v.strict),(100*v.twist).toFixed(2)+'%',(100*v.extract).toFixed(2)+'%',Number(v.wall_s).toFixed(1)+' 秒']))+download('plans1827','40 项路径明细')+
 '<p>下方「透明瓶 · 调腕复测」为另一开发摆位（5 cm 第 4 号），浅蓝色瓶身用于观察遮挡。</p>';
 parent.before(box);
 for(const [id,key] of [['right1827','csv'],['plans1827','plan']])$(id).onclick=()=>{const a=document.createElement('a');a.download=id+'.csv';a.href=URL.createObjectURL(new Blob(['\ufeff',x[key].replace(/\n/g,'\r\n')],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
}

function audit1791(parent,x){
 if(!x)return;
 const box=document.createElement('section');box.id='audit1791';
 const pct=v=>(v*100).toFixed(2)+'%',n=v=>Number(v).toFixed(2);
 const rows=[...x.rows,x.again],r=x.release;
 box.innerHTML='<h2>开盖与放回 · 开发复测</h2><p>开盖扩展组前 '+x.rows.length+' 例全部打开，五指严格通过 '+x.rows.filter(v=>v.twist>=.95).length+' 例。使用调整过的螺纹接触参数，已知摆位，每例一次。棕瓶第 4 例单独调力复测，第四轮转给小指 0.08 N，旋拧承载率从 ' +pct(x.rows.at(-1).twist)+' 提至 ' +pct(x.again.twist)+'，仍未通过。下方录像来自较早批次。</p>'+
 '<label>查看开盖摆位　<select id="case1791">'+rows.map((v,i)=>{const [name,cm,k]=v.id.split('_');return '<option value="'+i+'">'+(name==='amber'?'棕瓶':'透明瓶')+' '+(+cm/10)+' cm · '+Number(k)+(v===x.again?' · 调力复测':'')+'</option>'}).join('')+'</select></label><div id="trace1791"></div>'+
 '<h3>增重倒置漏斗 · 左手 3 cm 第 9 例</h3><p>同一扰动下调整路线及松指，视觉纠偏每次重新计算。搬运误差相对实际起点计算，门槛 5 mm。间隙由实测关节轨迹复算。</p>'+
 table(['策略','最小台面间隙','松手后位移','搬运误差','峰值力','结果'],r.map((v,i)=>[['原路线','改线','改线并慢松指'][i],n(v.min_mm)+' mm',i?n(v.shift_mm)+' mm':'—',i?n(v.carry_mm)+' mm':'—',i?n(v.peak)+' N':'—',v.status==='passed'?'通过':i?'放回超差':'接触中止']))+
 '<details><summary>三次原生记录 SHA-256</summary>'+r.map(v=>'<p style="overflow-wrap:anywhere">'+txt(v.native)+'</p>').join('')+'</details>';
 parent.prepend(box);
 const menu=box.querySelector('select');menu.value=String(rows.length-1);
 menu.onchange=()=>{
  const v=rows[+menu.value];
  box.querySelector('#trace1791').innerHTML='<p>旋拧五指同时承载 '+pct(v.twist)+' · 提盖 '+pct(v.extract)+' · 单指峰值 '+n(v.peak)+' N · 仿真 '+n(v.wall)+' s</p><p>指垫受力达到 0.05 N 的时间占比。整段旋拧要求五指同时承载至少 95%。</p>'+
  table(['轮次','五指同时','拇指','食指','中指','无名指','小指'],v.rounds.map((q,k)=>[k+1,pct(q.full),...q.loaded.map(pct)]))+
  '<details><summary>原生记录 SHA-256</summary><p style="overflow-wrap:anywhere">'+txt(v.native)+'</p></details>';
 };menu.onchange();
}

function paired1720(parent,x){
 if(!x)return;
 const box=document.createElement('details');box.id='paired1720';
 box.innerHTML='<summary>四个摆位 · 逐指受力与掌盖滑移对照</summary><p>每种策略在选定摆位各测一次。曲线按 480 Hz 记录，读数保留四位小数。失载步数按原始指力计算。</p>'+"<label>摆位 <select id=\"p1720-pose\"><option>棕瓶 3 cm</option><option>透明瓶 5 cm</option><option>棕瓶 5 cm</option><option>透明瓶 3 cm</option></select></label>\n<div style=\"overflow:auto;max-width:100%\"><table style=\"min-width:580px\"><thead><tr><th>策略</th><th>承载率</th><th>失载步数</th><th>峰值滑移</th><th>峰值指力</th><th>严格验收</th></tr></thead><tbody id=\"p1720-rows\"></tbody></table></div>\n<p><label>阶段 <select id=\"p1720-phase\"><option>第 1 段</option><option selected>第 2 段</option><option>第 3 段</option><option>第 4 段</option></select></label>\n<label>观测 <select id=\"p1720-signal\"><option>拇指</option><option>食指</option><option selected>中指</option><option>无名指</option><option>小指</option><option>掌盖相对滑移</option></select></label></p>\n<canvas style=\"width:100%;height:245px;display:block\" id=\"p1720-chart\" aria-label=\"各策略在选定旋拧阶段的实测曲线\"></canvas>\n<input style=\"width:98%;box-sizing:border-box\" aria-label=\"旋拧阶段内仿真步\" type=\"range\" min=\"0\" max=\"1319\" value=\"1160\" id=\"p1720-step\">\n<div id=\"p1720-read\"></div><small>拖动滑块查阅 480 Hz 记录。横轴为该段内的时间，虚线表示指垫承载门槛。</small>\n<details><summary>实验记录摘要</summary><div id=\"p1720-ids\"></div></details>"+'<p>固定调力在第二段为中指增加 0.105 N。反馈策略根据前 80 步指垫与整指受力差，在非拇指之间重新分配最多 0.12 N。总目标力不变。仅展示已核验试次。</p>'+download('pairsCSV1720','全部摆位与策略明细');
 parent.append(box);

const data=x.groups, names=['基线','固定调力','旋拧前反馈','预载期反馈'],colors=['#135fa4','#b74b12','#00775e','#7647b9'],el=k=>document.getElementById('p1720-'+k);
function draw(){
 if(!box.open)return;
 const a=data[el('pose').selectedIndex],k=el('signal').selectedIndex,b=1320*el('phase').selectedIndex,t=+el('step').value,u=k===5?'°':' N',label=r=>'<b style="color:'+colors[r.strategy]+'">'+names[r.strategy]+'</b>';
 for(const r of a)if(!r.y){
  const str=atob(r.packed);
  if(str.length!==5280*12)throw Error('旋拧数据不完整');
  r.y=Array.from({length:5280},(_,i)=>Array.from({length:6},(_,j)=>{
   const offset=i*12+j*2;return (str.charCodeAt(offset)+256*str.charCodeAt(offset+1))/10000;
  }));
 }
 el('rows').innerHTML=a.map(r=>'<tr><td>'+label(r)+'</td><td>'+(100*r.twist).toFixed(2)+'%</td><td>'+r.loss_steps+'</td><td>'+r.slip.toFixed(2)+'°</td><td>'+r.peak.toFixed(2)+' N</td><td>'+(r.strict?'通过':'未通过')+'</td></tr>').join('');
 el('ids').innerHTML=a.map(r=>'<p>'+label(r)+' · '+txt(r.trial)+'<br><code>' +txt(r.native)+'</code></p>').join('');
 const cv=el('chart'),c=cv.getContext('2d'),w=cv.clientWidth,h=cv.clientHeight,d=devicePixelRatio||1;cv.width=w*d;cv.height=h*d;c.scale(d,d);
 const m=Math.ceil(10*Math.max(.15,...a.flatMap(r=>r.y.slice(b,b+1320).map(y=>y[k]))))/10,X=i=>52+(w-66)*i/1319,Y=z=>h-26-(h-40)*z/m;
 function line(x,y,q,r,color){c.beginPath();c.moveTo(x,y);c.lineTo(q,r);c.strokeStyle=color;c.stroke()}
 c.fillStyle='#475f70';c.font='12px sans-serif';
 for(let j=0;j<=4;j++){let z=j*m/4;line(52,Y(z),w-14,Y(z),'#dce6ed');c.fillText(z.toFixed(2)+u,1,Y(z)+4);c.fillText((1319*j/1920).toFixed(2)+'s',X(1319*j/4)-16,h-5)}
 if(k!==5){c.setLineDash([5,4]);line(52,Y(.05),w-14,Y(.05),'#a22');c.setLineDash([])}
 for(const r of a){c.beginPath();c.lineWidth=1.6;for(let i=0;i<1320;i++)c.lineTo(X(i),Y(r.y[b+i][k]));c.strokeStyle=colors[r.strategy];c.stroke()}
 line(X(t),12,X(t),h-26,'#314b59');
 el('read').innerHTML=(t/480).toFixed(3)+' 秒　'+a.map(r=>label(r)+' '+r.y[b+t][k].toFixed(4)+u).join('　')
}
for(const k of ['pose','phase','signal','step'])el(k).oninput=draw;

 const prev=cancel,observer=new ResizeObserver(draw);observer.observe(box);
 box.ontoggle=draw;
 cancel=()=>{observer.disconnect();box.ontoggle=null;prev()};
 $('pairsCSV1720').onclick=()=>{const a=document.createElement('a');a.download='Pairs1716.csv';a.href=URL.createObjectURL(new Blob(['\ufeff',x.report.replace(/\n/g,'\r\n')],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
}
function opening1695(parent,x){
 if(!x?.capReplay)return;
 const p=document.createElement('section'),clips=x.capReplay,token=seq,old=cancel;
 p.id='opening1695';
 p.innerHTML='<h2>左手五指开盖 · 开发回放</h2><p>录像使用调整后的螺纹接触参数。每个条件各测一次。原始螺纹参数的独立复测另行统计。</p>'+
 table(['瓶型与偏移','旋转','提盖','旋拧五指承载','单指峰值','仿真耗时'],clips.map(c=>[c.name+' '+c.cm+' cm',Number(c.angle).toFixed(2)+'°',Number(c.rise).toFixed(2)+' mm',tag((100*c.full).toFixed(2)+'%',c.passed),c.peak.toFixed(2)+' N',c.time.toFixed(1)+' s']))+
 '<div class="buttons">'+clips.map((c,i)=>'<button type="button" data-bottle="'+i+'">'+c.name+' '+c.cm+' cm</button>').join('')+'</div>'+
 '<p id="which1695" role="status"></p><video id="film1695" playsinline controls hidden style="width:100%;height:auto;max-width:1100px"></video>'+
 '<div class="buttons"><button type="button" data-phase="start">从头播放</button><button type="button" data-phase="second">第二段旋拧</button><button type="button" data-phase="lift">提盖</button></div>'+
 '<p>双视角使用不透明检查材质，按 Isaac Sim 位姿记录以 2 倍速回放。承载率按 480 Hz 全部旋拧步统计，每指至少 0.05 N。视频每 40 步取一帧。</p>'+download('frames1695','当前瓶逐帧指力')+download('stages1695','原三段录像的阶段统计');
 parent.before(p);
 const v=$('film1695'),state=$('which1695');
 let clip,url,version=0;
 function reset(){version++;v.pause();v.removeAttribute('src');v.load();v.hidden=true;if(url)URL.revokeObjectURL(url);url=null}
 cancel=()=>{reset();old()};
 function select(i){
  reset();clip=clips[i];
  for(const b of p.querySelectorAll('[data-bottle]'))b.setAttribute('aria-pressed',String(+b.dataset.bottle===i));
  state.textContent=clip.name+' · '+(clip.passed?'五指达标':'五指未达标')+'，请选择播放阶段。';
  p.querySelector('[data-phase="second"]').textContent=clip.id==='turn1698'?'第二段同一时刻':clip.passed?'第二段旋拧':'第二段中指失载';
 }
 for(const b of p.querySelectorAll('[data-bottle]'))b.onclick=()=>select(+b.dataset.bottle);
 for(const b of p.querySelectorAll('[data-phase]'))b.onclick=async()=>{
  const id=++version,key=b.dataset.phase;
  try{
   if(!url){
    state.textContent='正在校验录像…';
    const body=await movieBytes(clip,token);if(!body||id!==version||token!==seq)return;
    url=URL.createObjectURL(new Blob([body],{type:'video/mp4'}));v.src=url;v.hidden=false;
   }
   v.pause();v.currentTime=(clip[key]||0)+.001;
   state.textContent=clip.name+' · '+b.textContent+(key==='start'?'':'，已暂停，点击播放可继续。');
   if(key==='start')await v.play();
  }catch(e){if(id===version)state.textContent='播放失败，请确认登录状态后重试。'}
 };
 for(const key of ['frames1695','stages1695'])$(key).onclick=()=>{
  const a=document.createElement('a');a.download=(key==='frames1695'?clip.id:key)+'.csv';
  a.href=URL.createObjectURL(new Blob(['\ufeff',key==='frames1695'?clip.csv:x.contact],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 };
 select(0);paired1720(p,x.paired1720);audit1791(p,x.audit1791);study1827(p,x.study1827);paired1863(p,x.paired1863);pipe2020(p,x.pipe2020);
}
function rotation1671(parent,x){
 if(!x)return;
 const box=document.createElement('section');box.id='rotation1671';
 const kinds={cap314:'已调接触参数',limit1658:'原桌面 · 限速',mat1664:'防滑面 · 限速'};
 const ids=[...new Set(x.spin.map(r=>r.trial.split('/')[1]))];
 box.innerHTML='<h2>本轮复测 · 放回与开盖</h2><p>左手增重漏斗，在已知器型上独立抽取 5 mm 摆位误差方向。各档 10 次完整抓放，至少 8 次通过。</p>'+
 table(['偏移','通过','未通过','结论'],x.funnel.map(r=>[r.cm+' cm',r.pass+'/10',10-r.pass,tag(r.pass>=8?'达标':'未达标',r.pass>=8)]))+
 '<p>失败涉及松手或落点偏差。开发对照中，拇指退让前后分别通过 '+x.before+'/10 和 '+x.after+'/10。所有配对在策略启动前已经出现轨迹差异，无法确认改善原因。</p>'+
 download('stress1671','独立抓放明细')+
 '<h3>开盖开发对照 · 瓶身是否跟转？</h3><p>每组沿用同一批摆位。原始参数和仅增加求解迭代的两组均在手接触前中止。限制穿透修正速度后，原桌面和防滑面均进入旋拧，两组均未开盖。</p>'+
 '<label>选择摆位　<select id="bottle1671">'+ids.map((k,i)=>'<option value="'+i+'">'+(k.startsWith('amber')?'棕瓶':'透明瓶')+' · '+Number(k.split('_')[1])/10+' cm</option>').join('')+'</select></label>'+
 '<div id="degrees1671"></div><label>首轮旋拧　<output id="time1671"></output> 秒<input aria-label="旋拧进度" style="width:100%" type="range" min="0" max="1000" value="1000" id="slider1671"></label>'+
 '<p>手掌、瓶身取世界竖轴转角，开盖角取瓶盖相对瓶身的转角。已调接触参数组修改过内部摩擦和接触间隙，仅作开发参照。功能开盖与全程五指承载分开判定。</p>'+download('spin1671','旋拧与滑移明细');
 parent.before(box);
 function draw(){
  const rows=x.spin.filter(r=>r.trial.split('/')[1]===ids[+$('bottle1671').value]);
  const t=+$('slider1671').value/1000*Math.min(...rows.map(r=>r.last_tick-r.first_tick));
  $('time1671').textContent=(t/480).toFixed(2);
  $('degrees1671').innerHTML=table(['设置','手掌','瓶盖','瓶身','开盖角','最终功能'],rows.map(r=>{
   const p=r.samples.filter(y=>y[0]-r.first_tick<=t).at(-1);
   return [kinds[r.trial.split('/')[0]],deg(p[1]),deg(p[2]),deg(p[3]),'<b>'+deg(p[4])+'</b>',tag(r.opened?'开盖':'未开盖',r.opened)];
  }));
 }
 $('bottle1671').onchange=$('slider1671').oninput=draw;draw();
 for(const k of ['stress1671','spin1671'])$(k).onclick=()=>{const a=document.createElement('a');a.download=k+'.csv';a.href=URL.createObjectURL(new Blob(['\ufeff',x[k]],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
}

function independent1612(parent,x){
 if(!x)return;
 const p=document.createElement('section');p.id='independent1612';
 const ok=b=>b?'通过':'未通过', num=n=>n==null?'—':n.toFixed(2);
 const keys=Object.keys(x.files);
 const stages=x.groups.map(g=>[g.cm+' cm',g.before+'/10',g.hold+'/10',g.placed+'/10','<b>'+g.passed+'/10</b> · '+ok(g.passed>=8)]);
 p.innerHTML='<h2>增重漏斗 · 独立扰动复测</h2><p>左手五指，质量和惯量增加 30%。已知漏斗，沿用原抓姿计划，另加随机方向的 5 mm 初始偏移。两档分别要求至少 8/10。</p>'+
 table(['偏移','接触前纠偏','完成承重检查','放回双误差达标','完整通过'],stages)+
 '<p>各列单独计数。完整通过还要求五指同时承载、姿态稳定和安全撤离。下方录像来自开发集。</p>'+
 '<details><summary>逐次结果与失败原因</summary><p>放回误差按计划目标和实际起点加搬运距离分别计算，均须 ≤ 5 mm。用时从启动原生仿真算起，含观测与记录，不含抓姿搜索。</p>'+
 table(['偏移 · 序号','验收','计划 / 实际起点 · mm','五指同载','仿真 · 秒'],x.rows.map(r=>[r.cm+' cm · '+r.i,txt(r.reason),num(r.nominal)+' / '+num(r.actual),num(r.duty*100)+'%',num(r.wall)]))+
 download(keys[0],'独立复测明细')+'</details>'+
 '<details><summary>开发集 · 视觉复查与解码速度</summary><p>同一组 10 个条件下，起升前增加三帧观测。只有 '+x.adjust+' 例实际调整了搬运终点。两版结果分别为 '+x.old+'/10 和 '+x.now+'/10。</p>'+
 download(keys[1],'视觉复查明细')+
 '<p>另取两个标称负载计划，按相反顺序各跑两种解码器。总耗时含物理推进、解码、相机与记录，受机器负载影响。</p>'+
 table(['偏移','解码器','总计 / 解码 · 秒','计划误差 · mm','验收'],x.speed.map(r=>[r.cm+' cm',r.fast?'向量化':'原版',num(r.wall)+' / '+num(r.decode),num(r.nominal),txt(r.reason)]))+
 '<p>同一计划的首帧图像也可能有差异。单次提速不能证明通过率保持不变。</p>'+download(keys[2],'耗时分解')+download(keys[3],'完整验收明细')+'</details>'+
 '<details><summary>双刚体套管 · 小指承载</summary><p>温度计套管与盖子各自自由运动。改变小指尚未承载时的闭合步长，记录搬运时指力达到 0.05 N 的时间占比。</p>'+
 table(['步长 · rad','小指承载','最大相对转角','验收'],x.sleeve.map(r=>[r.step,num(r.duty*100)+'%',num(r.angle)+'°',ok(r.passed)]))+download(keys[4],'套管复核记录')+'</details>';
 parent.before(p);
 for(const key of keys)$(key).onclick=()=>{const a=document.createElement('a');a.download=key+'.csv';a.href=URL.createObjectURL(new Blob(['\ufeff',x.files[key]],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
}

function current1590(parent,x){
 if(!x)return;
 const p=document.createElement('section');p.id='current1590';
 const events=[['开始',0],['视觉纠偏',768],['首次接触',780],['首次受力',4222],['预载',5024],['抬升',7674],['悬停',8954],['搬运',9434],['放回',10954],['松手',12744]];
 const keys=['Funnel1562','Vision1562','Force1564','Stress1543','Stress1550'];
 const dl=i=>download(keys[i],['逐帧关键点','视觉观测','480 Hz 指力','原静置记录','延长静置记录'][i]);
 const cell=([a,b])=>(a?'通过':'失败')+' → '+(b?'通过':'失败');
 p.innerHTML='<h2>漏斗增重 30% · 左手五指回放</h2><p>开发复测中的一次成功抓放。5 cm 偏移，另加 5 mm 平面扰动。漏斗重 89.7 克，宽口朝下。最大倾角 2.27°，放回位置离计划目标 2.84 mm。</p>'+
 '<div class="buttons">'+events.map(([s,i])=>'<button type="button" data-jump1590="'+i+'">'+s+'</button>').join('')+'</div>'+
 '<video id="film1590" style="width:100%;height:auto;max-width:1100px" playsinline hidden controls></video><p id="status1590" role="status">点击阶段播放。俯视图取自当次相机，双视角由同一条 Isaac Sim 轨迹重渲染。</p>'+
 '<div id="trace1590" hidden><canvas style="width:100%;height:145px;cursor:crosshair" aria-label="五指力曲线，点击定位"></canvas><input id="step1590" style="width:100%;margin:0;box-sizing:border-box" aria-label="仿真步" type="range" min="0" max="14063" value="0"><p id="forces1590"></p></div>'+
 '<p>悬停和搬运的 2000 步中，五个指垫每步均达到 0.05 N。单指峰值 3.20 N。视频每帧对应 16 个仿真步。</p>'+dl(0)+dl(1)+dl(2)+'<p>原生记录 '+txt(x.source.native.slice(0,16))+'</p>'+
 '<details><summary>延长静置 0.53 秒，前后均通过 7/10</summary><p>同一批计划与初始扰动，3 例恢复、3 例退步、4 例保持通过。每种条件每档只测 1 次，箭头从原静置指向延长静置。独立扰动复测另计。</p>'+
 table(['条件','3 cm','5 cm'],x.matrix.map((r,i)=>[['标称','增重 30%','摩擦 0.40','快速搬运','组合扰动'][i],...r.map(cell)]))+
 '<p>组合扰动叠加增重 25%、摩擦系数 0.45 和快速搬运。放回须同时满足计划目标和实际起点加搬运距离两项误差均 ≤ 5 mm。</p>'+dl(3)+dl(4)+'</details>';
 parent.before(p);
 for(const k of keys)$(k).onclick=()=>{const a=document.createElement('a');a.download=k+'.csv';a.href=URL.createObjectURL(new Blob(['\ufeff',x.files[k]],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
 const token=seq,old=cancel,v=$('film1590'),state=$('status1590'),slider=$('step1590'),plot=p.querySelector('canvas'),colors=['#00765c','#2163ad','#bd441b','#8649ac','#96510b'];
 let url=null,version=0,data=null,back=null,idx=0;
 function show(n){
  if(!data||token!==seq)return;
  idx=Math.min(14063,Math.max(0,n));slider.value=idx;
  const w=plot.clientWidth,h=145;if(!w)return;
  if(!back||back.width!==w*2){
   back=document.createElement('canvas');plot.width=back.width=w*2;plot.height=back.height=h*2;
   const g=back.getContext('2d');g.scale(2,2);
   for(let i=0;i<=4;i++){g.fillStyle='#476477';g.fillText(i+' N',0,134-30*i);g.fillStyle='#d8e5eb';g.fillRect(28,131-30*i,w-28,1)}
   for(let k=0;k<5;k++){g.beginPath();g.strokeStyle=colors[k];g.lineWidth=1.2;data.forEach((r,i)=>g.lineTo(28+i*(w-29)/14063,131-r[k]*30));g.stroke()}
  }
  const g=plot.getContext('2d');g.drawImage(back,0,0);g.fillStyle='#202f40';g.fillRect(56+2*idx*(w-29)/14063,0,3,275);
  $('forces1590').innerHTML='第 '+idx+' 步 · 倾角 '+data[idx][5].toFixed(2)+'°　'+['拇指','食指','中指','无名指','小指'].map((s,k)=>'<span style="color:'+colors[k]+'">'+s+' '+data[idx][k].toFixed(2)+' N</span>').join('　');
 }
 const ro=new ResizeObserver(()=>show(idx));ro.observe(plot);
 cancel=()=>{version++;ro.disconnect();v.pause();v.removeAttribute('src');v.load();if(url)URL.revokeObjectURL(url);old()};
 function seek(n){v.pause();show(n);v.currentTime=Math.floor(idx/16)/30+.001}
 slider.oninput=()=>seek(+slider.value);
 plot.onclick=e=>seek(Math.round((e.offsetX-28)*14063/(plot.clientWidth-29)));
 v.ontimeupdate=()=>{if(!v.paused)show(Math.round(v.currentTime*480))};
 v.onseeked=()=>{if(Math.abs(v.currentTime*480-idx)>16)show(Math.round(v.currentTime*480))};
 v.onended=()=>show(14063);
 for(const b of p.querySelectorAll('[data-jump1590]'))b.onclick=async()=>{
  const id=++version;
  try{
   if(!url){
    state.textContent='正在校验录像…';const body=await movieBytes(x.movie,token);if(!body||token!==seq||id!==version)return;
    data=x.files.Force1564.trim().split(/\r?\n/).slice(1).map(s=>s.split(',').slice(2,8).map(Number));
    url=URL.createObjectURL(new Blob([body],{type:'video/mp4'}));v.src=url;v.hidden=false;$('trace1590').hidden=false;
   }
   seek(+b.dataset.jump1590);state.textContent='拖动滑块查看原始指力。右图黄圈为采样目标，青点为简化接触点。';await v.play();
  }catch(e){if(id===version)state.textContent='播放失败，请确认登录状态后重试。'}
 };
}

function pairs1540(parent,x){
 if(!x)return;
 const section=document.createElement('section');section.id='pairs1540';
 const keys=['Paired1519','Effect1537','Timing1503','Stress1522'];
 const dl=i=>download(keys[i],['40 次抓放记录','配对统计','逐次计时','16 次扰动记录'][i]);
 const rates=(data,names,n)=>table(['测试','五指','三指'],data.map((r,i)=>[names[i],...r.map(q=>q+'/'+n)]));
 section.innerHTML='<h2>左手抓漏斗 · 五指与三指</h2><p>已知器型，20 个独立新摆位。五指通过 17/20，三指通过 0/20。两组采用相同路径、总预载和额外 5 mm 平面扰动，各自通过相机纠偏。三指只启用拇指、食指和中指。</p>'+
 rates(x.radial,['3 cm','5 cm'],10)+
 '<p>两组每例均通过 60 次承重检查。三指有 19 例全程倾角超过 5°，13 例放回或松手失败，原因可重叠。五指有 2 例提前接触，2 例放回或松手失败，其中 1 例同时发生。</p>'+dl(0)+
 '<details><summary>稳定性 · 20 组中位数</summary>'+
 table(['指标','五指','三指'],x.measures.map((r,i)=>[['最大倾角 °','手内滑移 mm','手内转角 °','单指峰值 N','落点误差 mm'][i],...r]))+dl(1)+'</details>'+
 '<details><summary>效率 · 每档 10 次累计耗时</summary><p>基于同手已有参考。规划包含机械臂求解。仿真按试次相加，包含提前失败，不代表并行等待时间或未知器型首次采样耗时。</p>'+
 table(['偏移','首轮规划 s','重规划 s','仿真 s'],x.timing.map((r,i)=>[[3,5][i]+' cm',...r]))+dl(2)+'</details>'+
 '<details><summary>扰动开发 · 五指 4/8，三指 1/8</summary><p>重用两处摆位，每种条件各测两次。快速组将搬运动作从 2.67 秒缩至 1.67 秒，组合组同时增重 25%、将摩擦系数降至 0.45 并加快搬运。此处保留首次测量，后续重试单列。</p>'+
 rates(x.stress,['增重 30%','摩擦系数 0.40','快速搬运','组合扰动'],2)+dl(3)+'</details>';
 parent.before(section);
 for(const k of keys)$(k).onclick=()=>{const a=document.createElement('a');a.download=k+'.csv';a.href=URL.createObjectURL(new Blob(['\ufeff',x.files[k]],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
}

function current1524(parent,x){
 if(!x)return;
 const p=document.createElement('section');p.id='current1524';
 const events=[['开始',0],['视觉纠偏',512],['首次接触',3756],['预载',4768],['抬升',7418],['悬停',8698],['搬运',9178],['放回',10698],['松手',12488]];
 const keys=['Funnel1516','Vision1516','Force1517','Upright1509'];
 const dl=i=>download(keys[i],['逐帧关键点','视觉观测','480 Hz 指力','20 例验收明细'][i]);
 p.innerHTML='<h2>独立验收 · 左手带塞锥形瓶</h2><p>起始位姿已知。搬运时逐步修正腕部角度，检查完整抓放期间的倾角与放回误差，门槛分别为 5° 和 5 mm。</p>'+
 table(['偏移','通过','规划中位数','追加随机搜索','仿真累计'],x.summary.map(r=>[r.cm+' cm',tag(r.passed+'/10',r.passed>=8),r.median+' 秒',r.mc+' 次',r.sim+' 秒']))+
 '<p>两档均达到 8/10。5 cm 档有两次放回超限，误差为 7.80 和 5.06 mm。规划从已有抓姿开始，仿真时间按试次相加，含提前结束的失败。</p>'+dl(3)+
 '<h2>漏斗 · 视觉闭环回放</h2><p>左手 3 cm 档第 2 例，宽口朝下，细管朝上。额外施加 5 mm 平面扰动后，定位误差 0.41 mm，放回误差 2.02 mm。此处展示单次成功轨迹。</p>'+
 '<div class="buttons">'+events.map(([s,i])=>'<button type="button" data-jump1524="'+i+'">'+s+'</button>').join('')+'</div>'+
 '<video id="film1524" style="width:100%;height:auto;max-width:1100px" playsinline hidden controls></video><p id="status1524" role="status">点击阶段播放。俯视图取自当次相机，双视角由同一条 Isaac Sim 轨迹重渲染。</p>'+
 '<div id="trace1524" hidden><canvas style="width:100%;height:145px;cursor:crosshair" aria-label="五指力曲线，点击定位"></canvas><input id="step1524" style="width:100%;margin:0;box-sizing:border-box" aria-label="仿真步" type="range" min="0" max="13807" value="0"><p id="forces1524"></p></div>'+
 '<p>悬停和搬运的 2000 步中，五个指垫每步均达到 0.05 N。手内最大位移 0.016 mm，最大相对转角 0.034°。视频每帧对应 16 个仿真步。</p>'+dl(0)+dl(1)+dl(2)+'<p>原生记录 '+txt(x.source.native.slice(0,16))+'</p>';
 parent.before(p);pairs1540(p,x.pairs);current1590($('pairs1540'),x.heavy);independent1612($('current1590'),x.independent);if(x.independent?.rotation)rotation1671($('independent1612'),x.independent.rotation);if(x.independent?.rotation?.capReplay)opening1695($('rotation1671'),x.independent.rotation);
 for(const k of keys)$(k).onclick=()=>{const a=document.createElement('a');a.download=k+'.csv';a.href=URL.createObjectURL(new Blob(['\ufeff',x.files[k]],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
 const token=seq,old=cancel,v=$('film1524'),state=$('status1524'),slider=$('step1524'),plot=p.querySelector('canvas'),colors=['#00765c','#2163ad','#bd441b','#8649ac','#96510b'];
 let url=null,version=0,data=null,back=null,idx=0;
 function show(n){
  if(!data||token!==seq)return;
  idx=Math.min(13807,Math.max(0,n));slider.value=idx;
  const w=plot.clientWidth,h=145;if(!w)return;
  if(!back||back.width!==w*2){
   back=document.createElement('canvas');plot.width=back.width=w*2;plot.height=back.height=h*2;
   const g=back.getContext('2d');g.scale(2,2);
   for(let i=0;i<=4;i++){g.fillStyle='#476477';g.fillText(i+' N',0,134-30*i);g.fillStyle='#d8e5eb';g.fillRect(28,131-30*i,w-28,1)}
   for(let k=0;k<5;k++){g.beginPath();g.strokeStyle=colors[k];g.lineWidth=1.2;data.forEach((r,i)=>g.lineTo(28+i*(w-29)/13807,131-r[k]*30));g.stroke()}
  }
  const g=plot.getContext('2d');g.drawImage(back,0,0);g.fillStyle='#202f40';g.fillRect(56+2*idx*(w-29)/13807,0,3,275);
  $('forces1524').innerHTML='第 '+idx+' 步 · 倾角 '+data[idx][5].toFixed(2)+'°　'+['拇指','食指','中指','无名指','小指'].map((s,k)=>'<span style="color:'+colors[k]+'">'+s+' '+data[idx][k].toFixed(2)+' N</span>').join('　');
 }
 const ro=new ResizeObserver(()=>show(idx));ro.observe(plot);
 cancel=()=>{version++;ro.disconnect();v.pause();v.removeAttribute('src');v.load();if(url)URL.revokeObjectURL(url);old()};
 function seek(n){v.pause();show(n);v.currentTime=Math.floor(idx/16)/30+.001}
 slider.oninput=()=>seek(+slider.value);
 plot.onclick=e=>seek(Math.round((e.offsetX-28)*13807/(plot.clientWidth-29)));
 v.ontimeupdate=()=>{if(!v.paused)show(Math.round(v.currentTime*480))};
 v.onseeked=()=>{if(Math.abs(v.currentTime*480-idx)>16)show(Math.round(v.currentTime*480))};
 v.onended=()=>show(13807);
 for(const b of p.querySelectorAll('[data-jump1524]'))b.onclick=async()=>{
  const id=++version;
  try{
   if(!url){
    state.textContent='正在校验录像…';const body=await movieBytes(x.movie,token);if(!body||token!==seq||id!==version)return;
    data=x.files.Force1517.trim().split(/\r?\n/).slice(1).map(s=>s.split(',').slice(2,8).map(Number));
    url=URL.createObjectURL(new Blob([body],{type:'video/mp4'}));v.src=url;v.hidden=false;$('trace1524').hidden=false;
   }
   seek(+b.dataset.jump1524);state.textContent='拖动滑块查看原始指力。右图黄圈为采样目标，青点为简化接触点。';await v.play();
  }catch(e){if(id===version)state.textContent='播放失败，请确认登录状态后重试。'}
 };
}

function results1507(parent,x){
 if(!x)return;
 const el=document.createElement('section');el.id='results1507';
 const d=(key,label)=>download(key+'1507',label);
 const scores=x.summary,level=x.level.filter(r=>r.batch==='level1499');
 el.innerHTML='<h2>上一批独立验收 · 左手五指</h2><p>带塞锥形瓶 · 已知器型，起始位姿已知。每档独立测 10 次，至少 8 次完整抓放成功才达标。全程倾角上限 5°，放回误差上限 5 mm。</p>'+
 table(['偏移','通过','规划中位数','追加随机搜索','仿真累计'],scores.map(r=>[r.cm+' cm',tag(r.passed+'/10',r.passed>=8),r.planning+' 秒',r.mc+' 次',r.simulation+' 秒']))+
 '<p>规划包含已有抓姿的接触拟合和机械臂求解。仿真时间为逐例相加，包含失败提前结束的试次。两项均不代表未知器型从零采样耗时。</p>'+d('trial','锥形瓶 20 例')+
 '<h3>漏斗 · 视觉闭环配对</h3><p>同一批摆位额外施加 5 mm 初始扰动。接触前须完成有效纠偏，放回后相对实际起点和计划起点的目标误差都须在 5 mm 内。</p>'+
 table(['偏移','原方案','视觉纠偏后','目标'],scores.map(r=>[r.cm+' cm',r.before+'/10',r.after+'/10','8/10']))+d('vision','漏斗 20 组配对')+
 '<details><summary>开发复测 · 视觉纠偏与腕部补偿</summary><p>以下使用已测摆位，不计入独立验收。扩大漏斗纠偏范围，连续三帧一致时最多修正 9.5 mm。4 个失败案例与 1 个成功对照均通过。</p>'+d('dev','漏斗 5 例')+
 '<p>锥形瓶在搬运时调整腕部角度，4 个成功对照全部保留，4 个失败中恢复 2 个。下表按全程倾角判定，包含松手阶段。</p>'+
 table(['偏移与编号','落点误差','全程最大倾角','结果'],level.map(r=>[Number(r.id.slice(-5,-3))/10+' cm · '+r.id.slice(-2),mm(+r.landing_mm),Number(r.full_tilt_deg).toFixed(2)+'°',r.strict==='True'?'通过':'失败']))+
 d('level','腕部补偿前后 8 组')+'</details>';
 parent.before(el);current1524(el,x.current);
 for(const key of ['trial','vision','dev','level']){
  const a=x[key],keys=Object.keys(a[0]);
  $(key+'1507').onclick=()=>csv(key+'1507.csv',[keys,...a.map(r=>keys.map(k=>r[k]))]);
 }
}

function replay1470(box,x){
 if(!x)return;
 const p=document.createElement('section');p.id='replay1470';
 const last=x.cross.at(-1),actions=['完整回放','预载','抬升','搬运','放回','松手'];
 const dl=(k,s)=>download(k+'1470',s);
 p.innerHTML='<h2>历史回放 · 带塞锥形瓶左手五指</h2><p>第二组独立摆位，已知器型与起始位姿。两组摆位不同，不能直接用分数差衡量算法改进。</p>'+
 table(['偏移','第一组','第二组','放回失败','第二组验收'],x.summary.slice(2).map((r,i)=>[r.offset_cm+' cm',x.summary[i].passed+'/10',r.passed+'/10',r.placement_failed,tag(+r.passed>=8?'达标':'未达标',+r.passed>=8)]))+
 '<h3>5 cm 第 1 例 · 交叉校正后通过</h3><p>取另一摆位的放回偏差修正搬运路径。此例为开发复测，落点误差 '+mm(+last.landing_mm)+'，空中最大倾角 '+fmt(+last.max_tilt_deg,2)+'°。独立成绩保留原判。</p>'+
 '<div class="buttons">'+actions.map((s,i)=>'<button type="button" data-flask="'+x.steps[i]+'">'+s+'</button>').join('')+'</div>'+
 '<video hidden controls playsinline id="flask1470" style="width:100%;max-width:1100px"></video><p id="state1470" role="status">Isaac Sim 原生轨迹双视角重渲染 · 黄圈为五指目标，青点为简化接触点，含背面投影。</p>'+
 dl('frames','逐帧指力与像素坐标')+dl('second','第二组 20 例')+
 '<details><summary>开发复测 · 交叉校正与减半补偿</summary>'+
 table(['偏移','独立首试','换腕姿','交叉校正'],[0,3].map(i=>[(i?5:3)+' cm',...x.cross.slice(i,i+3).map(r=>mm(+r.landing_mm))]))+
 '<p>以上为两档第 1 例的落点误差。另选 2 例失败和 2 例成功对照，将欠载时的关节路径补偿减半，结果如下。</p>'+
 table(['摆位','调整前','调整后','完整抓放'],x.half.map(r=>[Number(r.id.slice(-5,-3))/10+' cm · '+r.id.slice(-2),mm(+r.before_mm),mm(+r.landing_mm),tag(r.status==='passed'?'通过':'失败',r.status==='passed')]))+
 dl('cross','交叉校正')+dl('half','减半补偿')+dl('summary','计时与稳定性')+'<p>原生记录 '+txt(x.hash.slice(0,16))+' · 规划 '+txt(x.plan.slice(0,16))+'</p></details>';
 box.querySelector('.trio').after(p);results1507(p,x.results);
 for(const k of ['second','cross','half','summary']){
  const a=x[k],keys=Object.keys(a[0]);$(k+'1470').onclick=()=>csv(k+'1470.csv',[keys,...a.map(v=>keys.map(f=>v[f]))]);
 }
 $('frames1470').onclick=()=>{
  const a=document.createElement('a');a.download='Flask1466.csv';
  a.href=URL.createObjectURL(new Blob(['\ufeff',x.frames],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
 };
 const token=seq,previous=cancel,v=$('flask1470'),state=$('state1470');let url=null,version=0;
 cancel=()=>{version++;v.pause();v.removeAttribute('src');v.load();if(url)URL.revokeObjectURL(url);previous()};
 for(const b of all('[data-flask]',p))b.onclick=async()=>{
  const i=++version;
  try{
   if(!url){
    state.textContent='正在校验录像…';
    const body=await movieBytes(x.movie,token);if(token!==seq||i!==version||!body)return;
    url=URL.createObjectURL(new Blob([body],{type:'video/mp4'}));v.src=url;v.hidden=false;
   }
   v.currentTime=Number(b.dataset.flask)/30;state.textContent='开发复测 · '+b.textContent+' · 黄圈为采样目标，青点为简化接触点，含背面投影。';await v.play();
  }catch(e){if(token===seq&&i===version)state.textContent='录像未能播放，请确认登录状态后重试。'}
 };
}
function fit1451(box,x){
 if(!x)return;
 const p=document.createElement('section');p.id='fit1451';
 const count=(a,k)=>a.filter(v=>v[2]===k).length;
 const summary=[30,50].map(n=>{
  const a=x.hold.filter(v=>v[0].split('_')[1]==n),ok=count(a,'passed');
  return [n/10+' cm',ok+'/'+a.length,count(a,'no_path'),count(a,'failed'),tag(ok>=8?'达标':'未达标',ok>=8)];
 });
 const med=i=>{const a=x.timing.map(v=>v[i]).sort((a,b)=>a-b);return fmt((a[a.length/2-1]+a[a.length/2])/2,2)};
 const get=(k,t)=>download(k+'1451',t);
 p.innerHTML='<h2>第一组 · 锥形瓶采样与重试</h2><p>已知器型的新摆位，提供起始位姿。每档独立测试 10 次，至少通过 8 次达标。未找到路径也计失败。</p>'+
 table(['偏移','完整抓放','无路径','放回失败','验收'],summary)+
 '<details><summary>失败后重采 · 同一摆位比较五种方案</summary><p>5 cm 组第 2 例。落点误差须 ≤ 5 mm，空中倾角须 ≤ 5°，同时检查承重、五指接触与释放。开发复测单独记录。</p>'+
 table(['调整','落点误差','空中倾角','单指峰值','验收'],x.pair.map((v,i)=>[['首次重采','加快补力','改搬运路线','补力与路线','重拟腕姿和指垫'][i],mm(v[5]),fmt(v[6],2)+'°',fmt(v[7],2)+' N',tag(v[2]==='passed'?'通过':'失败',v[2]==='passed')]))+
 get('pair','开发对照')+get('hold','首轮明细')+'</details>'+
 '<details><summary>放回误差 · 第 4 例从首试到第二次重采</summary><p>同一 5 cm 摆位，保持目标不变。规划包含候选拟合及路径求解。原生仿真单独计时，包含启动时间。</p>'+
 table(['轮次','规划','原生仿真','落点误差','验收'],x.retry.map((v,i)=>[['首试','重采 1','重采 2'][i],fmt(v[3],2)+' 秒',fmt(v[4],1)+' 秒',mm(v[5]),tag(v[2]==='passed'?'通过':'失败',v[2]==='passed')]))+
 get('retry','逐轮数据')+'</details>'+
 '<details><summary>采样效率 · 候选生成与拟合 '+med(6)+' 秒 → '+med(7)+' 秒</summary><p>同一锥形瓶，两组随机种子，8 个候选截点各重复 4 次。每次生成 32,768 个候选，按评分下界分批拟合，截点前的候选顺序和接触位置一致。这里展示中位数，不含路径求解和仿真，未见器型需另测。</p>'+get('timing','计时明细')+'</details>';
 box.querySelector('.trio').after(p);
 for(const [k,a]of Object.entries(x)){
  const cols=k==='timing'?'group,case,repeat,rank,draws,fitted,full_s,lazy_s':'case,batch,status,plan_s,simulation_s,landing_mm,tilt_deg,peak_N,native_sha256';
  $(k+'1451').onclick=()=>csv(k+'1451.csv',[cols.split(','),...a.map(v=>v.map(t=>t??''))]);
 }
}
function paired1398(box,r){
 if(!r)return;
 const p=document.createElement('section');p.id='paired1398';
 const label=v=>{const [,n,i]=v.id.split('_');return (+n/10)+' cm · '+i};
 const result=v=>v.status==='passed'?tag('通过'):tag(v.reason==='AIR_HOLD_FAILED'?'悬停失败':'放回失败',false);
 const get=(k,t)=>download(k+'1398',t);
 p.innerHTML='<h2>五指抓放 · 锥形瓶落点校正</h2><p>左手带塞锥形瓶，两次搬运均通过 60 次支撑检查。按两次放回偏差的均值调整手腕路径，目标落点不变。两例在原摆位复测通过，尚未证明能迁移到新摆位。</p>'+
 table(['开发摆位','校正前','校正后','落点门槛','完整抓放'],r.align.map(v=>[label(v),mm(v.before_mm),mm(v.landing_mm),'≤ 5 mm',result(v)]))+
 '<details><summary>接触与稳定性 · 加快闭合也导致一次退化</summary><p>两次悬停失败恢复到搬运阶段，仍未放准。原先通过的对照也超过落点门槛。五指同时接触表示抬升时五指受力均达到 0.03 N 的帧占比。</p>'+
 table(['摆位','控制','五指同时接触','抬升高度','完整抓放'],r.grip.map((v,i)=>[label(v),i%2?'欠载时加快闭合':'原控制',pct(v.all5_pct),mm(v.lift_mm),result(v)]))+
 get('grip','指力对照')+get('align','落点校正')+'</details>'+
 '<details><summary>避碰与效率 · 漏斗 6/6，烧杯 2/2</summary><p>已知失败摆位的开发复测，保留独立测试原判。规划计时含同次失败搜索，烧杯只计新增的绕杯壁搜索。仿真耗时包含进程启动，在并发负载下测量。</p>'+
 table(['器型','摆位','规划','原生仿真','落点误差'],[...r.funnel,...r.arc].map(v=>[v.id.startsWith('funnel')?'漏斗':'500 mL 烧杯',label(v),fmt(v.planning_s,2)+' 秒',fmt(v.sim_s,1)+' 秒',mm(v.landing_mm)]))+
 get('funnel','漏斗')+get('arc','烧杯')+'</details>';
 box.querySelector('.trio').after(p);
 for(const [k,a] of Object.entries(r)){
  const keys=Object.keys(a[0]);$(k+'1398').onclick=()=>csv(k+'1398.csv',[keys,...a.map(v=>keys.map(f=>v[f]))]);
 }
}
function loop1342(box,x){
 const l=x?.loop;if(!l)return;
 const r=l.rows,p=document.createElement('section');p.id='loop1342';
 const rate=(rows,key='status')=>rows.filter(a=>a[key]==='passed').length+' / '+rows.length;
 const get=(key,name)=>download(key+'1342',name);
 const summary=rows=>rate(rows.filter(v=>['passed','failed','no_path'].includes(v.status)))+'，待验 '+rows.filter(v=>!['passed','failed','no_path'].includes(v.status)).length;
 const sec=k=>fmt(r.reuse.reduce((a,v)=>a+Number(v[k]),0),3);
 p.innerHTML='<h2>五指抓放 · 视觉纠偏与松手</h2><p>漏斗额外偏移 3 mm 后，首次放回失败。末两帧位置一致时执行纠偏，同一摆位复测通过。以下为开发对照。</p>'+
 table(['漏斗视觉策略','估计误差','目标落点误差','完整抓放'],r.offset.map((v,i)=>[i?'末两帧一致':'三帧不一致，未修正',mm(+v.error_mm),mm(+v.nominal_landing_mm),tag(i?'通过':'失败',!!i)]))+
 '<details><summary>查看相机输入与纠偏时刻</summary><div class="sensors"></div><p>红圈标出检测中心。第 512 步修正 (+1.08, −4.11) mm。落点按名义搬运目标计算。另有三个已知摆位经过在线视觉修正，完整抓放通过 '+rate(r.rgb)+'，其中两个原先失败。</p>'+get('offset','偏移对照')+get('rgb','原摆位')+'</details>'+
 '<details><summary>移液器 · 三种松手策略</summary>'+table(['偏移','原策略','退指并同步松夹','只提前退指'],[30,50].map(n=>[n/10+' cm',...['original','paired','clear'].map(k=>rate(r.pipe.filter(v=>+v.mm===n),k))]))+'<p>同一批摆位配对。5 cm 第 07 组恢复，第 09 组松手后倾角增至 5.79°，仍需优化。</p>'+get('pipe','逐组对照')+'</details>'+
 '<details><summary>泛化 · 新摆位与未解决器型</summary><p>按已判定次数计算，含无路径。右手棕色试剂瓶新摆位通过 '+summary(r.hold)+'。此前六个失败摆位已在开发复测恢复，未并入新摆位。左手横放蛇形冷凝管 +14° 至 +23° 通过 '+summary(r.coil)+'。</p><p>小烧杯左右手共 12 组修正后仍未通过几何门槛，未进入动态验证。</p>'+get('hold','试剂瓶新摆位')+get('amber','旧失败组')+get('coil','冷凝管')+get('cup','小烧杯拟合')+'</details>'+
 '<details><summary>效率 · 已知试剂瓶的候选复用</summary><p>5 个摆位的候选生成与网格拟合累计从 '+sec('fresh_s')+' 秒降至 '+sec('cache_including_build_s')+' 秒，包含首次建库。每组 2048 个候选，复用前后选中方案一致。该计时不含路径求解与仿真，不能代表陌生器型首次采样速度。</p>'+get('reuse','配对计时')+'</details>';
 box.querySelector('.trio').after(p);
 for(const a of l.pics){
  const fig=document.createElement('figure'),img=new Image(),mark=document.createElement('i'),cap=document.createElement('figcaption');
  img.src='data:image/jpeg;base64,'+a.jpg;img.alt='漏斗原生相机第 '+a.step+' 步';cap.textContent='第 '+a.step+' 步';
  mark.style.left=a.center[0]/6.4+'%';mark.style.top=a.center[1]/4.8+'%';
  const wrap=document.createElement('div');wrap.append(img,mark);fig.append(wrap,cap);p.querySelector('.sensors').append(fig);
 }
 for(const [k,a] of Object.entries(r)){
  const keys=Object.keys(a[0]);$(k+'1342').onclick=()=>csv(k+'1342.csv',[keys,...a.map(v=>keys.map(f=>v[f]))]);
 }
}
function edge1275(box,x){
 const e=x?.edge;if(!e)return;
 const panel=document.createElement('section');panel.id='edge1275';
 const count=(rows,k='status',v='passed')=>rows.filter(r=>r[k]===v).length;
 const score=rows=>count(rows)+' / '+rows.length;
 const by=mm=>e.yaw.filter(r=>+r.radius_mm===mm);
 const mid=(a,k)=>fmt(median(a.filter(r=>r[k]).map(r=>+r[k])),2);
 const over=e.margin.filter(r=>Math.min(+r.start_mm,+r.end_mm)<0);
 const route=k=>count(e.fit,'route',k);
 const ctl=e.force.map((r,i)=>[['移抓点 26 mm','降低预载','食指加力、小指减力'][i],fmt(+r.peak_N,2),r.checks+' / 60',({passed:'通过',CARRY_LOST:'搬运丢失',DIGIT_PRESSURE_LIMIT:'压力超限'})[r.status]]);
 const pair=e.paired;
 panel.innerHTML='<h2>横放蛇形冷凝管 · 左手五指</h2>'+
 '<p>完整抓放　3 cm 通过 <b>'+score(by(30))+'</b>　5 cm 通过 <b>'+score(by(50))+'</b>。每档测试 ±7°、±9°、±11°、±13°、±15°。两次 +15° 无路径，均计入失败。</p>'+
 '<details><summary>+15° 两次失败如何恢复？</summary><p>3 cm 调整撤手方向 8° 后通过。5 cm 移动抓点后仍有单指压力超限，降低预载又在搬运中丢失。恢复预载，将食指目标上调 18%、小指下调 18% 后通过。以下为 5 cm 开发复测，原始成绩不变。</p>'+
 table(['调整','峰值 N','支撑检查','结果'],ctl)+download('yaw1275','原始 20 次')+download('arc1275','撤手与移抓点')+download('force1275','指力对照')+'</details>'+
 '<details><summary>新摆位 +14° 至 +23° · 可规划 '+(e.fit.length-route('unplanned'))+' / '+e.fit.length+'</summary><p>同一已知器型。原路径解决 '+route('direct')+' 组，调整进退方向新增 '+route('rotate')+' 组，沿管身移抓点新增 '+route('slide')+' 组。两档各 10 组，逐次规划中位数从 '+mid(e.fit,'initial_s')+' 秒增至 '+mid(e.fit,'total_plan_s')+' 秒。</p><p>该批只统计路径可行性。上一批 ±7° 至 ±15° 的原生仿真单次中位数为 '+mid(e.yaw,'sim_s')+' 秒，不含无路径试次。</p>'+download('fit1275','新摆位规划')+'</details>'+
 '<details><summary>六类仪器 · '+over.length+' 次器底部分越过台边</summary><p>原始 '+count(e.margin,'status','True')+' / '+e.margin.length+' 通过，其中 '+count(over,'status','True')+' 次起点或计划落点器底部分越界。四类受影响仪器向台内移动 70 mm，复测 80 次，当前已完成 '+e.station.length+' 次，通过 '+count(e.station)+' 次。</p>'+download('margin1275','台边余量')+download('station1275','内移复测')+'</details>'+
 '<details><summary>移液器 · 提前退指是否有效？</summary><p>同一批已完成的 '+pair.length+' 对摆位，原始通过 '+count(pair,'baseline')+' 次，提前退指并同步松夹后通过 '+count(pair,'retest')+' 次。恢复 '+count(pair,'status','recovered')+' 次，退步 '+count(pair,'status','regressed')+' 次，仍需复测。</p>'+download('paired1275','逐对结果')+'</details>';
 box.querySelector('.trio').after(panel);
 for(const [k,rows] of Object.entries(e)){
  const keys=Object.keys(rows[0]);$(k+'1275').onclick=()=>csv(k+'1275.csv',[keys,...rows.map(r=>keys.map(f=>r[f]))]);
 }
}
function study1238(box,x){
 const s=x?.study;if(!s)return;
 const panel=document.createElement('section');panel.id='study1238';
 const pipe=mm=>s.pipe.filter(r=>+r.radius_mm===mm&&r.status==='passed').length;
 const sum=k=>s.speed.reduce((n,r)=>n+Number(r[k]),0);
 const pairs=['30','50'].map(m=>{
  const rows=s.retest.filter(r=>r.id==='pipe_'+m+'_01');
  const a=rows.find(r=>r.group==='fresh1120'),b=rows.find(r=>r.group==='unload1226');
  return [m/10+' cm',fmt(+a.end_deg,2)+'°',fmt(+b.end_deg,2)+'°',b.status==='passed'?'通过':'失败'];
 });
 panel.innerHTML='<h2>横放移液器 · 左手五指</h2><p>首次换位完整抓放　3 cm 通过 <b>'+pipe(30)+' / 10</b>　5 cm 通过 <b>'+pipe(50)+' / 10</b>。两档均未达到 8 / 10。</p>'+
 '<details><summary>提前退指能否减少放回后的滚动？</summary><p>两档各选第 1 组失败摆位复测。松手前 11,988 帧一致。确认台面承重后，提前移开已卸力的手指，同时松开仍在夹持的两指。下表为最终转角，开发复测单列。</p>'+
 table(['偏移','原始','调整后','完整抓放'],pairs)+download('pipe1238','首轮 20 次')+download('retest1238','同姿态复测')+'</details>'+
 '<details><summary>未见小烧杯 · 仅接触拟合提速 '+fmt(sum('old_fit_s')/sum('new_fit_s'),2)+' 倍</summary><p>HARIO B30 左手 6 组、右手 12 组，固定初值。拟合总耗时由 '+fmt(sum('old_fit_s'),2)+' 秒降至 '+fmt(sum('new_fit_s'),2)+' 秒。42 个姿态的指间自碰判定全部一致。</p><p>18 组均未满足全部几何条件。计时不含加载、路径规划或仿真，尚无从首次采样到达标的用时。</p>'+download('speed1238','拟合计时')+download('clearance1238','自碰判定')+'</details>';
 box.querySelector('.trio').after(panel);
 for(const [k,rows] of Object.entries(s)){
  const keys=Object.keys(rows[0]);$(k+'1238').onclick=()=>csv(k+'1238.csv',[keys,...rows.map(r=>keys.map(f=>r[f]))]);
 }
}
function bench1206(box,x){
 if(!x?.bench)return;
 const z=x.bench, panel=document.createElement('section');panel.id='bench1206';
 const trials=x.fresh.filter(r=>r.native), labels=['棕色大试剂瓶','大烧杯','带塞锥形瓶','漏斗','直形冷凝管','蛇形冷凝管'];
 const times=labels.map((name,i)=>{
  const g='ring'+(1100+i),a=z.pair.filter(t=>t.group===g),b=trials.filter(t=>t.group===g);
  const mid=(v,k)=>median(v.map(r=>Number(r[k]))),base=mid(a,'baseline_s'),fast=mid(a,'optimized_s');
  return [name+' · '+txt(b[0].hand),fmt(base,3),fmt(fast,3),fmt(base/fast,2)+' ×',fmt(mid(b,'sim_s')),b.filter(t=>t.status==='pass').length+' / '+b.length];
 });
 const coil=z.coil.filter(r=>r.batch==='settle1186');
 const total=k=>z.pair.reduce((a,r)=>a+Number(r[k]),0);
 const actions=['完整回放','预载','抬升','搬运','放回','松手'];
 panel.innerHTML='<h2>换位规划与五指抓放</h2><p>同一批 120 个已知摆位，合计规划耗时从 <b>'+fmt(total('baseline_s'))+' 秒</b> 降至 <b>'+fmt(total('optimized_s'))+' 秒</b>。除计时外，120 份计划逐项一致。</p>'+
 '<div class="buttons">'+z.steps.map((v,i)=>'<button type="button" data-coil="'+Number(v[1])+'">'+actions[i]+'</button>').join('')+'</div>'+
 '<p id="state1206" role="status">横放蛇形冷凝管 · 左手 · 3 cm 第 5 号开发复测</p><video hidden controls playsinline id="film1206"></video>'+
 '<p>预载延长 1 秒后，原先失败的 4 个摆位中有 3 个通过。5 cm 第 6 号搬运承重检查仅通过 37 / 38。开发复测不替换原始成绩。</p>'+
 '<details><summary>六类计时和新摆位验收 · '+trials.filter(t=>t.status==='pass').length+' / '+trials.length+' 通过</summary>'+
 table(['仪器 · 手','原规划 s','新规划 s','提速','仿真 s','通过 / 已核验'],times)+
 '<p>各列为单次中位数。每类 20 对，新旧规划各先运行 10 次，使用已知位姿和同手参考。计时不含首次加载、编译和未知物体搜索。仿真统计所有已核验试次，包含提前失败。</p>'+
 download('pair1206','120 对规划')+download('stages1206','各阶段验收')+'</details>'+
 '<details><summary>开发复测与失败记录</summary>'+
 table(['偏移 · 编号','承重检查','五指同载','落点误差','复测'],coil.map(r=>[Number(r.id.slice(-5,-3))/10+' cm · '+txt(r.id.slice(-2)),r.checks+' / 60',pct(+r.duty*100),mm(+r.landing_mm),r.status==='passed'?'通过':'失败']))+
 '<p>电极单个开发摆位曾通过。新摆位首轮 0 / 20，含 10 次规划失败。调整指力分配后复测 8 次，仍未通过完整抓放。</p>'+
 download('coil1206','冷凝管配对')+download('pole1206','电极新摆位')+download('split1206','指力分配')+'</details>';
 box.querySelector('.trio').after(panel);
 for(const [k,rows] of Object.entries({pair:z.pair,stages:x.fresh,coil:z.coil,pole:z.pole,split:z.split})){
  const keys=Object.keys(rows[0]);$(k+'1206').onclick=()=>csv(k+'1206.csv',[keys,...rows.map(r=>keys.map(f=>r[f]))]);
 }
 const token=seq,previous=cancel,v=$('film1206'),state=$('state1206');let url=null,version=0;
 cancel=()=>{version++;v.pause();v.removeAttribute('src');v.load();if(url)URL.revokeObjectURL(url);previous()};
 for(const b of all('[data-coil]',panel))b.onclick=async()=>{
  const i=++version;
  try{
   if(!url){
    state.textContent='正在校验录像…';
    const body=await movieBytes(z.movie,token);if(token!==seq||i!==version||!body)return;
    url=URL.createObjectURL(new Blob([body],{type:'video/mp4'}));v.src=url;v.hidden=false;
   }
   v.currentTime=Number(b.dataset.coil)/480;state.textContent='左手横放蛇形冷凝管 · 3 cm 第 5 号 · '+b.textContent;await v.play();
  }catch(e){if(token===seq&&i===version)state.textContent='播放未启动，请重试或使用播放器控件。'}
 };
}
function pilot1150(box,z){
 if(!z)return;
 const panel=document.createElement('section');panel.id='pilot1150';
 const num=(v,d=2)=>v===''||v==null?'—':Number(v).toFixed(d);
 const labels=['HARIO B30','横放旋光管','pH 电极'];
 const first=[...new Set(z.first.map(r=>r.asset))].map((key,i)=>{
  const a=z.first.filter(r=>r.asset===key),mc=a.filter(r=>r.pure_mc_s!=='');
  return [labels[i],mc.length,a.filter(r=>r.status==='route_ready').length,a.filter(r=>r.passed==='True').length+' / '+a.length,num(median(mc.map(r=>+r.pure_mc_s))),num(median(a.map(r=>+r.attempt_s))),num(median(a.filter(r=>r.wall_s).map(r=>+r.wall_s)),1)]
 });
 const dev=['first','top_A','top_B'].map((k,i)=>{
  const a=z.tube.filter(r=>r.condition===k);
  return [['侧向初始化','上方接近','换侧并调整指垫分布'][i],a.filter(r=>r.status!=='no_material_fit').length,a.filter(r=>r.status==='route_ready').length,a.filter(r=>r.physics==='passed').length+' / '+a.length,num(median(a.map(r=>+r.planning_s)))];
 });
 const codes={LIFT:'抬升',AIR_HOLD:'悬停',CARRY:'搬运',PLACE:'下降',SETTLE:'落台',OPEN:'松指',RETREAT:'撤手'};
 const steps=z.phases.filter(r=>codes[r.stage]);
 const pairs=z.paired.map((r,i)=>[['原控制','减力 20%','提前松指','减力并提前松指'][i],num(r.max_tilt)+'°',num(+r.five*100)+'%',num(r.SETTLE_end_deg)+'°',num(r.RETREAT_end_deg)+'°',r.passed==='True'?'通过':'失败']);
 const force=z.forces.filter(r=>r.status!=='runtime_invalid');
 const bench=k=>num(median(z.speed.slice(2).map(r=>+r[k])));
 const peaks=[2,3,4].map(k=>{const a=force.filter(r=>+r.id.split('_')[3]===k);return [k,a[0].hand==='left'?'左':'右',...a.map(r=>num(r.peak_N)),a.filter(r=>r.status==='passed').length+' / '+a.length]});
 panel.innerHTML='<details open><summary>新器型首轮 · 采样到抓放</summary>'+
 '<p>每件 10 个摆位，左右手交替，3 cm 和 5 cm 各 5 次。首轮均未达到 6 / 10，达标用时尚不可得。</p>'+
 table(['器型','进入随机搜索','有路径','完整通过','纯搜索 / 秒','单次规划 / 秒','单次仿真 / 秒'],first)+
 '<p>耗时为各阶段有记录样本的中位数。规划包含拟合与随机搜索，仿真为独立进程实际用时。横线表示未进入该阶段。</p>'+
 '<details><summary>参考库隔离与计时范围</summary><p>按来源、资产标识与历史记录筛查。左手只用三颈烧瓶，右手只用容量瓶作初值，分别拟合五指。已知物体位姿，尚未排除几何近重复。该组只做新来源探索，未完成每档 10 次的独立复测。</p><p>单次规划不含首次场景修复与排队。逐次记录另列从资产读取开始的累计时间，含修复。随机搜索只有在拟合通过后才执行。</p></details>'+
 download('first1150','首轮逐次记录')+
 '<h3>电极第 6 号摆位 · 搬运后倒下</h3><p>右手，3 cm 偏移。双机位按 Isaac Sim 原生轨迹重渲染。黄圈为五指目标，青点为从实测接触中保留的承重点。画面含背面投影。</p>'+
 '<div class="buttons">'+steps.map(r=>'<button type="button" data-step="'+r.start+'">'+codes[r.stage]+'</button>').join('')+'</div>'+
 '<p id="state1150" role="status">选择阶段播放并查看力与倾角。</p><video id="film1150" controls playsinline hidden></video>'+
 '<details><summary>对照实验与关键点</summary>'+
 table(['控制方式','悬停搬运最大倾角','五指共同承力','松手前','撤手后','抓放'],pairs)+
 '<p>同一摆位。减力从抬升开始，四指提前松开时拇指保持原时序。各组在控制改变前的记录逐帧一致。共同承力要求至少 95%，倾角上限 5°。</p>'+
 table(['阶段','承重检查','示例时刻','原始点','保留点'],Object.keys(z.cert).map(k=>[codes[k]||'预载',z.cert[k].passed+' / '+z.cert[k].tested,num(z.keys[k].tick/480)+' 秒',z.keys[k].raw,z.keys[k].retained]))+
 '<p>关键点仅用于检查承重，未将物体附着到手指。表中接触点数取各阶段最后一次通过检查的时刻。</p><div class="buttons">'+download('paired1150','控制对照')+download('key1150','关键点坐标与法向')+'</div></details>'+
 '<details><summary>横放旋光管 · 同摆位重采</summary>'+
 table(['开发轮次','拟合通过','有路径','抓放通过','规划中位秒数'],dev)+
 '<p>同一资产按手别复用初始手形，拟合失败时从头求解。去掉左右手各一次建库，余下 8 个摆位的规划中位耗时从 '+bench('cold_total')+' 秒变为 '+bench('reuse_total')+' 秒。所有摆位的规划状态一致。机器负载不同，未验证全新资产提速。</p>'+download('speed1150','同资产计时对照')+
 '<p>上方接近从碰撞网格两侧沿射线选点，检查开合与桌面间隙。换侧时同时调整指垫沿管轴的分布。下表比较同一路径的单指峰值力，单位 N。</p>'+
 table(['摆位','手','原控制','降低目标力','减力并改用柔顺指垫','通过'],peaks)+
 '<p>柔顺指垫改变接触材料，仅用于开发。第 4 号原控制因运行环境出错而重跑，保留原始记录，表中仅计复核后的结果。</p><div class="buttons">'+download('tube1150','规划过程')+download('forces1150','动态复测')+'</div></details></details>';
 box.querySelector('.trio').after(panel);
 const points=Object.entries(z.keys).flatMap(([phase,r])=>r.points.map(([link,p,n,f])=>({phase,tick:r.tick,link,x_m:p[0],y_m:p[1],z_m:p[2],nx:n[0],ny:n[1],nz:n[2],normal_N:f})));
 for(const [k,a]of Object.entries({speed:z.speed,first:z.first,tube:z.tube,forces:z.forces,paired:z.paired,key:points})){
  const keys=Object.keys(a[0]);$(k+'1150').onclick=()=>csv(k+'1150.csv',[keys,...a.map(r=>keys.map(h=>r[h]??''))]);
 }
 const token=seq,previous=cancel,v=$('film1150'),state=$('state1150');let url=null,version=0;
 cancel=()=>{version++;v.pause();v.removeAttribute('src');v.load();if(url)URL.revokeObjectURL(url);previous()};
 panel.querySelector('details').ontoggle=e=>{if(!e.target.open)v.pause()};
 for(const b of all('[data-step]',panel))b.onclick=async()=>{
  const i=++version;
  try{
   if(!url){
    state.textContent='正在校验回放…';
    const body=await movieBytes(z.movie,token);if(token!==seq||i!==version||!body)return;
    url=URL.createObjectURL(new Blob([body],{type:'video/mp4'}));v.src=url;v.hidden=false;
   }
   v.currentTime=Number(b.dataset.step)/480;state.textContent='从'+b.textContent+'开始播放 · 第 6 号摆位';await v.play();
  }catch(e){if(token===seq&&i===version)state.textContent='播放未启动，请重试或使用播放器控件。'}
 };
}

function review1114(box,x){
 if(!x)return;
 const p=document.createElement('section');p.id='review1114';
 const v=x.fresh.filter(r=>r.native),ok=v.filter(r=>r.status==='pass').length;
 const score=(a,k)=>a.filter(r=>r[k]==='True').length+' / '+a.length;
 const groups=[...new Set(x.fresh.map(r=>r.group))];
 const vals=groups.map(g=>{
  const all=x.fresh.filter(r=>r.group===g),a=all[0];
  const col=mm=>{const t=all.filter(r=>+r.radius_mm===mm&&r.native);return t.length?t.filter(r=>r.status==='pass').length+' / '+t.length:'待测'};
  return [txt(db.labels327[a.asset]||a.asset),txt(a.hand),col(30),col(50)];
 });
 const b=x.balance[0],duty=k=>(100*Number(b[k+'_duty'])).toFixed(2)+'%';
 p.innerHTML='<details><summary>新摆位补测 · 已核验 '+v.length+' / '+x.fresh.length+'，通过 '+ok+'，失败 '+(v.length-ok)+'</summary>'+
 '<p>'+txt(db.generated.slice(0,16).replace('T',' '))+' UTC 快照。表内为通过数 / 已核验数。每档须测满 10 次，未完成批次不计入上方总数。</p>'+
 table(['仪器','手','3 cm','5 cm'],vals)+
 '<p>首次使用这些相对摆位组合。已知器型，位姿由规划器直接读取。</p>'+download('fresh1114','下载全部摆位与分项计时')+
 '<h3>漏斗 · 同一批路径重算</h3><p>20 条路径的单次规划中位耗时从 '+x.timing[0]+' 秒降至 '+x.timing[1]+' 秒。快速筛选无法确认间距时调用原算法。除计时外，规划字段全部一致。计时不含模型加载、首次采样和仿真。</p>'+download('plan1114','下载逐条规划对照')+
 '<h3>开发复测 · 相同摆位</h3><p>温度计协调卸力前后通过 '+score(x.unload,'preload1073_passed')+' → '+score(x.unload,'unload1091_passed')+'。移液器搬运补偿前后通过 '+score(x.blend,'curve_passed')+' → '+score(x.blend,'upright_passed')+'。</p>'+
 '<p>移液器 3 cm 第 9 组，向小指转移 0.06 N 后，五指共同承力占比从 '+duty('before')+' 降至 '+duty('after')+'。两次均未达到 95%。</p>'+
 '<div class="buttons">'+download('unload1114','温度计卸力')+download('blend1114','移液器补偿')+download('balance1114','五指受力')+'</div></details>';
 box.querySelector('.trio').after(p);
 for(const k of ['history','fresh','plan','unload','blend','balance']){
  const rows=x[k],keys=Object.keys(rows[0]);
  $(k+'1114').onclick=()=>csv(k+'1114.csv',[keys,...rows.map(r=>keys.map(f=>r[f]??''))]);
 }
}

function acceptance(){
 const [assets,groups,rows]=db.acceptance,items=Object.keys(assets),passed=items.filter(k=>groups.some(g=>g.asset===k&&g.passed));
 const tag=x=>'<span class="'+border(x)+'">'+(x?'达标':'未达标')+'</span>';
 const pool=g=>rows.filter(r=>r.group===g.group&&r.asset===g.asset&&r.side===g.side);
 const first=k=>groups.filter(g=>g.asset===k)[0];
 const initial=items.filter(k=>first(k)?.passed),review=db.latest.review1114;
 const repeated=g=>Number(review?.history.find(r=>r.asset===g.asset&&r.group===g.group&&r.side===g.side)?.prior_poses||0);
 const fresh=items.filter(k=>groups.some(g=>g.asset===k&&g.passed&&!repeated(g)));
 const chips=(g,i)=>{const x=pool(g).filter(r=>r.mm===[30,50][i]),n=x.filter(r=>['待验','运行故障'].includes(r.status)).length;return n?'待判 '+n+' 次':g.score[i]+' / 10'};
 const format=(x,d=2)=>x==null?'—':Number(x).toFixed(d);
 const status=g=>g.wait?'待复核':tag(g.passed);
 const box=document.createElement('section');box.id='acceptance';box.className='card padded';
 box.innerHTML='<div class="titlebar"><div><h1>玻璃仪器总验收</h1><p>按资产、手别与批次独立核算 · 两档各 10 个摆位，均需至少 8 次通过</p></div>'+download('export327','下载逐次结果')+'</div>'+
 '<div class="trio"><article><h3>首批双档达标</h3><h2>'+initial.length+' / '+items.length+'</h2></article><article><h3>排除重复摆位后达标</h3><h2>'+fresh.length+' / '+items.length+'</h2></article><article><h3>含同位调优达标</h3><h2>'+passed.length+' / '+items.length+'</h2></article></div>'+
 '<p>筛选按不重复摆位统计。同一器型若复用此前的偏移半径、方位角和朝向组合，该批仅计入调优结果。选择一款查看所有批次。每款至少一只手在同批次完成双档才计入达标。未测的另一只手不推定通过。已知位姿的路径规划耗时不代表新物体从零采样耗时。</p>'+
 '<div class="buttons"><label>显示范围　<select id="filter327"><option>全部资产</option><option>只看缺口</option><option>只看达标</option></select></label></div><div id="list327"></div><div id="detail327"></div>'+
 '<details><summary>验收规则与统计范围</summary><p>仅统计预先登记的五指抓起、悬停、搬运和放回。规划失败计为失败。运行环境故障只接受原动作计划原位补测，保留原始哈希。等待复核的批次不计入达标。支架抓放单列，首批为本表中首次登记的双档批次。原位调优不能证明陌生器型泛化。</p>'+download('history1114','下载各批重复摆位数')+'</details>'+
 progress426()+'<div id="actions348"></div><p id="old348">下方为早期实验快照，保留回放与原始批次。当前覆盖率以上表为准。</p>';
 $('out').prepend(box);actions348();feedback446(box);contact511(box);angle699(box);results819(box);review1114(box,review);pilot1150(box,review?.pilot);bench1206(box,review);study1238(box,review);edge1275(box,review);loop1342(box,review);paired1398(box,review.loop?.paired);fit1451(box,review.loop?.fit);replay1470(box,review.loop?.replay);
 function renderList(){
 const mode=$('filter327').selectedIndex;
 $('list327').innerHTML=table(['资产 · 查看详情','左手 3 / 5 cm','右手 3 / 5 cm','验收'],items.flatMap((k,i)=>{
  const good=fresh.includes(k);if(mode===1&&good||mode===2&&!good)return [];
  const cells=['左','右'].map(side=>{let all=groups.filter(g=>g.asset===k&&g.side===side);if(!all.length)return '未测';return all.map((g,j)=>'<div>'+txt(g.group)+'　'+(g.wait?'待复核':g.score.join(' · '))+'</div>').join('')});
  return [['<button class="plainBtn" data-asset327="'+i+'">'+txt(db.labels327[k]||k)+'</button>',...cells,good?tag(true):passed.includes(k)?'需新摆位':!first(k)?'缺批次':groups.some(g=>g.asset===k&&g.wait)?'待复核':tag(false)]]
 }));
 $('detail327').innerHTML='';
 all('[data-asset327]').forEach(b=>b.onclick=()=>detail(items[+b.dataset.asset327]));
 }
 function detail(k){
 const list=groups.filter(g=>g.asset===k),slot=$('detail327');
 slot.innerHTML='<h2>'+txt(db.labels327[k]||k)+'</h2>'+(list.length?table(['批次','类别','手','3 cm','5 cm','结果'],list.map((g,i)=>['<button class="plainBtn" data-round327="'+i+'">'+txt(g.group)+'</button>',repeated(g)?'重复 '+repeated(g)+' 次':i?'新摆位':'首批',g.side,chips(g,0),chips(g,1),status(g)]))+'<div id="case327"></div>':'<p>尚无登记的双档测试。</p>');
 function show(g){$('case327').innerHTML='<h3>'+txt(g.group)+' · '+g.side+'手</h3>'+table(['摆位','结果','规划 s','仿真 min','峰值 N','倾角 °','落点 mm','阶段 / 失败原因'],pool(g).map(x=>[txt(x.trial),x.status+(x.retry?'（补测）':''),format(x.planning_s,3),format(x.sim_s==null?null:x.sim_s/60,1),format(x.peak_N),format(x.tilt_deg),format(x.landing_mm),txt(x.cause||x.phase||'—')]))}
 all('[data-round327]').forEach(b=>b.onclick=()=>show(list[+b.dataset.round327]));if(list.length)show(list.at(-1));slot.scrollIntoView({block:'start'});
 }
 $('filter327').onchange=renderList;renderList();
 $('export327').onclick=()=>{const keys=[...new Set(rows.flatMap(r=>Object.keys(r)))];csv('SafeLab-placement.csv',[keys,...rows.map(r=>keys.map(k=>r[k]??''))])};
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
  return ['<button data-group="'+k+'" class="plainBtn">'+txt(r.title)+'</button>',r.side+' · '+(r.soft?'柔性':'原垫'),r.radius/10+' cm','<div class="chips">'+flags+'</div>',ok+' / '+n,n===r.items.length?'<span class="'+border(ok>=8)+'">'+(ok>=8?'达标':'未达标')+'</span>':'待复测',fmt(median(r.items.map(x=>x.solve_s))*1000,0)+' ms',t.length===10?clock(sum(t,'t')):'—'];
 });
 const rows=allCases.length?table(['型号 · 点开明细','手别与指垫','偏移','逐次摆位','通过 / 已判定','8/10','规划中位数','10 次累计'],body):'';
 const history=table(['历史资产','3 cm 最佳批次','5 cm 最佳批次'],db.history.map(v=>[txt(v.name),...v.values.map(([s])=>s==null?'—':'<span class="'+border(s>=8)+'">'+s+' / 10</span>')]));
 const src=db.trials.filter(t=>t.state==='graded');
 const m=src.filter(x=>x.task==='cap'&&x.kind==='open'&&x.motions===5),pk=m.filter(x=>x.functional),rejected=src.filter(x=>!x.ok);
 $('out').innerHTML='<div class="titlebar"><div><h1>历史泛化复测</h1><p>已知位姿 · 同手重规划 · 含 80 个原位对照，按 3 cm 与 5 cm 分开评测</p></div>'+download('ringExport','下载全部摆位')+'</div><div class="trio"><article class="card padded"><h3>物理复核</h3><h2>'+valid.length+' / '+size+'</h2><p>涉及 '+new Set(db.rings.map(r=>r.raw)).size+' 款资产，分 '+new Set(db.rings.map(r=>r.group+'/'+r.asset)).size+' 组。每个半径 10 次。</p></article><article class="card padded"><h3>五指完整通过</h3><h2>'+success.length+' / '+graded.length+'</h2><p>仅列已判定条目，尚未完成的批次不报最终成功率。</p></article><article class="card padded"><h3>达到 8/10 的组</h3><h2>'+qualified.length+' / '+db.rings.length+'</h2><p>已完成 '+finished.length+' 组。每组独立统计完整抓放。</p></article></div>'+inventoryView()+'<section class="card padded"><div class="row"><h2>不同摆位的结果</h2><span class="legend"><span><i></i>通过</span><span><i style="--clr:#de843f"></i>未过</span><span><i style="--clr:#dfe7e9"></i>待复核</span></span></div><p class="blurb">每圈等间隔 10 个方向，起始方位随机，物体额外偏航在 ±6° 内。先固定各工位的中心，随后冻结目标。仅重算同侧机械臂轨迹，不把位姿输入计作视觉识别或未知物体采样。</p>'+rows+'<div id="groupDetail"></div></section>'+
 '<section class="card padded"><h2>规划与仿真分别计时</h2>'+blocks([['同手重规划','包含机械臂逆解和工作台间隙检查。场景与模型已载入，起点是给定物体位姿。没有测量未知模型的冷启动。'],['仿真验收','每次从独立 Isaac Sim 进程启动到物理结果保存。10 次累计为逐次实际耗时相加，不含视频制作和等待其他任务的时间。'],['过关标准','每档达到 8/10 才列为达标。每项都检查 60 次静态承力、五垫同载、过载、偏角、悬空、落点与松手稳定。']])+'</section>'+
 visionBoard()+loadStudy(null)+labDetails()+'<details><summary>开发试验与失败原因 · '+db.trials.length+' 条</summary><p>这些实验中改变过抓姿、材料、螺纹碰撞模型或控制器，包含失败和对照。它们不进入上方的预登记复测。五指开盖开发试验在 '+m.length+' 条有效记录中功能通过 '+pk.length+' 条，同时达到五指标准 '+pk.filter(x=>x.ok).length+' 条。运行故障单列。</p><div class="row wraprow"><select id="type" aria-label="筛选开发试验"><option value="cap">旋盖</option><option value="pour">双烧杯</option><option value="move">抓放</option><option value="issues">未过及故障</option></select>'+download('devExport','开发记录')+'</div><div id="development"></div></details>'+
 '<details><summary>30 类仪器的历史覆盖</summary><p>历史表固定于 2026 年 12 月 11 日。这里按旧标准列出各档完整十次批次中的最高通过次数，未完成十次的档位标记为横线。旧记录不包含本轮五个指定指垫同时承力的要求，不能与本轮合并。</p>'+history+'</details>';
 wireInventory();
 function show(k){
  const r=db.rings[k];$('groupDetail').innerHTML='<hr class="rule"><div class="row"><h3>'+txt(r.title)+'　·　'+r.radius/10+' cm</h3><small>台面中心 ('+r.center.join(', ')+') mm　·　'+(r.soft?'柔性指垫':r.requestedPad?'原指垫，配置的柔性参数未加载':'原指垫')+'</small></div>'+table(['序号','方位角','附加偏航','同载','峰值力','偏角','落点误差','重规划','物理用时','结果'],r.items.map(x=>[x.index,deg(x.az),deg(x.yaw),pct(x.duty),x.peak==null?'—':fmt(x.peak,2)+' N',x.tilt==null?'—':deg(x.tilt),x.err==null?'—':mm(x.err),fmt(x.solve_s*1000,0)+' ms',x.t==null?'—':clock(x.t),outcome(x)]));
 }
 all('[data-group]').forEach(b=>b.onclick=()=>{show(+b.dataset.group);$('groupDetail').scrollIntoView({block:'nearest'})});
 function develop(){
  const filter=$('type').value;const chosen=db.trials.filter(x=>filter==='issues'?!x.ok:x.task===filter);
  $('development').innerHTML=table(['记录','物体','手别','参与手指','类型','五垫同载','峰值力','实际用时','结果'],chosen.map(t=>[txt(t.id),txt(t.title),t.side,t.motions,({open:'开盖',pull:'直拉',turn:'单次旋拧',grasp:'抓放',wet:'带液',dry:'空杯'})[t.kind],pct(t.duty),fmt(t.peak,2)+' N',clock(t.time),outcome(t)]));
 }
 wireLoads();wireSight();activateSensor(db.sensor);$('type').onchange=develop;develop();
 $('ringExport').onclick=()=>csv('ominilab-placements.csv',[['asset','hand','radius_mm','center_x_mm','center_y_mm','trial','az_deg','yaw_deg','state','passed','duty_percent','peak_N','max_tilt_deg','landing_error_mm','plan_s','physics_s','status','plan_sha256','receipt_sha256','original_runtime_failure','invalid_wall_s','recovered','batch','model','requested_soft','observed_soft','stiffness','damping'],...db.rings.flatMap(r=>r.items.map(x=>[r.title,r.side,r.radius,...r.center,x.index,x.az,x.yaw,x.state,x.ok,x.duty,x.peak,x.tilt,x.err,x.solve_s,x.t,outcome(x),x.plan,x.receipt,x.originalInvalid,x.originalTime,x.retried,r.group,r.raw,!!r.requestedPad,!!r.soft,r.soft?.[0],r.soft?.[1]]))]);
 $('devExport').onclick=()=>csv('ominilab-development.csv',[['id','asset','task','hand','commanded_digits','result','functional','strict_or_control','five_pad_percent','peak_N','tilt_deg','travel_mm','lift_mm','rotation_deg','wall_s','plan_sha256','native_sha256'],...db.trials.map(t=>[t.id,t.title,t.kind,t.side,t.motions,outcome(t),t.functional,t.ok,t.duty,t.peak,t.tilt,t.travel,t.rise,t.turn,t.time,t.plan,t.native])]);
}
let snapshot2129;
function progress2129(root,x,mediaRoot){
 let stop=()=>{};cancel=()=>stop();
 function replay(g,spin=false){
 const start=spin?0:10028;
 dst.innerHTML='<div id="pair2216"></div>'
 if(spin)dst.firstChild.id="spin2243";
 const tree=dst.firstChild.attachShadow({mode:'open'})
 tree.innerHTML=spin?"<style>:host{display:block;margin:16px auto;padding:0 14px;font:16px/1.6 system-ui;color:#18354a;max-width:1280px}h1{font-size:23px}button{background:#e3eef3;color:#173653;border:none;border-radius:8px;font-size:15px;margin:3px;padding:8px}video{width:100%}canvas{height:190px;width:100%}input{width:98%}span{color:#a24417}b{color:#00786e}section{display:grid;grid-template-columns:1fr 1fr;gap:8px}@media(max-width:760px){section{display:block}}</style><small>ISAAC SIM · 左手五指 · 3 cm 第 02 例 · 开发复测</small><h1>悬停时反向转腕，能否减少移液管滚动？</h1><p><span>橙色 · 仅下降纠偏 <i></i>，未通过</span>　<b>绿色 · 悬停滚转纠偏 <i></i>，通过</b></p><p>两次抓放的前 8,268 步完全一致。右侧录像在悬停时反向转腕约 2°，并缩小下降纠偏幅度。虚线标记全程倾角 5° 门槛。开发补测单列，保留原独立成绩。</p><section><div>仅下降纠偏<video playsinline muted preload=\"auto\"></video></div><div>悬停滚转纠偏<video playsinline muted preload=\"auto\"></video></div></section><p>拖动游标同步定位两段录像。视频每 16 步一帧，显示不晚于游标的最近一帧。</p><nav><button id=\"run\" style=\"background:#087878;color:white\">播放对照</button><select aria-label=\"播放速度\" id=\"speed\"><option value=\".25\">四分之一速</option><option value=\".5\">半速</option><option value=\"1\">原速</option></select><button>从头看</button><button>开始悬停</button><button>开始搬运</button><button>开始下降</button><button>开始松手</button><button>原策略峰值</button><button>滚转组峰值</button></nav><canvas></canvas><input aria-label=\"仿真步\" type=range min=0 max=13307><p id=info></p><aside></aside>":"<style>:host{display:block;margin:16px auto;padding:0 14px;font:16px/1.6 system-ui;color:#18354a;max-width:1280px}h1{font-size:23px}button{background:#e3eef3;color:#173653;border:none;border-radius:8px;font-size:15px;margin:3px;padding:8px}video{width:100%}canvas{height:190px;width:100%}input{width:98%}span{color:#a24417}b{color:#00786e}section{display:grid;grid-template-columns:1fr 1fr;gap:8px}@media(max-width:760px){section{display:block}}</style><small>ISAAC SIM · 左手五指 · 独立测试 · 3 cm 第 03 例</small><h1>同一抓放路径，下降前是否纠偏</h1><p><span>橙色 · 原始 <i></i>，未通过</span>　<b>绿色 · 纠偏 <i></i>，通过</b></p><p>两次都完成了抓放。前 10,268 步逐行一致，曲线从搬运结束前半秒开始。虚线标记 5° 门槛。</p><section><div>原始<video playsinline muted preload=\"auto\"></video></div><div>下降前纠偏<video playsinline muted preload=\"auto\"></video></div></section><p>拖动游标同步定位两段录像。视频每 16 步一帧，显示不晚于游标的最近一帧。</p><nav><button id=\"run\" style=\"background:#087878;color:white\">播放对照</button><select aria-label=\"播放速度\" id=\"speed\"><option value=\".25\">四分之一速</option><option value=\".5\">半速</option><option value=\"1\">原速</option></select><button>开始纠偏</button><button>开始松手</button><button>原始峰值</button><button>纠偏峰值</button></nav><canvas></canvas><input aria-label=\"仿真步\" type=range min=10028 max=13307><p id=info></p><aside></aside>"
 tree.querySelectorAll('i').forEach((el,i)=>el.textContent=g.peaks[i])
 for(const note of g.notes){const p=document.createElement('p');p.textContent=note;tree.querySelector('aside').append(p)}
 const data=g.data.map(v=>Array(start).fill(0).concat(v)),c=tree.querySelector('canvas'),u=tree.querySelector('input'),ctx=c.getContext('2d')
const movies=[...tree.querySelectorAll('video')],run=tree.querySelector('#run'),speed=tree.querySelector('#speed')
let playing=false,frame=0
function pause(){
 playing=false;run.textContent='播放对照';cancelAnimationFrame(frame);for(const v of movies)v.pause()
}
function draw(t,seek=true){
 if(seek)pause()

 u.value=t
 const w=c.width=c.clientWidth*2,h=c.height=380,x=i=>(i-start)*(w-2)/(13307-start),y=a=>350-(spin?48:36)*a
 ctx.strokeStyle='#a3b5be';ctx.setLineDash([10,8]);ctx.beginPath();ctx.moveTo(0,y(5));ctx.lineTo(w,y(5));ctx.stroke();ctx.setLineDash([])
 data.forEach((v,k)=>{ctx.strokeStyle=['#a24417','#00786e'][k];ctx.lineWidth=4;ctx.beginPath();for(let i=start;i<=13307;i++)ctx.lineTo(x(i),y(v[i]));ctx.stroke()})
 ctx.fillRect(x(t),0,3,h)
 tree.querySelector('#info').textContent='第 '+t+' 步 · '+(t/480).toFixed(3)+' 秒　原始 '+data[0][t].toFixed(3)+'°　纠偏 '+data[1][t].toFixed(3)+'°'
 if(seek)for(const video of movies)video.currentTime=Math.floor(t/16)/30+.001
}
const anchors=[...(spin?[0,8268,8748]:[]),10268,11988,...data.map(a=>a.indexOf(Math.max(...a)))]
tree.querySelectorAll('button:not(#run)').forEach((b,i)=>b.onclick=()=>draw(anchors[i]))
u.oninput=()=>draw(+u.value);const ro=new ResizeObserver(()=>draw(+u.value,false));ro.observe(c)
stop=()=>{ro.disconnect();pause();movies.forEach(v=>{v.removeAttribute('src');v.load()});stop=()=>{}}
movies.forEach((v,i)=>{v.src=mediaRoot+(g.folder?"../"+g.folder+"/":"")+Object.keys(g.movies)[i]+'.mp4';v.onloadedmetadata=()=>{if(!playing)v.currentTime=Math.floor(+u.value/16)/30+.001}})
draw(anchors[spin?1:2])
function render(){
 if(!playing)return
 const [a,b]=movies
 if(a.ended||b.ended){draw(13307);return}
 if(!b.seeking&&Math.abs(a.currentTime-b.currentTime)>.034)b.currentTime=a.currentTime
 draw(Math.max(start,Math.min(13307,Math.floor(a.currentTime*480))),false)
 frame=requestAnimationFrame(render)
}
speed.onchange=()=>movies.forEach(v=>v.playbackRate=+speed.value)
run.onclick=async()=>{
 if(playing){draw(+u.value);return}
 if(+u.value>=13280||(!spin&&+u.value===anchors[2]))draw(start)
 speed.onchange();playing=true;run.textContent='暂停对照'
 try{await Promise.all(movies.map(v=>v.play()));render()}catch(e){pause()}
}

 }
 function player(g){
 const pipe=!!g.rows;
 const {events,raw,points,pad}=g;
 dst.innerHTML='<div id="dual2145"></div>';
 const tree=dst.firstChild.attachShadow({mode:'open'});
 tree.innerHTML="<style>\n:host{display:block;font:15px/1.6 system-ui;max-width:1080px;margin:12px auto;padding:0 14px;background:#eff4f6;color:#15324a}h1{font-size:24px;margin:6px 0}video,canvas{width:100%;display:block;border-radius:9px}canvas{height:140px}section{background:white;border-radius:12px;padding:14px;margin:12px 0}button{background:#deebf0;color:#18334c;border-radius:7px;border:0;padding:8px 12px;margin:3px;font-size:14px;cursor:pointer}button.on{color:white;background:#116d71}input{width:100%;accent-color:#116d71}strong{color:#ae461f}small,p{color:#466174;margin:4px 0}details{overflow-wrap:anywhere}summary{cursor:pointer}#readout{font-size:17px}nav{display:flex;flex-wrap:wrap}\n</style><small>ISAAC SIM · 右手五指 · 5 cm 摆位 · 第 1 例</small><h1>三颈瓶 · 同帧材质对照</h1>\n<p id=\"summary2145\"></p><p><label>材质　<select id=\"finish\"><option>不透明检查</option><option>原始玻璃</option></select></label>　切换时暂停并保留同一帧。原始玻璃的瓶颈在部分角度几乎不可见。</p><video controls playsinline preload=\"metadata\" ></video>\n<section><nav></nav><p><label>曲线　<select id=\"signal\"><option>倾角</option><option>拇指</option><option>食指</option><option>中指</option><option>无名指</option><option>小指</option></select></label>　<span id=\"reading\"></span></p><canvas></canvas><input aria-label=\"模拟步\" type=range min=0 max=13807 step=1><div id=readout></div>\n<p>选择阶段跳到该阶段最大倾角。曲线来自 480 Hz 原始记录，纵轴按各项峰值自动缩放，底部为零。虚线标出 0.05 N 指垫承载门槛。画面与简化点每 16 步采样一次，显示不晚于游标的最近一帧。背面接触也投影至右图。</p>\n<details><summary>查看对应的五指目标和简化接触点坐标</summary><div id=coords></div></details></section>\n<details><summary>核验记录</summary><div id=\"record2145\"></div></details>\n";
 if(pipe){
 dst.firstChild.id='pipe2175';
 tree.querySelector('small').textContent='ISAAC SIM · 左手五指 · 3 cm 摆位 · 第 3 例';
 tree.querySelector('h1').textContent='平躺玻璃移液管 · 触觉纠偏';
 tree.querySelector('#finish').closest('p').remove();
 tree.querySelector('input').max=raw.length-1;
 const box=document.createElement('section');
 box.innerHTML='<b>同摆位开发复测</b><p>每行是一次完整抓放。比较原始与纠偏后的全程峰值倾角。重复摆位只用于比较策略，未计入独立通过率。</p>';
 for(const r of g.rows){
 const line=document.createElement('p'),[_,mm,num]=r.case.split('_');
 line.textContent=mm/10+' cm · '+num+' · '+r.method+'　'+Number(r.initial).toFixed(2)+'° → '+Number(r.peak).toFixed(2)+'°　'+(r.strict==='True'?'通过':'未通过')+' · 在线 '+Number(r.ms).toFixed(2)+' ms · 仿真 '+r.sim_s+' s';
 box.append(line);
 }
 tree.append(box);
 }
 tree.querySelector('#summary2145').textContent=g.note0+(pipe?'':' 仅计开发复测，独立成绩保留原失败。');
 tree.querySelector('#record2145').textContent=g.note1;
 const v=tree.querySelector('video'), slider=tree.querySelector('input'),canvas=tree.querySelector('canvas'),nav=tree.querySelector('nav')
const sig=tree.querySelector('#signal')
const series=[raw,...[0,1,2,3,4].map(i=>pad.map(x=>x[i]))],tops=series.map(x=>Math.max(...x))
const draw=t=>{
 t=Math.max(0,Math.min(raw.length-1,t));slider.value=t
 const r=points[Math.min(points.length-1,Math.floor(t/16))],stage=events.find(e=>e.start<=t&&t<=e.end)
 Array.from(nav.children).forEach((b,i)=>b.classList.toggle('on',events[i]===stage))
 tree.querySelector('#readout').innerText=stage.name+' · 第 '+t+' 步 · '+(t/480).toFixed(3)+' 秒 · 倾角 '+raw[t].toFixed(3)+'°　｜　画面步 '+r.t+' · 原始接触 '+r.raw+' 点，简化后 '+r.points.length+' 点'
 const xyz=a=>a.map(p=>p.map(x=>(x*1000).toFixed(2)).join('，')).join(' / ')||'无'
 tree.querySelector('#coords').innerText='场景局部坐标（毫米）\n采样目标（拇指至小指）\n'+xyz(r.goal)+'\n简化点\n'+xyz(r.points)
 const w=canvas.width=canvas.clientWidth*2,h=canvas.height=280,c=canvas.getContext('2d')
 const id=sig.selectedIndex,unit=id?' N':'°',values=series[id],top=tops[id],y=a=>260-238*a/top
 tree.querySelector('#reading').innerText='当前 '+values[t].toFixed(3)+unit+'　峰值 '+top.toFixed(3)+unit
 c.lineWidth=3
 if(id){c.strokeStyle='#c25126';c.setLineDash([7,6]);c.beginPath();c.moveTo(0,y(.05));c.lineTo(w,y(.05));c.stroke();c.setLineDash([])}
 c.strokeStyle='#087875';c.beginPath();values.forEach((a,i)=>c.lineTo(i*w/(raw.length-1),y(a)));c.stroke()
 c.fillStyle='#c25126';c.fillRect(t*w/(raw.length-1),0,3,h)
}
function seek(t){if(v){v.pause();v.currentTime=Math.min(points.length-1,Math.floor(t/16))/30+.001}draw(t)}
for(const e of events){const b=document.createElement('button');b.innerText=e.name+' '+e.angle.toFixed(2)+'°';b.onclick=()=>seek(e.tick);nav.append(b)}
sig.onchange=()=>draw(+slider.value)
slider.oninput=()=>seek(+slider.value)
const ro=new ResizeObserver(()=>draw(+slider.value));ro.observe(canvas)
if(v){if(v.requestVideoFrameCallback){
 const sync=(now,meta)=>{if(!v.isConnected)return;if(!v.paused)draw(16*Math.round(meta.mediaTime*30));v.requestVideoFrameCallback(sync)}
 v.requestVideoFrameCallback(sync)
 }else{v.ontimeupdate=()=>{if(!v.paused)draw(16*Math.floor(v.currentTime*30))}}
 v.onended=()=>draw(raw.length-1);v.onloadedmetadata=()=>seek(events.reduce((a,b)=>a.angle>b.angle?a:b).tick)}
draw(events.reduce((a,b)=>a.angle>b.angle?a:b).tick)
const srcs=Object.keys(g.movies).map(k=>mediaRoot+(g.folder?'../'+g.folder+'/':'')+k+'.mp4')
const finish=tree.querySelector('#finish')
if(finish)finish.onchange=()=>{
 const t=Number(slider.value);v.dataset.tick=t
 v.pause();finish.disabled=true
 v.onloadedmetadata=()=>{seek(t);finish.disabled=false}
 v.src=srcs[finish.selectedIndex]
}

 v.src=srcs[0];
 stop=()=>{ro.disconnect();v.pause();v.onloadedmetadata=null;v.removeAttribute('src');v.load();stop=()=>{}};
 }

 const med=a=>{const v=a.filter(t=>t!=='').map(Number).sort((a,b)=>a-b);return v.length?((v[Math.floor((v.length-1)/2)]+v[Math.floor(v.length/2)])/2).toFixed(2):'—'};
 const labels={summary2353:'验收总览',instruments:'九种玻璃仪器 · 严格验收',ball2307:'冷凝管 · 双视角与接触点',stages2307:'抓放各阶段成功率',history2331:'新物体 · 首轮与开发时间线',transfer2331:'平躺移液管 · 60° 重采',opening2331:'量筒与移液管 · 松手反馈',repair2331:'烧瓶与移液管 · 换姿复测',flask2331:'容量瓶 · 拇指松手对照',pole2331:'电极 · 路径与碰撞',progress2353:'冷凝管与移液管',sector2353:'三颈瓶避碰',release2353:'松手复测',cross2353:'跨角度复测',joint2353:'矮杯力矩',screen2353:'矮杯筛选',pressure2353:'电极压力',angles2353:'角度与失败阶段',speed2307:'规划耗时 · 同批对照',yaw2307:'平躺移液管 · 姿态迁移',risk2307:'调力风险',compare2307:'五指稳定性 · 配对实验',force:'冷凝管 · 五指受力回放',failures:'未通过摆位 · 逐例分析',motion2289:'在线调力与松手对照',retry:'失败摆位 · 开发复测',roll:'移液管 · 60° 组滚转回放',angle:'移液管 · 多姿态与规划速度',timing:'移液管 · 验收计时',scores:'移液管 · 20 对验收',spin:'移液管 · 悬停滚转回放',pair:'移液管 · 独立对照',tactile:'移液管 · 触觉纠偏',dual:'三颈瓶 · 双材质回放',accept:'开盖验收',rings:'抓放验收',servo:'左手视觉',vision:'右手视觉',brake:'转腕防滚',glass:'原量筒与酒精灯',release:'松手时序',cohorts:'独立抓放',speed:'规划效率',paired:'同摆位重采',decoder:'解码对照',caps:'开盖复测',offset:'腕角修正'};
 root.innerHTML='<section id="panel2129"><h2>五指实验进展</h2><p>Isaac Sim · 本轮快照 '+txt(x.stamp2331)+' UTC · 其他历史记录截至 '+txt(x.at)+' UTC</p><label>查看 <select id="part2129">'+Object.keys(labels).map(k=>'<option value="'+k+'">'+labels[k]+'</option>').join('')+'</select></label><div id="rows2129"></div>'+download('save2129','下载逐例记录')+'</section>';
 const sel=root.querySelector('select'),dst=root.querySelector('#rows2129');
 function draw(){
  stop();
  const k=sel.value,a=x[k];
  root.querySelector('#save2129').hidden=k==='dual'||k==='tactile'||k==='pair'||k==='spin'||k==='scores'||k==='angle'||k==='instruments'||k==='timing'||k==='retry'||k==='roll'||k==='ball2307'||k==='force'||k==='failures'||k==='motion2289'||k==='stages2307'||k==='speed2307'||k==='yaw2307'||k==='risk2307'||k==='compare2307'||k==='history2331'||k==='transfer2331'||k==='opening2331'||k==='repair2331'||k==='flask2331'||k==='pole2331'||k==='summary2353'||k==='progress2353'||k==='sector2353'||k==='release2353'||k==='cross2353'||k==='joint2353'||k==='screen2353'||k==='pressure2353'||k==='angles2353';
  if(k==='force'){
   dst.innerHTML='<div id="force2289"></div>';
   const tree=dst.firstChild.attachShadow({mode:'open'});
   tree.innerHTML=x.force.markup;
   const data=x.force.frames;
   const $=x=>tree.getElementById(x),sel=$('cases'),slider=$('slider'),ctx=tree.querySelector('canvas').getContext('2d');let a;
data.forEach(([name],i)=>sel.add(new Option(name,i)));
function show(){
 const idx=+slider.value,t=a[idx],x=i=>55+1420*i/(a.length-1),y=v=>408-v*360/limit;
 const limit=Math.max(10,Math.ceil(Math.max(...a.map(r=>Math.max(r[2],r[3])))));
 ctx.clearRect(0,0,1500,452);ctx.lineWidth=2;ctx.font='28px sans-serif';
 for(let i=0;i<=limit;i+=2){ctx.fillStyle='#5c7182';ctx.fillText(i,5,y(i)+8);ctx.fillStyle='#d2dfe4';ctx.fillRect(55,y(i),1420,2)}
 for(let c of [2,3]){ctx.strokeStyle=c===2?'#235cae':'#c05419';ctx.beginPath();a.forEach((v,i)=>ctx.lineTo(x(i),y(v[c])));ctx.stroke()}
 a.forEach((v,i)=>{if(!i||v[1]!==a[i-1][1]){ctx.fillStyle='#617b82';ctx.fillRect(x(i),42,2,366);ctx.fillText(v[1],Math.min(1432,x(i)+2),i&&v[1]==='静置'?441:32)}});
 ctx.fillStyle='#172d4b';ctx.fillRect(x(idx)-2,40,4,370);
 $('values').textContent=t[1]+' · 第 '+t[0]+' 步 · 倾角 '+t[2].toFixed(2)+'°';
 $('digits').innerHTML=t.slice(4).map((v,i)=>'<div><span>第 '+(i+1)+' 指　'+v.toFixed(2)+' N</span><i class="bar" style="width:'+Math.min(54,5.4*v)+'%;background:'+(v>=8?'#c05419':'#067668')+'"></i></div>').join('');
}
function jump(c){let ix=-1;a.forEach((v,i)=>{if((c===2||v[1]==='松手')&&(ix<0||v[c]>a[ix][c]))ix=i});slider.value=ix<0?a.length-1:ix;show()}
sel.onchange=()=>{a=data[+sel.value][1];slider.max=a.length-1;jump(3)};slider.oninput=show;$('peak').onclick=()=>jump(3);$('tilt').onclick=()=>jump(2);sel.onchange();

   return
  }
  if(k==='ball2307'){
   dst.innerHTML='<div id="ball2307"></div>';
   const tree=dst.firstChild.attachShadow({mode:'open'});
   tree.innerHTML=a.markup;
   const events=a.events,raw=a.angles,points=a.points;
const v=tree.querySelector('video'), slider=tree.querySelector('input'),canvas=tree.querySelector('canvas'),nav=tree.querySelector('nav')
const draw=t=>{
 t=Math.max(0,Math.min(13097,t));slider.value=t
 const r=points[Math.min(818,Math.floor(t/16))],stage=events.find(e=>e.start<=t&&t<=e.end)
 Array.from(nav.children).forEach((b,i)=>b.classList.toggle('on',events[i]===stage))
 tree.querySelector('#readout').innerText=stage.name+' · 第 '+t+' 步 · '+(t/480).toFixed(3)+' 秒 · 倾角 '+raw[t].toFixed(3)+'°　｜　画面步 '+r.t+' · 原始接触 '+r.raw+' 点，简化后 '+r.points.length+' 点'
 const xyz=a=>a.map(p=>p.map(x=>(x*1000).toFixed(2)).join('，')).join(' / ')||'无'
 tree.querySelector('#coords').innerText='场景局部坐标（毫米）\n采样目标（拇指至小指）\n'+xyz(r.goal)+'\n简化点\n'+xyz(r.points)
 const w=canvas.width=canvas.clientWidth*2,h=canvas.height=280,c=canvas.getContext('2d')
 c.lineWidth=3;c.strokeStyle='#c25126';c.setLineDash([7,6]);c.beginPath();c.moveTo(0,110);c.lineTo(w,110);c.stroke();c.setLineDash([])
 c.strokeStyle='#087875';c.beginPath();raw.forEach((a,i)=>c.lineTo(i*w/13097,260-30*a));c.stroke()
 c.fillStyle='#c25126';c.fillRect(t*w/13097,0,3,h)
}
function seek(t){if(v){v.pause();v.currentTime=Math.min(818,Math.floor(t/16))/30+.001}draw(t)}
for(const e of events){const b=document.createElement('button');b.innerText=e.name+' '+e.angle.toFixed(2)+'°';b.onclick=()=>seek(e.tick);nav.append(b)}
slider.oninput=()=>seek(+slider.value)
const resize=()=>draw(+slider.value);window.addEventListener("resize",resize)
if(v){if(v.requestVideoFrameCallback){
 const sync=(now,meta)=>{if(!v.paused)draw(16*Math.round(meta.mediaTime*30));v.requestVideoFrameCallback(sync)}
 v.requestVideoFrameCallback(sync)
 }else{v.ontimeupdate=()=>{if(!v.paused)draw(16*Math.floor(v.currentTime*30))}}
 v.onended=()=>draw(13097);v.onloadedmetadata=()=>seek(events.reduce((a,b)=>a.angle>b.angle?a:b).tick)}
draw(events.reduce((a,b)=>a.angle>b.angle?a:b).tick)

   v.src=mediaRoot+(a.folder?'../'+a.folder+'/':'')+'Ball2290.mp4';
   stop=()=>{window.removeEventListener('resize',resize);v.pause();v.removeAttribute('src');v.load();stop=()=>{}};
   return
  }
  if(k==='roll'){
   dst.innerHTML='<div id="roll2277"></div>';
   const tree=dst.firstChild.attachShadow({mode:'open'});
   tree.innerHTML=a.markup;
   const events=a.events,raw=a.angles,points=a.points;
const v=tree.querySelector('video'), slider=tree.querySelector('input'),canvas=tree.querySelector('canvas'),nav=tree.querySelector('nav')
const draw=t=>{
 t=Math.max(0,Math.min(13307,t));slider.value=t
 const r=points[Math.min(831,Math.floor(t/16))],stage=events.find(e=>e.start<=t&&t<=e.end)
 Array.from(nav.children).forEach((b,i)=>b.classList.toggle('on',events[i]===stage))
 tree.querySelector('#readout').innerText=stage.name+' · 第 '+t+' 步 · '+(t/480).toFixed(3)+' 秒 · 倾角 '+raw[t].toFixed(3)+'°　｜　画面步 '+r.t+' · 原始接触 '+r.raw+' 点，简化后 '+r.points.length+' 点'
 const xyz=a=>a.map(p=>p.map(x=>(x*1000).toFixed(2)).join('，')).join(' / ')||'无'
 tree.querySelector('#coords').innerText='场景局部坐标（毫米）\n采样目标（拇指至小指）\n'+xyz(r.goal)+'\n简化点\n'+xyz(r.points)
 const w=canvas.width=canvas.clientWidth*2,h=canvas.height=280,c=canvas.getContext('2d')
 c.lineWidth=3;c.strokeStyle='#c25126';c.setLineDash([7,6]);c.beginPath();c.moveTo(0,110);c.lineTo(w,110);c.stroke();c.setLineDash([])
 c.strokeStyle='#087875';c.beginPath();raw.forEach((a,i)=>c.lineTo(i*w/13307,260-30*a));c.stroke()
 c.fillStyle='#c25126';c.fillRect(t*w/13307,0,3,h)
}
function seek(t){if(v){v.pause();v.currentTime=Math.min(831,Math.floor(t/16))/30+.001}draw(t)}
for(const e of events){const b=document.createElement('button');b.innerText=e.name+' '+e.angle.toFixed(2)+'°';b.onclick=()=>seek(e.tick);nav.append(b)}
slider.oninput=()=>seek(+slider.value)
const resize=()=>draw(+slider.value);window.addEventListener("resize",resize)
if(v){if(v.requestVideoFrameCallback){
 const sync=(now,meta)=>{if(!v.paused)draw(16*Math.round(meta.mediaTime*30));v.requestVideoFrameCallback(sync)}
 v.requestVideoFrameCallback(sync)
 }else{v.ontimeupdate=()=>{if(!v.paused)draw(16*Math.floor(v.currentTime*30))}}
 v.onended=()=>draw(13307);v.onloadedmetadata=()=>seek(events.reduce((a,b)=>a.angle>b.angle?a:b).tick)}
draw(events.reduce((a,b)=>a.angle>b.angle?a:b).tick)

   v.src=mediaRoot+(a.folder?'../'+a.folder+'/':'')+'Pipe2271.mp4';
   stop=()=>{window.removeEventListener('resize',resize);v.pause();v.removeAttribute('src');v.load();stop=()=>{}};
   return
  }
  if(k==='angle'||k==='instruments'||k==='timing'||k==='retry'||k==='failures'||k==='motion2289'||k==='stages2307'||k==='speed2307'||k==='yaw2307'||k==='risk2307'||k==='compare2307'||k==='history2331'||k==='transfer2331'||k==='opening2331'||k==='repair2331'||k==='flask2331'||k==='pole2331'||k==='summary2353'||k==='progress2353'||k==='sector2353'||k==='release2353'||k==='cross2353'||k==='joint2353'||k==='screen2353'||k==='pressure2353'||k==='angles2353'){
   dst.innerHTML='<div id="report2257"></div>';
   const tree=dst.firstChild.attachShadow({mode:'open'});
   tree.innerHTML=a;
   const bar=document.createElement('nav');
   for(const [value,label] of [['summary2353','验收总览'],['progress2353','冷凝管与移液管'],['sector2353','三颈瓶避碰'],['release2353','松手复测'],['cross2353','跨角度复测'],['joint2353','矮杯力矩'],['screen2353','矮杯筛选'],['pressure2353','电极压力'],['angles2353','角度与失败阶段'],['roll','移液管回放'],['ball2307','冷凝管回放'],['stages2307','阶段成功率'],['speed2307','规划耗时'],['history2331','新物体计时'],['transfer2331','60° 重采'],['opening2331','松手反馈'],['force','五指受力'],['failures','未通过原因'],['motion2289','在线对照'],['pole2331','电极路径'],['flask2331','容量瓶'],['repair2331','换姿复测'],['instruments','九种玻璃仪器'],['angle','多姿态与指力'],['timing','验收计时'],['scores','对照与回放']]){
    if(k===value)continue;
    const b=document.createElement('button');b.textContent=label;b.style.cssText='border:0;border-radius:7px;background:#09686b;color:white;padding:10px;margin:4px;cursor:pointer';
    b.onclick=()=>{sel.value=value;draw()};bar.append(b)
   }
   const extra=document.createElement('details');
   extra.innerHTML='<summary style="cursor:pointer;color:#095e66;margin:8px 0">更多复测和对照</summary>';
   const main=new Set(['验收总览','移液管回放','冷凝管回放','阶段成功率','规划耗时','新物体计时','九种玻璃仪器']);
   for(const b of Array.from(bar.children))if(!main.has(b.textContent))extra.append(b);
   if(k==='summary2353'){
    const button=tree.querySelector('#explore2638'),packed=tree.querySelector('#payload2638');
    if(button&&packed)button.onclick=async()=>{
      let frame=tree.querySelector('#panel2638');
      if(!frame){
       button.disabled=true;
       try{
        const bytes=Uint8Array.from(atob(packed.dataset.pack),c=>c.charCodeAt(0));
        const html=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
        const check=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',html))).map(x=>x.toString(16).padStart(2,'0')).join('');
        if(check!=='82d12888bc3686c985a5c6f6d50a908b1d26eef0d7a1dfd06fb372ec0fa642c2')throw Error('报告校验失败');
        frame=document.createElement('iframe');frame.setAttribute('sandbox','allow-scripts');frame.title='五指接触实验';frame.id='panel2638';
        frame.style.cssText='display:block;width:100%;height:80vh;border:none;margin:12px auto';
        frame.srcdoc=new TextDecoder().decode(html);button.after(frame);
       }finally{button.disabled=false}
      }else{frame.style.display=frame.style.display==='none'?'block':'none'}
      button.textContent=frame.style.display==='none'?'打开五指探索实验':'收起五指探索实验';
    };

    const title=Array.from(tree.querySelectorAll('h2')).find(e=>e.textContent.includes('落点补偿 · 同摆位开发复测')),v=document.createElement('video');
    v.id='clip2520';v.controls=true;v.muted=true;v.playsInline=true;v.preload='metadata';
    v.setAttribute('aria-label','落点补偿开发复测对照');
    v.style.cssText='display:block;width:100%;max-width:1040px;max-height:78vh;margin:12px auto;background:#081823';
    v.src=mediaRoot+'../dex-741efd26a7b84c/clip2520.mp4';title.nextElementSibling.after(v);
    const section=Array.from(tree.querySelectorAll('h2')).find(e=>e.textContent.includes('5 cm · 双视角实测回放'));
    const panel=document.createElement('div'),vid=v.cloneNode(false);
    vid.id='bottle2638';
    let last='',revision=0;
    const pick=k=>{
     const tick=(last==='07'||last==='11')&&k!=='09'?Math.min(vid.currentTime,463/30):0;
     const token=++revision;last=k;
     for(const b of panel.querySelectorAll('button')){
      const on=b.id==='choice'+k;
      b.setAttribute('aria-pressed',String(on));b.style.fontWeight=on?'800':'400';
      b.style.borderBottom=on?'3px solid #119989':'3px solid transparent';
      if(on)vid.setAttribute('aria-label',b.textContent);
     }
     vid.pause();vid.onloadedmetadata=()=>{if(token===revision&&tick)vid.currentTime=tick};
     vid.src=mediaRoot+(k==='11'?'../dex-18020660a7cf27/cr2578_07.mp4':'../dex-b17d50b0884746/cr2566_'+k+'.mp4');
    };
    for(const [k,label] of [['07','07 · 6° 失败'],['11','07 · 11° 通过'],['09','09 · 原始通过']]){
     const b=document.createElement('button');b.type='button';b.id='choice'+k;b.textContent=label;
     b.onclick=()=>pick(k);b.style.padding='9px 14px';panel.append(b);
    }
    const seek=document.createElement('button');seek.type='button';seek.id='align2638';seek.textContent='预载末尾';seek.style.padding='9px 14px';
    seek.onclick=()=>{vid.pause();vid.currentTime=463/30};
    panel.append(seek,vid);section.nextElementSibling.after(panel);pick('11');
    stop=()=>{vid.pause();vid.removeAttribute('src');vid.load();v.pause();v.removeAttribute('src');v.load();stop=()=>{}};
   }
   tree.querySelector('h1').after(bar,extra);return
  }
  if(k==='spin'){replay(a,true);return}
  if(k==='scores'){
   dst.innerHTML='<div id="scores2243"></div>';
   const tree=dst.firstChild.attachShadow({mode:'open'});
   tree.innerHTML=a;
   const bar=document.createElement('nav');
   for(const [value,label] of [['spin','看滚转纠偏补测'],['pair','看独立对照']]){
    const b=document.createElement('button');b.textContent=label;b.style.cssText='border:0;border-radius:7px;background:#09686b;color:white;padding:10px;margin:4px;cursor:pointer';
    b.onclick=()=>{sel.value=value;draw()};bar.append(b)
   }
   tree.querySelector('section').after(bar);return
  }
  if(k==='pair'){replay(a);return}
  if(k==='tactile'){player(a);return}
  if(k==='dual'){player(a);return}
  const val=(n,p=2)=>n===''?'—':Number(n).toFixed(p),flag=s=>s===''?'待验':s==='True'?'通过':'失败';
  if(k==='accept'){
   const completed=a.filter(r=>r.native),pass=completed.filter(r=>r.status==='passed').length;
   dst.innerHTML='<h3>试剂瓶开盖 · 独立验收</h3><p>40 次中实际开盖 '+completed.filter(r=>r.opened==='True').length+' 次，严格通过 '+pass+' 次。要求完成开盖和移盖，旋拧与提盖时五指同时接触的时间占比均至少 95%。</p>'+table(['器型','偏移','严格通过','最低旋拧占比','最低提盖占比','路径秒','仿真秒'],['amber','clear'].flatMap(id=>[30,50].map(mm=>{const z=a.filter(r=>r.id.startsWith(id+'_')&&+r.radius_mm===mm),low=f=>(100*Math.min(...z.map(r=>+r[f]))).toFixed(1)+'%';return [id==='amber'?'棕瓶':'透明瓶',mm+' mm',z.filter(r=>r.status==='passed').length+'/10',low('twist'),low('extract'),med(z.map(r=>r.direct_s)),med(z.map(r=>r.wall_s))]})))+'<p>耗时为每次测试的中位数，路径求解不含新器型采样。下拉菜单可切换到抓放和视觉测试。</p>';
  }else if(k==='rings'){
   dst.innerHTML='<h3>已知器型 · 独立抓放</h3><p>每档 10 次，目标 8 次通过。全程偏角超过 5° 或找不到路径均计失败。三颈瓶使用低位支座，左右手独立规划。</p>'+table(['器型','手','偏移','严格通过','失败','待验','仿真秒'],[...new Set(a.map(r=>r.label))].flatMap(id=>[30,50].map(mm=>{const z=a.filter(r=>r.label===id&&+r.radius_mm===mm),p=z.filter(r=>r.status==='pending').length,n=z.filter(r=>r.strict==='True').length;return [...id.split('/'),mm+' mm',n,10-p-n,p,med(z.map(r=>r.sim_s))]})));
  }else if(k==='servo'){
   dst.innerHTML='<h3>左手 · 在线视觉纠偏</h3><p>同一偏移下比较是否启用视觉修正。还需满足定位误差 ≤0.5 mm、全程偏角 ≤5° 和落点误差 ≤5 mm。取像和配准是四帧合计，已包含在仿真耗时内。</p>'+table(['物体','偏移 x,y mm','原抓放','视觉加验','定位误差 mm','峰角 °','取像秒','配准 ms','仿真秒'],a.map(r=>[r.case.startsWith('globe')?'三颈瓶':'量筒',r.dx+', '+r.dy,r.source_status,flag(r.full_pass),val(r.residual_mm,3),val(r.peak_deg),val(r.sensor_s),val(r.vision_ms),val(r.wall_s)]));
  }else if(k==='brake'){
   dst.innerHTML='<h3>平躺移液器 · 反向转腕</h3><p>同摆位开发对照，沿用原松指时序。落座后按关节余量反转，保留 5° 全程限制。空白项尚在核验。</p>'+table(['偏移 mm','编号','原峰角 °','提前松指 °','腕部指令 °','转腕后峰角 °','严格验收'],a.map(r=>[r.case.slice(5,7),r.case.slice(-2),val(r.before_peak),val(r.earlier_peak),r.deg,val(r.peak),flag(r.strict)]));
  }else if(k==='vision'){

   dst.innerHTML='<h3>右手酒精灯 · 在线视觉纠偏</h3><p>已知器型，3 cm 摆位上额外施加毫米级偏移。开发配对，X +2 mm 用于校准。要求定位误差 ≤0.5 mm、全程姿态偏角 ≤5°、原目标落点误差 ≤5 mm，且原生抓放通过。</p>'+table(['偏移 mm','纠偏前','纠偏后','定位误差 mm','峰角 °','落点误差 mm','取像秒','配准 ms','仿真秒'],a.map(r=>[r.dx+', '+r.dy,r.source_status,flag(r.full_pass),val(r.residual_mm,3),val(r.peak_deg,3),val(r.nominal_mm,3),val(r.sensor_s),val(r.vision_ms),val(r.wall_s)]))+'<p>取像和配准为四帧合计，已包含在仿真耗时内。零偏移使用原参考试验。</p>';
  }else if(k==='release'){
   dst.innerHTML='<h3>水平移液管 · 张手时序复测</h3><p>左手 45° 组全部 20 例。中指和小指提前松开，松手前轨迹逐步比对。开发复测保留原独立成绩。</p>'+table(['偏移','编号','原峰角 °','新峰角 °','原加验','新加验'],a.map(r=>[r.case.slice(5,7)+' mm',r.case.slice(-2),val(r.before_peak),val(r.whole_peak),flag(r.before_strict),flag(r.strict)]));
  }else if(k==='glass'){
   dst.innerHTML='<h3>已知器型 · 独立换位</h3><p>接触前给定位姿，每档 10 次。加验要求全程偏角 ≤5°。本组不使用视觉纠偏。</p>'+table(['器型','偏移','抓放通过','加验通过','失败','待验'],['酒精灯 · 右','量筒 · 左'].flatMap(name=>[30,50].map(mm=>{const z=a.filter(r=>r.label===name&&+r.radius_mm===mm),n=q=>z.filter(r=>r.status===q).length;return [name,mm+' mm',n('passed'),z.filter(r=>r.strict==='True').length,n('failed')+n('no_path'),n('pending')]})));
  }else if(k==='cohorts'){

   const body=[36,54,45].flatMap(y=>[30,50].map(m=>{
    const g=a.filter(r=>+r.group===y&&+r.radius_mm===m);
    const n=state=>g.filter(r=>r.status===state).length;
    return [y+'°',m/10+' cm',n('passed'),g.filter(r=>r.strict==='True').length,n('failed'),n('no_path'),n('pending'),med(g.map(r=>r.plan_s)),med(g.map(r=>r.sim_s))]
   }));
   dst.innerHTML='<h3>支座横放玻璃移液管</h3><p>每行 10 例，目标至少通过 8 例。全程达标另要求所有物理步的倾角均 ≤5°。45° 组使用新策略，三组摆位不同。</p>'+table(['偏航组','偏移','抓放通过','其中全程达标','失败','无路径','待核验','规划秒','仿真秒'],body)+'<p>两项耗时均为单次中位数。仿真仅统计有回执的运行，含提前终止。</p>';
  }else if(k==='speed'){
   dst.innerHTML='<h3>同输入路径细化</h3><p>20 例完整计划与原输出逐项一致。交替运行，每例各测一次。未计入未知物体采样及仿真。</p>'+table(['环节','原中位秒','新中位秒','更快例数'],Object.entries({wall:'总耗时',approach:'接近避碰',carry:'抬起搬运',descent:'下降撤手',cpu:'进程 CPU'}).map(([key,label])=>[label,...['original','fast'].map(prefix=>Number(med(a.map(r=>r[prefix+'_'+key]))).toFixed(2)),a.filter(r=>+r['fast_'+key]<+r['original_'+key]).length+'/20']));
  }else if(k==='paired'){
   const z=a.filter(r=>r.reuse==='False'&&r.native),stats=(g,p)=>[g.filter(r=>r[p+'status']==='passed').length,g.filter(r=>r[p+'strict']==='True').length];
   const body=[36,54].flatMap(y=>[30,50].map(m=>{
    const g=a.filter(r=>+r.yaw===y&&+r.mm===m);
    return [y+'°',m/10+' cm',...stats(g,'base_'),...stats(g,''),g.filter(r=>r.reuse==='True').length,g.filter(r=>!r.native).length]
   }));
   dst.innerHTML='<h3>同摆位重采 · 左手水平移液管</h3><p>29 例更换抓法或控制，已核验 '+z.length+' 例。抓放通过 '+stats(z,'base_')[0]+' → '+stats(z,'')[0]+'，全程 ≤5° 且通过 '+stats(z,'base_')[1]+' → '+stats(z,'')[1]+'。两项改动共同测试，无法单独归因。</p>'+table(['组','偏移','原抓放','原全程','开发抓放','开发全程','沿用','待验'],body)+'<p>每行 10 例。表中统计口径包含 11 例沿用，开发结果不计入独立验收。</p>';
  }else if(k==='decoder'){
   dst.innerHTML='<h3>接触解码对照 · 45° 第 02 例</h3><p>同抓姿重跑，帧、接触、刚体位姿三类记录解压后逐字节一致。并发负载会影响整次耗时。</p>'+table(['偏移','解码','步骤','结果','解码秒','物理步进秒','整次秒'],a.map(r=>[r.trial.split('_')[1][0]+' cm',r.trial.startsWith('fresh')?'原版':'批量版',r.steps,r.passed==='True'?'通过':'失败',...['decoder_s','physics_s','wall_s'].map(f=>(+r[f]).toFixed(2))]));
  }else if(k==='caps'){
   dst.innerHTML='<h3>3 cm 第 02 例 · 试剂瓶开盖</h3><p>调整过螺纹接触参数。开发对照不回填独立成绩。旋拧、提盖及移盖含观察的五指承载率均须达到 95%，并通过开盖、滑转和倾角检查。</p>'+table(['瓶型','策略','开盖','旋拧','提盖','移盖','移盖含观察','五指验收'],a.map(r=>[r.bottle==='clear'?'透明':'棕色',({adapt1926:'原控制',adapt1965:'提盖反馈',adapt1983:'失载恢复',adapt1995:'预载补偿',adapt2037:'调整速度',adapt2046:'提高预载',adapt2053:'逐指回收'})[r.group],r.opened==='True'?'成功':'失败',...['twist','extract','separate','exit'].map(f=>(100*r[f]).toFixed(2)+'%'),r.strict==='True'?'通过':'未通过']));
  }else{
   dst.innerHTML='<h3>开发复测 · 下降腕角</h3><p>同一抓姿，下降末端从 −3° 改为 +1.5°，比较全程峰值。复测不计入独立成绩。</p>'+table(['方向组','偏移','编号','原峰角','新峰角','抓放','全程达标'],a.map(r=>[r.yaw_group+'°',r.case[5]+' cm',r.case.slice(-2),Number(r.original_whole_peak).toFixed(2)+'°',r.whole_peak?Number(r.whole_peak).toFixed(2)+'°':'—',({pending:'待核验',passed:'通过',failed:'失败',no_path:'无路径'})[r.status],r.strict===''?'—':r.strict==='True'?'是':'否']));
  }
  root.querySelector('#save2129').onclick=()=>{const keys=Object.keys(a[0]);csv(k+'.csv',[keys,...a.map(r=>keys.map(key=>r[key]))])};
 }
 sel.onchange=draw;draw();
}


function route(){
 ++seq;cancel();cancel=()=>{};let [q,id]=location.hash.slice(1).split('/');
 if(!Object.hasOwn(pages,q))q='pour';
 document.title=pages[q]+' · OminiLab';
 if($('signOut'))$('signOut').textContent='退出';
 $('nav').innerHTML=Object.entries(pages).map(([k,v])=>'<a href="#'+k+'" '+(k===q?'aria-current="page"':'')+'>'+v+'</a>').join('');
 if(q==='progress')progress2129($('out'),snapshot2129,root);else if(q==='scope'){scope();if(db.acceptance)acceptance()}
 else{
  const options=db.films.filter(t=>t.task===q);
  if(!options.length){$('out').innerHTML='<div class="boot">本批次没有此类回放。</div>';return}
  action(options.find(x=>x.id===id)||options.find(x=>x.id===({cap:db.films.some(v=>v.id==="setDown")?"setDown":"touchFour",move:"straight50",pour:"guided50"})[q])||options[0],options,seq);
 }
 $('stamp').textContent='数据快照　'+db.generated.slice(0,10)+'　'+db.generated.slice(11,16)+' UTC';
}
async function init(){
 if(window.OL_DATA)db=window.OL_DATA;
 else{const resp=await fetch(root+'report.json',{cache:'no-store'});if(!resp.ok)throw new Error('数据未能解密，请刷新并确认访问权限。');db=await resp.json()}
 if(db.base2538){
  const key=db.base2538;
  if(!/^[a-f0-9]{64}$/.test(key)||typeof db.intro!=='string')throw Error('验收版本无效');
  const resp=await fetch(root+'../dex-'+key.slice(0,14)+'/report.json',{cache:'no-store'});
  if(!resp.ok)throw Error('历史验收未解密');
  const buf=await resp.arrayBuffer();
  if(await digest(buf)!==key)throw Error('历史验收校验失败');
  const prev=JSON.parse(new TextDecoder().decode(buf));
  if(prev.base2398!==db.base2398||!prev.intro.includes('<h1>'))throw Error('验收版本不一致');
  db.intro+=prev.intro.slice(prev.intro.indexOf('<h1>')).replace('<h1>','<h2>').replace('</h1>','</h2>');
 }
 if(db.base2398){
  const {base2398:key,intro,stamp2331}=db;
  if(!/^[a-f0-9]{64}$/.test(key)||typeof intro!=='string')throw Error('数据版本无效');
  const res=await fetch(root+'../dex-'+key.slice(0,14)+'/report.json',{cache:'no-store'});
  if(!res.ok)throw Error('请登录以查看历史验收');
  const bytes=await res.arrayBuffer();
  if(await digest(bytes)!==key)throw Error('历史验收校验失败');
  db=JSON.parse(new TextDecoder().decode(bytes));
  const x=db.progress2129,s=x.summary2353;
  x.summary2353=s.split('<small>')[0]+intro+'<h2>此前独立批次 · '+s.split('<h1>')[1].replace('</h1>','</h2>');
  db.stamp2331=stamp2331;
 }
 if(db.base2307){
  const key=db.base2307;
  if(!/^[a-f0-9]{64}$/.test(key))throw Error('无效的历史版本');
  const r=await fetch(root+'../dex-'+key.slice(0,14)+'/report.json',{cache:'no-store'});
  if(!r.ok)throw Error('请登录以查看回放');
  const bytes=await r.arrayBuffer();
  if(await digest(bytes)!==key)throw Error('回放记录校验失败');
  const parent=JSON.parse(new TextDecoder().decode(bytes));
  if(parent.base2257!==db.base2257)throw Error('基础版本不一致');
  parent.progress2129.ball2307.folder='dex-'+key.slice(0,14);
  db.progress2129={...parent.progress2129,...db.progress2129};
 }
 if(db.base2257){
  const key=db.base2257;
  if(!/^[a-f0-9]{64}$/.test(key))throw Error('报告版本无效');
  const r=await fetch(root+'../dex-'+key.slice(0,14)+'/report.json',{cache:'no-store'});
  if(!r.ok)throw Error('请登录以查看历史实验');
  const body=await r.arrayBuffer();
  if(await digest(body)!==key)throw Error('历史实验校验失败');
  const prior=JSON.parse(new TextDecoder().decode(body));
  for(const k of ['angle','instruments','timing','retry','failures','motion2289','stages2307','speed2307','yaw2307','risk2307','compare2307','history2331','transfer2331','opening2331','repair2331','flask2331','pole2331','summary2353','progress2353','sector2353','release2353','cross2353','joint2353','screen2353','pressure2353','angles2353']){
   if(typeof db.progress2129[k]!=='string')throw Error('缺少实验记录');
   prior.progress2129[k]=db.progress2129[k];
  }
  if(!db.progress2129.roll)throw Error('缺少滚转回放');
  prior.progress2129.stamp2331=db.stamp2331;prior.progress2129.ball2307=db.progress2129.ball2307;prior.progress2129.roll=db.progress2129.roll;prior.progress2129.force=db.progress2129.force;
  db=prior;
 }
 if(db.progress2129){snapshot2129=db.progress2129;pages.progress='实验进展'}
 if(db.base1720){
  const key=db.base1720;
  if(!/^[a-f0-9]{64}$/.test(key))throw Error('版本无效');
  const folder='dex-'+key.slice(0,14);
  const r=await fetch(root+'../'+folder+'/report.json',{cache:'no-store'});
  if(!r.ok)throw Error('请登录以查看开盖对照');
  const body=await r.arrayBuffer();
  if(await digest(body)!==key)throw Error('历史报告校验失败');
  const prior=JSON.parse(new TextDecoder().decode(body));
  for(const k of ['base1398','base1342','base1275','base1206'])if(prior[k]!==db[k])throw Error('数据版本不一致');
  const rot=prior.replay.results.current.independent.rotation;
  rot.capReplay.find(v=>v.id==='turn1698').folder=folder;
  if(db.pipe2020)rot.pipe2020=db.pipe2020;if(db.paired1863)rot.paired1863=db.paired1863;if(db.study1827){rot.study1827=db.study1827;rot.capReplay.push(db.clip1827)}rot.audit1791=db.audit1791;prior.generated=db.generated;db=prior;
 }
 if(db.base1398){
  const key=db.base1398;
  if(!/^[a-f0-9]{64}$/.test(key))throw Error('复测版本无效');
  const r=await fetch(root+'../dex-'+key.slice(0,14)+'/report.json',{cache:'no-store'});
  if(!r.ok)throw Error('请登录以查看配对记录');
  const body=await r.arrayBuffer();
  if(await digest(body)!==key)throw Error('复测数据校验失败');
  const prior=JSON.parse(new TextDecoder().decode(body));
  if(prior.base1206!==db.base1206)throw Error('基准版本不一致');
  if(prior.base1275!==db.base1275)throw Error("数据来源不一致");if(prior.base1342!==db.base1342)throw Error("版本不一致");prior.fit=db.fit;prior.replay=db.replay;prior.generated=db.generated;db=prior;
 }
 if(db.base1342){
  const key=db.base1342;
  if(!/^[a-f0-9]{64}$/.test(key))throw Error('复测版本无效');
  const r=await fetch(root+'../dex-'+key.slice(0,14)+'/report.json',{cache:'no-store'});
  if(!r.ok)throw Error('请登录以查看配对记录');
  const body=await r.arrayBuffer();
  if(await digest(body)!==key)throw Error('复测数据校验失败');
  const prior=JSON.parse(new TextDecoder().decode(body));
  if(prior.base1206!==db.base1206)throw Error('基准版本不一致');
  if(prior.base1275!==db.base1275)throw Error("数据来源不一致");prior.loop.paired=db.paired;prior.loop.fit=db.fit;prior.loop.replay=db.replay;prior.generated=db.generated;db=prior;
 }
 if(db.base1275){
  const key=db.base1275;
  if(!/^[a-f0-9]{64}$/.test(key))throw Error('复测版本无效');
  const r=await fetch(root+'../dex-'+key.slice(0,14)+'/report.json',{cache:'no-store'});
  if(!r.ok)throw Error('请登录以查看配对记录');
  const body=await r.arrayBuffer();
  if(await digest(body)!==key)throw Error('复测数据校验失败');
  const prior=JSON.parse(new TextDecoder().decode(body));
  if(prior.base1206!==db.base1206)throw Error('基准版本不一致');
  prior.loop=db.loop;prior.generated=db.generated;db=prior;
 }
 if(db.base1206){
  const key=db.base1206;
  if(!/^[a-f0-9]{64}$/.test(key))throw Error('数据版本无效');
  const folder='dex-'+key.slice(0,14);
  const r=await fetch(root+'../'+folder+'/report.json',{cache:'no-store'});
  if(!r.ok)throw Error('请重新登录以查看实验记录');
  const body=await r.arrayBuffer();
  if(await digest(body)!==key)throw Error('历史实验校验失败');
  const prior=JSON.parse(new TextDecoder().decode(body)), review=prior.latest.review1114;
  const changes=new Map(db.changes.map(v=>[v.trial,v]));
  if(changes.size!==db.changes.length)throw Error('摆位编号重复');
  review.fresh=review.fresh.map(v=>{
   if(!changes.has(v.trial))return v;
   const updated=changes.get(v.trial);changes.delete(v.trial);
   if(updated.plan!==v.plan||v.native)throw Error('原始记录不一致');
   return updated;
  });
  if(changes.size)throw Error('摆位编号不匹配');
  review.bench.movie.folder=folder;review.study=db.study;review.edge=db.edge;review.loop=db.loop;prior.generated=db.generated;db=prior;
 }
 if(db.base1150){
  const token=db.base1150;
  if(!/^[a-f0-9]{64}$/.test(token))throw Error('数据版本无效');
  const response=await fetch(root+'../dex-'+token.slice(0,14)+'/report.json',{cache:'no-store'});
  if(!response.ok)throw Error('请重新登录以查看实验记录');
  const body=await response.arrayBuffer();
  if(await digest(body)!==token)throw Error('历史实验校验失败');
  const data=JSON.parse(new TextDecoder().decode(body));
  if(data.base819!==db.base819||!data.latest.results819)throw Error('历史实验版本不匹配');
  db.latest.results819=data.latest.results819;
 }
 if(db.base819){
  const token=db.base819;
  if(!/^[a-f0-9]{64}$/.test(token))throw new Error('无效的数据版本');
  const response=await fetch(root+'../dex-'+token.slice(0,14)+'/report.json',{cache:'no-store'});
  if(!response.ok)throw new Error('请重新登录以查看历史回放');
  const buf=await response.arrayBuffer();
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buf)),x=>x.toString(16).padStart(2,'0')).join('');
  if(digest!==token)throw new Error('回放清单校验失败');
  const data=JSON.parse(new TextDecoder().decode(buf));
  if(data.base819||data.parent327!==db.parent327||JSON.stringify(data.films)!==JSON.stringify(db.films))throw new Error('验收报告版本不匹配');
  data.generated=db.generated;data.latest.review1114=db.latest.review1114;data.latest.results819=db.latest.results819;data.latest.thermClips=db.latest.thermClips;db=data;
 }
 if(db.parent327){
  const token=db.parent327;
  if(!/^[a-f0-9]{64}$/.test(token))throw new Error('无效的数据版本');
  const response=await fetch(root+'../dex-'+token.slice(0,14)+'/report.json',{cache:'no-store'});
  if(!response.ok)throw new Error('请重新登录以查看历史回放');
  const buf=await response.arrayBuffer();
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buf)),x=>x.toString(16).padStart(2,'0')).join('');
  if(digest!==token)throw new Error('回放清单校验失败');
  const data=JSON.parse(new TextDecoder().decode(buf));
  if(data.films.length!==db.films.length||data.films.some((v,i)=>v.hash!==db.films[i].hash||v.id!==db.films[i].id))throw new Error('录像清单不一致');
  data.films.forEach((v,i)=>v.folder=db.films[i].folder);
  for(const key of ['generated','acceptance','labels327','latest'])data[key]=db[key];
  db=data;
 }
 if(db.schema!==6||!db.films.length)throw new Error('数据格式与页面版本不一致。');
 window.addEventListener('hashchange',route);route();
}
init().catch(e=>{$('out').innerHTML='<div class="boot">'+txt(e.message)+'</div>'});
})();
