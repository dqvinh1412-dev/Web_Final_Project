import type {
  ContinueWatchingItem,
  MangaPagePanel,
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

const DEFAULT_MANGA_PANELS: MangaPagePanel[] = [
  {
    pageNumber: 1,
    caption: 'PANEL 01 · STAR STREAM CONSTELLATION DOME',
    dialogue:
      '“[The Constellation ‘Demon-Like Judge of Fire’ is looking at your incarnation body.]”',
    panelTone: 'from-[#0F263B] via-[#091522] to-[#04080E]',
  },
  {
    pageNumber: 2,
    caption: 'PANEL 02 · SUBWAY CAR 3807 COLLAPSE',
    dialogue:
      '“There are three ways to survive in a ruined world. I have forgotten some, but one fact remains certain.”',
    panelTone: 'from-[#162C42] via-[#0B1826] to-[#050910]',
  },
  {
    pageNumber: 3,
    caption: 'PANEL 03 · UNBROKEN FAITH BLADE IGNITION',
    dialogue:
      '“[Exclusive Skill ‘Omniscient Reader’s Viewpoint’ Stage 2 has been activated!]”',
    panelTone: 'from-[#1A344E] via-[#0D1E2E] to-[#04070C]',
  },
  {
    pageNumber: 4,
    caption: 'PANEL 04 · 73RD DEMON REALM HORIZON',
    dialogue:
      '“That the person who reads this story to the very end will be the one to survive.”',
    panelTone: 'from-[#10293E] via-[#081520] to-[#03060A]',
  },
]

const RAW_CATALOG_ITEMS: MediaItem[] = [
  {
    id: 'solo-leveling-s2',
    title: 'Solo Leveling: Arise from the Shadow',
    nativeTitle: 'Ore dake Level Up na Ken Season 2',
    kind: 'anime',
    format: 'TV',
    status: 'AIRING',
    releaseYear: 2026,
    season: 'WINTER',
    rating: '9.6',
    qualityBadge: '1080p HD',
    subCount: 16,
    dubCount: 14,
    genres: ['Action', 'Dark Fantasy', 'Adventure'],
    studio: 'A-1 Pictures',
    synopsis:
      'Sung Jinwoo commands the newly awakened Shadow Monarch army into the Jeju Island S-Rank Gate while hidden monarchs converge across Seoul.',
    accentGradient: 'from-[#0F2942] via-[#0B1929] to-[#060B11]',
    posterUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx176496-9BDMjAZGEbq4.png',
    bannerUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/176496-5oY4k2NRqlYs.jpg',
    videoSource: {
      providerName: 'HiAnime / MegaCloud CDN + AniList PV',
      directVideoUrl:
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
      youtubeEmbedUrl:
        'https://www.youtube.com/embed/F_rGE2Mt8og',
      hlsStreamDescriptor: 'https://megacloud.tv/embed-2/e-1/solo-leveling-s2-ep-14/master.m3u8',
    },
    airingDay: 'Sat',
    airingTimeJst: '23:30 JST',
    isSpotlight: true,
    spotlightRank: 1,
    spotlightLabel: '#1 SPOTLIGHT · WINTER 2026',
    trendingRank: 1,
    latestRelease: {
      unitNumber: 14,
      unitLabel: 'Episode 14 · Monarch of Shadows',
      audio: 'SUB',
      releasedAgo: '25m ago',
      durationOrPages: '24m',
    },
    episodes: [
      { number: 12, title: 'Demon Castle Floor 100', duration: '24:00' },
      { number: 13, title: 'Return to Jeju Island', duration: '24:00' },
      { number: 14, title: 'Monarch of Shadows', duration: '24:00' },
      { number: 15, title: 'Exchange across the Gate', duration: '24:00' },
      { number: 16, title: 'National Level Hunter', duration: '24:00' },
    ],
  },
  {
    id: 'frieren-beyond',
    title: 'Frieren: Beyond Journey’s End',
    nativeTitle: 'Sousou no Frieren',
    kind: 'anime',
    format: 'TV',
    status: 'COMPLETED',
    releaseYear: 2025,
    season: 'FALL',
    rating: '9.5',
    qualityBadge: '1080p HD',
    subCount: 28,
    dubCount: 28,
    genres: ['Adventure', 'Dark Fantasy'],
    studio: 'Madhouse',
    synopsis:
      'After a ten-year quest to defeat the Demon King, elven mage Frieren embarks on a quiet journey across the northern plateau to understand human mortality.',
    accentGradient: 'from-[#10303B] via-[#0B1D26] to-[#050A0F]',
    posterUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx154587-qQTzQnEJJ3oB.jpg',
    bannerUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/154587-ivXNJ23SM1xB.jpg',
    videoSource: {
      providerName: 'HiAnime / VidStreaming + AniList PV',
      directVideoUrl:
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
      youtubeEmbedUrl:
        'https://www.youtube.com/embed?listType=search&list=Frieren+Beyond+Journeys+End+Official+Trailer',
      hlsStreamDescriptor: 'https://vidstreaming.io/hls/frieren-ep-26/master.m3u8',
    },
    airingDay: 'Fri',
    airingTimeJst: '23:00 JST',
    isSpotlight: true,
    spotlightRank: 2,
    spotlightLabel: '#2 SPOTLIGHT · CRITICS CHOICE',
    trendingRank: 2,
    latestRelease: {
      unitNumber: 26,
      unitLabel: 'Episode 26 · The Height of Magic',
      audio: 'DUB',
      releasedAgo: '1h ago',
      durationOrPages: '24m',
    },
    episodes: [
      { number: 25, title: 'A Fatal Vulnerability', duration: '24:00' },
      { number: 26, title: 'The Height of Magic', duration: '24:00' },
      { number: 27, title: 'An Era of Humans', duration: '24:00' },
      { number: 28, title: 'It Would Be Embarrassing When We Meet Again', duration: '24:00' },
    ],
  },
  {
    id: 'omniscient-reader',
    title: 'Omniscient Reader’s Viewpoint',
    nativeTitle: 'Jeonjijeok Dokja Sijeom',
    kind: 'manga',
    format: 'MANHWA',
    status: 'RELEASING',
    releaseYear: 2026,
    season: 'WINTER',
    rating: '9.4',
    qualityBadge: 'DIGITAL',
    subCount: 220,
    dubCount: 0,
    genres: ['Action', 'Dark Fantasy', 'Thriller'],
    studio: 'REDICE Studio',
    synopsis:
      'Kim Dokja is the sole reader of a three-thousand-chapter apocalyptic web novel that suddenly becomes reality aboard the Seoul subway.',
    accentGradient: 'from-[#16283E] via-[#0E1826] to-[#05090E]',
    posterUrl:
      'https://s4.anilist.co/file/anilistcdn/media/manga/cover/large/bx119257-Pi21aq3ey9GG.jpg',
    bannerUrl:
      'https://s4.anilist.co/file/anilistcdn/media/manga/banner/119257-RtxJMRCunHXc.jpg',
    videoSource: {
      providerName: 'MangaDex / Comick Vertical CDN',
      directVideoUrl:
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
      youtubeEmbedUrl:
        'https://www.youtube.com/embed?listType=search&list=Omniscient+Readers+Viewpoint+Anime+Trailer',
      hlsStreamDescriptor: 'https://api.mangadex.org/at-home/server/orv-ch-218',
    },
    airingDay: 'Wed',
    airingTimeJst: '22:00 JST',
    isSpotlight: true,
    spotlightRank: 3,
    spotlightLabel: '#3 SPOTLIGHT · VERTICAL MANHWA',
    trendingRank: 3,
    latestRelease: {
      unitNumber: 218,
      unitLabel: 'Chapter 218 · The Demon King of Salvation',
      audio: 'MANGA',
      releasedAgo: '2h ago',
      durationOrPages: '48 pages',
    },
    episodes: [
      { number: 216, title: 'Constellation Banquet', duration: '44 pages' },
      { number: 217, title: '73rd Demon Realm', duration: '46 pages' },
      { number: 218, title: 'The Demon King of Salvation', duration: '48 pages' },
      { number: 219, title: 'Fate of the Star Stream', duration: '50 pages' },
    ],
    mangaPages: DEFAULT_MANGA_PANELS,
  },
  {
    id: 'dandadan-overture',
    title: 'Dandadan: Paranormal Overture',
    nativeTitle: 'Dandadan',
    kind: 'anime',
    format: 'TV',
    status: 'AIRING',
    releaseYear: 2026,
    season: 'WINTER',
    rating: '9.3',
    qualityBadge: '1080p HD',
    subCount: 12,
    dubCount: 12,
    genres: ['Supernatural', 'Sci-Fi', 'Action', 'Romance'],
    studio: 'Science SARU',
    synopsis:
      'Momo Ayase believes in ghosts but not aliens; her classmate Okarun believes in aliens but not ghosts. Their bet triggers a high-speed occult battle.',
    accentGradient: 'from-[#122D38] via-[#0B1A24] to-[#06090F]',
    posterUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx171018-60q1B6GK2Ghb.jpg',
    bannerUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/171018-SpwPNAduszXl.jpg',
    videoSource: {
      providerName: 'HiAnime / MegaCloud CDN + AniList PV',
      directVideoUrl:
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      youtubeEmbedUrl:
        'https://www.youtube.com/embed?listType=search&list=Dandadan+Official+Anime+Trailer',
      hlsStreamDescriptor: 'https://megacloud.tv/embed-2/e-1/dandadan-ep-12/master.m3u8',
    },
    airingDay: 'Thu',
    airingTimeJst: '24:26 JST',
    isSpotlight: true,
    spotlightRank: 4,
    spotlightLabel: '#4 SPOTLIGHT · SIMULCAST HIT',
    trendingRank: 4,
    latestRelease: {
      unitNumber: 12,
      unitLabel: 'Episode 12 · Let’s Go to the Cursed House',
      audio: 'SUB',
      releasedAgo: '3h ago',
      durationOrPages: '24m',
    },
    episodes: [
      { number: 10, title: 'Have You Ever Seen a Cattle Mutilation?', duration: '24:00' },
      { number: 11, title: 'First Love', duration: '24:00' },
      { number: 12, title: 'Let’s Go to the Cursed House', duration: '24:00' },
    ],
  },
  {
    id: 'jujutsu-kaisen-shibuya',
    title: 'Jujutsu Kaisen: Shibuya Incident',
    nativeTitle: 'Jujutsu Kaisen 2nd Season',
    kind: 'anime',
    format: 'TV',
    status: 'COMPLETED',
    releaseYear: 2025,
    season: 'FALL',
    rating: '9.2',
    qualityBadge: '1080p HD',
    subCount: 47,
    dubCount: 47,
    genres: ['Action', 'Dark Fantasy', 'Supernatural'],
    studio: 'MAPPA',
    synopsis:
      'On October 31st, a veil drops over Shibuya station trapping thousands of civilians while cursed spirits and jujutsu sorcerers clash for Satoru Gojo.',
    accentGradient: 'from-[#1A1E36] via-[#0D1322] to-[#05080D]',
    posterUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx145064-hSNRJM03pvv1.jpg',
    bannerUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/145064-esDtAY2He7sk.jpg',
    videoSource: {
      providerName: 'HiAnime / MegaCloud CDN + MAPPA PV',
      directVideoUrl:
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
      youtubeEmbedUrl:
        'https://www.youtube.com/embed?listType=search&list=Jujutsu+Kaisen+Shibuya+Incident+Official+Trailer',
      hlsStreamDescriptor: 'https://megacloud.tv/embed-2/e-1/jjk-shibuya-ep-44/master.m3u8',
    },
    airingDay: 'Thu',
    airingTimeJst: '23:56 JST',
    isSpotlight: true,
    spotlightRank: 5,
    spotlightLabel: '#5 SPOTLIGHT · MOST STREAMED',
    trendingRank: 5,
    latestRelease: {
      unitNumber: 44,
      unitLabel: 'Episode 44 · Right and Wrong, Part 3',
      audio: 'DUB',
      releasedAgo: '5h ago',
      durationOrPages: '24m',
    },
    episodes: [
      { number: 43, title: 'Right and Wrong, Part 2', duration: '24:00' },
      { number: 44, title: 'Right and Wrong, Part 3', duration: '24:00' },
      { number: 45, title: 'Metamorphosis', duration: '24:00' },
    ],
  },
  {
    id: 'cyberpunk-edgerunners',
    title: 'Cyberpunk: Edgerunners',
    nativeTitle: 'Saibapanku Edjirannazu',
    kind: 'anime',
    format: 'ONA',
    status: 'COMPLETED',
    releaseYear: 2025,
    season: 'SUMMER',
    rating: '9.1',
    qualityBadge: '4K HDR',
    subCount: 10,
    dubCount: 10,
    genres: ['Sci-Fi', 'Action', 'Thriller'],
    studio: 'Studio Trigger',
    synopsis:
      'A street kid trying to survive in a technology and body modification-obsessed Night City chooses to stay alive by becoming an edgerunner mercenary.',
    accentGradient: 'from-[#0D2E3A] via-[#091C26] to-[#04080D]',
    posterUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx120377-ayZPoxiWt4Li.jpg',
    bannerUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/120377-c15oLS8CA31s.jpg',
    videoSource: {
      providerName: 'HiAnime / VidStreaming + Studio Trigger PV',
      directVideoUrl:
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
      youtubeEmbedUrl:
        'https://www.youtube.com/embed?listType=search&list=Cyberpunk+Edgerunners+Official+Trailer',
      hlsStreamDescriptor: 'https://vidstreaming.io/hls/edgerunners-ep-10/master.m3u8',
    },
    airingDay: 'Tue',
    airingTimeJst: '21:00 JST',
    trendingRank: 6,
    latestRelease: {
      unitNumber: 10,
      unitLabel: 'Episode 10 · My Moon My Man',
      audio: 'DUB',
      releasedAgo: '6h ago',
      durationOrPages: '26m',
    },
    episodes: [
      { number: 8, title: 'Stay', duration: '25:00' },
      { number: 9, title: 'Humanity', duration: '25:00' },
      { number: 10, title: 'My Moon My Man', duration: '26:00' },
    ],
  },
  {
    id: 'kagurabachi-manga',
    title: 'Kagurabachi: Enchanted Blade',
    nativeTitle: 'Kagurabachi',
    kind: 'manga',
    format: 'MANGA',
    status: 'RELEASING',
    releaseYear: 2026,
    season: 'WINTER',
    rating: '9.0',
    qualityBadge: 'DIGITAL',
    subCount: 68,
    dubCount: 0,
    genres: ['Action', 'Dark Fantasy'],
    studio: 'Shueisha Jump',
    synopsis:
      'Young Chihiro spends his days training under his famous swordsmith father until a ruthless sorcerer syndicate shatters their peaceful life.',
    accentGradient: 'from-[#182638] via-[#0D1722] to-[#05080D]',
    posterUrl:
      'https://s4.anilist.co/file/anilistcdn/media/manga/cover/large/bx169355-5pqzh1Wb4NOQ.png',
    bannerUrl:
      'https://s4.anilist.co/file/anilistcdn/media/manga/banner/169355-MzURKZ3veXa7.jpg',
    videoSource: {
      providerName: 'MangaDex / Shueisha Jump Plus CDN',
      directVideoUrl:
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
      youtubeEmbedUrl:
        'https://www.youtube.com/embed?listType=search&list=Kagurabachi+Official+PV',
      hlsStreamDescriptor: 'https://api.mangadex.org/at-home/server/kagurabachi-ch-68',
    },
    airingDay: 'Sun',
    airingTimeJst: '24:00 JST',
    trendingRank: 7,
    latestRelease: {
      unitNumber: 68,
      unitLabel: 'Chapter 68 · Enten vs Shinuchi',
      audio: 'MANGA',
      releasedAgo: '7h ago',
      durationOrPages: '21 pages',
    },
    episodes: [
      { number: 66, title: 'The Rakuzaichi Auction', duration: '20 pages' },
      { number: 67, title: 'Black Lightning', duration: '19 pages' },
      { number: 68, title: 'Enten vs Shinuchi', duration: '21 pages' },
    ],
    mangaPages: DEFAULT_MANGA_PANELS,
  },
  {
    id: 'apothecary-diaries',
    title: 'The Apothecary Diaries',
    nativeTitle: 'Kusuriya no Hitorigoto',
    kind: 'anime',
    format: 'TV',
    status: 'AIRING',
    releaseYear: 2026,
    season: 'WINTER',
    rating: '9.1',
    qualityBadge: '1080p HD',
    subCount: 32,
    dubCount: 30,
    genres: ['Thriller', 'Romance', 'Adventure'],
    studio: 'OLM & TOHO animation',
    synopsis:
      'Maomao, an apothecary obsessed with poisons and medicines, is thrust into the imperial inner palace where she unravels court mysteries.',
    accentGradient: 'from-[#112A36] via-[#0A1922] to-[#05080D]',
    posterUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx161645-QLbzHXiYRgV2.jpg',
    bannerUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/161645-oqzTZYIvviWI.jpg',
    videoSource: {
      providerName: 'HiAnime / MegaCloud CDN + TOHO PV',
      directVideoUrl:
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
      youtubeEmbedUrl:
        'https://www.youtube.com/embed?listType=search&list=The+Apothecary+Diaries+Official+Trailer',
      hlsStreamDescriptor: 'https://megacloud.tv/embed-2/e-1/apothecary-ep-32/master.m3u8',
    },
    airingDay: 'Sat',
    airingTimeJst: '24:55 JST',
    trendingRank: 8,
    latestRelease: {
      unitNumber: 32,
      unitLabel: 'Episode 32 · Blue Roses in the Rear Palace',
      audio: 'SUB',
      releasedAgo: '9h ago',
      durationOrPages: '24m',
    },
    episodes: [
      { number: 30, title: 'Crystal Pavilion', duration: '24:00' },
      { number: 31, title: 'The Envoy Request', duration: '24:00' },
      { number: 32, title: 'Blue Roses in the Rear Palace', duration: '24:00' },
    ],
  },
  {
    id: 'blue-box-romance',
    title: 'Blue Box: Winter Nationals',
    nativeTitle: 'Ao no Hako',
    kind: 'anime',
    format: 'TV',
    status: 'AIRING',
    releaseYear: 2026,
    season: 'WINTER',
    rating: '8.9',
    qualityBadge: '1080p HD',
    subCount: 18,
    dubCount: 15,
    genres: ['Romance', 'Adventure'],
    studio: 'Telecom Animation Film',
    synopsis:
      'Taiki Inomata trains in the morning gymnasium alongside basketball star Chinatsu Kano, chasing national qualifiers under the same roof.',
    accentGradient: 'from-[#0D2C44] via-[#091A2B] to-[#040910]',
    posterUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx170942-KKcLfQzV57nG.jpg',
    bannerUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/170942-v2GO5YNO0Q5I.jpg',
    videoSource: {
      providerName: 'HiAnime / VidStreaming + AniList PV',
      directVideoUrl:
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
      youtubeEmbedUrl:
        'https://www.youtube.com/embed?listType=search&list=Blue+Box+Official+Anime+Trailer',
      hlsStreamDescriptor: 'https://vidstreaming.io/hls/blue-box-ep-18/master.m3u8',
    },
    airingDay: 'Mon',
    airingTimeJst: '23:56 JST',
    trendingRank: 9,
    latestRelease: {
      unitNumber: 18,
      unitLabel: 'Episode 18 · Match Point at Dawn',
      audio: 'SUB',
      releasedAgo: '11h ago',
      durationOrPages: '24m',
    },
    episodes: [
      { number: 16, title: 'Fireworks by the Gymnasium', duration: '24:00' },
      { number: 17, title: 'Qualifiers Begin', duration: '24:00' },
      { number: 18, title: 'Match Point at Dawn', duration: '24:00' },
    ],
  },
  {
    id: 'chainsaw-man-reze',
    title: 'Chainsaw Man — The Movie: Reze Arc',
    nativeTitle: 'Gekijouban Chainsaw Man: Reze-hen',
    kind: 'anime',
    format: 'MOVIE',
    status: 'COMPLETED',
    releaseYear: 2026,
    season: 'WINTER',
    rating: '9.4',
    qualityBadge: '4K HDR',
    subCount: 1,
    dubCount: 1,
    genres: ['Action', 'Dark Fantasy', 'Romance'],
    studio: 'MAPPA',
    synopsis:
      'Denji takes shelter from a sudden downpour in a phone booth and meets Reze, a cafe waitress hiding an explosive secret.',
    accentGradient: 'from-[#1C223A] via-[#0F1524] to-[#05080E]',
    posterUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx171627-ZN9D7P46yHnw.png',
    bannerUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/171627-7esVHhgw69rn.jpg',
    videoSource: {
      providerName: 'HiAnime / MegaCloud 4K + MAPPA PV',
      directVideoUrl:
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
      youtubeEmbedUrl:
        'https://www.youtube.com/embed?listType=search&list=Chainsaw+Man+Reze+Arc+Official+Trailer',
      hlsStreamDescriptor: 'https://megacloud.tv/embed-2/e-1/csm-reze-movie/master.m3u8',
    },
    airingDay: 'Fri',
    airingTimeJst: '21:00 JST',
    trendingRank: 10,
    latestRelease: {
      unitNumber: 1,
      unitLabel: 'Full Feature · Theatrical Cut',
      audio: 'SUB',
      releasedAgo: '14h ago',
      durationOrPages: '1h 48m',
    },
    episodes: [{ number: 1, title: 'Full Feature · Theatrical Cut', duration: '108:00' }],
  },
  {
    id: 'one-piece-egghead',
    title: 'One Piece: Egghead Arc',
    nativeTitle: 'ONE PIECE',
    kind: 'anime',
    format: 'TV',
    status: 'AIRING',
    releaseYear: 2026,
    season: 'WINTER',
    rating: '9.5',
    qualityBadge: '1080p HD',
    subCount: 1124,
    dubCount: 1096,
    genres: ['Action', 'Adventure', 'Sci-Fi'],
    studio: 'Toei Animation',
    synopsis:
      'The Straw Hat Pirates dock at Dr. Vegapunk’s futuristic Egghead Island as World Government forces and Marine Admirals close in.',
    accentGradient: 'from-[#0E2E4A] via-[#091D30] to-[#040A12]',
    posterUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx21-ELSYx3yMPcKM.jpg',
    bannerUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/21-wf37VakJmZqs.jpg',
    videoSource: {
      providerName: 'HiAnime / MegaCloud CDN + Toei PV',
      directVideoUrl:
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
      youtubeEmbedUrl:
        'https://www.youtube.com/embed?listType=search&list=One+Piece+Egghead+Arc+Official+Trailer',
      hlsStreamDescriptor: 'https://megacloud.tv/embed-2/e-1/one-piece-ep-1124/master.m3u8',
    },
    airingDay: 'Sun',
    airingTimeJst: '09:30 JST',
    trendingRank: 11,
    latestRelease: {
      unitNumber: 1124,
      unitLabel: 'Episode 1124 · Gear 5 vs Admiral Kizaru',
      audio: 'SUB',
      releasedAgo: '45m ago',
      durationOrPages: '24m',
    },
    episodes: [
      { number: 1122, title: 'The Last Lesson of Garp', duration: '24:00' },
      { number: 1123, title: 'The World Shakes!', duration: '24:00' },
      { number: 1124, title: 'Gear 5 vs Admiral Kizaru', duration: '24:00' },
    ],
  },
  {
    id: 'attack-on-titan-final',
    title: 'Attack on Titan: The Final Season',
    nativeTitle: 'Shingeki no Kyojin: The Final Season',
    kind: 'anime',
    format: 'TV',
    status: 'COMPLETED',
    releaseYear: 2024,
    season: 'FALL',
    rating: '9.5',
    qualityBadge: '1080p HD',
    subCount: 30,
    dubCount: 30,
    genres: ['Action', 'Dark Fantasy', 'Thriller'],
    studio: 'MAPPA',
    synopsis:
      'Across the ocean from Paradis Island, the war between Marley and the Eldian Scouts reaches its cataclysmic reckoning under the Rumbling.',
    accentGradient: 'from-[#1F2433] via-[#101622] to-[#05080D]',
    posterUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx110277-sKUNXAsWMNFw.jpg',
    bannerUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/110277-iuGn6F5bK1U1.jpg',
    videoSource: {
      providerName: 'HiAnime / VidStreaming + MAPPA PV',
      directVideoUrl:
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
      youtubeEmbedUrl:
        'https://www.youtube.com/embed?listType=search&list=Attack+on+Titan+Final+Season+Official+Trailer',
      hlsStreamDescriptor: 'https://vidstreaming.io/hls/aot-final-ep-30/master.m3u8',
    },
    airingDay: 'Sun',
    airingTimeJst: '24:10 JST',
    trendingRank: 12,
    latestRelease: {
      unitNumber: 30,
      unitLabel: 'Episode 30 · Toward the Tree on That Hill',
      audio: 'DUB',
      releasedAgo: '1d ago',
      durationOrPages: '85m',
    },
    episodes: [
      { number: 28, title: 'The Dawn of Humanity', duration: '24:00' },
      { number: 29, title: 'The Final Chapters Part 1', duration: '61:00' },
      { number: 30, title: 'Toward the Tree on That Hill', duration: '85:00' },
    ],
  },
  {
    id: 'demon-slayer-hashira',
    title: 'Demon Slayer: Hashira Training Arc',
    nativeTitle: 'Kimetsu no Yaiba: Hashira Geiko-hen',
    kind: 'anime',
    format: 'TV',
    status: 'COMPLETED',
    releaseYear: 2025,
    season: 'SPRING',
    rating: '9.0',
    qualityBadge: '4K HDR',
    subCount: 8,
    dubCount: 8,
    genres: ['Action', 'Dark Fantasy', 'Supernatural'],
    studio: 'ufotable',
    synopsis:
      'Tanjiro and the Demon Slayer Corps endure brutal specialized training under the Hashira to prepare for the impending raid on Muzan Kibutsuji.',
    accentGradient: 'from-[#102B3D] via-[#0B1926] to-[#04080E]',
    posterUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx166240-PBV7zukIHW7V.png',
    bannerUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/166240-YdxoEhrfwNk0.jpg',
    videoSource: {
      providerName: 'HiAnime / MegaCloud 4K + ufotable PV',
      directVideoUrl:
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      youtubeEmbedUrl:
        'https://www.youtube.com/embed?listType=search&list=Demon+Slayer+Hashira+Training+Arc+Official+Trailer',
      hlsStreamDescriptor: 'https://megacloud.tv/embed-2/e-1/kny-hashira-ep-8/master.m3u8',
    },
    airingDay: 'Sun',
    airingTimeJst: '23:15 JST',
    trendingRank: 13,
    latestRelease: {
      unitNumber: 8,
      unitLabel: 'Episode 8 · The Hashira Unite (Infinity Castle)',
      audio: 'SUB',
      releasedAgo: '1d ago',
      durationOrPages: '40m',
    },
    episodes: [
      { number: 6, title: 'The Strongest of the Demon Slayer Corps', duration: '24:00' },
      { number: 7, title: 'Stone Hashira Gyomei Himejima', duration: '32:00' },
      { number: 8, title: 'The Hashira Unite', duration: '40:00' },
    ],
  },
  {
    id: 'vinland-saga-s2',
    title: 'Vinland Saga Season 2',
    nativeTitle: 'VINLAND SAGA SEASON 2',
    kind: 'anime',
    format: 'TV',
    status: 'COMPLETED',
    releaseYear: 2024,
    season: 'WINTER',
    rating: '9.3',
    qualityBadge: '1080p HD',
    subCount: 24,
    dubCount: 24,
    genres: ['Action', 'Adventure', 'Thriller'],
    studio: 'MAPPA',
    synopsis:
      'Stripped of vengeance after his father’s death, Thorfinn works Ketil’s farm in Denmark where he must discover what it means to be a true warrior.',
    accentGradient: 'from-[#142836] via-[#0B1721] to-[#04080D]',
    posterUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx136430-gsBsJjA7hGh9.jpg',
    bannerUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/136430-ktoFZnyubhHg.jpg',
    videoSource: {
      providerName: 'HiAnime / VidStreaming + MAPPA PV',
      directVideoUrl:
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
      youtubeEmbedUrl:
        'https://www.youtube.com/embed?listType=search&list=Vinland+Saga+Season+2+Official+Trailer',
      hlsStreamDescriptor: 'https://vidstreaming.io/hls/vinland-s2-ep-24/master.m3u8',
    },
    airingDay: 'Tue',
    airingTimeJst: '24:30 JST',
    trendingRank: 14,
    latestRelease: {
      unitNumber: 24,
      unitLabel: 'Episode 24 · Home',
      audio: 'DUB',
      releasedAgo: '2d ago',
      durationOrPages: '24m',
    },
    episodes: [
      { number: 22, title: 'Emperor of Rebellion', duration: '24:00' },
      { number: 23, title: 'Two Paths', duration: '24:00' },
      { number: 24, title: 'Home', duration: '24:00' },
    ],
  },
  {
    id: 'bleach-tybw',
    title: 'BLEACH: Thousand-Year Blood War',
    nativeTitle: 'BLEACH: Sennen Kessen-hen',
    kind: 'anime',
    format: 'TV',
    status: 'AIRING',
    releaseYear: 2026,
    season: 'WINTER',
    rating: '9.4',
    qualityBadge: '1080p HD',
    subCount: 40,
    dubCount: 38,
    genres: ['Action', 'Supernatural', 'Dark Fantasy'],
    studio: 'Studio Pierrot',
    synopsis:
      'Wandenreich’s Quincy army invades Soul Society with lethal Bankai-stealing medallions, pushing Ichigo Kurosaki and the Gotei 13 to the brink.',
    accentGradient: 'from-[#18213B] via-[#0D1426] to-[#04070E]',
    posterUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx116674-p3zK4PUX2Aag.jpg',
    bannerUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/116674-l2YlIyJzvGSV.jpg',
    videoSource: {
      providerName: 'HiAnime / MegaCloud CDN + Pierrot PV',
      directVideoUrl:
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
      youtubeEmbedUrl:
        'https://www.youtube.com/embed?listType=search&list=Bleach+Thousand+Year+Blood+War+Official+Trailer',
      hlsStreamDescriptor: 'https://megacloud.tv/embed-2/e-1/bleach-tybw-ep-40/master.m3u8',
    },
    airingDay: 'Sat',
    airingTimeJst: '23:00 JST',
    trendingRank: 15,
    latestRelease: {
      unitNumber: 40,
      unitLabel: 'Episode 40 · My Last Words',
      audio: 'SUB',
      releasedAgo: '4h ago',
      durationOrPages: '24m',
    },
    episodes: [
      { number: 38, title: 'Friend', duration: '24:00' },
      { number: 39, title: 'The Visible Answer', duration: '24:00' },
      { number: 40, title: 'My Last Words', duration: '24:00' },
    ],
  },
  {
    id: 'oshi-no-ko-s2',
    title: 'Oshi no Ko Season 2',
    nativeTitle: '[Oshi no Ko] 2nd Season',
    kind: 'anime',
    format: 'TV',
    status: 'COMPLETED',
    releaseYear: 2025,
    season: 'SUMMER',
    rating: '9.1',
    qualityBadge: '1080p HD',
    subCount: 13,
    dubCount: 13,
    genres: ['Thriller', 'Romance', 'Supernatural'],
    studio: 'Doga Kobo',
    synopsis:
      'Aqua steps onto the 2.5D Tokyo Blade stage production to uncover the identity of Ai’s killer while Ruby ascends in B-Komachi.',
    accentGradient: 'from-[#1C203D] via-[#0F1326] to-[#05070F]',
    posterUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx166531-dAL5MsqDHUkj.jpg',
    bannerUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/166531-vUu7iDwUkC67.jpg',
    videoSource: {
      providerName: 'HiAnime / VidStreaming + Doga Kobo PV',
      directVideoUrl:
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
      youtubeEmbedUrl:
        'https://www.youtube.com/embed?listType=search&list=Oshi+no+Ko+Season+2+Official+Trailer',
      hlsStreamDescriptor: 'https://vidstreaming.io/hls/oshi-no-ko-s2-ep-13/master.m3u8',
    },
    airingDay: 'Wed',
    airingTimeJst: '23:00 JST',
    trendingRank: 16,
    latestRelease: {
      unitNumber: 13,
      unitLabel: 'Episode 13 · Wish',
      audio: 'SUB',
      releasedAgo: '2d ago',
      durationOrPages: '24m',
    },
    episodes: [
      { number: 11, title: 'Freedom', duration: '24:00' },
      { number: 12, title: 'Reunion', duration: '24:00' },
      { number: 13, title: 'Wish', duration: '24:00' },
    ],
  },
  {
    id: 'kaiju-no-8',
    title: 'Kaiju No. 8',
    nativeTitle: 'Kaijuu 8-gou',
    kind: 'anime',
    format: 'TV',
    status: 'AIRING',
    releaseYear: 2026,
    season: 'WINTER',
    rating: '8.9',
    qualityBadge: '1080p HD',
    subCount: 16,
    dubCount: 16,
    genres: ['Sci-Fi', 'Action', 'Supernatural'],
    studio: 'Production I.G',
    synopsis:
      'Clean-up crew worker Kafka Hibino gains the ability to transform into a humanoid kaiju while chasing his childhood promise to join the Defense Force.',
    accentGradient: 'from-[#0D303A] via-[#081C24] to-[#04090D]',
    posterUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx153288-25FBfFJzEQ5O.jpg',
    bannerUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/153288-JNsWuMPMAuJL.jpg',
    videoSource: {
      providerName: 'HiAnime / MegaCloud CDN + Production I.G PV',
      directVideoUrl:
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      youtubeEmbedUrl:
        'https://www.youtube.com/embed?listType=search&list=Kaiju+No+8+Official+Anime+Trailer',
      hlsStreamDescriptor: 'https://megacloud.tv/embed-2/e-1/kaiju-no-8-ep-16/master.m3u8',
    },
    airingDay: 'Sat',
    airingTimeJst: '23:00 JST',
    trendingRank: 17,
    latestRelease: {
      unitNumber: 16,
      unitLabel: 'Episode 16 · Fortitude 9.8',
      audio: 'DUB',
      releasedAgo: '8h ago',
      durationOrPages: '24m',
    },
    episodes: [
      { number: 14, title: 'Strike Back', duration: '24:00' },
      { number: 15, title: 'Numbered Weapon', duration: '24:00' },
      { number: 16, title: 'Fortitude 9.8', duration: '24:00' },
    ],
  },
  {
    id: 'sakamoto-days',
    title: 'Sakamoto Days',
    nativeTitle: 'SAKAMOTO DAYS',
    kind: 'anime',
    format: 'TV',
    status: 'AIRING',
    releaseYear: 2026,
    season: 'WINTER',
    rating: '9.0',
    qualityBadge: '1080p HD',
    subCount: 11,
    dubCount: 11,
    genres: ['Action', 'Thriller', 'Adventure'],
    studio: 'TMS Entertainment',
    synopsis:
      'Once the most feared hitman in the underworld, Taro Sakamoto retired to run a neighborhood convenience store — until a billion-yen bounty lands on his head.',
    accentGradient: 'from-[#112E3C] via-[#091A24] to-[#04090E]',
    posterUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx177709-e5Qx6RlsBgD5.png',
    bannerUrl:
      'https://s4.anilist.co/file/anilistcdn/media/anime/banner/177709-yeZ7ciQULJRx.jpg',
    videoSource: {
      providerName: 'HiAnime / MegaCloud CDN + TMS PV',
      directVideoUrl:
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
      youtubeEmbedUrl:
        'https://www.youtube.com/embed?listType=search&list=Sakamoto+Days+Official+Anime+Trailer',
      hlsStreamDescriptor: 'https://megacloud.tv/embed-2/e-1/sakamoto-days-ep-11/master.m3u8',
    },
    airingDay: 'Mon',
    airingTimeJst: '23:00 JST',
    trendingRank: 18,
    latestRelease: {
      unitNumber: 11,
      unitLabel: 'Episode 11 · Casino Battle',
      audio: 'SUB',
      releasedAgo: '6h ago',
      durationOrPages: '24m',
    },
    episodes: [
      { number: 9, title: 'All Aboard', duration: '24:00' },
      { number: 10, title: 'Bathhouse Mode', duration: '24:00' },
      { number: 11, title: 'Casino Battle', duration: '24:00' },
    ],
  },
  {
    id: 'vagabond-manga',
    title: 'Vagabond',
    nativeTitle: 'Vagabond',
    kind: 'manga',
    format: 'MANGA',
    status: 'RELEASING',
    releaseYear: 2025,
    season: 'FALL',
    rating: '9.6',
    qualityBadge: 'DIGITAL',
    subCount: 327,
    dubCount: 0,
    genres: ['Action', 'Adventure'],
    studio: 'Kodansha Morning',
    synopsis:
      'Takehiko Inoue’s masterwork chronicles Shinmen Takezo’s transformation into the legendary swordsman Miyamoto Musashi in Edo-era Japan.',
    accentGradient: 'from-[#1C2530] via-[#0E151D] to-[#04070B]',
    posterUrl:
      'https://s4.anilist.co/file/anilistcdn/media/manga/cover/large/bx30656-9mW113O7rDnA.png',
    bannerUrl:
      'https://s4.anilist.co/file/anilistcdn/media/manga/banner/30656-XYzvRlsc3iK4.jpg',
    videoSource: {
      providerName: 'MangaDex / Digital Master Archive',
      directVideoUrl:
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
      youtubeEmbedUrl:
        'https://www.youtube.com/embed?listType=search&list=Vagabond+Manga+MMV+Trailer',
      hlsStreamDescriptor: 'https://api.mangadex.org/at-home/server/vagabond-ch-327',
    },
    airingDay: 'Tue',
    airingTimeJst: '20:00 JST',
    trendingRank: 19,
    latestRelease: {
      unitNumber: 327,
      unitLabel: 'Chapter 327 · The Man Named Tadaoki',
      audio: 'MANGA',
      releasedAgo: '1d ago',
      durationOrPages: '30 pages',
    },
    episodes: [
      { number: 325, title: 'Invincible Under the Heavens', duration: '28 pages' },
      { number: 326, title: 'Rice Field Autumn', duration: '29 pages' },
      { number: 327, title: 'The Man Named Tadaoki', duration: '30 pages' },
    ],
    mangaPages: DEFAULT_MANGA_PANELS,
  },
  {
    id: 'berserk-manga',
    title: 'Berserk',
    nativeTitle: 'Berserk',
    kind: 'manga',
    format: 'MANGA',
    status: 'RELEASING',
    releaseYear: 2026,
    season: 'WINTER',
    rating: '9.7',
    qualityBadge: 'DIGITAL',
    subCount: 378,
    dubCount: 0,
    genres: ['Dark Fantasy', 'Action', 'Thriller'],
    studio: 'Hakusensha Young Animal',
    synopsis:
      'Branded for sacrifice and wielding the colossal Dragonslayer sword, the Black Swordsman Guts carves a bloody trail across a demon-haunted realm.',
    accentGradient: 'from-[#221A2A] via-[#110E18] to-[#05050A]',
    posterUrl:
      'https://s4.anilist.co/file/anilistcdn/media/manga/cover/large/bx30002-Cul4OeN7bYtn.jpg',
    bannerUrl:
      'https://s4.anilist.co/file/anilistcdn/media/manga/banner/30002-3TuoSMl20fUX.jpg',
    videoSource: {
      providerName: 'MangaDex / Studio Gaga Digital CDN',
      directVideoUrl:
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
      youtubeEmbedUrl:
        'https://www.youtube.com/embed?listType=search&list=Berserk+Manga+Official+PV',
      hlsStreamDescriptor: 'https://api.mangadex.org/at-home/server/berserk-ch-378',
    },
    airingDay: 'Fri',
    airingTimeJst: '22:00 JST',
    trendingRank: 20,
    latestRelease: {
      unitNumber: 378,
      unitLabel: 'Chapter 378 · Kushan Armada Dawn',
      audio: 'MANGA',
      releasedAgo: '12h ago',
      durationOrPages: '26 pages',
    },
    episodes: [
      { number: 376, title: 'Dark Waters of the Sea', duration: '24 pages' },
      { number: 377, title: 'Beast of Darkness', duration: '25 pages' },
      { number: 378, title: 'Kushan Armada Dawn', duration: '26 pages' },
    ],
    mangaPages: DEFAULT_MANGA_PANELS,
  },
  {
    id: 'morevna-demo',
    title: 'Morevna: Open Anime Demo',
    nativeTitle: 'Morevna: The Beautiful Queen Marya',
    kind: 'anime',
    format: 'ONA',
    status: 'COMPLETED',
    releaseYear: 2012,
    season: 'SUMMER',
    rating: '8.4',
    qualityBadge: '1080p HD',
    subCount: 1,
    dubCount: 0,
    genres: ['Adventure', 'Sci-Fi', 'Fantasy'],
    studio: 'Morevna Project',
    synopsis:
      'An open-source 2D anime demo inspired by the Russian fairy tale Marya Morevna, created with free software and released for sharing and remixing.',
    accentGradient: 'from-[#2B1A45] via-[#15233A] to-[#050810]',
    posterUrl: '/hero.png',
    bannerUrl: '/hero.png',
    videoSource: {
      providerName: 'Morevna Project · Open Anime',
      directVideoUrl:
        'https://archive.org/download/TheBeautifulQueenMaryaMorevnaDemo/demo-20121110-final-1920x1080.mp4',
      youtubeEmbedUrl: '',
      hlsStreamDescriptor: '',
      playbackMode: 'full',
      attribution: 'Morevna Project / Konstantin Dmitriev',
      licenseName: 'Creative Commons Attribution 3.0 (visuals)',
      sourcePage: 'https://morevnaproject.org/anime/demo/',
    },
    airingDay: 'Sat',
    airingTimeJst: '20:00 JST',
    trendingRank: 21,
    latestRelease: {
      unitNumber: 1,
      unitLabel: 'Episode 1 · Morevna Demo',
      audio: 'SUB',
      releasedAgo: 'Open Movie',
      durationOrPages: '12m',
    },
    episodes: [{ number: 1, title: 'Morevna Demo', duration: '12:00' }],
  },
]

// Current commercial anime use official-trailer mode. The full playable demo
// is the openly licensed Morevna item above; no third-party stream URLs are
// exposed to the player.
export const CATALOG_ITEMS: MediaItem[] = RAW_CATALOG_ITEMS.map((item) => {
  if (item.kind !== 'anime' || item.id === 'morevna-demo') return item

  return {
    ...item,
    videoSource: {
      ...item.videoSource,
      providerName: 'Official Trailer Embed',
      directVideoUrl: '',
      hlsStreamDescriptor: '',
      playbackMode: 'trailer',
      attribution: 'Trailer belongs to its respective copyright holder',
      licenseName: 'YouTube embedded player terms',
      sourcePage: item.videoSource.youtubeEmbedUrl,
      trailerSearchUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(
        item.videoSource.youtubeEmbedUrl.includes('list=')
          ? item.videoSource.youtubeEmbedUrl.split('list=')[1]
          : `${item.title} official trailer`,
      )}`,
    },
  }
})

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
