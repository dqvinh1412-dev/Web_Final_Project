---
name: Anime Sub
status: final
sources:
  - _bmad-output/specs/spec-user-auth/SPEC.md
  - _bmad-output/specs/spec-user-auth/stack.md
  - _bmad-output/specs/spec-home-discovery/SPEC.md
  - _bmad-output/specs/spec-home-discovery/stack-and-data.md
  - _bmad-output/specs/spec-platform-experience/SPEC.md
  - _bmad-output/specs/spec-platform-experience/routes-and-state.md
updated: 2026-11-23
---

# Anime Sub — Experience Spine

> **Contract precedence.** Paired with `DESIGN.md` (visual identity & tokens). Both spines win on conflict with any reference capture in [`imports/yumezone-reference.md`](imports/yumezone-reference.md) or visual mockup in `mockups/`.

## Foundation

Single-surface responsive consumer web application (`360px` mobile through `1440px+` desktop) built with React 19, TypeScript, Vite, `shadcn/ui`, `React Hook Form`, `Zustand` (persisted `accessToken` session store + persisted Watchlist, Multi-Status Library, Continue Watching, Comments, and Player/Reader Preferences store), and `React Router DOM`. `DESIGN.md` owns visual tokens and component appearance; this spine owns routing, form behavior, validation timing, Home Discovery filtering/search/schedule/randomizer interactions, Dedicated Watch & Reader Room behaviors, Spoiler-guarded community comments, Profile & Tracker sync transitions, accessibility, and end-to-end user journeys.

## Information Architecture

| Surface | Route / State | Reached from | Purpose & Spec Mapping |
|---|---|---|---|
| Sign In | `/login` | Unauthenticated redirect, `/register` redirect/link, `/forgot-password` & `/reset-password` back-links, Sign Out | Authenticate via Email + Password (`SPEC-user-auth` `CAP-2`), initiate Google OAuth (`CAP-6`), or branch to Sign Up / Forgot Password (`CAP-4`) |
| Sign Up | `/register` | `/login` ("Create an account" link) | Register Full Name, Email, Password, and Confirm Password (`SPEC-user-auth` `CAP-1`, `CAP-4`, `CAP-6`) |
| Forgot Password | `/forgot-password` | `/login` ("Forgot password?" link) | Submit registered Email to request a password reset link (`SPEC-user-auth` `CAP-5`, `CAP-4`) |
| Reset Password | `/reset-password?token=...` | Email reset link (or Mock Mode simulated reset link) | Set New Password + Confirm Password validated against `token` query parameter (`SPEC-user-auth` `CAP-7`, `CAP-4`) |
| OAuth Callback | `/auth/callback?token=...` | Backend `/auth/google` redirect (or Mock Mode simulated callback) | Extract `accessToken`, hydrate user profile in Zustand, and route to `/` (`SPEC-user-auth` `CAP-6`) |
| Protected Home & Discovery Hub | `/` | Successful `/login`, `/auth/callback`, authenticated reload (`F5`), or navbar `Home` link | YumeZone-inspired Anime & Manga Discovery Hub featuring `Protected hub navbar` + `Hub search bar` (`SPEC-home-discovery` `CAP-2`), `Random` pick button (`SPEC-platform-experience` `CAP-4`), `Hero spotlight carousel` (`SPEC-home-discovery` `CAP-1`), `Continue Watching & Reading` rail (`CAP-3`), `Trending Now` rail (`CAP-4`), `Weekly Simulcast Airing Schedule` (`SPEC-platform-experience` `CAP-3`), `Latest Episodes & Chapters` feed (`SPEC-home-discovery` `CAP-5`), and `Seasonal & Genre Discovery` grid (`CAP-6`) |
| Simulated Player & Quick Preview Modal | Modal overlay on `/` | Clicking `Watch Now`, `Details`, or any card's quick preview trigger on `/` | In-page Quick Preview & Simulated Player with direct `Open Full Watch Room` / `Open Full Reader Room` link to `/watch/:id` or `/read/:id` (`SPEC-home-discovery` `CAP-7`) |
| Dedicated Anime Watch Room | `/watch/:id` | Clicking `Full Watch Room`, `Stream`, schedule items, `Random` pick, or related anime cards | Full-page Anime Streaming Room with Server/Audio/Quality switches, `Lights Off`, `Theater Mode`, `Auto-Next`, `Skip Intro`, searchable Episode sidebar (`SPEC-platform-experience` `CAP-1`), Spoiler-guarded Comments (`CAP-5`), and Related Recommendations (`CAP-6`) |
| Dedicated Manga Reader Room | `/read/:id` | Clicking `Full Reader Room`, `Read`, schedule items, `Random` pick, or related manga cards | Full-page Manga & Vertical Webtoon Reader Room with Chapter selector, `Vertical Webtoon` vs `Single Page` mode, Zoom controls (`SPEC-platform-experience` `CAP-2`), Spoiler-guarded Comments (`CAP-5`), and Related Recommendations (`CAP-6`) |
| User Profile & Multi-Status Watchlist Hub | `/profile` | Clicking the User Profile pill or `Profile` link in `Protected hub navbar` | Personal Library & Profile Dashboard with viewing/reading telemetry stats, 5-status Watchlist categorization (`Watching`, `Plan to Watch`, `Completed`, `On Hold`, `Dropped`), and simulated `Sync AniList` / `Sync MyAnimeList` tracker synchronization (`SPEC-platform-experience` `CAP-7`) |

