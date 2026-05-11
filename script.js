// ============================================================
// SIGR - Sistema Integral de Gestión de Restaurante
// Módulos: Auth, Menú CRUD, Pedidos, Reservas, Reportes
// ============================================================

// ---- DATA STORE ----
const STORE = {
  get(key, def) {
    try { return JSON.parse(localStorage.getItem('sigr_' + key)) ?? def; }
    catch { return def; }
  },
  set(key, val) { localStorage.setItem('sigr_' + key, JSON.stringify(val)); }
};

// ---- INITIAL SEED DATA ----
if (!localStorage.getItem('sigr_seeded')) {
  const defaultUsers = [
    { id: 'u1', name: 'Admin', email: 'admin@sigr.com', password: 'admin123', role: 'admin' },
    { id: 'u2', name: 'Carlos Mesero', email: 'mesero@sigr.com', password: 'mesero123', role: 'mesero' },
    { id: 'u3', name: 'Laura Cliente', email: 'cliente@sigr.com', password: 'cliente123', role: 'cliente' },
  ];
  const defaultCategories = ['entradas', 'fuertes', 'bebidas', 'postres'];
  const defaultDishes = [
    { id: 'd1', name: 'Bruschetta Clásica', description: 'Pan tostado con tomates frescos, albahaca y aceite de oliva', price: 8.50, category: 'entradas', image: 'https://images.unsplash.com/photo-1572695157366-5e5823e99299?w=200&h=200&fit=crop' },
    { id: 'd2', name: 'Nachos Supremos', description: 'Totopos crujientes con queso cheddar, guacamole y jalapeños', price: 10.00, category: 'entradas', image: 'https://images.unsplash.com/photo-1513456852971-30c0b819791c?w=200&h=200&fit=crop' },
    { id: 'd3', name: 'Ceviche Peruano', description: 'Pescado fresco marinado en limón con cebolla morada y cilantro', price: 12.00, category: 'entradas', image: 'https://images.unsplash.com/photo-1535399831218-d5bd36d1a6b3?w=200&h=200&fit=crop' },
    { id: 'd4', name: 'Salmón a la Parrilla', description: 'Filete de salmón con salsa de mantequilla y hierbas finas', price: 22.00, category: 'fuertes', image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=200&h=200&fit=crop' },
    { id: 'd5', name: 'Pasta Carbonara', description: 'Espagueti cremoso con panceta, queso parmesano y pimienta', price: 16.50, category: 'fuertes', image: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=200&h=200&fit=crop' },
    { id: 'd6', name: 'Hamburguesa Gourmet', description: 'Carne angus, queso brie, cebolla caramelizada y rúcula', price: 18.00, category: 'fuertes', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200&h=200&fit=crop' },
    { id: 'd7', name: 'Pollo Tikka Masala', description: 'Pollo marinado en especias con salsa cremosa de tomate', price: 17.00, category: 'fuertes', image: 'https://images.unsplash.com/photo-1565557623262-b51c25133641?w=200&h=200&fit=crop' },
    { id: 'd8', name: 'Pizza Margherita', description: 'Masa artesanal con salsa de tomate, mozzarella y albahaca', price: 14.00, category: 'fuertes', image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=200&h=200&fit=crop' },
    { id: 'd9', name: 'Limonada de la Casa', description: 'Limonada fresca con menta, jengibre y un toque de miel', price: 5.00, category: 'bebidas', image: 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=200&h=200&fit=crop' },
    { id: 'd10', name: 'Smoothie Tropical', description: 'Mango, piña, maracuyá y leche de coco batidos', price: 7.00, category: 'bebidas', image: 'https://images.unsplash.com/photo-1623065422902-30a2d299bbe4?w=200&h=200&fit=crop' },
    { id: 'd11', name: 'Tiramisú', description: 'Clásico postre italiano con mascarpone, café espresso y cacao', price: 9.00, category: 'postres', image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=200&h=200&fit=crop' },
    { id: 'd12', name: 'Cheesecake de Frutos Rojos', description: 'Cremoso cheesecake con coulis de frutos rojos', price: 10.00, category: 'postres', image: 'https://images.unsplash.com/photo-1533134242443-d4fd21530593?w=200&h=200&fit=crop' },
  ];
  STORE.set('users', defaultUsers);
  STORE.set('categories', defaultCategories);
  STORE.set('dishes', defaultDishes);
  STORE.set('orders', []);
  STORE.set('reservations', []);
  STORE.set('cashClosings', []);
  STORE.set('seeded', true);
}

// ---- STATE ----
let session = STORE.get('session', null);
let currentView = 'dashboard';
let ordersFilter = 'all';
let menuCategoryFilter = 'all';
let menuSearchQuery = '';
let orderCart = [];
let orderCategoryFilter = 'all';

// ---- DOM REFS ----
const $ = id => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);
const viewLogin = $('view-login');
const viewRegister = $('view-register');
const viewApp = $('view-app');
const mainContent = $('mainContent');

// ---- UTILITIES ----
function genId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function formatPrice(n) { return '$' + Number(n).toFixed(2); }
function today() { return new Date().toISOString().slice(0, 10); }
function now() { return new Date().toISOString(); }
function catLabel(c) {
  const map = { entradas: 'Entradas', fuertes: 'Platos Fuertes', bebidas: 'Bebidas', postres: 'Postres' };
  return map[c] || c;
}
function toast(msg, type = 'success') {
  const c = $('toastContainer');
  const t = document.createElement('div');
  t.className = 'toast toast-' + type;
  t.textContent = msg;
  c.appendChild(t);
  setTimeout(() => t.remove(), 3000);
}

// ---- VIEWS / NAVIGATION ----
function showView(viewId) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const el = $(viewId);
  if (el) el.classList.add('active');
}

function showPanel(panelId) {
  currentView = panelId;
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  const el = $('view-' + panelId);
  if (el) el.classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === panelId));
  renderPanel(panelId);
}

function renderPanel(name) {
  const fns = {
    dashboard: renderDashboard,
    menu: renderMenuAdmin,
    orders: renderOrders,
    reservations: renderReservations,
    reports: renderReports,
  };
  if (fns[name]) fns[name]();
}

// ---- AUTH ----
function login(email, password) {
  const users = STORE.get('users', []);
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) { $('loginError').textContent = 'Credenciales incorrectas.'; return false; }
  session = { userId: user.id, name: user.name, email: user.email, role: user.role };
  STORE.set('session', session);
  enterApp();
  return true;
}

function register(name, email, password, role) {
  const users = STORE.get('users', []);
  if (users.find(u => u.email === email)) { $('registerError').textContent = 'El correo ya está registrado.'; return false; }
  const newUser = { id: genId(), name, email, password, role };
  users.push(newUser);
  STORE.set('users', users);
  session = { userId: newUser.id, name, email, role };
  STORE.set('session', session);
  enterApp();
  return true;
}

function logout() {
  session = null;
  STORE.set('session', null);
  showView('view-login');
  $('loginForm').reset();
  $('loginError').textContent = '';
}

function enterApp() {
  showView('view-app');
  $('topbarUser').textContent = session.name;
  $('topbarRole').textContent = session.role === 'admin' ? 'Administrador' : session.role === 'mesero' ? 'Mesero' : 'Cliente';
  showPanel('dashboard');
  const isAdmin = session.role === 'admin';
  document.querySelectorAll('.nav-btn').forEach(b => {
    if (b.dataset.view === 'reports' || b.dataset.view === 'menu') {
      b.style.display = isAdmin ? 'flex' : 'none';
    }
  });
}

// ---- AUTH EVENTS ----
$('loginForm').addEventListener('submit', e => {
  e.preventDefault();
  login($('loginEmail').value.trim(), $('loginPassword').value);
});

$('registerForm').addEventListener('submit', e => {
  e.preventDefault();
  register($('regName').value.trim(), $('regEmail').value.trim(), $('regPassword').value, $('regRole').value);
});

$('showRegister').addEventListener('click', e => { e.preventDefault(); showView('view-register'); $('registerError').textContent = ''; });
$('showLogin').addEventListener('click', e => { e.preventDefault(); showView('view-login'); $('loginError').textContent = ''; });
$('btnLogout').addEventListener('click', logout);

// ---- SIDEBAR NAV ----
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => showPanel(btn.dataset.view));
});

