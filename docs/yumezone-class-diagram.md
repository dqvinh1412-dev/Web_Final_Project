# UML Class Diagram — Anime Sub 


```mermaid
---
config:
  layout: elk
---
classDiagram
    direction TB

    class UserRole {
        <<enumeration>>
        MEMBER
        MODERATOR
        ADMIN
    }

    class User {
        #UUID id
        #string username
        #string email
        #string passwordHash
        #string provider
        #UserRole role
        #boolean isBanned
        #int xp
        #int level
        #string rankTier
        #int watchStreak
        #DateTime createdAt
        +register(email, password) User
        +login(email, password) string
        +logout() void
        +gainWatchXP(minutes) int
    }

    class Admin {
        -string adminScope
        -string[] permissions
        -DateTime lastAuditAt
        +createMedia(dto) MediaItem
        +updateMedia(mediaId, dto) MediaItem
        +deleteMedia(mediaId) boolean
        +publishEpisode(animeId, dto) Episode
        +publishChapter(mangaId, dto) Chapter
        +updateSchedule(scheduleId, dto) AiringSchedule
        +banUser(userId, reason) boolean
        +assignRole(userId, role) boolean
        +moderateComment(commentId, action) void
        +pinOrRemovePost(postId, action) void
        +closeWatchParty(roomCode) void
        +manageTorrent(torrentId, action) void
    }

    class ModerationLog {
        -UUID id
        -UUID adminId
        -string targetType
        -string targetId
        -string action
        -string reason
        -DateTime createdAt
        +recordAction() void
    }

    class UserProfile {
        -UUID userId
        -string avatarUrl
        -string customFrameId
        -string bannerUrl
        -string titleLanguage
        -boolean adultMode18Plus
        -boolean blurNsfw
        +setLanguage(lang) void
        +toggleAdultCatalog(enabled) void
    }

    class TrackerConnection {
        -UUID id
        -UUID userId
        -string provider
        -string externalUserId
        -string accessToken
        -DateTime lastSyncedAt
        +connectOAuth(provider) void
        +syncTwoWay(entries) boolean
        +disconnect() void
    }

    class LeaderboardEntry {
        -int rank
        -UUID userId
        -string period
        -int totalXp
        -int episodesWatched
        -string rankTier
        +calculateRankings(period) LeaderboardEntry[]
    }

    class MediaItem {
        <<abstract>>
        #string id
        #int anilistId
        #string titleEnglish
        #string titleRomaji
        #string format
        #string status
        #int releaseYear
        #float rating
        #string[] genres
        #string synopsis
        #string posterUrl
        #string bannerUrl
        +getDisplayTitle(lang) string
        +getRelatedMedia() MediaItem[]
    }

    class Anime {
        -string studio
        -string season
        -int totalEpisodes
        -int subCount
        -int dubCount
        -string trailerUrl
        -string[] watchOrderIds
        +getEpisodes() Episode[]
        +getNextAiring() AiringSchedule
    }

    class Episode {
        -string id
        -string animeId
        -int episodeNumber
        -string title
        -int durationSeconds
        -int introStartSec
        -int introEndSec
        -boolean isFiller
        +getSources(audioType) VideoSource[]
    }

    class VideoSource {
        -string serverName
        -string audioLanguage
        -string subType
        -string quality
        -string rawHlsUrl
        -string proxyStreamUrl
        +resolveProxyUrl() string
        +getDownloadLink() string
    }

    class SubtitleTrack {
        -string language
        -string format
        -string trackUrl
        -boolean isDefault
        +renderWithLibass() void
    }

    class AiringSchedule {
        -string id
        -string animeId
        -int episodeNumber
        -string airingDay
        -DateTime airingAt
        +getTimeUntilAiring() int
    }

    class Manga {
        -string slug
        -string author
        -string publisher
        -boolean isNsfw
        -int followersCount
        +getChapters(server, group) Chapter[]
    }

    class Chapter {
        -string id
        -string mangaId
        -float chapterNumber
        -string title
        -string serverName
        -string scanlationGroup
        -DateTime publishedAt
        +getPages() MangaPage[]
    }

    class MangaPage {
        -int pageNumber
        -string imageUrl
        -int width
        -int height
        +preload() void
    }

    class WatchlistEntry {
        -UUID id
        -UUID userId
        -string mediaId
        -string trackingStatus
        -int score
        -int completedUnits
        -DateTime updatedAt
        +changeStatus(status) void
        +updateScore(score) void
    }

    class WatchProgress {
        -UUID id
        -UUID userId
        -string mediaId
        -int currentUnitNumber
        -int positionSeconds
        -int progressPercent
        -string audioPreference
        -DateTime updatedAt
        +saveProgress(unit, seconds) void
        +markCompleted() void
    }

    class WatchParty {
        -string roomCode
        -UUID hostUserId
        -string animeId
        -int episodeNumber
        -boolean isPrivate
        -string passwordHash
        -boolean isPlaying
        -float currentTimeSec
        +createRoom(animeId, ep, isPrivate) WatchParty
        +joinRoom(roomCode, password) boolean
        +syncPlayback(timeSec, isPlaying) void
        +closeRoom() void
    }

    class PartyMessage {
        -UUID id
        -string roomCode
        -UUID senderId
        -string content
        -string emojiType
        -DateTime sentAt
        +broadcast() void
    }

    class CommunityPost {
        -UUID id
        -UUID authorId
        -string category
        -string title
        -string body
        -boolean isPinned
        -int upvotes
        -DateTime createdAt
        +publish() CommunityPost
        +upvote(userId) int
    }

    class Comment {
        -UUID id
        -UUID authorId
        -string mediaId
        -string mediaType
        -string unitLabel
        -string content
        -string gifUrl
        -boolean isSpoiler
        -int likes
        -DateTime createdAt
        +postComment() Comment
        +toggleSpoilerReveal() boolean
        +addReaction(type) void
    }

    class Reaction {
        -UUID id
        -UUID userId
        -string targetId
        -string reactionType
        +toggle() boolean
    }

    class TorrentRelease {
        -string id
        -string animeId
        -string title
        -string indexerSource
        -string releaseGroup
        -string quality
        -string sizeLabel
        -int seeders
        -int leechers
        -string magnetUri
        +copyMagnet() string
        +filterBy(quality, group, source) TorrentRelease[]
    }

    %% Inheritance & RBAC
    User <|-- Admin : extends
    User --> UserRole : has_role
    MediaItem <|-- Anime : extends
    MediaItem <|-- Manga : extends

    %% Admin Management & Moderation Responsibilities
    Admin "1" --> "0..*" MediaItem : manages_catalog
    Admin "1" --> "0..*" AiringSchedule : schedules
    Admin "1" --> "0..*" CommunityPost : moderates_or_pins
    Admin "1" --> "0..*" Comment : moderates
    Admin "1" --> "0..*" WatchParty : supervises
    Admin "1" --> "0..*" TorrentRelease : verifies
    Admin "1" *-- "0..*" ModerationLog : records_audit

    %% User & Profile / Trackers / Gamification
    User "1" *-- "1" UserProfile : owns
    User "1" o-- "0..2" TrackerConnection : links AniList/MAL
    User "1" <-- "0..*" LeaderboardEntry : ranked_in

    %% Watchlist & Progress
    User "1" o-- "0..*" WatchlistEntry : manages
    User "1" o-- "0..*" WatchProgress : tracks
    MediaItem "1" <-- "0..*" WatchlistEntry : references
    MediaItem "1" <-- "0..*" WatchProgress : tracks

    %% Anime Streaming & Schedule & Torrents
    Anime "1" *-- "1..*" Episode : contains
    Anime "1" o-- "0..*" AiringSchedule : scheduled_on
    Anime "1" o-- "0..*" TorrentRelease : indexed_as
    Episode "1" *-- "1..*" VideoSource : provides
    VideoSource "1" o-- "0..*" SubtitleTrack : includes

    %% Manga & Reader
    Manga "1" *-- "1..*" Chapter : contains
    Chapter "1" *-- "1..*" MangaPage : consists_of

    %% Watch Together Party
    User "1" --> "0..*" WatchParty : hosts_or_joins
    Episode "1" <-- "0..*" WatchParty : streams
    WatchParty "1" *-- "0..*" PartyMessage : contains_chat
    User "1" --> "0..*" PartyMessage : sends

    %% Community, Comments & Reactions
    User "1" --> "0..*" CommunityPost : authors
    User "1" --> "0..*" Comment : writes
    MediaItem "1" o-- "0..*" Comment : discussed_in
    CommunityPost "1" *-- "0..*" Comment : has_replies
    Comment "1" o-- "0..*" Reaction : receives
    User "1" --> "0..*" Reaction : reacts
```
