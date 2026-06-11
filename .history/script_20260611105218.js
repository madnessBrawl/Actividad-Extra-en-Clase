// ==========================================================================
// ESTADO GLOBAL DE LA APLICACIÓN (APP STATE UNIFICADO)
// ==========================================================================
const AppState = {
    theme: localStorage.getItem('theme') || 'light',
    isOnline: navigator.onLine,
    products: JSON.parse(localStorage.getItem('local_products')) || [],
    cart: JSON.parse(sessionStorage.getItem('cart')) || [] 
};

// ==========================================================================
// INICIALIZACIÓN GENERAL (Para todas las páginas)
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    initTheme(); 
    initConnectivityMonitor(); 
    registerServiceWorker(); 
    routePageLogic(); 
});

// Cambiar y persistir el modo claro/oscuro
function initTheme() {
    document.body.setAttribute('data-theme', AppState.theme);
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            AppState.theme = AppState.theme === 'light' ? 'dark' : 'light';
            document.body.setAttribute('data-theme', AppState.theme);
            localStorage.setItem('theme', AppState.theme);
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
            processOfflineQueue(); 
        }
    };
    window.addEventListener('online', updateIndicator);
    window.addEventListener('offline', updateIndicator);
    updateIndicator(); 
}

// Registro del Service Worker
function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('./peticiones-navegador.js')
            .then(() => console.log('Service Worker registrado con éxito.'))
            .catch(err => console.error('Error al registrar Service Worker:', err));
    }
}

// ==========================================================================
// ENRUTADOR COORDENADOR DE VISTAS
// ==========================================================================
function routePageLogic() {
    const path = window.location.pathname;

    if (path.includes('index.html') || path === '/') {
        initLandingPage();
    } else if (path.includes('inicio-sesion.html')) {
        initAuthPage();
    } else if (path.includes('registro.html')) {
        initRegistroPage(); 
    } else if (path.includes('recuperarClave.html')) {
        initRecuperarClavePage(); 
    } else if (path.includes('dashboard.html')) {
        initDashboardPage();
    } else if (path.includes('administracion.html')) {
        initAdminPage();
    }
}

// ==========================================================================
// LÓGICA DE LANDING PAGE Y API EXTERNA
// ==========================================================================
function initLandingPage() {
    console.log("Cargando lógica de la Landing Page...");
    checkAndFetchAPI(); 
}

async function checkAndFetchAPI() {
    if (AppState.products.length === 0 && AppState.isOnline) {
        try {
            const response = await fetch('https://fakestoreapi.com/products');
            const data = await response.json();
            
            // Mapear datos inyectando estructura de reseñas
            AppState.products = data.map(p => ({
                ...p,
                localReviews: [] 
            }));
            localStorage.setItem('local_products', JSON.stringify(AppState.products));
            console.log("Productos inicializados desde API externa.");
        } catch (error) {
            console.error("Error cargando la API:", error);
        }
    }
}

// ==========================================================================
// LÓGICA DE AUTENTICACIÓN Y ROLES (INICIO SESIÓN)
// ==========================================================================
function initAuthPage() {
    if (sessionStorage.getItem('activeUser')) {
        redirectByRole(sessionStorage.getItem('userRole'));
        return;
    }

    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;

            const users = JSON.parse(localStorage.getItem('users')) || [];
            const user = users.find(u => u.email === email && u.password === password);

            if (user) {
                sessionStorage.setItem('activeUser', user.email);
                sessionStorage.setItem('userRole', user.role);
                redirectByRole(user.role);
            } else {
                alert('Credenciales incorrectas.');
            }
        });
    }
}

function redirectByRole(role) {
    if (role === 'admin') {
        window.location.href = 'administracion.html';
    } else {
        window.location.href = 'dashboard.html';
    }
}

function checkAccessGuard(requiredRole) {
    const currentRole = sessionStorage.getItem('userRole');
    if (!currentRole || currentRole !== requiredRole) {
        alert('Acceso no autorizado.');
        window.location.href = 'inicio-sesion.html';
    }
}

