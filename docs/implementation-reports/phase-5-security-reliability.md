# YumeZone · Phase 5 Security, reliability và release readiness

## Git và trạng thái

Phase 4 đã commit local tại `7951d05`, message `feat: improve playback experience and responsive media discovery`. Nhánh `feat/anime-api-playback-integration`. Phase 5 ở working tree để review. Hai package file backend của leader và báo cáo Phase 0 giữ nguyên trạng thái ban đầu. Không sync Neon hoặc deploy.

## Security findings và xử lý

| Mức | Phát hiện | Xử lý |
|---|---|---|
| Cao | Backend có khóa JWT mặc định từng nằm trong repo và example. | Bắt buộc khóa backend tối thiểu 32 ký tự, không dùng khóa mặc định, chỉ chấp nhận HS256 và subject hợp lệ. File local hiện chưa đáp ứng độ dài. Nếu môi trường đã dùng khóa mặc định, leader cần thay khóa và yêu cầu đăng nhập lại. |
| Cao | Luồng Google mô phỏng backend cấp phiên cho tài khoản demo và luồng forgot-password trả reset token trực tiếp. | Hai route trả 503 cho đến khi có Google OAuth/email thật. UI Google chỉ hiện trong frontend mock. Auth responses có no-store. Credential auth vẫn cần JWT và DB hợp lệ. |
| Trung bình | API status Neon công khai chi tiết môi trường và gọi upstream không cần thiết. | Chỉ trả cờ cấu hình Postgres, không truy vấn DB hoặc upstream. /health vẫn là liveness. |
| Trung bình | CORS chỉ có một origin, ghi watchlist/comment ép kiểu đầu vào và mặc định 55%. | Allowlist origin cụ thể, body JSON 32 KiB, kiểm tra ID và payload trước khi ghi, mặc định tiến độ server 0. Route ghi vẫn dùng JWT và Prisma theo user. |
| Cần xử lý trước release | Credentials từng xuất hiện trong ảnh đã chia sẻ. | Leader đánh giá phạm vi tiếp cận và xoay credential theo checklist. Phase 5 không thay các giá trị đang dùng. |

`backend/.env`, `.env.local` và `.env.production` được ignore. Quét exact-match giá trị local độ dài từ 12 trong tracked text và patch lịch sử giới hạn từ Phase 1 đến checkpoint không thấy match. Không có tên VITE_* dạng secret trong file frontend đã kiểm, staged diff rỗng. Phép quét có phạm vi, không chứng minh ảnh hoặc hệ thống bên ngoài an toàn. TMDB token có cấu hình, YouTube key chưa cấu hình và chỉ dùng cho script backend. Upstream metadata chỉ nhận internal ID có trong danh mục và URL cố định. Log provider chỉ gồm nhãn, nhóm lỗi, HTTP status và thời gian. [Cấu hình và checklist rotation](../release-configuration.md)

## Provider reliability

Giữ timeout TMDB 4 giây, client 5 giây, cache thành công 60 giây và lỗi 10 giây, tối đa bốn upstream TMDB đồng thời và gộp theo ID. TMDB đọc Retry-After dạng giây hoặc HTTP-date, cooldown 1 giây đến 15 phút, mặc định 30 giây khi thiếu header. AniList dùng cooldown tương tự trong phiên trình duyệt. Không auto-retry. Frontend kiểm tra trường metadata, từ chối still ngoài host ảnh TMDB, bỏ qua dữ liệu sai và kết thúc loading bằng fallback. 401/403, 429, 5xx, timeout, lỗi mạng và dữ liệu rỗng/sai đều giữ catalog hoạt động.

HTTP Express local với PostgreSQL giả xác nhận TMDB live Oshi S2 trả 13 tập, Tokyo Blade đầu dải, Reze trả phim 100 phút. Body không chứa giá trị token đã kiểm. Smoke cũng thấy health 200, CORS chỉ cấp header cho origin được duyệt, Google/reset 503, watchlist thiếu JWT 401, JSON lỗi 400 và status Neon chỉ có cờ cấu hình.

## Database safety

