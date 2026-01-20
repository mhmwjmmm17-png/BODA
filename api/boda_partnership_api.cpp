/*
 * BODA Partnership API - C++ Backend Implementation Guide
 * منصة BODA - دليل تطبيق API بـ C++
 * 
 * هذا الملف يحتوي على الهيكل الأساسي لـ Backend قوي بـ C++
 * يمكن استخدام أي من المكتبات التالية:
 * - Crow (C++ Web Framework - صغير وسريع)
 * - Beast (HTTP Library)
 * - Pistache (REST Framework)
 */

/*
═══════════════════════════════════════════════════════════════════════════════
1. تثبيت المكتبات المطلوبة - Install Required Libraries
═══════════════════════════════════════════════════════════════════════════════

للـ Linux/Ubuntu:
$ sudo apt-get install cmake boost

للـ macOS:
$ brew install cmake boost

للـ Windows:
استخدم vcpkg أو مدير حزم آخر
*/

/*
═══════════════════════════════════════════════════════════════════════════════
2. مثال بسيط مع Crow Framework
═══════════════════════════════════════════════════════════════════════════════
*/

#include "crow_all.h"
#include <iostream>
#include <vector>
#include <map>
#include <sqlite3.h>
#include <jwt-cpp/jwt.h>  // For token generation

using namespace std;

// Database wrapper
class Database {
private:
    sqlite3* db;
    
public:
    Database(const char* filename) {
        sqlite3_open(filename, &db);
        init();
    }
    
    ~Database() {
        sqlite3_close(db);
    }
    
    void init() {
        // Create tables
        const char* sql = R"(
            CREATE TABLE IF NOT EXISTS sellers (
                id INTEGER PRIMARY KEY,
                email TEXT UNIQUE,
                name TEXT,
                password_hash TEXT,
                partnership_status TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                verified BOOLEAN DEFAULT 0
            );
            
            CREATE TABLE IF NOT EXISTS products (
                id INTEGER PRIMARY KEY,
                seller_email TEXT,
                product_name TEXT,
                category TEXT,
                price REAL,
                stock INTEGER,
                description TEXT,
                images_count INTEGER,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(seller_email) REFERENCES sellers(email)
            );
            
            CREATE TABLE IF NOT EXISTS orders (
                id INTEGER PRIMARY KEY,
                seller_email TEXT,
                customer_email TEXT,
                product_id INTEGER,
                quantity INTEGER,
                total REAL,
                status TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(seller_email) REFERENCES sellers(email),
                FOREIGN KEY(product_id) REFERENCES products(id)
            );
        )";
        
        char* err = nullptr;
        sqlite3_exec(db, sql, nullptr, nullptr, &err);
        if (err) {
            cerr << "SQL Error: " << err << endl;
            sqlite3_free(err);
        }
    }
    
    // Execute query
    bool execute(const string& query) {
        char* err = nullptr;
        int rc = sqlite3_exec(db, query.c_str(), nullptr, nullptr, &err);
        if (err) {
            cerr << "SQL Error: " << err << endl;
            sqlite3_free(err);
            return false;
        }
        return rc == SQLITE_OK;
    }
};