// ==========================================================================
// LÓGICA DE PÁGINA DE REGISTRO
// ==========================================================================
function initRegistroPage() {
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

            users.push({ email, password, role, name: 'Usuario Nuevo', avatar: '', address: '' });
            localStorage.setItem('users', JSON.stringify(users));
            alert('¡Registro exitoso! Serás redirigido a la página de inicio de sesión.');
            window.location.href = 'inicio-sesion.html';
        });
    }
}

// ==========================================================================
// LÓGICA DE PÁGINA DE RECUPERACIÓN
// ==========================================================================
function initRecuperarClavePage() {
    const recoveryForm = document.getElementById('recovery-form');
    const resultBox = document.getElementById('recovery-result');

    if (recoveryForm && resultBox) {
        recoveryForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('recovery-email').value;
            const users = JSON.parse(localStorage.getItem('users')) || [];
            const user = users.find(u => u.email === email);

            if (user) {
                resultBox.innerHTML = `<strong>Cuenta encontrada.</strong><br>Tu contraseña registrada es: <span style="font-family: monospace; font-size:1.1rem;">${user.password}</span>`;
                resultBox.classList.remove('hidden');
            } else {
                alert('No se encontró ningún usuario registrado con ese correo electrónico.');
                resultBox.classList.add('hidden');
            }
        });
    }
}

// ==========================================================================
// LÓGICA DEL CLIENTE: DASHBOARD, CATÁLOGO Y CARRITO
// ==========================================================================
function initDashboardPage() {
    checkAccessGuard('client'); 

    const activeUserEmail = sessionStorage.getItem('activeUser');
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const currentUser = users.find(u => u.email === activeUserEmail);
    const welcomeText = document.getElementById('welcome-user');
    if (welcomeText) welcomeText.textContent = `Hola, ${currentUser?.name || 'Cliente'}`;

    if (AppState.products.length === 0) {
        checkAndFetchAPI().then(() => renderCatalog(AppState.products));
    } else {
        renderCatalog(AppState.products);
    }

    setupFilters();
    renderCart();
    setupDashboardEvents();
}

