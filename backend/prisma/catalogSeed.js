const requiredText = ['title', 'nativeTitle', 'rating', 'qualityBadge', 'studio', 'synopsis',
  'accentGradient', 'posterUrl', 'bannerUrl', 'airingTimeJst']
const statuses = ['AIRING', 'COMPLETED', 'RELEASING']
const seasons = ['WINTER', 'SPRING', 'SUMMER', 'FALL']
const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const embed = /^https:\/\/www\.youtube\.com\/embed\/[A-Za-z0-9_-]{11}$/
const direct = /^https:\/\/(?:archive\.org\/download\/TheBeautifulQueenMaryaMorevnaDemo\/[\w.-]+\.mp4|commons\.wikimedia\.org\/wiki\/Special:FilePath\/[^/?#]+\.webm)$/
const provenance = /^https:\/\/(?:morevnaproject\.org\/|commons\.wikimedia\.org\/wiki\/File:)/
const nonempty = value => typeof value === 'string' && value.trim().length > 0
const positive = value => Number.isInteger(value) && value > 0
const record = value => value && typeof value === 'object' && !Array.isArray(value)

function assert(condition, message) {
  if (!condition) throw new Error(message)
}

function validFullSource(value) {
  const hasDirect = typeof value.directVideoUrl === 'string' && direct.test(value.directVideoUrl)
  const hasEmbed = typeof value.youtubeEmbedUrl === 'string' && embed.test(value.youtubeEmbedUrl)
  return hasDirect !== hasEmbed &&
    (!value.directVideoUrl || hasDirect) && (!value.youtubeEmbedUrl || hasEmbed) &&
    nonempty(value.attribution) && nonempty(value.licenseName) &&
    typeof value.sourcePage === 'string' && provenance.test(value.sourcePage)
}

export function validateCatalog(items) {
  assert(Array.isArray(items) && items.length > 0, 'Catalog must contain at least one title.')
  const ids = new Set()
  for (const [index, item] of items.entries()) {
    const label = `Catalog row ${index + 1}`
    assert(record(item) && typeof item.id === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.id), `${label}: invalid id.`)
    assert(!ids.has(item.id), `${label}: duplicate id.`)
    ids.add(item.id)

    for (const field of requiredText) assert(nonempty(item[field]), `${label}: missing ${field}.`)
    assert(item.kind === 'anime' && ['TV', 'MOVIE', 'ONA'].includes(item.format) ||
      item.kind === 'manga' && ['MANGA', 'MANHWA'].includes(item.format), `${label}: invalid kind/format.`)
    assert(statuses.includes(item.status) && seasons.includes(item.season) && weekdays.includes(item.airingDay),
      `${label}: invalid status, season or airing day.`)
    for (const field of ['releaseYear', 'trendingRank']) assert(positive(item[field]), `${label}: invalid ${field}.`)
    for (const field of ['subCount', 'dubCount']) assert(Number.isInteger(item[field]) && item[field] >= 0, `${label}: invalid ${field}.`)
    assert(Array.isArray(item.genres) && item.genres.length > 0 && item.genres.every(nonempty), `${label}: invalid genres.`)
    const latest = item.latestRelease
    assert(record(latest) && positive(latest.unitNumber) && ['SUB', 'DUB', 'MANGA'].includes(latest.audio) &&
      ['unitLabel', 'releasedAgo', 'durationOrPages'].every(field => nonempty(latest[field])), `${label}: invalid latest release.`)

    const source = item.videoSource
    assert(record(source) && nonempty(source.providerName) && source.hlsStreamDescriptor === '' &&
      typeof source.youtubeEmbedUrl === 'string' && typeof source.directVideoUrl === 'string' &&
      !Object.hasOwn(source, 'trailerSearchUrl'), `${label}: invalid playback source.`)
    const openCollection = item.id === 'morevna-demo' && item.kind === 'anime'
    if (openCollection) {
      assert(source.playbackMode === 'full' && validFullSource(source), `${label}: invalid full collection source.`)
    } else if (item.kind === 'anime' && source.playbackMode === 'trailer') {
      assert(source.directVideoUrl === '' && embed.test(source.youtubeEmbedUrl) &&
        source.sourcePage === 'https://www.youtube.com/watch?v=' + source.youtubeEmbedUrl.split('/').at(-1), `${label}: invalid trailer.`)
    } else {
      assert((!source.playbackMode || source.playbackMode === 'unavailable') && !source.directVideoUrl && !source.youtubeEmbedUrl,
        `${label}: unsupported playback mode.`)
    }
    assert(Array.isArray(item.episodes) && item.episodes.length > 0, `${label}: missing episodes.`)
    const units = new Set()
    for (const ep of item.episodes) {
      assert(record(ep) && nonempty(ep.title) && nonempty(ep.duration) && positive(ep.number) && !units.has(ep.number),
        `${label}: invalid or duplicate episode.`)
      units.add(ep.number)
      const youtubeEpisode = item.kind === 'anime' && typeof ep.youtubeEmbedUrl === 'string' &&
        embed.test(ep.youtubeEmbedUrl) &&
        ep.sourcePage === 'https://www.youtube.com/watch?v=' + ep.youtubeEmbedUrl.split('/').at(-1) &&
        nonempty(ep.attribution) && ep.licenseName === 'Official YouTube embed'
      assert(!Object.hasOwn(ep, 'hlsStreamDescriptor') && (openCollection ? validFullSource(ep) :
        !Object.hasOwn(ep, 'directVideoUrl') && (!Object.hasOwn(ep, 'youtubeEmbedUrl') || youtubeEpisode)), `${label}: invalid episode source.`)
    }
    if (item.mangaPages !== undefined) {
      assert(item.kind === 'manga' && Array.isArray(item.mangaPages) && item.mangaPages.every(page =>
        record(page) && positive(page.pageNumber) && ['caption', 'dialogue', 'panelTone'].every(key => nonempty(page[key]))),
      `${label}: invalid manga pages.`)
    }
    assert(item.isSpotlight === undefined || typeof item.isSpotlight === 'boolean', `${label}: invalid spotlight flag.`)
    assert(item.spotlightRank == null || positive(item.spotlightRank), `${label}: invalid spotlight rank.`)
    assert(item.spotlightLabel == null || nonempty(item.spotlightLabel), `${label}: invalid spotlight label.`)
  }
  return items.length
}

export function requireLocalTestDatabase(value) {
  let url
  try { url = new URL(value) } catch { throw new Error('Set DATABASE_URL to the approved local test database.') }
  assert(['postgresql:', 'postgres:'].includes(url.protocol) &&
    ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) &&
    url.pathname === '/yumezone_test' && !url.search && !url.hash,
  'Seed writes require a loopback PostgreSQL database named yumezone_test without URL options.')
}

export async function seedCatalog(items, prisma, dbNull) {
  validateCatalog(items)
  await prisma.$transaction(async tx => {
    for (const item of items) {
      const data = {
        id: item.id,
        ...Object.fromEntries(requiredText.map(key => [key, item[key]])),
        kind: item.kind, format: item.format, status: item.status, season: item.season,
        releaseYear: item.releaseYear, subCount: item.subCount, dubCount: item.dubCount,
        genres: item.genres, videoSource: item.videoSource,
        airingDay: item.airingDay, trendingRank: item.trendingRank,
        isSpotlight: item.isSpotlight ?? false, spotlightRank: item.spotlightRank ?? null,
        spotlightLabel: item.spotlightLabel ?? null, latestRelease: item.latestRelease,
        episodes: item.episodes, mangaPages: item.mangaPages ?? dbNull,
      }
      await tx.mediaCatalog.upsert({ where: { id: item.id }, create: data, update: data })
    }
  })
}
