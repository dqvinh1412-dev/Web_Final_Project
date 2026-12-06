# Anime Sub — PostgreSQL Backend & Hướng Dẫn Bảo Vệ Đồ Án

Tài liệu này hướng dẫn cài đặt, chạy **Back-End Node.js + Express + PostgreSQL (Prisma ORM)** và tổng hợp bộ câu trả lời vấn đáp khi giảng viên hỏi về phần Back-End & Cơ sở dữ liệu.

---

## 1. Cấu trúc thư mục Back-End (`backend/`)

```text
backend/
├── prisma/
│   ├── schema.prisma          # Sơ đồ 5 bảng PostgreSQL (Prisma ORM) & Khóa ngoại (ERD)
│   ├── postgresql-schema.sql  # File DDL SQL thuần (chạy được trong pgAdmin 4 / DBeaver / Neon / Supabase)
│   └── seed.js                # Script nạp sẵn tài khoản demo & danh sách Anime/Manga vào PostgreSQL
├── src/
│   ├── controllers/
│   │   ├── auth.controller.js     # Xử lý Đăng ký, Đăng nhập (bcrypt + JWT), Quên/Đặt lại MK, Google OAuth
│   │   └── catalog.controller.js  # Xử lý CRUD Phim/Truyện, Lịch chiếu, Watchlist 5 trạng thái & Bình luận Spoiler
│   ├── middleware/
│   │   └── auth.middleware.js     # Middleware xác thực JWT (Authorization: Bearer <accessToken>)
│   ├── routes/
│   │   ├── auth.routes.js         # Định tuyến /auth/*
│   │   └── catalog.routes.js      # Định tuyến /api/*
│   ├── lib/
│   │   └── prisma.js              # Kết nối PrismaClient tới PostgreSQL
│   └── server.js                  # Entrypoint khởi chạy Express Server (Port 4000)
├── .env.example
└── package.json
```

---

## 2. Cách tạo Database PostgreSQL miễn phí trong 1 phút (Không cần thẻ Visa)

Bạn có thể dùng **1 trong 2** cách sau:

