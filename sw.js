const prefix='mamo-beta-'+self.registration.scope+'-',cacheName=prefix+'3.2.0-b1'
const files=['./','index.html','manifest.webmanifest','otter.svg','sleep.svg','icon-32.png','apple-touch-icon.png','icon-192.png','icon-512.png']
const urls=files.map(f=>new URL(f,self.registration.scope).href)
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const c=await caches.open(cacheName)
 const html=await fetch(new Request(urls[1],{cache:'reload'}))
 if(!html.ok||!(await html.clone().text()).includes('Mamo 3.2.0 · בטא</small>'))throw Error('Waiting for matching Mamo deployment')
 for(const addr of urls.slice(0,2))await c.put(addr,html.clone())
 await Promise.allSettled(urls.slice(2).map(addr=>c.add(new Request(addr,{cache:'reload'}))))
})()))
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
