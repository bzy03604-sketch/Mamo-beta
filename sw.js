const prefix='mamo-beta-'+self.registration.scope+'-'
const cacheName=prefix+'3.3.0-b1'
const files=['./','index.html','manifest.webmanifest','otter.svg','sleep.svg','icon-32.png','apple-touch-icon.png','icon-192.png','icon-512.png']
const urls=files.map(f=>new URL(f,self.registration.scope).href)
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const c=await caches.open(cacheName)
 // Cloudflare redirects /index.html to /. Never cache a followed redirect.
 const html=await fetch(urls[0],{cache:'no-store',redirect:'error'})
 if(html.status!==200||html.redirected||!(await html.clone().text()).includes('Mamo 3.3.0 · בטא</small>'))throw Error('Waiting for matching Mamo deployment')
 await c.put(urls[0],html)
 await Promise.allSettled(urls.slice(2).map(addr=>c.add(new Request(addr,{cache:'reload',redirect:'error'}))))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim()
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name)
})()))
self.addEventListener('fetch',event=>{
 const r=event.request
 const i=urls.indexOf(r.url.split('?')[0])
 if(r.method!=='GET'||i<0)return
 event.respondWith((async()=>{
  const addr=i<2?urls[0]:urls[i]
  const cached=await caches.match(addr,{cacheName})
  if(cached&&!cached.redirected)return cached
  return i<2?fetch(urls[0],{redirect:'error'}):fetch(r)
 })())
})
self.addEventListener('message',e=>{
 if(e.data==='activate')e.waitUntil(self.skipWaiting())
 if(e.data==='mamo-build')e.ports[0]?.postMessage('3.3.0-b1')
})