// Main Application
int main() {
    crow::SimpleApp app;
    Database db("boda_partnership.db");
    
    // ═══════════════════════════════════════════════════════════════════════
    // Partnership Endpoints - نقاط الوصول للشراكة
    // ═══════════════════════════════════════════════════════════════════════
    
    // 1. تقديم طلب شراكة
    CROW_ROUTE(app, "/api/partnership/apply").methods("POST"_method)
    ([&db](const crow::request& req) {
        auto data = crow::json::load(req.body);
        
        // Validate input
        if (!data || !data.has("email") || !data.has("fullName")) {
            return crow::response(400, "Invalid data");
        }
        
        string email = data["email"].s();
        string fullName = data["fullName"].s();
        string businessName = data["businessName"].s();
        
        // Save to database
        string query = "INSERT INTO sellers (email, name, partnership_status) "
                       "VALUES ('" + email + "', '" + fullName + "', 'pending')";
        
        if (db.execute(query)) {
            return crow::response(200, "Application submitted successfully");
        } else {
            return crow::response(500, "Database error");
        }
    });
    
    // 2. الموافقة على طلب شراكة
    CROW_ROUTE(app, "/api/partnership/approve/<string>").methods("POST"_method)
    ([&db](const string& email) {
        string query = "UPDATE sellers SET partnership_status = 'approved' "
                       "WHERE email = '" + email + "'";
        
        if (db.execute(query)) {
            return crow::response(200, "Partnership approved");
        } else {
            return crow::response(500, "Database error");
        }
    });
    
    // 3. رفض طلب شراكة
    CROW_ROUTE(app, "/api/partnership/reject/<string>").methods("POST"_method)
    ([&db](const string& email) {
        string query = "UPDATE sellers SET partnership_status = 'rejected' "
                       "WHERE email = '" + email + "'";
        
        if (db.execute(query)) {
            return crow::response(200, "Partnership rejected");
        } else {
            return crow::response(500, "Database error");
        }
    });
    
    // ═══════════════════════════════════════════════════════════════════════
    // Products Endpoints - نقاط وصول المنتجات
    // ═══════════════════════════════════════════════════════════════════════
    
    // 1. إضافة منتج جديد
    CROW_ROUTE(app, "/api/products/add").methods("POST"_method)
    ([&db](const crow::request& req) {
        auto data = crow::json::load(req.body);
        
        if (!data || !data.has("email") || !data.has("productName")) {
            return crow::response(400, "Invalid data");
        }
        
        string email = data["email"].s();
        string productName = data["productName"].s();
        string category = data["category"].s();
        double price = data["price"].d();
        int stock = data["stock"].i();
        
        string query = "INSERT INTO products "
                       "(seller_email, product_name, category, price, stock) "
                       "VALUES ('" + email + "', '" + productName + "', '" 
                       + category + "', " + to_string(price) + ", " 
                       + to_string(stock) + ")";
        
        if (db.execute(query)) {
            return crow::response(200, "Product added successfully");
        } else {
            return crow::response(500, "Database error");
        }
    });
    
    // 2. الحصول على منتجات البائع
    CROW_ROUTE(app, "/api/products/seller/<string>").methods("GET"_method)
    ([&db](const string& email) {
        // Return seller's products as JSON
        return crow::response(200, "{}");  // Placeholder
    });
    
    // 3. حذف منتج
    CROW_ROUTE(app, "/api/products/delete/<int>").methods("DELETE"_method)
    ([&db](int productId) {
        string query = "DELETE FROM products WHERE id = " + to_string(productId);
        
        if (db.execute(query)) {
            return crow::response(200, "Product deleted");
        } else {
            return crow::response(500, "Database error");
        }
    });
    
    // ═══════════════════════════════════════════════════════════════════════
    // Orders Endpoints - نقاط وصول الطلبات
    // ═══════════════════════════════════════════════════════════════════════
    
    // 1. الحصول على طلبات البائع
    CROW_ROUTE(app, "/api/orders/seller/<string>").methods("GET"_method)
    ([&db](const string& email) {
        // Return seller's orders as JSON
        return crow::response(200, "{}");  // Placeholder
    });
    
    // 2. تحديث حالة الطلب
    CROW_ROUTE(app, "/api/orders/update/<int>").methods("POST"_method)
    ([&db](const crow::request& req, int orderId) {
        auto data = crow::json::load(req.body);
        
        string status = data["status"].s();
        string query = "UPDATE orders SET status = '" + status + "' "
                       "WHERE id = " + to_string(orderId);
        
        if (db.execute(query)) {
            return crow::response(200, "Order updated");
        } else {
            return crow::response(500, "Database error");
        }
    });
    
    // ═══════════════════════════════════════════════════════════════════════
    // Statistics Endpoints - نقاط إحصائيات
    // ═══════════════════════════════════════════════════════════════════════
    
    // 1. إحصائيات البائع
    CROW_ROUTE(app, "/api/stats/seller/<string>").methods("GET"_method)
    ([&db](const string& email) {
        // Return seller statistics as JSON
        crow::json::wvalue response;
        response["products"] = 0;
        response["sales"] = 0;
        response["earnings"] = 0;
        response["rating"] = 0;
        
        return crow::response(200, response);
    });
    
    // ═══════════════════════════════════════════════════════════════════════
    // Authentication - المصادقة
    // ═══════════════════════════════════════════════════════════════════════
    
    // 1. تسجيل دخول
    CROW_ROUTE(app, "/api/auth/login").methods("POST"_method)
    ([&db](const crow::request& req) {
        auto data = crow::json::load(req.body);
        
        string email = data["email"].s();
        string password = data["password"].s();
        
        // Verify credentials (in production, use proper password hashing)
        // Return JWT token
        
        crow::json::wvalue response;
        response["token"] = "jwt_token_here";
        response["email"] = email;
        
        return crow::response(200, response);
    });
    
    // 2. تسجيل حساب جديد
    CROW_ROUTE(app, "/api/auth/register").methods("POST"_method)
    ([&db](const crow::request& req) {
        auto data = crow::json::load(req.body);
        
        string email = data["email"].s();
        string fullName = data["fullName"].s();
        string password = data["password"].s();
        
        // Hash password
        // Save to database
        
        return crow::response(201, "User registered successfully");
    });
    
    // ═══════════════════════════════════════════════════════════════════════
    // Start Server
    // ═══════════════════════════════════════════════════════════════════════
    
    app.port(8080).multithreaded().run();
    
    return 0;
}