Route-guard rules:
- Unauthenticated access to `/`, `/watch/:id`, `/read/:id`, or `/profile` redirects immediately (`replace`) to `/login`.
- Authenticated access to `/login` or `/register` redirects (`replace`) to `/`.

Visual composition references (`mockups/`):
- [`mockups/login.html`](mockups/login.html) — `/login` desktop 55/45 split-stage and status banners.
- [`mockups/register.html`](mockups/register.html) — `/register` desktop split-stage and `360px` mobile validation states.
- [`mockups/password-recovery.html`](mockups/password-recovery.html) — `/forgot-password` and `/reset-password?token=...` flows.
- [`mockups/protected-home.html`](mockups/protected-home.html) — `/` YumeZone-inspired Home & Discovery Hub + Quick Preview Modal.
- [`mockups/platform-experience.html`](mockups/platform-experience.html) — `/watch/:id` Dedicated Watch Room, `/read/:id` Dedicated Manga Reader, Weekly Simulcast Airing Schedule (`Mon`..`Sun`), Spoiler-Guarded Comments, and `/profile` Multi-Status Watchlist & Tracker Sync Hub.

## Voice and Tone

All visible UI copy is **English-only**: concise, calm, nocturnal, and action-oriented. Never blame the user, leak raw HTTP status codes, or use exclamation-heavy hype.

| Context | Do | Don't |
|---|---|---|
| `/login` header | `Welcome *back*` / `Sign in to sync your watchlist and reading progress.` | `Login Form — Enter Credentials Now!` |
| Spoiler comment mask | `Spoiler Warning — Click to reveal comment` | `Hidden text` |
| Watch Room Lights-Off toggle | `Lights Off` / `Lights On` | `Toggle Dark Overlay Mode` |
| Tracker Sync confirmation | `Synced with AniList · All watchlist statuses up to date.` | `200 OK JSON Exported` |

## Component Patterns

Visual specs live in `DESIGN.md.Components`. Every component name below matches `DESIGN.md` verbatim.

