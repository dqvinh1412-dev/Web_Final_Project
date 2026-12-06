import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  CATALOG_ITEMS,
  DEFAULT_COMMENTS_BY_MEDIA_ID,
  DEFAULT_CONTINUE_WATCHING,
  DEFAULT_WATCHLIST_IDS,
  DEFAULT_WATCHLIST_STATUS_BY_ID,
} from '../services/catalogData'
import type {
  AppNotification,
  CommunityCategory,
  CommunityPostItem,
  ContinueWatchingItem,
  MediaComment,
  MediaItem,
  TitleLanguage,
  WatchlistTrackingStatus,
  WatchPartyRoom,
} from '../types/catalog'

const DEFAULT_COMMUNITY_POSTS: CommunityPostItem[] = [
  {
    id: 'post-pin-1',
    authorName: 'Anime Sub Staff',
    authorLevel: 99,
    authorTier: 'Legend',
    category: 'News & Updates',
    title: 'Welcome to Anime Sub v3.2 — Multi-Audio, Watch Together & Neon Sync',
    body: 'Please tag plot twists with Spoilers in episode discussions. Watch Together rooms now support synced play/pause and live emoji reactions.',
    upvotes: 184,
    repliesCount: 24,
    isPinned: true,
    createdAt: 'Pinned',
  },
  {
    id: 'post-2',
    authorName: 'ShadowMonarch',
    authorLevel: 42,
    authorTier: 'Platinum',
    category: 'Anime',
    title: 'Solo Leveling Season 2 Episode 14 animation breakdown — A-1 Pictures snapped',
    body: 'The shadow extraction lighting and camera tracking during the Jeju Island raid sequence are easily top 3 sakuga cuts of 2026.',
    upvotes: 96,
    repliesCount: 15,
    createdAt: '2h ago',
  },
  {
    id: 'post-3',
    authorName: 'KimDokja49',
    authorLevel: 35,
    authorTier: 'Gold',
    category: 'Theories',
    title: 'Omniscient Reader Ch. 218 — Star Stream constellation foreshadowing',
    body: 'Notice how the Secretive Plotter hints at the 73rd Demon Realm outcome three chapters before the banquet even starts.',
    upvotes: 74,
    repliesCount: 19,
    createdAt: '5h ago',
  },
  {
    id: 'post-4',
    authorName: 'HimmelFan',
    authorLevel: 28,
    authorTier: 'Gold',
    category: 'Discussion',
    title: 'Best cozy fantasy anime to watch after finishing Frieren?',
    body: 'Looking for slow-burn adventure series with emotional OSTs and reflective pacing similar to Sousou no Frieren.',
    upvotes: 52,
    repliesCount: 31,
    createdAt: '1d ago',
  },
]

const DEFAULT_WATCH_PARTIES: WatchPartyRoom[] = [
  {
    roomCode: 'YUME-7742',
    hostName: 'AkiraVFX',
    animeId: 'solo-leveling-s2',
    episodeNumber: 14,
    isPrivate: false,
    isPlaying: true,
    viewerCount: 18,
    messages: [
      {
        id: 'pm-1',
        senderName: 'AkiraVFX',
        content: 'Welcome to the Jeju Island watch party! Starting Episode 14 in HD.',
        sentAt: '5m ago',
      },
      {
        id: 'pm-2',
        senderName: 'Minh Nguyen',
        content: 'Soundtrack goes crazy right here 🔥',
        emoji: '🔥',
        sentAt: '2m ago',
      },
    ],
  },
  {
    roomCode: 'YUME-2026',
    hostName: 'StrawHatLive',
    animeId: 'one-piece-egghead',
    episodeNumber: 1124,
    isPrivate: false,
    isPlaying: true,
    viewerCount: 34,
    messages: [
      {
        id: 'pm-3',
        senderName: 'StrawHatLive',
        content: 'Egghead Arc marathon — Gear 5 entrance coming up!',
        sentAt: '12m ago',
      },
    ],
  },
]

