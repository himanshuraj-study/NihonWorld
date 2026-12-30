import test from 'node:test'
import assert from 'node:assert/strict'
import { handle } from '../../../supabase/functions/sensei/handler.ts'

async function run({ id = 'pilot', left = 0, key = 'mock', consent = true, action = 'ask', fail = false, question = 'Explain を' } = {}) {
  const calls = []
  const request = new Request('https://example.org', {
    method: 'POST', headers: { Authorization: 'Bearer mock-session' },
    body: JSON.stringify({ action, question, consent, owner: 'pilot' }),
  })
  const result = await handle(request, { base: 'https://example.org', anon: 'anon', pilot: 'pilot', key }, async (url, init) => {
    calls.push({url, init})
    if (url.endsWith('/user')) return Response.json({id, email_confirmed_at: 'today'})
    if (url.endsWith('/sensei_allowance')) return Response.json(left)
    if (fail) throw new Error('offline')
    return Response.json({ candidates: [{finishReason: 'STOP', content: {parts: [{text: 'Object marker'}]}}] })
  })
  return { calls, status: result.status, body: await result.json() }
}

test('private access comes from verified session, status costs nothing', async () => {
  assert.equal((await run({key:''})).calls.length, 0)
  const other = await run({id:'other'})
  assert.equal(other.body.enabled, false)
  assert.equal(other.calls.length, 1)
  const status = await run({action:'status'})
  assert.equal(status.body.enabled, true)
  assert.equal(status.calls.length, 1)
})
test('no reservation without consent and a bounded question', async () => {
  for (const args of [{consent:false}, {question:' '}, {question:'a'.repeat(501)}]) {
    const result = await run(args)
    assert.equal(result.status, 400)
    assert.equal(result.calls.length, 1)
  }
})
test('fifth accepted, sixth and invalid allowance blocked before Google', async () => {
  const fifth = await run()
  assert.equal(fifth.body.answer, 'Object marker')
  assert.equal(fifth.calls.length, 3)
  const google = fifth.calls[2].init
  assert.equal(google.headers.authorization, undefined)
  assert.deepEqual(JSON.parse(google.body).contents, [{role:'user', parts:[{text:'Explain を'}]}])
  assert.equal((await run({left:-1})).status, 429)
  for (const left of [-1, null, 5]) assert.equal((await run({left})).calls.length, 2)
  assert.equal((await run({fail:true})).status, 503)
})
