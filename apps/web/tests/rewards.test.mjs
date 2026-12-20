import assert from 'node:assert/strict'
import { test } from 'node:test'
import { accountRewardInputs, activityWeek, guestRewards, localDay, streakFor } from '../src/rewards.ts'

test('synced rewards count quest completions once and skip unknown legacy dates', () => {
  const today = localDay()
  const { days, questXp, trailXp } = accountRewardInputs([
    { source: 'lesson', activity_day: today - 1 },
    { source: 'noticeboard', activity_day: today - 1 },
    { source: 'noticeboard', activity_day: today },
    { source: 'trail', activity_day: -1 },
  ])
  const rewards = guestRewards(2, days, [], questXp, trailXp)
  assert.equal(rewards.xp, 100)
  assert.equal(rewards.streak, 2)
  assert.deepEqual(rewards.activityDays, [today - 1, today])
  assert.ok(rewards.badges.includes('Noticeboard restored'))
  assert.ok(rewards.badges.includes('Trail cards restored'))
})

test('week ends today, counts unique days and keeps today pending until study', () => {
  const week = activityWeek([9, 9, 8, 11], 10)
  assert.deepEqual(week.map(item => item.day), [4, 5, 6, 7, 8, 9, 10])
  assert.deepEqual(week.slice(-2), [
    { day: 9, status: 'Studied', streak: 2 },
    { day: 10, status: 'Pending', streak: 2 },
  ])
  assert.equal(activityWeek([], 10).filter(item => item.status === 'Inactive').length, 6)
})

test('history retains earlier streaks and distinguishes protected and missed days', () => {
  const week = activityWeek([1, 2, 3, 4, 5, 6, 7, 9, 11], 11)
  assert.deepEqual(week.map(item => item.streak), [5, 6, 7, 7, 8, 0, 1])
  assert.equal(week[3].status, 'Freeze used')
  assert.equal(week[5].status, 'Inactive')
  assert.equal(week.filter(item => item.status === 'Studied').length, 5)
})

test('XP counts each mode once and each due session once, including legacy data', () => {
  const session = day => ({
    finishedAt: new Date(2026, 0, day, 12).getTime(),
    answers: ['a', 'i'].map(kana => ({ kana, submitted: kana, expected: kana })),
  })
  const history = [session(1), session(1), session(2), { ...session(2), mode: 'typing' }]
  const result = guestRewards(2, [], history, 30)
  assert.equal(result.xp, 100)
  assert.equal(result.level, 2)
  assert.equal(result.target, 150)
  assert.equal(result.remaining, 0)
  assert.equal(guestRewards(10, [], history, 30).level, 3)
  assert.deepEqual(guestRewards(0, [], [], 0).badges, [])
})

test('local midnight advances one day and duplicate activities count once', () => {
  const before = localDay(new Date(2026, 0, 31, 23, 59).getTime())
  const after = localDay(new Date(2026, 1, 1).getTime())
  assert.equal(after - before, 1)
  assert.equal(streakFor([before, before, after], after).streak, 2)
  assert.equal(streakFor([before], after + 1).streak, 0)
})

test('one freeze bridges one gap and best streak survives a reset', () => {
  const week = [1, 2, 3, 4, 5, 6, 7]
  assert.equal(streakFor(week, 7).freeze, true)
  assert.equal(streakFor(week, 9).streak, 7)
  assert.equal(streakFor(week, 10).streak, 0)
  assert.equal(streakFor([...week, 9], 9).streak, 8)
  assert.deepEqual(streakFor([...week, 9, 11], 11), { streak: 1, best: 8, freeze: false, activeToday: true })
})
