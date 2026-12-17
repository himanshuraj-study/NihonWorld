import test from 'node:test'
import assert from 'node:assert/strict'
import { senseiPractice } from '../src/senseiPractice.ts'
import { missedQuestions } from '../src/practice.ts'
import { lessons } from '../src/vowels.ts'

function checkRound(round, lesson = 'hiragana-vowels') {
  assert.equal(round.questions.length, 3)
  assert.equal(new Set(round.questions.map(q => q.kana)).size, 3)
  for (const q of round.questions) {
    assert.equal(q.lessonId, lesson)
    const card = lessons[lesson].cards.find(item => item.kana === q.kana)
    assert.equal(q.reading, card.reading)
    assert.equal(q.options.filter(option => option === q.reading).length, 1)
  }
}

test('guest sample is stable and skips generation', () => {
  let calls = 0
  const sample = senseiPractice(null, () => calls++)
  assert.equal(calls, 0)
  assert.deepEqual(sample, senseiPractice(null))
  checkRound(sample)
})

test('new learners start with vowels and a three-card lesson supports a full quiz', () => {
  checkRound(senseiPractice([]))
  const round = senseiPractice(['hiragana-y-row'], () => ['よ', 'や', 'ゆ'])
  assert.equal(round.replaced, false)
  checkRound(round, 'hiragana-y-row')
  assert.deepEqual(round.questions.map(q => q.kana), ['よ', 'や', 'ゆ'])
})

test('invalid, duplicate, locked or unavailable suggestions fall back to course cards', () => {
  for (const select of [
    () => null, () => ['あ', 'い'], () => ['う', 'う', 'あ'],
    () => ['あ', 'い', 'か'], () => { throw new Error('offline') },
  ]) {
    const round = senseiPractice([], select)
    assert.equal(round.replaced, true)
    checkRound(round)
  }
})

test('retry includes a missed final question and clears it after a correct answer', () => {
  const { questions } = senseiPractice(null)
  const answers = questions.map(q => q.reading)
  answers[2] = answers[0]
  const retry = missedQuestions(questions, answers)
  assert.deepEqual(retry, [questions[2]])
  assert.deepEqual(missedQuestions(retry, [questions[2].reading]), [])
})