// ---- DASHBOARD ----
function renderDashboard() {
  if (session.role === 'cliente') {
    renderClientDashboard();
  } else {
    renderAdminDashboard();
  }
}

function renderClientDashboard() {
  const dishes = STORE.get('dishes', []);
  const hour = new Date().getHours();
  let greeting = 'Buenos días';
  if (hour >= 12 && hour < 18) greeting = 'Buenas tardes';
  else if (hour >= 18) greeting = 'Buenas noches';

  $('dashboardContent').innerHTML = `
    <div class="welcome-section">
      <h1>${greeting}, ${session.name}! 👋</h1>
      <p>Bienvenido/a a tu restaurante favorito. Explora nuestro menú y realiza tu pedido cuando lo desees.</p>
    </div>
    <div class="client-alert">
      <span class="alert-icon">💡</span>
      <span>Si deseas realizar un pedido, dirígete al módulo <strong>'Pedidos'</strong> en el menú lateral. ¡Estamos para servirte!</span>
    </div>
    <h3 class="menu-highlight-title">🍽️ Platos Disponibles</h3>
    <div class="menu-highlight-grid">
      ${dishes.map(d => `
        <div class="menu-highlight-item" onclick="goToOrders()">
          <img src="${d.image || 'https://via.placeholder.com/200x120'}" alt="${d.name}" loading="lazy">
          <div class="item-info">
            <h4>${d.name}</h4>
            <p>${d.description}</p>
            <div class="price">${formatPrice(d.price)}</div>
            <span class="category-badge">${catLabel(d.category)}</span>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

window.goToOrders = function() {
  showPanel('orders');
};

function renderAdminDashboard() {
  const todayDate = today();
  const orders = STORE.get('orders', []);
  const reservations = STORE.get('reservations', []);
  const dishes = STORE.get('dishes', []);

  const todayOrders = orders.filter(o => o.date && o.date.startsWith(todayDate));
  const todayReservations = reservations.filter(r => r.date === todayDate);
  const todayRevenue = todayOrders.reduce((s, o) => s + (o.total || 0), 0);

  $('dashboardContent').innerHTML = `
    <div class="stats-grid" id="statsGrid">
      <div class="stat-card"><div class="stat-value" id="statOrders">${todayOrders.length}</div><div class="stat-label">Pedidos Hoy</div></div>
      <div class="stat-card"><div class="stat-value" id="statReservations">${todayReservations.length}</div><div class="stat-label">Reservas Hoy</div></div>
      <div class="stat-card"><div class="stat-value" id="statRevenue">${formatPrice(todayRevenue)}</div><div class="stat-label">Ingresos Hoy</div></div>
      <div class="stat-card"><div class="stat-value" id="statPlatos">${dishes.length}</div><div class="stat-label">Platos en Menú</div></div>
    </div>
    <div class="dashboard-panels">
      <div class="card">
        <h3>Pedidos Recientes</h3>
        <div id="dashboardRecentOrders">${(orders.slice(-5).reverse()).length ? orders.slice(-5).reverse().map(o => '<div class="report-item"><span>#' + o.id.slice(-6) + ' - ' + o.customer + '</span><span>' + formatPrice(o.total) + '</span></div>').join('') : '<p class="text-muted">No hay pedidos recientes.</p>'}</div>
      </div>
      <div class="card">
        <h3>Próximas Reservas</h3>
        <div id="dashboardUpcomingReservations">${reservations.filter(r => r.date >= todayDate).slice(0, 5).length ? reservations.filter(r => r.date >= todayDate).slice(0, 5).map(r => '<div class="report-item"><span>' + r.customer + ' - ' + r.date + ' ' + r.time + '</span><span>' + r.guests + ' pers.</span></div>').join('') : '<p class="text-muted">No hay reservas próximas.</p>'}</div>
      </div>
    </div>
  `;
}

// ---- MENU ADMIN ----
function renderMenuAdmin() {
  const dishes = STORE.get('dishes', []);
  const categories = STORE.get('categories', []);

  const filterEl = $('menuCategoryFilter');
  filterEl.innerHTML = '<option value="all">Todas las categorías</option>' +
    categories.map(c => '<option value="' + c + '">' + catLabel(c) + '</option>').join('');
  filterEl.value = menuCategoryFilter;

  let filtered = [...dishes];
  if (menuCategoryFilter !== 'all') filtered = filtered.filter(d => d.category === menuCategoryFilter);
  if (menuSearchQuery) {
    const q = menuSearchQuery.toLowerCase();
    filtered = filtered.filter(d => d.name.toLowerCase().includes(q) || d.description.toLowerCase().includes(q));
  }

  $('menuAdminGrid').innerHTML = filtered.length
    ? filtered.map(d => `
      <div class="menu-admin-item">
        <img src="${d.image || 'https://via.placeholder.com/60'}" alt="${d.name}" loading="lazy">
        <div class="menu-admin-info">
          <h4>${d.name}</h4>
          <p>${d.description}</p>
          <span class="price">${formatPrice(d.price)}</span> <small>${catLabel(d.category)}</small>
        </div>
        <div class="menu-admin-actions">
          <button class="btn btn-sm btn-outline" onclick="editDish('${d.id}')">✏️</button>
          <button class="btn btn-sm btn-danger" onclick="confirmDeleteDish('${d.id}')">🗑️</button>
        </div>
      </div>
    `).join('')
    : '<p class="text-muted">No hay platos. Crea uno nuevo.</p>';
}

$('menuCategoryFilter').addEventListener('change', e => {
  menuCategoryFilter = e.target.value;
  renderMenuAdmin();
});
$('menuSearch').addEventListener('input', e => {
  menuSearchQuery = e.target.value;
  renderMenuAdmin();
});

$('btnAddDish').addEventListener('click', () => openDishModal());

function openDishModal(dish) {
  $('dishModalTitle').textContent = dish ? 'Editar Plato' : 'Nuevo Plato';
  $('dishId').value = dish ? dish.id : '';
  $('dishName').value = dish ? dish.name : '';
  $('dishDescription').value = dish ? dish.description : '';
  $('dishPrice').value = dish ? dish.price : '';
  $('dishCategory').value = dish ? dish.category : 'entradas';
  $('dishImage').value = dish ? (dish.image || '') : '';
  $('dishError').textContent = '';
  $('dishModalOverlay').classList.add('active');
}

$('dishModalClose').addEventListener('click', () => $('dishModalOverlay').classList.remove('active'));
$('dishModalOverlay').addEventListener('click', e => { if (e.target === $('dishModalOverlay')) $('dishModalOverlay').classList.remove('active'); });

$('dishForm').addEventListener('submit', e => {
  e.preventDefault();
  const id = $('dishId').value;
  const data = {
    name: $('dishName').value.trim(),
    description: $('dishDescription').value.trim(),
    price: parseFloat($('dishPrice').value),
    category: $('dishCategory').value,
    image: $('dishImage').value.trim(),
  };
  if (!data.name || !data.description || isNaN(data.price) || data.price <= 0) {
    $('dishError').textContent = 'Completa todos los campos requeridos.';
    return;
  }
  const dishes = STORE.get('dishes', []);
  if (id) {
    const idx = dishes.findIndex(d => d.id === id);
    if (idx >= 0) { dishes[idx] = { ...dishes[idx], ...data }; }
  } else {
    data.id = genId();
    dishes.push(data);
  }
  STORE.set('dishes', dishes);
  $('dishModalOverlay').classList.remove('active');
  renderMenuAdmin();
  toast(id ? 'Plato actualizado.' : 'Plato creado.');
});

window.editDish = function (id) {
  const dishes = STORE.get('dishes', []);
  const dish = dishes.find(d => d.id === id);
  if (dish) openDishModal(dish);
};

window.confirmDeleteDish = function (id) {
  showConfirm('¿Eliminar este plato?', () => {
    const dishes = STORE.get('dishes', []);
    STORE.set('dishes', dishes.filter(d => d.id !== id));
    renderMenuAdmin();
    toast('Plato eliminado.');
  });
};

// ---- CATEGORIES (accessible from menu toolbar) ----
function renderCategoryList() {
  const cats = STORE.get('categories', []);
  $('categoryList').innerHTML = cats.map(c =>
    '<div class="category-list-item"><span>' + catLabel(c) + '</span><button class="del" onclick="deleteCategory(\'' + c + '\')">✕</button></div>'
  ).join('');
}

window.deleteCategory = function (name) {
  const dishes = STORE.get('dishes', []);
  if (dishes.some(d => d.category === name)) {
    toast('No se puede eliminar: hay platos en esta categoría.', 'error');
    return;
  }
  let cats = STORE.get('categories', []);
  cats = cats.filter(c => c !== name);
  STORE.set('categories', cats);
  renderCategoryList();
  renderMenuAdmin();
};

$('categoryForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('categoryName').value.trim().toLowerCase().replace(/\s+/g, '_');
  if (!name) return;
  const cats = STORE.get('categories', []);
  if (cats.includes(name)) { toast('Ya existe.', 'error'); return; }
  cats.push(name);
  STORE.set('categories', cats);
  $('categoryName').value = '';
  renderCategoryList();
  renderMenuAdmin();
  toast('Categoría agregada.');
});

