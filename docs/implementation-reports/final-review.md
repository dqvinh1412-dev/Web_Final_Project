# YumeZone · Final Review và Release Readiness

- **Ngày review** 07/12/2026, giờ Việt Nam
- **Branch** `feat/anime-api-playback-integration`
- **Checkpoint Phase 5.2** `f611ab4 feat: expand official anime playback and add import preview`
- **Local demo readiness** **READY** với mock auth, catalog bundled và các nguồn nhúng đã kiểm thử
- **Production release readiness** **NOT READY** vì JWT chưa cấu hình ở backend local, credential rotation và Render chưa được xác nhận, dependency backend còn High và chưa có nghiệm thu DB thật

## 1. Checkpoint và hiện trạng Git

Đã đối chiếu lịch sử `84fe19a` → `b9ea93c` → `e414c12` → `7951d05` → `6b1ca90` → `477ea40`. Review 13 file Phase 5.2, kiểm tra index và credential trước khi commit local `f611ab4`. Commit có 747 dòng thêm, 22 dòng xóa. Dọn hai dòng trailing whitespace trong báo cáo Phase 5.2 trước khi stage lại. Hai file package backend của leader được giữ nguyên và chưa stage. Báo cáo Phase 0 vẫn untracked từ trước.

Final Review để toàn bộ thay đổi ở working tree, gồm 7 file tracked sửa (99 dòng thêm, 19 dòng xóa) và 2 tài liệu mới. Index trống. Chưa push, merge, deploy, truy vấn hoặc ghi Neon, thay schema hay xoay credential.

## 2. Code review và lỗi đã sửa

| Nhóm | Kết quả |
| --- | --- |
| Episode metadata và catalog | AniList kiểm tra AniList/MAL identity, TMDB lọc đúng show, season, range và offset. Tái hiện lỗi khi AniList trả 503 và TMDB chỉ trả Gundam tập 1: tập 2 biến khỏi sidebar, dù resolver vẫn phát được qua URL. Sửa hợp nhất các tập có nguồn full đã duyệt trong phạm vi mapping, lấy title/duration từ catalog nếu provider thiếu. Regression test từ fail sang pass, Edge xác nhận Next Episode ở 390 px |
| Resolver và player | Chỉ episode có URL đã duyệt mới là full cho hai series thương mại. Trailer và external link có đường riêng. Cleanup hủy player cũ, chặn callback stale, Duration lấy player khi sẵn sàng. Progress chỉ ghi sau khi nguồn full phát. Auto-next đòi tập kế tiếp có nguồn full. Catalog reconcile chỉ nhận một số trường hiển thị |
| Auth và thao tác ghi | Backend thiếu JWT vẫn có thể đi tới Prisma qua register/login ở checkpoint cũ, có thể tạo tài khoản chưa đăng nhập được. Đã kiểm cấu hình ngay đầu hai handler, trả 503 trước bước lookup hoặc create. Watchlist lấy user ID từ token và scope thao tác theo user. Comments post/like cần auth. JWT verify giới hạn HS256. UI mock auth dùng riêng cho demo |
| Seed và DB | Catalog 23 ID duy nhất. Seed mặc định validation-only. Chế độ ghi khóa loopback `yumezone_test`. Fixture chứng minh transaction rollback và chạy lặp idempotent. Chưa xác nhận quan hệ dữ liệu trên PostgreSQL thật |
| YouTube / Anime Import CLI | API dùng header phía backend. Batch tối đa 50, có trần pagination, allowlist publisher, check public/processed/embeddable/vùng/duration, so series label và episode number. Trùng tập yêu cầu review. Video thiếu hoặc key thiếu tạo trạng thái/lỗi có kiểm soát. Mapping mặc định pending. CLI chỉ đọc nguồn, phát JSON ra stdout, giữ riêng ứng viên khỏi catalog draft. Fixture kiểm tra source không đổi, không có logic ghi DB. Giữ smoke test live của Phase 5.2 |

