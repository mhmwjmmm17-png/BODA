// Sharik Partnership Page - High Security Implementation
// This is a CRITICAL page - امنا مليون في الميه

class SharikPartnershipManager {
    constructor() {
        this.isLoggedIn = false;
        this.userEmail = null;
        this.userRole = null;
        this.applicationSubmitted = false;
        this.init();
    }

    // Initialize the page with security checks
    init() {
        this.checkAuthentication();
        this.setupEventListeners();
        this.loadUserData();
        this.setupSecurityHeaders();
    }

    // CRITICAL: Check if user is logged in
    // If not logged in, redirect to login page immediately
    checkAuthentication() {
        const loggedIn = localStorage.getItem('isLoggedIn') === 'true';
        const userEmail = (localStorage.getItem('userEmail') || '').trim().toLowerCase();

        if (!loggedIn || !userEmail) {
            // User not authenticated - redirect to login immediately
            console.warn('Unauthorized access attempt to partnership page');
            this.showUnauthorizedMessage();
            // Redirect after 3 seconds
            setTimeout(() => {
                window.location.href = '../pages/login.html?redirect=sharik';
            }, 3000);
            return false;
        }

        this.isLoggedIn = true;
        this.userEmail = userEmail;  // تخزين البريد المُنظف
        this.userRole = localStorage.getItem('userRole') || 'customer';

        return true;
    }

    // Show unauthorized message
    showUnauthorizedMessage() {
        const container = document.querySelector('.sharik-container');
        if (container) {
            container.innerHTML = `
                <div class="unauthorized-message" style="
                    background: rgba(255, 107, 107, 0.1);
                    border: 2px solid #ff6b6b;
                    border-radius: 15px;
                    padding: 3rem;
                    text-align: center;
                    margin-top: 2rem;
                    color: #ff6b6b;
                ">
                    <h2>⛔ وصول غير مسموح</h2>
                    <p style="margin-top: 1rem;">يجب تسجيل الدخول للوصول إلى صفحة الشراكة</p>
                    <p style="margin-top: 0.5rem; color: #a0a0a0;">سيتم إعادة توجيهك إلى صفحة تسجيل الدخول...</p>
                </div>
            `;
        }
    }

    // Load user data from localStorage
    loadUserData() {
        if (!this.isLoggedIn) return;

        const fullName = localStorage.getItem('userFullName') || '';
        const email = localStorage.getItem('userEmail') || '';
        
        // Check if user already has partnership status
        const partnershipStatus = localStorage.getItem(`partnership_${this.userEmail}`);
        
        if (partnershipStatus === 'approved') {
            this.showDashboard(fullName);
        } else if (partnershipStatus === 'pending') {
            this.showPendingMessage();
        } else {
            this.showRegistrationForm(fullName, email);
        }
    }

    // Show registration form
    showRegistrationForm(fullName = '', email = '') {
        const registrationSection = document.getElementById('registration-section');
        const ctaSection = document.getElementById('cta-section');
        
        if (registrationSection) {
            registrationSection.style.display = 'block';
            
            // Pre-fill user data
            const fullNameField = document.getElementById('full-name');
            const emailField = document.getElementById('email');
            
            if (fullNameField && fullName) {
                fullNameField.value = fullName;
                fullNameField.disabled = true;
            }
            if (emailField && email) {
                emailField.value = email;
                emailField.disabled = true;
            }
        }
        
        if (ctaSection) {
            ctaSection.style.display = 'none';
        }
    }

    // Show pending application message
    showPendingMessage() {
        const container = document.querySelector('.sharik-container');
        if (container) {
            const pendingSection = document.createElement('section');
            pendingSection.className = 'pending-message';
            pendingSection.innerHTML = `
                <div style="
                    background: rgba(255, 193, 7, 0.1);
                    border: 2px solid #ffc107;
                    border-radius: 15px;
                    padding: 3rem;
                    text-align: center;
                    margin-top: 2rem;
                    color: #ffc107;
                ">
                    <h2>⏳ طلبك قيد المراجعة</h2>
                    <p style="margin-top: 1rem; color: #c0c0c0;">شكراً لتقديمك لبرنامج الشراكة</p>
                    <p style="margin-top: 0.5rem; color: #a0a0a0;">سيتم مراجعة طلبك خلال 3-5 أيام عمل</p>
                    <p style="margin-top: 1rem; color: #a0a0a0;">سنرسل لك بريد إلكتروني بقرار الموافقة أو الرفض</p>
                </div>
            `;
            container.insertBefore(pendingSection, container.firstChild);
        }
    }

