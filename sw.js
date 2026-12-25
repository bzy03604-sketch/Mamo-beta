const prefix='mamo-beta-'+self.registration.scope+'-',cacheName=prefix+'3.1.1-b1'
const files=['./','index.html','manifest.webmanifest','otter.svg','sleep.svg','icon-32.png','apple-touch-icon.png','icon-192.png','icon-512.png']
const urls=files.map(f=>new URL(f,self.registration.scope).href)
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(c=>c.addAll(urls.map(url=>new Request(url,{cache:'reload'}))))))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const r=event.request
 if(r.method!=='GET'||!urls.includes(r.url.split('?')[0]))return
 event.respondWith((async()=>{
  const c=await caches.open(cacheName)
  return await c.match(r,{ignoreSearch:true})||fetch(r)
 })())
})
self.addEventListener('message',e=>{if(e.data==='activate')e.waitUntil(self.skipWaiting())})
