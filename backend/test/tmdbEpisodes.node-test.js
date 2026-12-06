import { test } from 'node:test'
import assert from 'node:assert/strict'
import { loadTmdbEpisodes } from '../src/services/tmdbEpisodes.js'

test('Oshi no Ko season 2 maps TMDB season 1 episodes 12–24 to YumeZone 1–13', async () => {
  const request = async url => {
    assert.match(url, /\/tv\/203737\/season\/1\?language=en-US$/)
    const episodes = [11, 12, 24, 25].map(n => ({ episode_number: n, season_number: 1,
      show_id: 203737, name: 'Fixture ' + n, still_path: '/fixture.jpg', runtime: 24 }))
    episodes.push({ episode_number: 13, season_number: 2, show_id: 203737 })
    episodes.push({ episode_number: 14, season_number: 1, show_id: 99 })
    return Response.json({ season_number: 1, episodes })
  }
  const result = await loadTmdbEpisodes('oshi-no-ko-s2', { token: 'fixture', request })
  assert.equal(result.status, 'ok')
  assert.deepEqual(result.episodes.map(row => row.number), [1, 13])
  assert.equal(result.episodes[0].runtime, 24)
  assert.match(result.episodes[0].stillUrl, /^https:\/\/image.tmdb.org\//)
})

test('movie uses movie details and returns no list', async () => {
  const result = await loadTmdbEpisodes('chainsaw-man-reze', { token: 'fixture', request: async url => {
    assert.match(url, /\/movie\/1218925\?/)
    return Response.json({ id: 1218925, title: 'Fixture', runtime: 100 })
  } })
  assert.equal(result.movie.runtime, 100)
  assert.equal(result.episodes, undefined)
})

test('missing token, pending mapping and unknown ID never fetch upstream', async () => {
  let called = 0
  const request = () => { called++ }
  assert.equal((await loadTmdbEpisodes('oshi-no-ko-s2', { token: '', request })).status, 'unconfigured')
  for (const id of ['morevna-demo', 'one-piece-egghead', 'dandadan-overture', 'https://example.com']) {
    assert.equal((await loadTmdbEpisodes(id, { token: 'fixture', request })).status, 'unmapped')
  }
  assert.equal(called, 0)
})

test('empty, wrong season, limit, unauthorized and timeout responses are recoverable', async () => {
  for (const [response, status] of [
    [Response.json({ season_number: 1, episodes: [] }), 'empty'],
    [Response.json({ season_number: 2, episodes: [] }), 'empty'],
    [new Response(null, { status: 429 }), 'limited'],
    [new Response(null, { status: 401 }), 'unauthorized'],
  ]) {
    assert.equal((await loadTmdbEpisodes('oshi-no-ko-s2', { token: 'fixture', request: async () => response })).status, status)
  }
  const request = async (_url, init) => {
    assert.ok(init.signal instanceof AbortSignal)
    throw new DOMException('Timed out', 'TimeoutError')
  }
  assert.equal((await loadTmdbEpisodes('oshi-no-ko-s2', { token: 'fixture', request })).status, 'unavailable')
})