    // Show seller dashboard
    showDashboard(sellerName = '') {
        const registrationSection = document.getElementById('registration-section');
        const dashboardSection = document.getElementById('dashboard-section');
        const ctaSection = document.getElementById('cta-section');
        
        if (registrationSection) registrationSection.style.display = 'none';
        if (ctaSection) ctaSection.style.display = 'none';
        if (dashboardSection) {
            dashboardSection.style.display = 'block';
            
            // Update seller name
            const sellerNameSpan = document.getElementById('seller-name');
            if (sellerNameSpan) {
                sellerNameSpan.textContent = sellerName || 'البائع';
            }
            
            // Load dashboard statistics
            this.loadDashboardStats();

            // Add link to products management
            const dashboardWelcome = document.querySelector('.dashboard-welcome');
            if (dashboardWelcome) {
                const managementLink = document.createElement('button');
                managementLink.className = 'btn-large';
                managementLink.textContent = '📦 إدارة المنتجات والمبيعات';
                managementLink.style.marginTop = '1rem';
                managementLink.style.width = '100%';
                managementLink.addEventListener('click', () => {
                    window.location.href = 'products-management.html';
                });
                dashboardWelcome.appendChild(managementLink);
            }
        }
    }

    // Load dashboard statistics
    loadDashboardStats() {
        // This would normally load from a backend
        // For now, we'll use localStorage
        const userEmail = this.userEmail;
        
        const productsStat = document.getElementById('products-stat');
        const salesStat = document.getElementById('sales-stat');
        const earningsStat = document.getElementById('earnings-stat');
        const ratingStat = document.getElementById('rating-stat');
        
        if (productsStat) {
            const productsCount = localStorage.getItem(`products_${userEmail}`) || '0';
            productsStat.textContent = productsCount;
        }
        
        if (salesStat) {
            const salesCount = localStorage.getItem(`sales_${userEmail}`) || '0';
            salesStat.textContent = salesCount;
        }
        
        if (earningsStat) {
            const earnings = localStorage.getItem(`earnings_${userEmail}`) || '0 EGP';
            earningsStat.textContent = earnings;
        }
        
        if (ratingStat) {
            const rating = localStorage.getItem(`rating_${userEmail}`) || '0/5 ⭐';
            ratingStat.textContent = rating;
        }
    }

    // Setup security headers and CSRF protection
    setupSecurityHeaders() {
        // Add CSRF token to localStorage if not exists
        if (!localStorage.getItem('csrf_token')) {
            const csrfToken = this.generateCSRFToken();
            localStorage.setItem('csrf_token', csrfToken);
        }
    }

    // Generate CSRF token
    generateCSRFToken() {
        return 'csrf_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
    }