$('categoryModalClose').addEventListener('click', () => $('categoryModalOverlay').classList.remove('active'));
$('categoryModalOverlay').addEventListener('click', e => { if (e.target === $('categoryModalOverlay')) $('categoryModalOverlay').classList.remove('active'); });

// Add category management button to menu toolbar
document.addEventListener('DOMContentLoaded', () => {
  const toolbar = document.querySelector('.menu-toolbar');
  if (toolbar) {
    const btn = document.createElement('button');
    btn.className = 'btn btn-sm btn-outline';
    btn.textContent = '⚙️ Categorías';
    btn.addEventListener('click', () => {
      renderCategoryList();
      $('categoryModalOverlay').classList.add('active');
    });
    toolbar.appendChild(btn);
  }
});

// ---- ORDERS ----
function renderOrders() {
  const orders = STORE.get('orders', []);
  let filtered = [...orders];
  if (ordersFilter !== 'all') filtered = filtered.filter(o => o.status === ordersFilter);
  filtered.reverse();

  $('ordersGrid').innerHTML = filtered.length
    ? filtered.map(o => {
      const statusLabel = { pendiente: 'Pendiente', preparando: 'Preparando', listo: 'Listo', entregado: 'Entregado' };
      const itemsText = o.items.map(i => i.quantity + 'x ' + i.name).join(', ');
      const statusActions = o.status !== 'entregado' ? getStatusActions(o) : '';
      return `
        <div class="order-card status-${o.status}">
          <div class="order-card-header">
            <span class="order-card-id">Pedido #${o.id.slice(-6)}</span>
            <span class="order-card-status">${statusLabel[o.status] || o.status}</span>
          </div>
          <div><strong>${o.customer}</strong> — Mesa ${o.table || '—'}</div>
          <div class="order-card-items">${itemsText}</div>
          ${o.notes ? '<div class="order-card-items">📝 ' + o.notes + '</div>' : ''}
          <div class="order-card-footer">
            <span class="order-card-total">${formatPrice(o.total)}</span>
            <div class="order-card-actions">${statusActions}</div>
          </div>
        </div>
      `;
    }).join('')
    : '<p class="text-muted">No hay pedidos con este filtro.</p>';
}

