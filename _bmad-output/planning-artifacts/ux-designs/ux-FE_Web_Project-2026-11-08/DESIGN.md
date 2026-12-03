---
name: Anime Sub
status: final
updated: 2026-11-23
description: Dark-cinema visual identity for Anime Sub — an anime streaming and manga reading web platform built on shadcn/ui + Tailwind CSS with Glacial Cyan brand overrides, covering the 55/45 Auth Split-Stage, the YumeZone-inspired Home & Discovery Hub, Dedicated Watch/Read Rooms, Weekly Airing Schedule, Spoiler-Guarded Comments, and the Multi-Status Profile Hub.
colors:
  background: '#020509'
  foreground: '#EEF6FA'
  card: '#0A1017'
  card-foreground: '#EEF6FA'
  surface-elevated: '#0F1823'
  border: '#1B2938'
  input: '#162230'
  primary: '#FFFFFF'
  primary-foreground: '#02060B'
  accent: '#67E8F9'
  accent-deep: '#38BDF8'
  accent-foreground: '#02060B'
  muted: '#0F1823'
  muted-foreground: '#8FA3B3'
  subtle-foreground: '#5C7285'
  ring: '#38BDF8'
  destructive: '#F43F5E'
  destructive-foreground: '#FFF1F2'
typography:
  sans:
    fontFamily: 'Inter, system-ui, -apple-system, sans-serif'
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
  display:
    fontFamily: 'Inter, system-ui, -apple-system, sans-serif'
    fontSize: 36px
    fontWeight: '800'
    lineHeight: '1.1'
    letterSpacing: -0.03em
  display-sm:
    fontFamily: 'Inter, system-ui, -apple-system, sans-serif'
    fontSize: 28px
    fontWeight: '700'
    lineHeight: '1.15'
    letterSpacing: -0.025em
  serif-accent:
    fontFamily: 'Instrument Serif, Georgia, serif'
    fontSize: inherit
    fontWeight: '400'
    lineHeight: '1.1'
  micro-badge:
    fontFamily: 'Inter, system-ui, -apple-system, sans-serif'
    fontSize: 10px
    fontWeight: '700'
    lineHeight: '1.2'
    letterSpacing: 0.2em
rounded:
  sm: 6px
  md: 10px
  lg: 12px
  xl: 16px
  full: 9999px
spacing:
  form-max: 400px
  hub-max: 1280px
  reader-max: 920px
  mobile-gutter: 20px
  desktop-stage-pad: 48px
  section-gap: 40px
  field-gap: 16px
