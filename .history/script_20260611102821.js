// ==========================================
// ESTADO GLOBAL DE LA APLICACIÓN
// ==========================================
const AppState = {
    theme: localStorage.getItem('theme') || 'light', // Preferencia de tema guardada
    istheme: localStorage.getItem('theme') || 'light',     // Preferencia de tema guardada
    isOnline: navigator.onLine,                          // Estado actual de la red
    products: JSON.parse(localStorage.getItem('local_products')) || [], // Inventario local (Catálogo)
    cart: JSON.parse(sessionStorage.getItem('cart')) || []              // Estado local del carrito del cliente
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
    } else if (path.includes('registro.html')) {
        initRegistroPage(); // Nueva ruta independiente para Registro
    } else if (path.includes('recuperarClave.html')) {
        initRecuperarClavePage(); // Nueva ruta independiente para Recuperación
    } else if (path.includes('dashboard.html')) {
        initDashboardPage();
    } else if (path.includes('administracion.html')) {
        initAdminPage();
    }
}

// ==========================================
// CONTROL INDEPENDIENTE: PÁGINA DE REGISTRO
// ==========================================
function initRegistroPage() {
    console.log("Cargando lógica de la página de Registro...");
    const registerForm = document.getElementById('register-form');

    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('reg-email').value;
            const password = document.getElementById('reg-password').value;
            const role = document.getElementById('reg-role').value;

            let users = JSON.parse(localStorage.getItem('users')) || [];
            
            if (users.find(u => u.email === email)) {
                alert('Este correo electrónico ya se encuentra registrado localmente.');
                return;
            }

            // Guardar usuario estructurado en localStorage [cite: 17, 18, 21]
            users.push({ email, password, role, name: 'Usuario Nuevo', avatar: '', address: '' });
            localStorage.setItem('users', JSON.stringify(users));
            alert('¡Registro exitoso! Serás redirigido a la página de inicio de sesión.');
            window.location.href = 'inicio-sesion.html'; // Despacha al login automáticamente
        });
    }
}

// ==========================================
// CONTROL INDEPENDIENTE: PÁGINA DE RECUPERACIÓN
// ==========================================
function initRecuperarClavePage() {
    console.log("Cargando lógica de la página de Recuperación...");
    const recoveryForm = document.getElementById('recovery-form');
    const resultBox = document.getElementById('recovery-result');

    if (recoveryForm && resultBox) {
        recoveryForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('recovery-email').value;
            const users = JSON.parse(localStorage.getItem('users')) || [];
            
            // Busca la existencia de la cuenta en el almacenamiento local 
            const user = users.find(u => u.email === email);

            if (user) {
                // Muestra de manera estética la clave simulando la recuperación [cite: 20]
                resultBox.innerHTML = `<strong>Cuenta encontrada.</strong><br>Tu contraseña registrada es: <span style="font-family: monospace; font-size:1.1rem;">${user.password}</span>`;
                resultBox.classList.remove('hidden'); // Remueve la clase invisible
            } else {
                alert('No se encontró ningún usuario registrado con ese correo electrónico.');
                resultBox.classList.add('hidden'); // Oculta si hay fallos previos
            }
        });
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

// ==========================================
// LÓGICA DE AUTENTICACIÓN Y ROLES
// ==========================================

function initAuthPage() {
    // Redirección si ya está logueado
    if (sessionStorage.getItem('activeUser')) {
        redirectByRole(sessionStorage.getItem('userRole'));
        return;
    }

    const loginForm = document.getElementById('login-form'); // Formulario de login
    const registerForm = document.getElementById('register-form'); // Formulario de registro

    // Evento de Registro de Usuario
    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('reg-email').value; // Email ingresado
            const password = document.getElementById('reg-password').value; // Contraseña ingresada
            const role = document.getElementById('reg-role').value; // Rol seleccionado (client/admin)

            let users = JSON.parse(localStorage.getItem('users')) || []; // Obtener usuarios existentes
            
            // Validar si el usuario ya existe
            if (users.find(u => u.email === email)) {
                alert('El usuario ya está registrado.');
                return;
            }

            // Guardar nuevo usuario con perfil inicial simulado
            users.push({ email, password, role, name: 'Usuario Nuevo', avatar: '', address: '' });
            localStorage.setItem('users', JSON.stringify(users)); // Guardar en BD local
            alert('Registro exitoso. Ya puedes iniciar sesión.');
            registerForm.reset(); // Limpiar campos
        });
    }

    // Evento de Inicio de Sesión
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value; // Email de login
            const password = document.getElementById('login-password').value; // Contraseña de login

            const users = JSON.parse(localStorage.getItem('users')) || []; // Cargar usuarios de BD
            const user = users.find(u => u.email === email && u.password === password); // Buscar coincidencia

            if (user) {
                // Iniciar sesión simulada
                sessionStorage.setItem('activeUser', user.email); // Guarda email en sesión
                sessionStorage.setItem('userRole', user.role); // Guarda rol en sesión
                redirectByRole(user.role); // Redireccionar según corresponda
            } else {
                alert('Credenciales incorrectas.');
            }
        });
    }
}

