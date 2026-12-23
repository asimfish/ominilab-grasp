(async()=>{
const main=document.querySelector('#gf'),msg=document.querySelector('#msg')
async function load(name,hash,version){
const res=await fetch('data/grasp-stability-v2/'+version+'/'+name,{cache:'no-store'})
if(!res.ok)throw Error()
const b=await res.arrayBuffer(),id=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),i=>i.toString(16).padStart(2,'0')).join('')
if(id!==hash)throw Error()
return b
}
try{
const reports=[]
let hash='b56384daf6eecc57582af39b25ca2677e52ae9d6f4adecf64461252e26112bcf'
for(let i=0;i<11;i++){
const r=JSON.parse(new TextDecoder().decode(await load('report.json',hash,'dex-'+hash.slice(0,14))))
if(r.base){reports.push(r);break}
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
async function film(id,h,tag){
const v=document.createElement('video')
v.controls=v.playsInline=v.muted=true;v.id=id
v.src=URL.createObjectURL(new Blob([await load('grip.mp4',h,tag)],{type:'video/mp4'}))
addEventListener('pagehide',()=>{v.pause();URL.revokeObjectURL(v.src)},{once:true})
return v
}
msg.textContent='E19 · 横卧容量瓶，右手开掌。左为食指侧推，中为静置，右为拇指侧推。原生轨迹重渲染，双倍速。'
main.insertBefore(await film('play',info.film,'dex-0c5efc594aad96'),frame)
const box=document.createElement('details'),label=document.createElement('summary'),prior=await film('prior',info.previous,'dex-6d5e4df68e6f12')
label.textContent='展开 E07 · 五指抓持与正向八字回放'
box.append(label,prior);box.style.margin='18px auto';main.insertBefore(box,frame)
}catch(e){msg.textContent='实验记录加载失败，请刷新重试。'}
})()