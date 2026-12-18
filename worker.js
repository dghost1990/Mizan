const version='mizan-emerald-1'
const files=[
  "./",
  "./index.html",
  "./scales.jpg",
  "./style.css?v=m2",
  "./study.css?v=m2",
  "./emerald.css?v=m2",
  "./app.webmanifest",
  "./symbol.svg",
  "./data.js?v=m2",
  "./more.js?v=m2",
  "./practice.js?v=m2",
  "./bank.js?v=m2",
  "./cases.js?v=m2",
  "./unit1.js?v=m2",
  "./unit2.js?v=m2",
  "./unit3.js?v=m2",
  "./unit4.js?v=m2",
  "./unit5.js?v=m2",
  "./unit6.js?v=m2",
  "./review.js?v=m2",
  "./atlas.js?v=m2",
  "./questions1.js?v=m2",
  "./questions2.js?v=m2",
  "./questions3.js?v=m2",
  "./questions4.js?v=m2",
  "./questions5.js?v=m2",
  "./questions6.js?v=m2",
  "./original.js?v=m2",
  "./lab.js?v=m2",
  "./mastery.js?v=m2",
  "./guide.js?v=m2",
  "./backup.js?v=m2",
  "./interface.js?v=m2",
  "./app.js?v=m2"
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
