import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildPractice, missedQuestions, practiceLength, practiceReview, scheduledReviews, summarizePractice } from '../src/practice.ts'

test('review panels exclude kana from unfinished lessons and clear corrected weak items', () => {
  const day = n => new Date(2026, 0, 1 + n, 12).getTime()
  const answer = (kana, expected, submitted) => ({ kana, expected, submitted })
  const history = [
    { id: 'older', finishedAt: day(0), answers: [
      answer('あ', 'a', 'a'), answer('い', 'i', 'e'), answer('う', 'u', 'o'), answer('か', 'ka', 'ki'),
    ] },
    { id: 'recent', finishedAt: day(3), answers: [
      answer('う', 'u', 'u'), answer('え', 'e', 'i'),
    ] },
  ]
  const result = practiceReview(history, ['hiragana-vowels'], day(3))
  assert.deepEqual(result.due, ['あ', 'い'])
  assert.deepEqual(result.review.map(item => item.kana), ['え', 'い'])
  assert.equal(result.next, day(4))
  assert.equal(result.recent[0].id, 'recent')
})

test('saved first attempts drive fixed reviews, including early practice and misses', () => {
  const day = n => new Date(2026, 0, 1 + n, 12).getTime()
  const attempt = (n, submitted = 'a') => ({
    id: String(n), finishedAt: day(n),
    answers: [{ kana: 'あ', expected: 'a', submitted, correction: 'a' }],
  })
  const history = [attempt(0)]
  for (const n of [1, 4, 11, 25]) {
    assert.equal(scheduledReviews(history, day(n) - 1).next, day(n))
    assert.deepEqual(scheduledReviews(JSON.parse(JSON.stringify(history)), day(n)).due, ['あ'])
    history.unshift(attempt(n))
    if (n === 1) history.unshift(attempt(2))
  }
  assert.deepEqual(scheduledReviews(history, day(50)), { due: [], next: undefined })
  history.unshift(attempt(26, 'i'))
  assert.equal(scheduledReviews(history, day(26)).next, day(27))
})
import { lessonIds, lessons } from '../src/vowels.ts'

test('listening avoids ambiguous prompts and options even when を is due', () => {
  const round = buildPractice(['hiragana-vowels', 'hiragana-final-kana'], () => 0.5, ['を'], true)
  assert.equal(round.length, 8)
  assert.ok(round.find(item => item.kana === 'を').options.includes('wo'))
  assert.ok(round.every(item => (item.kana === 'を' || !item.options.includes('wo')) && item.options.includes(item.reading)))
})

test('flashcards retain four ratings and only Forgot restarts review even after a retry', () => {
  const answers = ['Forgot', 'Hard', 'Good', 'Easy'].map((rating, i) => ({
    kana: 'あいうえ'[i], rating, retryRating: i === 0 ? 'Good' : undefined,
  }))
  const history = [1, 2].map(day => ({ finishedAt: new Date(2026, 0, day).getTime(), answers }))
  const saved = JSON.parse(JSON.stringify(history))
  assert.deepEqual(summarizePractice(saved).review, [answers[0]])
  assert.deepEqual(scheduledReviews(saved, new Date(2026, 0, 3).getTime()).due, ['あ'])
})

test('practice is empty for a fresh learner and uses only completed lesson kana', () => {
  assert.deepEqual(buildPractice([]), [])
  const questions = buildPractice(['hiragana-vowels'], () => 0.5)
  assert.equal(questions.length, 5)
  const cards = lessons['hiragana-vowels'].cards
  assert.deepEqual(questions.map(item => item.kana).sort(), cards.map(item => item.kana).sort())
  assert.ok(questions.every(item => item.options.every(option => cards.some(card => card.reading === option))))
})

test('a full session has ten unique prompts and four unique choices per prompt', () => {
  const questions = buildPractice(lessonIds, () => 0.5)
  assert.equal(questions.length, practiceLength)
  assert.equal(new Set(questions.map(item => item.kana)).size, practiceLength)
  for (const item of questions) {
    assert.equal(new Set(item.options).size, 4)
    assert.equal(item.options.filter(option => option === item.reading).length, 1)
  }
})

test('first and final misses appear once each in the correction round', () => {
  const questions = buildPractice(lessonIds, () => 0.5)
  const answers = questions.map(question => question.reading)
  answers[0] = 'wrong'
  answers[answers.length - 1] = 'wrong'
  const retry = missedQuestions(questions, answers)
  assert.deepEqual(retry, [questions[0], questions[questions.length - 1]])
  assert.deepEqual(missedQuestions(retry, retry.map(item => item.reading)), [])
  assert.deepEqual(missedQuestions(questions, []), [])
})

test('review focus keeps a corrected miss until a later first-try success', () => {
  const first = {
    id: 'first', finishedAt: 1, answers: [
      { lessonId: 'hiragana-s-row', kana: 'し', expected: 'shi', submitted: 'chi', correction: 'shi' },
      { lessonId: 'hiragana-s-row', kana: 'す', expected: 'su', submitted: 'su' },
    ],
  }
  const second = {
    id: 'second', finishedAt: 2, answers: [
      { lessonId: 'hiragana-s-row', kana: 'し', expected: 'shi', submitted: 'shi' },
      { lessonId: 'hiragana-s-row', kana: 'す', expected: 'su', submitted: 'so' },
    ],
  }
  assert.deepEqual(summarizePractice([first]).review.map(item => item.kana), ['し'])
  const summary = summarizePractice([first, second])
  assert.deepEqual(summary.review.map(item => item.kana), ['す'])
  assert.deepEqual(summary.recent.map(session => session.id), ['second', 'first'])
})

test('a mixed session prioritizes eligible review kana without pulling from locked lessons', () => {
  const review = ['あ', 'こ', 'ね']
  const questions = buildPractice(['hiragana-vowels', 'hiragana-k-row', 'hiragana-s-row'], () => 0.5, review)
  assert.equal(questions.length, 10)
  assert.ok(questions.some(item => item.kana === 'あ'))
  assert.ok(questions.some(item => item.kana === 'こ'))
  assert.ok(!questions.some(item => item.kana === 'ね'))
})
