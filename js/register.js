// Simple login/register simulation
document.getElementById('login').addEventListener('submit', function(e) {
    e.preventDefault();
    alert('تم تسجيل الدخول بنجاح!');
});

document.getElementById('register').addEventListener('submit', function(e) {
    e.preventDefault();
    alert('تم التسجيل بنجاح!');
});

// Update cart count
let cart = JSON.parse(localStorage.getItem('cart')) || [];
document.getElementById('cart-count').textContent = cart.length;