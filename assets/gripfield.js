(async()=>{
 const main=document.querySelector('#gf'),msg=document.querySelector('#msg')
 async function load(name,hash){
  const res=await fetch('data/grasp-stability-v2/dex-6d5e4df68e6f12/'+name,{cache:'no-store'})
  if(!res.ok)throw Error()
  const b=await res.arrayBuffer(),id=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),i=>i.toString(16).padStart(2,'0')).join('')
  if(id!==hash)throw Error()
  return b
 }
 try{
  const info=JSON.parse(new TextDecoder().decode(await load('report.json','6d5e4df68e6f125a4d43cf95a93145b700a0074c90c4f2fb0c58d409296365a6')))
  const doc=await new Response(new Blob([Uint8Array.from(atob(info.html),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text()
  const frame=document.createElement('iframe');frame.title='验证预算和对照实验';frame.setAttribute('sandbox','allow-scripts')
  frame.srcdoc=doc.replace('</html>','<script>new ResizeObserver(()=>parent.postMessage({height:document.body.offsetHeight+96},"*")).observe(document.body)<\/script></html>')
  window.addEventListener('message',e=>{if(e.source===frame.contentWindow&&Number.isFinite(e.data?.height))frame.style.height=Math.min(8000,Math.max(900,e.data.height))+'px'})
  main.append(frame)
  const video=document.createElement('video')
  video.controls=video.playsInline=video.muted=true;video.id='play'
  video.src=URL.createObjectURL(new Blob([await load('grip.mp4',info.film)],{type:'video/mp4'}))
  window.addEventListener('pagehide',()=>{video.pause();URL.revokeObjectURL(video.src)},{once:true})
  msg.textContent='正向八字 · 双机位实测位姿重渲染，五指力和轨迹同步显示。下方可切换朝向和采样策略。'
  main.insertBefore(video,frame)
 }catch(e){msg.textContent='实验记录加载失败，请刷新重试。'}
})()
