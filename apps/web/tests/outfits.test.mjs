import test from 'node:test'
import assert from 'node:assert/strict'
import { earnedLook, guestRewards } from '../src/rewards.ts'
import { readLook, outfits, paintPerson, previewPose } from '../src/avatar.ts'
import { basicLessonIds } from '../src/vowels.ts'

test('preview cycles through walking, breathing and blink poses and can stop', () => {
  assert.equal(previewPose('Walk', 800).stride, previewPose('Walk', 0).stride)
  assert.equal(previewPose('Walk', 750).stride, 16)
  assert.equal(previewPose('Idle', 1700).inhale, true)
  assert.equal(previewPose('Idle', 3000).inhale, false)
  for (const mode of ['Idle', 'Walk']) {
    assert.equal(previewPose(mode, 3500).blink, true)
    assert.equal(previewPose(mode, 3650).blink, false)
  }
  assert.deepEqual(previewPose('Pause', 3500), { stride: 0, blink: false, inhale: false })
})

test('preview keeps boots planted at idle and fits every stride in the canvas', () => {
  for (const angle of ['down', 'right', 'up']) {
    function feet(stride, inhale = false) {
      const pixels = []
      paintPerson((x, y, w, h) => {
        assert.ok(x + 6 >= 0 && x + 6 + w <= 26 && y + 4 >= 0 && y + 4 + h <= 29)
        if (y >= 18) pixels.push([x, y, w, h])
      }, angle, stride, readLook({ style: 'Bun' }), false, false, inhale)
      return pixels
    }
    assert.deepEqual(feet(0), feet(0, true))
    for (let stride = 1; stride <= 16; stride++) feet(stride)
  }
})

test('starter colors remain available and unknown colors fall back to Sakura', () => {
  for (const color of ['Sakura', 'Jade', 'Iris', 'Sky']) {
    assert.equal(earnedLook(readLook({ color }), 0).color, color)
  }
  assert.equal(readLook({ color: 'unknown' }).color, 'Sakura')
})

for (const [color, badge, goal] of [
  ['Amber', 'First lesson', 1],
  ['Plum', 'Basic Hiragana complete', basicLessonIds.length],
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
