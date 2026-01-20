// ========== SHOPPING CART FUNCTIONS ==========

/**
 * Get cart from localStorage
 */
function getCart() {
    const cart = localStorage.getItem('cart');
    return cart ? JSON.parse(cart) : [];
}

/**
 * Save cart to localStorage and update UI
 */
function saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
}

// ========== WISHLIST FUNCTIONS ==========

/**
 * Get wishlist from localStorage
 */
function getWishlist() {
    const wishlist = localStorage.getItem('wishlist');
    return wishlist ? JSON.parse(wishlist) : [];
}

/**
 * Save wishlist to localStorage
 */
function saveWishlist(wishlist) {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
}

/**
 * Add product to cart
 */
function addToCart(product) {
    const cart = getCart();
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        product.quantity = 1;
        cart.push(product);
    }
    
    saveCart(cart);
    showNotification('تم إضافة المنتج إلى العربة بنجاح! ✓');
}

/**
 * Remove product from cart
 */
function removeFromCart(productId) {
    let cart = getCart();
    cart = cart.filter(item => item.id !== productId);
    saveCart(cart);
    displayCart(); // Refresh cart display
}

/**
 * Update product quantity in cart
 */
function updateQuantity(productId, newQuantity) {
    let cart = getCart();
    const item = cart.find(item => item.id === productId);
    
    if (item) {
        newQuantity = parseInt(newQuantity);
        if (newQuantity <= 0) {
            removeFromCart(productId);
        } else {
            item.quantity = newQuantity;
            saveCart(cart);
            updateTotals(); // Recalculate totals
        }
    }
}

/**
 * Update cart count in header
 */
function updateCartCount() {
    const cart = getCart();
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    
    // Update old style cart count (for backward compatibility)
    const cartCountElement = document.getElementById('cart-count');
    if (cartCountElement) {
        cartCountElement.textContent = count;
    }
    
    // Update new style nav cart count
    const navCartCount = document.getElementById('nav-cart-count');
    if (navCartCount) {
        navCartCount.textContent = count;
        // Update class for styling (pulse animation only when count changes)
        if (count > 0) {
            navCartCount.classList.remove('nav-cart-0');
        } else {
            navCartCount.classList.add('nav-cart-0');
        }
    }
}

/**
 * Calculate total with tax and shipping
 */
function calculateTotal() {
    const cart = getCart();
    let subtotal = 0;
    
    cart.forEach(item => {
        subtotal += item.price * item.quantity;
    });
    
    const tax = subtotal * 0.15; // 15% tax
    const shipping = cart.length > 0 ? 50 : 0; // 50 SAR shipping
    const total = subtotal + tax + shipping;
    
    return {
        subtotal: subtotal.toFixed(2),
        tax: tax.toFixed(2),
        shipping: shipping,
        total: total.toFixed(2)
    };
}

/**
 * Display cart items in cart page
 */
function displayCart() {
    const cart = getCart();
    const cartItemsContainer = document.getElementById('cart-items');
    
    if (!cartItemsContainer) return; // Not on cart page
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart">
                <div class="empty-cart-icon">🛒</div>
                <div class="empty-cart-text">سلتك فارغة</div>
                <a href="index.html" class="empty-cart-btn">العودة للتسوق</a>
            </div>
        `;
        updateTotals();
        return;
    }
    
    cartItemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item" data-id="${item.id}">
            <div class="cart-item-image">
                <img src="../${item.image}" alt="${item.name}">
            </div>
            <div class="cart-item-details">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">${item.price} جنيه مصري</div>
                <div class="cart-item-quantity">
                    <label>الكمية:</label>
                    <input type="number" value="${item.quantity}" min="1" onchange="updateQuantity(${item.id}, this.value)">
                </div>
                <div class="cart-item-subtotal">
                    الإجمالي: <strong>${(item.price * item.quantity).toFixed(2)}</strong> جنيه مصري
                </div>
                <button class="cart-item-remove" onclick="removeFromCart(${item.id})">❌ حذف من العربة</button>
            </div>
        </div>
    `).join('');
    
    updateTotals();
}

/**
 * Update totals display on cart page
 */