components:
  split-stage-auth-shell:
    background: '{colors.background}'
    showcase-surface: '{colors.card}'
    border: '{colors.border}'
    form-max-width: '{spacing.form-max}'
  primary-cta-button:
    background: '{colors.primary}'
    foreground: '{colors.primary-foreground}'
    radius: '{rounded.lg}'
  google-oauth-button:
    background: '{colors.card}'
    foreground: '{colors.foreground}'
    border: '{colors.border}'
    radius: '{rounded.lg}'
  auth-text-input:
    background: '{colors.card}'
    foreground: '{colors.foreground}'
    border: '{colors.input}'
    focus-ring: '{colors.ring}'
    radius: '{rounded.lg}'
  password-input:
    background: '{colors.card}'
    foreground: '{colors.foreground}'
    border: '{colors.input}'
    toggle-icon: '{colors.muted-foreground}'
    radius: '{rounded.lg}'
  password-requirement-chips:
    unmet-background: '{colors.muted}'
    unmet-foreground: '{colors.muted-foreground}'
    met-foreground: '{colors.accent}'
    met-border: '{colors.accent-deep}'
    radius: '{rounded.full}'
  auth-status-banner:
    info-accent: '{colors.accent}'
    error-accent: '{colors.destructive}'
    surface: '{colors.card}'
    radius: '{rounded.lg}'
  protected-hub-navbar:
    background: '{colors.background}'
    border: '{colors.border}'
    user-pill-background: '{colors.surface-elevated}'
    radius: '{rounded.lg}'
  hub-search-bar:
    background: '{colors.card}'
    foreground: '{colors.foreground}'
    border: '{colors.input}'
    focus-ring: '{colors.ring}'
    radius: '{rounded.full}'
  hero-spotlight-carousel:
    surface: '{colors.card}'
    border: '{colors.border}'
    badge-accent: '{colors.accent}'
    radius: '{rounded.xl}'
  continue-watching-card:
    surface: '{colors.card}'
    hover-surface: '{colors.surface-elevated}'
    border: '{colors.border}'
    progress-track: '{colors.background}'
    progress-fill: '{colors.accent}'
    radius: '{rounded.lg}'
  media-poster-card:
    surface: '{colors.card}'
    hover-surface: '{colors.surface-elevated}'
    border: '{colors.border}'
    accent: '{colors.accent}'
    radius: '{rounded.lg}'
  filter-pill-bar:
    inactive-background: '{colors.card}'
    inactive-foreground: '{colors.muted-foreground}'
    active-background: '{colors.surface-elevated}'
    active-foreground: '{colors.accent}'
    active-border: '{colors.accent-deep}'
    radius: '{rounded.full}'
  player-preview-modal:
    backdrop: 'rgba(2, 5, 9, 0.86)'
    surface: '{colors.card}'
    stage-background: '{colors.background}'
    border: '{colors.border}'
    accent: '{colors.accent}'
    radius: '{rounded.xl}'
  watch-room-stage:
    canvas: '{colors.background}'
    surface: '{colors.card}'
    sidebar-surface: '{colors.surface-elevated}'
    border: '{colors.border}'
    active-episode: '{colors.accent}'
    radius: '{rounded.xl}'
  manga-reader-stage:
    canvas: '{colors.background}'
    page-surface: '{colors.card}'
    toolbar-surface: '{colors.surface-elevated}'
    border: '{colors.border}'
    max-width: '{spacing.reader-max}'
    radius: '{rounded.lg}'
  weekly-schedule-bar:
    day-pill-inactive: '{colors.card}'
    day-pill-active: '{colors.surface-elevated}'
    day-border-active: '{colors.accent-deep}'
    time-accent: '{colors.accent}'
    radius: '{rounded.lg}'
  spoiler-comment-card:
    surface: '{colors.card}'
    mask-surface: '{colors.surface-elevated}'
    border: '{colors.border}'
    spoiler-accent: '{colors.destructive}'
    radius: '{rounded.lg}'
  profile-watchlist-hub:
    surface: '{colors.card}'
    stat-surface: '{colors.surface-elevated}'
    border: '{colors.border}'
    sync-accent: '{colors.accent}'
    radius: '{rounded.xl}'
---

> **Contract precedence.** This `DESIGN.md` spine wins on conflict with any reference capture in `imports/` or visual preview in `mockups/`.

## Brand & Style

**Anime Sub** is a consumer anime streaming and manga reading hub designed like a late-night private screening room: zero clutter, obsidian depth, and crisp broadcast precision. Visually inspired by [`imports/yumezone-reference.md`](imports/yumezone-reference.md), the aesthetic is **Dark-Mode Only** — combining cold obsidian slate surfaces, translucent hairline glass, bold tight-tracked sans-serif headlines punctuated by single italic serif words, and razor-sharp Glacial Cyan telemetry accents.

The system inherits structural primitives from `shadcn/ui` on Tailwind CSS and overrides only the dark-cinema brand layer defined here. Voice in headlines is concise, nocturnal, and fan-native without juvenile slang: confident invitations (*"Pick up right where the episode ended."*, *"Stream seasonal simulcasts & read vertical chapters in HD."*) rather than generic SaaS boilerplate.

## Colors

Dark-only palette anchored in cold obsidian and ice-cyan luminescence:

