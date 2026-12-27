/* Guarda la app para abrirla rápido y sin conexión. Los vídeos nunca pasan por aquí. */
importScripts("src/version.js"); /* la versión se cambia ahí */
const V=self.EDITOR_V;
const APP=["./","index.html","src/version.js","src/style.css","src/app.css","src/simple.css","src/pro.css","src/editor.js","src/viral.js","src/broll.js","src/fase2.js","src/efectos.js","src/bruto.js","src/zonas.js","src/director.js","src/textos.js","musica/lista.js","src/musica.js","src/simple.js","src/ia.js","src/ref.js","src/cambios.js","src/reels.js","src/rnnoise.js","src/sonido.js","vendor/rnnoise.wasm","src/graficos.js","src/glue.js","src/sync.js","src/update.js","manifest.webmanifest","icons/mark.svg","icons/icono-app-192.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(APP.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(K=>Promise.all(K.filter(k=>k!==V&&/^editor-v/.test(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
/* la app: primero la red (para tener siempre la última versión) y, sin conexión, la copia guardada */
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin||u.searchParams.has("check"))return;
  /* las canciones no cambian: la que ya se ha escuchado sale de la copia guardada, también tras actualizar la app */
  if(/\/musica\/[^/]+\.mp3$/.test(u.pathname)){e.respondWith(caches.open("musica-v1").then(c=>c.match(u.href).then(h=>h||fetch(e.request).then(r=>{if(r.status===200)c.put(u.href,r.clone()).catch(()=>{});return r}))));return}
  e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match("index.html"))));
});
