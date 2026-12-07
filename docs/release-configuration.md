# Chạy local và chuẩn bị Render

Dùng Node 22.16.x hoặc phiên bản tương thích với yêu cầu Node >=22.13 của repo. Mở `FE_Web_Project` trong VS Code. Ở root chạy `npm.cmd ci` khi chưa có dependencies, đặt `VITE_USE_MOCK_AUTH=true` trong `.env.local` cho demo, rồi chạy `npm.cmd run dev`. Demo đọc catalog bundled và phát các nguồn đã duyệt ngay cả khi backend không chạy. Dùng tài khoản test riêng cho mock auth.

Khi cần backend, mở terminal thứ hai trong `backend`, cài dependency bằng `npm.cmd ci`, chạy `npm.cmd run db:generate` rồi `npm.cmd run dev`. Backend mặc định ở cổng 4000. Sao chép `.env.example` vào `.env` ở đúng thư mục rồi thiết lập biến tương ứng. REST auth yêu cầu JWT secret hợp lệ và DB được phê duyệt.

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

- GitHub Actions hiện chỉ chạy CI. Việc triển khai sẽ được cấu hình lại sau khi production được nghiệm thu. render.yaml vẫn mô tả Blueprint static site, nhưng không xác định Auto-Deploy của service đã tạo trong Render. Kiểm tra và quản lý Auto-Deploy riêng trong Render Dashboard.
- Kiểm tra static service đang dùng root repo, build command theo `render.yaml`, output `dist`, SPA rewrite về `/index.html` và Node pin 22.16.0. Thiết lập `VITE_API_BASE_URL` trước khi build.
- Blueprint hiện chỉ mô tả static site. Backend cần Web Service riêng có root `backend`, build `npm ci --include=dev && npm run db:generate`, start `npm start`, Node cùng phiên bản, health path `/health`. Health kiểm tra process Express, không xác nhận DB/provider.
- Đặt `VITE_USE_MOCK_AUTH=false` lúc build frontend release, sau khi xác nhận origin, DB và JWT. Nếu JWT thiếu hoặc ngắn hơn 32 ký tự, register/login trả 503 trước bước truy cập DB. Google OAuth và cấp reset qua email vẫn cần tích hợp backend thật. Mock auth chỉ dùng cho demo local.
- Xác minh HTTPS/CORS từ origin frontend, `/health`, catalog, TMDB fallback và login/watchlist/comments bằng tài khoản test trên môi trường được duyệt. `VITE_*` là public. Không lưu secret ở frontend, build log hoặc ảnh.

## Checklist xoay thông tin xác thực

1. Leader kiểm tra screenshot đã chia sẻ, phạm vi ai xem được và môi trường dùng từng credential. Ưu tiên mật khẩu hoặc role của Neon, khóa JWT đã dùng, TMDB credential, YouTube/Google Cloud key, Render deploy hook và các AWS/Neon add-on key nếu có xuất hiện. Xem lịch sử truy cập và usage theo từng dịch vụ. Không gửi giá trị secret qua chat.
2. Tạo credential thay thế trong console nhà cung cấp. Cập nhật `backend/.env` local và Render Environment Variables/secret store, cùng CI secret nếu liên quan. Chặn lộ dữ liệu từ ảnh/log cũ theo quy trình nhóm. Với JWT dự kiến phiên cũ hết hiệu lực, chuẩn bị đăng nhập lại.
3. Xác minh kết nối trên môi trường được duyệt, health, đăng nhập lại, đọc catalog, TMDB/YouTube quota và dữ liệu cần thiết. Thu hồi credential cũ sau khi xác nhận secret mới đã được áp dụng, hoặc ngay khi incident yêu cầu. Người dùng và leader quyết định thời điểm.
4. Kiểm tra cấu hình public build chỉ có giá trị frontend, cả Git hiện tại và lịch sử liên quan. `.gitignore` chỉ ngăn stage mặc định, không thu hồi secret hoặc xóa ảnh đã chia sẻ.

