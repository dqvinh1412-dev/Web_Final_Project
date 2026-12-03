# YumeZone Complete — Route Map & Expanded 20+ Catalog Contract

## Unified Route Architecture
| Route | Access | Page Component | Purpose |
|---|---|---|---|
| `/` | Public | `LandingPage` | YumeZone-style cinema opening screen: atmospheric backdrop, central instant Search with live dropdown, Trending keyword pills, `Enter Home Hub` CTA (`/home`), `Browse Catalog` (`/browse`), platform feature highlights, and `Sign In` / `Create Account` (or Profile pill when authenticated) |
| `/home` | Protected (`ProtectedRoute`) | `ProtectedHomePage` | Full YumeZone Discovery Hub (Hero Spotlight Carousel, Continue Watching, Trending Now, Weekly Schedule `Mon`..`Sun`, Latest Releases `SUB`/`DUB`/`Manga`, Seasonal & Genre Discovery, Quick Preview Modal) |
| `/browse` | Protected (`ProtectedRoute`) | `BrowseCatalogPage` | Dedicated Directory for all 20+ titles with multi-criteria filters (Type, Format, Status, Genre, Search) and Sort controls (`Trending`, `Highest Rated`, `Newest`, `A–Z`) |
| `/title/:id` | Protected (`ProtectedRoute`) | `TitleDetailPage` | Dedicated Anime/Manga Info Overview page (full-bleed banner, poster, telemetry stats, synopsis, Watchlist status selector, Episode/Chapter grid, Spoiler-guarded Comments, Related Recommendations) |
| `/watch/:id` | Protected (`ProtectedRoute`) | `WatchAnimePage` | Full-page Anime Watch Room (`Direct Video Stream` `<video>` + `YouTube PV Embed`, Server/Audio/Quality, `Lights Off`, `Theater Mode`, `Auto-Next`, `Skip Intro`) |
| `/read/:id` | Protected (`ProtectedRoute`) | `ReadMangaPage` | Full-page Manga/Webtoon Reader Room (`Vertical Webtoon` vs `Single Page`, Zoom controls, Chapter selector) |
| `/profile` | Protected (`ProtectedRoute`) | `UserProfilePage` | Personal Profile, Telemetry Stats, 5-Status Watchlist Manager & AniList / MyAnimeList Sync |
| `/login`, `/register`, `/forgot-password`, `/reset-password`, `/auth/callback` | Public / Guest | Auth Pages | Authentication flows redirecting authenticated users to `/home` |

## Expanded 20+ Anime & Manga Catalog (Official AniList HD Posters & Banners)
1. **Solo Leveling: Arise from the Shadow** (AniList `176496`, Anime TV)
2. **Frieren: Beyond Journey’s End** (AniList `154587`, Anime TV)
3. **Omniscient Reader’s Viewpoint** (AniList `119257`, Manhwa)
4. **Dandadan: Paranormal Overture** (AniList `171018`, Anime TV)
5. **Jujutsu Kaisen: Shibuya Incident** (AniList `145064`, Anime TV)
6. **Cyberpunk: Edgerunners** (AniList `120377`, Anime ONA)
7. **Kagurabachi: Enchanted Blade** (AniList `169355`, Manga)
8. **The Apothecary Diaries** (AniList `161645`, Anime TV)
9. **Blue Box: Winter Nationals** (AniList `170942`, Anime TV)
10. **Chainsaw Man — The Movie: Reze Arc** (AniList `171627`, Anime Movie)
11. **One Piece: Egghead Arc** (AniList `21`, Anime TV)
12. **Attack on Titan: Final Season** (AniList `110277`, Anime TV)
13. **Demon Slayer: Hashira Training Arc** (AniList `166240`, Anime TV)
14. **Vinland Saga Season 2** (AniList `136430`, Anime TV)
15. **Bleach: Thousand-Year Blood War** (AniList `116674`, Anime TV)
16. **Oshi no Ko Season 2** (AniList `166531`, Anime TV)
17. **Kaiju No. 8** (AniList `153288`, Anime TV)
18. **Sakamoto Days** (AniList `177709`, Anime TV)
19. **Vagabond** (AniList `30656`, Manga)
20. **Berserk** (AniList `30002`, Manga)
