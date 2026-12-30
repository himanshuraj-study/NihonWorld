import assert from 'node:assert/strict'
import { test } from 'node:test'
import { POST } from '../../../api/sensei-explanation.ts'

test('Sensei validates consent and reserves quota before sending verified curriculum to OpenAI', async t => {
  const config = {
    VITE_SUPABASE_URL: 'https://example.supabase.co', VITE_SUPABASE_PUBLISHABLE_KEY: 'test-publishable',
    SUPABASE_SERVICE_ROLE_KEY: 'test-service', OPENAI_API_KEY: 'test-provider', SENSEI_LIVE_ENABLED: '1',
  }
  const originals = Object.fromEntries(Object.keys(config).map(key => [key, process.env[key]]))
  Object.assign(process.env, config)
  t.after(() => {
    for (const [key, value] of Object.entries(originals)) {
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }
  })

  const calls = []
  let allowance = -1
  let authStatus = 200
  const output = { english: 'あ is a. い is i.', japanese: '「あ」はaで、「い」はiです。' }
  let providerText = JSON.stringify(output)
  let providerUnavailable = false
  t.mock.method(globalThis, 'fetch', async (resource, options) => {
    const url = new URL(resource.toString())
    calls.push(url.pathname)
    if (url.pathname === '/auth/v1/user') return Response.json(
      authStatus === 200 ? { id: 'test-learner' } : { message: 'Invalid session' }, { status: authStatus },
    )
    if (url.pathname === '/rest/v1/rpc/reserve_sensei_explanation') return Response.json(allowance)
    assert.equal(url.href, 'https://api.openai.com/v1/responses')
    const body = JSON.parse(options.body)
    assert.equal(body.store, false)
    assert.deepEqual(JSON.parse(body.input), { kana: 'あ', submitted: 'i', correct: 'a', submittedKana: ['い'] })
    if (providerUnavailable) return Response.json({ error: 'Unavailable' }, { status: 503 })
    return Response.json({ status: 'completed', output: [{ type: 'message', content: [{ type: 'output_text', text: providerText }] }] })
  })

  const call = (fields = {}, authorized = true) => POST(new Request('https://nihonworld.example/api/sensei-explanation', {
    method: 'POST', headers: authorized ? { Authorization: 'Bearer test-session' } : {},
    body: JSON.stringify({ version: 1, requestId: '00000000-0000-4000-8000-000000000001',
      lessonId: 'hiragana-vowels', kana: 'あ', submitted: 'i', consent: true, ...fields }),
  }))
  assert.equal((await call({}, false)).status, 401)
  assert.equal((await call({ consent: false })).status, 400)
  assert.equal((await call({ submitted: 'a' })).status, 400)
  assert.equal((await call({ version: 0 })).status, 400)
  assert.equal((await call({ requestId: 'invalid' })).status, 400)
  process.env.SENSEI_LIVE_ENABLED = '0'
  assert.equal((await call()).status, 503)
  process.env.SENSEI_LIVE_ENABLED = '1'
  assert.deepEqual(calls, [])
  authStatus = 401
  assert.equal((await call()).status, 401)
  assert.deepEqual(calls, ['/auth/v1/user'])
  authStatus = 200
  for (const [reservation, status] of [[-1, 429], [-2, 409], [-3, 429]]) {
    calls.length = 0
    allowance = reservation
    assert.equal((await call()).status, status)
    assert.deepEqual(calls, ['/auth/v1/user', '/rest/v1/rpc/reserve_sensei_explanation'])
  }
  calls.length = 0
  allowance = 4
  const response = await call()
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), output)
  assert.deepEqual(calls, ['/auth/v1/user', '/rest/v1/rpc/reserve_sensei_explanation', '/v1/responses'])

  calls.length = 0
  providerText = JSON.stringify({ english: output.english })
  assert.equal((await call()).status, 502)
  assert.deepEqual(calls, ['/auth/v1/user', '/rest/v1/rpc/reserve_sensei_explanation', '/v1/responses'])

  calls.length = 0
  providerUnavailable = true
  assert.equal((await call()).status, 502)
  assert.deepEqual(calls, ['/auth/v1/user', '/rest/v1/rpc/reserve_sensei_explanation', '/v1/responses'])
})
