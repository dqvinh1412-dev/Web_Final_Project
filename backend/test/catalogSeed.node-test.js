import { test } from 'node:test'
import assert from 'node:assert/strict'
import { catalog, filterCatalog, findCatalogItem } from '../src/media/catalog.js'
import { requireLocalTestDatabase, seedCatalog, validateCatalog } from '../prisma/catalogSeed.js'

test('shared catalog validates 22 stable IDs and supports current catalog filters', () => {
  assert.equal(validateCatalog(catalog), 22)
  assert.equal(new Set(catalog.map(row => row.id)).size, 22)
  assert.equal(findCatalogItem('dandadan-overture').releaseYear, 2024)
  assert.equal(findCatalogItem('morevna-demo').episodes.length, 5)
  assert.equal(findCatalogItem('__proto__'), undefined)
  assert.deepEqual(filterCatalog({ kind: 'anime', q: 'Reze Arc' }).map(row => row.id), ['chainsaw-man-reze'])
  assert.equal(filterCatalog({ kind: 'manga' }).length, 4)
})

test('rejects malformed catalog, duplicate IDs, missing fields and invalid stream sources before transaction', async () => {
  const altered = patch => [catalog[0], { ...catalog[1], ...patch }]
  const invalid = [
    [null, /catalog/i],
    [[catalog[0], catalog[0]], /duplicate id/i],
    [altered({ title: '' }), /missing title/i],
    [altered({ kind: 'video' }), /kind\/format/i],
    [altered({ episodes: [catalog[1].episodes[0], catalog[1].episodes[0]] }), /duplicate episode/i],
    [altered({ videoSource: { ...catalog[1].videoSource, directVideoUrl: 'https://example.test/sample.mp4' } }), /invalid trailer/i],
    [altered({ videoSource: { ...catalog[1].videoSource, youtubeEmbedUrl: 'https://www.youtube.com/embed?listType=search' } }), /invalid trailer/i],
    [altered({ videoSource: { ...catalog[1].videoSource, hlsStreamDescriptor: 'https://example.test/master.m3u8' } }), /invalid playback source/i],
  ]
  for (const [items, message] of invalid) {
    let calls = 0
    await assert.rejects(seedCatalog(items, { $transaction: async () => { calls++ } }), message)
    assert.equal(calls, 0)
  }
})

test('guards against production, wrong database name and redirected URL options', () => {
  for (const url of [undefined, 'postgresql://fake.neon.tech/yumezone_test',
    'postgresql://localhost/production', 'postgresql://localhost/yumezone_test?host=remote']) {
    assert.throws(() => requireLocalTestDatabase(url))
  }
  assert.doesNotThrow(() => requireLocalTestDatabase('postgresql://127.0.0.1:5432/yumezone_test'))
})

test('mock transaction rolls back on failure and seeds repeatedly by stable ID', async () => {
  let committed = new Map()
  let fail = true
  const prisma = { $transaction: async callback => {
    const draft = new Map(committed)
    await callback({ mediaCatalog: { upsert: async ({ where, create, update }) => {
      if (fail && where.id === catalog[1].id) throw new Error('fixture write failed')
      draft.set(where.id, draft.has(where.id) ? update : create)
    } } })
    committed = draft
  } }
  await assert.rejects(seedCatalog(catalog, prisma, null), /fixture write failed/)
  assert.equal(committed.size, 0)
  fail = false
  await seedCatalog(catalog, prisma, null)
  await seedCatalog(catalog, prisma, null)
  assert.deepEqual([...committed.keys()], catalog.map(row => row.id))
  assert.equal(committed.get('oshi-no-ko-s2').videoSource.playbackMode, 'trailer')
})
