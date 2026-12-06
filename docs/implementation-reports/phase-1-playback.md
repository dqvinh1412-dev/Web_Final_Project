# YumeZone · Báo cáo Phase 1 Playback

## Mục tiêu và kết quả

Hoàn thiện việc chọn đúng nguồn phát, nhúng trailer chính thức và lưu tiến độ đo được. Baseline có ba luồng chọn nguồn riêng, fallback có thể lấy MP4 sai tập, tiến độ 55% khi mở trang và URL nhúng tìm kiếm. Phase 1 sửa các lỗi này. Ứng viên Muse trả lỗi nhúng 150 và được giữ ở dạng liên kết ngoài.

## Kiến trúc và quyết định

- Watch Room, Home Preview và Watch Party dùng chung `resolvePlayback(item, unit)` và `PlaybackPlayer`. Resolver dùng ID catalog đã đối chiếu mùa/arc cho trailer và vị trí tác phẩm ổn định trong collection Morevna. Chế độ nguồn gồm full, trailer, external và unavailable. Transport hiện có HTML5 và YouTube. HLS cần nguồn hợp lệ trước khi tích hợp.
- Adapter IFrame xử lý ready, playing, pause, ended, error, timeout và cleanup. Controls thuộc player. Lỗi nhúng mở đúng video, lỗi HTML5 mở trang tác phẩm. Thay search-embed và gỡ URL mẫu khỏi dữ liệu anime thương mại.
- Tiến độ full lưu currentTime/duration sau khi phát, cập nhật khi pause, ended và rời trang. Session cũ kết thúc khi đổi nguồn. Auto-next chỉ đi tới tác phẩm full liền sau theo thứ tự collection. Mở trailer giữ lịch sử cũ.
- Tiến độ hiện lưu local theo mục gần nhất của mỗi title. Phát mục khác cùng collection sẽ thay thế mốc resume gần nhất. Dữ liệu cũ chỉ có phần trăm vẫn đọc được. Watch Party giữ room state hiện hữu. Các nút server, audio, chất lượng và skip-intro cũ còn là giao diện mô phỏng.

## Nguồn Morevna

