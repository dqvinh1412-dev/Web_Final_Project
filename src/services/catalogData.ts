import catalog from '../../backend/src/media/catalog.json'
import type {
  ContinueWatchingItem,
  MediaComment,
  MediaItem,
  WatchlistTrackingStatus,
  WeekdayShort,
} from '../types/catalog'

export const WEEKDAYS: WeekdayShort[] = [
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
  'Sun',
]

export const CATALOG_GENRES = [
  'All Genres',
  'Action',
  'Dark Fantasy',
  'Adventure',
  'Sci-Fi',
  'Supernatural',
  'Romance',
  'Thriller',
] as const

export const WATCHLIST_STATUS_LABELS: Record<WatchlistTrackingStatus, string> = {
  watching: 'Watching',
  plan_to_watch: 'Plan to Watch',
  completed: 'Completed',
  on_hold: 'On Hold',
  dropped: 'Dropped',
}

export const CATALOG_ITEMS = catalog as MediaItem[]

export const DEFAULT_CONTINUE_WATCHING: ContinueWatchingItem[] = [
  {
    mediaId: 'solo-leveling-s2',
    unitNumber: 14,
    meta: 'Episode 14 · 18:42 remaining',
    badge: '1080p SUB',
    progress: 78,
  },
  {
    mediaId: 'frieren-beyond',
    unitNumber: 26,
    meta: 'Episode 26 · 09:15 remaining',
    badge: '1080p DUB',
    progress: 62,
  },
  {
    mediaId: 'omniscient-reader',
    unitNumber: 218,
    meta: 'Chapter 218 · Vertical Webtoon',
    badge: 'MANGA',
    progress: 90,
  },
  {
    mediaId: 'jujutsu-kaisen-shibuya',
    unitNumber: 44,
    meta: 'Episode 44 · 14:20 remaining',
    badge: '1080p SUB',
    progress: 40,
  },
]

export const DEFAULT_WATCHLIST_IDS: string[] = ['solo-leveling-s2', 'omniscient-reader']

export const DEFAULT_WATCHLIST_STATUS_BY_ID: Record<string, WatchlistTrackingStatus> = {
  'solo-leveling-s2': 'watching',
  'omniscient-reader': 'watching',
}

export const DEFAULT_COMMENTS_BY_MEDIA_ID: Record<string, MediaComment[]> = {
  'solo-leveling-s2': [
    {
      id: 'cmt-sl-1',
      mediaId: 'solo-leveling-s2',
      authorName: 'AkiraVFX',
      unitLabel: 'Episode 14',
      content: 'A-1 Pictures choreography on the Jeju Island shadow extraction is cinema tier.',
      isSpoiler: false,
      likes: 42,
      createdAt: '18m ago',
    },
  ],
  'omniscient-reader': [
    {
      id: 'cmt-orv-1',
      mediaId: 'omniscient-reader',
      authorName: 'DokjaReader',
      unitLabel: 'Chapter 218',
      content: 'REDICE Studio art during the Demon Realm constellation banquet never misses.',
      isSpoiler: false,
      likes: 29,
      createdAt: '1h ago',
    },
  ],
}
