# marketing-api (Waitlist)

خدمة صغيرة لاستقبال نموذج المهتمين من صفحة اللاندنج.

## التشغيل محليًا
```bash
cp .env.example .env
# عدّل CORS_ORIGINS و MONGO_URI إن لزم
npm ci
npm run start:dev
```

## Docker (محلي/سيرفر)
```bash
cp .env.example .env
# عدّل CORS_ORIGINS و TURNSTILE_SECRET والداتا بيز
docker compose up -d --build
```

## المسار العام
`POST /api/public/waitlist-leads`

### Body مثال
```json
{
  "email": "t@example.com",
  "name": "Tester",
  "phone": "7xxxxxxxx",
  "hasStore": "yes",
  "platform": "Zid",
  "interest": "assistant",
  "notes": "hello",
  "utm_source": "twitter",
  "utm_medium": "cpc",
  "utm_campaign": "launch",
  "utm_term": "ai",
  "utm_content": "ad1",
  "pageUrl": "https://your-landing.com/?utm_source=twitter",
  "referrer": "https://twitter.com",
  "sessionId": "abc123",
  "company": ""
}
```

### Headers
- `Content-Type: application/json`
- `cf-turnstile-token: <token>` (اختياري؛ مطلوب إذا وضعت TURNSTILE_SECRET)

## Nginx
انقل `nginx/api.conf` إلى `/etc/nginx/sites-available/marketing-api.conf` ثم:
```bash
sudo ln -s /etc/nginx/sites-available/marketing-api.conf /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d api.your-landing.com
```
