// Sample product data (same as main)
const products = [
    { id: 1, name: 'قميص رجالي', category: 'ملابس', price: 50, rating: 4.5, image: '../images/shirt.jpg', description: 'قميص مريح وأنيق.' },
    { id: 2, name: 'هاتف ذكي', category: 'إلكترونيات', price: 500, rating: 4.8, image: '../images/phone.jpg', description: 'هاتف ذكي بمواصفات عالية.' },
    { id: 3, name: 'كريم وجه', category: 'جمال', price: 30, rating: 4.2, image: '../images/cream.jpg', description: 'كريم للبشرة الجافة.' },
    { id: 4, name: 'كرة قدم', category: 'رياضة', price: 20, rating: 4.0, image: '../images/ball.jpg', description: 'كرة قدم عالية الجودة.' },
];

let cart = JSON.parse(localStorage.getItem('cart')) || [];
let reviews = JSON.parse(localStorage.getItem('reviews')) || {};

// Get product ID from URL
const urlParams = new URLSearchParams(window.location.search);
const productId = parseInt(urlParams.get('id'));
const product = products.find(p => p.id === productId);

// Display product details
function displayProduct() {
    const detailsDiv = document.getElementById('product-details');
    detailsDiv.innerHTML = `
        <div class="product-detail">
            <img src="${product.image}" alt="${product.name}">
            <div>
                <h2>${product.name}</h2>
                <p>${product.description}</p>
                <p class="price">${product.price} جنيه مصري</p>
                <p class="rating">⭐ ${product.rating}</p>
                <button onclick="addToCart(${product.id})">أضف إلى العربة</button>
            </div>
        </div>
    `;
}

// Display similar products
function displaySimilar() {
    const similar = products.filter(p => p.category === product.category && p.id !== product.id);
    const grid = document.getElementById('similar-grid');
    grid.innerHTML = '';
    similar.forEach(p => {
        const productDiv = document.createElement('div');
        productDiv.className = 'product';
        productDiv.innerHTML = `
            <img src="${p.image}" alt="${p.name}">
            <h3>${p.name}</h3>
            <p>${p.description}</p>
            <p class="price">${p.price} جنيه مصري</p>
            <p class="rating">⭐ ${p.rating}</p>
            <button onclick="viewProduct(${p.id})">عرض التفاصيل</button>
        `;
        grid.appendChild(productDiv);
    });
}

// Display reviews
function displayReviews() {
    const reviewsList = document.getElementById('reviews-list');
    reviewsList.innerHTML = '';
    if (reviews[productId]) {
        reviews[productId].forEach(review => {
            const reviewDiv = document.createElement('div');
            reviewDiv.className = 'review';
            reviewDiv.innerHTML = `
                <h4>${review.name}</h4>
                <p>⭐ ${review.rating}</p>
                <p>${review.text}</p>
            `;
            reviewsList.appendChild(reviewDiv);
        });
    }
}

// Add review
document.getElementById('review-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const name = document.getElementById('reviewer-name').value;
    const text = document.getElementById('review-text').value;
    const rating = document.getElementById('review-rating').value;
    if (!reviews[productId]) reviews[productId] = [];
    reviews[productId].push({ name, text, rating });
    localStorage.setItem('reviews', JSON.stringify(reviews));
    displayReviews();
    this.reset();
});

// Add to cart
function addToCart(id) {
    const product = products.find(p => p.id === id);
    cart.push(product);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    alert('تم إضافة المنتج إلى العربة!');
}

// Update cart count
function updateCartCount() {
    document.getElementById('cart-count').textContent = cart.length;
}

// View product
function viewProduct(id) {
    window.location.href = `product.html?id=${id}`;
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    if (product) {
        displayProduct();
        displaySimilar();
        displayReviews();
        updateCartCount();
    } else {
        document.getElementById('product-details').innerHTML = '<p>المنتج غير موجود.</p>';
    }
});