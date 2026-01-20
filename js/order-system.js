/**
 * BODA E-Commerce - Order & Email System
 * نظام إدارة الطلبات والبريد الإلكتروني
 */

// ============================================================
// نظام الطلبات - Order System
// ============================================================

class OrderManagementSystem {
    constructor() {
        this.apiEndpoint = '/api/send-order.php';
        this.whatsappPhone = '201121068271';
    }

    /**
     * إنشاء كائن الطلب
     */
    createOrder(paymentMethod = 'card') {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const totals = calculateTotal();
        
        return {
            orderId: '#ORD-' + String(Date.now()).slice(-6),
            timestamp: new Date().toISOString(),
            paymentMethod: paymentMethod === 'card' ? 'بطاقة ائتمانية' : 'دفع عند الاستلام',
            items: cart,
            subtotal: totals.subtotal,
            tax: totals.tax,
            shipping: totals.shipping,
            total: totals.total,
            status: 'pending'
        };
    }

    /**
     * إرسال الطلب كاملاً (بريد + WhatsApp)
     */
    async sendCompleteOrder(email, orderData) {
        try {
            // التحقق من البريد الإلكتروني
            if (!email || !this.validateEmail(email)) {
                this.showErrorMessage('❌ البريد الإلكتروني غير صحيح. يرجى التحقق والمحاولة مجدداً');
                throw new Error('Invalid email address');
            }
            
            // التحقق من بيانات الطلب
            if (!orderData || !orderData.items || orderData.items.length === 0) {
                this.showErrorMessage('❌ السلة فارغة. يرجى إضافة منتجات قبل الطلب');
                throw new Error('Cart is empty');
            }
            
            console.log('📤 جاري إرسال الطلب...');
            
            // إرسال البريد الإلكتروني
            const emailResult = await this.sendEmailOrder(email, orderData);
            console.log('📧 نتيجة البريد:', emailResult);

            // إرسال رسالة WhatsApp
            const whatsappMessage = this.buildWhatsAppMessage(orderData);
            this.openWhatsApp(whatsappMessage);

            // حفظ الطلب محلياً
            this.saveOrderLocally(orderData);

            return {
                success: true,
                orderId: orderData.orderId,
                emailSent: emailResult.success,
                whatsappMessage: 'تم فتح WhatsApp'
            };

        } catch (error) {
            console.error('❌ خطأ في إرسال الطلب:', error);
            throw error;
        }
    }