// Direccionamiento seguro por roles
function redirectByRole(role) {
    if (role === 'admin') {
        window.location.href = 'administracion.html'; // Redirige a vista Admin
    } else {
        window.location.href = 'dashboard.html'; // Redirige a catálogo Cliente
    }
}

// Guardián de seguridad (Ejecutar al inicio de las páginas restringidas)
function checkAccessGuard(requiredRole) {
    const currentRole = sessionStorage.getItem('userRole'); // Obtener rol actual
    if (!currentRole || currentRole !== requiredRole) {
        alert('Acceso no autorizado.');
        window.location.href = 'index.html'; // Desalojar a la página de inicio
    }
}

// ==========================================
// LÓGICA DEL CLIENTE: CATÁLOGO Y CARRITO
// ==========================================

let cart = JSON.parse(sessionStorage.getItem('cart')) || []; // Estado local del carrito

function initDashboardPage() {
    checkAccessGuard('client'); // Proteger vista cliente
    renderCatalog(AppState.products); // Render inicial de productos
    setupFilters(); // Inicializar buscadores y selectores
    renderCart(); // Render inicial del carrito
}

// Renderizar las tarjetas de productos
function renderCatalog(productsToDisplay) {
    const container = document.getElementById('catalog-container'); // Contenedor HTML
    if (!container) return;
    container.innerHTML = ''; // Limpiar contenedor

    productsToDisplay.forEach(prod => {
        const card = document.createElement('div'); // Crear tarjeta
        card.className = 'product-card'; // Clase de estilos
        card.innerHTML = `
            <img src="${prod.image}" alt="${prod.title}" class="prod-img"> <!-- Imagen del producto -->
            <h3>${prod.title}</h3> <!-- Título -->
            <p class="price">$${prod.price}</p> <!-- Precio -->
            <button onclick="addToCart(${prod.id})">Agregar al Carrito</button> <!-- Acción agregar -->
        `;
        container.appendChild(card); // Inyectar tarjeta en el DOM
    });
}

// Configuración de Filtros (Buscador, Categoría y Rango de Precios)
function setupFilters() {
    const searchInput = document.getElementById('search-input'); // Buscador de texto
    const categorySelect = document.getElementById('category-filter'); // Filtro de categoría
    const priceRange = document.getElementById('price-filter'); // Rango de precio máximo

    const filterAction = () => {
        const text = searchInput.value.toLowerCase(); // Texto a buscar
        const cat = categorySelect.value; // Categoría seleccionada
        const maxPrice = parseFloat(priceRange.value) || Infinity; // Precio tope

        // Filtrar el arreglo global de productos
        const filtered = AppState.products.filter(p => {
            const matchesText = p.title.toLowerCase().includes(text);
            const matchesCat = cat === 'all' || p.category === cat;
            const matchesPrice = p.price <= maxPrice;
            return matchesText && matchesCat && matchesPrice;
        });
        renderCatalog(filtered); // Re-renderizar catálogo filtrado
    };

    if(searchInput) searchInput.addEventListener('input', filterAction);
    if(categorySelect) categorySelect.addEventListener('change', filterAction);
    if(priceRange) priceRange.addEventListener('input', filterAction);
}

// ==========================================
// OPERACIONES DEL CARRITO
// ==========================================

