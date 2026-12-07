# YumeZone · Phase 4 Playback UX

## Checkpoint và phạm vi

Phase 3 đã commit local tại `e414c12` với message `feat: unify catalog and secure database seeding` trên `feat/anime-api-playback-integration`. Phase 4 là thay đổi frontend. Hai file package backend của leader và báo cáo Phase 0 giữ nguyên trạng thái trước đó.

## Giao diện và playback

- Thành phần `PlaybackBadge` lấy thông tin từ resolver. Home và Browse có badge cấp title. Preview, Watch Room, Detail và Watch Party hiển thị theo tập đang chọn hoặc từng mục. Nhãn gồm Open Anime, Full Episode, Full Movie, Official Trailer, External Official Source và Unavailable. Nhãn Selected Episodes Available dành cho title có nguồn full ở một số mục. Link Muse của DAN DA DAN có nhãn external.
- Home có lối vào Morevna, Browse có bộ lọc theo nguồn. Collection giữ cả năm tác phẩm và số vị trí nội bộ. Watch Room và Detail phân biệt Morevna series với tác phẩm độc lập. Quy tắc auto-next theo collection vẫn áp dụng.
- Watch Room và Preview đã bỏ selector server, audio và chất lượng mô phỏng. Settings và Watch Room bỏ skip-intro mô phỏng. Play, pause, seek, tốc độ, phụ đề và fullscreen sử dụng những gì player gốc cung cấp. Theater mode vẫn dùng được. Auto-next chỉ hiện trên nguồn full.
- Chọn tập cập nhật query `unit` để reload đúng mục. Oshi no Ko S2 dùng số nội bộ 1–13, Egghead dùng số tuyệt đối, Reze Arc là Movie. Episode provider không đổi. Watch Room hiển thị trạng thái release, loading và kết quả tìm kiếm rỗng, còn Preview và Detail sử dụng bộ metadata chung.
- Continue Watching giữ lịch sử local và hiện phần trăm khi có tiến độ full đo được. Dòng lịch sử anime cũ thiếu mốc phát được ghi là Saved history. Mở trailer không ghi tiến độ full. Watch Party giữ trạng thái phòng local và chỉ dẫn dùng controls của player.
- Preview đưa focus vào nút đóng khi mở và trả focus về điểm mở khi đóng. Settings có Credits cho TMDB, AniList và Morevna. Credit từng tác phẩm và soundtrack vẫn dẫn đến trang nguồn trong Watch Room.

## Mapping và điều kiện trước release

Ba mapping vẫn pending. The Apothecary Diaries và Kaiju No. 8 cần mô hình nhiều ID AniList để phủ hai mùa với dải 1–48 và 1–23. Attack on Titan giữ fallback tới khi chốt cách biểu diễn 28 tập TV và nhận diện chính xác bản Final Chapters. Thay đổi provider nhiều mùa để dành cho đợt được duyệt riêng.

Morevna Episode 3.0.2 English giữ URL WebM đã duyệt. Mô tả đúng file ghi CC BY-SA 4.0, danh sách soundtrack có điều khoản riêng, nhưng mục Licensing của cùng file ghi CC BY 4.0. Giữ link bản phát hành và điều kiện reviewer xác nhận giấy phép trước release. [File WebM](https://commons.wikimedia.org/wiki/File:Morevna_Episode_3.0.2_(English).webm) · [Morevna Episode 3](https://morevnaproject.org/anime/episode-3/)

Các giới hạn Phase 3 về PostgreSQL test và Neon vẫn còn. Muse vẫn là nguồn ngoài. Chưa xem lại toàn bộ trailer.

## Kiểm thử

- Build/lint, 47 test frontend và 10 test backend. Test mới phủ Home → Morevna, bộ lọc Browse, badge trailer/external, dạng movie. Bộ regression cũ phủ auto-next, lưu/resume, fallback, auth, watchlist và comments.
- Edge headless với local app và DB giả kiểm tra Browse → Frieren Watch Room đúng iframe, Oshi tập 1 hiện Tokyo Blade từ TMDB, DAN DA DAN hiện trailer và link Muse, Egghead truy cập đúng tập 1089, Reze Arc hiện phim 100 phút, Watch Party hiện badge trailer và hướng dẫn trạng thái local.
- Lối vào Open Anime từ Home mở đúng `/watch/morevna-demo?unit=1`. Phép thử dài hơn lưu vị trí Morevna Demo ở 4,165 giây, sau đó mở từ Continue Watching trên Home và resume đúng 4,165 giây. Focus vào Close modal khi Preview mở. Trailer Frieren đã phát với đồng hồ 0,67 giây và trạng thái playing. Phép thử Oshi chưa thu được đồng hồ phát.
- Kiểm tra Home, Browse, Watch Room Morevna, Reze Detail và Watch Party ở 1440 / 768 / 390 px. Scroll width lần lượt 1425 / 753 / 375 px ở cấu hình Edge này. Player Morevna rộng khoảng 700 / 695 / 338 px. Tab đưa focus tới link hiển thị. Đây là kiểm tra layout đại diện.
- Không có cặp ảnh before/after. Kết quả lưu dưới dạng số viewport và bằng chứng DOM.

## File và cách chạy

- Thêm `src/components/media/PlaybackBadge.tsx`, `src/test/playbackUx.test.tsx`, báo cáo này.
- Sửa `src/components/media/EpisodeMetadataInfo.tsx` và các trang BrowseCatalogPage, ProtectedHomePage, SettingsPage, TitleDetailPage, WatchAnimePage, WatchPartyPage. Cập nhật các test home, platform, playback và yumezone-parity để xác minh nhãn và controls thực tế.
- Phase 4 ở working tree, staged diff rỗng và `git diff --check` đạt. Chỉ commit Phase 3 được tạo ở lượt này.

Chạy `npm.cmd run dev` ở root và `npm.cmd run dev` trong `backend` để dùng TMDB đã cấu hình. Từ Home mở Open Anime, phát Demo vài giây rồi quay Home để thử resume. Trong Browse, chuyển Full playback ↔ Official trailers. Cấu hình DB thử riêng nếu cần kiểm tra ghi auth/watchlist/comments.

Đề xuất Phase 5 tập trung cơ chế theo dõi lỗi provider, timeout và quota, kiểm tra attribution trước release, kiểm tra rollback trên database test riêng khi có và quy trình credential do leader duyệt. Dừng tại checkpoint Phase 4.
