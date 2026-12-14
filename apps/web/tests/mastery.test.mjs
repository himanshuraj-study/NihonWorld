import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mastery } from '../src/mastery.ts'

test('mastery requires three skills over two days and resets after consecutive misses', () => {
  const history = []
  function attempt(mode, day, submitted = 'a') {
    history.push({ mode, activityDay: day, finishedAt: history.length,
      answers: [{ kana: 'あ', expected: 'a', submitted, correction: 'a' }] })
    return mastery(history).get('あ').mastered
  }
  attempt('mixed', 1)
  attempt('typing', 1)
  assert.equal(attempt('listening', 1), false)
  assert.equal(attempt('cards', 2), false)
  assert.equal(attempt('matching', 2), true)
  assert.equal(attempt('mixed', 2, 'i'), true)
  attempt('typing', 2)
  assert.equal(attempt('mixed', 3, 'i'), true)
  assert.equal(attempt('typing', 3, 'i'), false)
  assert.equal(attempt('typing', 4), false)
})
