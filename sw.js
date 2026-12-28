const C='trc-v'+'1183460',F='trc-fonts-1';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'].map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(K=>Promise.all(K.filter(k=>k!==C&&k!==F).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// يفتح فورًا من النسخة المحفوظة على الجهاز، ويجلب الأحدث في الخلفية (لا انتظار للإنترنت الضعيف)
// ردّ «معاد توجيهه» محفوظًا يجعل المتصفح يرفض فتح الصفحة (ERR_FAILED): ننظّفه قبل الحفظ والعرض
const clean=r=>r&&r.redirected?new Response(r.body,{status:r.status,statusText:r.statusText,headers:r.headers}):r;
// تحويل لموقع آخر (صفحة دخول شبكة الإنترنت مثلًا) لا يُحفظ أبدًا مكان التطبيق
const foreign=r=>r.redirected&&new URL(r.url).origin!==location.origin;
const OFF='<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font-family:system-ui;text-align:center;padding:40px 20px;line-height:2"><h2>تعذّر فتح النظام الآن</h2><p>تأكدي من الإنترنت ثم أعيدي المحاولة.<br>لا تمسحي بيانات المتصفح، فتسجيلاتك محفوظة على الجهاز.</p><button style="font-size:18px;padding:10px 28px" onclick="location.reload()">إعادة المحاولة</button></body></html>';
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!==location.origin)return;
 // خطوط الشكل الفاخر: تُحفظ مرة واحدة في مخزن ثابت (لا تُعاد مع كل تحديث للنظام)
 if(u.pathname.indexOf('/fonts/')>=0){e.respondWith(caches.open(F).then(async c=>{const hit=await c.match(e.request);if(hit)return hit;const r=await fetch(e.request);if(r&&r.ok)c.put(e.request,r.clone()).catch(()=>{});return r}).catch(()=>fetch(e.request)));return}
 const nav=e.request.mode=='navigate',key=nav?'./index.html':e.request;
 e.respondWith((async()=>{let c=null,hit=null;try{c=await caches.open(C);hit=await c.match(key,{ignoreSearch:true})}catch(x){}
  const net=fetch(e.request.url,{cache:'no-cache'}).then(r=>{if(r&&r.ok&&c&&!foreign(r))c.put(key,clean(r.clone())).catch(()=>{});return foreign(r)?r:clean(r)});
  if(hit){e.waitUntil(net.catch(()=>{}));return clean(hit)}
  try{const r=await net;return nav&&foreign(r)?Response.redirect(r.url):r}
  catch(x){if(!nav)return Response.error();
   const old=await caches.match('./index.html').catch(()=>null);
   return old?clean(old):new Response(OFF,{headers:{'content-type':'text/html; charset=utf-8'}})}})())});
