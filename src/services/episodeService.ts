import type { MediaEpisode, MediaItem } from '../types/catalog'

const ANILIST_ENDPOINT = 'https://graphql.anilist.co'

const EPISODE_QUERY = `
  query ($search: String!) {
    Page(page: 1, perPage: 5) {
      media(search: $search, type: ANIME, sort: SEARCH_MATCH) {
        id
        title { romaji english native }
        episodes
        duration
      }
    }
  }
`

interface AniListMedia {
  id: number
  title: { romaji?: string | null; english?: string | null; native?: string | null }
  episodes?: number | null
  duration?: number | null
}

interface AniListResponse {
  data?: { Page?: { media?: AniListMedia[] } }
}

const cache = new Map<string, MediaEpisode[] | null>()

const formatDuration = (minutes: number | null | undefined) => {
  if (!minutes || minutes <= 0) return '24:00'
  return `${String(minutes).padStart(2, '0')}:00`
}

const titleMatches = (item: MediaItem, media: AniListMedia) => {
  const requested = `${item.title} ${item.nativeTitle}`.toLowerCase()
  const candidates = [media.title.romaji, media.title.english, media.title.native]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

  return requested.includes(candidates) || candidates.includes(item.title.toLowerCase())
}

export async function fetchEpisodeMetadata(item: MediaItem): Promise<MediaEpisode[] | null> {
  if (item.kind !== 'anime' || item.id === 'morevna-demo') return null

  const cacheKey = item.id
  if (cache.has(cacheKey)) return cache.get(cacheKey) ?? null

  try {
    const response = await fetch(ANILIST_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ query: EPISODE_QUERY, variables: { search: item.title } }),
    })

    if (!response.ok) throw new Error(`AniList request failed: ${response.status}`)

    const payload = (await response.json()) as AniListResponse
    const media = payload.data?.Page?.media?.find((entry) => titleMatches(item, entry))
    const episodeCount = media?.episodes

    if (!media || !episodeCount || episodeCount < 1) {
      cache.set(cacheKey, null)
      return null
    }

    const existingEpisodes = new Map(item.episodes.map((episode) => [episode.number, episode]))
    const episodes = Array.from({ length: episodeCount }, (_, index) => {
      const number = index + 1
      const existing = existingEpisodes.get(number)
      return {
        number,
        title: existing?.title ?? `Episode ${number}`,
        duration: existing?.duration ?? formatDuration(media.duration),
        ...existing,
      }
    })

    cache.set(cacheKey, episodes)
    return episodes
  } catch {
    cache.set(cacheKey, null)
    return null
  }
}
