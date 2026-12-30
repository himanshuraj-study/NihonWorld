import assert from 'node:assert/strict'
import test from 'node:test'
import { mistakeNotebook } from '../src/practice.ts'

test('notebook counts first attempts, restores later recalls and reopens repeated misses', () => {
  const lessonId = 'hiragana-vowels'
  const card = { lessonId, kana: 'あ', expected: 'a' }
  const first = { finishedAt: 1, answers: [{ ...card, submitted: 'i', correction: 'a' }] }
  const second = { finishedAt: 2, answers: [{ ...card, submitted: 'a' }] }
  const third = { finishedAt: 3, answers: [{ ...card, rating: 'Forgot', retryRating: 'Good' }] }
  assert.deepEqual(mistakeNotebook([first], []), [])
  assert.equal(mistakeNotebook([first], [lessonId])[0].recovered, false)
  assert.equal(mistakeNotebook([second, first], [lessonId])[0].recovered, true)
  assert.deepEqual(mistakeNotebook([third, first, second], [lessonId]), [
    { kana: 'あ', reading: 'a', submitted: undefined, misses: 2, lastMiss: 3, recovered: false },
  ])
})