| Component | Surfaces | Behavioral rules |
|---|---|---|
| Split-stage auth shell | `/login`, `/register`, `/forgot-password`, `/reset-password` | Preserves static showcase column during client-side route switches between auth views. |
| Primary CTA button | All auth forms, Hero Spotlight, Comment form | Submits active form or launches active stream/chapter. |
| Google OAuth button | `/login`, `/register` | Triggers `AuthService.initiateGoogleOAuth()`. |
| Auth text input & Password input | Auth routes | Validates on `blur` then `onChange`; `Eye`/`EyeOff` toggles password visibility. |
| Password requirement chips | `/register`, `/reset-password` | Evaluates live on every keystroke (`8+ characters`, `1 letter`, `1 number`). |
| Auth status banner | Auth routes | Renders `role="status"` for confirmations and `role="alert"` for errors. |
| Protected hub navbar | `/`, `/watch/:id`, `/read/:id`, `/profile` | Displays **Anime Sub** wordmark, category navigation (`Home`, `Anime`, `Manga`, `Trending`, `Watchlist`), `Random` button (`SPEC-platform-experience` `CAP-4` — picks a catalog item and navigates to `/watch/:id` or `/read/:id`), `Hub search bar`, clickable User Profile link (`/profile`), and `Sign Out`. |
| Hub search bar | `/` | Real-time client-side search (`onChange`) matching `title`, `nativeTitle`, `studio`, or `genres`. |
| Hero spotlight carousel | `/` | Cycles through featured spotlight titles (`#1`..`#5`), opens Quick Preview / Player or navigates to Watch/Read room, and toggles Watchlist. |
| Continue watching card & Media poster card | `/`, `/watch/:id`, `/read/:id`, `/profile` | Displays progress or catalog metadata, quick watchlist toggle, and actions to open either the Quick Preview modal or the dedicated `/watch/:id` / `/read/:id` room. |
| Filter pill bar | `/`, `/profile` | Powers instant tab filtering on `Latest Releases`, `Seasonal & Genre Discovery`, and `/profile` Watchlist statuses (`All`, `Watching`, `Plan to Watch`, `Completed`, `On Hold`, `Dropped`). |
| Player & quick preview modal | `/` | Opens with `role="dialog"` on `/` for instant episode/chapter previewing and includes a direct link (`Open Full Watch Room` / `Open Full Reader Room`) to `/watch/:id` or `/read/:id`. |
| Watch room stage | `/watch/:id` | Renders the full-page anime player (`SPEC-platform-experience` `CAP-1`). Users can switch `Server` (`Yume-HD`, `VidStream`, `MegaCloud`), `Audio` (`JP SUB`, `EN DUB`), `Quality` (`1080p`, `4K`, `720p`), toggle `Lights Off` (dims surrounding page chrome), toggle `Theater Mode` (expands player to 12 columns), toggle `Auto-Next` and `Skip Intro`, navigate `Prev Episode` / `Next Episode`, and filter episodes in the sidebar. Automatically records playback progress into `Continue Watching & Reading`. |
| Manga reader stage | `/read/:id` | Renders the full-page manga/manhwa chapter reader (`SPEC-platform-experience` `CAP-2`). Users can select any chapter, toggle `Vertical Webtoon` scroll mode (renders all chapter panels vertically) vs `Single Page` flip mode (renders one panel at a time with `Prev Page` / `Next Page` controls), switch zoom level (`100%`, `125%`, `Fit Width`), and step `Prev Chapter` / `Next Chapter`. Automatically records chapter progress into `Continue Watching & Reading`. |
| Weekly schedule bar | `/` | Displays 7 weekday tabs (`Mon`..`Sun`, `SPEC-platform-experience` `CAP-3`). Selecting a weekday filters the Simulcast Schedule list to titles airing on that day with broadcast time (`JST`), episode/chapter badge, and direct `Watch Room` / `Reader Room` navigation link. |
| Spoiler comment card | `/watch/:id`, `/read/:id` | Renders community comments and a comment submission form (`SPEC-platform-experience` `CAP-5`). Checking `Contains Spoiler` before submitting flags the comment as `isSpoiler: true`. Spoiler comments render with their text hidden behind a `Spoiler Warning — Click to reveal` button until clicked. Clicking the Like button increments the comment's like counter in persisted Zustand state. |
| Profile watchlist hub | `/profile` | Renders user viewing/reading stats, Multi-Status Watchlist tabs (`All`, `Watching`, `Plan to Watch`, `Completed`, `On Hold`, `Dropped`), per-card status select dropdown, and `Sync AniList` / `Sync MyAnimeList` buttons (`SPEC-platform-experience` `CAP-7`). Changing a title's status updates `watchlistStatusById` in Zustand (persisted across `F5`). |

