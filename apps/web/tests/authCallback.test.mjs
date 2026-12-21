import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readAuthCallback, recoveryPasswordError } from '../src/authCallback.ts'

test('recognizes PKCE callbacks and errors from either part of the redirect', () => {
  assert.equal(readAuthCallback(new URL('https://example.com/?code=sample')), 'code')
  assert.equal(readAuthCallback(new URL('https://example.com/#error_code=otp_expired')), 'error')
  assert.equal(readAuthCallback(new URL('https://example.com/?code=sample&error=access_denied')), 'error')
  assert.equal(readAuthCallback(new URL('https://example.com/?recovery=true')), 'none')
})

test('requires a matching password and enforces the byte limit', () => {
  assert.match(recoveryPasswordError('exampleA9', 'exampleB9'), /match/)
  assert.match(recoveryPasswordError('short', 'short'), /8 characters/)
  assert.match(recoveryPasswordError('あ'.repeat(25), 'あ'.repeat(25)), /72 bytes/)
  assert.equal(recoveryPasswordError('あ'.repeat(24), 'あ'.repeat(24)), '')
})
