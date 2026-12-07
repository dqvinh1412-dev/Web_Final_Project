# YumeZone · Bàn giao tích hợp nguồn phát

**Local demo READY** với mock auth và catalog bundled. **Production NOT READY** vì JWT, dependency backend, đối chiếu Neon và nghiệm thu Render còn mở. [Final Review](implementation-reports/final-review.md)

## Từ giao diện xem anime đến nguồn phát thật

Ban đầu Watch Room có giao diện và metadata, còn nhiều tập thiếu nguồn phát. Hiện catalog có **23 mục** và **16 nguồn full** đã tích hợp: 5 tác phẩm Morevna, 9 tập Ani-One Vietnam và 2 tập Gundam International. Các anime có trailer đã xác minh phát bằng YouTube nếu phiên xem được phép nhúng. Nhãn Full Episode áp dụng theo từng tập. Những title có nguồn cho một phần season hiện Selected Episodes Available.

| Nguồn demo | Nội dung phát | Ghi chú |
| --- | --- | --- |
| Morevna / Open Anime | 5 tác phẩm, gồm HTML5 và YouTube | Có credit và link nguồn |
| The Laid-Off Cheat-Granting Mage Enjoys a Second Lease on Life | Tập 1–9 từ Ani-One Vietnam | Tập 3 đã được xem trực tiếp tại Việt Nam. Tập mới ghi Vietsub theo nhãn của kênh. Tập 10–12 đang có metadata |
| Mobile Suit Gundam Unicorn RE:0096 | Tập 1–2 bản TV từ GUNDAM CHANNEL INTL | Audio Nhật, tùy chọn CC English. Tập 3 trở đi không có nguồn trong catalog |

## Kiến trúc và điểm vào

- React, TypeScript, Vite, Tailwind và Zustand ở frontend. Express, Prisma và PostgreSQL/Neon ở backend. Render dùng Static Site cho frontend và cần Web Service riêng cho backend.
- `backend/src/media/catalog.json` là nguồn catalog dùng chung cho frontend, Express và seed. `episodeMappings.json` ánh xạ ID nội bộ, AniList, MAL, TMDB và season. AniList GraphQL hỗ trợ thông tin anime, TMDB lấy metadata từng tập qua Express. Số tập metadata tách khỏi khả năng phát.
- `src/services/playback.ts` và `src/components/media/PlaybackPlayer.tsx` dùng chung cho Watch Room, Home Preview và Watch Party. Morevna dùng HTML5 khi có file hợp lệ. Nguồn YouTube dùng IFrame API chính thức. Player đo duration, lưu tiến độ full theo tập, mở lại đúng mốc, auto-next chỉ khi tập kế tiếp có nguồn và hiện link chính thức khi embed lỗi.
- `backend/src/services/youtubeVerification.js` xác minh video/playlist, publisher, nhúng và cấu hình vùng. `backend/scripts/import-anime.js` chỉ in bản nháp; người quản trị cần duyệt ID, season, số tập, phụ đề và kết quả browser rồi mới áp dụng. [Ví dụ manifest](media-source-strategy.md#bản-nháp-nhập-anime)

## Chạy và kiểm tra

1. Mở `FE_Web_Project` trong VS Code. Đặt `VITE_USE_MOCK_AUTH=true` trong `.env.local`, chạy `npm.cmd run dev`, mở URL Vite và đăng nhập demo. Tìm hai title thương mại trong Browse hoặc mở Morevna từ Home.
2. Backend là terminal riêng trong `backend`. Khi cần, chạy `npm.cmd ci`, `npm.cmd run db:generate` và `npm.cmd run dev`. Đặt `TMDB_READ_ACCESS_TOKEN`, `YOUTUBE_API_KEY`, `JWT_SECRET` ngẫu nhiên tối thiểu 32 ký tự và `DATABASE_URL` của môi trường được duyệt ở backend. Các biến `VITE_*` chỉ chứa cấu hình public.
3. Build, lint, 51 test frontend, 20 test backend và Prisma validate đều đạt. `npm.cmd run db:seed -- --validate-only` từ `backend` xác minh 23 mục mà không kết nối DB. Edge fixture kiểm tra các route chính, bố cục 390 px và danh sách tập khi TMDB trả thiếu. [Cấu hình đầy đủ](release-configuration.md)

## Việc leader cần chốt

- Duyệt các thay đổi Final Review, cập nhật JWT và xác nhận việc xoay credential từng xuất hiện ở nơi chia sẻ. Backend audit còn 4 mục High qua Prisma. Frontend audit còn 9 mục Moderate ở dev dependencies. Google OAuth và email reset trên backend vẫn chưa có tích hợp thật.
- Duyệt quyền đọc Neon để đối chiếu `laid-off-cheat-mage` và `gundam-unicorn-re0096`. Sau bước dry-run, thử đồng bộ trên staging và nghiệm thu auth, watchlist, comments qua tài khoản test. [Quy trình DB](release-configuration.md#đối-chiếu-neon-read-only-và-dry-run)
- Chạy kiểm thử Chrome/Edge tại Việt Nam cho Ani-One tập 1, 2, 9, Gundam tập 1–2 và kiểm tra phụ đề trong đoạn có thoại. Ưu tiên Ani-One tập 3 cho demo nếu cần nguồn đã có xác nhận trực tiếp. Kiểm tra link fallback nếu nhà phát hành đổi quyền nhúng.
- Khi thêm anime sau này, dùng CLI dry-run, xác minh thủ công, review catalog/mapping và chạy lại test. Khi release, cấu hình frontend Render với `VITE_USE_MOCK_AUTH=false`, kiểm tra `VITE_API_BASE_URL`, backend Web Service, HTTPS/CORS và `/health` rồi mới nghiệm thu auth/DB.

Checkpoint Phase 5.2 local là `f611ab4`. Các thay đổi Final Review và tài liệu bàn giao chưa commit.
