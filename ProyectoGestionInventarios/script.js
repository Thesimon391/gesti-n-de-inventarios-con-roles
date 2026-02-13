// --- DATOS INICIALES Y LOCALSTORAGE ---
let products = JSON.parse(localStorage.getItem('products')) || [];
let history = JSON.parse(localStorage.getItem('history')) || [];
let currentUser = null;

// --- SISTEMA DE LOGIN ---
function login() {
    const user = document.getElementById('username').value.toLowerCase();
    
    if (user === 'admin' || user === 'empleado') {
        currentUser = { name: user, role: user };
        document.getElementById('login-container').classList.add('d-none');
        document.getElementById('main-dashboard').classList.remove('d-none');
        document.getElementById('user-info').innerText = `Rol: ${currentUser.role.toUpperCase()}`;
        
        applyRolePermissions();
        renderInventory();
    } else {
        alert("Usuario no válido. Prueba con 'admin' o 'empleado'");
    }
}

function logout() {
    location.reload();
}

function applyRolePermissions() {
    if (currentUser.role === 'admin') {
        document.querySelectorAll('.admin-only').forEach(el => el.style.display = 'block');
    }
}

// --- GESTIÓN DE PRODUCTOS (CRUD) ---
function saveProduct() {
    const id = document.getElementById('prod-index').value;
    const newProd = {
        id: id || Date.now(),
        name: document.getElementById('prod-name').value,
        category: document.getElementById('prod-cat').value,
        stock: parseInt(document.getElementById('prod-stock').value) || 0,
        minStock: parseInt(document.getElementById('prod-min').value) || 0,
        price: parseFloat(document.getElementById('prod-price').value) || 0
    };

    if (id) {
        const index = products.findIndex(p => p.id == id);
        products[index] = newProd;
    } else {
        products.push(newProd);
    }

    saveToLS();
    renderInventory();
    bootstrap.Modal.getInstance(document.getElementById('productModal')).hide();
    resetProductForm();
}

function deleteProduct(id) {
    if (confirm('¿Seguro que deseas eliminar este producto?')) {
        products = products.filter(p => p.id != id);
        saveToLS();
        renderInventory();
    }
}

// --- GESTIÓN DE MOVIMIENTOS ---
function openMovementModal(id) {
    const prod = products.find(p => p.id == id);
    document.getElementById('mov-prod-id').value = id;
    document.getElementById('mov-prod-name').innerText = prod.name;
    new bootstrap.Modal(document.getElementById('movementModal')).show();
}

function processMovement() {
    const id = document.getElementById('mov-prod-id').value;
    const type = document.getElementById('mov-type').value;
    const qty = parseInt(document.getElementById('mov-qty').value);
    const prodIndex = products.findIndex(p => p.id == id);

    if (type === 'Salida' && products[prodIndex].stock < qty) {
        alert("¡Error! Stock insuficiente.");
        return;
    }

    // Actualizar Stock
    if (type === 'Entrada') products[prodIndex].stock += qty;
    else products[prodIndex].stock -= qty;

    // Registrar en Historial
    history.push({
        date: new Date().toLocaleString(),
        prodName: products[prodIndex].name,
        type: type,
        qty: qty
    });

    saveToLS();
    renderInventory();
    renderHistory();
    bootstrap.Modal.getInstance(document.getElementById('movementModal')).hide();
}

// --- RENDERIZADO DE TABLAS ---
function renderInventory() {
    const tbody = document.getElementById('inventory-table-body');
    tbody.innerHTML = '';

    products.forEach(p => {
        const row = `<tr>
            <td>${p.id.toString().slice(-4)}</td>
            <td>${p.name}</td>
            <td>${p.category}</td>
            <td class="${p.stock <= p.minStock ? 'text-danger fw-bold' : ''}">${p.stock}</td>
            <td>$${p.price}</td>
            <td>
                <button class="btn btn-sm btn-outline-info" onclick="openMovementModal(${p.id})">⇅</button>
                ${currentUser.role === 'admin' ? `
                    <button class="btn btn-sm btn-outline-warning" onclick="editProduct(${p.id})">✎</button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteProduct(${p.id})">🗑</button>
                ` : ''}
            </td>
        </tr>`;
        tbody.innerHTML += row;
    });
    updateStats();
}

function renderHistory() {
    const tbody = document.getElementById('history-table-body');
    tbody.innerHTML = history.reverse().map(h => `
        <tr>
            <td>${h.date}</td>
            <td>${h.prodName}</td>
            <td><span class="badge ${h.type === 'Entrada' ? 'bg-success' : 'bg-danger'}">${h.type}</span></td>
            <td>${h.qty}</td>
        </tr>
    `).join('');
}

function updateStats() {
    const container = document.getElementById('low-stock-cards');
    const lowStock = products.filter(p => p.stock <= p.minStock);
    
    container.innerHTML = lowStock.map(p => `
        <div class="col-md-4 mb-2">
            <div class="card bg-danger text-white p-2">
                <h6>${p.name}</h6>
                <small>Stock actual: ${p.stock} | Mín: ${p.minStock}</small>
            </div>
        </div>
    `).join('') || '<p class="text-muted">No hay productos con stock bajo.</p>';
}

// --- UTILIDADES ---
function saveToLS() {
    localStorage.setItem('products', JSON.stringify(products));
    localStorage.setItem('history', JSON.stringify(history));
}

function showSection(section) {
    document.querySelectorAll('section').forEach(s => s.classList.add('d-none'));
    document.getElementById(`section-${section}`).classList.remove('d-none');
    if (section === 'history') renderHistory();
}

function editProduct(id) {
    const p = products.find(prod => prod.id == id);
    document.getElementById('prod-index').value = p.id;
    document.getElementById('prod-name').value = p.name;
    document.getElementById('prod-cat').value = p.category;
    document.getElementById('prod-stock').value = p.stock;
    document.getElementById('prod-min').value = p.minStock;
    document.getElementById('prod-price').value = p.price;
    new bootstrap.Modal(document.getElementById('productModal')).show();
}

function resetProductForm() {
    document.getElementById('prod-index').value = '';
    document.getElementById('prod-name').value = '';
    document.getElementById('prod-stock').value = '';
    document.getElementById('prod-min').value = '';
    document.getElementById('prod-price').value = '';
}