## State Patterns

| State | Surface(s) | Behavioral Treatment |
|---|---|---|
| Session hydrating (`F5` reload) | All protected routes | Centered minimal obsidian loader (`Syncing session...`) until Zustand rehydrates. |
| Watch Room `Lights Off` active | `/watch/:id` | Applies dark cinema backdrop (`data-lights-off="true"`) dimming surrounding header and metadata while keeping the 16:9 player stage and `Lights On` toggle highlighted. |
| Spoiler Comment Masked vs Revealed | `/watch/:id`, `/read/:id` | When `isSpoiler` is true and unrevealed, hides raw spoiler copy behind an interactive reveal pill (`Spoiler Warning — Click to reveal`). Once clicked, reveals the comment text and allows re-hiding. |
| Manga Reader Vertical vs Single Page | `/read/:id` | `Vertical Webtoon` mode renders all chapter panels in a continuous vertical stack; `Single Page` mode renders the active page (`Page X of Y`) with `Previous Page` and `Next Page` navigation buttons. |
| Tracker Sync Completed | `/profile` | Clicking `Sync AniList` or `Sync MyAnimeList` records the sync timestamp in Zustand and renders a Glacial Cyan status banner (`Synced with AniList` / `Synced with MyAnimeList`). |

## Interaction Primitives

- **Keyboard:** `Tab` / `Shift+Tab` traverses all player controls, weekday schedule pills, reader mode buttons, comment inputs, and profile status selectors. `Escape` closes any active modal or exits `Lights Off` mode.
- **Touch & Pointer (`360px+`):** All player toolbar pills, schedule weekday tabs, reader page flippers, and spoiler reveal triggers maintain accessible touch targets with zero horizontal overflow at `360px`.
- **Motion discipline:** Transitions use `150ms–220ms cubic-bezier(0.16, 1, 0.3, 1)` and respect `prefers-reduced-motion: reduce`.

## Accessibility Floor

- **WCAG 2.2 AA compliance** across all dark-cinema surfaces (`#EEF6FA` on `#020509` at `17.9:1`, `#8FA3B3` at `7.1:1`, `#67E8F9` at `13.6:1`).
- Toggle buttons (`Lights Off`, `Theater Mode`, `Auto-Next`, `Skip Intro`, weekday tabs, reader mode pills) expose `aria-pressed="true|false"`.
- Comment inputs and watchlist status `<select>` controls pair with explicit `<label>` or `aria-label` attributes.

## Responsive & Platform

| Breakpoint | Layout & Surface Behavior |
|---|---|
| `≥ 1024px` (`lg+` Desktop) | `/watch/:id` renders 8-column player + 4-column episode sidebar (`12-column` stacked in `Theater Mode`). `/read/:id` centers `{spacing.reader-max}` (`920px`) canvas. `/profile` renders 4-column stat grid and 3–4 column library cards. |
| `640px – 1023px` (`sm–md` Tablet) | `/watch/:id` stacks the player stage above the searchable episode grid. `/profile` renders 2-column stat and library cards. |
| `360px – 639px` (Mobile floor) | Player toolbar, weekday schedule tabs, and profile status tabs wrap cleanly with `{spacing.mobile-gutter}` (`20px`) padding and zero horizontal scrollbar. |

## Inspiration & Anti-patterns

