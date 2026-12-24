// 整套文件一起存进手机，没网也能打开。每次更新软件都要改 VERSION，手机会在下次打开时换成新版。
// 只管本目录；同一网址下的其他项目不碰。
const VERSION='18',CACHE='our-home-shell-'+VERSION,FILES=['./','app.css','lunar.js','core.js','seed.js','app.js','house.js','huang.js','dress.js','life.js','book.js','home-icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('our-home-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.open(CACHE).then(c=>c.match(e.request.mode==='navigate'?'./':e.request)).then(r=>r||fetch(e.request)))});
