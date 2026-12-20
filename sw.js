const C='trc-v'+'1037607';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'].map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(K=>Promise.all(K.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// يفتح فورًا من النسخة المحفوظة على الجهاز، ويجلب الأحدث في الخلفية (لا انتظار للإنترنت الضعيف)
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!==location.origin)return;
 const key=e.request.mode=='navigate'?'./index.html':e.request;
 e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(key,{ignoreSearch:true});
  const net=fetch(e.request.url,{cache:'no-cache'}).then(r=>{if(r&&r.ok)c.put(key,r.clone()).catch(()=>{});return r});
  if(hit){e.waitUntil(net.catch(()=>{}));return hit}
  return net.catch(()=>c.match('./index.html'))}))});