## 3. Security verification

| Kiểm tra | Kết quả |
| --- | --- |
| JWT | `JWT_SECRET` thiếu trong môi trường backend local được kiểm tra. Ứng dụng yêu cầu chuỗi ngẫu nhiên đã được thiết lập, tối thiểu 32 ký tự sau trim. Render secret chưa kiểm tra. Test ký/verify dùng key fixture |
| Credentials và ignore | `.env` và biến thể local ở root/backend được ignore. Các file env đang track là file mẫu. Quét pattern phổ biến và đối chiếu giá trị đang cấu hình trên 1.277 file text ở working tree cuối, 13 file staged của checkpoint và bundle cuối. Không trùng credential cấu hình. Hai chuỗi PostgreSQL khớp pattern trong README dùng host mẫu hoặc loopback và không trùng giá trị đang cấu hình. Quét tĩnh có giới hạn theo pattern và bộ credential hiện có |
| Provider config | `TMDB_READ_ACCESS_TOKEN` và `YOUTUBE_API_KEY` có cấu hình phía backend, đã có bằng chứng request thật Phase 5.2. `DATABASE_URL` có cấu hình, kết nối chưa thử. Không đưa provider key vào `VITE_*`. Lỗi/log TMDB, YouTube, import và server dùng category/status đã phân loại |
| CORS và access | Express dùng origin allowlist, fallback local. Smoke test thật trên loopback trả header cho origin local đã duyệt và bỏ header cho origin ngoài allowlist. PUT/DELETE watchlist, POST comment và like thiếu token trả 401. Test cấp quyền với token dùng fixture. Authorization trong Express độc lập với CORS |
| Phạm vi auth | Google OAuth và gửi email reset thật chưa có, route trả 503. Cấu hình `CORS_ALLOWED_ORIGINS` / `FRONTEND_URL` local chưa đặt. Không có xác nhận credential rotation hoặc môi trường Render từ leader |

## 4. Dependency audit

Đã chạy `npm.cmd audit --json` và `npm.cmd audit --omit=dev --json` ở từng package. Số dưới đây là các mục package npm báo cáo, gồm cả parent chain.