- **Lifted from YumeZone (`imports/yumezone-reference.md`):** Distraction-free Watch Room with `Lights Off`, `Auto-Next`, `Skip Intro`, multi-server switching (`Yume-HD`, `VidStream`, `MegaCloud`), vertical Webtoon reader, Mon–Sun airing schedule, `Random` quick-pick, spoiler-guarded episode discussions, and multi-status AniList/MAL-style watchlist tracking.
- **Rejected — Unprotected Spoilers in Episode Comments:** Every comment submission includes an explicit Spoiler toggle that masks plot reveals until clicked.

## Key Flows

### Flow 1 — Late-Night Account Creation & First Sign-In (`SPEC-user-auth` `CAP-1`..`CAP-4`)
*Minh registers on `/register`, signs in on `/login`, and lands on `/` with his session persisted across `F5`.*

### Flow 2 — Mobile Password Recovery from Email Link (`SPEC-user-auth` `CAP-5`, `CAP-7`)
*Linh requests a password reset on `/forgot-password`, completes `/reset-password?token=...`, and signs back in.*

### Flow 3 — Single-Click Google OAuth Sign-In (`SPEC-user-auth` `CAP-6`, `CAP-3`)
*Khoa signs in via Google OAuth callback `/auth/callback?token=...` and lands on `/`.*

### Flow 4 — YumeZone-Style Home Discovery, Simulated Streaming & Watchlist Curation (`SPEC-home-discovery` `CAP-1`..`CAP-7`)
*Minh cycles the Hero Spotlight Carousel, filters Latest Releases and Genres, uses the Quick Preview modal, and curates his Watchlist.*

### Flow 5 — Full-Page Watch Room, Manga Reader, Airing Schedule, Spoiler Comments & Profile Sync (`SPEC-platform-experience` `CAP-1`..`CAP-7`)
*Protagonist: **Minh** (signed in on `/`, checking the weekly schedule, watching an anime episode in the dedicated Watch Room, reading a vertical manhwa chapter, posting a spoiler-guarded comment, and organizing his multi-status library on `/profile`).*

1. **Weekly Airing Schedule & Random Pick (`CAP-3`, `CAP-4`):** On `/`, Minh scrolls to the **Weekly Simulcast Schedule**, clicks the **Sat** tab (`CAP-3`) to check Saturday broadcast times, and can also click **Random** in the navbar (`CAP-4`) whenever he wants an instant surprise pick.
2. **Dedicated Anime Watch Room (`CAP-1`):** Minh opens `/watch/solo-leveling-s2`. Inside the full-page Watch Room, he toggles **Lights Off** to dim the room, turns on **Skip Intro**, switches the server to **VidStream** and audio to **EN DUB**, and selects **Episode 15** from the episode sidebar.
3. **Spoiler-Guarded Community Comment & Related Titles (`CAP-5`, `CAP-6`):** Below the player, Minh types a comment about Episode 15's boss fight, checks **Contains Spoiler**, and clicks **Post Comment** (`CAP-5`). His comment appears in the thread masked behind `Spoiler Warning — Click to reveal` until clicked. He also sees **Related & Recommended** dark-fantasy titles (`CAP-6`).
4. **Dedicated Manga & Webtoon Reader Room (`CAP-2`):** Minh navigates to `/read/omniscient-reader`. He reads Chapter 218 in **Vertical Webtoon** mode, toggles to **Single Page** mode to step page-by-page (`Page 1 of 4` $\rightarrow$ `Page 2 of 4`), and adjusts zoom to `125%`.
5. **Climax — Multi-Status Profile Hub & AniList/MAL Sync (`CAP-7`):** Minh clicks his profile pill in the navbar to open `/profile`. He views his live stats, changes *Solo Leveling* from `Plan to Watch` to `Watching` and *Frieren* to `Completed`, and clicks **Sync AniList** — a Glacial Cyan banner confirms his library is synced and persisted across `F5` reloads.
