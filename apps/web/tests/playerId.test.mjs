import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parsePlayerId } from '../src/playerId.ts'

test('player lookup accepts a full ID pasted with whitespace or uppercase characters', () => {
  assert.equal(parsePlayerId('  8951823F-B2DF-4A56-9BF1-4BFECA73B87D\n'), '8951823f-b2df-4a56-9bf1-4bfeca73b87d')
})

test('player lookup rejects empty, partial, malformed and name or email searches', () => {
  for (const value of ['', '8951823f', 'Learner', 'test@example.com', '8951823f-b2df-4a56-9bf1-4bfeca73b87g']) {
    assert.equal(parsePlayerId(value), null)
  }
})