| Phạm vi | Trước | Sau | Xử lý |
| --- | --- | --- | --- |
| Frontend, tất cả | 1 Critical, 9 Moderate | 0 Critical, 9 Moderate | Cập nhật đúng một transitive dev dependency `cross-spawn` từ 7.0.6 lên 7.1.2, chỉ 3 dòng version/resolved/integrity trong lockfile. Bản vá đầy đủ từ 7.1.1. [Advisory](https://github.com/advisories/GHSA-w3gc-668g-rf8f) |
| Frontend, production | 0 | 0 | 9 mục Moderate thuộc chuỗi công cụ lint `minimatch`, ESLint và typescript-eslint. Duyệt cập nhật toolchain riêng ngoài checkpoint này |
| Backend, tất cả | 4 High | 4 High | `prisma` → `@prisma/config` → `deepmerge-ts` và `effect`. [DeepmergeTS advisory](https://github.com/advisories/GHSA-ggr8-5vv4-36mx) · [Effect advisory](https://github.com/advisories/GHSA-7589-6fvf-x4pw) |
| Backend, production | 4 High | 4 High | `npm ls --omit=dev` xác nhận chain vẫn được cài qua peer dependency của `@prisma/client@6.19.3`. `@prisma/config` pin `deepmerge-ts@7.1.5` và `effect@3.21.0`. Cần leader duyệt lộ trình Prisma tương thích với các bản vá upstream trước release |

Không chạy audit fix cưỡng bức hoặc thử khai thác. Audit dependency chứng minh package có advisory trong lockfile, chưa xác nhận đường chạy trên các route của app.

## 5. Database readiness

- Catalog count **23**, không trùng ID, không đổi slug. `laid-off-cheat-mage` cần insert nếu thiếu hoặc cập nhật tập 1–9. `gundam-unicorn-re0096` cần insert nếu thiếu hoặc cập nhật tập 1–2 nếu đã có bản cũ. Catalog phục vụ từ repository. Watchlist và comments dùng khóa ngoại MediaCatalog, nên đọc catalog thành công vẫn có thể đi kèm lỗi ghi quan hệ khi DB chưa có slug.
- Prisma schema validate với URL loopback giả. Seed validation-only không mở DB. Unit fixture xác minh transaction rollback và upsert lặp. Chưa có PostgreSQL test riêng được xác nhận, nên tích hợp watchlist/comments/auth với DB thật còn pending.
- Đã chuẩn bị truy vấn read-only cùng dry-run đối chiếu ID và metadata. Sau khi leader duyệt riêng, chụp backup hoặc Neon branch snapshot, thử staging và áp upsert theo ID trong transaction. Rollback trước commit bằng transaction. Sau commit, dùng bản ghi đã lưu hoặc backup có phê duyệt và kiểm tra quan hệ cascade trước thao tác xóa. [Hướng dẫn và SQL](../release-configuration.md#đối-chiếu-neon-read-only-và-dry-run)

## 6. Playback và bằng chứng browser

| Ca | Bằng chứng dùng cho Final Review |
| --- | --- |
| Morevna HTML5 và YouTube | Phase 1 Edge ghi đồng hồ tăng trên các nguồn MP4/WebM và YouTube. Phase 5 xác nhận Morevna Episode 3.0.2 ở Watch Room sau lần thay nguồn. [Phase 1](phase-1-playback.md) · [Phase 5](phase-5-security-reliability.md) |
| Ani-One 1–2, 9, 10 | Phase 5.2 Edge phát tập 1–2 trong Watch Room, tập 9 trong phép thử IFrame trên local origin. Final Review Edge kiểm tra tập 10 Unavailable và không có player. API cho phép VN đối với video đã đăng ký. [Phase 5.2](phase-5.2-playback-expansion.md) |
| Gundam 1–2 và 3 | Phase 5.2 Edge phát tập 1–2 trong Watch Room, auto-next từ 1 sang 2 và tập 3 unavailable. Final Review Edge xác nhận badge Title Detail, chọn đúng tập 2 khi TMDB trả một tập, và layout 390 px. [Phase 5.2](phase-5.2-playback-expansion.md) |
| Trailer bình thường và hạn chế | Phase 5 Edge đã phát trailer Demon Slayer Hashira Training. Oshi no Ko S2 và Reze Arc từng trả lỗi nhóm 101/150, dẫn đến chính xác link video chính thức. Phase 5.2 xác nhận fallback khi IFrame API bị chặn. [Phase 5](phase-5-security-reliability.md) · [Phase 5.2](phase-5.2-playback-expansion.md) |
| Progress và Duration | Phase 5.2 Ani-One tập 2 lưu 1:02, Home Continue Watching mở đúng preview, Play trong Watch Room chạy tiếp qua 1:03. Suite cuối kiểm tra duration, đổi tập, stale callbacks, trailer không ghi full progress, auto-next và fallback |
| User tại Việt Nam | Ani-One tập 3 là ca duy nhất có xác nhận trực tiếp. Người dùng xem đến 2:48/24:01 và xác nhận Vietsub. Tập 1–2, 9 cùng hai tập Gundam vẫn cần người dùng thử trên mạng Việt Nam. API region flags và Edge playback là hai loại bằng chứng riêng. [Phase 5.2](phase-5.2-playback-expansion.md) |

## 7. Final test suite và Render

| Kiểm tra | Kết quả |
| --- | --- |
| Build và lint | Đạt. Build cấu hình release với `VITE_USE_MOCK_AUTH=false` và URL API mẫu cũng đạt, quét 5 file bundle không có credential. Bundle JS ~622 kB có cảnh báo Vite vượt 500 kB |
| `npm.cmd run test -- --run` | 51/51, 9 file. Có kiểm thử mock/fixture cho Auth, Watchlist, Comments, Home, Browse, Watch Room, Home Preview, Continue Watching, Party và Settings |
| `node --test backend/test/*.node-test.js` | 20/20. Kết quả DB ở cấp fixture, chạy với URL loopback giả |
| Prisma validate / seed validation-only | Schema hợp lệ và 23 mục catalog hợp lệ |
| HTTP smoke local | `/health`, catalog 23 mục, fallback metadata khi tắt key, 404 unknown, CORS allow/deny, 401 cho các thao tác ghi chưa xác thực và 503 cho auth thiếu cấu hình đều đúng. Database URL giả và provider keys bị tắt trong tiến trình smoke |
| Edge local | Login form, Home, Browse, Title Detail, Watch Room, Party, Settings/Credits. Auth session và API metadata dùng fixture. Gundam Watch Room ở 390 px giữ tập 2 và nút Next hoạt động. Browser này không xác nhận auth/DB nhiều người dùng hoặc phát từ vùng VN |
| Git | `git diff --check` đạt, index trống sau commit Phase 5.2 |

`render.yaml` mô tả Static Site, publish `dist`, SPA rewrite và pin Node 22.16.0. Phiên kiểm thử dùng Node 26.13.0, đáp ứng engine của Vite/Vitest/ESLint. Render pin cũng nằm trong các engine range đã kiểm tra. Backend cần Web Service riêng với root `backend`, generate Prisma lúc build, `npm start`, port do Render cấp và health path `/health`. Trước release cần build với `VITE_USE_MOCK_AUTH=false`, đúng URL public của backend, và xác minh Render backend env, CORS, API, login thật qua staging. `/health` đơn lẻ chỉ xác nhận Express đang chạy. [Cấu hình dự án](../release-configuration.md) · [Render Static Sites](https://render.com/docs/static-sites) · [Render Web Services](https://render.com/docs/web-services)

## 8. File Final Review và điều kiện release

- `src/services/episodeService.ts`, `src/test/episodeMetadata.test.tsx`: giữ các tập full đã duyệt khi upstream trả thiếu.
- `backend/src/middleware/auth.middleware.js`, `backend/src/controllers/auth.controller.js`, `backend/test/releaseSecurity.node-test.js`: chặn login/register trước khi Prisma được gọi nếu cấu hình JWT không đạt.
- `package-lock.json` của frontend: bản vá `cross-spawn`. Cả hai file package backend của leader vẫn như trước.
- `docs/release-configuration.md`, `docs/yumezone-media-integration-handover.md`, và báo cáo này: thông tin chạy, bàn giao, DB dry-run và kết quả review.

| Mức | Mục cần phê duyệt hoặc xác nhận |
| --- | --- |
| Chặn production | Leader cấu hình JWT và credentials phía backend, chốt rotation nếu có thông tin từng bị chia sẻ, duyệt phương án backend Prisma audit, kiểm tra Render staging và auth thật |
| Chặn nghiệm thu DB | Phê duyệt quyền Neon read-only, xác định hai bản ghi cần đồng bộ, chuẩn bị backup và staging để kiểm thử watchlist/comments. Nếu có PostgreSQL test riêng thì xác nhận trước khi chạy integration |
| Cần kiểm thử thực tế | Người dùng kiểm tra các tập mới và phụ đề ở Việt Nam. Demo local có thể chọn Ani-One tập 3 đã xác nhận hoặc Morevna. Google OAuth và email reset thật vẫn là giới hạn đã biết |
| Theo dõi | 9 mục Moderate dev frontend, Vite bundle warning, chính sách vùng và quyền nhúng của bên phát hành |

Commit đề xuất sau khi được duyệt: `fix: preserve released episodes and harden release checks`. Final Review dừng tại checkpoint, chờ reviewer và người dùng quyết định bước Release.
