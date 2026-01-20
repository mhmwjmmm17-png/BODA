// Products Management Page - Seller Dashboard
// منصة إدارة المنتجات للبائعين

class ProductsManager {
    constructor() {
        this.userEmail = null;
        this.products = [];
        this.orders = [];
        this.init();
    }

    init() {
        // Check authentication
        if (!this.checkAuth()) {
            window.location.href = '../pages/login.html';
            return;
        }

        // Load user data
        this.loadUserData();

        // Setup event listeners
        this.setupEventListeners();

        // Load products
        this.loadProducts();

        // Load orders
        this.loadOrders();
    }

    // Check if user is authenticated and is a seller
    checkAuth() {
        const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
        this.userEmail = (localStorage.getItem('userEmail') || '').trim().toLowerCase();
        const partnershipStatus = localStorage.getItem(`partnership_${this.userEmail}`);

        if (!isLoggedIn || !this.userEmail) {
            alert('يجب تسجيل الدخول أولاً');
            return false;
        }

        if (partnershipStatus !== 'approved') {
            alert('يجب الموافقة على طلب الشراكة أولاً');
            return false;
        }

        console.log(`[SELLER] Authenticated as: ${this.userEmail}`);
        return true;
    }

    // Load user data from localStorage
    loadUserData() {
        const fullName = localStorage.getItem('userFullName') || 'البائع';
        const email = this.userEmail;

        // Update seller info in sidebar
        document.getElementById('seller-name').textContent = fullName;
        document.getElementById('seller-email').textContent = email;
        document.getElementById('settings-email').value = email;

        // Load and update statistics
        const productCount = localStorage.getItem(`products_${this.userEmail}`) || '0';
        const salesCount = localStorage.getItem(`sales_${this.userEmail}`) || '0';
        const rating = localStorage.getItem(`rating_${this.userEmail}`) || '0/5';

        document.getElementById('products-count').textContent = productCount;
        document.getElementById('sales-count').textContent = salesCount;
        document.getElementById('rating').textContent = rating;
    }

