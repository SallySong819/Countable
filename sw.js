// 앱 파일을 휴대폰에 저장해 두고 인터넷 없이도 열리게 한다.
// 저장된 파일로 바로 열고, 인터넷이 있으면 새 파일을 받아 다음에 열 때 적용한다.
const CACHE='countable-v1';
const FONT='PretendardVariable.woff2';
const FILES=['./','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png',FONT];

self.addEventListener('install',e=>e.waitUntil(
  caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())
));

self.addEventListener('activate',e=>e.waitUntil(
  caches.keys()
    .then(ks=>Promise.all(ks.filter(k=>k.startsWith('countable-')&&k!==CACHE).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim())
));

self.addEventListener('fetch',e=>{
  const {request:r}=e;
  if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
  const key=r.mode==='navigate'?self.registration.scope:r.url;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE),hit=await cache.match(key);
    if(hit&&key.endsWith(FONT))return hit;
    const fresh=fetch(key,{cache:'no-cache'}).then(async res=>{
      if(res.ok&&!res.redirected)await cache.put(key,res.clone());
      return res;
    });
    if(!hit)return fresh;
    e.waitUntil(fresh.catch(()=>{}));
    return hit;
  })());
});
