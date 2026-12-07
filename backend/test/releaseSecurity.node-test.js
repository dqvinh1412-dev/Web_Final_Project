import { test } from 'node:test'
import assert from 'node:assert/strict'
import { requireAuth, signAccessToken } from '../src/middleware/auth.middleware.js'
import { requestPasswordReset, googleOAuthRedirect, loginUser, registerUser } from '../src/controllers/auth.controller.js'
import { createMediaComment, upsertWatchlistProgress } from '../src/controllers/catalog.controller.js'

function response() {
  return { statusCode: 200, status(code) { this.statusCode = code; return this }, json(payload) { this.payload = payload; return this } }
}

test('backend demo reset and OAuth return configuration errors without tokens or writes', () => {
  for (const handler of [requestPasswordReset, googleOAuthRedirect]) {
    const res = response()
    handler({}, res)
    assert.equal(res.statusCode, 503)
    assert.deepEqual(Object.keys(res.payload), ['message'])
  }
})

test('JWT requires an explicit strong key and preserves authenticated user identity', () => {
  const previous = process.env.JWT_SECRET
  const user = { id: 'local-test-user' }
  try {
    delete process.env.JWT_SECRET
    assert.throws(() => signAccessToken(user), /unavailable/i)
    process.env.JWT_SECRET = 'test-only-key-material-with-32-or-more-chars'
    const req = { headers: { authorization: 'Bearer ' + signAccessToken(user) } }
    let called = false
    requireAuth(req, response(), () => { called = true })
    assert.equal(called, true)
    assert.equal(req.auth.userId, user.id)
  } finally {
    if (previous === undefined) delete process.env.JWT_SECRET
    else process.env.JWT_SECRET = previous
  }
})

test('invalid payloads and unknown media cannot reach Prisma writes', async () => {
  const next = () => assert.fail('Unexpected write path')
  for (const [handler, body] of [[upsertWatchlistProgress, { progressPercent: 101 }], [createMediaComment, { content: ['invalid'] }]]) {
    const res = response()
    await handler({ params: { mediaId: 'oshi-no-ko-s2' }, body }, res, next)
    assert.equal(res.statusCode, 400)
    const missing = response()
    await handler({ params: { mediaId: 'unknown' }, body }, missing, next)
    assert.equal(missing.statusCode, 404)
  }
})

test('unconfigured login and registration return 503 before account lookup or creation', async t => {
  const previous = { JWT_SECRET: process.env.JWT_SECRET, DATABASE_URL: process.env.DATABASE_URL }
  process.env.JWT_SECRET = 'too-short'
  process.env.DATABASE_URL = 'postgresql://review@127.0.0.1:1/yumezone_test'
  t.after(() => {
    for (const [name, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[name]
      else process.env[name] = value
    }
  })
  const body = { fullName: 'Test Reviewer', email: 'review@example.test', password: 'fixture1password' }
  for (const handler of [loginUser, registerUser]) {
    const res = response()
    await handler({ body }, res, () => assert.fail('Authorization must fail before Prisma lookup'))
    assert.equal(res.statusCode, 503)
    assert.deepEqual(res.payload, { message: 'Authentication unavailable.' })
  }
})
