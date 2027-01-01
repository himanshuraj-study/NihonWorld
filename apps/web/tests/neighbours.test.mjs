import { test } from 'node:test'
import assert from 'node:assert/strict'
import { neighbours, stampKey } from '../src/neighbours.ts'
import { walkTo, guide, teacher, villageStart, beside, moveInVillage, trailStop } from '../src/villageMap.ts'

test('automatic routes reach every resident without walking through anyone or the closed trail', () => {
  let position = villageStart
  const people = [...neighbours, teacher, guide]
  for (const person of people) {
    for (const step of walkTo(position, person, false)) {
      assert.ok(['up','down','left','right'].some(d => {
        const next = moveInVillage(position,d)
        return next.x === step.x && next.y === step.y && beside(position, step)
      }))
      assert.equal(trailStop(step), null)
      assert.ok(!people.some(p => p.x === step.x && p.y === step.y))
      position = step
    }
    assert.ok(beside(position,person))
    assert.deepEqual(walkTo(position, person, false), [])
  }
  assert.equal(walkTo(position, {x: -5, y: -5}, false), null)
})
test('side quests have distinct answers and scoped stamps', () => {
  for (const npc of neighbours) {
    assert.notEqual(stampKey(null,npc.id),stampKey('user',npc.id))
    for (const task of npc.tasks) assert.equal(new Set(task.slice(1,4)).size,3)
  }
})
