let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Display cart items
function displayCart() {
    const cartItems = document.getElementById('cart-items');
    cartItems.innerHTML = '';
    let total = 0;
    cart.forEach((item, index) => {
        total += item.price;
        const itemDiv = document.createElement('div');
        itemDiv.className = 'cart-item';
        itemDiv.innerHTML = `
            <img src="${item.image}" alt="${item.name}" style="width: 100px;">
            <div>
                <h3>${item.name}</h3>
                <p>${item.price} جنيه مصري</p>
            </div>
            <button onclick="removeFromCart(${index})">إزالة</button>
        `;
        cartItems.appendChild(itemDiv);
    });
    document.getElementById('total').textContent = total;
    updateCartCount();
}

// Remove from cart
function removeFromCart(index) {
    cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(cart));
    displayCart();
}

// Checkout
function checkout() {
    if (cart.length > 0) {
        window.location.href = 'checkout.html';
    } else {
        alert('العربة فارغة!');
    }
}

// Update cart count
function updateCartCount() {
    document.getElementById('cart-count').textContent = cart.length;
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    displayCart();
});