- **Obsidian Canvas (`{colors.background}` `#020509`) & Slate Glass (`{colors.card}` `#0A1017`, `{colors.surface-elevated}` `#0F1823`):** Primary viewport background and elevated card/showcase layers. Cards use translucent glass overlays (`rgba(103, 232, 249, 0.035)`) framed by 1px `{colors.border}` (`#1B2938` / `rgba(186, 230, 253, 0.11)`). In `Lights Off` mode inside `{components.watch-room-stage}`, surrounding chrome dims to `rgba(2, 5, 9, 0.94)` so only the 16:9 player stage remains illuminated.
- **Spotlight White CTA (`{colors.primary}` `#FFFFFF` on `{colors.primary-foreground}` `#02060B`):** Reserved for primary action triggers (`Sign In`, `Create Account`, `Send Reset Link`, `Update Password`, Hero `Watch Now`, and `Post Comment`). Contrasts at **19.4:1** against `{colors.primary-foreground}`.
- **Glacial Cyan (`{colors.accent}` `#67E8F9` & `{colors.accent-deep}` `#38BDF8`):** Telemetry and active-state signal — used for input focus rings (`{colors.ring}`), interactive text links, satisfied password requirement chips, active nav/filter/day pills, rank numbers, episode progress bars, active server/quality pills, and positive confirmation banners. Contrasts at **13.6:1** (`#67E8F9`) and **9.4:1** (`#38BDF8`) against `{colors.background}`.
- **Foreground Ramp (`{colors.foreground}` `#EEF6FA`, `{colors.muted-foreground}` `#8FA3B3`, `{colors.subtle-foreground}` `#5C7285`):** `#EEF6FA` (**17.9:1** on `#020509`) carries headings, card titles, labels, and typed input values; `#8FA3B3` (**7.1:1** on `#020509`) carries synopses, episode metadata, timestamps, and secondary links; `#5C7285` is restricted to non-essential placeholders and decorative dividers.
- **Signal Crimson (`{colors.destructive}` `#F43F5E` on `{colors.destructive-foreground}` `#FFF1F2`):** Used strictly for inline validation errors, invalid/expired reset token states, failed authentication alerts, `SPOILER` warning tags on `{components.spoiler-comment-card}`, and destructive removal hover accents (**5.3:1** against `#020509`).

## Typography

- **UI & Display Sans (`{typography.sans}`, `{typography.display}`, `{typography.display-sm}`):** Set in **Inter**. Hero Spotlight and Split-Stage showcase headlines use `{typography.display}` (`36px`–`44px` on desktop, weight `800`, `-0.03em` tracking); section, Watch Room, Reader Room, and Profile headings use `{typography.display-sm}` (`20px`–`28px`, weight `700`, `-0.025em` tracking).
- **Editorial Serif Accent (`{typography.serif-accent}`):** Set in **Instrument Serif** (`italic`, weight `400`). Used strictly as an inline 1–3 word emphasis inside display and section headings (e.g., `Welcome *back*`, `Trending *Now*`, `Simulcast *Schedule*`, `Community *Discussion*`, `Your *Library*`). Never used for body paragraphs, labels, or inputs.
- **Telemetry Micro-Badge (`{typography.micro-badge}`):** Uppercase `10px` Inter (`700`, `0.2em` letter-spacing) for spotlight rank badges (`#1 SPOTLIGHT · 1080P HD`), quality/audio pills (`SUB 14`, `DUB 12`, `MANGA`), and broadcast schedule timestamps (`JST 23:30`).

## Layout & Spacing

- **Desktop Editorial Split-Stage (`≥ 1024px`, Auth routes):** Full-viewport `min-h-screen` 2-column grid (`55%` left duotone Glacial Cyan anime/manga showcase stage; `45%` right pure `{colors.background}` form stage with `{spacing.desktop-stage-pad}` `48px` padding).
- **Home & Discovery Hub Container (`/`, `360px` – `1440px+`):** Centered `{spacing.hub-max}` (`1280px`) max-width layout with `{spacing.section-gap}` (`40px`) vertical spacing between discovery rails, including the **Weekly Simulcast Airing Schedule** (`Mon`..`Sun` interactive day bar + airing cards) and navbar **Random Pick** trigger.
- **Dedicated Watch Room (`/watch/:id`, `≥ 1024px`):** 12-column broadcast layout inside `{spacing.hub-max}` (`1280px`): 8 columns for the 16:9 player canvas + server/audio/quality/theater toolbar (`12 columns` when `Theater Mode` is toggled on), paired with a 4-column searchable Episode list sidebar (`max-h-[540px]`), followed below by Title Synopsis + Multi-Status Watchlist dropdown, Community Comments (`{components.spoiler-comment-card}`), and Related Recommendations rail.
- **Dedicated Manga Reader Room (`/read/:id`):** Sticky top reader control bar (Title, Chapter selector, `Vertical Webtoon` vs `Single Page` mode switch, `100%` / `125%` / `Fit Width` zoom pills, `Prev` / `Next Chapter`) above a centered `{spacing.reader-max}` (`920px`) distraction-free dark reading canvas, followed by Chapter Comments and Related Titles.
- **User Profile & Multi-Status Watchlist Hub (`/profile`):** Top identity banner with 4 telemetry stat cards (`Episodes Watched`, `Chapters Read`, `Saved Titles`, `Completed`) and external tracker sync controls (`Sync AniList`, `Sync MyAnimeList`), above a 5-status tabbed library grid (`All`, `Watching`, `Plan to Watch`, `Completed`, `On Hold`, `Dropped`).
- **Promoted Visual References (`mockups/`):** [`mockups/login.html`](mockups/login.html), [`mockups/register.html`](mockups/register.html), [`mockups/password-recovery.html`](mockups/password-recovery.html), [`mockups/protected-home.html`](mockups/protected-home.html), and [`mockups/platform-experience.html`](mockups/platform-experience.html) (`/watch/:id`, `/read/:id`, Weekly Airing Schedule, Spoiler Comments, and `/profile` Multi-Status Watchlist Hub).

