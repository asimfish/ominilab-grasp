(async()=>{
'use strict'
const d=document,root=d.getElementById('gf'),msg=d.getElementById('msg'),element=t=>d.createElement(t)
const digest=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),i=>i.toString(16).padStart(2,'0')).join('')
const open=async (hash,tag='dex-'+hash.slice(0,14),file='report.json')=>{
 const response=await fetch('data/grasp-stability-v2/'+tag+'/'+file,{cache:'no-store'})
 if(!response.ok)throw Error()
 const data=await response.arrayBuffer()
 if(await digest(data)!==hash)throw Error()
 return file.endsWith('.mp4')?data:JSON.parse(new TextDecoder().decode(data))
}
async function unpack(r){
 const data=Uint8Array.from(atob(r.html),x=>x.charCodeAt(0))
 return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).text()
}
async function earlier(box,hash){
 const anchor='dex-0c5efc594aad96',note=element('p')
 box.append(note);note.textContent='正在校验历史实验…'
 try{
 let h=hash,s='',r
 for(let i=0;i<32;i++){
  r=await open(h);s+=await unpack(r)
  if(r.base)break
  h=r.previous
 }
 const z=await open(r.base,anchor),frame=element('iframe'),p='<section id="e22">'
 s+=await unpack(await open(r.previous,'dex-3de8245a7936d9'))
 frame.id='history';frame.title='历次验证预算和对照实验';frame.sandbox='allow-scripts'
 frame.srcdoc=(await unpack(z)).replace(p,()=>s+p).replace('</html>','<script>new ResizeObserver(()=>parent.postMessage(document.body.offsetHeight+96,"*")).observe(document.body)<\/script></html>')
 addEventListener('message',e=>{if(e.source===frame.contentWindow&&Number.isFinite(e.data))frame.style.height=Math.min(32000,Math.max(900,e.data))+'px'})
 async function film(i,h,t){
 const v=element('video')
 v.controls=v.playsInline=v.muted=true;v.id=i
 v.src=URL.createObjectURL(new Blob([await open(h,t,'grip.mp4')],{type:'video/mp4'}))
 addEventListener('pagehide',()=>{v.pause();URL.revokeObjectURL(v.src)},{once:true})
 return v
 }
 const b=element('details'),t=element('details'),about=element('p')
 about.textContent='E19 横卧容量瓶 · 右手开掌，食指侧推、静置、拇指侧推。轨迹回放 2 倍速。'
 b.innerHTML='<summary>展开 E07 五指抓持与正向八字</summary>'
 b.append(await film('prior',z.previous,'dex-6d5e4df68e6f12'))
 t.innerHTML='<summary>历史视频</summary>';t.append(about,await film('play',z.film,anchor),b)
 note.remove();box.append(t,frame)
 }catch{note.textContent='历史实验加载失败，可刷新后再试。'}
}
try{
 const now=await open('9eafd70ad6903c420a422bd709b14f02e019865a1ca5834ff4018a3a548b99be')
 if(now.version!==1067||now.previous!=='478b5b455e5eece6827c1f2fa4c8f05e607f2286a48e786bed695a5449ec3435')throw Error()
 const add=await open(now.previous)
 if(add.version!==843||add.previous!=='3299710e475f18b7e19a3d2b30b521e2f63d93af9254694c0758521262e00dc1')throw Error()
 const current=await open(add.previous)
 if(current.version!==655||current.previous!=='8681bb4eb6ffda7b078a6a55f1c6ad53ec4f789b0c1f6544dc8b0998c399e6a3')throw Error()
 const bundle=await open(current.previous)
 if(bundle.version!==595||bundle.previous!=='adb8eced4516bf5094e086ce0008a07b4cc54bb6152d5562bc2855b7935f4fd9')throw Error()
 const latest=bundle.previous,packet=await open(latest)
 async function board(key,label,body){
   const page=element('iframe')
   page.id=key;page.title=label;page.sandbox='allow-scripts'
   addEventListener('message',e=>{
     if(!page.contentWindow||e.source!==page.contentWindow||!e.data)return
     const {height595,jump595,section655,point841}=e.data
     if(['pairedN','pairedQ','priorityB','cylinderT'].includes(key)&&Number.isSafeInteger(point841)&&point841>=0&&point841<page.clientHeight)
       window.scrollTo({top:page.getBoundingClientRect().top+scrollY+point841-14})
     if(key==='pairedM'&&Number.isSafeInteger(section655)&&section655>0&&section655<page.clientHeight)
       window.scrollTo({top:page.getBoundingClientRect().top+scrollY+section655-14})
     if(Number.isSafeInteger(height595)&&height595>0)page.style.height=Math.max(240,Math.min(height595,80000))+'px'
     if(jump595===true&&page.getBoundingClientRect().top<0)page.scrollIntoView()
   })
   const raw=await unpack(body)
   if(['pairedN','pairedQ','priorityB','cylinderT','hand011','retryR'].includes(key)&&await digest(new TextEncoder().encode(raw))!==body.sha256)throw Error()
   page.srcdoc=raw
   return page
 }
 const [hand011,retryR,pairedQ,priorityB,cylinderT,pairedN,pairedM,research,ledger]=await Promise.all([
   board('hand011','单手五指和验证成本',now.U),
   board('retryR','失败后的第二选择',now.R),
   board('pairedQ','验证顺序与首选',add.Q),
   board('priorityB','共享预算对照',add.B),
   board('cylinderT','量筒逐帧复盘',add.T),
   board('pairedN','双向验证记录',add.N),
   board('pairedM','首选与补选的逐向核对',current.m),
   board('research','物理验证与学习效果',bundle.research),
   board('ledger508','历史各批实验对照',bundle.ledger)
 ])
 const shortcuts=element('nav')
 shortcuts.setAttribute('aria-label','项目报告')
 for(const [id,label] of [['hand011','左手抓放'],['retryR','托盘补选'],['pairedQ','候选首选'],['priorityB','同预算对照'],['cylinderT','右手量筒'],['pairedN','双向 N'],['pairedM','双向 M'],['research','轨迹分析'],['ledger508','历次对照'],['budget','同步回放']]){
   const a=element('a');a.href='#'+id;a.textContent=label;shortcuts.append(a)
 }
 root.querySelector('header').append(shortcuts)

 if(packet.version!==447||!/^[a-f0-9]{64}$/.test(packet.previous))throw Error()
 const h=packet.previous,tag='dex-'+h.slice(0,14),report=await open(h)
 const panel=element('iframe')
 panel.id='budget';panel.title='验证预算、真实轨迹与独立复核';panel.sandbox='allow-scripts'
 let sent447=false
 addEventListener('message',async e=>{
   if(e.source!==panel.contentWindow||!e.data)return
   const x=e.data
   if(Number.isFinite(x.height447))panel.style.height=Math.max(500,Math.min(x.height447,32000))+'px'
   if(x.get447===true&&!sent447){
    sent447=true;const target=e.source
    try{const bytes=await open(packet.clip,'dex-'+latest.slice(0,14),'paired.mp4');if(target===panel.contentWindow)target.postMessage({media447:bytes},'*',[bytes])}
    catch{target.postMessage({error447:true},'*')}
   }
 })
 panel.srcdoc=await unpack(packet)
 if(report.version!==415)throw Error()
 const frame=element('iframe'),box=element('details'),summary=element('summary')
 frame.id='progress';frame.title='实验回放与验证结果';frame.sandbox='allow-scripts allow-downloads'
 frame.srcdoc=await unpack(report)
 summary.textContent='早期实验、学习对照与历史视频';box.id='past';box.append(summary)
 box.addEventListener('toggle',()=>{if(box.open)earlier(box,report.previous)},{once:true})
 const busy=new Set()
 addEventListener('message',async e=>{
  if(e.source!==frame.contentWindow||!e.data)return
  const {grip233:op,key,height}=e.data
  if(op==='size'&&Number.isFinite(height))frame.style.height=Math.max(500,Math.min(height,11000))+'px'
  if(op==='top')window.scrollTo({top:0,behavior:'instant'})
  if(op!=='get'||!['motion','pour','cap','cycle','loops','balance','reclose','low','dose','sync','three','five'].includes(key)||busy.has(key))return
  const client=e.source
  busy.add(key)
  try{
    const bytes=await open(report.media[key],key==='cap'?'dex-52a1e7af5cda48':['loops','cycle'].includes(key)?'dex-aeb51c5ea2f05c':['balance','reclose','low','dose'].includes(key)?'dex-54fd1f3619e38e':['sync','three','five'].includes(key)?'dex-c54854df7fcffb':'dex-4d33b71c8ce3e8',key+'.mp4')
    if(client===frame.contentWindow)client.postMessage({grip233:'movie',key,bytes},'*',[bytes])
  }catch{client.postMessage({grip233:'movie',key,error:true},'*')}
  finally{busy.delete(key)}
 })
 const trial=element('iframe')
 trial.id='trial';trial.title='新摆位测量和空中八字四路实测';trial.sandbox='allow-scripts'
 let sent=false
 addEventListener('message',async e=>{
   if(e.source!==trial.contentWindow||!e.data)return
   const x=e.data
   if(Number.isFinite(x.measurement415))trial.style.height=Math.max(500,Math.min(x.measurement415,6500))+'px'
   if(x.get415===true&&!sent){
    sent=true;const target=e.source
    try{const bytes=await open(report.clip,tag,'quad.mp4');if(target===trial.contentWindow)target.postMessage({media415:bytes},'*',[bytes])}
    catch{target.postMessage({error415:true},'*')}
   }
 })
 trial.srcdoc=await unpack({html:report.trial})
 const top=element('a');top.href='#progress';top.textContent='查看旋盖、倾倒与双手对照 ↓'
 const prev=element('a');prev.href='#trial';prev.textContent='四画面对照 ↓'
 root.querySelector('header').append(prev,top)
 msg.remove();root.append(hand011,retryR,pairedQ,priorityB,cylinderT,pairedN,pairedM,research,ledger,panel,trial,frame,box)
 if(['#hand011','#retryR','#pairedQ','#priorityB','#cylinderT','#pairedN','#pairedM','#research','#ledger508','#budget','#trial','#progress','#past'].includes(location.hash)){
    const wanted=d.getElementById(location.hash.slice(1))
    let active=true
    const focus=()=>{if(active&&wanted)wanted.scrollIntoView()}
    for(const ev of ['pointerdown','keydown','wheel'])addEventListener(ev,()=>active=false,{once:true,passive:true})
    for(const f of [hand011,retryR,pairedQ,priorityB,cylinderT,pairedN,pairedM,research,ledger,panel,trial,frame])f.addEventListener('load',focus,{once:true})
    requestAnimationFrame(focus);setTimeout(focus,900);setTimeout(()=>active=false,1800)
 }
}catch{msg.textContent='实验校验或加载失败，请检查登录状态后刷新。'}
})()

