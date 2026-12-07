# YumeZone · Phase 5.1 Official Anime Source Verification

## Checkpoint

Phase 5 commit local `6b1ca90`, `fix: harden authentication and media provider reliability` trên `feat/anime-api-playback-integration`. Hai file package backend của leader nằm ngoài commit. Phase 5.1 ở working tree.

## Sáu video được kiểm tra

Kiểm thử YouTube IFrame API trên Watch Room localhost, Edge headless, profile mới, không đăng nhập YouTube, ngày 07/12/2026 theo giờ Việt Nam. Phát được ghi nhận khi state là PLAYING (1), duration hợp lý, đồng hồ tăng và callback không báo lỗi. Danh tính tác giả/tên từng video được đối chiếu bằng oEmbed khi có phản hồi.

| Anime · mùa/tập | Nguồn và canonical channel ID | Ngôn ngữ theo bản phát hành | Thời lượng và bằng chứng |
|---|---|---|---|
| The Laid-Off Cheat-Granting Mage Enjoys a Second Lease on Life · S1 E3 | [Ani-One Vietnam](https://www.youtube.com/channel/UC7HSkveUtUDfvHoqzAk4Qmg) · [NRs4DdeEDFQ](https://www.youtube.com/watch?v=NRs4DdeEDFQ) | Tiếng Nhật, Vietsub theo nhãn bản phát hành của kênh. IFrame không liệt kê track CC trong phép thử. | 1441 s, state 1, 0,37 → 1,24 s. Full episode được tích hợp. |
| Frieren · S1 E1 | [Muse Việt Nam](https://www.youtube.com/channel/UCott96qGP5ADmsB_yNQMvDA) · [woguCcbBCSI](https://www.youtube.com/watch?v=woguCcbBCSI) | Lồng tiếng Việt theo kênh | oEmbed đúng, IFrame lỗi 150, duration 0. |
| Frieren · S1 E2 | Muse Việt Nam · [kSn_bSgJaH4](https://www.youtube.com/watch?v=kSn_bSgJaH4) | Lồng tiếng Việt theo kênh | oEmbed đúng, IFrame lỗi 150, duration 0. |
| Mobile Suit Gundam Unicorn RE:0096 · TV S1 E1 | [GUNDAM CHANNEL INTL](https://www.youtube.com/channel/UCejtUitnpnf8Be-v5NuDSLw) · [9isbRbLD2GE](https://www.youtube.com/watch?v=9isbRbLD2GE) | Bản phụ đề, player liệt kê English CC | Khoảng 1459 s, state 1, 0,37 → 1,24 s. Nguồn dự phòng, chưa thêm catalog. |
| Mobile Suit Gundam Unicorn RE:0096 · TV S1 E2 | GUNDAM CHANNEL INTL · [oLt-HsDa4yc](https://www.youtube.com/watch?v=oLt-HsDa4yc) | Bản phụ đề, player liệt kê English CC | Khoảng 1459 s, state 1, 0,55 → 1,41 s. Nguồn dự phòng, chưa thêm catalog. |
| Mobile Suit Gundam Unicorn RE:0096 · ứng viên E3 | [crjmt9h-s9a](https://www.youtube.com/watch?v=crjmt9h-s9a) được nêu trong kết quả chỉ mục | Chưa kiểm chứng | oEmbed 400, IFrame lỗi 150. Loại ứng viên. |

Nguồn Gundam là bản TV RE:0096, được Sunrise phân biệt với OVA và có thông báo phát hành trên YouTube từ Gundam Official. TMS được kiểm tra ở trang danh mục hãng, chưa chọn video vì đã có ứng viên Vietsub. DAN DA DAN Muse không thử lại. [Thông báo Gundam](https://en.gundam-official.com/news/mgo4blh4hp53v7z6jfcg8w1v) · [Sunrise TV edition](https://www.sunrise-inc.co.jp/international/work/detail.php?cid=379) · [Danh mục TMS](https://tmsanime.com/anime-on-tms-official-channel)

## Tích hợp

- Thêm duy nhất title `laid-off-cheat-mage`. ID AniList 207329, MAL 63431, TMDB TV 313346 season 1. AniList và TMDB live trả mùa 12 tập. TMDB tập 3 khớp số tập trong bản Ani-One. Chỉ tập 3 được gán nguồn phát. [Trang anime Shochiku](https://sh-anime.shochiku.co.jp/chiifuyo-anime/) · [AniList](https://anilist.co/anime/207329/) · [TMDB season 1](https://www.themoviedb.org/tv/313346/season/1)
- Resolver dùng URL tập đã duyệt, giữ chế độ Unavailable cho số tập chưa có nguồn ở title mới. Browse/Detail hiện Selected Episodes Available, tập 3 hiện Full Episode và credit Ani-One Vietsub. CTA Detail mở đúng tập 3, Continue Watching dùng hệ thống hiện có. Validator chỉ nhận embed YouTube cho tập thương mại khi có link chính thức trùng video ID và attribution.
- `/watch/laid-off-cheat-mage?unit=3` là route demo. Khi có lỗi player, fallback mở cùng video trên YouTube. Metadata TMDB không tự cấp quyền phát cho các tập khác.
- Catalog hiện có 22 mục. Đọc catalog frontend và Express không cần seed Neon. Các thao tác ghi watchlist/comments backend cho ID mới có thể thiếu khóa ngoại nếu Neon chưa đồng bộ. Không có schema change hoặc DB writes.

## Giới hạn và cách xác nhận tại Việt Nam

Chưa có YouTube Data API key, nên không kiểm tra được trường privacyStatus, embeddable và danh sách vùng chính thức. Phép thử browser chứng minh phiên Edge hiện tại phát được bằng embed khi không đăng nhập YouTube, chưa xác minh quốc gia của kết nối. Ở Việt Nam, mở VS Code tại root, chạy `npm.cmd run dev`, đăng nhập demo, mở route trên và nhấn Play. Kiểm tra hiện đúng tập 3, phụ đề trong hình, đồng hồ tăng khoảng 10 giây, pause rồi reload để kiểm tra resume. Nếu bị chặn, ghi thông báo và thử link chính thức trong cùng kết nối. Chỉ gắn xác nhận vùng sau phép thử này.

## Files và review

- Edge trên route thật tập 3 báo state 1 và đồng hồ 4,24 giây, duration 1441 giây. Pause lưu vị trí 4,24 giây đúng title và unit. Reload truyền start=4 vào iframe, lần Play sau trở lại khoảng 4,23 giây. Route tập 2 hiện Unavailable, không tạo iframe. Giả lập chặn tải IFrame API hiển thị fallback đúng URL video.
- Build, lint, 49/49 frontend tests, 14/14 backend tests và seed validation-only 22 mục đạt. Có cảnh báo chunk Vite trên 500 kB. Test gồm mapping range, badge, route CTA, availability theo số tập và regression playback trước đó.
- Git diff check đạt, staged diff rỗng. Tracked diff 12 file +99/−19 tính cả hai file package có sẵn của leader. Báo cáo này và báo cáo Phase 0 đang untracked. HEAD giữ tại checkpoint `6b1ca90`.

Sửa catalog, episodeMappings, Prisma seed validator, playback resolver, Watch Room, Title Detail và regression tests frontend/backend. Thêm báo cáo này. Các blocker trước production giữ theo Phase 5, gồm JWT local, rotation, PostgreSQL integration, Neon sync, OAuth/email reset, Render và dependency audit. Final Review nên xác nhận test từ Việt Nam, phạm vi release và dry-run đồng bộ ID mới trước khi duyệt các chức năng ghi. Không có thay đổi production. Phase 5.1 dừng để review.
