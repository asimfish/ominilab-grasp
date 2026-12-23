(async()=>{
 const main=document.querySelector('#gf'),msg=document.querySelector('#msg')
 async function load(name,hash,version='dex-10b26f5f279a52'){
  const res=await fetch('data/grasp-stability-v2/'+version+'/'+name,{cache:'no-store'})
  if(!res.ok)throw Error()
  const b=await res.arrayBuffer(),id=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),i=>i.toString(16).padStart(2,'0')).join('')
  if(id!==hash)throw Error()
  return b
 }
 try{
  const reports=[]
  let hash='10b26f5f279a522ba57c65f39d29b14c2628500cea0e384f8a65865216e710dc'
  for(const tag of ['dex-10b26f5f279a52','dex-50d6506ae2a93c','dex-249e0d7931d75d','dex-22570969be5671','dex-910b392f25754f','dex-b39517f26d5a79','dex-65deed77fe00d2','dex-0cbd40f89769b7','dex-60ba67868aa001']){
   const r=JSON.parse(new TextDecoder().decode(await load('report.json',hash,tag)))
   reports.push(r);hash=r.previous
  }
  const patch=reports.at(-1)
  const info=JSON.parse(new TextDecoder().decode(await load('report.json',patch.base,'dex-0c5efc594aad96')))
  const unpack=async html=>new Response(new Blob([Uint8Array.from(atob(html),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text()
  const prev=JSON.parse(new TextDecoder().decode(await load('report.json',patch.previous,'dex-3de8245a7936d9')))
  const section=(await Promise.all([...reports,prev].map(r=>unpack(r.html)))).join('')
  const doc=(await unpack(info.html)).replace('<section id="e22">',()=>section+'<section id="e22">')
  const frame=document.createElement('iframe');frame.title='验证预算和对照实验';frame.setAttribute('sandbox','allow-scripts')
  frame.srcdoc=doc.replace('</html>','<script>new ResizeObserver(()=>parent.postMessage({height:document.body.offsetHeight+96},"*")).observe(document.body)<\/script></html>')
  window.addEventListener('message',e=>{if(e.source===frame.contentWindow&&Number.isFinite(e.data?.height))frame.style.height=Math.min(28000,Math.max(900,e.data.height))+'px'})
  main.append(frame)
  const video=document.createElement('video')
  video.controls=video.playsInline=video.muted=true;video.id='play'
  video.src=URL.createObjectURL(new Blob([await load('grip.mp4',info.film,'dex-0c5efc594aad96')],{type:'video/mp4'}))
  window.addEventListener('pagehide',()=>{video.pause();URL.revokeObjectURL(video.src)},{once:true})
  msg.textContent='E19 · 横卧容量瓶，右手开掌。左为食指侧推，中为静置，右为拇指侧推。原生轨迹重渲染，双倍速。'
  main.insertBefore(video,frame)
  const box=document.createElement('details'),label=document.createElement('summary'),prior=document.createElement('video')
  label.textContent='展开 E07 · 五指抓持与正向八字回放'
  prior.controls=prior.playsInline=prior.muted=true;prior.id='prior'
  prior.src=URL.createObjectURL(new Blob([await load('grip.mp4',info.previous,'dex-6d5e4df68e6f12')],{type:'video/mp4'}))
  box.append(label,prior);box.style.margin='18px auto';main.insertBefore(box,frame)
  window.addEventListener('pagehide',()=>{prior.pause();URL.revokeObjectURL(prior.src)},{once:true})
 }catch(e){msg.textContent='实验记录加载失败，请刷新重试。'}
})()
