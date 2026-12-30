import assert from 'node:assert/strict'
import test from 'node:test'
import { accuracy, practiceAnalytics } from '../src/practiceAnalytics.ts'

test('analytics weights first tries across local weeks and excludes self-ratings and locked kana', () => {
  const hit = { kana: 'あ', expected: 'a', submitted: 'a' }
  const miss = { kana: 'い', expected: 'i', submitted: 'a', correction: 'i' }
  const history = [
    { activityDay: 20, answers: [hit, miss, { kana: 'か', expected: 'ka', submitted: 'ka' }] },
    { activityDay: 14, answers: [hit] },
    { activityDay: 13, answers: [miss] },
    { activityDay: 7, answers: [hit] },
    { activityDay: 6, answers: [miss] },
    { activityDay: 20, answers: [{ ...hit, rating: 'Good' }] },
  ]
  const result = practiceAnalytics(history, ['hiragana-vowels'], 20)
  assert.equal(accuracy(result.overall), 50)
  assert.equal(accuracy(result.current), 67)
  assert.equal(accuracy(result.previous), 50)
  assert.equal(accuracy(result.days[1]), undefined)
  assert.equal(accuracy(result.days[6]), 50)
  assert.deepEqual(result.weakest.map(item => item.kana), ['い'])
  assert.deepEqual(result.strongest.map(item => item.kana), ['あ'])
})