function renderCatalog(productsToDisplay) {
    const container = document.getElementById('catalog-container');
    if (!container) return;
    container.innerHTML = '';

    if (productsToDisplay.length === 0) {
        container.innerHTML = '<p>No se encontraron productos con los filtros aplicados.</p>';
        return;
    }

    productsToDisplay.forEach(prod => {
        const totalReviews = prod.localReviews?.length || 0;
        const sumStars = prod.localReviews?.reduce((acc, r) => acc + parseInt(r.stars), 0) || 0;
        const avgStars = totalReviews > 0 ? (sumStars / totalReviews).toFixed(1) : (prod.rating?.rate || '0.0');

        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <img src="${prod.image}" alt="${prod.title}" class="prod-img" onclick="openFeedbackModal(${prod.id})">
            <h4 onclick="openFeedbackModal(${prod.id})" style="cursor:pointer;">${prod.title}</h4>
            <div class="product-rating">⭐ ${avgStars} (${totalReviews + (prod.rating?.count || 0)})</div>
            <div class="price">$${parseFloat(prod.price).toFixed(2)}</div>
            <button class="btn-add-cart" onclick="addToCart(${prod.id})">Agregar al Carrito</button>
        `;
        container.appendChild(card);
    });
}

function setupFilters() {
    const searchInput = document.getElementById('search-input');
    const categoryFilter = document.getElementById('category-filter');
    const priceFilter = document.getElementById('price-filter');
    const priceValue = document.getElementById('price-value');

    const filterAction = () => {
        const text = searchInput ? searchInput.value.toLowerCase() : '';
        const cat = categoryFilter ? categoryFilter.value : 'all';
        const maxPrice = priceFilter ? parseFloat(priceFilter.value) : Infinity;
        if(priceValue) priceValue.textContent = `$${maxPrice}`;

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

// Módulo del Carrito
function addToCart(id) {
    const product = AppState.products.find(p => p.id === id);
    const inCart = AppState.cart.find(item => item.id === id);

    if (inCart) {
        inCart.quantity += 1; 
    } else {
        AppState.cart.push({ ...product, quantity: 1 }); 
    }
    updateCart();
}

function changeQuantity(id, amount) {
    const item = AppState.cart.find(item => item.id === id);
    if (!item) return;

    item.quantity += amount; 
    if (item.quantity <= 0) {
        AppState.cart = AppState.cart.filter(item => item.id !== id); 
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

    const subtotalEl = document.getElementById('cart-subtotal');
    const totalEl = document.getElementById('cart-total');
    if(subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
    if(totalEl) totalEl.textContent = `$${subtotal.toFixed(2)}`;
    
    if(btnCheckout) btnCheckout.disabled = AppState.cart.length === 0;
}

// Modales del Dashboard
function setupDashboardEvents() {
    const checkoutModal = document.getElementById('checkout-modal');
    const feedbackModal = document.getElementById('feedback-modal');
    
    document.getElementById('btn-checkout')?.addEventListener('click', () => checkoutModal.classList.remove('hidden'));
    document.getElementById('close-checkout')?.addEventListener('click', () => checkoutModal.classList.add('hidden'));
    document.getElementById('close-feedback')?.addEventListener('click', () => feedbackModal.classList.add('hidden'));

    // Checkout Form
    document.getElementById('checkout-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const cardName = document.getElementById('card-name').value;
        const cardNumber = document.getElementById('card-number').value;

        if (cardNumber.length !== 16 || isNaN(cardNumber)) {
            alert('El número de tarjeta debe contener exactamente 16 dígitos numéricos.');
            return;
        }

        const order = {
            idOrder: Date.now(),
            customer: sessionStorage.getItem('activeUser'),
            items: AppState.cart,
            total: document.getElementById('cart-total').textContent,
            date: new Date().toLocaleString(),
            shippingStatus: 'Pendiente' 
        };

        let salesHistory = JSON.parse(localStorage.getItem('sales_history')) || [];
        salesHistory.push(order);
        localStorage.setItem('sales_history', JSON.stringify(salesHistory));

        alert(`¡Pago Procesado Exitosamente!\nOrden: #${order.idOrder}\nCliente: ${cardName}`);
        
        AppState.cart = [];
        updateCart();
        checkoutModal.classList.add('hidden');
        document.getElementById('checkout-form').reset();
    });

    // Feedback Form
    document.getElementById('feedback-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const prodId = parseInt(document.getElementById('feedback-product-id').value);
        const stars = document.querySelector('input[name="stars"]:checked').value;
        const comment = document.getElementById('feedback-comment').value;
        const user = sessionStorage.getItem('activeUser') || 'Anónimo';

        const productIndex = AppState.products.findIndex(p => p.id === prodId);
        if (productIndex !== -1) {
            if (!AppState.products[productIndex].localReviews) AppState.products[productIndex].localReviews = [];
            AppState.products[productIndex].localReviews.push({ user, stars, comment, date: new Date().toLocaleDateString() });
            localStorage.setItem('local_products', JSON.stringify(AppState.products)); 
            
            alert('¡Gracias por tu calificación!');
            document.getElementById('feedback-form').reset();
            feedbackModal.classList.add('hidden');
            renderCatalog(AppState.products); 
        }
    });
}