function getStatusActions(order) {
  const transitions = {
    pendiente: [{ status: 'preparando', label: 'Preparar', cls: 'btn-info' }],
    preparando: [{ status: 'listo', label: 'Marcar Listo', cls: 'btn-success' }],
    listo: [{ status: 'entregado', label: 'Entregar', cls: 'btn-outline' }],
  };
  const actions = transitions[order.status] || [];
  return actions.map(a =>
    '<button class="btn btn-sm ' + a.cls + '" onclick="updateOrderStatus(\'' + order.id + '\',\'' + a.status + '\')">' + a.label + '</button>'
  ).join('') +
  '<button class="btn btn-sm btn-danger" onclick="confirmDeleteOrder(\'' + order.id + '\')">✕</button>';
}

window.updateOrderStatus = function (id, status) {
  const orders = STORE.get('orders', []);
  const order = orders.find(o => o.id === id);
  if (order) { order.status = status; STORE.set('orders', orders); renderOrders(); toast('Pedido actualizado.'); }
};

window.confirmDeleteOrder = function (id) {
  showConfirm('¿Eliminar este pedido?', () => {
    const orders = STORE.get('orders', []);
    STORE.set('orders', orders.filter(o => o.id !== id));
    renderOrders();
    toast('Pedido eliminado.');
  });
};

