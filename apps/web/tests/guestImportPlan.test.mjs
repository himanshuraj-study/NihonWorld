import assert from 'node:assert/strict'
import { test } from 'node:test'
import { planGuestImport } from '../src/guestImportPlan.ts'
import { localDay } from '../src/rewards.ts'

const score = bestScore => ({ version: 1, bestScore, completed: bestScore >= 70 })
const empty = () => ({ lessons: {}, history: [], days: [] })
const practice = (id, activityDay) => ({
  id, activityDay, mode: 'mixed', finishedAt: activityDay * 86400000,
  answers: [{ lessonId: 'hiragana-vowels', kana: 'あ', expected: 'a', submitted: 'a' }],
})

test('preview includes only improved or newly accessible lesson scores', () => {
  const account = { ...empty(), lessons: { 'hiragana-vowels': score(100), 'hiragana-k-row': score(60) } }
  const guest = { ...empty(), lessons: {
    'hiragana-vowels': score(80), 'hiragana-k-row': score(80), 'hiragana-s-row': score(100), 'hiragana-n-row': score(100),
  } }
  const plan = planGuestImport(guest, account)
  assert.deepEqual(plan.scoreChanges, [
    { id: 'hiragana-k-row', previous: 60, score: 80 },
    { id: 'hiragana-s-row', previous: undefined, score: 100 },
  ])
  assert.equal(plan.unchangedScores, 1)
  assert.deepEqual(plan.blockedLessons, ['hiragana-n-row'])
  assert.equal(account.lessons['hiragana-k-row'].bestScore, 60)
})

test('preview matches the server when a guest score is unattainable or a prerequisite fails', () => {
  const guest = { ...empty(), lessons: { 'hiragana-vowels': score(70), 'hiragana-k-row': score(100) } }
  const plan = planGuestImport(guest, empty())
  assert.deepEqual(plan.blockedLessons, ['hiragana-vowels', 'hiragana-k-row'])
  assert.deepEqual(plan.importScores, {})
})

test('preview separates duplicate sessions, duplicate dates and legacy quest completions', () => {
  const today = localDay()
  const lessonDay = { source: 'lesson', activity_day: today - 1 }
  const trailDay = { source: 'trail', activity_day: -1 }
  const existing = practice('existing', today - 1)
  const added = practice('new', today)
  const account = { ...empty(), history: [existing], days: [lessonDay] }
  const guest = { ...empty(), history: [existing, added], days: [lessonDay, trailDay] }
  const plan = planGuestImport(guest, account)
  assert.deepEqual(plan.history, [added])
  assert.deepEqual(plan.days, [trailDay])
  assert.deepEqual(plan.newDates, [today])
  assert.deepEqual(plan.newQuestBadges, ['Trail cards restored'])
  assert.equal(plan.duplicateSessions, 1)
  assert.equal(plan.duplicateActivity, 1)
  assert.equal(plan.after.xp - plan.before.xp, 40)
  assert.equal(plan.after.streak, 2)
})
