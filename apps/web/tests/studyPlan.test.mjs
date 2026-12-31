import assert from 'node:assert/strict'
import { test } from 'node:test'
import { planLesson, planPractice, planQuestions } from '../src/studyPlan.ts'
import { lessonIds, lessons } from '../src/vowels.ts'
import { localDay } from '../src/rewards.ts'

const [vowels, kRow] = lessonIds
const now = new Date(2026, 4, 18, 12).getTime()
const day = 86400000
const answer = (kana, lessonId = vowels, missed = false) => {
  const expected = lessons[lessonId].cards.find(card => card.kana === kana).reading
  return { lessonId, kana, expected, submitted: missed ? 'wrong' : expected }
}
const attempts = [
  { id: 'past', finishedAt: now - 2 * day, answers: [answer('あ'), answer('か', kRow)] },
  { id: 'today', finishedAt: now, answers: [answer('い', vowels, true)] },
]

test('opens the current lesson, resumes or retries, and revisits the weakest completed lesson', () => {
  assert.deepEqual(planLesson({}, vowels, false), { id: vowels, action: 'Learn' })
  assert.equal(planLesson({}, vowels, true).action, 'Resume')
  assert.equal(planLesson({ [vowels]: { bestScore: 60 } }, vowels, false).action, 'Retry')
  const passed = Object.fromEntries(lessonIds.map(id => [id, { bestScore: 100, completed: true }]))
  passed[kRow].bestScore = 80
  assert.deepEqual(planLesson(passed, vowels, false), { id: kRow, action: 'Revisit' })
})

test('only due items from passed lessons enter the review, followed by recent misses', () => {
  assert.deepEqual(planPractice(attempts, [vowels], now).focus, ['あ'])
  assert.deepEqual(planQuestions('review', attempts, [vowels], now).map(q => q.kana), ['あ'])
  const after = [...attempts, { id: 'review', finishedAt: now + 1, answers: [answer('あ')] }]
  assert.deepEqual(planPractice(after, [vowels], now + 1).focus, ['い'])
  assert.deepEqual(planQuestions('review', [], [vowels], now), [])
  assert.deepEqual(planQuestions('challenge', [], [], now), [])
})

test('caps one round at ten while preserving the full due count', () => {
  const eligible = lessonIds.slice(0, 3)
  const answers = eligible.flatMap(id => lessons[id].cards.map(card => answer(card.kana, id)))
  const history = [{ id: 'past', finishedAt: now - 2 * day, answers }]
  assert.equal(planPractice(history, eligible, now).due.length, 15)
  assert.equal(planQuestions('review', history, eligible, now).length, 10)
})

test('challenge win is local to the day and a failed challenge can be retried', () => {
  const questions = planQuestions('challenge', attempts, [vowels], now)
  assert.equal(questions.length, 5)
  const answers = questions.map(q => ({ ...answer(q.kana), dailyChallenge: true }))
  const win = [{ id: 'challenge', finishedAt: now, activityDay: localDay(now), mode: 'mixed', answers }]
  assert.deepEqual(planQuestions('challenge', win, [vowels], now), [])
  assert.equal(planQuestions('challenge', win, [vowels], now + day).length, 5)
  answers[0].submitted = answers[1].submitted = 'wrong'
  assert.equal(planQuestions('challenge', win, [vowels], now).length, 5)
})
