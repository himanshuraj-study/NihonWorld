import test from 'node:test'
import assert from 'node:assert/strict'
import { localSenseiExplanation, practiceExplanationContext } from '../src/senseiExplanation.ts'

const question = { lessonId: 'hiragana-k-row', kana: 'き', reading: 'ki', options: ['ki', 'sa'] }

test('local explanation compares curriculum readings in both languages', () => {
  const context = practiceExplanationContext(question, 'sa')
  assert.deepEqual(context, { kana: 'き', submitted: 'sa', correct: 'ki', submittedKana: ['さ'] })
  const reply = localSenseiExplanation(context)
  for (const text of [reply.english, reply.japanese]) {
    assert.match(text, /き.*ki.*sa.*さ/)
  }
})

test('Sensei highlights voicing marks and small kana when relevant', () => {
  const marks = localSenseiExplanation({ kana: 'ぱ', correct: 'pa', submitted: 'ba', submittedKana: ['ば'] })
  assert.match(marks.english, /handakuten/)
  assert.match(marks.japanese, /半濁点/)
  const combination = localSenseiExplanation({ kana: 'きゃ', correct: 'kya', submitted: 'ki', submittedKana: ['き'] })
  assert.match(combination.english, /single beat/)
  assert.match(combination.japanese, /一拍/)
})

test('context excludes correct answers, free text and mismatched curriculum items', () => {
  assert.equal(practiceExplanationContext(question, 'ki'), undefined)
  assert.equal(practiceExplanationContext(question, 'other'), undefined)
  assert.equal(practiceExplanationContext({ ...question, reading: 'ka' }, 'sa'), undefined)
  assert.equal(practiceExplanationContext({ ...question, lessonId: 'missing' }, 'sa'), undefined)
  assert.equal(practiceExplanationContext({ ...question, options: ['ki', 'unknown'] }, 'unknown'), undefined)
})
