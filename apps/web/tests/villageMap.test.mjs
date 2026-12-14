import assert from 'node:assert/strict'
import { test } from 'node:test'
import { canTalkToTeacher, moveInVillage, villageStart } from '../src/villageMap.ts'

test('the avatar can reach the teacher from the village entrance', () => {
  const route = ['up', 'up', 'right', 'right']
  const destination = route.reduce(moveInVillage, villageStart)
  assert.deepEqual(destination, { x: 4, y: 5 })
  assert.equal(canTalkToTeacher(destination), true)
  assert.equal(canTalkToTeacher(villageStart), false)
  assert.equal(canTalkToTeacher({ x: 3, y: 5 }), false)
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