function updateTotals() {
    const totals = calculateTotal();
    const itemCountElement = document.getElementById('total-items');
    const subtotalElement = document.getElementById('subtotal');
    const taxElement = document.getElementById('tax');
    const shippingElement = document.getElementById('shipping');
    const totalPriceElement = document.getElementById('total-price');
    
    if (itemCountElement) {
        itemCountElement.textContent = getCart().reduce((sum, item) => sum + item.quantity, 0);
    }
    if (subtotalElement) {
        subtotalElement.textContent = totals.subtotal + ' جنيه مصري';
    }
    if (taxElement) {
        taxElement.textContent = totals.tax + ' جنيه مصري';
    }
    if (shippingElement) {
        shippingElement.textContent = totals.shipping + ' جنيه مصري';
    }
    if (totalPriceElement) {
        totalPriceElement.textContent = totals.total + ' جنيه مصري';
    }
}

/**
 * Show notification message
 */
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.textContent = message;

    let background, icon;
    switch(type) {
        case 'success':
            background = 'linear-gradient(135deg, #4CAF50, #45a049)';
            icon = '✓';
            break;
        case 'error':
            background = 'linear-gradient(135deg, #f44336, #d32f2f)';
            icon = '✕';
            break;
        case 'warning':
            background = 'linear-gradient(135deg, #ff9800, #f57c00)';
            icon = '⚠';
            break;
        case 'info':
            background = 'linear-gradient(135deg, #2196F3, #1976D2)';
            icon = 'ℹ';
            break;
        default:
            background = 'linear-gradient(135deg, #00d4ff, #00a8cc)';
            icon = '🛍️';
    }

    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${background};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
        font-weight: 600;
        font-size: 0.95rem;
        max-width: 90vw;
        width: auto;
        min-height: 48px;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        backdrop-filter: blur(5px);
        border: 1px solid rgba(255,255,255,0.2);
    `;

    // إضافة أيقونة
    const iconElement = document.createElement('span');
    iconElement.textContent = icon;
    iconElement.style.fontSize = '1.2rem';
    iconElement.style.flexShrink = '0';
    notification.insertBefore(iconElement, notification.firstChild);

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => notification.remove(), 300);
    }, 3500);
}

/**
 * Search products
 */
function searchProducts() {
    const searchQuery = document.getElementById('search')?.value?.toLowerCase();
    if (!searchQuery) {
        alert('الرجاء إدخال كلمة البحث');
        return;
    }
    console.log('البحث عن:', searchQuery);
    // سيتم تنفيذه لاحقاً عند إضافة قاعدة بيانات المنتجات
}

/**
 * Filter by category
 */
function filterByCategory(category) {
    window.location.href = 'pages/products.html?category=' + encodeURIComponent(category);
}

/**
 * Filter products on homepage by category
 */
function filterProducts(category) {
    const products = document.querySelectorAll('#product-grid .product-item');
    const buttons = document.querySelectorAll('.filter-btn');
    
    // Update active button
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // Filter products
    products.forEach(product => {
        const productCategory = product.getAttribute('data-category');
        if (category === 'all' || productCategory === category) {
            product.style.display = 'block';
        } else {
            product.style.display = 'none';
        }
    });
}

/**
 * Go to payment page
 */
function goToPayment() {
    const cart = getCart();
    if (cart.length === 0) {
        alert('السلة فارغة! أضف منتجات أولاً');
        return;
    }
    // التحقق من المسار الحالي للصفحة
    const currentPath = window.location.pathname;
    if (currentPath.includes('/pages/')) {
        // إذا كنا في مجلد pages، نستخدم المسار النسبي
        window.location.href = 'payment.html';
    } else {
        // إذا كنا في الجذر، نستخدم المسار الكامل
        window.location.href = 'pages/payment.html';
    }
}

/**
 * Initialize cart on page load
 */
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount(); // Update header cart count
    displayCart(); // Display cart if on cart page
});

// Add CSS animation styles to document if not already present
if (!document.getElementById('cart-animations-style')) {
    const style = document.createElement('style');
    style.id = 'cart-animations-style';
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(400px);
                opacity: 0;
            }
        }

        .empty-cart {
            text-align: center;
            padding: 60px 20px;
            color: #00d4ff;
            font-size: 18px;
        }

        .empty-cart-icon {
            font-size: 80px;
            margin-bottom: 20px;
        }

        .empty-cart-text {
            margin-bottom: 20px;
            font-weight: bold;
        }

        .empty-cart-btn {
            display: inline-block;
            padding: 10px 30px;
            background: linear-gradient(135deg, #00d4ff, #00a8cc);
            color: white;
            text-decoration: none;
            border-radius: 8px;
            margin-top: 20px;
            transition: all 0.3s ease;
        }

        .empty-cart-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 32px rgba(0, 212, 255, 0.3);
        }

        .cart-item-subtotal {
            color: #00d4ff;
            margin-top: 5px;
            font-size: 14px;
        }
    `;
    document.head.appendChild(style);
}

