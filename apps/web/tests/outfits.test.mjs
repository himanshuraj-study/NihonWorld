import test from 'node:test'
import assert from 'node:assert/strict'
import { earnedLook, guestRewards } from '../src/rewards.ts'
import { readLook, outfits, paintPerson } from '../src/avatar.ts'
import { lessonIds } from '../src/vowels.ts'

test('starter colors remain available and unknown colors fall back to Sakura', () => {
  for (const color of ['Sakura', 'Jade', 'Iris', 'Sky']) {
    assert.equal(earnedLook(readLook({ color }), 0).color, color)
  }
  assert.equal(readLook({ color: 'unknown' }).color, 'Sakura')
})

for (const [color, badge, goal] of [
  ['Amber', 'First lesson', 1],
  ['Plum', 'Basic Hiragana complete', lessonIds.length],
]) {
  test(color + ' unlocks with its badge and renders after reload', () => {
    const saved = readLook(JSON.parse(JSON.stringify({ style: 'Bun', color })))
    assert.deepEqual(earnedLook(saved, goal - 1), { style: 'Bun', color: 'Sakura' })
    assert.ok(!guestRewards(goal - 1, [], [], 30).badges.includes(badge))
    assert.ok(guestRewards(goal, [], [], 0).badges.includes(badge))
    const look = earnedLook(saved, goal)
    assert.equal(look.color, color)
    for (const direction of ['left', 'right', 'up', 'down']) {
      const palette = new Set()
      paintPerson((x, y, w, h, pixel) => palette.add(pixel), direction, 1, look)
      assert.ok(palette.has(outfits[color]))
    }
  })
}
