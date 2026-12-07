import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { catalog } from '../src/media/catalog.js'
import { validateCatalog } from '../prisma/catalogSeed.js'
import { normalizeTmdb } from '../src/services/tmdbEpisodes.js'
import { assessOfficialVideo, channels, createYouTubeVerifier, labeledEpisode, playlistFromInput } from '../src/services/youtubeVerification.js'

const currentMappings = JSON.parse(await readFile(new URL('../src/media/episodeMappings.json', import.meta.url), 'utf8'))
const positive = n => Number.isSafeInteger(n) && n > 0
const nonempty = v => typeof v === 'string' && Boolean(v.trim())
const today = () => new Date().toISOString().slice(0, 10)

async function fetchJson(provider, url, options) {
  try {
    const response = await fetch(url, { ...options, signal: AbortSignal.timeout(8000) })
    if (!response.ok) return { error: provider + '_http_' + response.status }
    return { data: await response.json() }
  } catch (error) {
    return { error: provider + (error?.name === 'TimeoutError' ? '_timeout' : '_unavailable') }
  }
}

async function readAnime(id) {
  const query = 'query ($id: Int) { Media(id: $id, type: ANIME) { id idMal title { romaji english native } episodes format status season seasonYear startDate { year month day } averageScore genres description(asHtml: false) bannerImage coverImage { large } studios(isMain: true) { nodes { name } } } }'
  const { data, error } = await fetchJson('anilist', 'https://graphql.anilist.co', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { id } }),
  })
  if (error || data?.data?.Media?.id !== id) throw new Error(error ?? 'anilist_identity_unavailable')
  return data.data.Media
}

async function readTmdb(mapping) {
  const token = process.env.TMDB_READ_ACCESS_TOKEN?.trim()
  if (!token) return { status: 'unconfigured', episodes: [] }
  const url = 'https://api.themoviedb.org/3/tv/' + mapping.tmdbId + '/season/' + mapping.tmdbSeason + '?language=en-US'
  const { data, error } = await fetchJson('tmdb', url, { headers: { Authorization: 'Bearer ' + token } })
  const { episodes } = normalizeTmdb(data, mapping)
  return { status: error ?? (episodes?.length ? 'fetched_mapping_pending_review' : 'empty'), episodes: episodes ?? [] }
}

function parseManifest(input) {
  if (!input || typeof input.id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.id) ||
      !positive(input.anilistId) || !Object.values(channels).includes(input.channelId) ||
      !nonempty(input.seriesLabel) || !nonempty(input.language) ||
      Boolean(input.playlist) === Boolean(input.videoIds) ||
      (input.videoIds && (!Array.isArray(input.videoIds) || !input.videoIds.length || input.videoIds.length > 50 ||
        input.videoIds.some(id => typeof id !== 'string' || !/^[\w-]{11}$/.test(id))))) throw new Error('invalid_manifest')
  if (input.tmdb && (!positive(input.tmdb.id) || !positive(input.tmdb.season) ||
      !positive(input.tmdb.first) || !positive(input.tmdb.last) || input.tmdb.first > input.tmdb.last ||
      !Number.isSafeInteger(input.tmdb.offset) || input.tmdb.first + input.tmdb.offset < 1)) throw new Error('invalid_tmdb_range')
  return input
}

async function readCandidates(input, maxEpisode, youtube) {
  const playlist = input.playlist ? playlistFromInput(input.playlist) : null
  let ids = input.videoIds
  let truncated = false
  if (playlist) {
    const [record] = await youtube.playlists([playlist])
    if (record?.id !== playlist || record.snippet?.channelId !== input.channelId ||
      record.status?.privacyStatus !== 'public') return { playlist, status: 'playlist_not_public_or_wrong_channel', candidates: [] }
    // The manifest sets a literal publisher series label; it is never inferred from search.
    if (!record.snippet?.title?.toLowerCase().includes(input.seriesLabel.trim().toLowerCase())) {
      return { playlist, status: 'playlist_series_requires_review', candidates: [] }
    }
    const page = await youtube.playlistItems(playlist)
    truncated = page.truncated
    ids = page.rows.map(row => row?.contentDetails?.videoId)
      .filter(id => typeof id === 'string' && /^[\w-]{11}$/.test(id))
  }
  ids = [...new Set(ids)]
  const videos = new Map()
  for (let i = 0; i < ids.length; i += 50) {
    for (const video of await youtube.videos(ids.slice(i, i + 50))) videos.set(video.id, video)
  }
  const candidates = ids.map(id => {
    const video = videos.get(id)
    if (!video) return { id, status: 'blocked', reasons: ['video_not_returned'] }
    const evidence = assessOfficialVideo(video, input.channelId)
    const episode = labeledEpisode(evidence.title, input.seriesLabel.trim(), maxEpisode)
    return { ...evidence, id, episode, status: evidence.reasons.length ? 'blocked' : episode
      ? 'browser_and_identity_review_required' : 'manual_episode_mapping_required' }
  })
  const counts = new Map()
  for (const row of candidates) {
    if (row.status === 'browser_and_identity_review_required') counts.set(row.episode, (counts.get(row.episode) ?? 0) + 1)
  }
  for (const row of candidates) {
    if (counts.get(row.episode) > 1 && row.status === 'browser_and_identity_review_required') row.status = 'ambiguous_episode'
  }
  return { playlist, status: truncated ? 'truncated' : 'ok', candidates }
}