// Order tabs
document.querySelectorAll('#ordersTabs .tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('#ordersTabs .tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    ordersFilter = tab.dataset.status;
    renderOrders();
  });
});

// ---- NEW ORDER MODAL ----
$('btnNewOrder').addEventListener('click', () => {
  orderCart = [];
  orderCategoryFilter = 'all';
  $('orderCustomer').value = '';
  $('orderTable').value = '';
  $('orderNotes').value = '';
  $('orderModalTitle').textContent = 'Nuevo Pedido';
  renderOrderCategories();
  renderOrderDishes();
  renderOrderCartUI();
  $('orderModalOverlay').classList.add('active');
});

$('orderModalClose').addEventListener('click', () => $('orderModalOverlay').classList.remove('active'));
$('orderModalOverlay').addEventListener('click', e => { if (e.target === $('orderModalOverlay')) $('orderModalOverlay').classList.remove('active'); });

function renderOrderCategories() {
  const cats = STORE.get('categories', []);
  $('orderCategories').innerHTML =
    '<button class="tab ' + (orderCategoryFilter === 'all' ? 'active' : '') + '" onclick="setOrderCategory(\'all\')">Todos</button>' +
    cats.map(c => '<button class="tab ' + (orderCategoryFilter === c ? 'active' : '') + '" onclick="setOrderCategory(\'' + c + '\')">' + catLabel(c) + '</button>').join('');
}

