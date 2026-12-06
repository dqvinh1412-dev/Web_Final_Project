# YumeZone · Chiến lược nguồn phát

Watch Room, Home Preview và Watch Party cùng dùng `resolvePlayback(item, unit)` và `PlaybackPlayer`. Trong Morevna, mỗi số ở route là vị trí ổn định của một tác phẩm trong collection. Resolver lấy đúng URL của vị trí đó. Anime thương mại dùng trailer theo ID catalog đã đối chiếu với mùa hoặc arc. Khi player báo lỗi, người dùng có thể mở đúng video YouTube hoặc trang tác phẩm của nguồn HTML5.

HTML5 dùng controls gốc và sự kiện media. YouTube dùng IFrame Player API với giao diện chính thức. Player được hủy khi đổi nguồn. Auto-next trong Watch Room chỉ nối hai mục phát full liên tiếp trong collection sau sự kiện kết thúc full. Audio, chất lượng và server trong giao diện cũ là các tùy chọn mô phỏng, còn nguồn thực tế do resolver và player quyết định.

Zustand lưu giây xem và thời lượng thực tế sau sự kiện phát full. Resume dùng mục gần nhất của title nếu số tập/tác phẩm khớp. Những bản ghi cũ chỉ có phần trăm vẫn hiện trong lịch sử. Mô hình hiện tại lưu một mục gần nhất cho mỗi title và chỉ lưu local trên trình duyệt. Watch Party vẫn dùng cơ chế room state hiện có.

DAN DA DAN tập 1 của Muse Việt Nam hiện là ứng viên và được liên kết ra trang YouTube chính thức. Hãy kiểm tra metadata từ YouTube Data API v3 trước khi duyệt nguồn. Đặt `YOUTUBE_API_KEY` trong `backend/.env`, rồi từ `backend` chạy `node --env-file=.env scripts/check-muse-video.js`. Script kiểm tra channel ID, duration, public, embeddable và cấu hình vùng VN. Kết quả trình duyệt tại Việt Nam và ánh xạ season cần được duyệt cùng kết quả API. [Video Muse](https://www.youtube.com/watch?v=cyxyZnqDwTk) · [YouTube videos resource](https://developers.google.com/youtube/v3/docs/videos)

Mở project trong VS Code, chạy `npm.cmd run dev` rồi mở URL Vite. Xem bảng nguồn, credits và checklist ở [báo cáo Phase 1](implementation-reports/phase-1-playback.md).
