import mappings from '../../backend/src/media/episodeMappings.json'
import type { MediaEpisode, MediaItem } from '../types/catalog'

export interface ProviderDetails {
  title?: string
  overview?: string
  runtime?: number
  airDate?: string
  stillUrl?: string
}

interface Metadata {
  episodes: MediaEpisode[]
  total?: number
  movie?: ProviderDetails
  tmdb?: boolean
}

interface AniList {
  id: number
  idMal: number
  episodes: number | null
  status: string
  nextAiringEpisode: { episode: number } | null
}

interface TmdbResponse {
  status?: string
  movie?: ProviderDetails
  episodes?: (ProviderDetails & { number: number })[]
}

const query = 'query ($id: Int!) { Media(id:$id,type:ANIME) { id idMal episodes status nextAiringEpisode { episode } } }'
const requests = new Map<string, Promise<Metadata | null>>()

export function canLoadEpisodeMetadata(item?: MediaItem) {
  return Boolean(item?.kind === 'anime' && Object.hasOwn(mappings, item.id) &&
    mappings[item.id as keyof typeof mappings].status === 'verified')
}

async function readJson<T>(url: string, init?: RequestInit): Promise<T | null> {
  try {
    const response = await fetch(url, { ...init, signal: AbortSignal.timeout(5000) })
    if (response.ok) return await response.json() as T
  } catch {
    // Keep the existing catalog usable through provider errors.
  }
  return null
}

async function load(item: MediaItem): Promise<Metadata | null> {
  const m = mappings[item.id as keyof typeof mappings]
  const configuredBase = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '')
  const base = (configuredBase || 'http://localhost:4000').replace(/\/api$/, '')
  const [al, tmdb] = await Promise.all([
    m.type === 'tv' && m.useAniList
      ? readJson<{ data?: { Media?: AniList } }>('https://graphql.anilist.co', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query, variables: { id: m.anilistId } }),
        })
      : null,
    readJson<TmdbResponse>(`${base}/api/catalog/${encodeURIComponent(item.id)}/episodes`),
  ])

  if (m.type === 'movie') {
    return tmdb?.status === 'ok' && tmdb.movie ? { episodes: [], movie: tmdb.movie, tmdb: true } : null
  }

  const media = al?.data?.Media
  const identityMatches = media?.id === m.anilistId && media.idMal === m.malId
  const details = new Map(tmdb?.status === 'ok' ? tmdb.episodes?.map(row => [row.number, row]) : [])
  const first = (m.first ?? 1) + m.offset
  const last = (m.last ?? 0) + m.offset
  const firstAniList = item.id === 'jujutsu-kaisen-shibuya' ? 6 : 1
  const numbers = new Set(details.keys())
  if (identityMatches) {
    const end = media.episodes ?? ((media.nextAiringEpisode?.episode ?? 0) - 1)
    for (let relative = firstAniList; relative <= end && first + relative - firstAniList <= last; relative++) {
      numbers.add(first + relative - firstAniList)
    }
  }
  const episodes = [...numbers].filter(n => Number.isInteger(n) && n >= first && n <= last)
    .sort((a, b) => a - b).map((number): MediaEpisode => {
      const row = details.get(number)
      const relative = number - first + firstAniList
      const date = row?.airDate
      const next = identityMatches ? media.nextAiringEpisode?.episode : undefined
      const today = new Date().toISOString().slice(0, 10)
      const release = date ? date > today ? 'upcoming' : 'released'
        : identityMatches && (media.status === 'NOT_YET_RELEASED' || (next && relative >= next)) ? 'upcoming'
          : identityMatches && ((media.status === 'FINISHED' && relative <= (media.episodes ?? 0)) || (next && relative < next))
            ? 'released' : 'unknown'
      return {
        number, title: row?.title ?? '', duration: row?.runtime ? `${row.runtime}:00` : '',
        overview: row?.overview, runtime: row?.runtime, airDate: date, stillUrl: row?.stillUrl, release,
      }
    })
  return episodes.length ? {
    episodes, total: identityMatches && media.episodes ? Math.min(last - first + 1, media.episodes - firstAniList + 1) : undefined,
    tmdb: episodes.some(ep => details.has(ep.number)),
  } : null
}

export function fetchEpisodeMetadata(item: MediaItem) {
  if (!canLoadEpisodeMetadata(item)) return Promise.resolve(null)
  const existing = requests.get(item.id)
  if (existing) return existing
  const pending = load(item).finally(() => requests.delete(item.id))
  requests.set(item.id, pending)
  return pending
}
