// 整套文件一起存进手机，没网也能打开。每次更新软件都要改 VERSION，手机会在下次打开时换成新版。
// 只管本目录；同一网址下的其他项目不碰。
const VERSION='28.8',CACHE='our-home-shell-'+VERSION,FILES=['./','app.css','lunar.js','core.js','seed.js','app.js','house.js','huang.js','dress.js','alive.js','fire.js','play.js','five.js','life.js','nest.js','book.js','joke.js','face.js','egg.js','win.js','live.js','read.js','toys.js','duo.js','tap.js','home-icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('our-home-shell-')&&k!==CACHE).map(k=>caches.delete(k))))// 旧版的房间图不再用，腾出地方
.then(()=>caches.open('our-home-art')).then(c=>c.keys().then(ks=>Promise.all(ks.filter(k=>/\/art\/(day|night|villa|dark|sleep\d|cat2|chand|v4|k4|[dn]4-(bedroom|bath|guest|catroom|la|lb|sleep|cur))[-.]/.test(k.url)).map(k=>c.delete(k))))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  // 别墅图和名画单独存，看过的没网也在，换版本时不用重新下载
  if(/\/art\/[\w-]+\.(jpg|webp)$/.test(new URL(e.request.url).pathname))return e.respondWith(caches.open('our-home-art').then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(n=>{if(n.ok)c.put(e.request,n.clone());return n}))));
  e.respondWith(caches.open(CACHE).then(c=>c.match(e.request.mode==='navigate'?'./':e.request)).then(r=>r||fetch(e.request)))});
