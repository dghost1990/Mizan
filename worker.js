const version='mizan-emerald-2'
const files=[
  "./",
  "./index.html",
  "./scales.jpg",
  "./style.css?v=m21",
  "./study.css?v=m21",
  "./emerald.css?v=m21",
  "./app.webmanifest",
  "./symbol.svg",
  "./data.js?v=m21",
  "./more.js?v=m21",
  "./practice.js?v=m21",
  "./bank.js?v=m21",
  "./cases.js?v=m21",
  "./unit1.js?v=m21",
  "./unit2.js?v=m21",
  "./unit3.js?v=m21",
  "./unit4.js?v=m21",
  "./unit5.js?v=m21",
  "./unit6.js?v=m21",
  "./review.js?v=m21",
  "./atlas.js?v=m21",
  "./questions1.js?v=m21",
  "./questions2.js?v=m21",
  "./questions3.js?v=m21",
  "./questions4.js?v=m21",
  "./questions5.js?v=m21",
  "./questions6.js?v=m21",
  "./original.js?v=m21",
  "./lab.js?v=m21",
  "./mastery.js?v=m21",
  "./guide.js?v=m21",
  "./backup.js?v=m21",
  "./interface.js?v=m21",
  "./app.js?v=m21"
]
self.addEventListener('install',event=>event.waitUntil(caches.open(version).then(cache=>cache.addAll(files))))
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('mizan-emerald-')&&key!==version).map(key=>caches.delete(key)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',event=>{
 const r=event.request
 if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return
 const url=new URL(r.url)
 const file=files.find(path=>new URL(path,self.registration.scope).pathname===url.pathname)
 if(!file)return
 event.respondWith(fetch(r).catch(()=>caches.open(version).then(cache=>cache.match(file))))
})