function addToCart(id) {
    const product = AppState.products.find(p => p.id === id); // Localizar producto
    const itemInCart = cart.find(item => item.id === id); // Comprobar si ya existe

    if (itemInCart) {
        itemInCart.quantity += 1; // Clonar/Incrementar cantidad si ya existe
    } else {
        cart.push({ ...product, quantity: 1 }); // Añadir nuevo registro
    }
    updateCartState();
}

function changeQuantity(id, amount) {
    const item = cart.find(item => item.id === id);
    if (!item) return;

    item.quantity += amount; // Sumar o restar la cantidad provista
    if (item.quantity <= 0) {
        cart = cart.filter(item => item.id !== id); // Eliminar si llega a cero
    }
    updateCartState();
}

function updateCartState() {
    sessionStorage.setItem('cart', JSON.stringify(cart)); // Persistencia de sesión
    renderCart(); // Actualizar interfaz
}

// Calcular montos y pintar el carrito en pantalla
function renderCart() {
    const cartContainer = document.getElementById('cart-items'); // Contenedor del carrito
    if (!cartContainer) return;
    cartContainer.innerHTML = '';

    let subtotal = 0; // Acumulador del costo

    cart.forEach(item => {
        subtotal += item.price * item.quantity; // Multiplicación de costo por unidad
        const li = document.createElement('li'); // Fila del producto
        li.innerHTML = `
            <span>${item.title} (x${item.quantity})</span> <!-- Info -->
            <button onclick="changeQuantity(${item.id}, 1)">+</button> <!-- Clonar -->
            <button onclick="changeQuantity(${item.id}, -1)">-</button> <!-- Restar -->
            <button onclick="changeQuantity(${item.id}, -${item.quantity})">🗑️</button> <!-- Eliminar -->
        `;
        cartContainer.appendChild(li);
    });

    // Mostrar cálculos automáticos
    document.getElementById('cart-total').textContent = `$${subtotal.toFixed(2)}`;
}

// ==========================================
// LÓGICA DEL ADMINISTRADOR (CRUD INVENTARIO)
// ==========================================

function initAdminPage() {
    checkAccessGuard('admin'); // Validar credenciales de administrador
    renderAdminTable(); // Mostrar tabla de control
    setupCRUDForm(); // Activar los oyentes del formulario de edición
}

