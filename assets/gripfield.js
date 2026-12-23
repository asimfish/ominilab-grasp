(async()=>{
let d=document,m=d.querySelector('#msg'),g=d.querySelector('#gf'),c=t=>d.createElement(t),a='dex-0c5efc594aad96'
async function get(h,t='dex-'+h.slice(0,14),v){
let r=await fetch('data/grasp-stability-v2/'+t+(v?'/grip.mp4':'/report.json'),{cache:'no-store'}),b=await r.arrayBuffer()
if(!r.ok||Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),i=>i.toString(16).padStart(2,'0')).join('')!==h)throw Error()
return v?b:JSON.parse(new TextDecoder().decode(b))
}
try{
let u=async r=>new Response(new Blob([Uint8Array.from(atob(r.html),x=>x.charCodeAt())]).stream().pipeThrough(new DecompressionStream('gzip'))).text(),h='cb37ef365b50ffb39bcd70c6df15c1d9faa3d12e72e22ec69df809f45c2270f7',s='',r
for(let i=0;i<32;i++){
r=await get(h)
s+=await u(r)
if(r.base)break
h=r.previous
}
let z=await get(r.base,a),f=c('iframe'),p='<section id="e22">'
s+=await u(await get(r.previous,'dex-3de8245a7936d9'))
f.title='验证预算和对照实验'
f.sandbox='allow-scripts'
f.srcdoc=(await u(z)).replace(p,()=>s+p).replace('</html>','<script>new ResizeObserver(()=>parent.postMessage(document.body.offsetHeight+96,"*")).observe(document.body)<\/script></html>')
addEventListener('message',e=>{if(e.source===f.contentWindow&&Number.isFinite(e.data))f.style.height=Math.min(32000,Math.max(900,e.data))+'px'})
async function film(i,h,t){
let v=c('video')
v.controls=v.playsInline=v.muted=true
v.id=i
v.src=URL.createObjectURL(new Blob([await get(h,t,1)],{type:'video/mp4'}))
addEventListener('pagehide',()=>{v.pause();URL.revokeObjectURL(v.src)},{once:true})
return v
}
m.textContent='E19 横卧容量瓶 · 右手开掌，食指侧推、静置、拇指侧推。轨迹回放 2 倍速。'
let b=c('details')
b.innerHTML='<summary>展开 E07 五指抓持与正向八字</summary>'
b.append(await film('prior',z.previous,'dex-6d5e4df68e6f12'))
let t=c('details');t.innerHTML='<summary>历史视频</summary>';t.append(m,await film('play',z.film,a),b);g.append(t,f)
}catch{m.textContent='加载失败，请刷新重试。'}
})()