// ========== PRODUCTS DATABASE ==========

const productsDatabase = {
    // ملابس
    'shirt-001': {
        id: 'shirt-001',
        name: 'قميص رجالي كلاسيكي',
        category: 'ملابس',
        price: 89.99,
        originalPrice: 129.99,
        rating: 4.5,
        reviews: 145,
        image: 'https://via.placeholder.com/400x500?text=Shirt',
        images: [
            'https://via.placeholder.com/400x500?text=Shirt+1',
            'https://via.placeholder.com/400x500?text=Shirt+2',
            'https://via.placeholder.com/400x500?text=Shirt+3',
            'https://via.placeholder.com/400x500?text=Shirt+4'
        ],
        description: 'قميص رجالي فاخر مصنوع من القطن الطبيعي 100% بجودة عالية. يتميز بتصميم كلاسيكي أنيق يناسب جميع المناسبات. مريح وقابل للتنفس مع خياطة محكمة.',
        features: [
            'قطن طبيعي 100%',
            'مريح وقابل للتنفس',
            'خياطة محكمة',
            'متوفر بألوان متعددة',
            'سهل التنظيف والكي',
            'حماية من الأشعة فوق البنفسجية'
        ],
        reviews: [
            { name: 'أحمد محمد', rating: 5, date: '2024-01-02', text: 'منتج ممتاز جداً، جودة عالية وسعر مناسب' },
            { name: 'فاطمة علي', rating: 4, date: '2024-01-01', text: 'جيد جداً لكن الحجم أصغر قليلاً من المتوقع' }
        ]
    },
    'jeans-001': {
        id: 'jeans-001',
        name: 'بنطال جينز رجالي',
        category: 'ملابس',
        price: 149.99,
        originalPrice: 199.99,
        rating: 4.3,
        reviews: 98,
        image: 'https://via.placeholder.com/400x500?text=Jeans',
        images: [
            'https://via.placeholder.com/400x500?text=Jeans+1',
            'https://via.placeholder.com/400x500?text=Jeans+2',
            'https://via.placeholder.com/400x500?text=Jeans+3',
            'https://via.placeholder.com/400x500?text=Jeans+4'
        ],
        description: 'بنطال جينز عصري بأسلوب كاجوال مريح. مصنوع من الجينز الكثيف الذي يدوم طويلاً. يتميز بتصميم عصري وسحابة جودة عالية.',
        features: [
            'جينز كثيف الوزن',
            'تصميم عصري وكاجوال',
            'سحابة جودة عالية',
            'جيوب عملية',
            'متوفر بأحجام متعددة',
            'مريح وجميل'
        ],
        reviews: [
            { name: 'محمود حسن', rating: 5, date: '2024-01-02', text: 'جودة ممتازة والسعر مناسب جداً' },
            { name: 'سارة خالد', rating: 4, date: '2024-01-01', text: 'جميل وسهل لبس لكن احتاج غسيل قبل لبس' }
        ]
    },
    'tshirt-001': {
        id: 'tshirt-001',
        name: 'تيشيرت رياضي',
        category: 'ملابس',
        price: 34.99,
        originalPrice: 49.99,
        rating: 4.6,
        reviews: 256,
        image: 'https://via.placeholder.com/400x500?text=T-Shirt',
        images: [
            'https://via.placeholder.com/400x500?text=TShirt+1',
            'https://via.placeholder.com/400x500?text=TShirt+2',
            'https://via.placeholder.com/400x500?text=TShirt+3',
            'https://via.placeholder.com/400x500?text=TShirt+4'
        ],
        description: 'تيشيرت رياضي خفيف وسريع الجفاف. مصمم خصيصاً للأنشطة الرياضية واليومية. يوفر راحة قصوى مع تهوية ممتازة.',
        features: [
            'نسيج رياضي متقدم',
            'سريع الجفاف',
            'خفيف الوزن',
            'مضاد للعرق',
            'ألوان زاهية',
            'مناسب للرجال والنساء'
        ],
        reviews: [
            { name: 'علي رضا', rating: 5, date: '2024-01-02', text: 'أفضل تيشيرت رياضي اشتريته!' },
            { name: 'لينا محمد', rating: 4, date: '2024-01-01', text: 'جيد جداً ومريح للرياضة' }
        ]
    },

    // إلكترونيات
    'phone-001': {
        id: 'phone-001',
        name: 'هاتف ذكي 5G',
        category: 'إلكترونيات',
        price: 799.99,
        originalPrice: 999.99,
        rating: 4.7,
        reviews: 523,
        image: 'https://via.placeholder.com/400x500?text=Smartphone',
        images: [
            'https://via.placeholder.com/400x500?text=Phone+1',
            'https://via.placeholder.com/400x500?text=Phone+2',
            'https://via.placeholder.com/400x500?text=Phone+3',
            'https://via.placeholder.com/400x500?text=Phone+4'
        ],
        description: 'هاتف ذكي حديث بتقنية 5G سريعة. شاشة OLED بدقة عالية وكاميرا احترافية. يوفر أداء قوي مع بطارية تدوم طويلاً.',
        features: [
            'تقنية 5G',
            'شاشة OLED 6.7 بوصة',
            'كاميرا 48 ميجا بكسل',
            'معالج قوي جداً',
            'بطارية 5000 مللي أمبير',
            'الشحن السريع 65W'
        ],
        reviews: [
            { name: 'خالد إبراهيم', rating: 5, date: '2024-01-02', text: 'هاتف رائع جداً وسعر معقول!' },
            { name: 'نور علي', rating: 5, date: '2024-01-01', text: 'أفضل هاتف شريته حتى الآن' }
        ]
    },
    'laptop-001': {
        id: 'laptop-001',
        name: 'لابتوب احترافي',
        category: 'إلكترونيات',
        price: 1299.99,
        originalPrice: 1599.99,
        rating: 4.8,
        reviews: 412,
        image: 'https://via.placeholder.com/400x500?text=Laptop',
        images: [
            'https://via.placeholder.com/400x500?text=Laptop+1',
            'https://via.placeholder.com/400x500?text=Laptop+2',
            'https://via.placeholder.com/400x500?text=Laptop+3',
            'https://via.placeholder.com/400x500?text=Laptop+4'
        ],
        description: 'لابتوب احترافي خفيف وقوي. مصمم للعمل والإنتاجية العالية. يوفر أداء ممتاز مع بطارية تدوم 15 ساعة.',
        features: [
            'معالج Intel i7 الجيل الأحدث',
            'ذاكرة رام 16GB',
            'تخزين SSD 512GB',
            'شاشة 4K مرتيعة الدقة',
            'بطارية 15 ساعة',
            'وزن خفيف جداً 1.5 كجم'
        ],
        reviews: [
            { name: 'أنس محمود', rating: 5, date: '2024-01-02', text: 'لابتوب ممتاز وسريع جداً' },
            { name: 'ريم أحمد', rating: 5, date: '2024-01-01', text: 'مثالي للعمل والدراسة' }
        ]
    },
    'camera-001': {
        id: 'camera-001',
        name: 'كاميرا ديجيتال احترافية',
        category: 'إلكترونيات',
        price: 899.99,
        originalPrice: 1199.99,
        rating: 4.6,
        reviews: 287,
        image: 'https://via.placeholder.com/400x500?text=Camera',
        images: [
            'https://via.placeholder.com/400x500?text=Camera+1',
            'https://via.placeholder.com/400x500?text=Camera+2',
            'https://via.placeholder.com/400x500?text=Camera+3',
            'https://via.placeholder.com/400x500?text=Camera+4'
        ],
        description: 'كاميرا ديجيتال احترافية لالتقاط الصور والفيديوهات. تتميز بدقة عالية وعدسة احترافية. مناسبة للمصورين المحترفين والهواة.',
        features: [
            '45 ميجا بكسل',
            'تسجيل فيديو 4K',
            'عدسة احترافية',
            'شاشة LCD لمسية',
            'بطارية قوية',
            'متضمنة حقيبة وملحقات'
        ],
        reviews: [
            { name: 'محمد حسين', rating: 5, date: '2024-01-02', text: 'كاميرا احترافية بسعر رائع' },
            { name: 'جانين أحمد', rating: 4, date: '2024-01-01', text: 'جودة صور ممتازة' }
        ]
    },

    // جمال
    'skincare-001': {
        id: 'skincare-001',
        name: 'مجموعة العناية بالبشرة',
        category: 'جمال',
        price: 59.99,
        originalPrice: 89.99,
        rating: 4.4,
        reviews: 178,
        image: 'https://via.placeholder.com/400x500?text=Skincare',
        images: [
            'https://via.placeholder.com/400x500?text=Skincare+1',
            'https://via.placeholder.com/400x500?text=Skincare+2',
            'https://via.placeholder.com/400x500?text=Skincare+3',
            'https://via.placeholder.com/400x500?text=Skincare+4'
        ],
        description: 'مجموعة شاملة للعناية بالبشرة تضم 5 منتجات طبيعية. تحتوي على مكونات عضوية آمنة للبشرة الحساسة. تساعد في الترطيب والتنعيم الفوري.',
        features: [
            'مكونات طبيعية 100%',
            'مناسب للبشرة الحساسة',
            'بدون كيماويات ضارة',
            'نتائج مرئية بعد أسبوع',
            'ترطيب عميق',
            'تركيبة خفيفة'
        ],
        reviews: [
            { name: 'حنان محمد', rating: 5, date: '2024-01-02', text: 'منتج رائع وبشرتي احسنت كثير' },
            { name: 'دينا علي', rating: 4, date: '2024-01-01', text: 'جيد لكن احتاج أسبوعين لرؤية الفرق' }
        ]
    },
    'perfume-001': {
        id: 'perfume-001',
        name: 'عطر فاخر',
        category: 'جمال',
        price: 79.99,
        originalPrice: 119.99,
        rating: 4.7,
        reviews: 234,
        image: 'https://via.placeholder.com/400x500?text=Perfume',
        images: [
            'https://via.placeholder.com/400x500?text=Perfume+1',
            'https://via.placeholder.com/400x500?text=Perfume+2',
            'https://via.placeholder.com/400x500?text=Perfume+3',
            'https://via.placeholder.com/400x500?text=Perfume+4'
        ],
        description: 'عطر فاخر برائحة ساحرة وطويلة الأمد. مزيج متوازن من الروائح الشرقية والغربية. يدوم حتى 12 ساعة على الجلد.',
        features: [
            'رائحة فاخرة',
            'يدوم 12 ساعة',
            'زجاجة أنيقة',
            'مناسب للرجال والنساء',
            'مستوردة أصلية',
            'حجم 100 مل'
        ],
        reviews: [
            { name: 'نسرين أحمد', rating: 5, date: '2024-01-02', text: 'أفضل عطر شريته، رائحة جميلة' },
            { name: 'سارة محمود', rating: 5, date: '2024-01-01', text: 'رائحة راقية وثابتة' }
        ]
    },
    'makeup-001': {
        id: 'makeup-001',
        name: 'مجموعة مستحضرات التجميل',
        category: 'جمال',
        price: 49.99,
        originalPrice: 74.99,
        rating: 4.5,
        reviews: 312,
        image: 'https://via.placeholder.com/400x500?text=Makeup',
        images: [
            'https://via.placeholder.com/400x500?text=Makeup+1',
            'https://via.placeholder.com/400x500?text=Makeup+2',
            'https://via.placeholder.com/400x500?text=Makeup+3',
            'https://via.placeholder.com/400x500?text=Makeup+4'
        ],
        description: 'مجموعة شاملة من مستحضرات التجميل الماركة العالمية. تحتوي على أحمر شفاه، ظلال عيون، وأساس عالي الجودة. مثالية للاستخدام اليومي والمناسبات.',
        features: [
            '12 قطعة متنوعة',
            'ألوان متعددة',
            'ماركة عالمية',
            'قابلة للبقاء طويلاً',
            'لا تؤذي البشرة',
            'سعر مخفف'
        ],
        reviews: [
            { name: 'ميسون علي', rating: 5, date: '2024-01-02', text: 'مجموعة رائعة وسعر ممتاز' },
            { name: 'لينا محمد', rating: 4, date: '2024-01-01', text: 'ألوان جميلة لكن بعض المنتجات خفيفة' }
        ]
    },

    // رياضة
    'shoes-001': {
        id: 'shoes-001',
        name: 'حذاء رياضي احترافي',
        category: 'رياضة',
        price: 129.99,
        originalPrice: 179.99,
        rating: 4.6,
        reviews: 267,
        image: 'https://via.placeholder.com/400x500?text=Sports+Shoes',
        images: [
            'https://via.placeholder.com/400x500?text=Shoes+1',
            'https://via.placeholder.com/400x500?text=Shoes+2',
            'https://via.placeholder.com/400x500?text=Shoes+3',
            'https://via.placeholder.com/400x500?text=Shoes+4'
        ],
        description: 'حذاء رياضي احترافي بتقنية تقليل الصدمات. مصنوع من مواد عالية الجودة توفر الراحة والدعم. مناسب للجري والرياضات الأخرى.',
        features: [
            'تقنية تقليل الصدمات',
            'مادة شبك تهوية',
            'نعل قوي ومتين',
            'خفيف الوزن',
            'ألوان عصرية',
            'مناسب للأقدام الكبيرة والصغيرة'
        ],
        reviews: [
            { name: 'سامي حسن', rating: 5, date: '2024-01-02', text: 'حذاء رياضي ممتاز وراح جداً' },
            { name: 'عائشة أحمد', rating: 4, date: '2024-01-01', text: 'مريح للجري والمشي' }
        ]
    },
    'dumbbells-001': {
        id: 'dumbbells-001',
        name: 'مجموعة أوزان تمرين',
        category: 'رياضة',
        price: 89.99,
        originalPrice: 129.99,
        rating: 4.5,
        reviews: 145,
        image: 'https://via.placeholder.com/400x500?text=Dumbbells',
        images: [
            'https://via.placeholder.com/400x500?text=Dumbbells+1',
            'https://via.placeholder.com/400x500?text=Dumbbells+2',
            'https://via.placeholder.com/400x500?text=Dumbbells+3',
            'https://via.placeholder.com/400x500?text=Dumbbells+4'
        ],
        description: 'مجموعة أوزان تمرين احترافية مصنوعة من المعادن. تتضمن أوزان متعددة من 2 إلى 10 كجم. مثالية للتمارين المنزلية والجيم.',
        features: [
            '5 أزواج أوزان',
            'معادن عالية الجودة',
            'أوزان من 2-10 كجم',
            'متينة وآمنة',
            'سهلة التخزين',
            'ملائمة جداً للبيت'
        ],
        reviews: [
            { name: 'حمزة إبراهيم', rating: 5, date: '2024-01-02', text: 'أوزان ممتازة وسعر معقول' },
            { name: 'سلام محمد', rating: 4, date: '2024-01-01', text: 'جودة عالية وسهلة الاستخدام' }
        ]
    },
    'yoga-mat-001': {
        id: 'yoga-mat-001',
        name: 'حصيرة اليوجا',
        category: 'رياضة',
        price: 29.99,
        originalPrice: 44.99,
        rating: 4.7,
        reviews: 198,
        image: 'https://via.placeholder.com/400x500?text=Yoga+Mat',
        images: [
            'https://via.placeholder.com/400x500?text=Yoga+1',
            'https://via.placeholder.com/400x500?text=Yoga+2',
            'https://via.placeholder.com/400x500?text=Yoga+3',
            'https://via.placeholder.com/400x500?text=Yoga+4'
        ],
        description: 'حصيرة اليوجا المضادة للانزلاق. مصنوعة من مادة TPE صديقة للبيئة. توفر راحة ودعم لتمارين اليوجا والتمدد.',
        features: [
            'مادة TPE صديقة للبيئة',
            'مضادة للانزلاق',
            'سمك 6 مم',
            'خفيفة الوزن',
            'سهلة التنظيف',
            'ألوان متعددة'
        ],
        reviews: [
            { name: 'ياسمين علي', rating: 5, date: '2024-01-02', text: 'حصيرة يوجا رائعة وراحتها عالية' },
            { name: 'فرح محمد', rating: 5, date: '2024-01-01', text: 'ممتازة للتمارين المنزلية' }
        ]
    },

    // منزل
    'pillow-001': {
        id: 'pillow-001',
        name: 'وسادة شاطئ فاخرة',
        category: 'منزل',
        price: 39.99,
        originalPrice: 59.99,
        rating: 4.4,
        reviews: 89,
        image: 'https://via.placeholder.com/400x500?text=Pillow',
        images: [
            'https://via.placeholder.com/400x500?text=Pillow+1',
            'https://via.placeholder.com/400x500?text=Pillow+2',
            'https://via.placeholder.com/400x500?text=Pillow+3',
            'https://via.placeholder.com/400x500?text=Pillow+4'
        ],
        description: 'وسادة شاطئ فاخرة مصنوعة من مادة عازلة للحرارة. توفر راحة قصوى ودعم للعنق والرأس. مناسبة للنوم الصحي والمريح.',
        features: [
            'مادة عازلة للحرارة',
            'دعم طبي للعنق',
            'مادة قطنية ناعمة',
            'قابلة للغسيل',
            'حشوة هيبوالرجينيك',
            'مريحة جداً'
        ],
        reviews: [
            { name: 'فؤاد محمود', rating: 5, date: '2024-01-02', text: 'وسادة ممتازة، نومي أحسن' },
            { name: 'سلمى علي', rating: 4, date: '2024-01-01', text: 'مريحة وناعمة جداً' }
        ]
    },
    'lamp-001': {
        id: 'lamp-001',
        name: 'مصباح ذكي',
        category: 'منزل',
        price: 69.99,
        originalPrice: 99.99,
        rating: 4.6,
        reviews: 167,
        image: 'https://via.placeholder.com/400x500?text=Smart+Lamp',
        images: [
            'https://via.placeholder.com/400x500?text=Lamp+1',
            'https://via.placeholder.com/400x500?text=Lamp+2',
            'https://via.placeholder.com/400x500?text=Lamp+3',
            'https://via.placeholder.com/400x500?text=Lamp+4'
        ],
        description: 'مصباح ذكي قابل للتحكم عن بعد. يتميز بأضواء ملونة وقابلة للتعديل. يمكن التحكم فيه من الهاتف الذكي.',
        features: [
            'قابل للتحكم عن بعد',
            '16 مليون لون',
            'توفير الطاقة',
            'عمر طويل',
            'سهل التركيب',
            'متوافق مع أليكسا'
        ],
        reviews: [
            { name: 'عصام خالد', rating: 5, date: '2024-01-02', text: 'مصباح ذكي رائع وسهل الاستخدام' },
            { name: 'نهى محمد', rating: 4, date: '2024-01-01', text: 'جميل جداً والألوان رائعة' }
        ]
    },
    'curtains-001': {
        id: 'curtains-001',
        name: 'ستائر فاخرة',
        category: 'منزل',
        price: 84.99,
        originalPrice: 124.99,
        rating: 4.5,
        reviews: 132,
        image: 'https://via.placeholder.com/400x500?text=Curtains',
        images: [
            'https://via.placeholder.com/400x500?text=Curtains+1',
            'https://via.placeholder.com/400x500?text=Curtains+2',
            'https://via.placeholder.com/400x500?text=Curtains+3',
            'https://via.placeholder.com/400x500?text=Curtains+4'
        ],
        description: 'ستائر فاخرة مصنوعة من مادة سميكة عازلة للضوء والحرارة. متوفرة بألوان كلاسيكية وحديثة. تضيف لمسة جمالية لأي غرفة.',
        features: [
            'عازلة للضوء',
            'عازلة للحرارة',
            'مادة سميكة وقوية',
            'ألوان متعددة',
            'سهلة الغسيل',
            'تصاميم كلاسيكية وحديثة'
        ],
        reviews: [
            { name: 'حبيب أحمد', rating: 5, date: '2024-01-02', text: 'ستائر جميلة وجودة عالية' },
            { name: 'مريم علي', rating: 4, date: '2024-01-01', text: 'أنيقة وتعطي الخصوصية' }
        ]
    },

    // أطفال
    'toys-001': {
        id: 'toys-001',
        name: 'مجموعة ألعاب تعليمية',
        category: 'أطفال',
        price: 44.99,
        originalPrice: 69.99,
        rating: 4.8,
        reviews: 234,
        image: 'https://via.placeholder.com/400x500?text=Educational+Toys',
        images: [
            'https://via.placeholder.com/400x500?text=Toys+1',
            'https://via.placeholder.com/400x500?text=Toys+2',
            'https://via.placeholder.com/400x500?text=Toys+3',
            'https://via.placeholder.com/400x500?text=Toys+4'
        ],
        description: 'مجموعة ألعاب تعليمية آمنة للأطفال. تطور الذكاء والإبداع لدى الأطفال. مصنوعة من مواد آمنة وغير سامة.',
        features: [
            'آمنة للأطفال',
            'تعليمية وممتعة',
            'تطور الإبداع',
            'ألوان زاهية',
            'متينة وقوية',
            'مناسب للأطفال من 3 سنوات'
        ],
        reviews: [
            { name: 'أم محمد', rating: 5, date: '2024-01-02', text: 'ألعاب رائعة والأطفال يحبونها' },
            { name: 'أم علي', rating: 5, date: '2024-01-01', text: 'تعليمية وآمنة جداً' }
        ]
    },
    'clothes-kids-001': {
        id: 'clothes-kids-001',
        name: 'ملابس أطفال مريحة',
        category: 'أطفال',
        price: 24.99,
        originalPrice: 39.99,
        rating: 4.6,
        reviews: 189,
        image: 'https://via.placeholder.com/400x500?text=Kids+Clothes',
        images: [
            'https://via.placeholder.com/400x500?text=KidClothes+1',
            'https://via.placeholder.com/400x500?text=KidClothes+2',
            'https://via.placeholder.com/400x500?text=KidClothes+3',
            'https://via.placeholder.com/400x500?text=KidClothes+4'
        ],
        description: 'ملابس أطفال مريحة ومرنة. مصنوعة من قطن طبيعي 100% آمن على جلد الأطفال. متوفرة بأحجام وألوان متعددة.',
        features: [
            'قطن طبيعي 100%',
            'آمن على جلد الأطفال',
            'مريح ومرن',
            'متوفر بأحجام متعددة',
            'ألوان زاهية',
            'سهل التنظيف'
        ],
        reviews: [
            { name: 'نوال محمود', rating: 5, date: '2024-01-02', text: 'ملابس جميلة ومريحة للأطفال' },
            { name: 'دعاء علي', rating: 4, date: '2024-01-01', text: 'جودة عالية وسعر منخفض' }
        ]
    },
    'school-bag-001': {
        id: 'school-bag-001',
        name: 'حقيبة مدرسية ذكية',
        category: 'أطفال',
        price: 34.99,
        originalPrice: 54.99,
        rating: 4.7,
        reviews: 256,
        image: 'https://via.placeholder.com/400x500?text=School+Bag',
        images: [
            'https://via.placeholder.com/400x500?text=Bag+1',
            'https://via.placeholder.com/400x500?text=Bag+2',
            'https://via.placeholder.com/400x500?text=Bag+3',
            'https://via.placeholder.com/400x500?text=Bag+4'
        ],
        description: 'حقيبة مدرسية ذكية بتصميم حديث وعملي. تتميز بجيوب متعددة وكتف مريح. مصنوعة من مادة متين مقاومة للماء.',
        features: [
            'مقاومة للماء',
            'جيوب متعددة',
            'كتف مريح وقابل للتعديل',
            'تصميم عصري',
            'خفيفة الوزن',
            'متين جداً'
        ],
        reviews: [
            { name: 'أم أحمد', rating: 5, date: '2024-01-02', text: 'حقيبة رائعة والأطفال يفضلونها' },
            { name: 'أم سارة', rating: 5, date: '2024-01-01', text: 'متينة وتحمل جميع الكتب' }
        ]
    }
};