function startDay(start) {
  if (!positive(start?.year) || !positive(start?.month) || !positive(start?.day)) return undefined
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(Date.UTC(start.year, start.month - 1, start.day)).getUTCDay()]
}

function draftEntry(input, anime, episodes) {
  const released = episodes.filter(ep => ep.title && ep.airDate && ep.airDate <= today())
  const last = released.at(-1)
  const duration = episode => episode.runtime ? episode.runtime + ':00' : 'Unknown'
  return {
    id: input.id,
    title: anime.title?.english ?? anime.title?.romaji,
    nativeTitle: anime.title?.native ?? anime.title?.romaji,
    kind: 'anime', format: anime.format, status: { FINISHED: 'COMPLETED', RELEASING: 'AIRING' }[anime.status],
    releaseYear: anime.seasonYear ?? anime.startDate?.year, season: anime.season,
    rating: anime.averageScore ? (anime.averageScore / 10).toFixed(1) : undefined,
    qualityBadge: 'DIGITAL', subCount: 0, dubCount: 0, genres: anime.genres,
    studio: anime.studios?.nodes?.[0]?.name, synopsis: anime.description?.replace(/<[^>]+>/g, ''),
    accentGradient: 'from-[#122D38] via-[#0A1017] to-[#020509]',
    posterUrl: anime.coverImage?.large, bannerUrl: anime.bannerImage,
    videoSource: {
      providerName: 'YouTube · official source review pending', playbackMode: 'unavailable',
      directVideoUrl: '', youtubeEmbedUrl: '', hlsStreamDescriptor: '',
      sourcePage: 'https://www.youtube.com/channel/' + input.channelId,
    },
    airingDay: startDay(anime.startDate), airingTimeJst: 'See episode dates',
    trendingRank: Math.max(0, ...catalog.map(row => row.trendingRank)) + 1,
    latestRelease: last && { unitNumber: last.number, unitLabel: 'Episode ' + last.number,
      audio: 'SUB', releasedAgo: last.airDate, durationOrPages: duration(last) },
    episodes: episodes.filter(ep => ep.title).map(ep => ({ ...ep, duration: duration(ep) })),
  }
}

export async function buildAnimeDraft(raw, { youtube = createYouTubeVerifier(), getAnime = readAnime, getEpisodes = readTmdb } = {}) {
  const input = parseManifest(raw)
  const anime = await getAnime(input.anilistId)
  if (anime?.id !== input.anilistId || !['TV', 'ONA'].includes(anime.format)) throw new Error('unsupported_or_wrong_anilist_identity')
  const existingCatalogId = catalog.some(row => row.id === input.id)
  const alreadyMappedAs = Object.keys(currentMappings).filter(id => currentMappings[id].anilistId === input.anilistId)
  const mapping = { anilistId: anime.id, malId: anime.idMal ?? null, type: 'tv',
    tmdbId: input.tmdb?.id ?? null, tmdbSeason: input.tmdb?.season ?? null,
    first: input.tmdb?.first ?? null, last: input.tmdb?.last ?? null, offset: input.tmdb?.offset ?? 0,
    status: 'pending', useAniList: true,
    source: input.tmdb ? 'https://www.themoviedb.org/tv/' + input.tmdb.id + '/season/' + input.tmdb.season
      : 'https://anilist.co/anime/' + anime.id }
  const max = anime.episodes ?? (input.tmdb ? mapping.last + mapping.offset : 0)
  const tmdb = input.tmdb ? await getEpisodes(mapping) : { status: 'not_requested', episodes: [] }
  const sources = await readCandidates(input, max, youtube)
  const entry = draftEntry(input, anime, tmdb.episodes)
  let schema = 'valid_shape'
  try { validateCatalog([entry]) } catch (error) { schema = error.message }
  return { dryRun: true, publication: 'review_required', existingCatalogId, alreadyMappedAs, schema,
    sourceLanguageClaim: input.language.trim(), metadataStatus: tmdb.status,
    youtubeRequests: youtube.stats.calls, catalogDraft: entry, episodeMappingDraft: { [input.id]: mapping }, sources }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    if (process.argv.length !== 3) throw new Error('usage: node --env-file-if-exists=.env scripts/import-anime.js manifest.json')
    let input
    try { input = JSON.parse((await readFile(process.argv[2], 'utf8')).replace(/^\uFEFF/, '')) }
    catch { throw new Error('manifest_unreadable_or_invalid_json') }
    console.log(JSON.stringify(await buildAnimeDraft(input), null, 2))
  } catch (error) {
    const message = error?.message
    console.error(typeof message === 'string' && (/^[a-z][a-z_0-9]+$/.test(message) || message.startsWith('usage:'))
      ? message : 'import_failed')
    process.exitCode = 1
  }
}
