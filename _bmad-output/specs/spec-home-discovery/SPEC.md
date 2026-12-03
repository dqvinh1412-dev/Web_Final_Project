---
id: SPEC-home-discovery
companions:
  - stack-and-data.md
  - ../spec-user-auth/SPEC.md
  - ../../planning-artifacts/ux-designs/ux-FE_Web_Project-2026-11-08/DESIGN.md
  - ../../planning-artifacts/ux-designs/ux-FE_Web_Project-2026-11-08/EXPERIENCE.md
sources: []
---

> **Canonical contract.** This SPEC and the files in `companions:` are the complete, preservation-validated contract for what to build, test, and validate. Source documents listed in frontmatter are for traceability — consult them only if you need narrative rationale or prose color this contract intentionally omits.

# YumeZone-Inspired Home & Anime/Manga Discovery Hub

## Why

Authenticated users arriving at the Protected Home Hub (`/`) of **Anime Sub** (`FE_Web_Project`) currently land on a static welcome placeholder rather than a functional discovery and tracking experience. Delivering a full YumeZone-inspired (`https://yumezone.live/`) Home & Discovery Hub turns the post-login landing page into an interactive anime streaming and manga reading showcase where users can explore seasonal spotlights, resume in-progress episodes and chapters, launch an in-app episode player or chapter reader stage, filter trending and latest releases, search by title or genre, and manage a persistent personal watchlist.

## Capabilities

- **CAP-1**
  - **intent:** Users can browse a multi-slide Hero Spotlight Carousel featuring top seasonal anime and manga with telemetry badges, synopsis, and immediate playback or watchlist actions.
  - **success:** The hero banner renders the active spotlight title with its rank badge (`#1 SPOTLIGHT`..`#5 SPOTLIGHT`), format/quality pills (`1080p HD`, `SUB`, `DUB`, release year), editorial title, and synopsis; users can cycle slides via previous/next controls or slide indicators, launch the active title in the Simulated Player / Reader Stage via `Watch Now`, open details via `Details`, or toggle `+ Watchlist` / `In Watchlist` directly from the hero banner.

- **CAP-2**
  - **intent:** Users can search the catalog in real time and switch between primary navigation views (`Home`, `Anime`, `Manga`, `Trending`, `Watchlist`) from a sticky top navigation bar while retaining their authenticated session controls.
  - **success:** Typing a query in the header search input filters visible catalog results by matching title, native title, or genre tag (with a clear-search reset and an English empty state when no titles match); clicking primary nav tabs switches or scopes the active view while keeping the authenticated user's avatar/name and `Sign Out` control accessible.

- **CAP-3**
  - **intent:** Users can view, resume, and manage their in-progress anime episodes and manga chapters from a dedicated Continue Watching & Reading rail that automatically syncs with the in-app Player / Reader stage.
  - **success:** Each in-progress card displays the media badge (`1080p SUB`, `1080p DUB`, `MANGA`), episode/chapter number, remaining time or page metadata, and progress percentage bar; clicking a card opens the Simulated Player / Reader Stage at the saved unit, starting or switching episodes/chapters updates the Continue Watching & Reading rail, and clicking the remove action dismisses the item across page reloads (`F5`).

- **CAP-4**
  - **intent:** Users can explore a ranked Trending Now & Top Seasonal rail highlighting the platform's most popular anime and manga releases.
  - **success:** The Trending rail renders ranked media cards (`01`..`10`) with cover artwork/gradients, rating score, format badge, and `SUB`/`DUB` episode counts; activating any trending card opens its Quick Preview / Player modal or toggles its watchlist status.

- **CAP-5**
  - **intent:** Users can browse newly released episodes and manga chapters and filter the feed by audio/media type (`All`, `SUB`, `DUB`, `Manga`).
  - **success:** Selecting a filter tab in the Latest Releases section immediately updates the grid to show only matching items (`SUB` episodes, `DUB` episodes, or `Manga` chapters) with episode/chapter number badges and release timestamps without a page reload.

