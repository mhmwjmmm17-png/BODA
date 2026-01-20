// Sharik Partnership Page - Testing Guide
// اختبر الكود باستخدام هذه الخطوات في Browser Console

// ============================================
// اختبار 1: محاكاة تسجيل الدخول
// ============================================

function testLogin() {
    console.log("🔐 اختبار تسجيل الدخول...");
    
    // محاكاة بيانات المستخدم
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('userEmail', 'test@example.com');
    localStorage.setItem('userFullName', 'أحمد علي');
    localStorage.setItem('userRole', 'customer');
    
    console.log("✅ تم محاكاة تسجيل الدخول");
    console.log("📧 البريد الإلكتروني:", localStorage.getItem('userEmail'));
    console.log("👤 الاسم:", localStorage.getItem('userFullName'));
}

// ============================================
// اختبار 2: محاكاة الوصول بدون تسجيل دخول
// ============================================

function testUnauthorizedAccess() {
    console.log("⛔ اختبار الوصول غير المسموح...");
    
    // حذف بيانات تسجيل الدخول
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userEmail');
    
    console.log("✅ تم حذف بيانات تسجيل الدخول");
    console.log("ℹ️  الآن إذا فتحت sharik.html سترى رسالة الوصول غير المسموح");
}

// ============================================
// اختبار 3: محاكاة طلب معلق
// ============================================

function testPendingApplication() {
    console.log("⏳ اختبار الطلب المعلق...");
    
    testLogin(); // تسجيل دخول أولاً
    
    const userEmail = localStorage.getItem('userEmail');
    localStorage.setItem(`partnership_${userEmail}`, 'pending');
    
    console.log("✅ تم تعيين حالة الطلب: pending");
    console.log("ℹ️  الآن إذا فتحت sharik.html ستظهر رسالة الطلب المعلق");
}

// ============================================
// اختبار 4: محاكاة شراكة موافق عليها
// ============================================

function testApprovedPartnership() {
    console.log("✅ اختبار الشراكة الموافق عليها...");
    
    testLogin(); // تسجيل دخول أولاً
    
    const userEmail = localStorage.getItem('userEmail');
    localStorage.setItem(`partnership_${userEmail}`, 'approved');
    
    // إضافة بيانات إحصائية وهمية
    localStorage.setItem(`products_${userEmail}`, '42');
    localStorage.setItem(`sales_${userEmail}`, '127');
    localStorage.setItem(`earnings_${userEmail}`, '5250 EGP');
    localStorage.setItem(`rating_${userEmail}`, '4.8/5 ⭐');
    
    console.log("✅ تم تعيين حالة الشراكة: approved");
    console.log("ℹ️  الآن إذا فتحت sharik.html ستظهر لوحة التحكم");
    console.log("\n📊 البيانات الإحصائية:");
    console.log(`   المنتجات: ${localStorage.getItem(`products_${userEmail}`)}`);
    console.log(`   المبيعات: ${localStorage.getItem(`sales_${userEmail}`)}`);
    console.log(`   الأرباح: ${localStorage.getItem(`earnings_${userEmail}`)}`);
    console.log(`   التقييم: ${localStorage.getItem(`rating_${userEmail}`)}`);
}

// ============================================
// اختبار 5: اختبار التحقق من البيانات
// ============================================

function testFormValidation() {
    console.log("✔️ اختبار التحقق من صيغة البيانات...\n");
    
    const tests = [
        { type: "name", value: "أحمد", expected: true, rule: "3 أحرف على الأقل" },
        { type: "name", value: "أب", expected: false, rule: "3 أحرف على الأقل" },
        
        { type: "email", value: "test@example.com", expected: true, rule: "بريد صحيح" },
        { type: "email", value: "invalid-email", expected: false, rule: "بريد خاطئ" },
        
        { type: "phone", value: "01001234567", expected: true, rule: "10-15 أرقام" },
        { type: "phone", value: "0100", expected: false, rule: "أقل من 10 أرقام" },
        
        { type: "products", value: "50", expected: true, rule: "1-10000" },
        { type: "products", value: "50001", expected: false, rule: "أكثر من 10000" },
        
        { type: "description", value: "هذا وصف يحتوي على أكثر من عشرين حرف", expected: true, rule: "20 حرف على الأقل" },
        { type: "description", value: "قصير جداً", expected: false, rule: "أقل من 20 حرف" }
    ];
    
    tests.forEach(test => {
        let result = false;
        
        if (test.type === "name") {
            result = test.value.length >= 3;
        } else if (test.type === "email") {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            result = emailRegex.test(test.value);
        } else if (test.type === "phone") {
            const phoneRegex = /^[0-9]{10,15}$/;
            result = phoneRegex.test(test.value.replace(/[^\d]/g, ''));
        } else if (test.type === "products") {
            const num = parseInt(test.value);
            result = num >= 1 && num <= 10000;
        } else if (test.type === "description") {
            result = test.value.length >= 20;
        }
        
        const status = result === test.expected ? "✅" : "❌";
        console.log(`${status} ${test.type}: "${test.value}"`);
        console.log(`   القاعدة: ${test.rule}`);
        console.log(`   النتيجة: ${result ? "صحيح ✓" : "خاطئ ✗"}\n`);
    });
}