| Vị trí | Tác phẩm | Nguồn | Attribution và giấy phép |
|---|---|---|---|
| 1 | Morevna Demo | Archive MP4, HTML5 | Morevna Project / Konstantin Dmitriev. Visuals CC BY 3.0, bản có nhạc CC BY-NC-SA 3.0. [Trang tác giả](https://morevnaproject.org/anime/demo/) |
| 2 | Episode 3.0.2 English | Commons WebM, HTML5 | Morevna Project. UI theo CC BY-SA 4.0 từ tác giả và mô tả file. Mẫu giấy phép Commons ghi CC BY 4.0. Trang file liệt kê soundtrack riêng, reviewer có thể đối chiếu bản phát hành. [Tác giả](https://morevnaproject.org/anime/episode-3/) · [File](https://commons.wikimedia.org/wiki/File:Morevna_Episode_3.0.2_(English).webm) |
| 3 | Episode 4.0.2 English | YouTube PqEY8hsCNcs | Morevna Project, CC BY-SA 4.0, credits soundtrack và FX trên trang tập. [Episode 4](https://morevnaproject.org/anime/episode-4/) |
| 4 | Pepper & Carrot Episode 6, tác phẩm độc lập | Commons WebM, HTML5 | Morevna Project, David Revoy, Grégoire Lourme, CC BY-SA 4.0. [Tác phẩm](https://morevnaproject.org/pepper-and-carrot/episode-6/) · [Soundtrack](https://morevnaproject.org/2017/07/09/pepper-carrot-episode-6-clarifications-music-license/) |
| 5 | The Deadline, phim ngắn độc lập | YouTube 3dVamedBYq8 | Morevna School, Ilya Goryuch, Tamara Khudyakova, Stas Kholodilin, CC BY 4.0. [Tác phẩm](https://morevnaproject.org/shorts/deadline/) |

## Trailer đã xác minh nguồn

Đã đối chiếu ID, tên và kênh qua oEmbed. Dữ liệu phát thật cho nhóm trailer hiện có một mẫu Solo Leveling S2.

| Anime | Kênh | Video |
|---|---|---|
| Solo Leveling S2 | Crunchyroll | [byJ7pxxhaDY](https://www.youtube.com/watch?v=byJ7pxxhaDY) |
| Frieren | TOHO | [tR8YH0G67Rk](https://www.youtube.com/watch?v=tR8YH0G67Rk) |
| DAN DA DAN TV | MBS | [rJo1MnsuxyY](https://www.youtube.com/watch?v=rJo1MnsuxyY) |
| Jujutsu Kaisen Shibuya | Crunchyroll | [9OhV3IWUsxE](https://www.youtube.com/watch?v=9OhV3IWUsxE) |
| Cyberpunk Edgerunners | Netflix | [ax5YUmkWf_Y](https://www.youtube.com/watch?v=ax5YUmkWf_Y) |
| The Apothecary Diaries | TOHO | [oyHqh8ue4zw](https://www.youtube.com/watch?v=oyHqh8ue4zw) |
| Blue Box | TMS | [uvvYMBLY-w4](https://www.youtube.com/watch?v=uvvYMBLY-w4) |
| Chainsaw Man Reze Arc | MAPPA | [pv8A7eubPQQ](https://www.youtube.com/watch?v=pv8A7eubPQQ) |
| One Piece Egghead | ONE PIECE Official ENG | [z9pIx3Yt1H0](https://www.youtube.com/watch?v=z9pIx3Yt1H0) |
| Attack on Titan Final Season | Crunchyroll | [MUCN-JwUvbY](https://www.youtube.com/watch?v=MUCN-JwUvbY) |
| Demon Slayer Hashira Training | Aniplex USA | [7w5Vfjozzb8](https://www.youtube.com/watch?v=7w5Vfjozzb8) |
| Vinland Saga S2 | Crunchyroll | [6pX93dXfH9s](https://www.youtube.com/watch?v=6pX93dXfH9s) |
| Bleach TYBW | VIZ | [fzR82oXbjnY](https://www.youtube.com/watch?v=fzR82oXbjnY) |
| Oshi no Ko S2 | Kênh chính thức Oshi no Ko | [QMuajQlx64c](https://www.youtube.com/watch?v=QMuajQlx64c) |
| Kaiju No. 8 | TOHO | [7n_mFVPeApw](https://www.youtube.com/watch?v=7n_mFVPeApw) |
| Sakamoto Days | TMS | [CdnMoPIgC5s](https://www.youtube.com/watch?v=CdnMoPIgC5s) |

## DAN DA DAN

AniList 171018 / MAL 57334 là DAN DA DAN TV 2024, 12 tập. Poster của `dandadan-overture` dùng ID 171018, còn bản ghi legacy mang tên Overture và ghi năm 2026. Giữ slug và chờ reviewer xác nhận season trước khi ánh xạ full episode. oEmbed trả đúng tên Tập 01 [Việt sub] và Muse Việt Nam. Mã kênh công khai của Muse Việt Nam là `UCott96qGP5ADmsB_yNQMvDA`. [Video](https://www.youtube.com/watch?v=cyxyZnqDwTk) · [Danh sách kênh theo khu vực](https://www.sunrise-world.net/news/news_ttl.php?offset=1550&title_id=0)

Edge headless tạo player IFrame API tạm trong trang Watch Room localhost với video ứng viên. Player ready rồi trả lỗi `150`, duration và currentTime bằng 0. Quyền nhúng hiện chưa đạt trong lần thử. Điều kiện vùng Việt Nam chưa xác minh. UI giữ trailer và liên kết trực tiếp tới nguồn Muse. [Mã lỗi IFrame API](https://developers.google.com/youtube/iframe_api_reference#onError)

Thiếu `YOUTUBE_API_KEY`. Đặt key trong `backend/.env` rồi chạy `node --env-file=.env scripts/check-muse-video.js` từ thư mục backend để kiểm tra channelId của video, duration, privacy/upload status, embeddable và regionRestriction. Script đã kiểm tra ca thiếu key. Playlist còn chờ xác minh. Dùng kết quả API cùng phép thử Chrome/Edge tại Việt Nam để duyệt nguồn.

## Kiểm thử thực tế

| Loại | Kết quả |
|---|---|
| Build, lint | `npm.cmd run build` và `npm.cmd run lint` đạt. Vite cảnh báo chunk khoảng 599 kB. |
| Automated tests | `npm.cmd run test -- --run` đạt 36/36, 6 file. Test phủ chọn đúng tác phẩm, đổi transport, ghi và resume đúng mục, giữ lịch sử khi mở trailer hoặc preview, bỏ callback cũ, fallback đúng video, auto-next hợp lệ, trailer ended và nguồn nhất quán ở ba màn hình. |
| HTTP | Kế thừa HEAD 200 đúng MIME từ Phase 0 cho MP4 và hai WebM. URL file vẫn giữ nguyên. |
| Metadata và iframe | oEmbed xác nhận danh tính nguồn. Edge tạo đúng iframe của Episode 4 và Solo Leveling S2. Ứng viên Muse trả 150. Chính sách nhúng và vùng qua Data API còn chờ key. |
| Browser playback | Edge headless ghi đồng hồ tăng ở cả 5 tác phẩm Morevna. Demo lên 4,87 giây và resume về 4,87 giây sau reload. Episode 3 WebM lên 1,91 giây, Pepper & Carrot lên 2,87 giây. Episode 4 và Deadline YouTube playing ở 3,13 và 4,02 giây. Trailer Solo Leveling S2 playing ở 4,08 giây. Home và Browse mở được. Watch Room có scrollWidth 390 px ở viewport 390 px. |

## Chạy thử và checklist cho reviewer

1. Mở FE_Web_Project trong VS Code, chạy `npm.cmd run dev`, mở URL Vite và đăng nhập local. Có thể dùng chế độ mock auth của project.
2. Mở `/watch/morevna-demo?unit=1`, phát ít nhất 10 giây, pause và reload. Kiểm tra resume cùng mục. Đổi sang Episode 4, The Deadline và Pepper & Carrot. Đối chiếu tác phẩm và loại controls, sau đó thử qua Home Preview và Watch Party.
3. Bật auto-next, xem đến cuối mục 2 và kiểm tra app chọn mục 3. Kết thúc mục 5 phải dừng. Kết thúc trailer Solo Leveling S2 giữ nguyên lịch sử full. Chặn request YouTube tạm thời trong DevTools để kiểm tra fallback, rồi bỏ chặn.
4. Kiểm tra tại Việt Nam qua Chrome/Edge. Nếu ứng viên Muse còn báo 150, giữ liên kết chính thức. Nếu bằng chứng thay đổi, ghi ngày, trình duyệt, trạng thái player và thời gian phát để reviewer xác nhận.

## File, Git và checkpoint

- Sửa `src/pages/WatchAnimePage.tsx`, `src/pages/ProtectedHomePage.tsx`, `src/pages/WatchPartyPage.tsx`, `src/services/catalogData.ts`, `src/store/catalogStore.ts`, `src/types/catalog.ts`, `src/test/home.test.tsx`, `src/test/platform.test.tsx`, `backend/.env.example` và `docs/media-source-strategy.md`.
- Tạo `src/components/media/PlaybackPlayer.tsx`, `src/services/playback.ts`, `src/services/youtubePlayer.ts`, `src/test/playback.test.tsx`, `backend/scripts/check-muse-video.js` và báo cáo này.
- Nhánh `feat/anime-api-playback-integration`, HEAD `7ce87ee`. Staged diff rỗng. Working tree có patch Phase 1 cùng hai thay đổi package backend có sẵn của leader và báo cáo Phase 0. Diff xóa các iframe lặp, URL nguồn mẫu và dữ liệu Morevna tách riêng đã bỏ, bổ sung resolver, player, script và tests. `git diff --check` đạt. Commit gợi ý sau duyệt là `feat: resolve anime playback and track measured progress`.
- Reviewer xác nhận thứ tự auto-next trong collection, giới hạn resume một mục/title và ánh xạ DAN DA DAN. Phase 2 đề xuất duyệt bảng ID catalog ↔ AniList ↔ TMDB theo season, kiểm thử dữ liệu từng tập và fallback. Bàn giao tại checkpoint Phase 1.

`git diff --shortstat` ghi nhận 12 file tracked, +146/−561, gồm hai file backend có sẵn của leader. Thống kê này chưa tính các file untracked trong danh sách trên.
