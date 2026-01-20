/**
 * BODA E-Commerce Platform
 * Frontend-Backend Integration Guide
 * 
 * دليل التكامل بين الواجهة الأمامية والـ Backend
 * This file contains helper functions and configuration for seamless API integration
 */

// ============================================================
// API Configuration
// ============================================================

const BODA_API_CONFIG = {
    // الخادم الرئيسي (تغيير حسب البيئة)
    baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8080',
    
    // المسارات الرئيسية
    endpoints: {
        // الحسابات والمصادقة
        auth: {
            register: '/api/auth/register',
            login: '/api/auth/login',
            logout: '/api/auth/logout',
            refresh: '/api/auth/refresh'
        },
        
        // المنتجات
        products: {
            add: '/api/products/add',
            list: '/api/products',
            update: '/api/products/:id',
            delete: '/api/products/:id',
            search: '/api/products/search',
            getById: '/api/products/:id'
        },
        
        // الطلبات
        orders: {
            list: '/api/orders',
            get: '/api/orders/:id',
            updateStatus: '/api/orders/:id/status'
        },
        
        // البائعين
        sellers: {
            apply: '/api/sellers/apply',
            getStats: '/api/sellers/:email/stats',
            getProfile: '/api/sellers/:email'
        },
        
        // الإدارة
        admin: {
            applications: '/api/admin/applications',
            approve: '/api/admin/applications/:id/approve',
            reject: '/api/admin/applications/:id/reject'
        }
    },
    
    // انتظار الطلب (بالمللي ثانية)
    timeout: 30000,
    
    // عدد محاولات التكرار
    retries: 3,
    
    // التأخير بين المحاولات
    retryDelay: 1000
};

// ============================================================
// API Client Helper Class
// ============================================================

class BODAAPIClient {
    constructor(config = BODA_API_CONFIG) {
        this.baseURL = config.baseURL;
        this.timeout = config.timeout;
        this.retries = config.retries;
        this.retryDelay = config.retryDelay;
        this.token = localStorage.getItem('auth_token');
    }