- **CAP-6**
  - **intent:** Users can filter the Seasonal & Genre Discovery catalog by genre pills and media format to discover specific types of anime or manga.
  - **success:** Selecting a genre pill (e.g., `All Genres`, `Action`, `Dark Fantasy`, `Adventure`, `Sci-Fi`, `Romance`, `Supernatural`) and format filter (`All`, `TV`, `Movie`, `Manga`) dynamically updates the displayed catalog grid and item count.

- **CAP-7**
  - **intent:** Users can save or remove any title in their personal Watchlist and inspect full title metadata, episode/chapter lists, and an interactive Simulated Episode Player / Manga Reader Stage inside a modal without leaving the Home Hub.
  - **success:** Toggling `Watchlist` on any card, hero slide, or modal updates the badge state immediately and persists across `F5` browser reloads in the `Watchlist` tab; opening a title's Quick Preview / Player modal displays its synopsis, studio, status, genres, rating, interactive episode/chapter selector, and a simulated HD Player / Chapter Reader stage (with `SUB`/`DUB` server switch for anime or page navigation for manga) that updates the user's Continue Watching & Reading history and closes cleanly via the close button, backdrop click, or `Escape` key.

## Constraints

- **Visual & Token Continuity:** All Home Hub surfaces, typography, and interactive controls must conform to the approved **Anime Sub** `DESIGN.md` and `EXPERIENCE.md` contracts (`#020509` Obsidian Canvas, `#0A1017` Slate Glass cards, `#0F1823` elevated surfaces, `#1B2938` borders, `#67E8F9` / `#38BDF8` Glacial Cyan accents, `#FFFFFF` Spotlight White primary CTAs, `Inter` + `Instrument Serif` italic display accents, and `44x44px` minimum touch targets).
- **Protected Route & Auth Compatibility:** The Home Hub (`/`) remains strictly protected behind `ProtectedRoute` (`SPEC-user-auth` `CAP-3`), redirecting unauthenticated visitors to `/login`, rendering active user identity in the navbar, persisting sessions across `F5`, and clearing auth state on `Sign Out`.
- **Offline-Ready Mock Catalog & Artwork Resilience:** The catalog must operate out-of-the-box with a deterministic pre-seeded mock dataset (`stack-and-data.md`) and resilient visual posters/gradients so automated Vitest tests and static Render builds never fail due to external API downtime or blocked third-party image CDNs.
- **English Copy & Responsive Layout:** All user-facing labels, badges, filter pills, modals, and empty states must be written in English and adapt smoothly across `360px` mobile, `768px` tablet, and `1280px+` desktop viewports with zero horizontal overflow.

## Non-goals

- Hosting or streaming copyrighted video files (`.m3u8` / `.mp4` transcoding servers) or scraping live third-party pirate streaming sources.
- External OAuth integration with third-party tracking APIs (AniList / MyAnimeList sync) in this release slice.
- User comment sections, forum threads, or multi-user live watch-party chat servers.
- Admin CMS dashboards for uploading or moderating anime/manga catalog entries.

## Success signal

- An authenticated user lands on `/`, cycles through the Hero Spotlight Carousel, launches `Watch Now` to interact with the in-app Simulated Player / Manga Reader stage (automatically updating the Continue Watching & Reading rail), filters Latest Releases by `SUB` / `DUB` / `Manga`, searches and filters the catalog by genre, adds and removes titles from their persistent Watchlist (verified across `F5` reload and inside the `Watchlist` view), and signs out cleanly — verified by automated Vitest integration tests, zero ESLint errors, and a passing production build.

## Assumptions

- Catalog entries are served from a rich, deterministic local mock dataset (12+ curated anime and manga titles with episode/chapter metadata) by default, structured behind a store/service layer ready for future REST API replacement.
- Cover visuals combine high-contrast anime/manga artwork with styled CSS gradient & typography fallbacks so every card remains visually sharp even in offline or sandboxed test environments.