const DEFAULT_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    title: 'New Episode Dropped',
    body: 'Solo Leveling: Arise from the Shadow Episode 14 (1080p SUB) is ready.',
    createdAt: '25m ago',
    read: false,
    linkTo: '/watch/solo-leveling-s2?unit=14',
  },
  {
    id: 'notif-2',
    title: 'Chapter 218 Published',
    body: 'Omniscient Reader’s Viewpoint Chapter 218 is now live in the Webtoon Reader.',
    createdAt: '2h ago',
    read: false,
    linkTo: '/read/omniscient-reader?unit=218',
  },
  {
    id: 'notif-3',
    title: 'Watch Together Invite',
    body: 'Room YUME-7742 is streaming Solo Leveling Ep 14 with 18 viewers.',
    createdAt: '3h ago',
    read: true,
    linkTo: '/party',
  },
]

interface CatalogState {
  watchlistIds: string[]
  watchlistStatusById: Record<string, WatchlistTrackingStatus>
  continueWatching: ContinueWatchingItem[]
  commentsByMediaId: Record<string, MediaComment[]>
  anilistSyncedAt: string | null
  malSyncedAt: string | null
  titleLanguage: TitleLanguage
  blurNsfw: boolean
  autoNextDefault: boolean
  skipIntroDefault: boolean
  communityPosts: CommunityPostItem[]
  watchParties: WatchPartyRoom[]
  notifications: AppNotification[]
  toggleWatchlist: (mediaId: string) => void
  setWatchlistStatus: (mediaId: string, status: WatchlistTrackingStatus) => void
  isInWatchlist: (mediaId: string) => boolean
  recordPlaybackProgress: (
    item: MediaItem,
    unitNumber: number,
    audioMode?: 'SUB' | 'DUB' | 'MANGA',
    sample?: { seconds: number; duration: number },
  ) => void
  removeFromContinueWatching: (mediaId: string) => void
  addComment: (params: {
    mediaId: string
    authorName: string
    unitLabel: string
    content: string
    isSpoiler: boolean
  }) => void
  likeComment: (mediaId: string, commentId: string) => void
  syncExternalTracker: (tracker: 'anilist' | 'mal') => void
  setTitleLanguage: (lang: TitleLanguage) => void
  setBlurNsfw: (blur: boolean) => void
  setPlaybackDefaults: (prefs: { autoNextDefault?: boolean; skipIntroDefault?: boolean }) => void
  createCommunityPost: (params: {
    authorName: string
    category: CommunityCategory
    title: string
    body: string
  }) => void
  upvoteCommunityPost: (postId: string) => void
  createWatchParty: (params: {
    hostName: string
    animeId: string
    episodeNumber: number
    isPrivate: boolean
  }) => WatchPartyRoom
  togglePartyPlayback: (roomCode: string) => void
  addPartyMessage: (roomCode: string, senderName: string, content: string, emoji?: string) => void
  markAllNotificationsRead: () => void
  resetCatalogState: () => void
}

const STORAGE_KEY = 'wibu_home_discovery_v1'

