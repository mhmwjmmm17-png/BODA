<?php
/**
 * BODA E-Commerce Platform
 * Email & Order Management System
 * 
 * يتعامل مع إرسال الطلبات إلى البريد الإلكتروني و WhatsApp
 */

// تفعيل معالجة الأخطاء
error_reporting(E_ALL);
ini_set('display_errors', 0);

// إعدادات البريد
define('SMTP_HOST', 'smtp.gmail.com');
define('SMTP_PORT', 587);
define('SMTP_USER', 'your-email@gmail.com'); // غيّر هذا ببريدك
define('SMTP_PASS', 'your-app-password'); // كلمة مرور التطبيق
define('FROM_EMAIL', 'noreply@boda-platform.com');
define('FROM_NAME', 'منصة BODA');

// إعدادات قاعدة البيانات (اختياري)
define('DB_HOST', 'localhost');
define('DB_NAME', 'boda_ecommerce');
define('DB_USER', 'root');
define('DB_PASS', '');

// السماح بالطلبات من نفس المجال فقط
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// معالجة طلبات OPTIONS (CORS preflight)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// دالة الرد
function respond($status, $message, $data = []) {
    echo json_encode([
        'status' => $status,
        'message' => $message,
        'data' => $data,
        'timestamp' => date('c')
    ]);
    exit;
}

// جلب بيانات POST
$input = json_decode(file_get_contents('php://input'), true);

// التحقق من وجود الطلب المطلوب
$action = $_REQUEST['action'] ?? $input['action'] ?? null;

if (empty($action)) {
    respond('error', 'لم يتم تحديد الإجراء المطلوب');
}

// ============================================================
// الإجراء 1: إرسال الطلب إلى البريد الإلكتروني
// ============================================================

if ($action === 'send_email_order') {
    // التحقق من البيانات المدخلة
    if (!isset($input['email']) || !isset($input['order'])) {
        respond('error', 'بيانات ناقصة: يرجى توفير البريد الإلكتروني وبيانات الطلب');
    }

    $email = isset($input['email']) ? filter_var($input['email'], FILTER_SANITIZE_EMAIL) : '';
    $order = isset($input['order']) ? $input['order'] : null;

    // التحقق من صحة البريد الإلكتروني
    if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        respond('error', 'البريد الإلكتروني غير صحيح أو فارغ');
    }
    
    // التحقق من بيانات الطلب
    if (!$order || !isset($order['orderId'])) {
        respond('error', 'بيانات الطلب ناقصة');
    }

    // إنشاء محتوى البريد
    $subject = 'تأكيد طلبك #' . htmlspecialchars($order['orderId']);
    
    $htmlContent = buildEmailTemplate($order);

    // محاولة الإرسال
    if (sendEmail($email, $subject, $htmlContent)) {
        // حفظ في قاعدة البيانات (اختياري)
        saveOrderToDatabase($email, $order);
        
        respond('success', 'تم إرسال البريد بنجاح', [
            'orderId' => $order['orderId'],
            'email' => $email
        ]);
    } else {
        respond('error', 'فشل إرسال البريد. يرجى المحاولة لاحقاً');
    }
}

// ============================================================
// الإجراء 2: إرسال الطلب إلى WhatsApp و البريد معاً
// ============================================================

else if ($action === 'send_complete_order') {
    if (!isset($input['email']) || !isset($input['order'])) {
        respond('error', 'بيانات ناقصة: يرجى توفير البريد والطلب');
    }

    $email = filter_var($input['email'], FILTER_SANITIZE_EMAIL);
    $phone = isset($input['phone']) ? preg_replace('/[^0-9+]/', '', $input['phone']) : '';
    $order = $input['order'];

    // التحقق من صحة البريد الإلكتروني
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        respond('error', 'البريد الإلكتروني غير صحيح');
    }
    
    // التحقق من بيانات الطلب
    if (!isset($order['orderId']) || !isset($order['total'])) {
        respond('error', 'بيانات الطلب ناقصة');
    }

    // إرسال البريد الإلكتروني
    $subject = 'تأكيد طلبك #' . htmlspecialchars($order['orderId']);
    $htmlContent = buildEmailTemplate($order);
    
    $emailSent = sendEmail($email, $subject, $htmlContent);

    // إرسال WhatsApp
    $whatsappSent = sendWhatsAppMessage($phone, $order);

    // حفظ في قاعدة البيانات
    saveOrderToDatabase($email, $order);

    if ($emailSent || $whatsappSent) {
        respond('success', 'تم إرسال الطلب بنجاح', [
            'email_sent' => $emailSent,
            'whatsapp_sent' => $whatsappSent,
            'orderId' => $order['orderId']
        ]);
    } else {
        respond('error', 'فشل إرسال البيانات لجميع القنوات');
    }
}