    /**
     * إرسال طلب HTTP
     * @param {String} method - GET, POST, PUT, DELETE
     * @param {String} endpoint - المسار
     * @param {Object} data - البيانات
     * @param {Object} options - خيارات إضافية
     */
    async request(method, endpoint, data = null, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        // إضافة التوكن إذا كان موجوداً
        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        const requestOptions = {
            method,
            headers,
            ...options
        };

        if (data && (method === 'POST' || method === 'PUT')) {
            requestOptions.body = JSON.stringify(data);
        }

        // إضافة timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeout);

        try {
            const response = await fetch(url, {
                ...requestOptions,
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            const responseData = await response.json();

            if (!response.ok) {
                throw {
                    status: response.status,
                    message: responseData.error?.message || 'Unknown error',
                    data: responseData
                };
            }

            return responseData;

        } catch (error) {
            clearTimeout(timeoutId);

            if (error.name === 'AbortError') {
                throw new Error('Request timeout');
            }

            throw error;
        }
    }

    /**
     * إرسال طلب مع إعادة محاولة تلقائية
     */
    async requestWithRetry(method, endpoint, data = null, options = {}) {
        let lastError;

        for (let attempt = 0; attempt <= this.retries; attempt++) {
            try {
                return await this.request(method, endpoint, data, options);
            } catch (error) {
                lastError = error;
                
                if (attempt < this.retries) {
                    console.warn(`[API] محاولة رقم ${attempt + 1} فشلت، سيتم إعادة المحاولة...`);
                    await new Promise(resolve => 
                        setTimeout(resolve, this.retryDelay * Math.pow(2, attempt))
                    );
                }
            }
        }

        throw lastError;
    }

    // =====================================================
    // المصادقة - Authentication
    // =====================================================

    /**
     * تسجيل بائع جديد
     */
    async register(userData) {
        const response = await this.request('POST', BODA_API_CONFIG.endpoints.auth.register, userData);
        
        if (response.token) {
            localStorage.setItem('auth_token', response.token);
            this.token = response.token;
        }
        
        return response;
    }

    /**
     * تسجيل الدخول
     */
    async login(email, password) {
        const response = await this.request('POST', BODA_API_CONFIG.endpoints.auth.login, {
            email,
            password
        });

        if (response.token) {
            localStorage.setItem('auth_token', response.token);
            this.token = response.token;
        }

        return response;
    }

    /**
     * تسجيل الخروج
     */
    async logout() {
        localStorage.removeItem('auth_token');
        this.token = null;
        
        return await this.request('POST', BODA_API_CONFIG.endpoints.auth.logout);
    }

    // =====================================================
    // المنتجات - Products
    // =====================================================

    /**
     * إضافة منتج جديد (مع صور)
     */
    async addProduct(productData, images = []) {
        const formData = new FormData();

        // إضافة بيانات المنتج
        Object.keys(productData).forEach(key => {
            formData.append(key, productData[key]);
        });

        // إضافة الصور
        images.forEach((image, index) => {
            formData.append(`images`, image);
        });

        const headers = {};
        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        // حذف Content-Type لكي يتم تعيينها تلقائياً
        const response = await fetch(`${this.baseURL}${BODA_API_CONFIG.endpoints.products.add}`, {
            method: 'POST',
            headers,
            body: formData
        });

        if (!response.ok) {
            throw {
                status: response.status,
                message: 'Failed to add product'
            };
        }

        return await response.json();
    }

    /**
     * الحصول على منتجات البائع
     */
    async getSellerProducts(email, page = 1, limit = 20) {
        return await this.requestWithRetry(
            'GET',
            `${BODA_API_CONFIG.endpoints.products.list}?sellerEmail=${email}&page=${page}&limit=${limit}`
        );
    }

    /**
     * تحديث منتج
     */
    async updateProduct(productId, updateData) {
        return await this.request(
            'PUT',
            BODA_API_CONFIG.endpoints.products.update.replace(':id', productId),
            updateData
        );
    }

    /**
     * حذف منتج
     */
    async deleteProduct(productId) {
        return await this.request(
            'DELETE',
            BODA_API_CONFIG.endpoints.products.delete.replace(':id', productId)
        );
    }

    /**
     * البحث عن المنتجات
     */
    async searchProducts(query, filters = {}) {
        const params = new URLSearchParams({ q: query, ...filters });
        return await this.requestWithRetry(
            'GET',
            `${BODA_API_CONFIG.endpoints.products.search}?${params}`
        );
    }

    // =====================================================
    // الطلبات - Orders
    // =====================================================

    /**
     * الحصول على طلبات البائع
     */
    async getSellerOrders(email, filters = {}) {
        const params = new URLSearchParams({ sellerEmail: email, ...filters });
        return await this.requestWithRetry(
            'GET',
            `${BODA_API_CONFIG.endpoints.orders.list}?${params}`
        );
    }

    /**
     * الحصول على تفاصيل طلب
     */
    async getOrder(orderId) {
        return await this.requestWithRetry(
            'GET',
            BODA_API_CONFIG.endpoints.orders.get.replace(':id', orderId)
        );
    }

    /**
     * تحديث حالة الطلب
     */
    async updateOrderStatus(orderId, status, trackingInfo = {}) {
        return await this.request(
            'PUT',
            BODA_API_CONFIG.endpoints.orders.updateStatus.replace(':id', orderId),
            { status, ...trackingInfo }
        );
    }

    // =====================================================
    // البائعين - Sellers
    // =====================================================

    /**
     * تقديم طلب شراكة
     */
    async applyForPartnership(applicationData) {
        return await this.requestWithRetry(
            'POST',
            BODA_API_CONFIG.endpoints.sellers.apply,
            applicationData
        );
    }

    /**
     * الحصول على إحصائيات البائع
     */
    async getSellerStats(email) {
        return await this.requestWithRetry(
            'GET',
            BODA_API_CONFIG.endpoints.sellers.getStats.replace(':email', email)
        );
    }

    /**
     * الحصول على ملف البائع
     */
    async getSellerProfile(email) {
        return await this.requestWithRetry(
            'GET',
            BODA_API_CONFIG.endpoints.sellers.getProfile.replace(':email', email)
        );
    }
}

// ============================================================
// Global API Instance
// ============================================================

const bodaAPI = new BODAAPIClient();

// ============================================================
// Integration with products-management.js
// ============================================================

/**
 * دوال مساعدة للتكامل مع products-management.js
 */

class ProductsManagementAPI {
    constructor(apiClient) {
        this.api = apiClient;
    }

    /**
     * تحميل منتجات البائع من الـ API
     */
    async loadSellerProducts(email) {
        try {
            const response = await this.api.getSellerProducts(email);
            return response.data || [];
        } catch (error) {
            console.error('خطأ في تحميل المنتجات:', error);
            return [];
        }
    }

    /**
     * إضافة منتج جديد إلى الـ API
     */
    async addNewProduct(productData, images = []) {
        try {
            const response = await this.api.addProduct(productData, images);
            
            if (response.status === 'success') {
                console.log('✅ تم إضافة المنتج بنجاح');
                return response.data;
            } else {
                throw new Error(response.error?.message || 'Failed to add product');
            }
        } catch (error) {
            console.error('خطأ في إضافة المنتج:', error);
            throw error;
        }
    }

    /**
     * حذف منتج من الـ API
     */
    async deleteSellerProduct(productId) {
        try {
            const response = await this.api.deleteProduct(productId);
            
            if (response.status === 'success') {
                console.log('✅ تم حذف المنتج بنجاح');
                return true;
            }
        } catch (error) {
            console.error('خطأ في حذف المنتج:', error);
            throw error;
        }
    }

    /**
     * البحث عن منتجات
     */
    async searchSellerProducts(query, category = '') {
        try {
            const filters = category ? { category } : {};
            const response = await this.api.searchProducts(query, filters);
            return response.data || [];
        } catch (error) {
            console.error('خطأ في البحث:', error);
            return [];
        }
    }

    /**
     * الحصول على إحصائيات البائع
     */
    async getSellerStatsData(email) {
        try {
            const response = await this.api.getSellerStats(email);
            return response.data || {};
        } catch (error) {
            console.error('خطأ في الحصول على الإحصائيات:', error);
            return {};
        }
    }

    /**
     * الحصول على طلبات البائع
     */
    async loadSellerOrders(email, filters = {}) {
        try {
            const response = await this.api.getSellerOrders(email, filters);
            return response.data || [];
        } catch (error) {
            console.error('خطأ في تحميل الطلبات:', error);
            return [];
        }
    }

    /**
     * تحديث حالة الطلب
     */
    async updateOrderStatusData(orderId, status) {
        try {
            const response = await this.api.updateOrderStatus(orderId, status);
            
            if (response.status === 'success') {
                console.log('✅ تم تحديث حالة الطلب');
                return response.data;
            }
        } catch (error) {
            console.error('خطأ في تحديث الطلب:', error);
            throw error;
        }
    }
}

// ============================================================
// Order & Email System
// ============================================================

class OrderEmailSystem {
    constructor() {
        this.apiEndpoint = '/api/send-order.php';
        this.whatsappPhone = '201121068271';
    }

    /**
     * إرسال الطلب للبريد الإلكتروني و WhatsApp
     */
    async sendOrder(email, orderData) {
        try {
            // إرسال للبريد الإلكتروني أولاً
            const emailResponse = await this.sendEmail(email, orderData);
            
            if (!emailResponse.success) {
                console.warn('⚠️ فشل إرسال البريد:', emailResponse.message);
            }

            // إرسال WhatsApp في نفس الوقت
            const whatsappMessage = this.buildWhatsAppMessage(orderData);
            this.openWhatsApp(whatsappMessage);

            return {
                success: true,
                orderId: orderData.orderId,
                email: email,
                emailSent: emailResponse.success
            };

        } catch (error) {
            console.error('❌ خطأ في إرسال الطلب:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * إرسال البريد الإلكتروني
     */
    async sendEmail(email, orderData) {
        try {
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

            const result = await response.json();
            
            if (result.status === 'success') {
                console.log('✅ تم إرسال البريد الإلكتروني بنجاح');
                return { success: true };
            } else {
                console.error('❌ فشل إرسال البريد:', result.message);
                return { success: false, message: result.message };
            }

        } catch (error) {
            console.error('❌ خطأ في الاتصال بخادم البريد:', error);
            return { success: false, message: error.message };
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
            message += `• ${item.name} (x${item.quantity}) = ${item.quantity * item.price} جنيه\n`;
        });
        
        message += `\n💰 الإجمالي: *${orderData.total} جنيه*\n`;
        message += `💳 الدفع: ${orderData.paymentMethod}\n\n`;
        message += `✅ الطلب قيد المراجعة`;
        
        return message;
    }

    /**
     * فتح WhatsApp
     */
    openWhatsApp(message) {
        const encodedMessage = encodeURIComponent(message);
        const whatsappURL = `https://wa.me/${this.whatsappPhone}?text=${encodedMessage}`;
        window.open(whatsappURL, '_blank');
    }

    /**
     * حفظ الطلب محلياً
     */
    saveOrderLocally(orderData) {
        let orders = JSON.parse(localStorage.getItem('orders') || '[]');
        orders.unshift(orderData);
        localStorage.setItem('orders', JSON.stringify(orders));
    }
}

// ============================================================
// Export Functions
// ============================================================

// إنشاء instance عام للاستخدام
const productsManagementAPI = new ProductsManagementAPI(bodaAPI);
const orderEmailSystem = new OrderEmailSystem();

// ============================================================
// Usage Examples
// ============================================================

/*

// ✅ تسجيل بائع جديد
try {
    const result = await bodaAPI.register({
        email: 'seller@example.com',
        password: 'securePassword123',
        fullName: 'اسم البائع',
        businessName: 'اسم المتجر'
    });
    console.log('✅ تم التسجيل:', result);
} catch (error) {
    console.error('❌ خطأ:', error);
}

// ✅ تسجيل الدخول
try {
    const result = await bodaAPI.login('seller@example.com', 'securePassword123');
    console.log('✅ تم تسجيل الدخول:', result);
} catch (error) {
    console.error('❌ خطأ:', error);
}

// ✅ إضافة منتج جديد
try {
    const productData = {
        name: 'اسم المنتج',
        description: 'وصف تفصيلي',
        category: 'إلكترونيات',
        price: 999.99,
        stock: 50
    };
    
    const images = [/* File objects */];
    
    const result = await bodaAPI.addProduct(productData, images);
    console.log('✅ تم إضافة المنتج:', result);
} catch (error) {
    console.error('❌ خطأ:', error);
}

// ✅ الحصول على منتجات البائع
try {
    const result = await bodaAPI.getSellerProducts('seller@example.com');
    console.log('✅ المنتجات:', result.data);
} catch (error) {
    console.error('❌ خطأ:', error);
}

// ✅ البحث عن منتجات
try {
    const result = await bodaAPI.searchProducts('هاتف', { category: 'إلكترونيات' });
    console.log('✅ نتائج البحث:', result.data);
} catch (error) {
    console.error('❌ خطأ:', error);
}

// ✅ الحصول على إحصائيات البائع
try {
    const stats = await productsManagementAPI.getSellerStatsData('seller@example.com');
    console.log('✅ الإحصائيات:', stats);
} catch (error) {
    console.error('❌ خطأ:', error);
}

// ✅ الحصول على الطلبات
try {
    const orders = await productsManagementAPI.loadSellerOrders('seller@example.com');
    console.log('✅ الطلبات:', orders);
} catch (error) {
    console.error('❌ خطأ:', error);
}

*/

// ============================================================
// Export for use in other files
// ============================================================

// في Node.js:
// module.exports = { bodaAPI, productsManagementAPI, BODAAPIClient };

// في Browser (العام):
// يتم التصريح عن المتغيرات globally