// Renderizado de tabla de inventario
function renderAdminTable() {
    const tableBody = document.getElementById('admin-table-body'); // Cuerpo de tabla HTML
    if (!tableBody) return;
    tableBody.innerHTML = '';

    AppState.products.forEach(prod => {
        const row = document.createElement('tr'); // Crear fila
        row.innerHTML = `
            <td>${prod.id}</td> <!-- ID único -->
            <td><img src="${prod.image}" width="40"></td> <!-- Miniatura -->
            <td>${prod.title}</td> <!-- Título -->
            <td>$${prod.price}</td> <!-- Precio -->
            <td>
                <button onclick="loadProductIntoForm(${prod.id})">Editar</button> <!-- Cargar para Update -->
                <button onclick="deleteProduct(${prod.id})">Eliminar</button> <!-- Destruir registro -->
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Eliminar un producto del inventario local
function deleteProduct(id) {
    if (confirm('¿Seguro que deseas eliminar este producto?')) {
        AppState.products = AppState.products.filter(p => p.id !== id); // Excluir producto
        localStorage.setItem('local_products', JSON.stringify(AppState.products)); // Guardar cambios en BD
        renderAdminTable(); // Refrescar tabla visual
    }
}

// Crear o Actualizar Producto
function setupCRUDForm() {
    const form = document.getElementById('crud-form'); // Capturar formulario admin
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('prod-id').value; // Campo oculto para saber si es edición
        const title = document.getElementById('prod-title').value; // Título
        const price = parseFloat(document.getElementById('prod-price').value); // Precio numérico
        const category = document.getElementById('prod-category').value; // Categoría
        const image = document.getElementById('prod-image').value || 'https://via.placeholder.com/150'; // Imagen URL

        if (id) {
            // OPERACIÓN: UPDATE (Actualizar existente)
            const index = AppState.products.findIndex(p => p.id === parseInt(id));
            if (index !== -1) {
                AppState.products[index] = { ...AppState.products[index], title, price, category, image };
            }
        } else {
            // OPERACIÓN: CREATE (Nuevo producto)
            const newId = AppState.products.length > 0 ? Math.max(...AppState.products.map(p => p.id)) + 1 : 1; // Generar ID incremental
            AppState.products.push({ id: newId, title, price, category, image, rating: { rate: 5, count: 0 } });
        }

        localStorage.setItem('local_products', JSON.stringify(AppState.products)); // Sincronizar localmente
        renderAdminTable(); // Refrescar vista
        form.reset(); // Limpiar campos del formulario
        document.getElementById('prod-id').value = ''; // Resetear indicador de ID
    });
}

// Cargar datos en el formulario para iniciar la edición (Read/Prepare Update)
function loadProductIntoForm(id) {
    const prod = AppState.products.find(p => p.id === id); // Buscar datos
    if (!prod) return;

    document.getElementById('prod-id').value = prod.id; // Asignar ID al input oculto
    document.getElementById('prod-title').value = prod.title; // Mapear título
    document.getElementById('prod-price').value = prod.price; // Mapear precio
    document.getElementById('prod-category').value = prod.category; // Mapear categoría
    document.getElementById('prod-image').value = prod.image; // Mapear imagen URL
}

// ==========================================================================
// ESTADO GLOBAL DE LA APLICACIÓN (APP STATE)
// ==========================================================================

// Inicializador del Dashboard ejecutado por el enrutador
function initDashboardPage() {
    // 1. Validar Guardián de Accesos: Denegar si no es Cliente 
    const activeRole = sessionStorage.getItem('userRole');
    if (!activeRole || activeRole !== 'client') {
        alert('Acceso no autorizado. Esta área es exclusiva para Clientes.');
        window.location.href = 'inicio-sesion.html';
        return;
    }

    // Mostrar nombre del usuario en pantalla [cite: 21]
    const activeUserEmail = sessionStorage.getItem('activeUser');
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const currentUser = users.find(u => u.email === activeUserEmail);
    document.getElementById('welcome-user').textContent = `Hola, ${currentUser?.name || 'Cliente'}`;

    // 2. Cargar inventario desde la API FakeStore si la base de datos local está vacía 
    if (AppState.products.length === 0) {
        console.log("Base de datos local vacía. Consumiendo API externa...");
        fetch('https://fakestoreapi.com/products')
            .then(res => res.json())
            .then(data => {
                // Mapear los datos inyectando una estructura inicial de calificaciones limpia [cite: 34, 57]
                AppState.products = data.map(p => ({
                    ...p,
                    localReviews: [] // Cola interna para comentarios del producto
                }));
                localStorage.setItem('local_products', JSON.stringify(AppState.products)); // Persistencia local [cite: 57]
                renderCatalog(AppState.products);
            })
            .catch(err => console.error("Error consumiendo la API de productos: ", err));
    } else {
        renderCatalog(AppState.products); // Carga directa local offline [cite: 7, 58]
    }

    setupFilters(); // Encender escuchas de filtros avanzados [cite: 27]
    renderCart(); // Renderizar estado actual del carrito [cite: 28]
    setupDashboardEvents(); // Activar modales, checkout y feedback [cite: 30, 35]
}

// ==========================================================================
// RENDERIZADO DEL CATÁLOGO DE PRODUCTOS
// ==========================================================================
function renderCatalog(productsToDisplay) {
    const container = document.getElementById('catalog-container');
    if (!container) return;
    container.innerHTML = '';

    if (productsToDisplay.length === 0) {
        container.innerHTML = '<p>No se encontraron productos con los filtros aplicados.</p>';
        return;
    }

    productsToDisplay.forEach(prod => {
        // Calcular promedio de estrellas local 
        const totalReviews = prod.localReviews?.length || 0;
        const sumStars = prod.localReviews?.reduce((acc, r) => acc + parseInt(r.stars), 0) || 0;
        const avgStars = totalReviews > 0 ? (sumStars / totalReviews).toFixed(1) : (prod.rating?.rate || '0.0');

        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <img src="${prod.image}" alt="${prod.title}" class="prod-img" onclick="openFeedbackModal(${prod.id})">
            <h4 onclick="openFeedbackModal(${prod.id})" style="cursor:pointer;">${prod.title}</h4>
            <div class="product-rating">⭐ ${avgStars} (${totalReviews + (prod.rating?.count || 0)})</div>
            <div class="price">$${prod.price.toFixed(2)}</div>
            <button class="btn-add-cart" onclick="addToCart(${prod.id})">Agregar al Carrito</button>
        `;
        container.appendChild(card);
    });
}