    /**
     * إرسال الطلب عبر البريد الإلكتروني
     */
    async sendEmailOrder(email, orderData) {
        try {
            // التحقق من اتصال الإنترنت
            if (!navigator.onLine) {
                console.warn('⚠️ لا يوجد اتصال إنترنت');
                return { 
                    success: false, 
                    message: 'لا يوجد اتصال بالإنترنت' 
                };
            }
            
            const response = await fetch(this.apiEndpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    action: 'send_email_order',
                    email: email,
                    order: orderData
                })
            });

            // التحقق من رمز الاستجابة
            if (!response.ok) {
                console.error('❌ خطأ الخادم:', response.status);
                return { 
                    success: false, 
                    message: 'خطأ في الخادم: ' + response.status 
                };
            }
            
            const result = await response.json();
            
            if (result.status === 'success') {
                console.log('✅ تم إرسال البريد بنجاح إلى:', email);
                return { 
                    success: true, 
                    email: email,
                    message: result.message || 'تم إرسال البريد بنجاح' 
                };
            } else {
                console.warn('⚠️ تنبيه:', result.message);
                return { 
                    success: false, 
                    message: result.message || 'فشل إرسال البريد' 
                };
            }

        } catch (error) {
            console.error('❌ خطأ في الاتصال بخادم البريد:', error.message);
            // عدم رفع الخطأ - نستمر في العملية
            return { 
                success: false, 
                message: 'خطأ في الاتصال: ' + (error.message || 'فشل الاتصال بالخادم') 
            };
        }
    }

    /**
     * بناء رسالة WhatsApp
     */
    buildWhatsAppMessage(orderData) {
        let message = `🛒 *طلب جديد من BODA*\n\n`;
        message += `📋 رقم الطلب: *${orderData.orderId}*\n`;
        message += `⏰ التاريخ: ${new Date().toLocaleString('ar-SA')}\n\n`;
        
        message += `*المنتجات:*\n`;
        orderData.items.forEach(item => {
            const itemTotal = item.quantity * item.price;
            message += `• ${item.name}\n`;
            message += `   الكمية: ${item.quantity}\n`;
            message += `   السعر: ${itemTotal} جنيه\n`;
        });
        
        message += `\n📊 ملخص السعر:\n`;
        message += `السعر الأساسي: ${orderData.subtotal} جنيه\n`;
        message += `الضريبة (5%): ${orderData.tax} جنيه\n`;
        message += `الشحن: ${orderData.shipping} جنيه\n`;
        
        message += `\n💰 *الإجمالي: ${orderData.total} جنيه*\n`;
        message += `💳 الدفع: ${orderData.paymentMethod}\n\n`;
        message += `✅ الطلب قيد المراجعة\n`;
        message += `📞 سيتم التواصل مع العميل قريباً`;
        
        return message;
    }

    /**
     * فتح WhatsApp
     */
    openWhatsApp(message) {
        const encodedMessage = encodeURIComponent(message);
        const whatsappURL = `https://wa.me/${this.whatsappPhone}?text=${encodedMessage}`;
        
        try {
            window.open(whatsappURL, '_blank', 'width=800,height=600');
            console.log('📱 تم فتح WhatsApp');
        } catch (error) {
            console.warn('⚠️ لم يتم فتح WhatsApp:', error);
        }
    }

    /**
     * حفظ الطلب محلياً
     */
    saveOrderLocally(orderData) {
        try {
            let orders = JSON.parse(localStorage.getItem('orders') || '[]');
            orders.unshift(orderData);
            localStorage.setItem('orders', JSON.stringify(orders));
            console.log('💾 تم حفظ الطلب محلياً');
        } catch (error) {
            console.error('❌ خطأ في حفظ الطلب:', error);
        }
    }

    /**
     * الحصول على بريد العميل
     */
    getCustomerEmail() {
        let email = localStorage.getItem('userEmail');
        
        if (!email) {
            // محاولة الحصول على البريد من المستخدم
            let attempts = 0;
            const maxAttempts = 3;
            
            while (!email && attempts < maxAttempts) {
                email = prompt(`📧 يرجى إدخال بريدك الإلكتروني لاستقبال تأكيد الطلب:\n(المحاولة ${attempts + 1} من ${maxAttempts})`);
                
                if (email === null) {
                    // المستخدم أغلق النافذة
                    console.warn('⚠️ تم إلغاء إدخال البريد');
                    return null;
                }
                
                if (email.trim() === '') {
                    email = null;
                    attempts++;
                    if (attempts < maxAttempts) {
                        this.showWarningMessage('⚠️ البريد الإلكتروني مطلوب!');
                    }
                    continue;
                }
                
                if (!this.validateEmail(email)) {
                    this.showErrorMessage('❌ البريد الإلكتروني غير صحيح. الصيغة الصحيحة: example@domain.com');
                    email = null;
                    attempts++;
                    continue;
                }
                
                // البريد صحيح
                localStorage.setItem('userEmail', email.trim().toLowerCase());
                console.log('✅ تم حفظ البريد الإلكتروني');
                break;
            }
            
            if (attempts >= maxAttempts && !email) {
                this.showErrorMessage('❌ تجاوزت عدد المحاولات المسموح');
                return null;
            }
        }
        
        return email ? email.trim().toLowerCase() : null;
    }

    /**
     * التحقق من صحة البريد الإلكتروني
     */
    validateEmail(email) {
        if (!email || typeof email !== 'string') {
            return false;
        }
        
        // نمط بريد إلكتروني أكثر دقة
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const isValidFormat = emailRegex.test(email.trim());
        
        // التحقق من طول البريد
        const isValidLength = email.length >= 5 && email.length <= 254;
        
        // التحقق من عدم وجود نقاط متتالية
        const hasDoubleDots = email.includes('..');
        
        // التحقق من عدم بدء أو انتهاء برقم
        const startsWithDot = email.startsWith('.');
        const endsWithDot = email.endsWith('.');
        
        return isValidFormat && isValidLength && !hasDoubleDots && !startsWithDot && !endsWithDot;
    }

    /**
     * إظهار رسالة النجاح
     */
    showSuccessMessage(orderId) {
        const successDiv = document.createElement('div');
        successDiv.id = 'success-message';
        successDiv.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.85);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 9999;
            backdrop-filter: blur(5px);
            animation: fadeIn 0.3s ease-in;
        `;
        
        successDiv.innerHTML = `
            <div style="
                background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
                padding: 3rem;
                border-radius: 20px;
                text-align: center;
                max-width: 500px;
                box-shadow: 0 20px 60px rgba(0, 212, 255, 0.3);
                border: 2px solid rgba(0, 212, 255, 0.5);
                color: white;
                animation: slideIn 0.5s ease-out;
            ">
                <div style="font-size: 4rem; margin-bottom: 1.5rem;">✅</div>
                <h2 style="color: #00d4ff; margin-bottom: 1rem; font-size: 1.8rem;">تم استلام طلبك بنجاح!</h2>
                <p style="color: #d0d0d0; margin-bottom: 1.5rem; line-height: 1.6; font-size: 1rem;">
                    شكراً لتسوقك معنا! 🙏<br><br>
                    تم إرسال تفاصيل الطلب إلى:<br>
                    📧 بريدك الإلكتروني<br>
                    📱 WhatsApp
                </p>
                <div style="
                    background: rgba(0, 212, 255, 0.1);
                    padding: 1.5rem;
                    border-radius: 10px;
                    margin-bottom: 1.5rem;
                    border-left: 4px solid #00d4ff;
                ">
                    <p style="margin: 0; color: #00d4ff; font-weight: bold;">
                        رقم الطلب: <span style="font-size: 1.3rem;">${orderId}</span>
                    </p>
                </div>
                <p style="color: #b0b0b0; font-size: 0.95rem; margin: 0;">
                    ⏳ سيتم توجيهك إلى صفحة تأكيد الطلب خلال 3 ثواني...
                </p>
            </div>
        `;
        
        document.body.appendChild(successDiv);
        
        // إعادة التوجيه التلقائي بعد 3 ثواني
        setTimeout(() => {
            if (successDiv.parentNode) {
                successDiv.remove();
            }
            // التوجيه لصفحة التأكيد
            window.location.href = '../pages/order-confirmation.html?orderId=' + orderId;
        }, 3000);
    }

    /**
     * إظهار رسالة خطأ
     */
    showErrorMessage(message) {
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: rgba(255, 107, 107, 0.9);
            color: white;
            padding: 1.5rem;
            border-radius: 10px;
            box-shadow: 0 10px 30px rgba(255, 107, 107, 0.3);
            z-index: 10000;
            max-width: 400px;
            border-left: 4px solid #ff6b6b;
        `;
        
        errorDiv.innerHTML = `
            <strong>❌ خطأ:</strong><br>
            ${message}
        `;
        
        document.body.appendChild(errorDiv);
        
        // إزالة الرسالة بعد 5 ثواني
        setTimeout(() => {
            errorDiv.remove();
        }, 5000);
    }

    /**
     * إظهار رسالة تحذير
     */
    showWarningMessage(message) {
        const warningDiv = document.createElement('div');
        warningDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: rgba(255, 193, 7, 0.9);
            color: black;
            padding: 1.5rem;
            border-radius: 10px;
            box-shadow: 0 10px 30px rgba(255, 193, 7, 0.3);
            z-index: 10000;
            max-width: 400px;
            border-left: 4px solid #ffc107;
        `;
        
        warningDiv.innerHTML = `
            <strong>⚠️ تحذير:</strong><br>
            ${message}
        `;
        
        document.body.appendChild(warningDiv);
        
        // إزالة الرسالة بعد 5 ثواني
        setTimeout(() => {
            warningDiv.remove();
        }, 5000);
    }
}

// ============================================================
// إنشاء Instance عام
// ============================================================

const orderSystem = new OrderManagementSystem();

