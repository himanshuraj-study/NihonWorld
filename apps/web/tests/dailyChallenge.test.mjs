import test from 'node:test'
import assert from 'node:assert/strict'
import { dailyQuestions, passedChallenge } from '../src/practice.ts'
import { challengeDays, guestRewards, practiceEarned } from '../src/rewards.ts'

const questions = dailyQuestions(['hiragana-vowels', 'hiragana-k-row'], ['か', 'あ'], () => 0.3)

function attempt(day, correct, id = String(day)) {
  return {
    id, mode: 'mixed', activityDay: day, finishedAt: day * 86400000,
    answers: questions.map(({ kana, lessonId, reading }, index) => ({
      dailyChallenge: true, lessonId, kana, expected: reading,
      submitted: index < correct ? reading : 'wrong', correction: reading,
    })),
  }
}

test('daily challenge includes priority kana and checks first attempts only', () => {
  assert.equal(questions.length, 5)
  for (const kana of ['か', 'あ']) assert.ok(questions.some(question => question.kana === kana))
  assert.equal(passedChallenge(attempt(1, 3)), false)
  assert.equal(passedChallenge(attempt(1, 4)), true)
  const regular = attempt(1, 5)
  for (const answer of regular.answers) delete answer.dailyChallenge
  assert.equal(passedChallenge(regular), false)
})

test('challenge XP and badges count distinct days across retries and merged histories', () => {
  const history = [attempt(1, 3, 'failed'), attempt(1, 4), attempt(1, 5, 'again')]
  assert.equal(practiceEarned(history.slice(0, 2), '1'), 5)
  assert.equal(practiceEarned(history, 'again'), 0)
  const first = guestRewards(0, [], history, 0)
  assert.equal(first.xp, 15)
  assert.ok(first.badges.includes('First challenge'))
  assert.ok(!first.badges.includes('Seven challenges'))
  for (let day = 2; day <= 7; day++) history.push(attempt(day, 5))
  assert.equal(challengeDays(history).size, 7)
  assert.ok(guestRewards(0, [], history, 0).badges.includes('Seven challenges'))
})
