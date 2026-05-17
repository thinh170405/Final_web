# Hướng dẫn deploy public (Railway + Vercel)

## A. Backend Laravel → Railway

### 1. Chuẩn bị
- Push project lên GitHub (cả `backend/`, `frontend/`, `docker-compose.yml`)
- Tạo tài khoản: https://railway.app

### 2. Tạo project trên Railway
1. **New Project → Deploy from GitHub repo** → chọn repo
2. Khi prompt "Detected language", chọn root dir = `backend`
3. Railway tự đọc `backend/Dockerfile` + `backend/railway.json`

### 3. Thêm MySQL
- **+ New → Database → MySQL** trong cùng project
- Railway tự inject biến môi trường: `MYSQLHOST`, `MYSQLPORT`, `MYSQLDATABASE`, `MYSQLUSER`, `MYSQLPASSWORD`

### 4. Cấu hình env cho backend service
Vào service Backend → Variables → thêm:

```
APP_NAME=NoteApp
APP_ENV=production
APP_KEY=base64:+zmkFOKiVtMi2prQOjr9zPHECleKnMab1PIpaPmeOIU=
APP_DEBUG=false
APP_URL=https://<railway-backend-url>
FRONTEND_URL=https://<vercel-frontend-url>

DB_CONNECTION=mysql
DB_HOST=${{MySQL.MYSQLHOST}}
DB_PORT=${{MySQL.MYSQLPORT}}
DB_DATABASE=${{MySQL.MYSQLDATABASE}}
DB_USERNAME=${{MySQL.MYSQLUSER}}
DB_PASSWORD=${{MySQL.MYSQLPASSWORD}}

SESSION_DRIVER=database
CACHE_STORE=database
QUEUE_CONNECTION=database

BROADCAST_CONNECTION=reverb
REVERB_APP_ID=noteapp
REVERB_APP_KEY=noteappkey
REVERB_APP_SECRET=noteappsecret
REVERB_HOST=<railway-reverb-service>.railway.app
REVERB_PORT=443
REVERB_SCHEME=https

MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=<your-gmail>
MAIL_PASSWORD=<gmail-app-password>
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=<your-gmail>
MAIL_FROM_NAME=NoteApp
```

### 5. Generate public domain
- Service Backend → Settings → Networking → **Generate Domain**
- Copy URL → cập nhật `APP_URL` ở trên

### 6. Reverb (WebSocket) — service riêng
Cách dễ nhất: thêm **service Reverb** chạy từ cùng repo nhưng khác start command:
- Duplicate backend service (hoặc thêm service mới chỉ repo)
- Override start: `php artisan reverb:start --host=0.0.0.0 --port=$PORT`
- Generate domain cho service này (WS dùng wss://)
- Cập nhật `REVERB_HOST` ở backend env và `VITE_REVERB_HOST` ở frontend Vercel env

### 7. Update CORS cho frontend
Sửa `backend/config/cors.php`:
```php
'allowed_origins' => [env('FRONTEND_URL', 'http://localhost:5173')],
```

### 8. Seeder demo data (chạy 1 lần)
Vào Railway → Backend service → tab **Settings → Deploy** → Custom start command tạm thời:
```
php artisan migrate --force && php artisan db:seed --force && php artisan storage:link && php artisan serve --host=0.0.0.0 --port=$PORT
```
Sau khi deploy 1 lần thành công, đổi lại start command bỏ `db:seed`.

---

## B. Frontend React → Vercel

### 1. Import GitHub repo
- https://vercel.com/new → Import → chọn repo
- **Root Directory: `frontend`**
- Vercel auto-detect Vite

### 2. Env variables (Vercel project → Settings → Environment Variables)
```
VITE_API_URL=https://<railway-backend-url>/api
VITE_APP_URL=https://<railway-backend-url>
VITE_REVERB_KEY=noteappkey
VITE_REVERB_HOST=<railway-reverb-domain>
VITE_REVERB_PORT=443
VITE_REVERB_SCHEME=https
```

### 3. Deploy
- Bấm **Deploy** → đợi build (~1 phút)
- Vercel tự cấp domain `*.vercel.app`

---

## C. Verify sau deploy

1. Mở URL Vercel → đăng nhập với `alice@demo.com` / `demo1234` (đã seed)
2. Test tạo note, share, realtime
3. Inspect Network tab → API calls đi đến URL Railway

---

## D. Phương án thay thế: chạy local qua docker-compose

Nếu không muốn deploy public, dùng `docker compose up --build` (đã có sẵn `docker-compose.yml`).
URL chấm: http://localhost:5173 — yêu cầu giảng viên cài Docker Desktop.

Điền vào file `Rubrik.docx`:
```
URL: (docker-compose, chạy local)
User: alice@demo.com / demo1234
User: bob@demo.com   / demo1234
```

---

## E. Free-tier limits

| Dịch vụ | Free |
|---|---|
| Railway | $5 credit/tháng (~500 giờ) — đủ demo 1-2 tuần |
| Vercel Hobby | Unlimited builds, 100GB bandwidth |
| Gmail SMTP | 500 email/ngày |

Sau khi giảng viên chấm xong, có thể tạm dừng Railway để khỏi tốn credit.
