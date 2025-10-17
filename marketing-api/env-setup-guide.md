# دليل إعداد متغيرات البيئة

## ملف .env المطلوب

انسخ هذا المحتوى إلى ملف `.env` في مجلد `marketing-api`:

```bash
# Database Configuration
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/kaleem?retryWrites=true&w=majority
MONGO_DB=kaleem

# Security & Authentication
JWT_SECRET=your-256-bit-secret-key-for-jwt-tokens-here-make-it-long-and-random
TURNSTILE_SECRET=your-cloudflare-turnstile-secret-key-here
ADMIN_PASSWORD=your-admin-password-here-change-this-in-production

# Email Configuration (SendGrid)
SENDGRID_API_KEY=SG.your_sendgrid_api_key_here_from_sendgrid_dashboard
FROM_EMAIL=noreply@kaleem-ai.com
FROM_NAME=كليم - Kaleem
SUPPORT_EMAIL=support@kaleem-ai.com

# Application URLs
FRONTEND_URL=https://kaleem-ai.com
ADMIN_URL=https://admin.kaleem-ai.com

# Server Configuration
PORT=3000
NODE_ENV=development

# CORS Origins (comma separated)
CORS_ORIGINS=https://kaleem-ai.com,https://admin.kaleem-ai.com,http://localhost:3000,http://localhost:5173,http://127.0.0.1:5173

# Google Analytics (optional)
GA_MEASUREMENT_ID=G-XXXXXXXXXX

# Sentry DSN (optional - for error monitoring)
SENTRY_DSN=https://your-sentry-dsn@sentry.io/project-id
```

## الحصول على القيم المطلوبة

### 1. MongoDB Atlas

1. اذهب إلى [MongoDB Atlas](https://cloud.mongodb.com/)
2. أنشئ cluster مجاني
3. احصل على connection string من "Connect" > "Connect your application"
4. استبدل `<username>`, `<password>`, و `<database>` بالقيم الصحيحة

### 2. SendGrid

1. اذهب إلى [SendGrid](https://sendgrid.com/)
2. أنشئ حساب وفعل خدمة البريد
3. اذهب إلى Settings > API Keys
4. أنشئ API Key جديد واحفظ القيمة

### 3. Google Analytics 4

1. اذهب إلى [Google Analytics](https://analytics.google.com/)
2. أنشئ حساب جديد أو استخدم موجود
3. احصل على Measurement ID (يبدأ بـ G-XXXXXXXXXX)
4. في Admin > Property > Data Streams > Web

### 4. Cloudflare Turnstile

1. اذهب إلى [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. اذهب إلى Turnstile > Add Site
3. أنشئ موقع جديد واحصل على Site Key و Secret Key

### 5. إعدادات الأمان

- **JWT_SECRET**: أنشئ سلسلة عشوائية طويلة (256 بت على الأقل)
- **ADMIN_PASSWORD**: اختر كلمة مرور قوية وغيرها في الإنتاج
- **TURNSTILE_SECRET**: من Cloudflare Turnstile

## كيفية التشغيل

```bash
# نسخ ملف البيئة
cp env-setup-guide.md ../.env

# تحديث القيم في .env
nano .env

# تشغيل الخادم
npm run start:dev
```

## ملاحظات مهمة

1. **لا تشارك ملف .env** - يحتوي على مفاتيح حساسة
2. **استخدم متغيرات مختلفة للتطوير والإنتاج**
3. **احفظ كلمة مرور الأدمن في مكان آمن**
4. **فعل 2FA على جميع الحسابات الخارجية**
5. **راقب استخدام API Keys بانتظام**