## Elevation & Depth

Hierarchy relies on tonal luminance steps (`#020509` $\rightarrow$ `#0A1017` $\rightarrow$ `#0F1823`) and 1px translucent ice-tinted borders rather than heavy drop shadows. Two controlled light sources exist:
1. **Primary CTA Halo:** `0 0 24px rgba(103, 232, 249, 0.25), 0 0 12px rgba(255, 255, 255, 0.14)` on `{components.primary-cta-button}`.
2. **Showcase & Hero Vignette:** Radial Glacial Cyan ambient glow (`rgba(56, 189, 248, 0.16)`) layered over desaturated/high-contrast anime artwork fading smoothly into `{colors.card}` and `{colors.background}`.

## Shapes

- **Controls, Inputs & Cards (`{rounded.lg}` `12px`):** Buttons, inputs, status banners, poster cards, schedule rows, comment cards, and continue-watching cards share a uniform `12px` corner radius.
- **Hero Stage, Watch Room Player & Modal Dialog (`{rounded.xl}` `16px`):** The Hero Spotlight stage, Watch Room player frame, Profile Identity header, and Quick Preview modal use a `16px` outer radius with `1px` `{colors.border}`.
- **Badges, Search & Filter Pills (`{rounded.full}` `9999px`):** Showcase category pills, search input capsule, weekday tabs, genre filter pills, password strength chips, and navbar user avatar pills use full capsules.

## Components

Inherited from `shadcn/ui` with Dark Cinema token mapping (`Form`, `Label`, `Separator`, `Skeleton`, `Avatar`). Brand-specified components (paired behaviorally in `EXPERIENCE.md`):

