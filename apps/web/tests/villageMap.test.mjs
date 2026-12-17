import assert from 'node:assert/strict'
import { test } from 'node:test'
import { canTalkToTeacher, moveInVillage, trailStop, villageStart } from '../src/villageMap.ts'

test('the avatar can reach the teacher from the village entrance', () => {
  const route = ['up', 'up', 'right', 'right']
  const destination = route.reduce((position, direction) => moveInVillage(position, direction), villageStart)
  assert.deepEqual(destination, { x: 4, y: 5 })
  assert.equal(canTalkToTeacher(destination), true)
  assert.equal(canTalkToTeacher(villageStart), false)
  assert.equal(canTalkToTeacher({ x: 3, y: 5 }), false)
})

test('north trail gates both signs and allows a return to the square', () => {
  const route = [...Array(8).fill('right'), ...Array(5).fill('up')]
  const gate = route.reduce((position, direction) => moveInVillage(position, direction), villageStart)
  assert.deepEqual(gate, { x: 10, y: 2 })
  assert.equal(moveInVillage(gate, 'up'), gate)
  const first = moveInVillage(gate, 'up', true)
  const last = moveInVillage(first, 'up', true)
  assert.equal(trailStop(first), 0)
  assert.equal(trailStop(last), 1)
  assert.equal(moveInVillage(last, 'up', true), last)
  assert.deepEqual(moveInVillage(moveInVillage(last, 'down', true), 'down', true), gate)
})

test('map edges, school, teacher, trees and fountain block movement', () => {
  for (const [position, direction] of [
    [{ x: 0, y: 0 }, 'left'],
    [{ x: 2, y: 4 }, 'up'],
    [{ x: 4, y: 5 }, 'up'],
    [{ x: 1, y: 4 }, 'up'],
    [{ x: 12, y: 5 }, 'up'],
  ]) {
    assert.deepEqual(moveInVillage(position, direction), position)
  }
})
