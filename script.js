// Variables globales
let products = [];
let editingProduct = null;

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    initMenu();
    initLogin();
    initAdmin();
    initMobileMenu();
    loadSampleProducts();
});

// Menu Hamburguesa para Mobile
function initMobileMenu() {
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');

    menuToggle.addEventListener('click', function() {
        navLinks.classList.toggle('active');
        menuToggle.classList.toggle('active');
    });

    // Cerrar menú al hacer click en un enlace
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', function() {
            closeMobileMenu();
        });
    });

    // Cerrar menú al hacer click fuera
    document.addEventListener('click', function(event) {
        if (!event.target.closest('.navbar') && navLinks.classList.contains('active')) {
            closeMobileMenu();
        }
    });
}

function closeMobileMenu() {
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');
    
    navLinks.classList.remove('active');
    menuToggle.classList.remove('active');
}

// Sistema de Menú
function initMenu() {
    // Filtrado de categorías
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            // Actualizar botones activos
            document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // Filtrar productos
            const category = this.dataset.category;
            filterProducts(category);
        });
    });
    
    // Smooth scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
}

function filterProducts(category) {
    const menuGrid = document.getElementById('menuGrid');
    const items = menuGrid.querySelectorAll('.menu-item');
    
    items.forEach(item => {
        if (category === 'all' || item.dataset.category === category) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}

function renderMenu() {
    const menuGrid = document.getElementById('menuGrid');
    menuGrid.innerHTML = '';
    
    products.forEach(product => {
        const item = document.createElement('div');
        item.className = 'menu-item';
        item.dataset.category = product.category;
        item.innerHTML = `
            <img src="${product.image}" alt="${product.name}">
            <div class="menu-item-content">
                <h3>${product.name}</h3>
                <p>${product.description}</p>
                <span class="price">$${product.price}</span>
            </div>
        `;
        menuGrid.appendChild(item);
    });
}

// Sistema de Login
function initLogin() {
    const loginBtn = document.getElementById('loginBtn');
    const loginModal = document.getElementById('loginModal');
    const loginForm = document.getElementById('loginForm');
    
    loginBtn.addEventListener('click', function(e) {
        e.preventDefault();
        loginModal.style.display = 'block';
    });
    
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        if (username === 'admin' && password === 'admin') {
            loginModal.style.display = 'none';
            document.getElementById('adminPanel').style.display = 'block';
            renderAdminProducts();
        } else {
            alert('Credenciales incorrectas. Usa admin/admin');
        }
    });
    
    // Cerrar modal al hacer click fuera
    loginModal.addEventListener('click', function(e) {
        if (e.target === loginModal) {
            loginModal.style.display = 'none';
        }
    });
}

// Sistema Admin
function initAdmin() {
    const closeAdmin = document.getElementById('closeAdmin');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const productForm = document.getElementById('productForm');
    
    closeAdmin.addEventListener('click', function() {
        document.getElementById('adminPanel').style.display = 'none';
        resetForm();
    });
    
    // Navegación de tabs
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const tabId = this.dataset.tab + '-tab';
            
            // Actualizar tabs activos
            tabBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // Mostrar contenido
            document.querySelectorAll('.tab-content').forEach(content => {
                content.classList.remove('active');
            });
            document.getElementById(tabId).classList.add('active');
        });
    });
    
    // Formulario de producto
    productForm.addEventListener('submit', function(e) {
        e.preventDefault();
        saveProduct();
    });
}

function renderAdminProducts() {
    const productsList = document.getElementById('productsList');
    productsList.innerHTML = '';
    
    if (products.length === 0) {
        productsList.innerHTML = '<p style="color: #666; text-align: center; padding: 40px;">No hay productos agregados</p>';
        return;
    }
    
    products.forEach((product, index) => {
        const item = document.createElement('div');
        item.className = 'product-item';
        item.innerHTML = `
            <div class="product-info">
                <h4>${product.name}</h4>
                <p>${product.category} • ${product.description}</p>
            </div>
            <div style="display: flex; align-items: center;">
                <span class="product-price">$${product.price}</span>
                <div class="product-actions">
                    <button class="btn-edit" onclick="editProduct(${index})">Editar</button>
                    <button class="btn-delete" onclick="deleteProduct(${index})">Eliminar</button>
                </div>
            </div>
        `;
        productsList.appendChild(item);
    });
}