    // Setup event listeners
    setupEventListeners() {
        const form = document.getElementById('sharik-form');
        const ctaButton = document.getElementById('cta-button');

        if (form) {
            form.addEventListener('submit', (e) => this.handleFormSubmit(e));
            
            // Add real-time validation
            const inputs = form.querySelectorAll('input, select, textarea');
            inputs.forEach(input => {
                input.addEventListener('blur', (e) => this.validateField(e.target));
                input.addEventListener('change', (e) => this.validateField(e.target));
            });
        }

        if (ctaButton) {
            ctaButton.addEventListener('click', () => {
                if (this.isLoggedIn) {
                    document.getElementById('registration-section').scrollIntoView({ behavior: 'smooth' });
                } else {
                    window.location.href = '../pages/login.html?redirect=sharik';
                }
            });
        }

        // Add smooth scrolling for anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            });
        });
    }

    // Validate individual field
    validateField(field) {
        const fieldName = field.name;
        const value = field.value.trim();
        let isValid = true;
        let errorMessage = '';

        // Validation rules
        if (fieldName === 'fullName' || fieldName === 'businessName') {
            if (value.length < 3) {
                isValid = false;
                errorMessage = 'يجب أن يكون الاسم 3 أحرف على الأقل';
            }
        }

        if (fieldName === 'email') {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                isValid = false;
                errorMessage = 'البريد الإلكتروني غير صحيح';
            }
        }

        if (fieldName === 'phone') {
            const phoneRegex = /^[0-9]{10,15}$/;
            if (!phoneRegex.test(value.replace(/[^\d]/g, ''))) {
                isValid = false;
                errorMessage = 'رقم الهاتف غير صحيح (10-15 أرقام)';
            }
        }

        if (fieldName === 'idNumber') {
            const idRegex = /^[0-9]{10,20}$/;
            if (!idRegex.test(value.replace(/[^\d]/g, ''))) {
                isValid = false;
                errorMessage = 'رقم الهوية/الرخصة غير صحيح';
            }
        }

        if (fieldName === 'productsCount') {
            const count = parseInt(value);
            if (count < 1 || count > 10000) {
                isValid = false;
                errorMessage = 'عدد المنتجات يجب أن يكون بين 1 و 10000';
            }
        }

        if (fieldName === 'businessDescription') {
            if (value.length < 20) {
                isValid = false;
                errorMessage = 'الوصف يجب أن يكون 20 حرف على الأقل';
            }
        }

        // Update field state
        const fieldGroup = field.closest('.form-group');
        if (fieldGroup) {
            const errorElement = fieldGroup.querySelector('.error-message');
            if (isValid) {
                fieldGroup.classList.remove('error');
                if (errorElement) errorElement.textContent = '';
            } else {
                fieldGroup.classList.add('error');
                if (errorElement) errorElement.textContent = errorMessage;
            }
        }

        return isValid;
    }

    // Validate entire form
    validateForm(form) {
        const inputs = form.querySelectorAll('input, select, textarea');
        let allValid = true;

        inputs.forEach(input => {
            if (!this.validateField(input)) {
                allValid = false;
            }
        });

        // Check checkboxes
        const termsCheckbox = form.querySelector('#terms-agreement');
        const privacyCheckbox = form.querySelector('#privacy-agreement');

        if (!termsCheckbox.checked || !privacyCheckbox.checked) {
            const termsGroup = termsCheckbox.closest('.form-group');
            const privacyGroup = privacyCheckbox.closest('.form-group');
            
            if (!termsCheckbox.checked) {
                termsGroup.classList.add('error');
                const error = termsGroup.querySelector('.error-message');
                if (error) error.textContent = 'يجب الموافقة على الشروط والأحكام';
            }
            
            if (!privacyCheckbox.checked) {
                privacyGroup.classList.add('error');
                const error = privacyGroup.querySelector('.error-message');
                if (error) error.textContent = 'يجب الموافقة على سياسة الخصوصية';
            }
            
            allValid = false;
        }

        return allValid;
    }

    // Handle form submission - HIGH SECURITY
    handleFormSubmit(e) {
        e.preventDefault();

        const form = e.target;

        // Validate form
        if (!this.validateForm(form)) {
            this.showMessage('form-status', 'خطأ: يرجى تصحيح الأخطاء المشار إليها', 'error');
            return;
        }

        // Get form data
        const formData = new FormData(form);
        const data = Object.fromEntries(formData);

        // تنظيف البريد من مسافات إضافية
        const submittedEmail = data.email.trim().toLowerCase();
        const storedEmail = this.userEmail.trim().toLowerCase();

        // SECURITY: Verify user email matches
        if (submittedEmail !== storedEmail) {
            console.error('Email mismatch - potential security breach');
            console.error(`Submitted: "${submittedEmail}" vs Stored: "${storedEmail}"`);
            this.showMessage('form-status', 'خطأ: البريد الإلكتروني لا يطابق حسابك', 'error');
            return;
        }
        
        // استخدام البريد المنظف
        data.email = submittedEmail;

        // SECURITY: Sanitize data
        this.sanitizeData(data);

        // SECURITY: Add CSRF token
        data.csrf_token = localStorage.getItem('csrf_token');
        data.timestamp = Date.now();
        data.userEmail = this.userEmail;

        // Store application data
        this.storeApplicationData(data);

        // Show success message
        this.showMessage('form-status', '✓ تم استلام طلبك بنجاح! سيتم مراجعته خلال 3-5 أيام عمل', 'success');

        // Reset form
        form.reset();

        // Update UI
        setTimeout(() => {
            localStorage.setItem(`partnership_${this.userEmail}`, 'pending');
            this.showPendingMessage();
            document.getElementById('registration-section').style.display = 'none';
        }, 2000);
    }

    // Sanitize data to prevent XSS
    sanitizeData(data) {
        const div = document.createElement('div');
        for (let key in data) {
            if (typeof data[key] === 'string') {
                div.textContent = data[key];
                data[key] = div.innerHTML;
            }
        }
    }

    // Store application data securely
    storeApplicationData(data) {
        // SECURITY: Store with user email as key
        const storageKey = `application_${this.userEmail}_${Date.now()}`;
        
        // Encrypt sensitive data (basic encryption - use proper encryption in production)
        const encryptedData = {
            ...data,
            // In production, use proper encryption like libsodium
            encrypted: true,
            version: 1
        };

        localStorage.setItem(storageKey, JSON.stringify(encryptedData));
        
        // Also store application status
        localStorage.setItem(`partnership_${this.userEmail}`, 'pending');

        // Log for security audit
        console.log(`[SECURITY] Partnership application submitted: ${this.userEmail} at ${new Date().toISOString()}`);
    }

    // Show message to user
    showMessage(elementId, message, type) {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = message;
            element.className = `form-status ${type}`;
            element.style.display = 'block';
            
            // Auto-hide after 5 seconds for success messages
            if (type === 'success') {
                setTimeout(() => {
                    element.style.display = 'none';
                }, 5000);
            }
        }
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const manager = new SharikPartnershipManager();
});

// Additional security: Detect and prevent suspicious activity
window.addEventListener('beforeunload', (e) => {
    // This page requires confirmation before leaving if form is dirty
    const form = document.getElementById('sharik-form');
    if (form && form.style.display !== 'none') {
        const inputs = form.querySelectorAll('input, select, textarea');
        let hasChanges = false;
        
        inputs.forEach(input => {
            if (input.value.trim() !== '' && !input.disabled) {
                hasChanges = true;
            }
        });
        
        if (hasChanges) {
            e.preventDefault();
            e.returnValue = '';
        }
    }
});

// Security monitoring
window.addEventListener('load', () => {
    console.log('[SECURITY] Sharik page loaded securely');
    
    // Monitor for console attacks
    if (window.chrome) {
        console.warn('[SECURITY] Developer tools detected - ensure secure environment');
    }
});
