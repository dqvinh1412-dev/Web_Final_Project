import { readFileSync } from 'node:fs'

const mappings = JSON.parse(readFileSync(new URL('../media/episodeMappings.json', import.meta.url), 'utf8'))
const text = value => typeof value === 'string' && value.trim() ? value.trim() : undefined
const date = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : undefined
const minutes = value => Number.isInteger(value) && value > 0 ? value : undefined
const image = value => typeof value === 'string' && /^\/[a-zA-Z0-9_.-]+$/.test(value)
  ? 'https://image.tmdb.org/t/p/w300' + value : undefined

export function normalizeTmdb(payload, mapping) {
  if (!payload || typeof payload !== 'object') return {}
  if (mapping.type === 'movie') {
    if (payload.id !== mapping.tmdbId) return {}
    return { movie: { title: text(payload.title), overview: text(payload.overview),
      runtime: minutes(payload.runtime), airDate: date(payload.release_date), stillUrl: image(payload.backdrop_path) } }
  }
  if (payload.season_number !== mapping.tmdbSeason || !Array.isArray(payload.episodes)) return {}
  const episodes = new Map()
  for (const row of payload.episodes) {
    if (!row || typeof row !== 'object') continue
    if (row.show_id != null && row.show_id !== mapping.tmdbId) continue
    if (row.season_number !== mapping.tmdbSeason || !Number.isInteger(row.episode_number)) continue
    if (row.episode_number < mapping.first || row.episode_number > mapping.last) continue
    const number = row.episode_number + mapping.offset
    episodes.set(number, { number, title: text(row.name), overview: text(row.overview),
      runtime: minutes(row.runtime), airDate: date(row.air_date), stillUrl: image(row.still_path) })
  }
  return { episodes: [...episodes.values()].sort((a, b) => a.number - b.number) }
}

export async function loadTmdbEpisodes(id, { token = process.env.TMDB_READ_ACCESS_TOKEN, request = fetch } = {}) {
  if (!Object.hasOwn(mappings, id)) return { status: 'unmapped' }
  const mapping = mappings[id]
  if (!mapping.tmdbId || mapping.status !== 'verified') return { status: 'unmapped' }
  if (!token?.trim()) return { status: 'unconfigured' }
  const path = mapping.type === 'movie' ? `movie/${mapping.tmdbId}` : `tv/${mapping.tmdbId}/season/${mapping.tmdbSeason}`
  try {
    const response = await request('https://api.themoviedb.org/3/' + path + '?language=en-US', {
      headers: { Authorization: 'Bearer ' + token.trim(), Accept: 'application/json' },
      signal: AbortSignal.timeout(4000),
    })
    if (response.status === 429) return { status: 'limited' }
    if (response.status === 401 || response.status === 403) return { status: 'unauthorized' }
    if (!response.ok) return { status: 'unavailable' }
    const data = normalizeTmdb(await response.json(), mapping)
    return data.movie || data.episodes?.length ? { status: 'ok', ...data } : { status: 'empty' }
  } catch {
    return { status: 'unavailable' }
  }
}

export function createEpisodeMetadataService({ load = loadTmdbEpisodes, now = Date.now } = {}) {
  const cache = new Map()
  const pending = new Map()
  let cooldownUntil = 0
  return function getMetadata(id) {
    if (!Object.hasOwn(mappings, id) || mappings[id].status !== 'verified') return { status: 'unmapped' }
    const cached = cache.get(id)
    if (cached && now() < cached.expires) return cached.result
    const existing = pending.get(id)
    if (existing) return existing
    if (now() < cooldownUntil || pending.size >= 4) return { status: 'limited' }

    const request = Promise.resolve().then(() => load(id)).catch(() => ({ status: 'unavailable' })).then(result => {
      if (result.status === 'limited') cooldownUntil = now() + 30_000
      cache.set(id, { result, expires: now() + (result.status === 'ok' ? 60_000 : 10_000) })
      return result
    }).finally(() => pending.delete(id))
    pending.set(id, request)
    return request
  }
}

export const getEpisodeMetadata = createEpisodeMetadataService()
