# إعداد البيئة لمشروع كليم ماركتينج

## متغيرات البيئة المطلوبة

### قاعدة البيانات

```bash
MONGO_URI=mongodb://localhost:27017/kaleem
MONGO_DB=kaleem
```

### الأمان

```bash
JWT_SECRET=your-jwt-secret-key-here
TURNSTILE_SECRET=your-cloudflare-turnstile-secret
ADMIN_PASSWORD=your-admin-password-here
```

### البريد الإلكتروني (SendGrid)

```bash
SENDGRID_API_KEY=SG.your_sendgrid_api_key_here
FROM_EMAIL=noreply@kaleem-ai.com
FROM_NAME=كليم - Kaleem
SUPPORT_EMAIL=support@kaleem-ai.com
```

### روابط التطبيقات

```bash
FRONTEND_URL=https://kaleem-ai.com
ADMIN_URL=https://admin.kaleem-ai.com
```

### الخادم

```bash
PORT=3000
NODE_ENV=development
```

### CORS Origins (مفصولة بفواصل)

```bash
CORS_ORIGINS=https://kaleem-ai.com,https://admin.kaleem-ai.com,http://localhost:3000,http://localhost:5173
```

## إعداد Google Analytics 4

1. اذهب إلى [Google Analytics](https://analytics.google.com/)
2. أنشئ حساب جديد أو استخدم موجود
3. احصل على Measurement ID (يبدأ بـ G-XXXXXXXXXX)
4. استبدل `G-XXXXXXXXXX` في الملفات التالية:
   - `LandingPage/index.html` (السطر 98)
   - `LandingPage/src/shared/utils/analytics.ts` (السطر 49)

## إعداد SendGrid

1. اذهب إلى [SendGrid](https://sendgrid.com/)
2. أنشئ حساب وفعل خدمة البريد
3. احصل على API Key من Settings > API Keys
4. أضف الـ API Key في متغيرات البيئة

## إعداد قاعدة البيانات

### MongoDB Atlas (موصى به)

1. اذهب إلى [MongoDB Atlas](https://cloud.mongodb.com/)
2. أنشئ cluster مجاني
3. احصل على connection string وأضفه في `MONGO_URI`

### MongoDB محلي

```bash
# تثبيت MongoDB
sudo apt update
sudo apt install mongodb

# تشغيل MongoDB
sudo systemctl start mongodb
sudo systemctl enable mongodb
```

## API Endpoints الجديدة

### النشرة الإخبارية

```bash
POST /api/public/newsletter/subscribe    # اشتراك في النشرة
GET  /api/public/newsletter/verify       # تأكيد الاشتراك
POST /api/public/newsletter/unsubscribe  # إلغاء الاشتراك

# حملات البريد (للإدارة)
POST /api/public/newsletter/campaigns/follow-up
POST /api/public/newsletter/campaigns/newsletter
GET  /api/public/newsletter/campaigns/:id/stats
```

### Webhooks للـ Email Service Providers

```bash
POST /api/public/newsletter/webhooks/sendgrid
POST /api/public/newsletter/webhooks/mailgun
```

## تشغيل المشروع

### الباك إند

```bash
cd marketing-api
npm install
npm run start:dev
```

### الفرونت إند

```bash
cd LandingPage
npm install
npm run dev
```

## التحقق من الإعداد

### اختبار نظام البريد

1. أرسل نموذج تواصل من الموقع
2. تحقق من استلام البريد في صندوق الوارد
3. تحقق من استلام إشعار في بريد الدعم

### اختبار Google Analytics

1. افتح الموقع في متصفح
2. تحقق من ظهور الـ events في Google Analytics Real-time

### اختبار النشرة الإخبارية

1. اشترك في النشرة الإخبارية من الموقع
2. تحقق من استلام بريد التأكيد
3. تأكد من حفظ الاشتراك في قاعدة البيانات
4. اختبر إرسال حملة متابعة تلقائية

### اختبار لوحة الأدمن

1. اذهب إلى `/admin/login` في المتصفح
2. ادخل كلمة المرور: `admin123456`
3. تحقق من الوصول إلى لوحة التحكم
4. جرب عرض التذاكر وقائمة الانتظار والنشرة الإخبارية

### اختبار قاعدة البيانات

1. تحقق من حفظ التذاكر في MongoDB
2. تحقق من إنشاء جداول التذاكر والـ waitlist والنشرة الإخبارية
3. اختبر حملات المتابعة والنشرة الإخبارية

## إعداد كلمة مرور الأدمن

للدخول إلى لوحة تحكم الأدمن، استخدم كلمة المرور التالية في متغيرات البيئة:

```bash
ADMIN_PASSWORD=admin123456
```

**تحذير**: غير كلمة المرور هذه في الإنتاج واستخدم كلمة مرور قوية!

## ملاحظات مهمة

1. **لا تشارك ملف .env** - يحتوي على مفاتيح حساسة
2. **استخدم متغيرات بيئة مختلفة للإنتاج والتطوير**
3. **غير كلمة مرور الأدمن الافتراضية في الإنتاج**
4. **فعل 2FA على حسابات Google و SendGrid**
5. **راقب استخدام API Keys بانتظام**
6. **احفظ نسخ احتياطية من قاعدة البيانات بانتظام**
