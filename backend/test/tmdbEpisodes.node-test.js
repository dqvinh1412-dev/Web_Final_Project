import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createEpisodeMetadataService, loadTmdbEpisodes } from '../src/services/tmdbEpisodes.js'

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

test('live-verified season and arc mappings keep existing route numbers', async () => {
  for (const [id, show, season, first, last] of [
    ['solo-leveling-s2', 127532, 1, 13, 25],
    ['jujutsu-kaisen-shibuya', 95479, 1, 30, 47],
    ['one-piece-egghead', 37854, 22, 1089, 1155],
    ['dandadan-overture', 240411, 1, 1, 12],
    ['laid-off-cheat-mage', 313346, 1, 1, 12],
    ['gundam-unicorn-re0096', 67524, 1, 1, 22],
  ]) {
    const result = await loadTmdbEpisodes(id, { token: 'fixture', request: async url => {
      assert.ok(url.endsWith(`/tv/${show}/season/${season}?language=en-US`))
      return Response.json({ season_number: season, episodes: [first - 1, first, last, last + 1]
        .map(episode_number => ({ show_id: show, season_number: season, episode_number })) })
    } })
    assert.deepEqual(result.episodes.map(row => row.number), [first, last])
  }
})

test('missing token, pending mapping and unknown ID never fetch upstream', async () => {
  let called = 0
  const request = () => { called++ }
  assert.equal((await loadTmdbEpisodes('oshi-no-ko-s2', { token: '', request })).status, 'unconfigured')
  for (const id of ['morevna-demo', 'kaiju-no-8', 'attack-on-titan-final', 'https://example.com']) {
    assert.equal((await loadTmdbEpisodes(id, { token: 'fixture', request })).status, 'unmapped')
  }
  assert.equal(called, 0)
})

test('coalesces calls, returns a bounded normalized response and backs off on quota errors', async () => {
  let time = 0
  let hits = 0
  let fail = false
  const secret = 'fixture-token'
  const service = createEpisodeMetadataService({
    now: () => time,
    load: id => loadTmdbEpisodes(id, { token: secret, request: async (url, init) => {
      hits++
      assert.match(url, /^https:\/\/api\.themoviedb\.org\//)
      assert.equal(init.headers.Authorization, 'Bearer ' + secret)
      if (fail) return new Response(null, { status: 429 })
      return Response.json({ season_number: 1, episodes: [
        { season_number: 1, episode_number: 12, name: 'Tokyo Blade', private_field: secret },
      ] })
    } }),
  })
  const [first, second] = await Promise.all([service('oshi-no-ko-s2'), service('oshi-no-ko-s2')])
  assert.equal(first, second)
  assert.equal(hits, 1)
  assert.equal(JSON.stringify(first).includes(secret), false)
  assert.equal((await service('oshi-no-ko-s2')).status, 'ok')
  time = 60_001
  fail = true
  assert.equal((await service('oshi-no-ko-s2')).status, 'limited')
  assert.equal((await service('chainsaw-man-reze')).status, 'limited')
  assert.equal(hits, 2)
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
  assert.equal((await loadTmdbEpisodes('oshi-no-ko-s2', { token: 'fixture', request })).status, 'timeout')
})

test('Retry-After delays upstream calls across titles and stays out of the public contract', async () => {
  let time = 0
  let requests = 0
  const service = createEpisodeMetadataService({
    now: () => time,
    load: id => loadTmdbEpisodes(id, { token: 'fixture', request: async () => {
      requests++
      return new Response(null, { status: 429, headers: { 'Retry-After': '120' } })
    } }),
  })
  assert.deepEqual(await service('oshi-no-ko-s2'), { status: 'limited' })
  time = 31_000
  assert.equal((await service('chainsaw-man-reze')).status, 'limited')
  assert.equal(requests, 1)
  time = 121_000
  await service('chainsaw-man-reze')
  assert.equal(requests, 2)
})
