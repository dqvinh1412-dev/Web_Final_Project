export type MediaKind = 'anime' | 'manga'
export type MediaFormat = 'TV' | 'MOVIE' | 'ONA' | 'MANGA' | 'MANHWA'
export type MediaStatus = 'AIRING' | 'COMPLETED' | 'RELEASING'
export type AudioFilter = 'ALL' | 'SUB' | 'DUB' | 'MANGA'
export type HubNavTab = 'home' | 'anime' | 'manga' | 'trending' | 'watchlist'
export type WeekdayShort = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun'
export type PlaybackMode = 'full' | 'trailer' | 'unavailable'
export type WatchlistTrackingStatus =
  | 'watching'
  | 'plan_to_watch'
  | 'completed'
  | 'on_hold'
  | 'dropped'

export interface MediaEpisode {
  overview?: string
  runtime?: number
  airDate?: string
  stillUrl?: string
  release?: 'released' | 'upcoming' | 'unknown'
  number: number
  title: string
  duration: string
  directVideoUrl?: string
  youtubeEmbedUrl?: string
  attribution?: string
  licenseName?: string
  sourcePage?: string
}

export interface LatestReleaseInfo {
  unitNumber: number
  unitLabel: string
  audio: 'SUB' | 'DUB' | 'MANGA'
  releasedAgo: string
  durationOrPages: string
}

export interface MangaPagePanel {
  pageNumber: number
  caption: string
  dialogue: string
  panelTone: string
}

export interface MediaComment {
  id: string
  mediaId: string
  authorName: string
  unitLabel: string
  content: string
  isSpoiler: boolean
  likes: number
  createdAt: string
}

export interface MediaVideoSource {
  providerName: string
  directVideoUrl: string
  youtubeEmbedUrl: string
  hlsStreamDescriptor: string
  playbackMode?: PlaybackMode
  attribution?: string
  licenseName?: string
  sourcePage?: string
  trailerSearchUrl?: string
}

export interface MediaItem {
  id: string
  title: string
  nativeTitle: string
  kind: MediaKind
  format: MediaFormat
  status: MediaStatus
  releaseYear: number
  season: 'WINTER' | 'SPRING' | 'SUMMER' | 'FALL'
  rating: string
  qualityBadge: '1080p HD' | '4K HDR' | 'DIGITAL'
  subCount: number
  dubCount: number
  genres: string[]
  studio: string
  synopsis: string
  accentGradient: string
  posterUrl: string
  bannerUrl: string
  videoSource: MediaVideoSource
  airingDay: WeekdayShort
  airingTimeJst: string
  isSpotlight?: boolean
  spotlightRank?: number
  spotlightLabel?: string
  trendingRank: number
  latestRelease: LatestReleaseInfo
  episodes: MediaEpisode[]
  mangaPages?: MangaPagePanel[]
}

export interface ContinueWatchingItem {
  positionSeconds?: number
  durationSeconds?: number
  mediaId: string
  unitNumber: number
  meta: string
  badge: string
  progress: number
}

export type TitleLanguage = 'EN' | 'JP'

export type CommunityCategory =
  | 'General'
  | 'Discussion'
  | 'Anime'
  | 'News & Updates'
  | 'Theories'
  | 'Suggestions'

export interface CommunityPostItem {
  id: string
  authorName: string
  authorLevel: number
  authorTier: 'Legend' | 'Platinum' | 'Gold' | 'Silver' | 'Bronze'
  category: CommunityCategory
  title: string
  body: string
  upvotes: number
  repliesCount: number
  isPinned?: boolean
  createdAt: string
}

export interface WatchPartyMessage {
  id: string
  senderName: string
  content: string
  emoji?: string
  sentAt: string
}

export interface WatchPartyRoom {
  roomCode: string
  hostName: string
  animeId: string
  episodeNumber: number
  isPrivate: boolean
  isPlaying: boolean
  viewerCount: number
  messages: WatchPartyMessage[]
}

export interface AppNotification {
  id: string
  title: string
  body: string
  createdAt: string
  read: boolean
  linkTo: string
}
