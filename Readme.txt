============================================
NOTEAPP - ĐỒ ÁN CUỐI KỲ (FINAL PROJECT)
Web Programming & Applications (503073)
============================================

I. CÔNG NGHỆ SỬ DỤNG
--------------------
- Backend: Laravel 12 (PHP 8.3) + Sanctum (Bearer token auth) + Laravel Reverb (WebSocket)
- Frontend: React 19 + Vite + React Router + Zustand + TailwindCSS 3 + vite-plugin-pwa
- DB: SQLite (dev) hoặc MySQL 8 (docker-compose)
- Offline: IndexedDB + Service Worker (workbox)

II. CHẠY VỚI DOCKER COMPOSE (KHUYÊN DÙNG)
-----------------------------------------
Yêu cầu: Docker Desktop.

  cd <thư mục dự án>
  docker compose up --build

Sau khi build:
  - Frontend:  http://localhost:5173
  - Backend:   http://localhost:8000
  - Reverb WS: ws://localhost:8080
  - MySQL:     localhost:3306 (user: noteapp / pass: noteapp / db: noteapp)

Backend tự chạy migration khi khởi động. Mail gửi đi được ghi vào storage/logs/laravel.log
(MAIL_MAILER=log) — mở file log để lấy link kích hoạt / OTP đặt lại mật khẩu khi demo.

III. CHẠY THỦ CÔNG (KHÔNG DÙNG DOCKER)
--------------------------------------
Yêu cầu: PHP >= 8.2 + Composer 2, Node >= 20.

1) Backend (Laravel)
   cd backend
   composer install
   (file .env đã có sẵn, dùng SQLite — database/database.sqlite)
   php artisan migrate --force
   php artisan storage:link
   php artisan serve --port=8000

   (Tùy chọn) Khởi động WebSocket server:
   php artisan reverb:start --host=127.0.0.1 --port=8080

2) Frontend (React)
   cd frontend
   npm install
   npm run dev    -> http://localhost:5173

3) Mở http://localhost:5173 trong trình duyệt.

IV. TÀI KHOẢN DEMO (đã seed sẵn)
--------------------------------
Sau khi chạy `php artisan migrate:fresh --seed` hoặc `docker compose up --build`,
2 tài khoản sau đã có sẵn:

   1) demo1@demo.com / demo1234   (Thịnh Đẹp Trai — chủ ghi chú)
      - 4 ghi chú (1 ghim, 1 có mật khẩu "1234")
      - 3 nhãn: công việc / cá nhân / ý tưởng
      - Đã share 2 ghi chú cho demo2

   2) demo2@demo.com / demo1234   (hehe — người nhận chia sẻ)
      - 1 ghi chú riêng
      - 2 ghi chú nhận từ demo1 (1 view, 1 edit)

Mở 2 trình duyệt, login 2 tài khoản, mở cùng ghi chú "Ý tưởng app NoteApp"
để demo realtime collaboration.

V. KIỂM TRA EMAIL (KÍCH HOẠT / OTP)
-----------------------------------
Mặc định MAIL_MAILER=log: email được ghi vào
  backend/storage/logs/laravel.log
Mở file log, tìm dòng "Activation" hoặc "OTP" để lấy token/OTP.
Để dùng email thật, chỉnh MAIL_* trong backend/.env.

VI. BẢN ĐỒ TÍNH NĂNG <-> RUBRIC (28 TIÊU CHÍ)
---------------------------------------------
1.  Đăng ký                       — /register
2.  Kích hoạt qua link email      — /activate?token=...
3.  Đăng nhập / Đăng xuất         — /login + menu
4.  Đặt lại mật khẩu (link + OTP) — /forgot-password, /reset-password
5.  Xem hồ sơ + avatar            — /profile
6.  Chỉnh sửa hồ sơ + avatar      — /profile
7.  Đổi mật khẩu                  — /profile (Đổi mật khẩu)
8.  Tùy chọn người dùng           — /preferences (font/màu/sáng-tối)
9.  Hiển thị List view            — toggle ☰ trong /
10. Hiển thị Grid view            — mặc định trong /
11. Tạo ghi chú                   — nút "+ Ghi chú"
12. Cập nhật                      — cùng giao diện editor (không tách)
13. Xóa (có confirm)              — biểu tượng 🗑️ + dialog xác nhận
14. Tự động lưu (không nút Save)  — debounce 500ms trong NoteEditor
15. Đính kèm hình ảnh             — nút "📎 Thêm hình"
16. Ghim lên đầu                  — biểu tượng 📌
17. Tìm kiếm trực tiếp (live)     — debounce 300ms, không có nút Tìm
18. Quản lý nhãn (CRUD)           — Modal Nhãn
19. Gắn nhãn cho ghi chú          — trong editor
20. Lọc theo nhãn                 — chips trên trang Notes
21. Bật/tắt mật khẩu ghi chú      — nút 🔒 trong editor
22. Bảo vệ + đổi mật khẩu         — yêu cầu mật khẩu cũ + nhập mới x2
23. Chia sẻ + nhận chia sẻ        — Share dialog; /shared cho người nhận
24. Cộng tác realtime             — Laravel Reverb + Echo (private channel)
25. UI/UX                         — TailwindCSS, transitions, modals, toasts
26. Responsive                    — breakpoint sm/md/lg cho mobile/tablet/desktop
27. PWA + Offline                 — manifest + sw.js + IndexedDB cache
28. Triển khai trực tuyến         — docker-compose.yml chạy nguyên stack

VII. CẤU TRÚC THƯ MỤC
---------------------
  backend/        Laravel API
  frontend/       React SPA (PWA)
  docker-compose.yml
  Readme.txt
  CLAUDE.md       (đặc tả đề bài)

VIII. GHI CHÚ KHI CHẤM
----------------------
- Tất cả URL dùng đường dẫn tương đối / biến môi trường (VITE_API_URL).
- Project đặt ở root, không nằm trong thư mục con.
- Để xem realtime hoạt động: mở 2 trình duyệt khác nhau, đăng nhập 2 tài khoản,
  chia sẻ một ghi chú quyền Chỉnh sửa, mở cùng ghi chú và gõ — nội dung
  cập nhật giữa 2 phiên.
- Offline demo: tắt mạng / mở DevTools > Network > Offline, reload trang
  ghi chú vẫn hiển thị (lấy từ IndexedDB).