- **Split-stage auth shell (`{components.split-stage-auth-shell}`):** 55/45 desktop split container for `/login`, `/register`, `/forgot-password`, `/reset-password`.
- **Primary CTA button (`{components.primary-cta-button}`):** `44px`-height button in `{colors.primary}` fill, `{colors.primary-foreground}` extrabold label, `{rounded.lg}` corners, and icy cyan glow.
- **Google OAuth button (`{components.google-oauth-button}`):** Full-width `44px`-height secondary glass button in `{colors.card}` with multicolor Google `G` SVG mark.
- **Auth text input (`{components.auth-text-input}`)** & **Password input (`{components.password-input}`):** `44px`-height inputs in `{colors.card}` fill with `{colors.ring}` focus halo and `Eye`/`EyeOff` visibility toggle.
- **Password requirement chips (`{components.password-requirement-chips}`):** 3 compact `{rounded.full}` pills (`8+ characters`, `1 letter`, `1 number`) illuminating in `{colors.accent}`.
- **Auth status banner (`{components.auth-status-banner}`):** `{rounded.lg}` inline alert card in `{colors.accent}` or `{colors.destructive}`.
- **Protected hub navbar (`{components.protected-hub-navbar}`):** Sticky top bar with **Anime Sub** wordmark, category tabs (`Home`, `Anime`, `Manga`, `Trending`, `Watchlist`), `Random` quick-pick button, `Hub search bar`, clickable User Profile pill linking to `/profile`, and `Sign Out` button.
- **Hub search bar (`{components.hub-search-bar}`):** Capsule `{rounded.full}` live search input with clear (`X`) button.
- **Hero spotlight carousel (`{components.hero-spotlight-carousel}`):** `{rounded.xl}` wide cinema stage with rank badge, telemetry pills, `Watch Now` / `Read Now` primary CTA, `+ Watchlist`, `Details`, and slide navigation controls.
- **Continue watching card (`{components.continue-watching-card}`)** & **Media poster card (`{components.media-poster-card}`):** `{rounded.lg}` discovery cards with Glacial Cyan progress bars, rank/format badges, star ratings, bookmark toggles, and direct links to `/watch/:id` or `/read/:id`.
- **Filter pill bar (`{components.filter-pill-bar}`):** Horizontal row of `{rounded.full}` pills for Audio, Genre, Format, and Watchlist Status filtering.
- **Player & quick preview modal (`{components.player-preview-modal}`):** `{rounded.xl}` centered cinema modal for quick in-page previewing on `/`.
- **Watch room stage (`{components.watch-room-stage}`):** Full-page `/watch/:id` cinema player (`16:9` aspect canvas in `{colors.background}` with animated/interactive playback indicator, episode title overlay, and timeline bar), paired with an elevated control deck (`Server`: `Yume-HD` / `VidStream` / `MegaCloud`; `Audio`: `JP SUB` / `EN DUB`; `Quality`: `1080p` / `4K` / `720p`; `Lights Off`; `Theater Mode`; `Auto-Next`; `Skip Intro`; `Prev`/`Next Episode`) and a searchable Episode list sidebar.
- **Manga reader stage (`{components.manga-reader-stage}`):** Full-page `/read/:id` reading environment featuring a sticky control bar (Chapter selector, `Vertical Webtoon` vs `Single Page` toggle, `100%` / `125%` / `Fit Width` zoom selector, `Prev` / `Next Chapter`) and high-contrast illustrated manga/manhwa panels rendered either in a continuous vertical stack or a paginated single-panel stage with page counter (`Page 1 of N`).
- **Weekly schedule bar (`{components.weekly-schedule-bar}`):** 7-day pill selector (`Mon`, `Tue`, `Wed`, `Thu`, `Fri`, `Sat`, `Sun`) above a chronological list of scheduled simulcast cards displaying broadcast time (`23:30 JST`), title, studio, upcoming episode/chapter pill, and `Watch` / `Read` action link.
- **Spoiler comment card (`{components.spoiler-comment-card}`):** `{rounded.lg}` community comment card in `{colors.card}` with author avatar pill, episode/chapter badge, timestamp, like counter button, and optional spoiler protection — when `isSpoiler` is true, the comment body is masked behind a frosted `{colors.surface-elevated}` pill (`SPOILER WARNING — Click to reveal comment`) with `{colors.destructive}` accent until toggled open by the reader.
- **Profile watchlist hub (`{components.profile-watchlist-hub}`):** `/profile` dashboard combining user identity header, 4 telemetry stat boxes (`Episodes Watched`, `Chapters Read`, `Watchlist Total`, `Completed`), external tracker sync buttons (`Sync AniList`, `Sync MyAnimeList`) with live status badge, and a 5-category filterable library grid where each card includes an inline status selector (`Watching`, `Plan to Watch`, `Completed`, `On Hold`, `Dropped`).

## Do's and Don'ts

| Do | Don't |
|---|---|
| Keep the entire UI Dark-Mode Only on `{colors.background}` (`#020509`) | Introduce light-mode white page backgrounds or warm beige/cream surfaces |
| Mask user comments flagged as spoilers behind an explicit click-to-reveal barrier | Render unmasked plot spoilers in the episode/chapter comment feed |
| Dim surrounding page chrome in `/watch/:id` when `Lights Off` is activated | Obscure the primary player controls or prevent exiting `Lights Off` mode |
| Provide deterministic CSS artwork panels in `/read/:id` and poster cards | Depend on fragile external hotlinked manga scans that 404 in offline/CI environments |
| Keep all weekday schedule tabs, reader mode toggles, and watchlist status controls keyboard-accessible | Hide essential playback or reader navigation behind hover-only gestures |
