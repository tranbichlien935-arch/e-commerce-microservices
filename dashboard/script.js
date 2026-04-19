const GATEWAY = 'http://localhost:8900';
const URLS = {
    products: `${GATEWAY}/api/catalog/products`,
    productAdmin: `${GATEWAY}/api/catalog/admin/products`,
    users: `${GATEWAY}/api/accounts/users`,
    orders: `${GATEWAY}/api/order/orders`, 
    images: `${GATEWAY}/api/images`
};

let data = { products: [], users: [], orders: [], payments: [] };

document.addEventListener('DOMContentLoaded', () => {
    switchView('dashboard');
    setupAuthUI();
});

function setupAuthUI() {
    const user = { name: "Master Admin", role: "ROLE_ADMIN" };
    const nameHeader = document.getElementById('nameHeader');
    if (nameHeader) nameHeader.textContent = user.name;
    lucide.createIcons();
}

async function switchView(view) {
    const navItems = document.querySelectorAll('.nav-links li');
    navItems.forEach(li => li.classList.toggle('active', li.getAttribute('data-view') === view));

    document.querySelectorAll('.view-container').forEach(c => c.classList.remove('active'));
    document.getElementById(`${view}View`)?.classList.add('active');

    await fetchData(view);
    renderView(view);
}

async function fetchData(view) {
    try {
        if (view === 'dashboard') {
            await Promise.all([fetchData('products'), fetchData('users')]);
            calculateDashboardStats();
            return;
        }

        const url = URLS[view];
        if (!url) return;
        
        const res = await fetch(url);
        if (res.ok) data[view] = await res.json();
    } catch (err) {
        console.error(`Lỗi tải ${view}:`, err);
    }
}

function renderView(view) {
    const list = data[view] || [];
    const container = document.getElementById(`${view}View`);
    if (!container) return;

    if (view === 'products') {
        renderProductGrid(list);
    } else {
        renderAdminTable(view, list);
    }
}

function renderProductGrid(products) {
    const grid = document.getElementById('productGrid');
    if (!grid) return;
    grid.innerHTML = '';

    products.forEach(p => {
        const imgUrl = p.imageUrl || 'https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=600';
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="product-image">
                <div class="availability">
                    <span class="availability-dot" style="background: ${p.availability > 0 ? '#10b981' : '#f43f5e'}"></span>
                    <span>${p.availability > 0 ? 'Còn hàng' : 'Hết hàng'}</span>
                </div>
                <img src="${imgUrl}" onerror="this.src='https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=600'">
                <div class="action-btns-overlay">
                    <button class="btn-icon" onclick="showProductDetails(${JSON.stringify(p).replace(/"/g, '&quot;')}, event)">
                         Sửa
                    </button>
                    <button class="btn-icon delete" onclick="deleteItem(${p.id}, event)">
                         Xoá
                    </button>
                </div>
            </div>
            <div class="product-info" style="padding-top: 15px;">
                <span class="tag">${p.category}</span>
                <h3 class="product-title">${p.productName}</h3>
                <div class="product-price">$${p.price}</div>
            </div>
        `;
        grid.appendChild(card);
    });
}

function renderAdminTable(view, list) {
    const container = document.getElementById(`${view}View`);
    let html = `<table class="admin-table"><thead><tr>`;
    
    if (view === 'users') {
        html += `<th>ID</th><th>Họ tên</th><th>Tên đăng nhập</th><th>Quyền</th></tr></thead><tbody>`;
        list.forEach(u => {
            html += `<tr><td>${u.id}</td><td>${u.name || 'N/A'}</td><td>${u.userName}</td><td><span class="badge">${u.role}</span></td></tr>`;
        });
    } else if (view === 'orders') {
        html += `<th>ID</th><th>Sản phẩm</th><th>Khách hàng</th><th>Phương thức</th><th>Tổng tiền</th></tr></thead><tbody>`;
        list.forEach(o => {
            html += `<tr><td>${o.id}</td><td>${o.productName || 'Giày cao gót'}</td><td>${o.userName || 'Guest'}</td><td><span class="badge">${o.paymentMethod || 'COD'}</span></td><td>$${o.total}</td></tr>`;
        });
    }
    
    html += `</tbody></table>`;
    container.innerHTML = html;
}

// CREATE
async function handleAddProduct(e) {
    if(e) e.preventDefault();
    const status = document.getElementById('addStatus');
    status.innerHTML = '⏳ Đang lưu...';

    const product = {
        productName: document.getElementById('newName').value,
        category: document.getElementById('newCategory').value,
        price: parseFloat(document.getElementById('newPrice').value),
        availability: parseInt(document.getElementById('newAvailability').value),
        discription: document.getElementById('newDescription').value,
        imageUrl: await uploadImage('newImageFile')
    };

    const res = await fetch(URLS.productAdmin, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product)
    });

    if (res.ok) {
        status.innerHTML = '✅ Đã thêm!';
        setTimeout(() => { closeModal('addModal'); switchView('products'); }, 1000);
    }
}

// UPDATE
async function handleUpdateProduct(e) {
    if(e) e.preventDefault();
    const status = document.getElementById('editStatus');
    status.innerHTML = '⏳ Đang cập nhật...';

    const product = {
        id: document.getElementById('editId').value,
        productName: document.getElementById('editName').value,
        category: document.getElementById('editCategory').value,
        price: parseFloat(document.getElementById('editPrice').value),
        availability: parseInt(document.getElementById('editAvailability').value),
        discription: document.getElementById('editDescription').value,
        imageUrl: document.getElementById('modalImage').src
    };

    const res = await fetch(URLS.productAdmin, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product)
    });

    if (res.ok) {
        status.innerHTML = '✅ Đã cập nhật!';
        setTimeout(() => { closeModal('productModal'); switchView('products'); }, 1000);
    }
}

// DELETE
async function deleteItem(id, e) {
    if(e) e.stopPropagation();
    if(!confirm('Xoá sản phẩm này?')) return;
    const res = await fetch(`${URLS.productAdmin}/${id}`, { method: 'DELETE' });
    if (res.ok) switchView('products');
}

async function uploadImage(inputId) {
    const file = document.getElementById(inputId).files[0];
    if (!file) return 'https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=600';
    try {
        const formData = new FormData();
        formData.append('file', file);
        const res = await fetch(`${URLS.images}/upload`, { method: 'POST', body: formData });
        return res.ok ? await res.text() : '';
    } catch { return ''; }
}

function showProductDetails(p, e) {
    if(e) e.stopPropagation();
    document.getElementById('editId').value = p.id;
    document.getElementById('editName').value = p.productName;
    document.getElementById('editCategory').value = p.category;
    document.getElementById('editPrice').value = p.price;
    document.getElementById('editAvailability').value = p.availability;
    document.getElementById('editDescription').value = p.discription;
    document.getElementById('modalImage').src = p.imageUrl || '';
    document.getElementById('productModal').style.display = 'block';
}

function closeModal(id) { document.getElementById(id).style.display = 'none'; }

function calculateDashboardStats() {
    const revEl = document.getElementById('statRevenue');
    if (revEl) revEl.textContent = `$${data.products.reduce((s, p) => s + (p.price * 10), 0).toLocaleString()}`;
    const countEl = document.getElementById('inventoryCount');
    if (countEl) countEl.textContent = data.products.length;
}