window.setOrderCategory = function (cat) {
  orderCategoryFilter = cat;
  renderOrderCategories();
  renderOrderDishes();
};

function renderOrderDishes() {
  let dishes = STORE.get('dishes', []);
  if (orderCategoryFilter !== 'all') dishes = dishes.filter(d => d.category === orderCategoryFilter);
  $('orderDishes').innerHTML = dishes.map(d => `
    <div class="order-dish-item">
      <div>
        <div class="name">${d.name}</div>
        <div class="price">${formatPrice(d.price)}</div>
      </div>
      <button class="btn btn-sm btn-primary" onclick="addToOrderCart('${d.id}')">+</button>
    </div>
  `).join('');
}

window.addToOrderCart = function (id) {
  const dishes = STORE.get('dishes', []);
  const dish = dishes.find(d => d.id === id);
  if (!dish) return;
  const existing = orderCart.find(c => c.id === id);
  if (existing) existing.quantity++;
  else orderCart.push({ ...dish, quantity: 1 });
  renderOrderCartUI();
};

window.updateOrderCartQty = function (id, delta) {
  const item = orderCart.find(c => c.id === id);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) orderCart = orderCart.filter(c => c.id !== id);
  renderOrderCartUI();
};

function renderOrderCartUI() {
  const total = orderCart.reduce((s, i) => s + i.price * i.quantity, 0);
  $('orderCartItems').innerHTML = orderCart.length
    ? orderCart.map(i => `
      <div class="order-cart-item">
        <span>${i.name}</span>
        <div class="qty-controls">
          <button class="qty-btn" onclick="updateOrderCartQty('${i.id}', -1)">−</button>
          <span>${i.quantity}</span>
          <button class="qty-btn" onclick="updateOrderCartQty('${i.id}', 1)">+</button>
          <span>${formatPrice(i.price * i.quantity)}</span>
        </div>
      </div>
    `).join('')
    : '<p class="text-muted">Carrito vacío.</p>';
  $('orderCartTotal').textContent = 'Total: ' + formatPrice(total);
}

