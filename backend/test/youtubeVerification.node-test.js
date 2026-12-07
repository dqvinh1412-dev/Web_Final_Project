import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { assessOfficialVideo, channels, createYouTubeVerifier, labeledEpisode, parseDuration, playlistFromInput } from '../src/services/youtubeVerification.js'
import { buildAnimeDraft } from '../scripts/import-anime.js'

const channelId = channels.aniOneVietnam
const playlist = 'PLC_oOtMNIi_0'
const seriesLabel = 'Pháp Sư Cường Hóa'
const id = 'NRs4DdeEDFQ'
function video(id, title, regionRestriction = { allowed: ['VN'] }) {
  return { id, snippet: { title, channelId }, contentDetails: { duration: 'PT24M1S', regionRestriction },
    status: { uploadStatus: 'processed', privacyStatus: 'public', embeddable: true } }
}
const ok = payload => new Response(JSON.stringify(payload), { status: 200 })

test('official verification checks status, channel identity, valid duration and VN independently', () => {
  assert.equal(parseDuration('PT24M1S'), 1441)
  assert.equal(parseDuration('PT1H2M3S'), 3723)
  assert.equal(parseDuration('PT0S'), null)
  assert.equal(parseDuration('24:01'), null)
  assert.deepEqual(assessOfficialVideo(video(id, 'Title'), channelId).reasons, [])
  assert.deepEqual(assessOfficialVideo(video(id, 'Title', { blocked: ['VN'] }), channelId).reasons, ['region'])
  assert.deepEqual(assessOfficialVideo(video(id, 'Title', { allowed: [] }), channelId).reasons, ['region'])
  assert.deepEqual(assessOfficialVideo(video(id, 'Title', { allowed: 'VN' }), channelId).reasons, ['invalid_response', 'region'])
  const rejected = video(id, 'Title')
  rejected.status.embeddable = false
  rejected.status.privacyStatus = 'private'
  rejected.contentDetails.duration = 'PT30S'
  assert.deepEqual(assessOfficialVideo(rejected, 'UCunknown').reasons, ['channel', 'status', 'embed', 'duration'])
})

test('episode labeling requires matching series and an explicit unambiguous episode number', () => {
  assert.equal(labeledEpisode('《Pháp Sư Cường Hóa⟫ #3 - Vietsub', seriesLabel, 12), 3)
  assert.equal(labeledEpisode('Pháp Sư Cường Hóa · Tập 9 - Vietsub', seriesLabel, 12), 9)
  for (const name of ['Pháp Sư Cường Hóa 3', 'Other anime #3', 'Pháp Sư Cường Hóa #13', 'Pháp Sư Cường Hóa #3 / Tập 4']) {
    assert.equal(labeledEpisode(name, seriesLabel, 12), null)
  }
  assert.equal(playlistFromInput('https://www.youtube.com/playlist?list=' + playlist), playlist)
  assert.throws(() => playlistFromInput('https://example.test/playlist?list=' + playlist), /invalid_playlist/)
})

test('provider batches, memoizes, bounds pagination and uses the key only in the header', async () => {
  const seen = []
  const api = createYouTubeVerifier({ key: 'fixture-key', request: async (address, options) => {
    const url = new URL(address)
    assert.equal(options.headers['X-Goog-Api-Key'], 'fixture-key')
    assert.ok(options.signal)
    assert.equal(url.searchParams.has('key'), false)
    seen.push(url)
    return ok({ items: [{}], nextPageToken: 'next' })
  } })
  await api.videos([id, 'QvEMJRF4ZHk', id])
  await api.videos([id, 'QvEMJRF4ZHk'])
  const result = await api.playlistItems(playlist, { maxPages: 2 })
  assert.equal(api.stats.calls, 3)
  assert.equal(seen[0].searchParams.get('id'), id + ',QvEMJRF4ZHk')
  assert.equal(seen[2].searchParams.get('pageToken'), 'next')
  assert.equal(result.truncated, true)
  assert.equal(result.rows.length, 2)
  await assert.rejects(api.playlistItems(playlist, { maxPages: 4 }), /invalid_page_limit/)
})

