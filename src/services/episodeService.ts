import mappings from '../../backend/src/media/episodeMappings.json'
import type { MediaEpisode, MediaItem } from '../types/catalog'
import { catalogApiUrl } from './catalogApi'
import { resolvePlayback } from './playback'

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
let aniListCooldown = 0

export function canLoadEpisodeMetadata(item?: MediaItem) {
  return Boolean(item?.kind === 'anime' && Object.hasOwn(mappings, item.id) &&
    mappings[item.id as keyof typeof mappings].status === 'verified')
}

async function readJson<T>(url: string, init?: RequestInit): Promise<T | null> {
  const source = init ? 'AniList' : 'TMDB endpoint'
  if (init && Date.now() < aniListCooldown) return null
  try {
    const response = await fetch(url, { ...init, signal: AbortSignal.timeout(5000) })
    if (response.ok) {
      const body = await response.json()
      return body && typeof body === 'object' && !Array.isArray(body) ? body as T : null
    }
    if (init && response.status === 429) {
      const header = response.headers.get('Retry-After')
      const requested = header && (/^\d+$/.test(header) ? Number(header) * 1000 : Date.parse(header) - Date.now())
      aniListCooldown = Date.now() + (typeof requested === 'number' && Number.isFinite(requested)
        ? Math.max(1000, Math.min(900_000, requested)) : 30_000)
    }
    if (import.meta.env.DEV) console.warn('Metadata fallback', { provider: source, status: response.status })
  } catch (error) {
    if (import.meta.env.DEV) console.warn('Metadata fallback', {
      provider: source, category: error instanceof Error && error.name === 'TimeoutError' ? 'timeout' : 'invalid_or_unavailable',
    })
  }
  return null
}

function validDetails(value: unknown): value is ProviderDetails {
  if (value == null || typeof value !== 'object' || Array.isArray(value)) return false
  const row = value as ProviderDetails
  return (row.title === undefined || typeof row.title === 'string') &&
    (row.overview === undefined || typeof row.overview === 'string') &&
    (row.runtime === undefined || (Number.isInteger(row.runtime) && row.runtime > 0)) &&
    (row.airDate === undefined || (typeof row.airDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(row.airDate))) &&
    (row.stillUrl === undefined || (typeof row.stillUrl === 'string' && /^https:\/\/image\.tmdb\.org\/t\/p\/w300\/[\w.-]+$/.test(row.stillUrl)))
}

async function load(item: MediaItem): Promise<Metadata | null> {
  const m = mappings[item.id as keyof typeof mappings]
  const [al, tmdb] = await Promise.all([
    m.type === 'tv' && m.useAniList
      ? readJson<{ data?: { Media?: AniList } }>('https://graphql.anilist.co', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query, variables: { id: m.anilistId } }),
        })
      : null,
    readJson<TmdbResponse>(catalogApiUrl(`/${encodeURIComponent(item.id)}/episodes`)),
  ])

  if (m.type === 'movie') {
    return tmdb?.status === 'ok' && validDetails(tmdb.movie) ? { episodes: [], movie: tmdb.movie, tmdb: true } : null
  }

  const media = al?.data?.Media
  const identityMatches = media?.id === m.anilistId && media.idMal === m.malId
  const totalEpisodes = identityMatches && typeof media.episodes === 'number' && Number.isSafeInteger(media.episodes) ? media.episodes : 0
  const upcomingEpisode = identityMatches ? media.nextAiringEpisode?.episode : undefined
  const next = typeof upcomingEpisode === 'number' && Number.isSafeInteger(upcomingEpisode) ? upcomingEpisode : undefined
  const details = new Map<number, ProviderDetails>()
  if (tmdb?.status === 'ok' && Array.isArray(tmdb.episodes)) {
    for (const row of tmdb.episodes) {
      if (validDetails(row) && Number.isInteger(row.number)) details.set(row.number, row)
    }
  }
  const first = (m.first ?? 1) + m.offset
  const last = (m.last ?? 0) + m.offset
  const inMappedRange = (number: number) => Number.isInteger(number) && number >= first && number <= last
  const firstAniList = item.id === 'jujutsu-kaisen-shibuya' ? 6 : 1
  const numbers = new Set([...details.keys()].filter(inMappedRange))
  if (identityMatches) {
    const end = totalEpisodes || (next ?? 1) - 1
    for (let relative = firstAniList; relative <= end && first + relative - firstAniList <= last; relative++) {
      numbers.add(first + relative - firstAniList)
    }
  }
  if (!numbers.size) return null
  const published = new Map<number, MediaEpisode>()
  for (const episode of item.episodes) {
    if (!inMappedRange(episode.number) || resolvePlayback(item, episode.number).mode !== 'full') continue
    published.set(episode.number, episode)
    numbers.add(episode.number)
  }
  const episodes = [...numbers].sort((a, b) => a - b).map((number): MediaEpisode => {
      const row = details.get(number)
      const verified = published.get(number)
      const relative = number - first + firstAniList
      const date = row?.airDate
      const today = new Date().toISOString().slice(0, 10)
      const release = verified ? 'released' : date ? date > today ? 'upcoming' : 'released'
        : identityMatches && (media.status === 'NOT_YET_RELEASED' || (next && relative >= next)) ? 'upcoming'
          : identityMatches && ((media.status === 'FINISHED' && relative <= (media.episodes ?? 0)) || (next && relative < next))
            ? 'released' : 'unknown'
      return {
        number, title: row?.title || verified?.title || '', duration: row?.runtime ? `${row.runtime}:00` : verified?.duration ?? '',
        overview: row?.overview, runtime: row?.runtime, airDate: date, stillUrl: row?.stillUrl, release,
      }
    })
  return {
    episodes, total: totalEpisodes >= firstAniList
      ? Math.min(last - first + 1, totalEpisodes - firstAniList + 1) : undefined,
    tmdb: episodes.some(ep => details.has(ep.number)),
  }
}

export function fetchEpisodeMetadata(item: MediaItem) {
  if (!canLoadEpisodeMetadata(item)) return Promise.resolve(null)
  const existing = requests.get(item.id)
  if (existing) return existing
  const pending = load(item).catch(() => null).finally(() => requests.delete(item.id))
  requests.set(item.id, pending)
  return pending
}