export const useCatalogStore = create<CatalogState>()(
  persist(
    (set, get) => ({
      watchlistIds: DEFAULT_WATCHLIST_IDS,
      watchlistStatusById: DEFAULT_WATCHLIST_STATUS_BY_ID,
      continueWatching: DEFAULT_CONTINUE_WATCHING,
      commentsByMediaId: DEFAULT_COMMENTS_BY_MEDIA_ID,
      anilistSyncedAt: null,
      malSyncedAt: null,
      titleLanguage: 'EN',
      blurNsfw: true,
      autoNextDefault: true,
      skipIntroDefault: true,
      communityPosts: DEFAULT_COMMUNITY_POSTS,
      watchParties: DEFAULT_WATCH_PARTIES,
      notifications: DEFAULT_NOTIFICATIONS,

      toggleWatchlist: (mediaId) => {
        const exists = get().watchlistIds.includes(mediaId)
        const nextStatusMap = { ...get().watchlistStatusById }
        if (exists) {
          delete nextStatusMap[mediaId]
        } else if (!nextStatusMap[mediaId]) {
          nextStatusMap[mediaId] = 'plan_to_watch'
        }

        set({
          watchlistIds: exists
            ? get().watchlistIds.filter((id) => id !== mediaId)
            : [mediaId, ...get().watchlistIds],
          watchlistStatusById: nextStatusMap,
        })
      },

      setWatchlistStatus: (mediaId, status) => {
        const exists = get().watchlistIds.includes(mediaId)
        set({
          watchlistIds: exists ? get().watchlistIds : [mediaId, ...get().watchlistIds],
          watchlistStatusById: {
            ...get().watchlistStatusById,
            [mediaId]: status,
          },
        })
      },

      isInWatchlist: (mediaId) => get().watchlistIds.includes(mediaId),

      recordPlaybackProgress: (item, unitNumber, audioMode, sample) => {
        const isManga = item.kind === 'manga'
        if (!isManga && (!sample || !Number.isFinite(sample.seconds) || !Number.isFinite(sample.duration) ||
          sample.seconds <= 0 || sample.duration <= 0 || sample.seconds > sample.duration)) return
        const resolvedBadge = isManga ? 'MANGA' : 'Full Episode'
        const resolvedMeta = isManga ? `Chapter ${unitNumber} · Vertical Webtoon` : `Episode ${unitNumber} · ${audioMode ?? 'Full'}`

        const existing = get().continueWatching.find((c) => c.mediaId === item.id)
        const updatedEntry: ContinueWatchingItem = {
          mediaId: item.id,
          unitNumber,
          badge: resolvedBadge,
          meta: resolvedMeta,
          progress: sample ? Math.round(100 * sample.seconds / sample.duration) : existing?.progress ?? 0,
          positionSeconds: sample?.seconds,
          durationSeconds: sample?.duration,
        }

        set({
          continueWatching: [
            updatedEntry,
            ...get().continueWatching.filter((c) => c.mediaId !== item.id),
          ].slice(0, 8),
        })
      },

      removeFromContinueWatching: (mediaId) => {
        set({
          continueWatching: get().continueWatching.filter((c) => c.mediaId !== mediaId),
        })
      },

      addComment: ({ mediaId, authorName, unitLabel, content, isSpoiler }) => {
        const trimmed = content.trim()
        if (!trimmed) return
        const existingList = get().commentsByMediaId[mediaId] ?? []
        const newComment: MediaComment = {
          id: `cmt-${Date.now()}`,
          mediaId,
          authorName: authorName.trim() || 'Anime Explorer',
          unitLabel,
          content: trimmed,
          isSpoiler,
          likes: 1,
          createdAt: 'Just now',
        }
        set({
          commentsByMediaId: {
            ...get().commentsByMediaId,
            [mediaId]: [newComment, ...existingList],
          },
        })
      },

      likeComment: (mediaId, commentId) => {
        const existingList = get().commentsByMediaId[mediaId] ?? []
        set({
          commentsByMediaId: {
            ...get().commentsByMediaId,
            [mediaId]: existingList.map((c) =>
              c.id === commentId ? { ...c, likes: c.likes + 1 } : c,
            ),
          },
        })
      },

      syncExternalTracker: (tracker) => {
        const timestamp = new Date().toISOString()
        if (tracker === 'anilist') {
          set({ anilistSyncedAt: timestamp })
        } else {
          set({ malSyncedAt: timestamp })
        }
      },

      setTitleLanguage: (lang) => set({ titleLanguage: lang }),
      setBlurNsfw: (blur) => set({ blurNsfw: blur }),
      setPlaybackDefaults: (prefs) =>
        set((state) => ({
          autoNextDefault: prefs.autoNextDefault ?? state.autoNextDefault,
          skipIntroDefault: prefs.skipIntroDefault ?? state.skipIntroDefault,
        })),

      createCommunityPost: ({ authorName, category, title, body }) => {
        const cleanTitle = title.trim()
        const cleanBody = body.trim()
        if (!cleanTitle || !cleanBody) return
        const newPost: CommunityPostItem = {
          id: `post-${Date.now()}`,
          authorName: authorName.trim() || 'Anime Explorer',
          authorLevel: 12,
          authorTier: 'Silver',
          category,
          title: cleanTitle,
          body: cleanBody,
          upvotes: 1,
          repliesCount: 0,
          createdAt: 'Just now',
        }
        set({ communityPosts: [newPost, ...get().communityPosts] })
      },

      upvoteCommunityPost: (postId) => {
        set({
          communityPosts: get().communityPosts.map((p) =>
            p.id === postId ? { ...p, upvotes: p.upvotes + 1 } : p,
          ),
        })
      },

      createWatchParty: ({ hostName, animeId, episodeNumber, isPrivate }) => {
        const codeNum = Math.floor(1000 + Math.random() * 9000)
        const room: WatchPartyRoom = {
          roomCode: `YUME-${codeNum}`,
          hostName: hostName.trim() || 'Anime Explorer',
          animeId,
          episodeNumber,
          isPrivate,
          isPlaying: true,
          viewerCount: 1,
          messages: [
            {
              id: `pm-${Date.now()}`,
              senderName: hostName.trim() || 'Anime Explorer',
              content: `Hosted room YUME-${codeNum} for Episode ${episodeNumber}. Sync ready!`,
              sentAt: 'Just now',
            },
          ],
        }
        set({ watchParties: [room, ...get().watchParties] })
        return room
      },

      togglePartyPlayback: (roomCode) => {
        set({
          watchParties: get().watchParties.map((room) =>
            room.roomCode === roomCode
              ? { ...room, isPlaying: !room.isPlaying }
              : room,
          ),
        })
      },

      addPartyMessage: (roomCode, senderName, content, emoji) => {
        const trimmed = content.trim()
        if (!trimmed) return
        set({
          watchParties: get().watchParties.map((room) =>
            room.roomCode === roomCode
              ? {
                  ...room,
                  messages: [
                    ...room.messages,
                    {
                      id: `pm-${Date.now()}`,
                      senderName: senderName.trim() || 'Anime Explorer',
                      content: trimmed,
                      emoji,
                      sentAt: 'Just now',
                    },
                  ],
                }
              : room,
          ),
        })
      },

      markAllNotificationsRead: () => {
        set({
          notifications: get().notifications.map((n) => ({ ...n, read: true })),
        })
      },

      resetCatalogState: () => {
        set({
          watchlistIds: DEFAULT_WATCHLIST_IDS,
          watchlistStatusById: DEFAULT_WATCHLIST_STATUS_BY_ID,
          continueWatching: DEFAULT_CONTINUE_WATCHING,
          commentsByMediaId: DEFAULT_COMMENTS_BY_MEDIA_ID,
          anilistSyncedAt: null,
          malSyncedAt: null,
          titleLanguage: 'EN',
          blurNsfw: true,
          autoNextDefault: true,
          skipIntroDefault: true,
          communityPosts: DEFAULT_COMMUNITY_POSTS,
          watchParties: DEFAULT_WATCH_PARTIES,
          notifications: DEFAULT_NOTIFICATIONS,
        })
      },
    }),
    {
      name: STORAGE_KEY,
      partialize: (state) => ({
        watchlistIds: state.watchlistIds,
        watchlistStatusById: state.watchlistStatusById,
        continueWatching: state.continueWatching,
        commentsByMediaId: state.commentsByMediaId,
        anilistSyncedAt: state.anilistSyncedAt,
        malSyncedAt: state.malSyncedAt,
        titleLanguage: state.titleLanguage,
        blurNsfw: state.blurNsfw,
        autoNextDefault: state.autoNextDefault,
        skipIntroDefault: state.skipIntroDefault,
        communityPosts: state.communityPosts,
        watchParties: state.watchParties,
        notifications: state.notifications,
      }),
    },
  ),
)

export function getMediaItemById(mediaId: string): MediaItem | undefined {
  return CATALOG_ITEMS.find((item) => item.id === mediaId)
}

export function getMediaDisplayTitle(item: MediaItem, lang: TitleLanguage): string {
  return lang === 'JP' ? item.nativeTitle : item.title
}

export function getMediaRoutePath(item: MediaItem, unitNumber?: number): string {
  const basePath = item.kind === 'manga' ? `/read/${item.id}` : `/watch/${item.id}`
  return unitNumber ? `${basePath}?unit=${unitNumber}` : basePath
}
