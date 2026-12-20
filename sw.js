const CACHE='airmanship-cards-v0.6.0-preview.2';
const FILES=['./','./index.html','./notams.js','./ofp.js','./weather.js','./cloud.js','./vendor/pdf.min.js','./vendor/pdf.worker.min.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./fonts.css','./ibm-plex-sans-latin-500-normal.woff2','./ibm-plex-mono-latin-400-normal.woff2','./ibm-plex-sans-latin-600-normal.woff2','./ibm-plex-sans-latin-400-normal.woff2','./ibm-plex-mono-latin-500-normal.woff2','./barlow-condensed-latin-700-normal.woff2','./barlow-condensed-latin-600-normal.woff2','./barlow-condensed-latin-500-normal.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('airmanship-cards-')&&k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return r})
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('./index.html'):Response.error()))));
});