Schema giữ nguyên. Prisma validate dùng URL loopback giả. Seed validation-only kiểm tra đủ 21 mục mà không kết nối DB. Fixture xác minh ID trùng, validate trước transaction, rollback mô phỏng, chạy lại cùng ID và guard đích local. PostgreSQL integration vẫn pending vì chưa có DB test được xác nhận. Thiếu media ID trong Neon vẫn có thể làm ảnh hưởng watchlist/comments. Hướng dẫn test local và kế hoạch backup, đối chiếu ID, dry-run, transaction, idempotency, rollback và phê duyệt nằm trong tài liệu release. [Quy trình DB](../release-configuration.md#database-test-và-kế-hoạch-đồng-bộ-neon)

## Morevna và attribution

Đúng bản Episode 3.0.2 English: trang tác giả ghi CC BY-SA 4.0, mô tả file WebM cũng ghi BY-SA nhưng mục Licensing của Commons ghi BY. Soundtrack gồm các track có CC BY và CC BY-SA riêng, trong đó một track có ghi quyền riêng trong credits. Bỏ đường WebM đang mâu thuẫn và giữ nguồn YouTube chính thức `ecVv2IB7f5k`, oEmbed trả Morevna Project và đúng bản tiếng Anh. Giữ credit tác giả, link soundtrack và cùng work ID. Không lấy file từ YouTube. Các tác phẩm Morevna khác giữ nguồn hiện hữu. [Trang tác giả và soundtrack](https://morevnaproject.org/anime/episode-3/) · [Hồ sơ WebM](https://commons.wikimedia.org/wiki/File:Morevna_Episode_3.0.2_(English).webm) · [Video chính thức](https://www.youtube.com/watch?v=ecVv2IB7f5k)

Settings/Credits giữ logo, link và tuyên bố TMDB, link AniList và Morevna. Dữ liệu provider lấy theo yêu cầu, không lưu lâu dài trong catalog hoặc DB. [TMDB attribution](https://developer.themoviedb.org/docs/faq) · [AniList Terms](https://docs.anilist.co/guide/terms-of-use)

## Ma trận playback

| Nguồn | Bằng chứng |
|---|---|
| Solo Leveling S2, Frieren | Playback verified ở Phase 1/4. |
| Demon Slayer Hashira Training | Playback verified trên Edge Phase 5. State 1, đồng hồ tăng 0,74 → 1,44 giây. |
| Morevna Episode 3.0.2 English | Đúng title/author theo oEmbed. Route thật `/watch/morevna-demo?unit=2` dùng embed mới. Edge state 1, đồng hồ tăng 0,69 → 1,50 giây. |
| Oshi no Ko S2 và Reze Arc | Playback restricted trong phiên Edge. Player nhận lỗi thuộc nhóm 101/150 và hiển thị đúng link chính thức tương ứng `QMuajQlx64c`, `pv8A7eubPQQ`. |
| DAN DA DAN tập 1 · Muse | Lỗi 150 đã ghi ở Phase 1. Giữ link ngoài. |
| Trailer còn lại | Đã đối chiếu metadata ở Phase 1. Chưa xác nhận playback trên browser. |

Player phân biệt lỗi embed 101/150 với lỗi tải chung, giữ link chính thức. Cleanup, resume, auto-next và trailer không ghi full progress vẫn được regression test.

## Kiểm thử, file và bàn giao

Build và lint đạt. Vitest đạt 48/48, 9 file. Node fixtures đạt 14/14. Prisma validate và seed validation-only đạt. Express live TMDB và Edge headless có kết quả ở trên. Database integration thật chưa chạy. Vite cảnh báo chunk khoảng 614 kB. Exact-match secret scan trên bundle local sau build không phát hiện giá trị credential. Chưa chạy dependency audit riêng.

- Backend sửa `.env.example`, auth/catalog controllers, JWT middleware, auth/Neon routes, Express server, TMDB provider và catalog JSON. Tests thêm `backend/test/releaseSecurity.node-test.js` và mở rộng `tmdbEpisodes.node-test.js`.
- Frontend sửa Login/Register, PlaybackPlayer, auth/episode/YouTube services và các test playback/metadata. Sửa `.gitignore`, README. Thêm tài liệu release và báo cáo này.
- Known limitations gồm Apothecary Diaries, Attack on Titan Final Season và Kaiju No. 8 còn pending, Neon chưa đồng bộ, email reset/OAuth thật chưa có, browser playback không bao phủ cả catalog.
- `git diff --check` đạt. Tracked diff 22 file +186/−200 tính cả hai package file của leader, còn unstaged. File mới Phase 5 gồm 1 test backend và 2 tài liệu, tách khỏi báo cáo Phase 0 đã có. Staged diff rỗng.

Trước release, reviewer xác nhận `JWT_SECRET` mới, phạm vi rotation, Render env, smoke với auth thật trên DB riêng, và dry-run đồng bộ Neon nếu cần. Đề xuất Final Review xem patch và chốt scope phát hành, xác minh credits, kiểm tra trạng thái credentials và danh mục các điều kiện cần duyệt. Phase 5 dừng tại đây.
