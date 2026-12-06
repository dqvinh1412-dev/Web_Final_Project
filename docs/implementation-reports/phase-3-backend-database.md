# YumeZone · Phase 3 Backend, Catalog và Database

## Nhật ký checkpoint

- Phase 2 đã commit local `b9ea93c` trên `feat/anime-api-playback-integration`. Hai file package backend của leader được giữ ngoài commit.
- Đã kiểm tra token theo sự hiện diện và xác định DATABASE_URL đang trỏ tới Neon. Đã dùng TMDB live để xác định phạm vi 16 mapping, sửa Solo Leveling và Shibuya, đưa Egghead và DAN DA DAN TV vào mapping hoạt động.
- Đã chuyển catalog sang JSON dùng chung, thay seed parser bằng validation và transaction, giới hạn đường ghi ở database local riêng.
- Đã chạy build, lint, 44 test frontend, 10 test backend, Prisma validate, seed validation-only, API live và trình duyệt. Bàn giao tại checkpoint.

## A. Git và an toàn cấu hình

- HEAD `b9ea93c`, commit local `feat: integrate shared anime episode metadata providers`. Branch `feat/anime-api-playback-integration`. Phase 3 chưa stage. Hai file `backend/package.json` và `backend/package-lock.json` của leader giữ nguyên. Báo cáo Phase 0 vẫn untracked.
- Express dùng `dotenv/config`. `backend/.env` được Git ignore, `TMDB_READ_ACCESS_TOKEN` hiện diện và chỉ được đọc phía backend. Kiểm tra exact-match các giá trị secret local trong file text tracked và bản build hiện tại không phát hiện match. Index đang rỗng, example khai báo token trống. Phạm vi kiểm tra này là checkout hiện tại.
- DATABASE_URL hiện hữu trỏ tới Neon. Các lần chạy Express kiểm thử dùng URL PostgreSQL giả trên loopback, không kết nối Neon. Các truy vấn ngoài máy chỉ đọc TMDB bằng token hiện có. Lỗi Express 5xx trả thông báo chung, hạn chế phản hồi chứa đầu mối kết nối.

## B. TMDB live · 16 danh tính