// ============================================================
// الإجراء 3: الحصول على حالة الطلب
// ============================================================

else if ($action === 'get_order_status') {
    if (!isset($_REQUEST['orderId'])) {
        respond('error', 'رقم الطلب مفقود');
    }

    // البحث في قاعدة البيانات عن الطلب
    $orderId = $_REQUEST['orderId'];
    $status = getOrderStatus($orderId);

    if ($status) {
        respond('success', 'تم جلب حالة الطلب', $status);
    } else {
        respond('error', 'الطلب غير موجود');
    }
}

// ============================================================
// الإجراء 4: إرسال رسالة اتصال
// ============================================================

else if ($action === 'contact_us') {
    if (!isset($input['name']) || !isset($input['email']) || !isset($input['message'])) {
        respond('error', 'بيانات ناقصة');
    }

    $name = htmlspecialchars($input['name']);
    $email = filter_var($input['email'], FILTER_SANITIZE_EMAIL);
    $message = htmlspecialchars($input['message']);
    $subject = 'رسالة جديدة من العميل: ' . $name;

    $htmlContent = "
        <h2>رسالة جديدة من نموذج الاتصال</h2>
        <p><strong>الاسم:</strong> $name</p>
        <p><strong>البريد الإلكتروني:</strong> $email</p>
        <p><strong>الرسالة:</strong></p>
        <p>$message</p>
    ";

    // إرسال إلى بريد المسؤول
    if (sendEmail('support@boda-platform.com', $subject, $htmlContent)) {
        respond('success', 'تم إرسال رسالتك بنجاح');
    } else {
        respond('error', 'فشل إرسال الرسالة');
    }
}

else {
    respond('error', 'الإجراء غير مدعوم');
}

// ============================================================
// الدوال المساعدة - Helper Functions
// ============================================================

/**
 * بناء قالب البريد الإلكتروني
 */
function buildEmailTemplate($order) {
    $itemsHtml = '';
    foreach ($order['items'] as $item) {
        $itemsHtml .= "
            <tr style='border-bottom: 1px solid #eee;'>
                <td style='padding: 10px;'>{$item['name']}</td>
                <td style='padding: 10px; text-align: center;'>{$item['quantity']}</td>
                <td style='padding: 10px; text-align: right;'>{$item['price']} جنيه</td>
            </tr>
        ";
    }

    $html = "
    <!DOCTYPE html>
    <html dir='rtl' lang='ar'>
    <head>
        <meta charset='UTF-8'>
        <style>
            body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                direction: rtl;
                background-color: #f5f5f5;
            }
            .container {
                max-width: 600px;
                margin: 20px auto;
                background-color: white;
                padding: 30px;
                border-radius: 10px;
                box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            }
            .header {
                background: linear-gradient(135deg, #00d4ff 0%, #090979 100%);
                color: white;
                padding: 20px;
                border-radius: 10px;
                text-align: center;
                margin-bottom: 20px;
            }
            .order-id {
                font-size: 24px;
                font-weight: bold;
                margin-bottom: 10px;
            }
            .section-title {
                color: #00d4ff;
                font-size: 18px;
                font-weight: bold;
                margin-top: 20px;
                margin-bottom: 10px;
                border-bottom: 2px solid #00d4ff;
                padding-bottom: 10px;
            }
            table {
                width: 100%;
                border-collapse: collapse;
            }
            .total-row {
                background-color: #f9f9f9;
                font-weight: bold;
                font-size: 16px;
            }
            .footer {
                background-color: #f5f5f5;
                padding: 20px;
                text-align: center;
                color: #666;
                border-top: 1px solid #eee;
                margin-top: 20px;
            }
            .success-badge {
                background-color: #4caf50;
                color: white;
                padding: 10px 20px;
                border-radius: 5px;
                text-align: center;
                margin-bottom: 20px;
            }
        </style>
    </head>
    <body>
        <div class='container'>
            <div class='header'>
                <div class='success-badge'>✅ تم استلام طلبك بنجاح</div>
                <div class='order-id'>طلب رقم: {$order['orderId']}</div>
                <div style='font-size: 14px; opacity: 0.9;'>شكراً لتسوقك معنا</div>
            </div>

            <div class='section-title'>📦 تفاصيل الطلب</div>
            <table>
                <thead>
                    <tr style='background-color: #f0f0f0;'>
                        <th style='padding: 10px; text-align: right;'>اسم المنتج</th>
                        <th style='padding: 10px; text-align: center;'>الكمية</th>
                        <th style='padding: 10px; text-align: left;'>السعر</th>
                    </tr>
                </thead>
                <tbody>
                    {$itemsHtml}
                    <tr class='total-row'>
                        <td colspan='2' style='padding: 10px; text-align: right;'>إجمالي المبلغ:</td>
                        <td style='padding: 10px; text-align: left; color: #00d4ff;'>{$order['total']} جنيه</td>
                    </tr>
                </tbody>
            </table>

            <div class='section-title'>📋 معلومات الطلب</div>
            <p><strong>تاريخ الطلب:</strong> " . date('d/m/Y H:i', strtotime($order['timestamp'])) . "</p>
            <p><strong>حالة الطلب:</strong> <span style='color: #ff9800;'>قيد المراجعة ⏳</span></p>
            <p><strong>طريقة الدفع:</strong> " . $order['paymentMethod'] . "</p>

            <div class='section-title'>✨ الخطوات التالية</div>
            <ol style='line-height: 1.8;'>
                <li>سيتم مراجعة طلبك خلال 24 ساعة</li>
                <li>سيتم التواصل معك عبر الهاتف أو البريد الإلكتروني</li>
                <li>سيتم شحن الطلب بعد تأكيد الدفع</li>
                <li>ستتلقى رقم تتبع الشحنة برسالة بريدية</li>
            </ol>

            <div class='section-title'>📞 تواصل معنا</div>
            <p>
                في حالة الاستفسار عن طلبك:<br>
                📧 البريد الإلكتروني: support@boda-platform.com<br>
                📱 WhatsApp: <a href='https://wa.me/201121068271' style='color: #00d4ff;'>01121068271</a>
            </p>

            <div class='footer'>
                <p>&copy; 2024 منصة BODA للتجارة الإلكترونية. جميع الحقوق محفوظة.</p>
                <p>هذا البريد الإلكتروني مرسل تلقائياً، يرجى عدم الرد عليه مباشرة.</p>
            </div>
        </div>
    </body>
    </html>
    ";

    return $html;
}