test('provider returns bounded, sanitized categories for key, quota, network and invalid response', async () => {
  const request = () => assert.fail('upstream called without a key')
  await assert.rejects(createYouTubeVerifier({ key: '', request }).videos([id]), /^Error: missing_api_key$/)
  for (const [status, payload, category] of [
    [403, { error: { errors: [{ reason: 'quotaExceeded' }], message: 'credential text' } }, 'quota'],
    [400, { error: { details: [{ reason: 'API_KEY_INVALID' }] } }, 'invalid_key'],
    [403, { error: { errors: [{ reason: 'accessNotConfigured' }] } }, 'api_disabled'],
    [403, { error: { details: {} } }, 'api_restricted'],
    [200, { items: {}, nextPageToken: 12 }, 'invalid_response'],
  ]) {
    const api = createYouTubeVerifier({ key: 'fixture', request: async () => new Response(JSON.stringify(payload), { status }) })
    await assert.rejects(api.videos([id]), { message: category })
  }
  const broken = createYouTubeVerifier({ key: 'fixture', request: async () => { throw new Error('sensitive URL') } })
  await assert.rejects(broken.videos([id]), { message: 'network_failure' })
})

test('import produces a review-only draft and never modifies canonical data', async () => {
  const locations = ['catalog.json', 'episodeMappings.json'].map(file => new URL('../src/media/' + file, import.meta.url))
  const before = await Promise.all(locations.map(location => readFile(location, 'utf8')))
  const input = { id: 'laid-off-cheat-mage', anilistId: 207329,
    tmdb: { id: 313346, season: 1, first: 1, last: 12, offset: 0 },
    channelId, playlist, seriesLabel, language: 'Vietsub' }
  const list = [id, 'QvEMJRF4ZHk', 'At6cHWmup3o', '9isbRbLD2GE']
  const records = [video(id, seriesLabel + ' #3'), video(list[1], seriesLabel + ' #3'),
    video(list[2], seriesLabel + ' Extra'), video(list[3], seriesLabel + ' #2', { blocked: ['VN'] })]
  const adapters = { youtube: { stats: { calls: 0 },
    videos: async () => records,
    playlistItems: async () => ({ rows: list.map(videoId => ({ contentDetails: { videoId } })), truncated: false }),
    playlists: async () => [{ id: playlist, snippet: { channelId, title: seriesLabel }, status: { privacyStatus: 'public' } }],
  }, getAnime: async () => ({ id: 207329, idMal: 63431, episodes: 12, format: 'TV', status: 'FINISHED',
    title: { english: 'Test title', native: 'Fixture' }, season: 'FALL', seasonYear: 2025,
    startDate: { year: 2025, month: 10, day: 6 }, averageScore: 71, genres: ['Fantasy'],
    studios: { nodes: [{ name: 'Fixture studio' }] }, description: 'Test synopsis.',
    coverImage: { large: 'https://example.test/poster' }, bannerImage: 'https://example.test/banner' }),
  getEpisodes: async () => ({ status: 'fixture', episodes: [{ number: 1, title: 'First', airDate: '2025-10-06', runtime: 24 }] }) }
  const draft = await buildAnimeDraft(input, adapters)
  assert.equal(draft.existingCatalogId, true)
  assert.equal(draft.schema, 'valid_shape')
  assert.equal(draft.publication, 'review_required')
  assert.equal(draft.episodeMappingDraft[input.id].status, 'pending')
  assert.deepEqual(draft.sources.candidates.map(row => row.status),
    ['ambiguous_episode', 'ambiguous_episode', 'manual_episode_mapping_required', 'blocked'])
  assert.equal(draft.catalogDraft.videoSource.playbackMode, 'unavailable')
  assert.equal('youtubeEmbedUrl' in draft.catalogDraft.episodes[0], false)
  assert.deepEqual(await Promise.all(locations.map(location => readFile(location, 'utf8'))), before)
})