$('btnPlaceOrder').addEventListener('click', () => {
  const customer = $('orderCustomer').value.trim();
  const table = $('orderTable').value.trim();
  const notes = $('orderNotes').value.trim();
  if (!customer || orderCart.length === 0) { toast('Completa el cliente y agrega platos.', 'error'); return; }
  const total = orderCart.reduce((s, i) => s + i.price * i.quantity, 0);
  const order = {
    id: genId(),
    customer,
    table: table || '—',
    notes,
    items: orderCart.map(i => ({ id: i.id, name: i.name, price: i.price, quantity: i.quantity })),
    total,
    status: 'pendiente',
    date: now(),
    createdBy: session.name,
  };
  const orders = STORE.get('orders', []);
  orders.push(order);
  STORE.set('orders', orders);
  $('orderModalOverlay').classList.remove('active');
  toast('Pedido #' + order.id.slice(-6) + ' registrado.');
  if (currentView === 'orders') renderOrders();
});

// ---- RESERVATIONS ----
function renderReservations() {
  const reservations = STORE.get('reservations', []);
  reservations.reverse();
  $('reservationsGrid').innerHTML = reservations.length
    ? reservations.map(r => `
      <div class="reservation-card">
        <div class="reservation-card-header">
          <span class="reservation-card-name">${r.customer}</span>
          <span class="reservation-card-date">${r.date} ${r.time}</span>
        </div>
        <div class="reservation-card-detail">${r.guests} personas — ${r.table || 'Sin mesa asignada'}</div>
        ${r.notes ? '<div class="reservation-card-detail">📝 ' + r.notes + '</div>' : ''}
        <div class="reservation-card-actions">
          <button class="btn btn-sm btn-danger" onclick="confirmDeleteReservation('${r.id}')">Cancelar</button>
        </div>
      </div>
    `).join('')
    : '<p class="text-muted">No hay reservas.</p>';
}

window.confirmDeleteReservation = function (id) {
  showConfirm('¿Cancelar esta reserva?', () => {
    const reservations = STORE.get('reservations', []);
    STORE.set('reservations', reservations.filter(r => r.id !== id));
    renderReservations();
    toast('Reserva cancelada.');
  });
};

$('btnNewReservation').addEventListener('click', () => {
  $('reservationId').value = '';
  $('resCustomer').value = '';
  $('resDate').value = today();
  $('resTime').value = '20:00';
  $('resGuests').value = 2;
  $('resTable').value = '';
  $('resNotes').value = '';
  $('reservationError').textContent = '';
  $('reservationModalTitle').textContent = 'Nueva Reserva';
  $('reservationModalOverlay').classList.add('active');
});

$('reservationModalClose').addEventListener('click', () => $('reservationModalOverlay').classList.remove('active'));
$('reservationModalOverlay').addEventListener('click', e => { if (e.target === $('reservationModalOverlay')) $('reservationModalOverlay').classList.remove('active'); });

