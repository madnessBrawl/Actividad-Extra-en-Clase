// ==========================================
// ESTADO GLOBAL DE LA APLICACIÓN
// ==========================================
const AppState = {
    theme: localStorage.getItem('theme') || 'light', // Preferencia de tema guardada
    isOnline: navigator.onLine, // Estado actual de la red
    products: JSON.parse(localStorage.getItem('local_products')) || [] // Inventario local
};

// ==========================================
// INICIALIZACIÓN GENERAL (Para todas las páginas)
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    initTheme(); // Aplica el tema guardado al cargar
    initConnectivityMonitor(); // Escucha cambios de red (Online/Offline)
    registerServiceWorker(); // Registrar soporte sin conexión
    routePageLogic(); // Deriva la lógica según el archivo HTML actual
});

// Cambiar y persistir el modo claro/oscuro
function initTheme() {
    document.body.setAttribute('data-theme', AppState.theme);
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            AppState.theme = AppState.theme === 'light' ? 'dark' : 'light';
            document.body.setAttribute('data-theme', AppState.theme);
            localStorage.setItem('theme', AppState.theme); // Guarda preferencia
        });
    }
}

// Monitorear el estado de internet en tiempo real
function initConnectivityMonitor() {
    const updateIndicator = () => {
        AppState.isOnline = navigator.onLine;
        const indicator = document.getElementById('network-indicator');
        if (indicator) {
            indicator.textContent = AppState.isOnline ? "🟢 Online" : "🔴 Offline";
            indicator.className = AppState.isOnline ? "badge-online" : "badge-offline";
        }
        if (AppState.isOnline) {
            processOfflineQueue(); // Sincroniza órdenes pendientes al volver la red
        }
    };
    window.addEventListener('online', updateIndicator);
    window.addEventListener('offline', updateIndicator);
    updateIndicator(); // Ejecución inicial
}

// Registro del Service Worker
function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('./peticiones-navegador.js')
            .then(() => console.log('Service Worker registrado con éxito.'))
            .catch(err => console.error('Error al registrar Service Worker:', err));
    }
}

// ==========================================
// ENRUTADOR COORDENADOR DE VISTAS
// ==========================================
function routePageLogic() {
    const path = window.location.pathname;

    if (path.includes('index.html') || path === '/') {
        initLandingPage();
    } else if (path.includes('inicio-sesion.html')) {
        initAuthPage();
    } else if (path.includes('dashboard.html')) {
        initDashboardPage();
    } else if (path.includes('administracion.html')) {
        initAdminPage();
    }
}

// ==========================================
// LÓGICA ESPECÍFICA POR COMPONENTE/PÁGINA
// ==========================================

// Vista: Landing Page
function initLandingPage() {
    console.log("Cargando lógica de la Landing Page...");
    checkAndFetchAPI(); // Consumo inicial de FakeStoreAPI si está vacío
}

// Consumo de la API Externa y Persistencia Inicial
async function checkAndFetchAPI() {
    if (AppState.products.length === 0 && AppState.isOnline) {
        try {
            const response = await fetch('https://fakestoreapi.com/products');
            const data = await response.json();
            AppState.products = data;
            localStorage.setItem('local_products', JSON.stringify(data)); // Almacenamiento local
            console.log("Productos inicializados desde API externa.");
        } catch (error) {
            console.error("Error cargando la API:", error);
        }
    }
}

// Vista: Login y Registro
function initAuthPage() {
    console.log("Cargando lógica de Autenticación...");
    // Aquí manejas el login con sessionStorage y control de Roles (Client/Admin)
}

// Vista: Tienda Cliente (Catálogo y Carrito)
function initDashboardPage() {
    console.log("Cargando catálogo del cliente...");
    // Renderizado dinámico de productos, filtros y eventos del carrito
}

// Vista: Panel de Control (Admin)
function initAdminPage() {
    console.log("Cargando Panel de Administración...");
    // Gestión CRUD sobre el array AppState.products y cálculo de métricas
}

// Cola de compras Offline
function processOfflineQueue() {
    const queue = JSON.parse(localStorage.getItem('offline_orders')) || [];
    if (queue.length > 0) {
        console.log("Procesando y sincronizando compras hechas offline...", queue);
        // Aquí enviarías los datos simulados al servidor/historial general
        localStorage.removeItem('offline_orders'); // Limpia la cola una vez procesada
    }
}