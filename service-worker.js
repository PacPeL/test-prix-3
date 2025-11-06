// 📦 Cache name y archivos a guardar
const CACHE_NAME = "embalagens-cache-v1";
const urlsToCache = [
  "./",
  "./index.html",
  "./entrada.html",
  "./saida.html",
  "./manutencao.html",
  "./css/style.css",
  "./css/embalagens.css",
  "./assets/marcopolo.svg",
  "./assets/marcopolo-icon.png",
  "./assets/embalagen.png",
  "./js/firebase.js",
  "./js/embalagens.js",
  "./js/entrada.js",
  "./js/saida.js",
  "./js/manutencao.js"
];

// 📥 Instalación: guarda archivos en caché
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log("✅ Archivos cacheados");
      return cache.addAll(urlsToCache);
    })
  );
});

// ♻️ Activación: limpia versiones antiguas
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.map(key => key !== CACHE_NAME && caches.delete(key)))
    )
  );
});

// 🌐 Fetch: servir desde caché primero
self.addEventListener("fetch", event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      // Si está en caché → devuélvelo, si no → busca en red
      return response || fetch(event.request).catch(() => caches.match("./index.html"));
    })
  );
});