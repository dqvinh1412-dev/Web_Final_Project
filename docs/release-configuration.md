# Chạy local và chuẩn bị Render

Dùng Node 22.16.x hoặc phiên bản tương thích với yêu cầu Node >=22.13 của repo. Mở FE_Web_Project trong VS Code. Ở root chạy `npm.cmd ci` khi chưa có dependencies, sau đó `npm.cmd run dev`. Ở terminal thứ hai vào `backend`, cài từ lockfile khi cần và chạy `npm.cmd run dev`. Backend mặc định cổng 4000. Dùng `VITE_USE_MOCK_AUTH=true` cho demo local. REST auth yêu cầu JWT secret hợp lệ và DB được phê duyệt.

| Biến | Nơi đặt | Yêu cầu | Mục đích và hành vi khi thiếu | Ví dụ an toàn |
|---|---|---|---|---|
| VITE_API_BASE_URL | Frontend | Có khi host riêng | Base backend của auth và catalog, mặc định localhost:4000 | https://api.example.test |
| VITE_USE_MOCK_AUTH | Frontend | false cho auth thật | Mặc định dùng tài khoản demo local | true |
| PORT | Backend | Tùy môi trường | Mặc định 4000, Render cấp port cho web service | 4000 |
| CORS_ALLOWED_ORIGINS | Backend | Có trên Render nếu chưa đặt FRONTEND_URL | Danh sách origin HTTPS phân cách dấu phẩy. Nếu trống, dùng FRONTEND_URL hoặc origin Vite local | https://app.example.test |
| FRONTEND_URL | Backend | Tùy chọn | Fallback origin CORS | http://localhost:5173 |
| DATABASE_URL | Backend | Có với REST auth/watchlist/comments | Catalog và health vẫn đọc được khi không truy cập DB. Route yêu cầu DB có thể lỗi | Để trống trong file mẫu |
| JWT_SECRET | Backend | Có với REST auth | Chuỗi ngẫu nhiên tối thiểu 32 ký tự. Backend từ chối ký hoặc xác minh khi thiếu/yếu | Để trống trong file mẫu |
| JWT_EXPIRES_IN | Backend | Tùy chọn | Thời hạn access token, mặc định 7d | 7d |
| TMDB_READ_ACCESS_TOKEN | Backend | Tùy chọn | Thiếu hoặc bị thu hồi dùng AniList/catalog fallback | Để trống |
| YOUTUBE_API_KEY | Backend | Tùy chọn | Cho script xác minh nguồn video, player embed không cần key | Để trống |

## Release trên Render, sau khi được duyệt

- Kiểm tra static service đang dùng root repo, build command theo `render.yaml`, output `dist`, SPA rewrite về `/index.html` và Node pin 22.16.0. Thiết lập `VITE_API_BASE_URL` trước khi build.
- Blueprint hiện chỉ mô tả static site. Backend cần Web Service riêng có root `backend`, build `npm ci --include=dev && npm run db:generate`, start `npm start`, Node cùng phiên bản, health path `/health`. Health kiểm tra process Express, không xác nhận DB/provider.
- Bật chế độ auth thật sau khi kiểm tra origin, DB và JWT. Google login và cấp reset qua email cần triển khai tích hợp backend thật. Demo frontend mock dùng riêng cho trình diễn. Quy trình legacy đi thẳng từ API reset request tới token đã được tắt.
- Xác minh HTTPS/CORS từ origin frontend, `/health`, catalog, TMDB fallback và login/watchlist/comments bằng tài khoản test trên môi trường được duyệt. `VITE_*` là public. Không lưu secret ở frontend, build log hoặc ảnh.

## Checklist xoay thông tin xác thực

1. Leader kiểm tra screenshot đã chia sẻ, phạm vi ai xem được và môi trường dùng từng credential. Ưu tiên mật khẩu hoặc role của Neon, khóa JWT đã dùng, TMDB credential, YouTube/Google Cloud key, Render deploy hook và các AWS/Neon add-on key nếu có xuất hiện. Xem lịch sử truy cập và usage theo từng dịch vụ. Không gửi giá trị secret qua chat.
2. Tạo credential thay thế trong console nhà cung cấp. Cập nhật `backend/.env` local và Render Environment Variables/secret store, cùng CI secret nếu liên quan. Chặn lộ dữ liệu từ ảnh/log cũ theo quy trình nhóm. Với JWT dự kiến phiên cũ hết hiệu lực, chuẩn bị đăng nhập lại.
3. Xác minh kết nối trên môi trường được duyệt, health, đăng nhập lại, đọc catalog, TMDB/YouTube quota và dữ liệu cần thiết. Thu hồi credential cũ sau khi xác nhận secret mới đã được áp dụng, hoặc ngay khi incident yêu cầu. Người dùng và leader quyết định thời điểm.
4. Kiểm tra cấu hình public build chỉ có giá trị frontend, cả Git hiện tại và lịch sử liên quan. `.gitignore` chỉ ngăn stage mặc định, không thu hồi secret hoặc xóa ảnh đã chia sẻ.

## Database test và kế hoạch đồng bộ Neon

Chạy `npm.cmd run db:seed -- --validate-only` trong `backend` để xác minh 21 mục offline. PostgreSQL integration cần DB local riêng được xác nhận là `yumezone_test` trên loopback, đã áp đúng Prisma schema. Thiết lập DATABASE_URL cục bộ bằng file riêng trong môi trường thử, xác nhận hostname/tên DB và backup nếu có dữ liệu. Chạy seed local-test một lần, kiểm tra ID, chạy lần hai kiểm tra không trùng. Dùng lỗi có chủ đích trong fixture của DB test riêng để kiểm rollback. Mặc định dự án chỉ chạy validation-only.

Quy trình Neon đề xuất thực hiện sau phê duyệt riêng. Chụp backup/snapshot, lấy danh sách MediaCatalog ID và metadata bằng quyền đọc, so với catalog JSON và xuất dry-run chỉ gồm ID thêm, cập nhật, giữ lại, không đụng bản ghi khác. Leader duyệt từng nhóm và cửa sổ thao tác. Nếu duyệt ghi, dùng transaction upsert idempotent chỉ trên các ID đã duyệt, giữ ID và quan hệ watchlist/comment. Xác minh count, liên kết và contract trên staging trước. Khi có lỗi trước commit, rollback transaction. Sau commit dùng bản backup hoặc bản ghi trước cập nhật để khôi phục có duyệt, kiểm tra khóa ngoại trước khi tháo bất kỳ ID mới nào. Giữ schema hiện tại. Chưa chạy đồng bộ hay integration thật trong Phase 5.
