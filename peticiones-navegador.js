/*interceptará las peticiones del navegador para servir los archivos HTML, CSS e imágenes directamente desde la memoria caché cuando no disponga de señal de red. */

const CACHE_NAME = 'ecommerce-v1';
// Lista de recursos esenciales para la experiencia Offline
const ASSETS = [
    './',
    './index.html',
    './inicio-sesion.html',
    './dashboard.html',
    './administracion.html',
    './script.js',
    './css/estilos.css',
    './css/estilos-inicioSesion.css',
    './css/estilos-dashboard.css',
    './css/estilos-administracion.css' 
];

// Evento de instalación: guarda los archivos estáticos en la caché
self.addEventListener('install', (e) => {
    e.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(ASSETS);
        })
    );
});

// Evento de activación: limpia cachés antiguas
self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(
                keys.map((key) => {
                    if (key !== CACHE_NAME) {
                        return caches.delete(key);
                    }
                })
            );
        })
    );
});

// Estrategia de Red: Intenta buscar en Internet; si falla, sirve desde la Caché
self.addEventListener('fetch', (e) => {
    e.respondWith(
        fetch(e.request).catch(() => {
            return caches.match(e.request);
        })
    );
});