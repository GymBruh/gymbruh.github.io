const cacheName='gymbruh-public-11.3.1'
const files=['/','/studio16.css','/calc152.js','/calc151.css','/floor108.svg','/mirror1131.js','/chat110.js','/chat107.css','/rank106.js','/coach1012.js','/coach105.css','/reviews141.js','/reviews.css','/tour152.js','/tour108.css','/mobile103.css','/mobile109.js','/links141.js','/install101.js','/manifest.webmanifest',
 '/gymbruh_logo.svg','/gymbruh_icon.svg','/icon-180.png','/icon-192.png','/icon-512.png',
 '/atlas6.js','/baked92.js','/motion93.js','/rig1011.js','/studies10111.js','/geometry94.js',
 '/capture94.js','/lab10.js','/body98.js','/loads10.js','/torque96.js','/opensim10.py']
self.addEventListener('install',event=>event.waitUntil(
 caches.open(cacheName).then(cache=>cache.addAll(files.map(path=>new Request(path,{cache:'reload',credentials:'omit'}))))
))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('gymbruh-public-')&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url)
 if(request.method!=='GET'||url.origin!==self.location.origin||request.headers.has('authorization'))return
 const page=request.mode==='navigate'&&(['/', '/index.html'].includes(url.pathname)||/^\/(?:exercise|muscle|equipment|plan|panel)=[^/]+$/.test(url.pathname))
 if(page){
  if([...url.searchParams.keys()].some(k=>!['study','lab','color','panel','exercise','muscle','equipment','plan'].includes(k)))return
  event.respondWith(fetch(request).catch(async()=>await caches.match('/',{cacheName})||Response.error()))
 }else if(!url.search&&url.pathname!=='/'&&files.includes(url.pathname)){
  event.respondWith(caches.match(url.pathname,{cacheName}).then(hit=>hit||fetch(request)))
 }
})