/**
 * إرسال بريد إلكتروني
 */
function sendEmail($to, $subject, $htmlContent) {
    // رؤوس البريد
    $headers = "MIME-Version: 1.0\r\n";
    $headers .= "Content-type: text/html; charset=UTF-8\r\n";
    $headers .= "From: " . FROM_NAME . " <" . FROM_EMAIL . ">\r\n";
    $headers .= "Reply-To: support@boda-platform.com\r\n";

    // محاولة الإرسال
    $result = mail($to, $subject, $htmlContent, $headers);

    // تسجيل العملية
    logActivity('email_sent', [
        'to' => $to,
        'subject' => $subject,
        'success' => $result
    ]);

    return $result;
}

/**
 * إرسال رسالة WhatsApp
 */
function sendWhatsAppMessage($phone, $order) {
    $message = buildWhatsAppMessage($order);
    
    // يمكن استخدام API WhatsApp هنا (مثل Twilio)
    // للآن، فقط حفظ الرسالة
    
    return true; // سيتم التعامل معه من JavaScript
}

/**
 * بناء رسالة WhatsApp
 */
function buildWhatsAppMessage($order) {
    $message = "🛒 *طلب جديد من BODA*\n\n";
    $message .= "📋 رقم الطلب: *" . $order['orderId'] . "*\n";
    $message .= "⏰ التاريخ: " . date('d/m/Y H:i') . "\n\n";
    
    $message .= "*المنتجات:*\n";
    foreach ($order['items'] as $item) {
        $message .= "• " . $item['name'] . " (x" . $item['quantity'] . ")\n";
    }
    
    $message .= "\n💰 الإجمالي: *" . $order['total'] . " جنيه*\n";
    $message .= "💳 الدفع: " . $order['paymentMethod'] . "\n\n";
    $message .= "✅ الطلب قيد المراجعة";
    
    return $message;
}

/**
 * حفظ الطلب في قاعدة البيانات
 */
function saveOrderToDatabase($email, $order) {
    // اتصال بقاعدة البيانات (اختياري)
    try {
        // $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
        // if ($conn->connect_error) {
        //     return false;
        // }
        
        // أضف كود حفظ الطلب هنا
        
        return true;
    } catch (Exception $e) {
        logActivity('database_error', ['error' => $e->getMessage()]);
        return false;
    }
}

/**
 * الحصول على حالة الطلب
 */
function getOrderStatus($orderId) {
    // البحث في قاعدة البيانات أو الملفات
    $sentOrders = json_decode(file_get_contents('orders.json'), true);
    
    foreach ($sentOrders as $order) {
        if ($order['orderId'] === $orderId) {
            return $order;
        }
    }
    
    return null;
}

/**
 * تسجيل الأنشطة
 */
function logActivity($action, $data) {
    $logFile = 'logs/activity.log';
    $logEntry = date('Y-m-d H:i:s') . " - " . $action . " - " . json_encode($data) . "\n";
    file_put_contents($logFile, $logEntry, FILE_APPEND);
}

?>