## Database test và kế hoạch đồng bộ Neon

Chạy `npm.cmd run db:seed -- --validate-only` trong `backend` để xác minh 23 mục offline. PostgreSQL integration cần DB local riêng được xác nhận là `yumezone_test` trên loopback, đã áp đúng Prisma schema. Đặt `DATABASE_URL` của DB test vào môi trường tiến trình, xác nhận hostname/tên DB và backup nếu có dữ liệu. Sau khi được duyệt test, chạy `npm.cmd run db:seed -- --apply-local-test` hai lần và so sánh số bản ghi, khóa và liên kết. Dùng fixture giao dịch trên DB test để xác minh rollback. Mặc định dự án chỉ chạy validation-only.

### Đối chiếu Neon read-only và dry-run

Sau khi quyền đọc được phê duyệt, leader mở phiên SQL bằng role read-only. Truy vấn dưới đây chỉ lấy dữ liệu catalog cần đối chiếu. Giữ kết quả trong phạm vi nhóm.

```sql
BEGIN READ ONLY;
SET LOCAL statement_timeout = '5s';
SELECT id FROM media_catalog ORDER BY id;
SELECT id, title, video_source, latest_release, episodes
FROM media_catalog
WHERE id IN ('laid-off-cheat-mage', 'gundam-unicorn-re0096')
ORDER BY id;
ROLLBACK;
```

Lấy danh sách canonical ở root mà không kết nối DB:

```powershell
node -e "const rows=require('./backend/src/media/catalog.json'); console.log(rows.map(row=>row.id).sort().join('\n'))"
```

Đối chiếu ID và các trường catalog với `backend/src/media/catalog.json`. Lập dry-run theo từng ID: **thêm** nếu thiếu, **cập nhật** nếu khác hoặc **giữ nguyên** nếu trùng. Ani-One phải có nguồn tập 1–9, Gundam tập 1–2. ID chỉ tồn tại ở DB được liệt kê riêng để review. Không đưa tên tài khoản hoặc nội dung bình luận vào dry-run.

Sau phê duyệt ghi riêng, tạo Neon branch/snapshot hoặc backup có kiểm tra khả năng khôi phục và giữ bản trước-cập-nhật cho hai ID. Thử upsert cùng dữ liệu hai lần trên staging trong transaction, xác minh không tăng bản ghi và giữ nguyên liên kết `user_watchlist_progress` và `media_comments`. Áp chỉ các ID đã duyệt bằng upsert idempotent theo khóa chính. Seed CLI hiện tại chỉ hỗ trợ ghi vào DB test loopback và phải tiếp tục giữ guard. Nếu lỗi trước commit, rollback transaction. Sau commit, khôi phục các trường từ bản backup theo quy trình được duyệt. Với ID mới đã có quan hệ, không xóa tùy tiện vì schema dùng cascade theo media ID. Final Review chưa chạy bất kỳ bước truy vấn hay ghi Neon nào.

## Cấu hình provider

- `TMDB_READ_ACCESS_TOKEN` cấp từ TMDB và lưu phía backend. Endpoint metadata của Express đọc token này. Thiếu token thì dùng AniList/catalog theo mapping đã duyệt.
- `YOUTUBE_API_KEY` dùng cho YouTube Data API v3 ở backend khi xác minh video và playlist. Playback dùng YouTube IFrame API. Chạy import CLI dry-run theo [manifest Ani-One và hướng dẫn](media-source-strategy.md#bản-nháp-nhập-anime).
- Leader duyệt dependency audit, xác nhận credential trên Render, chạy smoke test auth thật trên môi trường được duyệt và hoàn thành đối chiếu DB trước khi quyết định production release. [Render Static Sites](https://render.com/docs/static-sites) · [Render Web Services](https://render.com/docs/web-services)
