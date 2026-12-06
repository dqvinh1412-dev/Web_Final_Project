# YumeZone · Phase 2 Episode Metadata

## 1. Checkpoint Phase 1

Commit local `84fe19a` trên `feat/anime-api-playback-integration`, message `feat: resolve anime playback and track measured progress`. Commit chỉ chứa source Phase 1 và hai tài liệu playback. Hai thay đổi package backend có sẵn vẫn unstaged. Phase 2 ở working tree chờ review.

## 2. Bảng mapping

ID AniList/MAL được trả trực tiếp từ một truy vấn GraphQL theo ID. TMDB series, season và số tập đối chiếu với bảng AniDB–TMDB của Anime-Lists. Movie Reze Arc còn đối chiếu bằng Wikidata. `verified` nghĩa là phạm vi ánh xạ được duyệt dựa trên nguồn tham chiếu cho code Phase 2. Dữ liệu live có xác thực TMDB còn chờ token. Cột range dùng số do TMDB trả, cộng offset để ra số nội bộ. [Bảng Anime-Lists](https://github.com/Anime-Lists/anime-lists/blob/master/anime-list.xml) · [Reze Arc trên Wikidata](https://www.wikidata.org/wiki/Q123906765)

| ID nội bộ | AniList / MAL | TMDB | Loại / season TMDB | Range, offset | Trạng thái và bằng chứng |
|---|---|---|---|---|---|
| `solo-leveling-s2` | [176496](https://anilist.co/anime/176496) / 58567 | [127532](https://www.themoviedb.org/tv/127532) | TV · 2 | 1–13, +12 | verified · S2, số nội bộ 13–25 |
| `frieren-beyond` | [154587](https://anilist.co/anime/154587) / 52991 | [209867](https://www.themoviedb.org/tv/209867) | TV · 1 | 1–28, +0 | verified · S1 |
| `dandadan-overture` | [171018](https://anilist.co/anime/171018) / 57334 | [240411](https://www.themoviedb.org/tv/240411) | TV · 1 | 1–12, +0 | pending · Slug legacy và năm không khớp TV 2024 |
| `jujutsu-kaisen-shibuya` | [145064](https://anilist.co/anime/145064) / 51009 | [95479](https://www.themoviedb.org/tv/95479) | TV · 2 | 6–23, +24 | verified · S2, chỉ Shibuya, số nội bộ 30–47 |
| `cyberpunk-edgerunners` | [120377](https://anilist.co/anime/120377) / 42310 | [105248](https://www.themoviedb.org/tv/105248) | TV · 1 | 1–10, +0 | verified · Bản TV của TMDB, ONA trên AniList |
| `apothecary-diaries` | [161645](https://anilist.co/anime/161645) / 54492 | [220542](https://www.themoviedb.org/tv/220542) | TV · 1 | 1–48, +0 | pending · Tập mẫu nội bộ vượt S1, cần duyệt hai cour |
| `blue-box-romance` | [170942](https://anilist.co/anime/170942) / 57181 | [207347](https://www.themoviedb.org/tv/207347) | TV · 1 | 1–25, +0 | verified · Bản TV của TMDB, ONA trên AniList |
| `chainsaw-man-reze` | [171627](https://anilist.co/anime/171627) / 57555 | [1218925](https://www.themoviedb.org/movie/1218925) | Movie | — | verified · Movie độc lập, đối chiếu thêm Wikidata |
| `one-piece-egghead` | [21](https://anilist.co/anime/21) / 21 | [37854](https://www.themoviedb.org/tv/37854) | TV · chờ duyệt | — | pending · TMDB dùng số tuyệt đối trong bảng cộng đồng, season/range Egghead chưa chốt |
| `attack-on-titan-final` | [110277](https://anilist.co/anime/110277) / 40028 | [1429](https://www.themoviedb.org/tv/1429) | TV · 4 | 1–30, +0 | pending · AniList ID chỉ Part 1, catalog có Final Chapters |
| `demon-slayer-hashira` | [166240](https://anilist.co/anime/166240) / 55701 | [85937](https://www.themoviedb.org/tv/85937) | TV · 5 | 1–8, +0 | verified · Hashira Training là TMDB S5 |
| `vinland-saga-s2` | [136430](https://anilist.co/anime/136430) / 49387 | [88803](https://www.themoviedb.org/tv/88803) | TV · 2 | 1–24, +0 | verified · S2 |
| `bleach-tybw` | [116674](https://anilist.co/anime/116674) / 41467 | [30984](https://www.themoviedb.org/tv/30984) | TV · 2 | 1–40, +0 | verified · Ba cour đầu, TMDB S2, AniList ID chỉ cour đầu nên đọc TMDB cho cả dải |
| `oshi-no-ko-s2` | [166531](https://anilist.co/anime/166531) / 55791 | [203737](https://www.themoviedb.org/tv/203737) | TV · 1 | 12–24, -11 | verified · Mùa phát sóng 2, TMDB gộp trong S1 |
| `kaiju-no-8` | [153288](https://anilist.co/anime/153288) / 52588 | [207468](https://www.themoviedb.org/tv/207468) | TV · 1 | 1–23, +0 | pending · Catalog có tập trên 12, cần xác nhận phạm vi S1/S2 |
| `sakamoto-days` | [177709](https://anilist.co/anime/177709) / 58939 | [207332](https://www.themoviedb.org/tv/207332) | TV · 1 | 1–11, +0 | verified · Cour 1 (11 tập), tách khỏi cour 2 |

## 3. Mapping pending

DAN DA DAN, Egghead, Apothecary Diaries, Attack on Titan Final Season và Kaiju No. 8 giữ fallback catalog. DAN DA DAN có bằng chứng ID bản TV 2024 nhưng slug và dữ liệu legacy chưa được nhóm xác nhận. Egghead cần ranh giới theo chính TMDB vì số season khác nhau giữa các nguồn. Ba mục còn lại có phạm vi legacy vượt một cour hoặc season của AniList. Quy tắc pending chặn truy vấn thay thế bằng kết quả gần giống. [DAN DA DAN trên Wikidata](https://www.wikidata.org/wiki/Q123564285) · [Đối chiếu cách chia Egghead](https://www.edgepedia.org/one-piece-season-22)

## 4. Kiến trúc episode provider

Một bảng JSON phục vụ frontend và Express. Hook dùng chung ở Watch Room, Title Detail và Home Preview. AniList truy vấn bằng ID và kiểm tra cả MAL ID trả về. TMDB cung cấp tên, mô tả, runtime, ngày chiếu và ảnh khi có. Frontend hợp nhất theo số tập nội bộ. Missing runtime để trống. Ngày chiếu hoặc trạng thái AniList xác định released/upcoming, còn thiếu bằng chứng thì ghi unknown. Tổng tập dùng phạm vi bản phát hành AniList đã xác minh. Mục Movie hiện metadata riêng.

Hook ngăn response cũ ghi đè title mới. Các request đồng thời cùng ID chia sẻ Promise, lỗi không lưu vô thời hạn. Pending, Morevna và manga giữ dữ liệu đã có. Fallback anime thương mại có nhãn catalog preview. Playback và progress Phase 1 vẫn quyết định bởi resolver, độc lập với trạng thái tập.

## 5. Endpoint và TMDB

`GET /api/catalog/:id/episodes` trả `ok` kèm `episodes` hoặc `movie`, hay trạng thái `unconfigured`, `unmapped`, `unauthorized`, `limited`, `empty`, `unavailable`. Endpoint lấy ID từ allowlist, upstream cố định TMDB. Bearer token nằm trong `backend/.env` với tên `TMDB_READ_ACCESS_TOKEN`. Timeout TMDB 4 giây, client 5 giây. Không tự retry. HTTP response dùng no-store. Lấy ngôn ngữ en-US theo UI hiện tại và bỏ trống trường thiếu. Credits TMDB xuất hiện khi dùng dữ liệu TMDB. [TMDB TV Season Details](https://developer.themoviedb.org/reference/tv-season-details) · [TMDB attribution](https://developer.themoviedb.org/docs/faq) · [Điều khoản AniList](https://docs.anilist.co/guide/terms-of-use)

## 6. File thay đổi

- Backend thêm `src/media/episodeMappings.json`, `src/services/tmdbEpisodes.js`, `test/tmdbEpisodes.node-test.js` trong thư mục `backend`. Sửa `backend/src/routes/catalog.routes.js` và `backend/.env.example`.
- Frontend sửa `src/services/episodeService.ts`, `src/types/catalog.ts`, ba trang WatchAnimePage, TitleDetailPage, ProtectedHomePage và `src/test/yumezone-complete.test.tsx`. Thêm `src/services/useEpisodeMetadata.ts`, `src/components/media/EpisodeMetadataInfo.tsx` và `src/test/episodeMetadata.test.tsx`.
- Báo cáo này nằm trong `docs/implementation-reports`.

## 7. Kiểm tra live và fixture

- AniList live trả Oshi no Ko 166531 / 55791, 13 tập, 2024. One Piece 21 / 21 đại diện toàn series, tổng null và next 1181 tại thời điểm thử. DAN DA DAN 171018 / 57334 trả 12 tập, 2024. Chainsaw Man 171627 / 57555 trả format MOVIE, 2025.
- Express localhost chạy với DATABASE_URL giả. Bốn title đại diện trả HTTP 200 và `unconfigured` khi token trống. Morevna trả HTTP 200 và `unmapped`. Endpoint không truy cập database.
- Fixture TMDB xác nhận URL season 1 của Oshi, lọc 12–24 về 1–13 và bỏ dòng sai season/show. Reze Arc dùng endpoint Movie, kết quả không sinh danh sách episode. Fixture còn phủ ca rỗng, 401, 429, timeout và map pending.
- Test UI dùng fixture/jsdom. Chưa có kết quả live TMDB xác thực hoặc xác minh hiển thị TMDB trong browser thật. Không chạy lại playback browser của Phase 1.

## 8. Build, lint và test

Build và lint đạt. Vite cảnh báo chunk JS cỡ 605 kB. Frontend đạt 41/41 test qua 7 file. Bốn fixture backend đạt qua `node --test backend/test/tmdbEpisodes.node-test.js`. Suite frontend vẫn bao gồm regression playback Phase 1.

## 9. Blocker và giới hạn

TMDB token chưa có. Cần dùng token do nhóm quản lý để kiểm tra các range thật, ảnh, dữ liệu còn thiếu và logo trong trình duyệt. Không đưa secret vào frontend. Các catalog mẫu pending có thể vẫn thiếu tập cho tới khi reviewer duyệt mapping. Lịch phát dùng ngày metadata, không bảo đảm video xem được. Prisma, seed và Neon chờ phạm vi Phase 3.

## 10. Git status

HEAD ở `84fe19a`. Phase 2 chưa stage. Hai thay đổi `backend/package.json` và `backend/package-lock.json` có sẵn của leader vẫn ở working tree. Báo cáo Phase 0 còn untracked như trước, báo cáo Phase 1 đã vào checkpoint. `git diff --check` đạt.

## 11. Chạy local

1. Từ VS Code mở `FE_Web_Project`, chạy `npm.cmd run dev` bằng terminal frontend.
2. Thêm `TMDB_READ_ACCESS_TOKEN` ở `backend/.env`, rồi từ terminal backend chạy `npm.cmd run dev`. Backend mặc định cổng 4000. Nếu cổng khác, đặt `VITE_API_BASE_URL` trỏ tới base backend và khởi động lại Vite.
3. Mở `/title/oshi-no-ko-s2` rồi Watch Room hoặc Home Preview để đối chiếu tập, runtime và credits. Mở `/title/chainsaw-man-reze` để kiểm tra Movie details. Mở Egghead và DAN DA DAN để kiểm tra nhãn fallback. Gọi `/api/catalog/oshi-no-ko-s2/episodes` để xem trạng thái provider. Thử thiếu token và reload nhằm kiểm tra fallback AniList.

## 12. Đề xuất Phase 3 và mục cần duyệt

Review các cặp TV season/offset đang bật và chốt phạm vi cho 5 mục pending, ưu tiên Egghead và DAN DA DAN. Sau khi Phase 2 được duyệt, Phase 3 có thể chuẩn hóa hợp đồng provider, quản lý quota/cache theo điều khoản và thay parser seed dễ vỡ bằng dữ liệu cấu trúc có bước xác thực trước ghi. Kiểm thử với fixture hoặc cơ sở dữ liệu riêng trước khi cân nhắc migration.