Kiểm tra ngày 07/12/2026. Cột TMDB ghi season và range theo cách TMDB đánh số, trước offset. AniList và MAL là các ID đã đối chiếu trong Phase 2. Khi title ghép nhiều cour, ID AniList có thể chỉ trỏ tới cour đầu. Dấu 0 ở offset nghĩa là giữ đúng số TMDB trên route. [Bảng Phase 2](phase-2-episode-metadata.md) · [TMDB Season Details](https://developer.themoviedb.org/reference/tv-season-details)

| ID nội bộ | AniList / MAL | TMDB | Phạm vi, offset | Xác minh live |
|---|---:|---|---|---|
| solo-leveling-s2 | 176496 / 58567 | TV 127532 S1 | 13–25, 0 | Đã sửa. TMDB S2 trả 404. S1 tập 12 là Arise năm 2024, dải 13–25 từ tháng 1 đến tháng 3/2025 là season 2 phát sóng. |
| frieren-beyond | 154587 / 52991 | TV 209867 S1 | 1–28, 0 | Đã xác nhận, dải 2023–2024. TMDB S1 chứa cả phần sau. |
| dandadan-overture | 171018 / 57334 | TV 240411 S1 | 1–12, 0 | Đã bật. Poster và AniList TV khớp, tên tập 12 khớp bản ghi cũ, tập 13 thuộc đợt 2025. Metadata catalog đổi thành DAN DA DAN TV 2024. |
| jujutsu-kaisen-shibuya | 145064 / 51009 | TV 95479 S1 | 30–47, 0 | Đã sửa. TMDB S2 trả 404. Tập 29 kết Hidden Inventory, 30 mở Shibuya, 47 kết arc và 48 thuộc đợt 2026. |
| cyberpunk-edgerunners | 120377 / 42310 | TV 105248 S1 | 1–10, 0 | Đã xác nhận 10 tập Cyberpunk: Edgerunners, 2022. |
| apothecary-diaries | 161645 / 54492 | TV 220542 S1 | Ứng viên 1–48, 0 | Pending. Live có ranh giới 24/25 giữa hai mùa. ID AniList chỉ mùa đầu, mẫu route đang có tập 30–32. Cần chốt title đại diện một hay hai mùa. |
| blue-box-romance | 170942 / 57181 | TV 207347 S1 | 1–25, 0 | Đã xác nhận từ Chinatsu Senpai đến Even So, 2024–2025. |
| chainsaw-man-reze | 171627 / 57555 | Movie 1218925 | Movie | Đã xác nhận đúng Reze Arc, 100 phút, có tóm tắt và ảnh. |
| one-piece-egghead | 21 / 21 | TV 37854 S22 | 1089–1155, 0 | Đã bật. Season Egghead có 67 tập, dùng số tuyệt đối. Chỉ đọc season này. |
| attack-on-titan-final | 110277 / 40028 | TV 1429 S4 | Ứng viên 1–30, 0 | Pending. S4 live có 28 tập. Mẫu nội bộ 29–30 là Final Chapters và cần bản ghi specials đúng phiên bản. |
| demon-slayer-hashira | 166240 / 55701 | TV 85937 S5 | 1–8, 0 | Đã xác nhận season có tên Hashira Training Arc và 8 tập. |
| vinland-saga-s2 | 136430 / 49387 | TV 88803 S2 | 1–24, 0 | Đã xác nhận từ Slave đến Home năm 2023. |
| bleach-tybw | 116674 / 41467 | TV 30984 S2 | 1–40, 0 | Đã xác nhận ba cour theo ranh giới 13/14, 26/27 và 40/41. Catalog lấy phạm vi tới 40, AniList ID chỉ cour đầu. |
| oshi-no-ko-s2 | 166531 / 55791 | TV 203737 S1 | 12–24, −11 | Đã xác nhận Tokyo Blade đến Wish, 13 tập năm 2024. 11 là cuối season 1 và 25 mở đợt 2026. |
| kaiju-no-8 | 153288 / 52588 | TV 207468 S1 | Ứng viên 1–23, 0 | Pending. Tập 12 thuộc đợt 2024 và 13–23 thuộc đợt 2025. Catalog dùng poster/ID mùa đầu và số tập vượt 12. |
| sakamoto-days | 177709 / 58939 | TV 207332 S1 | 1–11, 0 | Đã xác nhận từ The Legendary Hit Man đến Casino Battle, giới hạn cour đầu. |

DAN DA DAN giữ slug `dandadan-overture` và tập nội bộ cũ. GKIDS xác nhận First Encounter là bản chiếu rạp gồm ba tập đầu. Mục YumeZone có format TV, poster bản TV và tập 12, nên mapping chỉ dùng mùa TV 2024. Playback Muse giữ trạng thái ứng viên Phase 1. [GKIDS First Encounter](https://gkids.com/2024/06/25/dan-da-dan-first-three-episodes-to-be-released-in-theaters-nationwide-friday-september-13/)

Endpoint Express trả `200 / ok` cho Oshi no Ko S2, Reze Arc, Egghead, DAN DA DAN, Solo Leveling S2, Shibuya, Blue Box và Bleach. Oshi số 1 trả Tokyo Blade, 25 phút, 2024-07-03, có overview và still URL. Reze Arc trả movie 100 phút, 2025-09-19, có overview và ảnh. Các endpoint khác xác nhận đúng dải trong bảng. Kaiju trả `unmapped`. Body kiểm thử không chứa token.

## C. Catalog và hợp đồng API

- Trước đây frontend hardcode một version, Prisma seed trích TypeScript và Express đọc bảng catalog có thể cũ. Giờ `backend/src/media/catalog.json` là nguồn curated duy nhất cho frontend, public catalog API và seed. Cùng 21 ID theo đúng thứ tự. So sánh với Phase 2 xác nhận Anime playback và toàn bộ collection Morevna khớp. Đã bỏ URL video mẫu/HLS của manga vì reader dùng page panels.
- `GET /api/catalog` giữ `items` và bộ lọc cũ, thêm `catalogSource: repository`. `GET /api/catalog/:id` giữ `item` và comments. Khi DB thử offline, title vẫn trả 200, `commentsAvailable: false`. Unknown ID trả 404. Watchlist response dùng catalog chuẩn cho media đã biết và `null` cho ID ngoài catalog. Các route ghi auth, watchlist và comments vẫn dùng Prisma hiện có.
- Endpoint episode chỉ nhận ID đã biết. Giữ TV/movie contract Phase 2. TMDB in-memory cache 60 giây cho thành công, 10 giây cho kết quả khác, tối đa 4 ID upstream đồng thời, gộp request cùng ID, cooldown 30 giây sau 429. Cache nằm trong process, không ghi DB.
- Browse khởi động từ catalog bundled, rồi hỏi backend với timeout 2,5 giây. Chỉ chấp nhận trường hiển thị đã kiểm tra ở bản ghi đúng ID, kind và format từ contract mới. ID chưa đồng bộ, response lỗi hoặc bản backend cũ dùng fallback. UI giữ nguồn playback, poster và episode IDs từ local. Watch Room, Detail và Preview tiếp tục dùng hook episode Phase 2.

## D. Prisma seed

- Seed cũ phụ thuộc marker TypeScript và VM. Tài khoản demo có thể đã ghi trước lúc parse lỗi. Seed mới đọc JSON chuẩn, kiểm tra toàn bộ trước khi tạo Prisma client hoặc mở transaction.
- Validation kiểm tra ID trùng, field bắt buộc, enum, kiểu và số tập, cấu trúc từng nguồn. Chặn trực tiếp các trường HLS, search-embed và URL direct ngoài phạm vi Morevna. Chỉ upsert MediaCatalog bằng ID trong một Prisma transaction. Chạy lại cập nhật cùng ID. Tài khoản, watchlist, comments và tiến độ nằm ngoài transaction này.
- Chạy mặc định hoặc `--validate-only` không đọc dotenv hoặc kết nối DB. Ghi cần `--apply-local-test` và DATABASE_URL PostgreSQL loopback đích `yumezone_test` không có URL options. Không chạy chế độ ghi trong Phase 3.

## E. Database và kiểm thử

| Hạng mục | Kết quả |
|---|---|
| Build và lint | Đạt. Vite có cảnh báo chunk JS 613 kB. |
| Frontend | 44/44 test, 8 file, gồm playback, episode, auth, watchlist, comments và fallback Browse. |
| Backend fixtures | 10/10 test Node. Có validation trước transaction, mô phỏng rollback, chạy lại cùng ID, chặn DB production, mapping/offset/movie, quota và response chỉ có trường được phép. |
| Prisma và seed | Prisma validate đạt với URL giả. Validation-only đạt 21 title. Chưa có DB test riêng để chạy transaction PostgreSQL thật. Mock rollback không thay thế database integration test. Schema hiện tại đủ cho Phase 3, không cần migration. |
| Live HTTP | Catalog trả cùng JSON chuẩn. Unknown ID 404, watchlist thiếu JWT 401. Khi DB giả offline, comments trả 500 với thông báo chung. Metadata kết nối TMDB thật. |
| Edge headless | Oshi Detail có 13 card, Tokyo Blade và Game of Telephone, ngày, runtime, released, still và credit TMDB. Watch Room đã hiện tập 1, 25 phút, still, ngày và badge trailer. Home Preview của Solo Leveling S2 hiện tên tập thật và credits. Reze Detail hiện 100 phút và ảnh. Browse mở bình thường. Chưa kiểm thử việc tải ảnh tới pixel hay playback video của toàn bộ catalog trong Phase 3. |

## F. File và bàn giao

- Sửa `backend/README.md`, `backend/prisma/seed.js`, `backend/src/controllers/catalog.controller.js`, `backend/src/media/episodeMappings.json`, `backend/src/routes/catalog.routes.js`, `backend/src/server.js`, `backend/src/services/tmdbEpisodes.js`, `backend/test/tmdbEpisodes.node-test.js`.
- Sửa `src/index.css`, `src/pages/BrowseCatalogPage.tsx`, `src/services/catalogData.ts`, `src/services/episodeService.ts`, `src/services/playback.ts`, `src/test/episodeMetadata.test.tsx`. Thay đổi Tailwind source giữ gradient khi data chuyển vào JSON.
- Tạo `backend/prisma/catalogSeed.js`, `backend/src/media/catalog.js`, `backend/src/media/catalog.json`, `backend/test/catalogSeed.node-test.js`, `src/services/catalogApi.ts`, `src/test/catalogApi.test.ts` và báo cáo này.
- Diff Phase 3 gồm 14 file tracked, +167/−1285, và 6 file mới khoảng 1.689 dòng trước báo cáo, phần lớn là chuyển catalog thành JSON. `git diff --check` đạt. Staged diff rỗng.

Mở FE_Web_Project trong VS Code. Terminal frontend chạy `npm.cmd run dev`. Terminal thứ hai vào `backend` rồi chạy `npm.cmd run dev`. Backend dùng token hiện có. Nếu backend dùng cổng khác 4000, đặt `VITE_API_BASE_URL` trỏ cổng đó. Kiểm tra nhanh `/title/oshi-no-ko-s2` hoặc `/watch/oshi-no-ko-s2?unit=1`. Từ thư mục backend, chạy `npm.cmd run db:seed -- --validate-only` để kiểm tra catalog offline. Backend tests chạy từ root bằng `node --test backend/test/*.node-test.js`.

Reviewer cần chốt phạm vi của ba mapping pending và cung cấp DB test riêng nếu muốn xác minh rollback PostgreSQL thực. Nếu media ID thiếu trong Neon, catalog API vẫn đọc được nhưng ghi quan hệ watchlist/comment cho ID đó cần đồng bộ có duyệt riêng. Đề xuất Phase 4 ưu tiên nhãn Full/Trailer/Unavailable ở các entry point, bỏ controls mô phỏng, tăng khả năng tìm Morevna và kiểm tra mobile. Dừng tại checkpoint Phase 3.