$('reservationForm').addEventListener('submit', e => {
  e.preventDefault();
  const data = {
    customer: $('resCustomer').value.trim(),
    date: $('resDate').value,
    time: $('resTime').value,
    guests: parseInt($('resGuests').value),
    table: $('resTable').value.trim(),
    notes: $('resNotes').value.trim(),
  };
  if (!data.customer || !data.date || !data.time) {
    $('reservationError').textContent = 'Completa los campos requeridos.';
    return;
  }
  const reservations = STORE.get('reservations', []);
  data.id = genId();
  reservations.push(data);
  STORE.set('reservations', reservations);
  $('reservationModalOverlay').classList.remove('active');
  renderReservations();
  toast('Reserva creada para ' + data.customer);
});

// ---- REPORTS ----
function renderReports() {
  const orders = STORE.get('orders', []);
  const todayDate = today();
  const todayOrders = orders.filter(o => o.date && o.date.startsWith(todayDate));

  const totalRevenue = todayOrders.reduce((s, o) => s + (o.total || 0), 0);
  const totalOrders = todayOrders.length;
  const avgOrder = totalOrders ? totalRevenue / totalOrders : 0;

  $('reportDailySummary').innerHTML = `
    <div class="report-item"><span>Total pedidos hoy</span><span>${totalOrders}</span></div>
    <div class="report-item"><span>Ingresos del día</span><span class="report-total">${formatPrice(totalRevenue)}</span></div>
    <div class="report-item"><span>Ticket promedio</span><span>${formatPrice(avgOrder)}</span></div>
  `;

  const dishes = STORE.get('dishes', []);
  const cats = STORE.get('categories', []);
  const catSales = cats.map(c => {
    const catDishIds = dishes.filter(d => d.category === c).map(d => d.id);
    const total = todayOrders.reduce((s, o) =>
      s + (o.items || []).filter(i => catDishIds.includes(i.id)).reduce((s2, i) => s2 + (i.price || 0) * (i.quantity || 0), 0), 0);
    return { cat: c, total };
  });

  $('reportCategorySales').innerHTML = catSales.length
    ? catSales.map(cs =>
      '<div class="report-item"><span>' + catLabel(cs.cat) + '</span><span>' + formatPrice(cs.total) + '</span></div>'
    ).join('')
    : '<p class="text-muted">Sin ventas hoy.</p>';

  const closings = STORE.get('cashClosings', []);
  $('reportCashHistory').innerHTML = closings.length
    ? closings.slice().reverse().map(c =>
      '<div class="cash-history-item"><span class="ch-date">' + c.date + ' — ' + c.user + '</span><span class="ch-amount">' + formatPrice(c.total) + '</span></div>'
    ).join('')
    : '<p class="text-muted">No hay cierres de caja registrados.</p>';
}

$('btnCloseCash').addEventListener('click', () => {
  const orders = STORE.get('orders', []);
  const todayDate = today();
  const todayOrders = orders.filter(o => o.date && o.date.startsWith(todayDate) && o.status === 'entregado');
  const total = todayOrders.reduce((s, o) => s + (o.total || 0), 0);
  showConfirm('¿Cerrar caja? Total del día: ' + formatPrice(total), () => {
    const closings = STORE.get('cashClosings', []);
    closings.push({ id: genId(), date: todayDate, total, user: session.name, timestamp: now() });
    STORE.set('cashClosings', closings);
    renderReports();
    toast('Caja cerrada: ' + formatPrice(total));
  });
});

// ---- CONFIRM MODAL ----
let confirmCallback = null;

function showConfirm(msg, cb) {
  $('confirmMessage').textContent = msg;
  confirmCallback = cb;
  $('confirmOverlay').classList.add('active');
}

$('confirmOk').addEventListener('click', () => {
  $('confirmOverlay').classList.remove('active');
  if (confirmCallback) { confirmCallback(); confirmCallback = null; }
});
$('confirmCancel').addEventListener('click', () => {
  $('confirmOverlay').classList.remove('active');
  confirmCallback = null;
});
$('confirmOverlay').addEventListener('click', e => {
  if (e.target === $('confirmOverlay')) { $('confirmOverlay').classList.remove('active'); confirmCallback = null; }
});

// ---- INIT ----
if (session) {
  enterApp();
} else {
  showView('view-login');
}