// ========== PRODUCT DETAIL FUNCTIONS ==========

/**
 * Navigate to product detail page
 */
function viewProduct(productId) {
    window.location.href = `pages/product.html?id=${productId}`;
}

/**
 * Toggle wishlist for a product
 */
function toggleWishlist(productId) {
    const product = productsDatabase[productId];
    if (!product) return;

    const wishlist = getWishlist();
    const existingItem = wishlist.find(item => item.id === productId);

    if (existingItem) {
        // إزالة من المفضلة
        const updatedWishlist = wishlist.filter(item => item.id !== productId);
        saveWishlist(updatedWishlist);
        showNotification(`تم إزالة "${product.name}" من المفضلة ❌`, 'warning');
    } else {
        // إضافة للمفضلة
        wishlist.push(product);
        saveWishlist(wishlist);
        showNotification(`تم إضافة "${product.name}" إلى المفضلة! ❤️`, 'success');
    }
}

/**
 * Remove product from wishlist
 */
function removeFromWishlist(productId) {
    let wishlist = getWishlist();
    wishlist = wishlist.filter(item => item.id !== productId);
    saveWishlist(wishlist);
    showNotification('تم إزالة المنتج من المفضلة ❌', 'warning');
}
function addToCart(product, quantity = 1) {
    const cart = getCart();
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        product.quantity = quantity;
        cart.push(product);
    }
    
    saveCart(cart);
    showNotification(`تم إضافة ${quantity} من "${product.name}" إلى العربة! ✓`, 'success');
}

// ========== PROMO IMAGE SLIDER ==========

/**
 * Auto-sliding promo images
 */
let promoImages = document.querySelectorAll('.promo-image');
let currentPromoIndex = 0;

function showNextPromoImage() {
    if (promoImages.length > 0) {
        promoImages[currentPromoIndex].classList.remove('active');
        currentPromoIndex = (currentPromoIndex + 1) % promoImages.length;
        promoImages[currentPromoIndex].classList.add('active');
    }
}

// Start the slider when page loads
document.addEventListener('DOMContentLoaded', function() {
    if (promoImages.length > 0) {
        promoImages[0].classList.add('active'); // Show first image initially
        setInterval(showNextPromoImage, 3000); // Change every 3 seconds
    }
});