function saveProduct() {
    const name = document.getElementById('productName').value;
    const category = document.getElementById('productCategory').value;
    const description = document.getElementById('productDescription').value;
    const price = document.getElementById('productPrice').value;
    const image = document.getElementById('productImage').value;
    
    if (!name || !price) {
        alert('Completa los campos requeridos');
        return;
    }
    
    const productData = {
        name,
        category,
        description: description || 'Delicioso plato preparado con ingredientes frescos.',
        price: parseInt(price).toLocaleString('es-AR'),
        image: image || getDefaultImage(category)
    };
    
    if (editingProduct !== null) {
        // Editar producto existente
        products[editingProduct] = productData;
        showNotification('Producto actualizado correctamente');
    } else {
        // Agregar nuevo producto
        products.push(productData);
        showNotification('Producto agregado correctamente');
    }
    
    // Actualizar vistas
    renderMenu();
    renderAdminProducts();
    resetForm();
    
    // Volver a la lista de productos
    document.querySelector('[data-tab="products"]').click();
}

function editProduct(index) {
    const product = products[index];
    editingProduct = index;
    
    document.getElementById('productName').value = product.name;
    document.getElementById('productCategory').value = product.category;
    document.getElementById('productDescription').value = product.description;
    document.getElementById('productPrice').value = product.price.replace(/\./g, '');
    document.getElementById('productImage').value = product.image;
    
    document.getElementById('formTitle').textContent = 'Editar Producto';
    document.querySelector('.btn-save').textContent = 'Actualizar Producto';
    
    document.querySelector('[data-tab="add"]').click();
}

function deleteProduct(index) {
    if (confirm('¿Estás seguro de que quieres eliminar este producto?')) {
        products.splice(index, 1);
        renderMenu();
        renderAdminProducts();
        showNotification('Producto eliminado correctamente');
    }
}

function resetForm() {
    document.getElementById('productForm').reset();
    editingProduct = null;
    document.getElementById('formTitle').textContent = 'Agregar Nuevo Producto';
    document.querySelector('.btn-save').textContent = 'Guardar Producto';
}

function getDefaultImage(category) {
    const images = {
        desayunos: 'https://images.unsplash.com/photo-1551782450-17144efb9c50?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
        sandwiches: 'https://images.unsplash.com/photo-1567234669003-dce7a7a88821?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
        combos: 'https://images.unsplash.com/photo-1565299507177-b0ac66763828?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
        comida: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
        bebidas: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60'
    };
    return images[category] || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60';
}

function showNotification(message) {
    // Crear notificación simple
    alert(message);
}

// Productos de muestra
function loadSampleProducts() {
    products = [
        {
            name: 'Desayuno Completo',
            category: 'desayunos',
            description: 'Huevos, tostadas, jugo de naranja y café',
            price: '12.000',
            image: 'https://images.unsplash.com/photo-1551782450-17144efb9c50?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60'
        },
        {
            name: 'Sandwich Club',
            category: 'sandwiches', 
            description: 'Pollo, panceta, lechuga y mayonesa especial',
            price: '15.000',
            image: 'https://images.unsplash.com/photo-1567234669003-dce7a7a88821?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60'
        },
        {
            name: 'Combo Especial',
            category: 'combos',
            description: 'Hamburguesa, papas fritas y bebida',
            price: '22.000', 
            image: 'https://images.unsplash.com/photo-1565299507177-b0ac66763828?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60'
        }
    ];
    
    renderMenu();
}