    // Setup event listeners
    setupEventListeners() {
        // Navigation menu
        document.querySelectorAll('.menu-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                this.switchSection(item.dataset.section);
            });
        });

        // Add product form
        document.getElementById('add-product-form').addEventListener('submit', 
            (e) => this.handleAddProduct(e));

        // Image upload
        const uploadArea = document.getElementById('images-upload-area');
        uploadArea.addEventListener('click', () => {
            document.getElementById('product-images').click();
        });

        document.getElementById('product-images').addEventListener('change', 
            (e) => this.handleImageUpload(e));

        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('drag-over');
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('drag-over');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('drag-over');
            const files = e.dataTransfer.files;
            document.getElementById('product-images').files = files;
            this.handleImageUpload({ target: { files } });
        });

        // Description character counter
        document.getElementById('product-description').addEventListener('input', (e) => {
            document.getElementById('desc-count').textContent = e.target.value.length;
        });

        // SEO description character counter
        document.getElementById('product-seo-description').addEventListener('input', (e) => {
            document.getElementById('seo-count').textContent = e.target.value.length;
        });

        // Product search and sort
        document.getElementById('search-products').addEventListener('input', 
            () => this.filterProducts());

        document.getElementById('sort-products').addEventListener('change', 
            () => this.filterProducts());

        // Logout button
        document.getElementById('logout-btn').addEventListener('click', (e) => {
            e.preventDefault();
            this.logout();
        });
    }

    // Switch between sections
    switchSection(sectionId) {
        // Hide all sections
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
        });

        // Remove active class from menu items
        document.querySelectorAll('.menu-item').forEach(item => {
            item.classList.remove('active');
        });

        // Show selected section
        const section = document.getElementById(sectionId);
        if (section) {
            section.classList.add('active');
            
            // Mark menu item as active
            document.querySelector(`[data-section="${sectionId}"]`).classList.add('active');

            // Refresh data if needed
            if (sectionId === 'my-products') {
                this.displayProducts();
            } else if (sectionId === 'orders') {
                this.displayOrders();
            }
        }
    }

    // Handle image upload
    handleImageUpload(e) {
        const files = Array.from(e.target.files);
        const maxFiles = 5;
        const maxSize = 5 * 1024 * 1024; // 5MB

        if (files.length > maxFiles) {
            this.showFieldError('images-error', `الحد الأقصى ${maxFiles} صور`);
            return;
        }

        const validFiles = [];
        const preview = document.getElementById('images-preview');
        preview.innerHTML = '';

        files.forEach((file, index) => {
            if (file.size > maxSize) {
                this.showFieldError('images-error', `الصورة ${index + 1} أكبر من 5MB`);
                return;
            }

            if (!file.type.startsWith('image/')) {
                this.showFieldError('images-error', 'جميع الملفات يجب أن تكون صور');
                return;
            }

            validFiles.push(file);

            // Show preview
            const reader = new FileReader();
            reader.onload = (event) => {
                const div = document.createElement('div');
                div.className = 'image-preview-item';
                div.innerHTML = `
                    <img src="${event.target.result}" alt="صورة المنتج">
                    <button type="button" class="image-remove-btn">✕</button>
                `;

                div.querySelector('.image-remove-btn').addEventListener('click', (e) => {
                    e.preventDefault();
                    div.remove();
                    validFiles.splice(validFiles.indexOf(file), 1);
                });

                preview.appendChild(div);
            };
            reader.readAsDataURL(file);
        });

        // Store valid files
        this.validImages = validFiles;
        document.getElementById('images-error').style.display = 'none';
    }

    // Handle add product form submission
    handleAddProduct(e) {
        e.preventDefault();

        const form = e.target;

        // Validate form
        if (!this.validateProductForm(form)) {
            return;
        }

        // Get form data
        const formData = {
            id: 'product_' + Date.now(),
            sellerEmail: this.userEmail,
            productName: form.productName.value.trim(),
            category: form.category.value,
            price: parseFloat(form.price.value),
            stock: parseInt(form.stock.value),
            sku: form.sku.value.trim(),
            description: form.description.value.trim(),
            specs: form.specs.value.trim(),
            keywords: form.keywords.value.trim(),
            seoDescription: form.seoDescription.value.trim(),
            images: this.validImages ? this.validImages.length : 0,
            createdAt: new Date().toISOString(),
            status: 'active',
            sales: 0,
            rating: 0
        };

        // Store product
        this.storeProduct(formData);

        // Show success message
        this.showStatus('form-status', 
            `✓ تم إضافة المنتج "${formData.productName}" بنجاح!`, 'success');

        // Reset form
        form.reset();
        document.getElementById('images-preview').innerHTML = '';
        this.validImages = [];

        // Update products count
        const count = parseInt(localStorage.getItem(`products_${this.userEmail}`) || '0') + 1;
        localStorage.setItem(`products_${this.userEmail}`, count.toString());
        document.getElementById('products-count').textContent = count;
    }

    // Validate product form
    validateProductForm(form) {
        let isValid = true;
        const fields = ['productName', 'category', 'price', 'stock', 'description'];

        fields.forEach(fieldName => {
            const field = form[fieldName];
            const value = field.value.trim();
            const group = field.closest('.form-group') || field.closest('.form-row').querySelector(`[name="${fieldName}"]`).closest('.form-group');

            if (!value) {
                this.showFieldError(fieldName, 'هذا الحقل مطلوب');
                isValid = false;
            } else if (fieldName === 'productName' && value.length < 3) {
                this.showFieldError(fieldName, 'اسم المنتج يجب أن يكون 3 أحرف على الأقل');
                isValid = false;
            } else if (fieldName === 'description' && value.length < 20) {
                this.showFieldError(fieldName, 'الوصف يجب أن يكون 20 حرف على الأقل');
                isValid = false;
            } else {
                this.clearFieldError(fieldName);
            }
        });

        if (!this.validImages || this.validImages.length === 0) {
            this.showFieldError('images-error', 'يجب إضافة صورة واحدة على الأقل');
            isValid = false;
        }

        return isValid;
    }

    // Store product in localStorage
    storeProduct(product) {
        let products = JSON.parse(localStorage.getItem(`seller_products_${this.userEmail}`) || '[]');
        products.push(product);
        localStorage.setItem(`seller_products_${this.userEmail}`, JSON.stringify(products));
        this.products = products;
    }

    // Load products from localStorage
    loadProducts() {
        this.products = JSON.parse(localStorage.getItem(`seller_products_${this.userEmail}`) || '[]');
    }

    // Load orders from localStorage
    loadOrders() {
        const allOrders = JSON.parse(localStorage.getItem('orders') || '[]');
        this.orders = allOrders.filter(order => order.sellerEmail === this.userEmail);
    }

    // Display products in grid
    displayProducts() {
        const grid = document.getElementById('products-grid');
        
        if (this.products.length === 0) {
            grid.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 2rem; color: #a0a0a0;">
                    <p>لا توجد منتجات حتى الآن</p>
                    <p>ابدأ بإضافة منتجك الأول من قسم "إضافة منتج"</p>
                </div>
            `;
            return;
        }

        grid.innerHTML = this.products.map(product => `
            <div class="product-card">
                <div class="product-card-image" style="background: #333;">📦</div>
                <div class="product-card-content">
                    <div class="product-card-title">${product.productName}</div>
                    <div class="product-card-price">${product.price} EGP</div>
                    <div class="product-card-stats">
                        <span>📦 ${product.stock} متوفر</span>
                        <span>📊 ${product.sales} مبيعة</span>
                    </div>
                    <div class="product-card-actions">
                        <button class="btn-edit" onclick="productsManager.editProduct('${product.id}')">✎ تعديل</button>
                        <button class="btn-delete" onclick="productsManager.deleteProduct('${product.id}')">🗑 حذف</button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    // Display orders
    displayOrders() {
        const list = document.getElementById('orders-list');
        
        if (this.orders.length === 0) {
            list.innerHTML = `
                <div style="text-align: center; padding: 2rem; color: #a0a0a0;">
                    <p>لا توجد طلبات حتى الآن</p>
                </div>
            `;
            return;
        }

        list.innerHTML = this.orders.map(order => `
            <div class="order-item">
                <div class="order-header">
                    <span class="order-id">طلب #${order.id}</span>
                    <span class="order-status status-${order.status}">${this.getStatusLabel(order.status)}</span>
                </div>
                <p>👤 ${order.customerName} - ${order.customerEmail}</p>
                <p>💰 ${order.total} EGP</p>
            </div>
        `).join('');
    }

    // Filter products
    filterProducts() {
        const search = document.getElementById('search-products').value.toLowerCase();
        const sort = document.getElementById('sort-products').value;

        let filtered = this.products.filter(product => 
            product.productName.toLowerCase().includes(search)
        );

        if (sort === 'price-low') {
            filtered.sort((a, b) => a.price - b.price);
        } else if (sort === 'price-high') {
            filtered.sort((a, b) => b.price - a.price);
        } else if (sort === 'sales') {
            filtered.sort((a, b) => b.sales - a.sales);
        } else {
            filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }

        const grid = document.getElementById('products-grid');
        grid.innerHTML = filtered.map(product => `
            <div class="product-card">
                <div class="product-card-image" style="background: #333;">📦</div>
                <div class="product-card-content">
                    <div class="product-card-title">${product.productName}</div>
                    <div class="product-card-price">${product.price} EGP</div>
                    <div class="product-card-stats">
                        <span>📦 ${product.stock} متوفر</span>
                        <span>📊 ${product.sales} مبيعة</span>
                    </div>
                    <div class="product-card-actions">
                        <button class="btn-edit">✎ تعديل</button>
                        <button class="btn-delete">🗑 حذف</button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    // Delete product
    deleteProduct(productId) {
        if (!confirm('هل تريد حذف هذا المنتج؟')) return;

        this.products = this.products.filter(p => p.id !== productId);
        localStorage.setItem(`seller_products_${this.userEmail}`, JSON.stringify(this.products));
        this.displayProducts();

        const count = parseInt(localStorage.getItem(`products_${this.userEmail}`) || '0') - 1;
        localStorage.setItem(`products_${this.userEmail}`, Math.max(0, count).toString());
        document.getElementById('products-count').textContent = Math.max(0, count);
    }

    // Edit product
    editProduct(productId) {
        alert('ميزة التعديل قريباً');
    }

    // Get status label
    getStatusLabel(status) {
        const labels = {
            'pending': '⏳ قيد الانتظار',
            'confirmed': '✓ مؤكد',
            'shipped': '🚚 في الطريق',
            'delivered': '✓ تم التسليم'
        };
        return labels[status] || status;
    }

    // Show status message
    showStatus(elementId, message, type) {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = message;
            element.className = `form-status ${type}`;
            element.style.display = 'block';

            if (type === 'success') {
                setTimeout(() => {
                    element.style.display = 'none';
                }, 3000);
            }
        }
    }

    // Show field error
    showFieldError(fieldName, message) {
        const field = document.querySelector(`[name="${fieldName}"]`);
        if (field) {
            const group = field.closest('.form-group');
            if (group) {
                group.classList.add('error');
                const error = group.querySelector('.error-message');
                if (error) error.textContent = message;
            }
        }

        // For images error
        const errorElement = document.getElementById(fieldName);
        if (errorElement && fieldName === 'images-error') {
            errorElement.textContent = message;
            errorElement.style.display = 'block';
        }
    }

    // Clear field error
    clearFieldError(fieldName) {
        const field = document.querySelector(`[name="${fieldName}"]`);
        if (field) {
            const group = field.closest('.form-group');
            if (group) {
                group.classList.remove('error');
                const error = group.querySelector('.error-message');
                if (error) error.textContent = '';
            }
        }
    }

    // Logout
    logout() {
        if (confirm('هل تريد تسجيل الخروج؟')) {
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('userEmail');
            localStorage.removeItem('userFullName');
            window.location.href = '../index.html';
        }
    }
}

// Initialize when DOM is ready
let productsManager;
document.addEventListener('DOMContentLoaded', () => {
    productsManager = new ProductsManager();
});
