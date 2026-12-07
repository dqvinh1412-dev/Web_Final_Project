# YumeZone · Phase 5.2 · Mở rộng nguồn phát chính thức

- **Ngày kiểm tra** 07/12/2026 (Việt Nam)
- **Branch** `feat/anime-api-playback-integration`
**Checkpoint** `477ea40 feat: integrate official Ani-One full episode playback`, commit local của Phase 5.1 trên `6b1ca90`.

## 1. Mục tiêu và kết quả

Trước Phase 5.2, catalog có 22 mục, Ani-One mới phát được tập 3, hai tập Gundam có bằng chứng phát ở Phase 5.1 nhưng chưa tích hợp, và nhãn thời lượng Watch Room có thể trống. Sau thay đổi, catalog có **23 mục**, gồm **2 anime thương mại có 11 tập full chính thức đã có bằng chứng phát**: 9 Ani-One và 2 Gundam. Tám tập Ani-One và hai tập Gundam là 10 nguồn full được thêm ở phase này. Collection Morevna giữ nguyên 5 nguồn full, tổng cộng 16 nguồn full đã đăng ký trong catalog. Số lượng trailer và nguồn Morevna giữ theo checkpoint trước.

## 2. Cấu hình API và bằng chứng

- `backend/.env` có `YOUTUBE_API_KEY` và được Git ignore. Batch `videos.list` với `snippet,contentDetails,status` trả HTTP 200 cho video Ani-One tập 3 và hai video Gundam. Key đi qua header phía backend. Các lỗi được phân loại thành thiếu key, key không hợp lệ, API chưa bật, quyền, quota, timeout, mạng và response lỗi. [YouTube videos.list](https://developers.google.com/youtube/v3/docs/videos/list)
- Module xác minh dùng `videos.list`, `playlists.list` và `playlistItems.list`, giới hạn 50 ID mỗi batch, 2 trang mặc định và 3 trang tối đa, timeout 8 giây, tái sử dụng response trong cùng phiên CLI. Frontend dùng catalog để chọn nguồn và gọi IFrame Player để phát. YouTube Data API chạy từ CLI, không có endpoint proxy mới.
- Lượt playlist đầy đủ dùng 3 request thành công, một request cho playlist, một trang playlist items và một batch video, tương ứng 3 đơn vị quota theo bảng Google. Smoke test import bằng một ID thêm một `videos.list`. Đợt kiểm tra ban đầu và tra playlist trước đó là các request riêng. Số liệu này dựa trên request quan sát được, chưa đối chiếu tổng quota Google Cloud. [Bảng quota YouTube](https://developers.google.com/youtube/v3/determine_quota_cost)
- **HTTP** xác nhận API trả response. **Metadata** đối chiếu ID, title, số tập và channel. **Embeddable** là giá trị `status.embeddable`. **Vùng** đọc cấu hình YouTube Data API. **Browser playback** yêu cầu IFrame báo `PLAYING` và đồng hồ tăng. **Người dùng ở Việt Nam** là một bằng chứng riêng.

## 3. Ani-One Vietnam · Season 1

Đối chiếu AniList `207329`, MAL `63431`, TMDB TV `313346` season 1, 12 tập. Mô tả video tập 3 liên kết playlist công khai `PLC_oOtMNIi_0`. `playlists.list` xác minh playlist thuộc `UC7HSkveUtUDfvHoqzAk4Qmg`. `playlistItems.list` trả 9 video trong một trang. Số tập lấy từ nhãn `#n` hoặc `Tập n` do kênh ghi, độc lập với thứ tự playlist. API trả cả 9 video là `public`, `processed`, cho nhúng và cho phép phát tại Việt Nam. [Playlist Ani-One](https://www.youtube.com/playlist?list=PLC_oOtMNIi_0) · [Trang series Shochiku](https://sh-anime.shochiku.co.jp/chiifuyo-anime/)

| Tập | ID | Thời lượng Data API | Bằng chứng phát và trạng thái |
| --- | --- | --- | --- |
| 1 | `At6cHWmup3o` | 24:01 | Edge iframe và Watch Room phát, Full Episode |
| 2 | `QvEMJRF4ZHk` | 24:01 | Edge iframe và Watch Room phát, Full Episode |
| 3 | `NRs4DdeEDFQ` | 24:01 | Người dùng tại Việt Nam xem đến 2:48, xác nhận Vietsub. Full Episode giữ từ Phase 5.1. API trả allowlist chỉ có VN |
| 4 | `nhu0hEgk_Rw` | 24:00 | Edge iframe phát, Full Episode |
| 5 | `3C6uN--CIik` | 24:00 | Edge iframe phát, Full Episode |
| 6 | `UsaX5pzAtMg` | 24:01 | Edge iframe phát, Full Episode |
| 7 | `deQkwWfPHBw` | 24:00 | Edge iframe phát, Full Episode |
| 8 | `PK5k0R53BO0` | 24:01 | Edge iframe phát, Full Episode |
| 9 | `akGgokB5-kw` | 23:40 | Edge iframe phát, Full Episode |
| 10 | — | — | Playlist chưa có video. TMDB có metadata với ngày 09/12/2026 |
| 11 | — | — | Playlist chưa có video. TMDB có metadata với ngày 16/12/2026 |
| 12 | — | — | Playlist chưa có video. TMDB có metadata với ngày 23/12/2026 |

Tám nguồn mới ghi Vietsub theo tiêu đề của nhà phát hành. Trình duyệt thử với âm tắt, và Data API trả caption flag `false` cho các video playlist. Điều đó xác nhận API không báo CC riêng. Review hình ảnh phụ đề vẫn cần làm trực tiếp cho các tập mới. Tập 1–2 được kiểm tra cả trong Watch Room. Với tập 4–9, kiểm tra phát chạy bằng YouTube IFrame API trên origin local, đồng hồ tăng ở mỗi tập. Không có phép thử phát hết từng tập.

## 4. Gundam Unicorn RE:0096

Thêm duy nhất `gundam-unicorn-re0096`. Sunrise ghi bản TV 22 tập, công chiếu 03/04/2016 và dựng lại từ OVA 7 tập. AniList `21658`, MAL `32792`, TMDB `67524` season 1 trả 22 tập, số nội bộ 1–22 với offset 0. Hai video có cùng channel `UCejtUitnpnf8Be-v5NuDSLw`, trạng thái public/processed, cho nhúng và allowlist có VN. API ghi audio `ja`. Bằng chứng track CC English lấy từ player Phase 5.1. [Sunrise](https://www.sunrise-inc.co.jp/international/work/detail.php?cid=379) · [Gundam Official](https://en.gundam-official.com/news/mgo4blh4hp53v7z6jfcg8w1v) · [Báo cáo Phase 5.1](phase-5.1-official-anime-sources.md)

| Tập | Tựa TMDB | Video | Data API | Browser |
| --- | --- | --- | --- | --- |
| 1 | Departure 0096 | [9isbRbLD2GE](https://www.youtube.com/watch?v=9isbRbLD2GE) | 24:20 | Phase 5.1 và Watch Room Phase 5.2, PLAYING và đồng hồ tăng |
| 2 | First Blood | [oLt-HsDa4yc](https://www.youtube.com/watch?v=oLt-HsDa4yc) | 24:20 | Phase 5.1 và Watch Room Phase 5.2, PLAYING và đồng hồ tăng |
| 3–22 | Metadata | — | — | Unavailable. Tập 3 đã được kiểm tra không có iframe |

## 5. CLI nhập anime và Duration

- `backend/scripts/import-anime.js` nhận manifest một anime. AniList cung cấp identity và thông tin title. TMDB cung cấp season/range đã chỉ định, tái sử dụng `normalizeTmdb`. YouTube helper kiểm tra publisher allowlist, nhãn series và số tập. Công cụ gắn trạng thái nguồn bị chặn, cần ánh xạ thủ công, trùng tập hoặc cần xác nhận identity và phát thật. `validateCatalog` kiểm tra hình dạng draft và chỉ ra field thiếu. Mapping luôn ở trạng thái `pending` và các ứng viên nằm riêng khỏi nguồn phát của draft.
- CLI MVP hỗ trợ TV và ONA. Khi không có TMDB, draft có thể thiếu các trường episode cần cho seed. Khi thiếu YouTube key, việc xác minh phát sinh lỗi `missing_api_key` có thể xử lý ở CLI, và catalog đang chạy vẫn phát các nguồn đã duyệt.
- Công cụ chỉ đọc và in JSON ra stdout. Người review xác nhận mapping, render thử, kiểm tra audio/phụ đề tại vùng mục tiêu rồi mới áp dụng. Smoke test thật với Ani-One tập 3 trả `dryRun:true`, `publication:review_required`, `existingCatalogId:true`, `schema:valid_shape` và mapping TMDB chờ review. Có manifest ví dụ trong [chiến lược nguồn phát](../media-source-strategy.md#bản-nháp-nhập-anime).
- Từ `backend`, chạy `node --env-file=.env scripts/import-anime.js manifest.json`. Thiết lập các biến trong `backend/.env` nếu chạy từ checkout khác. Muốn giữ bản nháp, lưu stdout sang một file riêng để review.
- Player báo thời lượng hợp lệ từ HTML5 hoặc YouTube theo session. Watch Room hiển thị thời lượng player, sau đó mới tới giá trị niêm yết, runtime metadata ước lượng hoặc thông báo chưa có thời lượng cho nguồn full. Callback từ player đã hủy bị bỏ qua. Duration thực tế của IFrame có thể lệch một giây so với giá trị trả về từ Data API. Dữ liệu tiến độ tiếp tục chỉ ghi cho nguồn full đã phát.

## 6. Kiểm thử

| Kiểm tra | Kết quả |
| --- | --- |
| `npm.cmd run build` | Đạt. Vite vẫn cảnh báo bundle JS lớn hơn 500 kB |
| `npm.cmd run lint` | Đạt |
| `npm.cmd run test -- --run` | 50/50 đạt |
| `node --test backend/test/*.node-test.js` | 19/19 đạt |
| `node backend/prisma/seed.js --validate-only` | 23 mục hợp lệ, không kết nối DB |
| `git diff --check` | Không có lỗi whitespace. Git báo sẽ chuẩn hóa LF thành CRLF khi xử lý file |
| Dry-run CLI live và fixtures | Đạt. Fixture đối chiếu nội dung catalog/mapping trước và sau, kiểm tra trùng tập, sai vùng và thiếu nhãn |

Edge profile cô lập dùng auth fixture cục bộ để mở các route cần đăng nhập. Title Detail Ani-One hiện CTA `Watch Full Episode 1` và `Selected Episodes Available`. Prev/Next chuyển đúng 1 ↔ 2. Gundam tập 1 tự chuyển sang tập 2 sau khi IFrame phát hết. Unit test chặn auto-next từ Ani-One tập 9 sang tập 10 chỉ có metadata.

Ani-One tập 2 ghi vị trí 1:02 và khôi phục mốc đó sau reload. Trong lượt kiểm tra riêng với mốc 1:02, nút Continue Watching trên Home mở đúng preview tập 2 với `start=62`. Thao tác bấm Play trực tiếp trên iframe Watch Room đưa player về `PLAYING` và đồng hồ vượt 1:03. Gọi play bằng script ngay sau reload trong lượt đầu chỉ khôi phục vị trí. Khi chặn tải IFrame API trong Edge, link fallback mở đúng video Ani-One tập 1 và thời lượng niêm yết còn hiển thị. Nhãn thời lượng đổi sang giá trị đo từ player khi player sẵn sàng.

## 7. Thay đổi và Git status

| Nhóm | File và thay đổi |
| --- | --- |
| Nguồn phát và ánh xạ | `backend/src/media/catalog.json`, `backend/src/media/episodeMappings.json` |
| Xác minh, import | Thêm `backend/src/services/youtubeVerification.js`, `backend/scripts/import-anime.js` |
| Watch Room | `src/components/media/PlaybackPlayer.tsx`, `src/pages/WatchAnimePage.tsx` |
| Tests backend | Thêm `backend/test/youtubeVerification.node-test.js`, sửa `backend/test/catalogSeed.node-test.js`, `backend/test/tmdbEpisodes.node-test.js` |
| Tests frontend | `src/test/playback.test.tsx`, `src/test/playbackUx.test.tsx` |
| Tài liệu | `docs/media-source-strategy.md`, thêm báo cáo này |

13 file thuộc Phase 5.2 trong working tree, gồm 9 file tracked sửa và 4 file mới. Diff của 9 file tracked có 252 dòng thêm và 22 dòng xóa. Index trống. Hai thay đổi có sẵn của leader ở `backend/package.json` và `backend/package-lock.json` được giữ nguyên. `docs/implementation-reports/phase-0-audit.md` vẫn untracked từ trước. HEAD vẫn là `477ea40`.

## 8. Giới hạn và checklist reviewer tại Việt Nam

- Trước release, người phụ trách backend cần đồng bộ ID mới `gundam-unicorn-re0096` theo quy trình catalog, và cập nhật bản ghi `laid-off-cheat-mage` nếu môi trường release dùng bản copy trong DB. Phase này chỉ xác thực seed và chưa nghiệm thu Watchlist/Comments trên Neon cho ID Gundam.
- Trong VS Code tại thư mục dự án, chạy `npm.cmd run dev`, mở link Local, đăng nhập và tìm hai title trong Browse. Với Ani-One, mở tập 1, 2, 3 và 9, kiểm tra Duration dưới player và Vietsub khi đã đến đoạn có thoại. Tập 10 hiển thị thông tin tập khi metadata khả dụng và trạng thái chưa có video.
- Với Gundam, xem tập 1 và 2, bật CC English, xác nhận đúng bản TV và không có nguồn ở tập 3. Kiểm tra ở trình duyệt và mạng dùng trong buổi demo vì quyền vùng và cấp phép nhúng có thể thay đổi.
- Bật Auto-Next rồi tua sát cuối Gundam tập 1 để kiểm tra chuyển sang tập 2. Lặp lại ở Ani-One tập 9 để kiểm tra trang giữ nguyên tập. Dừng giữa một tập, reload và bấm Play, rồi thử từ thẻ Continue Watching trên Home. Kiểm tra link mở đúng video nếu iframe bị lỗi.
- Final Review nên chốt playback ở Việt Nam, kiểm thử các tính năng backend cho ID mới sau khi đồng bộ, và xem diff Phase 5.2 trước khi quyết định release. Commit đề xuất sau khi được duyệt `feat: expand official anime playback and add import preview`.

Dừng tại checkpoint. Chỉ Phase 5.1 có commit local. Phase 5.2 chưa commit, push, merge hoặc deploy. Không thay Prisma schema, Neon hay credentials.
