import assert from 'node:assert/strict'
import { test } from 'node:test'
import { guestRewards, localDay, streakFor } from '../src/rewards.ts'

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
