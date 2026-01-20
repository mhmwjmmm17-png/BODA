// Login/Register System with Partnership Support

document.addEventListener('DOMContentLoaded', function() {
    // Handle Login Form
    const loginForm = document.getElementById('login');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    // Handle Register Form
    const registerForm = document.getElementById('register');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }

    // Update cart count
    updateCartCount();

    // Check for redirect parameter (from partnership page)
    checkRedirectParameter();
});

/**
 * Handle login form submission
 */
function handleLogin(e) {
    e.preventDefault();

    let email = document.querySelector('#login input[type="email"]').value.trim().toLowerCase();
    const password = document.querySelector('#login input[type="password"]').value;

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        alert('البريد الإلكتروني غير صحيح');
        return;
    }

    // Store user login info (with cleaned email)
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('userEmail', email);
    localStorage.setItem('userFullName', extractNameFromEmail(email));
    localStorage.setItem('userRole', 'customer');
    localStorage.setItem('loginDate', new Date().toISOString());

    // Log security event
    console.log(`[LOGIN] User logged in: ${email} at ${new Date().toISOString()}`);

    // Show success message
    alert('تم تسجيل الدخول بنجاح!');

    // Check for redirect parameter
    const params = new URLSearchParams(window.location.search);
    const redirectPage = params.get('redirect');

    if (redirectPage === 'sharik') {
        // Redirect to partnership page
        window.location.href = 'sharik.html';
    } else {
        // Redirect to home or dashboard
        window.location.href = '../index.html';
    }
}

/**
 * Handle register form submission
 */
function handleRegister(e) {
    e.preventDefault();

    const fullName = document.querySelector('#register input[type="text"]').value.trim();
    let email = document.querySelector('#register input[type="email"]').value.trim().toLowerCase();
    const phone = document.querySelector('#register input[type="tel"]').value.trim();
    const password = document.querySelector('#register input[type="password"]').value;

    // Validation
    if (fullName.length < 3) {
        alert('الاسم الكامل يجب أن يكون 3 أحرف على الأقل');
        return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        alert('البريد الإلكتروني غير صحيح');
        return;
    }

    const phoneRegex = /^[0-9]{10,15}$/;
    if (!phoneRegex.test(phone.replace(/[^\d]/g, ''))) {
        alert('رقم الهاتف غير صحيح (10-15 أرقام)');
        return;
    }

    if (password.length < 6) {
        alert('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
        return;
    }

    // Check if email already registered (with cleaned email)
    const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    if (registeredUsers.some(user => user.email.toLowerCase() === email)) {
        alert('هذا البريد الإلكتروني مسجل بالفعل');
        return;
    }

    // Store user registration info (with cleaned email)
    const newUser = {
        fullName: fullName,
        email: email,
        phone: phone,
        registrationDate: new Date().toISOString(),
        role: 'customer'
    };

    registeredUsers.push(newUser);
    localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers));

    // Auto-login after registration (with cleaned email)
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('userEmail', email);
    localStorage.setItem('userFullName', fullName);
    localStorage.setItem('userRole', 'customer');
    localStorage.setItem('loginDate', new Date().toISOString());

    // Log security event
    console.log(`[REGISTER] User registered: ${email} at ${new Date().toISOString()}`);

    // Show success message
    alert('تم التسجيل بنجاح!');

    // Redirect to home
    window.location.href = '../index.html';
}

/**
 * Extract name from email (simple heuristic)
 */
function extractNameFromEmail(email) {
    const name = email.split('@')[0];
    return name.replace(/[._-]/g, ' ');
}

/**
 * Update cart count display
 */
function updateCartCount() {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const cartCountElement = document.getElementById('cart-count');
    if (cartCountElement) {
        cartCountElement.textContent = cart.length;
    }
}

/**
 * Check for redirect parameter from partnership page
 */
function checkRedirectParameter() {
    const params = new URLSearchParams(window.location.search);
    const redirectPage = params.get('redirect');

    if (redirectPage === 'sharik') {
        // Show message about redirecting to partnership
        const message = document.createElement('div');
        message.style.cssText = `
            background: rgba(0, 212, 255, 0.1);
            border: 1px solid #00d4ff;
            padding: 1rem;
            border-radius: 8px;
            text-align: center;
            margin-bottom: 1rem;
            color: #00d4ff;
        `;
        message.textContent = 'بعد تسجيل الدخول، ستنتقل إلى صفحة الشراكة';

        const loginContainer = document.querySelector('.login-container');
        if (loginContainer) {
            loginContainer.insertBefore(message, loginContainer.firstChild);
        }
    }
}

/**
 * Logout user
 */
function logout() {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userFullName');
    localStorage.removeItem('userRole');
    localStorage.removeItem('loginDate');

    console.log('[LOGOUT] User logged out at ' + new Date().toISOString());

    window.location.href = '../pages/login.html';
}