// ==========================================================================
// CONTROL DE FILTROS EN TIEMPO REAL [cite: 27]
// ==========================================================================
function setupFilters() {
    const searchInput = document.getElementById('search-input');
    const categoryFilter = document.getElementById('category-filter');
    const priceFilter = document.getElementById('price-filter');
    const priceValue = document.getElementById('price-value');

    const filterAction = () => {
        const text = searchInput.value.toLowerCase();
        const cat = categoryFilter.value;
        const maxPrice = parseFloat(priceFilter.value);
        priceValue.textContent = `$${maxPrice}`;

        const filtered = AppState.products.filter(p => {
            const matchesText = p.title.toLowerCase().includes(text);
            const matchesCat = cat === 'all' || p.category === cat;
            const matchesPrice = p.price <= maxPrice;
            return matchesText && matchesCat && matchesPrice;
        });
        renderCatalog(filtered);
    };

    searchInput?.addEventListener('input', filterAction);
    categoryFilter?.addEventListener('change', filterAction);
    priceFilter?.addEventListener('input', filterAction);
}

// ==========================================================================
// COMPORTAMIENTO DEL CARRITO DE COMPRAS [cite: 28]
// ==========================================================================
function addToCart(id) {
    const product = AppState.products.find(p => p.id === id);
    const inCart = AppState.cart.find(item => item.id === id);

    if (inCart) {
        inCart.quantity += 1; // Clonar/Incrementar unidad [cite: 28]
    } else {
        AppState.cart.push({ ...product, quantity: 1 }); // Agregar nuevo ítem [cite: 28]
    }
    updateCart();
}

function changeQuantity(id, amount) {
    const item = AppState.cart.find(item => item.id === id);
    if (!item) return;

    item.quantity += amount; // Sumar o restar unidad 
    if (item.quantity <= 0) {
        AppState.cart = AppState.cart.filter(item => item.id !== id); // Eliminar si llega a cero 
    }
    updateCart();
}

function updateCart() {
    sessionStorage.setItem('cart', JSON.stringify(AppState.cart));
    renderCart();
}

