import assert from 'node:assert/strict'
import { test } from 'node:test'
import { accountDisplayName, accountHome, applyAccountSession } from '../src/accountSession.ts'

const checking = { session: undefined, awaitingCallback: false, recoveryOwner: null }
const session = { user: { id: 'learner', user_metadata: { display_name: 'Learner Name' } } }

test('the app waits for session restoration and opens the account automatically after sign-in or reload', () => {
  assert.deepEqual(accountHome(checking), { kind: 'checking' })
  const restored = applyAccountSession(checking, 'INITIAL_SESSION', session)
  assert.deepEqual(accountHome(restored), { kind: 'account', user: session.user })
  const signedOut = applyAccountSession(restored, 'SIGNED_OUT', null)
  assert.deepEqual(accountHome(signedOut), { kind: 'guest' })
  assert.deepEqual(accountHome(applyAccountSession(signedOut, 'SIGNED_IN', session)), accountHome(restored))
})

test('an email callback waits for the recovery or normal sign-in event before opening an account', () => {
  const pending = applyAccountSession({ ...checking, awaitingCallback: true }, 'INITIAL_SESSION', session)
  assert.deepEqual(accountHome(pending), { kind: 'checking' })
  assert.equal(accountHome(applyAccountSession(pending, 'SIGNED_IN', session)).kind, 'account')
  const recovery = applyAccountSession(pending, 'PASSWORD_RECOVERY', session)
  assert.deepEqual(accountHome(recovery), { kind: 'recovery', owner: 'learner' })
  const closed = applyAccountSession(recovery, 'SIGNED_OUT', null)
  assert.deepEqual(accountHome({ ...closed, recoveryOwner: null }), { kind: 'guest' })
})

test('the saved profile name takes priority over signup metadata and the default', () => {
  assert.equal(accountDisplayName('Saved Name', 'Signup Name'), 'Saved Name')
  assert.equal(accountDisplayName('', ' Signup Name '), 'Signup Name')
  assert.equal(accountDisplayName(undefined, { unexpected: true }), 'Learner profile')
})
