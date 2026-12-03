---
id: SPEC-platform-experience
companions:
  - routes-and-state.md
  - ../spec-home-discovery/SPEC.md
  - ../spec-user-auth/SPEC.md
  - ../../planning-artifacts/ux-designs/ux-FE_Web_Project-2026-11-08/DESIGN.md
  - ../../planning-artifacts/ux-designs/ux-FE_Web_Project-2026-11-08/EXPERIENCE.md
sources: []
---

> **Canonical contract.** This SPEC and the files in `companions:` are the complete, preservation-validated contract for what to build, test, and validate. Source documents listed in frontmatter are for traceability — consult them only if you need narrative rationale or prose color this contract intentionally omits.

# YumeZone Full Platform Experience (Watch/Read Rooms, Airing Schedule, Comments & Profile Hub)

## Why

With user authentication (`SPEC-user-auth`) and the Home & Discovery Hub (`SPEC-home-discovery`) in place, **Anime Sub** (`FE_Web_Project`) still lacks the deep consumption, scheduling, community, and library-management surfaces that define **YumeZone (`https://yumezone.live/`)**. Adding dedicated full-page Anime Watch and Manga Read rooms, a Weekly Simulcast Airing Schedule, a Random Pick discovery trigger, spoiler-guarded Episode/Chapter Comments, Related Recommendations, and a Multi-Status Watchlist & Profile Hub with AniList/MyAnimeList sync completes the end-to-end streaming and reading platform.

## Capabilities

- **CAP-1**
  - **intent:** Users can stream anime episodes inside a dedicated full-page Watch Room (`/watch/:id`) equipped with YumeZone broadcast controls and a searchable episode sidebar.
  - **success:** Navigating to `/watch/:id` renders the full-page player stage for the selected anime and episode, allowing the user to switch streaming servers (`Yume-HD`, `VidStream`, `MegaCloud`), toggle audio (`JP SUB` / `EN DUB`), switch video quality (`1080p`, `4K`, `720p`), toggle `Lights Off` cinema dimming, `Theater Mode`, `Auto-Next`, and `Skip Intro`, step through `Prev Episode` / `Next Episode`, filter episodes in the sidebar, and automatically sync playback progress to `Continue Watching & Reading`.

- **CAP-2**
  - **intent:** Users can read manga and manhwa chapters inside a dedicated full-page Reader Room (`/read/:id`) with configurable reading layout and zoom controls.
  - **success:** Navigating to `/read/:id` renders the selected manga chapter canvas where users can switch between `Vertical Webtoon` scroll mode and `Single Page` flip mode, adjust zoom level (`100%`, `125%`, `Fit Width`), navigate `Prev Chapter` / `Next Chapter` or jump to any chapter via the chapter selector, and automatically record reading progress in `Continue Watching & Reading`.

- **CAP-3**
  - **intent:** Users can check a Weekly Simulcast Airing Schedule organized by day of the week (`Mon` through `Sun`) to track when new seasonal episodes and chapters drop.
  - **success:** Selecting any weekday tab (`Mon`..`Sun`) in the Airing Schedule section immediately filters the schedule list to show titles airing on that day with their JST/local broadcast time, upcoming episode/chapter badge, and a one-click action to open the title.

- **CAP-4**
  - **intent:** Users can trigger a "Random Pick" action from the navigation bar to immediately discover and open a random anime or manga title from the catalog.
  - **success:** Clicking the `Random` button selects a catalog title and navigates the user directly to its dedicated Watch/Read room (or opens it immediately) without requiring manual search.

- **CAP-5**
  - **intent:** Users can read and post Episode/Chapter Comments & Reviews with optional Spoiler protection on any Watch or Read page.
  - **success:** Authenticated users can submit a comment with an optional `Spoiler` checkbox; spoiler-tagged comments render behind a blurred warning mask (`Spoiler — Click to reveal`) until clicked, users can upvote/like comments, and newly posted comments persist across browser reloads (`F5`).

- **CAP-6**
  - **intent:** Users viewing any Anime Watch Room or Manga Reader Room can discover Related & Recommended titles sharing genres or themes.
  - **success:** Every `/watch/:id` and `/read/:id` page displays a `Related & Recommended` rail of matching catalog titles; clicking any recommended card navigates directly to that title's Watch or Read page.

- **CAP-7**
  - **intent:** Users can manage an advanced Multi-Status Watchlist (`Watching`, `Plan to Watch`, `Completed`, `On Hold`, `Dropped`), inspect personal viewing statistics, and run simulated AniList / MyAnimeList synchronization on a dedicated Profile Hub (`/profile`).
  - **success:** Navigating to `/profile` displays the active user's profile summary, viewing/reading metrics, and status filter tabs (`All`, `Watching`, `Plan to Watch`, `Completed`, `On Hold`, `Dropped`); changing a title's tracking status updates the filtered list and persists across `F5` reloads, and clicking `Sync AniList` or `Sync MyAnimeList` executes a simulated tracker sync and displays an updated sync confirmation timestamp.

## Constraints

- **Visual & Token Continuity:** All new surfaces (`/watch/:id`, `/read/:id`, `/profile`, Airing Schedule, and Comments) must adhere strictly to the **Anime Sub** `DESIGN.md` and `EXPERIENCE.md` Glacial Cyan dark-cinema tokens (`#020509` Obsidian Canvas, `#0A1017` Slate Glass, `#0F1823` elevated surfaces, `#67E8F9` / `#38BDF8` Glacial Cyan accents, `#FFFFFF` Spotlight White CTAs).
- **Backward Compatibility with Existing Suites:** All existing tests in `src/test/auth.test.tsx` (`SPEC-user-auth`) and `src/test/home.test.tsx` (`SPEC-home-discovery`) must continue passing 100% alongside the new platform experience test suite.
- **Static SPA & Persisted Client State:** All routes (`/`, `/watch/:id`, `/read/:id`, `/profile`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/auth/callback`) must operate purely client-side inside the Vite static bundle, persisting Watchlist statuses, comments, player settings, and tracker sync timestamps in `localStorage` via Zustand.
- **English UI & Responsive Range:** All user-facing copy, controls, schedule tabs, spoiler warnings, and profile stats must be in English and render cleanly from `360px` mobile viewports up to `1440px+` desktop.

## Non-goals

- Real-time WebSocket multi-user video room synchronization servers (`Watch2Gether` backend sockets).
- Hosting copyrighted raw `.mp4`/`.m3u8` video streams or scraping external manga image CDNs.
- Live server-to-server OAuth token exchange with external AniList or MyAnimeList GraphQL/REST production servers.

## Success signal

- An authenticated user uses the Weekly Airing Schedule (`Mon`..`Sun`) and `Random` button on `/`, opens the dedicated Anime Watch Room (`/watch/:id`) to toggle `Lights Off`, `Skip Intro`, and `EN DUB` while posting a spoiler-masked comment, reads a chapter in the dedicated Manga Reader Room (`/read/:id`) toggling `Vertical Webtoon` vs `Single Page` mode, and manages multi-status watchlist categories (`Watching`, `Completed`, `Plan to Watch`) plus AniList/MyAnimeList sync on `/profile` — verified by automated Vitest tests, zero ESLint errors, and a passing production build.

## Assumptions

- Each anime and manga title in `catalogData.ts` includes an assigned airing weekday (`Mon`..`Sun`) and broadcast time for the Weekly Airing Schedule (`CAP-3`), plus pre-seeded community comments (`CAP-5`) and visual chapter page panels (`CAP-2`).
