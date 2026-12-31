import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildKanjiPractice, kanjiLessons, kanjiStarter, scoreKanjiPractice } from '../src/kanjiStarter.ts'
import paths from '../src/kanjiStrokes.json' with {type: 'json'}

test('the course preserves starter IDs and covers 300 unique kanji with strokes and unambiguous quizzes', () => {
  const ids = kanjiLessons.map(l => l.id)
  assert.deepEqual(ids.slice(0,6), ['nature','numbers','calendar','people','town','actions'])
  assert.equal(new Set(ids).size, 75)
  const cards = kanjiLessons.flatMap(l => l.cards)
  assert.equal(new Set(cards.map(c => c.character)).size, 300)
  assert.equal(kanjiLessons.filter(l => l.level === 'N5').length, 25)
  for (const [index,lesson] of kanjiLessons.entries()) {
    if (index >= 6) assert.equal(lesson.id, 'unit'+String(index+1).padStart(2,'0'))
    const round = buildKanjiPractice(Math.random, lesson.cards)
    assert.equal(new Set(round.map(q => q.id)).size, 8)
    for (const q of round) {
      assert.match(q.id, /^[a-z]+:(meaning|reading)$/)
      assert.equal(new Set(q.options).size,4)
      assert.ok(q.options.includes(q.answer))
    }
    for (const c of lesson.cards) {
      assert.equal(paths[c.character].length, c.strokes)
      assert.ok(c.word.includes(c.character) && c.also.includes(c.character))
      assert.ok(c.translation && c.exampleReading && c.on && lesson.tip)
      assert.doesNotMatch(c.exampleReading, /\p{Script=Han}/u)
    }
  }
})

test('each Kanji starter card has one meaning and one reading question with a distinct correct choice', () => {
  const questions = buildKanjiPractice(() => 0.5)
  assert.equal(questions.length, kanjiStarter.length * 2)
  assert.equal(new Set(questions.map(item => item.id)).size, questions.length)
  for (const card of kanjiStarter) {
    assert.deepEqual(questions.filter(item => item.card.id === card.id).map(item => item.skill), ['meaning', 'reading'])
  }
  for (const question of questions) {
    assert.equal(new Set(question.options).size, 4)
    assert.equal(question.options.filter(option => option === question.answer).length, 1)
  }
})

test('practice scores completed rounds and supports retrying only missed questions', () => {
  const questions = buildKanjiPractice(() => 0.5)
  const answers = questions.map(question => question.answer)
  assert.equal(scoreKanjiPractice(questions, answers.slice(0, -1)), null)
  answers[0] = questions[0].options.find(option => option !== questions[0].answer)
  const result = scoreKanjiPractice(questions, answers)
  assert.deepEqual(result, { correct: 7, total: 8, misses: [questions[0]] })
  assert.deepEqual(scoreKanjiPractice(result.misses, [questions[0].answer]), { correct: 1, total: 1, misses: [] })
})
