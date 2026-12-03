# Sơ Đồ Kiến Trúc & Cơ Sở Dữ Liệu — Anime Sub (`FE_Web_Project`)

Tài liệu này tổng hợp **4 sơ đồ chuẩn (Architecture, Frontend Routing, Database ERD, và Sequence Flow)** (file:///d:/LapTrinhWebFinalTerm/FE_Web_Project)

---

## 1. Sơ Đồ Kiến Trúc Tổng Thể (Full-Stack System Architecture)

Mô tả toàn bộ luồng kết nối từ **Frontend SPA (React 19 + Vite + Zustand)** đến **Backend API (Node.js + Express)** và hạ tầng đám mây **Neon Lakebase Postgres** + **AniList CDN**.

```mermaid
flowchart TB
    subgraph Client["Frontend SPA (React 19 + TypeScript + Vite 8 + Tailwind v4)"]
        direction TB
        Router["App.tsx (React Router DOM)"]
        Pages["12 Pages: Landing, Auth (5), Home, Browse, Detail, Watch, Read, Profile"]
        UI["UI Primitives & Media Components (auth-primitives.tsx, CommentsAndRelatedSection.tsx)"]
        Stores["Zustand Persisted Stores (authStore.ts, catalogStore.ts -> localStorage)"]
        Services["Frontend Services (authService.ts Dual-Mode, catalogData.ts 20 Titles)"]
        Router --> Pages
        Pages --> UI
        Pages --> Stores
        Pages --> Services
        Stores --> Services
    end

    subgraph Backend["Backend REST API (backend/ — Node.js + Express 4)"]
        direction TB
        Server["server.js (CORS + Express JSON + Error Handler)"]
        AuthMW["auth.middleware.js (JWT Bearer Verification)"]
        AuthRoute["auth.routes.js -> auth.controller.js (bcrypt + jsonwebtoken)"]
        CatalogRoute["catalog.routes.js -> catalog.controller.js (CRUD Catalog, Watchlist, Comments)"]
        NeonRoute["neon.routes.js (/api/neon/status Health & Telemetry)"]
        Prisma["prisma.js (Prisma ORM Client)"]

        Server --> AuthRoute
        Server --> CatalogRoute
        Server --> NeonRoute
        CatalogRoute --> AuthMW
        AuthRoute --> AuthMW
        AuthRoute --> Prisma
        CatalogRoute --> Prisma
        NeonRoute --> Prisma
    end

    subgraph Cloud["Neon Cloud Platform & External Media Sources"]
        direction TB
        NeonPG[("Neon Lakebase Postgres (neondb — 5 Tables)")]
        NeonFn["Neon Functions (hello.ts)"]
        NeonExtra["Neon Services (Auth, Object Storage assets, Realtime, AI Gateway)"]
        AniList["AniList CDN (HD Posters & Banners) + Video Streams (HTML5 / YouTube PV)"]
    end

    Services -- "REST JSON + Bearer JWT (HTTP :4000)" --> Server
    Pages -- "Direct Media Assets" --> AniList
    Prisma -- "Pooled PostgreSQL SSL (:5432)" --> NeonPG
    NeonRoute -- "Health Probe" --> NeonFn
    NeonRoute -. "Env Config" .-> NeonExtra
```

---

## 2. Sơ Đồ Điều Hướng Frontend & Route Guards (`src/App.tsx`)

Phân tách rõ **Trang công khai (`/`)**, **Nhóm GuestRoute (chỉ dành cho người chưa đăng nhập)** và **Nhóm ProtectedRoute (bắt buộc có JWT `accessToken`)**.

```mermaid
flowchart LR
    Visitor(["Người dùng truy cập"]) --> Root["/ (LandingPage.tsx — Public YumeZone Opening)"]

    subgraph Guest["GuestRoute (Nếu đã login -> Redirect /home)"]
        Login["/login (LoginPage.tsx)"]
        Register["/register (RegisterPage.tsx)"]
    end

    subgraph PublicAuth["Public Recovery & OAuth"]
        Forgot["/forgot-password (ForgotPasswordPage.tsx)"]
        Reset["/reset-password?token=... (ResetPasswordPage.tsx)"]
        OAuth["/auth/callback?token=... (OAuthCallbackPage.tsx)"]
    end

    subgraph Guard["ProtectedRoute (Kiểm tra Zustand accessToken)"]
        Home["/home (ProtectedHomePage.tsx — Discovery Hub & Schedule)"]
        Browse["/browse (BrowseCatalogPage.tsx — 20+ Filter & Sort)"]
        Detail["/title/:id (TitleDetailPage.tsx — Overview & Episodes)"]
        Watch["/watch/:id (WatchAnimePage.tsx — Video & Lights Off)"]
        Read["/read/:id (ReadMangaPage.tsx — Webtoon & Page Flip)"]
        Profile["/profile (UserProfilePage.tsx — 5-Status Watchlist & Sync)"]
    end

    Root -- "Login / Sign In" --> Login
    Root -- "Start Watching / Explore" --> Home
    Login <--> Register
    Login --> Forgot --> Reset --> Login
    Login -- "Sign in with Google" --> OAuth --> Home
    Login -- "Đăng nhập thành công" --> Home
    Guard -- "Chưa có accessToken / Sign Out" --> Login

    Home --> Browse
    Home --> Detail
    Home --> Watch
    Home --> Read
    Home --> Profile
    Browse --> Detail
    Detail --> Watch
    Detail --> Read
```

---

## 3. Sơ Đồ Quan Hệ Cơ Sở Dữ Liệu — PostgreSQL ERD (`backend/prisma/schema.prisma`)

5 bảng quan hệ chuẩn hóa trên **Neon Lakebase Postgres** (`neondb`) gồm đầy đủ khóa chính (`PK`), khóa ngoại (`FK`), ràng buộc duy nhất (`UK`) và `ON DELETE CASCADE`:

```mermaid
erDiagram
    users {
        UUID id PK
        VARCHAR full_name
        VARCHAR email UK
        TEXT password_hash
        VARCHAR provider
        TEXT avatar_url
        TIMESTAMPTZ created_at
        TIMESTAMPTZ updated_at
    }

    password_reset_tokens {
        UUID id PK
        VARCHAR token UK
        UUID user_id FK
        TIMESTAMPTZ expires_at
        TIMESTAMPTZ created_at
    }

    media_catalog {
        VARCHAR id PK
        VARCHAR title
        VARCHAR native_title
        VARCHAR kind
        VARCHAR format
        VARCHAR status
        INT release_year
        VARCHAR season
        VARCHAR rating
        VARCHAR quality_badge
        INT sub_count
        INT dub_count
        TEXT_ARRAY genres
        VARCHAR studio
        TEXT synopsis
        TEXT poster_url
        TEXT banner_url
        JSONB video_source
        VARCHAR airing_day
        VARCHAR airing_time_jst
        BOOLEAN is_spotlight
        INT trending_rank
        JSONB latest_release
        JSONB episodes
        JSONB manga_pages
    }

    user_watchlist_progress {
        UUID id PK
        UUID user_id FK
        VARCHAR media_id FK
        BOOLEAN in_watchlist
        VARCHAR tracking_status
        INT current_unit
        INT progress_percent
        VARCHAR badge
        VARCHAR meta
        TIMESTAMPTZ updated_at
    }

    media_comments {
        UUID id PK
        VARCHAR media_id FK
        UUID user_id FK
        VARCHAR author_name
        VARCHAR unit_label
        TEXT content
        BOOLEAN is_spoiler
        INT likes
        TIMESTAMPTZ created_at
    }

    users ||--o{ password_reset_tokens : "requests (1:N, Cascade)"
    users ||--o{ user_watchlist_progress : "tracks (1:N, Cascade)"
    media_catalog ||--o{ user_watchlist_progress : "tracked_in (1:N, Cascade)"
    media_catalog ||--o{ media_comments : "has_comments (1:N, Cascade)"
    users ||--o{ media_comments : "authors (1:N, SetNull)"
```

---

## 4. Sơ Đồ Tuần Tự Luồng Xác Thực & Lưu Dữ Liệu (Sequence Diagram)

Minh họa chi tiết luồng **Đăng nhập (`bcrypt` + `JWT`)**, **Truy cập trang Watch Room**, **Cập nhật Watchlist**, và **Đăng bình luận có Spoiler** khi giáo viên hỏi vấn đáp phần Backend.

```mermaid
sequenceDiagram
    actor User as Người dùng
    participant FE as React SPA (Frontend)
    participant API as Express API (:4000)
    participant MW as auth.middleware.js (JWT)
    participant DB as Neon PostgreSQL (Prisma)

    Note over User,DB: 1. Luồng Đăng Nhập & Cấp JWT Access Token
    User->>FE: Nhập Email & Password tại /login
    FE->>API: POST /auth/login
    API->>DB: prisma.user.findUnique({ email })
    DB-->>API: Trả về User + passwordHash
    API->>API: bcrypt.compare(password, passwordHash)
    API->>API: jwt.sign({ sub, email, fullName })
    API-->>FE: 200 OK { accessToken, user }
    FE->>FE: Lưu Zustand authStore (localStorage) -> Chuyển hướng /home

    Note over User,DB: 2. Luồng Xem Phim & Lưu Tiến Độ / Bình Luận Spoiler
    User->>FE: Mở /watch/:id, chọn Tập 15 & Đăng bình luận (isSpoiler=true)
    FE->>API: PUT /api/watchlist/:mediaId (Header: Bearer accessToken)
    API->>MW: requireAuth -> jwt.verify(token)
    MW-->>API: Gắn req.auth.userId
    API->>DB: prisma.userWatchlistProgress.upsert(...)
    DB-->>API: Lưu thành công (UNIQUE user_id + media_id)
    API-->>FE: 200 OK { record }

    FE->>API: POST /api/comments/:mediaId (Header: Bearer accessToken)
    API->>MW: requireAuth -> jwt.verify(token)
    API->>DB: prisma.mediaComment.create({ isSpoiler: true })
    DB-->>API: Trả về bản ghi Comment mới
    API-->>FE: 201 Created { comment }
    FE-->>User: Hiển thị bình luận có mặt nạ cảnh báo Spoiler
```

---

## 5. Bản Đồ Thư Mục Dự Án (Project File Map)

- **Frontend (`src/`)**:
  - [App.tsx](file:///d:/LapTrinhWebFinalTerm/FE_Web_Project/src/App.tsx) — Định tuyến chính (`ProtectedRoute`, `GuestRoute`, `AppRoutes`)
  - `src/pages/` — 12 trang giao diện ([LandingPage.tsx](file:///d:/LapTrinhWebFinalTerm/FE_Web_Project/src/pages/LandingPage.tsx), [ProtectedHomePage.tsx](file:///d:/LapTrinhWebFinalTerm/FE_Web_Project/src/pages/ProtectedHomePage.tsx), [BrowseCatalogPage.tsx](file:///d:/LapTrinhWebFinalTerm/FE_Web_Project/src/pages/BrowseCatalogPage.tsx), [TitleDetailPage.tsx](file:///d:/LapTrinhWebFinalTerm/FE_Web_Project/src/pages/TitleDetailPage.tsx), [WatchAnimePage.tsx](file:///d:/LapTrinhWebFinalTerm/FE_Web_Project/src/pages/WatchAnimePage.tsx), [ReadMangaPage.tsx](file:///d:/LapTrinhWebFinalTerm/FE_Web_Project/src/pages/ReadMangaPage.tsx), [UserProfilePage.tsx](file:///d:/LapTrinhWebFinalTerm/FE_Web_Project/src/pages/UserProfilePage.tsx), và 5 trang Auth)
  - `src/store/` — [authStore.ts](file:///d:/LapTrinhWebFinalTerm/FE_Web_Project/src/store/authStore.ts), [catalogStore.ts](file:///d:/LapTrinhWebFinalTerm/FE_Web_Project/src/store/catalogStore.ts)
  - `src/services/` — [authService.ts](file:///d:/LapTrinhWebFinalTerm/FE_Web_Project/src/services/authService.ts), [catalogData.ts](file:///d:/LapTrinhWebFinalTerm/FE_Web_Project/src/services/catalogData.ts)
  - `src/test/` — 4 bộ kiểm thử tự động Vitest (17/17 tests PASS)
- **Backend (`backend/`)**:
  - [server.js](file:///d:/LapTrinhWebFinalTerm/FE_Web_Project/backend/src/server.js) — Entrypoint Express Server (Port `4000`)
  - [auth.middleware.js](file:///d:/LapTrinhWebFinalTerm/FE_Web_Project/backend/src/middleware/auth.middleware.js) — Ký và xác thực JWT Bearer Token
  - `backend/src/controllers/` — [auth.controller.js](file:///d:/LapTrinhWebFinalTerm/FE_Web_Project/backend/src/controllers/auth.controller.js), [catalog.controller.js](file:///d:/LapTrinhWebFinalTerm/FE_Web_Project/backend/src/controllers/catalog.controller.js)
  - `backend/src/routes/` — [auth.routes.js](file:///d:/LapTrinhWebFinalTerm/FE_Web_Project/backend/src/routes/auth.routes.js), [catalog.routes.js](file:///d:/LapTrinhWebFinalTerm/FE_Web_Project/backend/src/routes/catalog.routes.js), [neon.routes.js](file:///d:/LapTrinhWebFinalTerm/FE_Web_Project/backend/src/routes/neon.routes.js)
  - `backend/prisma/` — [schema.prisma](file:///d:/LapTrinhWebFinalTerm/FE_Web_Project/backend/prisma/schema.prisma), [postgresql-schema.sql](file:///d:/LapTrinhWebFinalTerm/FE_Web_Project/backend/prisma/postgresql-schema.sql), [seed.js](file:///d:/LapTrinhWebFinalTerm/FE_Web_Project/backend/prisma/seed.js)
- **Cloud & CI/CD**:
  - [neon.ts](file:///d:/LapTrinhWebFinalTerm/FE_Web_Project/neon.ts), [hello.ts](file:///d:/LapTrinhWebFinalTerm/FE_Web_Project/hello.ts), [render.yaml](file:///d:/LapTrinhWebFinalTerm/FE_Web_Project/render.yaml), [deploy.yml](file:///d:/LapTrinhWebFinalTerm/FE_Web_Project/.github/workflows/deploy.yml)
