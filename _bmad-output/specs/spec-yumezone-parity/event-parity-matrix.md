# YumeZone Click-Event Parity Matrix & App Shell Route Map

## 1. Click-Event Mapping (`https://yumezone.live/` $\rightarrow$ **Anime Sub**)

| UI Element / Event | Target Route / Behavior | Auth Guard |
|---|---|---|
| Landing `/` Top Nav: `Home`, `Browse`, `Manga`, `Community`, `Party`, `Torrent`, `Watchlist`, `Login` | Navigates directly to `/home`, `/browse`, `/manga`, `/community`, `/party`, `/torrents`, `/profile`, `/login` | `/login` GuestRoute; App routes ProtectedRoute |
| Landing `/` `Start Watching` / `Explore Manga` | Navigates to `/home` / `/manga` | ProtectedRoute |
| App Shell Left Sidebar (Collapsible `Expand` / `Collapse`) | `Home` (`/home`), `Browse` (`/browse`), `Manga` (`/manga`), `Schedule` (`/schedule`), `WatchTogether` (`/party`), `Community` (`/community`), `Leaderboard` (`/leaderboard`), `Torrent` (`/torrents`), `Watchlist` (`/profile`), `Settings` (`/settings`) | ProtectedRoute |
| Global `Ctrl+K` or Top Search button | Opens Global Command Search modal filtering all 20+ titles with keyboard/click jump to `/title/:id` | Active across all App Shell pages |
| `JP / EN` Title Toggle (Top Bar / Footer / Settings) | Switches card & hero titles globally between Romaji (`nativeTitle`) and English (`title`) | Persisted in Zustand (`useCatalogStore`) |
| `Notifications` Bell Button | Toggles dropdown showing new simulcast episode drops, reply alerts, and rank-up notifications with "Mark all read" | Persisted/stateful |
| Hero Genre Pill Click | Navigates to `/browse?genre=<Genre>` pre-filtering the catalog | ProtectedRoute |
| `/watch/:id` `Watch Together` Button | Navigates to `/party?anime=<id>&ep=<num>` pre-filled to host a synced room for that episode | ProtectedRoute |
| `/party` `Host a Watch Party` / `Join Room` | Creates `YUME-XXXX` room, opens interactive synced stage with Play/Pause sync, live chat, and emoji reactions | Persisted in Zustand |
| `/community` `New Post` / `Upvote` / Category & Sort Tabs | Filters by category (`All`, `General`, `Discussion`, `Anime`, `Theories`, `News`, `Suggestions`), sorts `Hot`/`New`/`Top`, publishes new posts & increments upvotes | Persisted in Zustand |
| `/leaderboard` `Top Watchers` / `Top Anime` & `Daily`/`Weekly`/`Monthly`/`All Time` | Switches ranked leaderboards displaying XP, Levels, Tiers (`Legend`, `Platinum`, `Gold`, `Silver`, `Bronze`), and Streaks | Client-side computed + mock watchers |
| `/torrents` Filters (`Nyaa`, `SubsPlease`, `AnimeTosho`, `1080p`, `4K`) & `Copy Magnet` | Filters torrent releases and copies `magnet:?xt=...` with instant `"Copied!"` confirmation feedback | Client-side stateful |
| `/settings` 6 Tabs (`Profile`, `Preferences`, `Appearance`, `Connections`, `Security`, `Danger Zone`) | Persists `titleLanguage` (`EN`/`JP`), `autoNext`, `skipIntro`, `blurNsfw`, AniList/MAL sync, and Reset Local Data | Persisted in Zustand |

## 2. Zustand Store Additions (`src/store/catalogStore.ts`)
- `titleLanguage`: `'EN' | 'JP'` (`setTitleLanguage`)
- `blurNsfw`: `boolean` (`setBlurNsfw`)
- `autoNext`: `boolean` & `skipIntro`: `boolean`
- `communityPosts`: `CommunityPost[]` (`createCommunityPost`, `upvoteCommunityPost`)
- `watchParties`: `WatchPartyRoom[]` (`createWatchParty`, `addPartyMessage`)
- `notifications`: `AppNotification[]` (`markAllNotificationsRead`)
