const VERSION='nomad-9f1cb78e286717', FILES=["math.js","calculator.js","style.css","manrope-latin-wght-normal.woff2","data.js","app.js","manrope-cyrillic-wght-normal.woff2","logo.svg","views.mn.js","core.js","qr.vendor.js","course.js","manrope-cyrillic-ext-wght-normal.woff2","bank.js","fonts.css","altai.webp","study.js","index.html"];
const shell=FILES.filter(f=>!['bank.js','math.js','calculator.js','course.js'].includes(f)&&!f.endsWith('.pdf'))
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const old=(await caches.keys()).filter(k=>k.startsWith('nomad-')&&k!==VERSION)
 const full=(await Promise.all(old.map(async k=>(await caches.open(k)).match('math.js')))).some(Boolean)
 await (await caches.open(VERSION)).addAll(full?FILES:shell)
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('nomad-')&&k!==VERSION)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||url.origin!==location.origin)return
 const key=url.pathname.endsWith('/')?'index.html':decodeURIComponent(url.pathname.slice(new URL(self.registration.scope).pathname.length))
 if(!FILES.includes(key))return
 e.respondWith((async()=>{
  const c=await caches.open(VERSION),hit=await c.match(key)
  if(hit)return hit
  const res=await fetch(e.request)
  if(res.ok)await c.put(key,res.clone())
  return res
 })())
})
self.addEventListener('message',e=>{
 if(e.data==='download')e.waitUntil((async()=>{
  try{
   const c=await caches.open(VERSION)
   for(const k of FILES)if(!await c.match(k))await c.add(k)
   e.ports[0].postMessage(true)
  }catch{e.ports[0].postMessage(false)}
 })())
})