### Cách A (Nhanh nhất — Cloud PostgreSQL miễn phí trên Neon.tech hoặc Supabase)
1. Vào **[https://neon.tech](https://neon.tech)** (hoặc **[https://supabase.com](https://supabase.com)**) $\rightarrow$ Đăng nhập bằng GitHub $\rightarrow$ Bấm **New Project** (đặt tên `anime-sub`).
2. Copy chuỗi **Connection String (`postgresql://...`)**.
3. Tạo file `backend/.env` (copy từ `backend/.env.example`) và dán chuỗi vừa copy vào `DATABASE_URL`:
   ```env
   PORT=4000
   FRONTEND_URL="http://localhost:5173"
   DATABASE_URL="postgresql://user:password@ep-xxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"
   JWT_SECRET="anime_sub_super_secret_jwt_key_2026"
   ```

### Cách B (Dùng PostgreSQL cài trên máy Local — `pgAdmin 4`)
1. Mở `pgAdmin 4` $\rightarrow$ Tạo database tên `anime_sub`.
2. Trong `backend/.env`, đặt:
   ```env
   DATABASE_URL="postgresql://postgres:MAT_KHAU_CUA_BAN@localhost:5432/anime_sub?schema=public"
   ```

---

## 3. Lệnh khởi chạy Back-End & Kết nối với Front-End

Mở terminal tại thư mục `backend/`:

```powershell
cd backend
npm.cmd run db:seed -- --validate-only
npm.cmd run dev
```

- `db:seed` mặc định chỉ kiểm tra catalog JSON. Chế độ ghi `--apply-local-test` yêu cầu PostgreSQL loopback với database riêng tên `yumezone_test`, đã có schema và không dùng URL options. Chế độ này chỉ upsert catalog trong một transaction. Khi cần test auth, dùng mock auth hoặc đăng ký tài khoản trên database thử riêng.
- API catalog đọc cùng JSON với frontend. Bảng MediaCatalog vẫn cần các ID tương ứng cho khóa ngoại của comments/watchlist. Việc đồng bộ một database thật cần quy trình riêng được leader duyệt.
- Metadata TMDB dùng `TMDB_READ_ACCESS_TOKEN` trong `backend/.env`. Frontend có thể chạy trên cổng Vite mặc định và chỉ cần địa chỉ backend như bên dưới.

- Server Back-End sẽ chạy tại: `http://localhost:4000` (Kiểm tra tại `http://localhost:4000/health`).
- **Mở giao diện quản trị bảng PostgreSQL trực quan (để show cho giảng viên khi chấm bài)**:
  ```powershell
  npm run db:studio
  ```
  (Mở `http://localhost:5555` hiển thị toàn bộ 5 bảng `User`, `PasswordResetToken`, `MediaCatalog`, `UserWatchlistProgress`, `MediaComment`).

- **Chuyển Front-End từ chế độ Mock sang gọi trực tiếp PostgreSQL Back-End**:
  Tạo file `.env` ở thư mục gốc `FE_Web_Project/`:
  ```env
  VITE_USE_MOCK_AUTH=false
  VITE_API_BASE_URL=http://localhost:4000
  ```

---

## 4. Bộ Câu Hỏi & Câu Trả Lời Vấn Đáp Khi Giáo Viên Hỏi Back-End

1. **Giáo viên hỏi: *"Em thiết kế CSDL PostgreSQL gồm những bảng nào và quan hệ ra sao?"***
   - **Trả lời** (Mở file `backend/prisma/schema.prisma` hoặc `backend/prisma/postgresql-schema.sql`):
     - Hệ thống gồm **5 bảng quan hệ**:
       1. `users`: Lưu thông tin định danh (`id` UUID, `full_name`, `email` UNIQUE, `password_hash` băm bằng `bcrypt`).
       2. `password_reset_tokens`: Quan hệ `1-N` với `users` (`ON DELETE CASCADE`), lưu token khôi phục mật khẩu có thời hạn `expires_at` (30 phút).
       3. `media_catalog`: Lưu thông tin Anime/Manga, tận dụng kiểu mảng `TEXT[]` (`genres`) và `JSONB` của PostgreSQL cho `video_source` và `episodes`.
       4. `user_watchlist_progress`: Bảng trung gian nối kết quan hệ `N-N` giữa `users` và `media_catalog` với khóa duy nhất kép `UNIQUE(user_id, media_id)`, lưu đồng thời trạng thái Watchlist (`watching`, `plan_to_watch`, `completed`, `on_hold`, `dropped`) và phần trăm tiến độ tập đang xem (`progress_percent`).
       5. `media_comments`: Quan hệ `1-N` với `media_catalog` và `users`, lưu bình luận theo từng tập kèm cột `is_spoiler` (Boolean) và số lượt `likes`.

2. **Giáo viên hỏi: *"Em bảo mật mật khẩu và phân quyền API (Authentication/Authorization) ở đâu?"***
   - **Trả lời** (Mở `backend/src/controllers/auth.controller.js` và `backend/src/middleware/auth.middleware.js`):
     - Khi đăng ký (`registerUser`), mật khẩu không bao giờ lưu dạng rõ (plaintext) mà được băm bằng `bcrypt.hash(password, 10)` với salt rounds = 10.
     - Khi đăng nhập (`loginUser`), dùng `bcrypt.compare(password, user.passwordHash)` và ký JWT bằng `jwt.sign` (`signAccessToken`).
     - Các API riêng tư (`/auth/me`, `/api/watchlist`, `/api/comments`) đều đi qua middleware `requireAuth` kiểm tra header `Authorization: Bearer <accessToken>` bằng `jwt.verify`.

3. **Giáo viên hỏi: *"Khi người dùng đổi mật khẩu từ link quên mật khẩu, em xử lý tính toàn vẹn dữ liệu thế nào?"***
   - **Trả lời** (Mở hàm `resetPassword` tại dòng 160 file `backend/src/controllers/auth.controller.js`):
     - Em sử dụng **Database Transaction (`prisma.$transaction`)** để thực hiện đồng thời 2 thao tác: cập nhật `passwordHash` mới trong bảng `users` VÀ xóa ngay bản ghi token trong bảng `password_reset_tokens` để đảm bảo mỗi link reset chỉ dùng được đúng 1 lần duy nhất (Single-use token).
