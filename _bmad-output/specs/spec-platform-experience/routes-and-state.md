# Platform Experience Routes, Store & Component Contracts

## Client-Side Routes (`ProtectedRoute` Guarded)
- `/` (`ProtectedHomePage`):
  - Includes the **Weekly Simulcast Airing Schedule** section (`Mon`..`Sun` day tabs, `CAP-3`) and navbar **Random Pick** button (`CAP-4`).
  - Links directly to `/watch/:id?ep=<number>` for anime titles, `/read/:id?ch=<number>` for manga/manhwa titles, and `/profile` for the user's Profile & Multi-Status Watchlist Hub.
- `/watch/:id` (`WatchAnimePage`, `CAP-1`, `CAP-5`, `CAP-6`):
  - Full-page Anime Watch Room with interactive player toolbar (`Server`: `Yume-HD` / `VidStream` / `MegaCloud`; `Audio`: `JP SUB` / `EN DUB`; `Quality`: `1080p` / `4K` / `720p`; `Lights Off` cinema overlay; `Theater Mode` wide layout; `Auto-Next` & `Skip Intro` toggles; `Prev Episode` / `Next Episode`).
  - Right/side searchable Episode list panel.
  - Below-the-fold Title Synopsis + Multi-Status Watchlist selector (`Watching`, `Plan to Watch`, `Completed`, `On Hold`, `Dropped`).
  - Community Episode Comments section with Spoiler toggle & click-to-reveal mask (`CAP-5`).
  - Related & Recommended Titles rail (`CAP-6`).
- `/read/:id` (`ReadMangaPage`, `CAP-2`, `CAP-5`, `CAP-6`):
  - Full-page Manga & Vertical Webtoon Reader Room with Chapter dropdown/list, Reading Mode toggle (`Vertical Webtoon` vs `Single Page`), Zoom level toggle (`100%`, `125%`, `Fit Width`), and `Prev Chapter` / `Next Chapter` controls.
  - Below-the-fold Chapter Comments section with Spoiler protection (`CAP-5`) and Related Titles rail (`CAP-6`).
- `/profile` (`UserProfilePage`, `CAP-7`):
  - User Identity & Statistics overview (Episodes Watched, Chapters Read, Total Saved in Watchlist, Completed Titles).
  - Multi-Status Watchlist manager with filter tabs (`All`, `Watching`, `Plan to Watch`, `Completed`, `On Hold`, `Dropped`) and per-card status dropdown.
  - External Tracker Sync panel (`Sync with AniList` & `Sync with MyAnimeList` simulated import/export actions with sync timestamp & status feedback).

## Persisted Zustand Store Extensions (`useCatalogStore`)
- `watchlistStatusById`: `Record<string, 'watching' | 'plan_to_watch' | 'completed' | 'on_hold' | 'dropped'>` (synchronized with `watchlistIds` so adding a title defaults to `'plan_to_watch'` or `'watching'`, and changing status updates `watchlistStatusById`).
- `commentsByMediaId`: `Record<string, CommentEntry[]>` storing pre-seeded and user-submitted comments (`{ id, authorName, unitLabel, content, isSpoiler, likes, createdAt }`).
- `playerPrefs`: `{ autoNext: boolean, skipIntro: boolean, preferredAudio: 'SUB' | 'DUB', quality: '1080p' | '4K' | '720p', readerMode: 'vertical' | 'page', zoom: number }`.
- `trackerSync`: `{ anilistSyncedAt: string | null, malSyncedAt: string | null }`.
