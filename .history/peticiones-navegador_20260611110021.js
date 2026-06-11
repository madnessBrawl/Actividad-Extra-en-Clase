/*interceptará las peticiones del navegador para servir los archivos HTML, CSS e imágenes directamente desde la memoria caché cuando no disponga de señal de red. */

const CACHE_NAME = 'tiendanativa-v1';

// Evento de instalación
self.addEventListener('install', (e) => {
    console.log('Service Worker: Instalando...');
});

// Evento de activación
self.addEventListener('activate', (e) => {
    console.log('Service Worker: Activado de forma segura.');
});

// Evento de petición/recuperación (Fetch)
self.addEventListener('fetch', (e) => {
    // Aquí se manejará la estrategia de caché más adelante
})