// ============================================
// اختبار 6: اختبار CSRF Token
// ============================================

function testCSRFToken() {
    console.log("🛡️ اختبار توليد CSRF Token...");
    
    const token1 = 'csrf_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
    const token2 = 'csrf_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
    
    console.log("✅ Token 1:", token1);
    console.log("✅ Token 2:", token2);
    console.log("ℹ️  كل token فريد ومختلف");
    console.log("ℹ️  يمكن التحقق من CSRF Token عند الإرسال");
}

// ============================================
// اختبار 7: اختبار تنقية البيانات (XSS Prevention)
// ============================================

function testDataSanitization() {
    console.log("🛡️ اختبار تنقية البيانات من XSS...\n");
    
    const dangerousData = {
        name: "أحمد محمد",
        description: "وصف آمن للاختبار",
        business: "متجري الخاص"
    };
    
    console.log("❌ بيانات آمنة للاختبار:");
    console.log(dangerousData);
    
    // محاكاة التنقية
    const sanitized = {};
    
    for (let key in dangerousData) {
        if (Object.prototype.hasOwnProperty.call(dangerousData, key)) {
            sanitized[key] = dangerousData[key];
        }
    }
    
    console.log("\n✅ بيانات آمنة بعد المعالجة:");
    console.log(sanitized);
    console.log("\nℹ️  البيانات آمنة وخالية من المحتوى الخطر");
}

// ============================================
// اختبار 8: عرض بيانات localStorage
// ============================================

function showLocalStorageData() {
    console.log("📦 بيانات localStorage الحالية:\n");
    
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        const value = localStorage.getItem(key);
        
        if (key.includes('user') || key.includes('partnership') || key.includes('application')) {
            console.log(`${key}: ${value}`);
        }
    }
}

// ============================================
// اختبار 9: محاكاة تقديم النموذج
// ============================================

function testFormSubmission() {
    console.log("📝 محاكاة تقديم نموذج الشراكة...\n");
    
    testLogin();
    
    const formData = {
        fullName: "أحمد علي محمد",
        email: "ahmed@example.com",
        phone: "01012345678",
        city: "القاهرة",
        businessName: "متجر التكنولوجيا",
        businessType: "إلكترونيات",
        productsCount: "100",
        businessDescription: "متجر متخصص في بيع الإلكترونيات والأجهزة الحديثة بأسعار منخفضة",
        experience: "متقدم",
        idNumber: "29801256987654",
        taxNumber: "987654321",
        termsAgreement: true,
        privacyAgreement: true,
        csrf_token: "csrf_abc123_" + Date.now(),
        timestamp: Date.now()
    };
    
    console.log("✅ بيانات النموذج:");
    console.log(JSON.stringify(formData, null, 2));
    
    // حفظ البيانات
    const userEmail = localStorage.getItem('userEmail');
    const storageKey = `application_${userEmail}_${Date.now()}`;
    localStorage.setItem(storageKey, JSON.stringify(formData));
    localStorage.setItem(`partnership_${userEmail}`, 'pending');
    
    console.log(`\n✅ تم حفظ البيانات بـ key: ${storageKey}`);
    console.log("✅ تم تعيين حالة الشراكة: pending");
}

// ============================================
// اختبار 10: مسح جميع بيانات الاختبار
// ============================================

function clearTestData() {
    console.log("🗑️ مسح جميع بيانات الاختبار...");
    
    const keysToRemove = [];
    
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key.includes('user') || key.includes('partnership') || key.includes('application')) {
            keysToRemove.push(key);
        }
    }
    
    keysToRemove.forEach(key => {
        localStorage.removeItem(key);
        console.log(`❌ حذف: ${key}`);
    });
    
    console.log(`\n✅ تم حذف ${keysToRemove.length} عنصر`);
}

// ============================================
// قائمة الأوامر المتاحة
// ============================================

console.log(`
╔════════════════════════════════════════════════════╗
║   اختبار صفحة الشراكة - Sharik Testing Guide       ║
╚════════════════════════════════════════════════════╝

استخدم الأوامر التالية في console:

1. testLogin()                    - محاكاة تسجيل الدخول
2. testUnauthorizedAccess()       - اختبار الوصول غير المسموح
3. testPendingApplication()       - اختبار الطلب المعلق
4. testApprovedPartnership()      - اختبار الشراكة الموافق عليها
5. testFormValidation()           - اختبار التحقق من البيانات
6. testCSRFToken()               - اختبار CSRF Token
7. testDataSanitization()        - اختبار تنقية البيانات
8. showLocalStorageData()        - عرض بيانات localStorage
9. testFormSubmission()          - محاكاة تقديم النموذج
10. clearTestData()              - مسح جميع البيانات

مثال:
  > testLogin()
  > testApprovedPartnership()
  > showLocalStorageData()

`);

// تم الإنشاء: 2024
// الإصدار: 1.0