/*
═══════════════════════════════════════════════════════════════════════════════
3. Build Instructions - تعليمات البناء
═══════════════════════════════════════════════════════════════════════════════

CMakeLists.txt:
```
cmake_minimum_required(VERSION 3.10)
project(boda_api)

set(CMAKE_CXX_STANDARD 17)

find_package(Boost REQUIRED)
find_package(SQLite3 REQUIRED)

add_executable(boda_api main.cpp)

target_include_directories(boda_api PRIVATE ${Boost_INCLUDE_DIRS})
target_link_libraries(boda_api PRIVATE ${Boost_LIBRARIES} SQLite3::SQLite3)

target_compile_options(boda_api PRIVATE -Wall -Wextra -O2)
```

Build:
$ mkdir build
$ cd build
$ cmake ..
$ make
$ ./boda_api

Server سيعمل على: http://localhost:8080
*/

/*
═══════════════════════════════════════════════════════════════════════════════
4. API Endpoints Reference
═══════════════════════════════════════════════════════════════════════════════

Partnership:
POST   /api/partnership/apply         - تقديم طلب شراكة
POST   /api/partnership/approve/:email - الموافقة على الشراكة
POST   /api/partnership/reject/:email  - رفض الشراكة

Products:
POST   /api/products/add              - إضافة منتج
GET    /api/products/seller/:email    - الحصول على المنتجات
DELETE /api/products/delete/:id       - حذف منتج

Orders:
GET    /api/orders/seller/:email      - الحصول على الطلبات
POST   /api/orders/update/:id         - تحديث الطلب

Statistics:
GET    /api/stats/seller/:email       - إحصائيات البائع

Authentication:
POST   /api/auth/login                - تسجيل الدخول
POST   /api/auth/register             - التسجيل
*/

/*
═══════════════════════════════════════════════════════════════════════════════
5. Integration with Frontend
═══════════════════════════════════════════════════════════════════════════════

في ملف products-management.js:

// Replace localStorage with API calls:
fetch('http://api.example.com/api/products/add', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token
    },
    body: JSON.stringify(productData)
})
.then(response => response.json())
.then(data => {
    console.log('Product added:', data);
})
.catch(error => console.error('Error:', error));

*/

/*
═══════════════════════════════════════════════════════════════════════════════
6. Security Best Practices
═══════════════════════════════════════════════════════════════════════════════

✓ استخدم HTTPS/TLS فقط
✓ تحقق من جميع الإدخالات (Input Validation)
✓ استخدم Prepared Statements لمنع SQL Injection
✓ Hash كلمات المرور بـ bcrypt أو argon2
✓ استخدم JWT للتوثيق
✓ حدّد معدل الطلبات (Rate Limiting)
✓ سجّل جميع العمليات الأمنية
✓ استخدم CORS بشكل صحيح
✓ تحديث المكتبات بانتظام
✓ اختبار الأمان بانتظام
*/
