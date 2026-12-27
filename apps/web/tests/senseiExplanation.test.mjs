import test from 'node:test'
import assert from 'node:assert/strict'
import { mockSenseiExplanation, practiceExplanationContext } from '../src/senseiExplanation.ts'

const question = { lessonId: 'hiragana-k-row', kana: 'き', reading: 'ki', options: ['ki', 'sa'] }

test('mock explanation uses curriculum readings and requires affirmative consent', () => {
  const context = practiceExplanationContext(question, 'sa')
  assert.deepEqual(context, { kana: 'き', submitted: 'sa', correct: 'ki', submittedKana: ['さ'] })
  assert.equal(mockSenseiExplanation(context, false), undefined)
  const reply = mockSenseiExplanation(context, true)
  for (const text of [reply.english, reply.japanese]) {
    assert.match(text, /き.*ki.*sa.*さ/)
  }
})

test('context excludes correct answers, free text and mismatched curriculum items', () => {
  assert.equal(practiceExplanationContext(question, 'ki'), undefined)
  assert.equal(practiceExplanationContext(question, 'other'), undefined)
  assert.equal(practiceExplanationContext({ ...question, reading: 'ka' }, 'sa'), undefined)
  assert.equal(practiceExplanationContext({ ...question, lessonId: 'missing' }, 'sa'), undefined)
  assert.equal(practiceExplanationContext({ ...question, options: ['ki', 'unknown'] }, 'unknown'), undefined)
})