function renderCart() {
    const cartItems = document.getElementById('cart-items');
    const btnCheckout = document.getElementById('btn-checkout');
    if (!cartItems) return;

    cartItems.innerHTML = '';
    let subtotal = 0;

    AppState.cart.forEach(item => {
        subtotal += item.price * item.quantity;
        const li = document.createElement('li');
        li.className = 'cart-item';
        li.innerHTML = `
            <span>${item.title.substring(0, 15)}... (x${item.quantity})</span>
            <div class="cart-item-actions">
                <button onclick="changeQuantity(${item.id}, 1)">+</button>
                <button onclick="changeQuantity(${item.id}, -1)">-</button>
            </div>
        `;
        cartItems.appendChild(li);
    });

    document.getElementById('cart-subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('cart-total').textContent = `$${subtotal.toFixed(2)}`;
    
    // Habilitar Checkout si hay elementos en el carrito 
    btnCheckout.disabled = AppState.cart.length === 0;
}

// ==========================================================================
// CONTROL DE MODALS, CHECOUT Y VALIDACIONES 
// ==========================================================================
function setupDashboardEvents() {
    const checkoutModal = document.getElementById('checkout-modal');
    const feedbackModal = document.getElementById('feedback-modal');
    
    // Eventos de apertura y cierre de Checkout 
    document.getElementById('btn-checkout')?.addEventListener('click', () => {
        checkoutModal.classList.remove('hidden');
    });
    document.getElementById('close-checkout')?.addEventListener('click', () => {
        checkoutModal.classList.add('hidden');
    });

    // Cierre del modal de Feedback 
    document.getElementById('close-feedback')?.addEventListener('click', () => {
        feedbackModal.classList.add('hidden');
    });

    // Formulario de Pasarela de Pago Simulada (Checkout) 
    document.getElementById('checkout-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const cardName = document.getElementById('card-name').value;
        const cardNumber = document.getElementById('card-number').value;

        // Validación sintáctica rigurosa de los campos de la tarjeta 
        if (cardNumber.length !== 16 || isNaN(cardNumber)) {
            alert('Error en la pasarela: El número de tarjeta debe contener exactamente 16 dígitos numéricos.');
            return;
        }

        // Generar Orden de Compra Estructurada 
        const order = {
            idOrder: Date.now(),
            customer: sessionStorage.getItem('activeUser'),
            items: AppState.cart,
            total: document.getElementById('cart-total').textContent,
            date: new Date().toLocaleString(),
            shippingStatus: 'Pendiente' // Estado requerido para control de Admin 
        };

        // Almacenar orden en el historial de ventas global 
        let salesHistory = JSON.parse(localStorage.getItem('sales_history')) || [];
        salesHistory.push(order);
        localStorage.setItem('sales_history', JSON.stringify(salesHistory));

        alert(`¡Pago Procesado Exitosamente!\nOrden de compra generada: #${order.idOrder}\nCliente: ${cardName}`);
        
        // Limpieza de estado post-venta
        AppState.cart = [];
        updateCart();
        checkoutModal.classList.add('hidden');
        document.getElementById('checkout-form').reset();
    });

    // Formulario para guardar Feedback de productos 
    document.getElementById('feedback-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const prodId = parseInt(document.getElementById('feedback-product-id').value);
        const stars = document.querySelector('input[name="stars"]:checked').value;
        const comment = document.getElementById('feedback-comment').value;
        const user = sessionStorage.getItem('activeUser') || 'Anónimo';

        // Localizar el producto e inyectar la reseña en su arreglo 
        const productIndex = AppState.products.findIndex(p => p.id === prodId);
        if (productIndex !== -1) {
            if (!AppState.products[productIndex].localReviews) {
                AppState.products[productIndex].localReviews = [];
            }
            AppState.products[productIndex].localReviews.push({ user, stars, comment, date: new Date().toLocaleDateString() });
            localStorage.setItem('local_products', JSON.stringify(AppState.products)); // Persistir reseña 
            
            alert('¡Gracias por tu calificación!');
            document.getElementById('feedback-form').reset();
            feedbackModal.classList.add('hidden');
            renderCatalog(AppState.products); // Refrescar catálogo con el nuevo promedio
        }
    });
}

// Apertura dinámica del modal de Feedback y reseñas 
function openFeedbackModal(id) {
    const prod = AppState.products.find(p => p.id === id);
    if (!prod) return;

    document.getElementById('feedback-product-id').value = prod.id;
    
    // Inyectar detalle expandido en el modal [cite: 35]
    document.getElementById('modal-product-info').innerHTML = `
        <div style="text-align:center;">
            <img src="${prod.image}" width="100" style="margin-bottom:10px;">
            <h3>${prod.title}</h3>
            <p style="color:var(--texto-atenuado); font-size:0.9rem; margin:10px 0;">${prod.description}</p>
            <span style="font-weight:bold; color:var(--acento-cliente); font-size:1.2rem;">Precio: $${prod.price}</span>
        </div>
    `;

    // Cargar historial de comentarios 
    const reviewsContainer = document.getElementById('reviews-container');
    reviewsContainer.innerHTML = '';
    
    if (prod.localReviews && prod.localReviews.length > 0) {
        prod.localReviews.forEach(r => {
            const item = document.createElement('div');
            item.className = 'review-item';
            item.innerHTML = `<strong>${r.user}</strong> (⭐ ${r.stars}): <p>${r.comment}</p>`;
            reviewsContainer.appendChild(item);
        });
    } else {
        reviewsContainer.innerHTML = '<p style="font-size:0.85rem; color:var(--texto-atenuado);">Aún no hay reseñas escritas para este producto. ¡Sé el primero!</p>';
    }

    document.getElementById('feedback-modal').classList.remove('hidden');
}

// Enganche global para cierre de sesión en la cabecera
document.getElementById('btn-logout')?.addEventListener('click', () => {
    sessionStorage.clear(); // Limpia token y rol de sesión 
    window.location.href = 'index.html'; // Desalojar
});