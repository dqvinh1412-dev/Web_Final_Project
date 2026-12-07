
export const channels = Object.freeze({
  aniOneVietnam: 'UC7HSkveUtUDfvHoqzAk4Qmg',
  museVietnam: 'UCott96qGP5ADmsB_yNQMvDA',
  gundamIntl: 'UCejtUitnpnf8Be-v5NuDSLw',
})

const videoId = /^[\w-]{11}$/
const playlistId = /^[\w-]{12,80}$/

export function parseDuration(value) {
  const m = typeof value === 'string' && /^P(?:(\d+)D)?T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(value)
  if (!m) return null
  const [d, h, min, s] = m.slice(1).map(part => Number(part ?? 0))
  const seconds = d * 86400 + h * 3600 + min * 60 + s
  return Number.isSafeInteger(seconds) && seconds > 0 ? seconds : null
}

export function playlistFromInput(input) {
  if (typeof input !== 'string') throw new Error('invalid_playlist')
  if (playlistId.test(input)) return input
  try {
    const url = new URL(input)
    const id = url.searchParams.get('list')
    if (url.origin === 'https://www.youtube.com' && url.pathname === '/playlist' && id && playlistId.test(id)) return id
  } catch { /* reject unsupported inputs */ }
  throw new Error('invalid_playlist')
}

function classifyError(status, details) {
  const reason = details?.error?.errors?.[0]?.reason
  if (status === 429 || ['quotaExceeded', 'dailyLimitExceeded', 'rateLimitExceeded', 'userRateLimitExceeded'].includes(reason)) return 'quota'
  const googleDetails = details?.error?.details
  const googleReason = Array.isArray(googleDetails) ? googleDetails.find(x => x?.reason)?.reason : undefined
  if (reason === 'keyInvalid' || googleReason === 'API_KEY_INVALID') return 'invalid_key'
  if (reason === 'accessNotConfigured' || googleReason === 'SERVICE_DISABLED') return 'api_disabled'
  if (status === 401 || status === 403) return 'api_restricted'
  return status >= 500 ? 'upstream_failure' : 'api_error'
}

export function createYouTubeVerifier({ key = process.env.YOUTUBE_API_KEY, request = fetch } = {}) {
  const stats = { calls: 0 }
  const memo = new Map()
  async function query(path, params) {
    if (!key?.trim()) throw new Error('missing_api_key')
    const url = 'https://www.googleapis.com/youtube/v3/' + path + '?' + new URLSearchParams(params)
    if (memo.has(url)) return memo.get(url)
    stats.calls++
    let response
    try {
      response = await request(url, { headers: { 'X-Goog-Api-Key': key.trim() }, signal: AbortSignal.timeout(8000) })
    } catch (error) {
      throw new Error(error?.name === 'TimeoutError' ? 'timeout' : 'network_failure')
    }
    let payload
    try { payload = await response.json() } catch {
      throw new Error(response.ok ? 'invalid_response' : classifyError(response.status))
    }
    if (!response.ok) throw new Error(classifyError(response.status, payload))
    if (!Array.isArray(payload?.items) || (payload.nextPageToken !== undefined && typeof payload.nextPageToken !== 'string')) {
      throw new Error('invalid_response')
    }
    memo.set(url, payload)
    return payload
  }
  function checkedIds(ids, pattern) {
    if (!Array.isArray(ids) || !ids.length || ids.length > 50 || ids.some(id => typeof id !== 'string' || !pattern.test(id))) {
      throw new Error('invalid_ids')
    }
    return [...new Set(ids)].join(',')
  }
  return {
    stats,
    async videos(ids) {
      return (await query('videos', { part: 'snippet,contentDetails,status', id: checkedIds(ids, videoId) })).items
    },
    async playlists(ids) {
      return (await query('playlists', { part: 'snippet,contentDetails,status', id: checkedIds(ids, playlistId) })).items
    },
    async playlistItems(input, { maxPages = 2 } = {}) {
      const id = playlistFromInput(input)
      if (!Number.isInteger(maxPages) || maxPages < 1 || maxPages > 3) throw new Error('invalid_page_limit')
      const rows = []
      let pageToken
      for (let i = 0; i < maxPages; i++) {
        const page = await query('playlistItems', {
          part: 'snippet,contentDetails', playlistId: id, maxResults: '50', ...(pageToken ? { pageToken } : {}),
        })
        rows.push(...page.items)
        pageToken = page.nextPageToken
        if (!pageToken) break
      }
      return { rows, truncated: Boolean(pageToken) }
    },
  }
}

export function assessOfficialVideo(video, expectedChannel) {
  const id = video?.id
  const channel = video?.snippet?.channelId
  const duration = parseDuration(video?.contentDetails?.duration)
  const status = video?.status
  const region = video?.contentDetails?.regionRestriction
  const regionValid = region === undefined || (region !== null && typeof region === 'object' && !Array.isArray(region) &&
    [region.allowed, region.blocked].every(list => list === undefined || (Array.isArray(list) && list.every(code => /^[A-Z]{2}$/.test(code)))))
  const vietnamAllowed = regionValid && (!region?.allowed || region.allowed.includes('VN')) && !region?.blocked?.includes('VN')
  const reasons = []
  if (!Object.values(channels).includes(expectedChannel) || channel !== expectedChannel) reasons.push('channel')
  if (!videoId.test(id ?? '') || typeof video?.snippet?.title !== 'string' || !regionValid) reasons.push('invalid_response')
  if (status?.privacyStatus !== 'public' || status?.uploadStatus !== 'processed') reasons.push('status')
  if (status?.embeddable !== true) reasons.push('embed')
  if (!vietnamAllowed) reasons.push('region')
  if (!duration || duration < 900 || duration > 3600) reasons.push('duration')
  return { id, channel, title: video?.snippet?.title, duration, privacy: status?.privacyStatus, upload: status?.uploadStatus,
    embeddable: status?.embeddable, vietnamAllowed, region: region === undefined ? 'not_reported' : 'reported',
    audioLanguage: video?.snippet?.defaultAudioLanguage, captionFlag: video?.contentDetails?.caption, reasons }
}

// Episode numbers must be explicit in the publisher's title, not inferred from playlist order.
export function labeledEpisode(title, seriesLabel, max) {
  if (typeof title !== 'string' || !seriesLabel || !title.toLowerCase().includes(seriesLabel.toLowerCase())) return null
  const matches = [...title.matchAll(/(?:^|[\s【〖》⟫])(?:#\s*|(?:tập|episode|ep\.?)\s+)(\d{1,3})(?=$|[\s:–\-【(\]])/giu)]
  const numbers = new Set(matches.map(m => Number(m[1])))
  const episode = [...numbers][0]
  return numbers.size === 1 && episode >= 1 && episode <= max ? episode : null
}
