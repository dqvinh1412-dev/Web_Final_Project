# YumeZone · Chiến lược nguồn phát

Watch Room, Home Preview và Watch Party cùng dùng `resolvePlayback(item, unit)` và `PlaybackPlayer`. Trong Morevna, mỗi số ở route là vị trí ổn định của một tác phẩm trong collection. Resolver lấy đúng URL của vị trí đó. Anime thương mại dùng trailer theo ID catalog đã đối chiếu với mùa hoặc arc. Khi player báo lỗi, người dùng có thể mở đúng video YouTube hoặc trang tác phẩm của nguồn HTML5.

HTML5 dùng controls gốc và sự kiện media. YouTube dùng IFrame Player API với giao diện chính thức. Player được hủy khi đổi tập. Watch Room ưu tiên thời lượng đo được từ player, rồi dùng thời lượng niêm yết hoặc runtime ước lượng nếu cần. Auto-next chỉ chuyển khi tập ngay sau có nguồn full và player vừa phát xong tập hiện tại.

Zustand lưu giây xem và thời lượng thực tế sau sự kiện phát full. Resume dùng mục gần nhất của title nếu số tập/tác phẩm khớp. Những bản ghi cũ chỉ có phần trăm vẫn hiện trong lịch sử. Mô hình hiện tại lưu một mục gần nhất cho mỗi title và chỉ lưu local trên trình duyệt. Watch Party vẫn dùng cơ chế room state hiện có.

DAN DA DAN tập 1 của Muse Việt Nam hiện là ứng viên và được liên kết ra trang YouTube chính thức. Hãy kiểm tra metadata từ YouTube Data API v3 trước khi duyệt nguồn. Đặt `YOUTUBE_API_KEY` trong `backend/.env`, rồi từ `backend` chạy `node --env-file=.env scripts/check-muse-video.js`. Script kiểm tra channel ID, duration, public, embeddable và cấu hình vùng VN. Kết quả trình duyệt tại Việt Nam và ánh xạ season cần được duyệt cùng kết quả API. [Video Muse](https://www.youtube.com/watch?v=cyxyZnqDwTk) · [YouTube videos resource](https://developers.google.com/youtube/v3/docs/videos)

Mở project trong VS Code, chạy `npm.cmd run dev` rồi mở URL Vite. Xem bảng nguồn, credits và checklist ở [báo cáo Phase 1](implementation-reports/phase-1-playback.md).

## Nguồn full chính thức

- **The Laid-Off Cheat-Granting Mage Enjoys a Second Lease on Life**, tập 1–9 từ Ani-One Vietnam. Playlist và API xác nhận nguồn cho Việt Nam. Tập 10–12 chỉ có metadata ở thời điểm kiểm tra. [Playlist Ani-One Vietnam](https://www.youtube.com/playlist?list=PLC_oOtMNIi_0)
- **Mobile Suit Gundam Unicorn RE:0096** bản TV, tập 1–2 từ GUNDAM CHANNEL INTL. Hai tập có audio tiếng Nhật và tùy chọn phụ đề tiếng Anh. [Sunrise](https://www.sunrise-inc.co.jp/international/work/detail.php?cid=379) · [Thông báo của Gundam](https://en.gundam-official.com/news/mgo4blh4hp53v7z6jfcg8w1v)

YouTube Data API dùng cho xác minh khi chạy công cụ backend. Watch Room vẫn phát bằng IFrame Player API và có link đúng video khi nhúng lỗi. Khi kênh đổi quyền nhúng hoặc vùng phát, xác minh lại trước khi dùng để demo.

## Bản nháp nhập anime

Tạo `manifest.json` ngoài các file catalog. Ví dụ lấy tập từ playlist Ani-One đã xác minh:

```json
{
  "id": "laid-off-cheat-mage",
  "anilistId": 207329,
  "tmdb": { "id": 313346, "season": 1, "first": 1, "last": 12, "offset": 0 },
  "channelId": "UC7HSkveUtUDfvHoqzAk4Qmg",
  "playlist": "https://www.youtube.com/playlist?list=PLC_oOtMNIi_0",
  "seriesLabel": "Pháp Sư Cường Hóa Bá Đạo Bị Trục Xuất Tận Hưởng Cuộc Sống Mới",
  "language": "Vietsub"
}
```

Từ `backend`, chạy:

```powershell
node --env-file=.env scripts/import-anime.js manifest.json
```

Dùng `videoIds` thay cho `playlist` để kiểm tra danh sách ID cụ thể. `tmdb` là tùy chọn, nhưng bản nháp có thể thiếu metadata episode nếu bỏ qua. Thiết lập `YOUTUBE_API_KEY` và `TMDB_READ_ACCESS_TOKEN` trong `backend/.env`. Script in báo cáo JSON ra stdout. Nếu cần lưu, chuyển hướng stdout sang một file nháp riêng. Reviewer cần đối chiếu season, episode, ngôn ngữ và thử phát trên browser trước khi chép nguồn đã duyệt vào catalog. `existingCatalogId` và `alreadyMappedAs` giúp tránh tạo trùng. [Báo cáo Phase 5.2](implementation-reports/phase-5.2-playback-expansion.md)
