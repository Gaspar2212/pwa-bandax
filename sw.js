// Nombre de la caché
const CACHE_NAME = 'xoxtlena-cache-v5';

// Archivos a guardar en caché
const APP_SHELL = [
  './',
  './index.html',
  './css/style.css',
  './app.js',
  './manifest.json',

  // Imágenes que quieras usar sin internet
  './img/integradora.png',
  './img/presentaciones7.jpeg',   // ⬅⬅ AÑADE ESTA
  './img/presentaciones1.jpeg',
  './img/presentaciones2.jpeg',
  './img/presentaciones3.jpeg',
  './img/presen1.jpeg',
  './img/presen2.jpeg',
  './img/presen3.jpeg',
  './img/presen4.jpeg',
  './img/Banda.jpeg',
  './img/Banda3.jpeg',
  './img/Banda4.jpeg',
  './img/Banda5.jpeg',

  // CDNs necesarios
  'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css',
  'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js',
  'https://cdn.jsdelivr.net/npm/pouchdb@8.0.1/dist/pouchdb.min.js'
];


// INSTALACIÓN
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async cache => {
      for (const archivo of APP_SHELL) {
        try { await cache.add(archivo); }
        catch (e) { console.warn("❌ No se pudo cachear:", archivo); }
      }
    })
  );
  self.skipWaiting();
});

// ACTIVACIÓN
self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});

// FETCH (SIN offline.html)
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) {
        return cached; // Mostrar lo almacenado en cache
      }

      return fetch(event.request).catch(() => {
        // Cuando NO hay internet, mostrar index.html siempre
        return caches.match('./index.html');
      });
    })
  );
});
