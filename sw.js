const CACHE_NAME="mendeleev-static-v42";
const ASSETS=["./","./index.html","./tools.html","./atom-studio.html","./data-lab.html","./lab.html","./history-lab.html","./earth-lab.html","./geology-guide.html","./molecule-studio.html","./spectrum-lab.html","./solution-lab.html","./reactions.html","./titration.html","./gases.html","./electrochem.html","./thermo.html","./kinetics.html","./bonding.html","./spectra.html","./nuclear.html","./organic.html","./practice.html","./css/style.css?v=20261208-7","./css/tools.css?v=7","./css/atom-studio.css?v=4","./css/data-lab.css?v=2","./css/lab-pages.css?v=5","./css/history-v2.css?v=2","./css/geology-guide.css?v=2","./css/advanced-labs.css?v=1","./js/elements.js?v=20261204-9","./js/element-data.js?v=20261204-9","./js/app.js?v=20261207-13","./js/theme.js?v=20261204-10","./js/core.js?v=1","./js/tools.js?v=20261210-1","./js/atom3d.js?v=20261207-2","./js/atom-studio.js?v=6","./js/data-lab.js?v=2","./js/lab-pages.js?v=6","./js/history-lab-v2.js?v=2","./js/earth-lab-v2.js?v=2","./js/geology-guide.js?v=3","./js/motion.js?v=2","./js/site-enhance.js?v=1","./js/labs-chem.js?v=1","./js/labs-chem2.js?v=1","./js/practice-balance.js?v=1","./manifest.json","./favicon.svg","./js/pwa-update.js?v=1"];
self.addEventListener("install",event=>{event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(ASSETS)));});
self.addEventListener("activate",event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",event=>{
 if(event.request.method!=="GET")return;
 const url=new URL(event.request.url);
 if(url.origin!==self.location.origin)return;
 if(event.request.mode==="navigate"){
  const canonicalRequest=new Request(url.origin+url.pathname,{method:"GET",credentials:"same-origin"});
  event.respondWith(fetch(event.request).then(response=>{
   if(response.ok)caches.open(CACHE_NAME).then(cache=>cache.put(canonicalRequest,response.clone()));
   return response;
  }).catch(async()=>{
   return (await caches.match(canonicalRequest))|| (await caches.match("./index.html")) || Response.error();
  }));
  return;
 }
 event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request).then(response=>{
  if(response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put(event.request,copy));}
  return response;
 }).catch(()=>Response.error())));
});

self.addEventListener("message",event=>{if(event.data&&event.data.type==="SKIP_WAITING")self.skipWaiting();});