function openFeedbackModal(id) {
    const prod = AppState.products.find(p => p.id === id);
    if (!prod) return;

    document.getElementById('feedback-product-id').value = prod.id;
    
    const infoContainer = document.getElementById('modal-product-info');
    if(infoContainer) {
        infoContainer.innerHTML = `
            <div style="text-align:center;">
                <img src="${prod.image}" width="100" style="margin-bottom:10px;">
                <h3>${prod.title}</h3>
                <p style="color:var(--texto-atenuado); font-size:0.9rem; margin:10px 0;">${prod.description}</p>
                <span style="font-weight:bold; color:var(--acento-cliente); font-size:1.2rem;">Precio: $${prod.price}</span>
            </div>
        `;
    }

    const reviewsContainer = document.getElementById('reviews-container');
    if(reviewsContainer) {
        reviewsContainer.innerHTML = '';
        if (prod.localReviews && prod.localReviews.length > 0) {
            prod.localReviews.forEach(r => {
                const item = document.createElement('div');
                item.className = 'review-item';
                item.innerHTML = `<strong>${r.user}</strong> (⭐ ${r.stars}): <p>${r.comment}</p>`;
                reviewsContainer.appendChild(item);
            });
        } else {
            reviewsContainer.innerHTML = '<p style="font-size:0.85rem;">Aún no hay reseñas escritas. ¡Sé el primero!</p>';
        }
    }

    document.getElementById('feedback-modal')?.classList.remove('hidden');
}

// ==========================================================================
// LÓGICA DEL ADMINISTRADOR (CRUD INVENTARIO)
// ==========================================================================
function initAdminPage() {
    checkAccessGuard('admin'); 
    renderAdminTable(); 
    setupCRUDForm(); 
}

function renderAdminTable() {
    const tableBody = document.getElementById('admin-table-body'); 
    if (!tableBody) return;
    tableBody.innerHTML = '';

    AppState.products.forEach(prod => {
        const row = document.createElement('tr'); 
        row.innerHTML = `
            <td>${prod.id}</td>
            <td><img src="${prod.image}" width="40"></td>
            <td>${prod.title}</td>
            <td>$${prod.price}</td>
            <td>
                <button onclick="loadProductIntoForm(${prod.id})">Editar</button>
                <button onclick="deleteProduct(${prod.id})">Eliminar</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function deleteProduct(id) {
    if (confirm('¿Seguro que deseas eliminar este producto?')) {
        AppState.products = AppState.products.filter(p => p.id !== id); 
        localStorage.setItem('local_products', JSON.stringify(AppState.products)); 
        renderAdminTable(); 
    }
}

function setupCRUDForm() {
    const form = document.getElementById('crud-form'); 
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('prod-id').value; 
        const title = document.getElementById('prod-title').value; 
        const price = parseFloat(document.getElementById('prod-price').value); 
        const category = document.getElementById('prod-category').value; 
        const image = document.getElementById('prod-image').value || 'https://via.placeholder.com/150'; 

        if (id) {
            const index = AppState.products.findIndex(p => p.id === parseInt(id));
            if (index !== -1) AppState.products[index] = { ...AppState.products[index], title, price, category, image };
        } else {
            const newId = AppState.products.length > 0 ? Math.max(...AppState.products.map(p => p.id)) + 1 : 1; 
            AppState.products.push({ id: newId, title, price, category, image, rating: { rate: 5, count: 0 } });
        }

        localStorage.setItem('local_products', JSON.stringify(AppState.products)); 
        renderAdminTable(); 
        form.reset(); 
        document.getElementById('prod-id').value = ''; 
    });
}

function loadProductIntoForm(id) {
    const prod = AppState.products.find(p => p.id === id); 
    if (!prod) return;

    document.getElementById('prod-id').value = prod.id; 
    document.getElementById('prod-title').value = prod.title; 
    document.getElementById('prod-price').value = prod.price; 
    document.getElementById('prod-category').value = prod.category; 
    document.getElementById('prod-image').value = prod.image; 
}

// ==========================================================================
// UTILIDADES: COLA OFFLINE Y CIERRE DE SESIÓN
// ==========================================================================
function processOfflineQueue() {
    const queue = JSON.parse(localStorage.getItem('offline_orders')) || [];
    if (queue.length > 0) {
        console.log("Procesando y sincronizando compras hechas offline...", queue);
        localStorage.removeItem('offline_orders'); 
    }
}

document.getElementById('btn-logout')?.addEventListener('click', () => {
    sessionStorage.clear(); 
    window.location.href = 'index.html'; 
});