import { test } from 'node:test'
import assert from 'node:assert/strict'
import { neighbours, stampKey } from '../src/neighbours.ts'
import { guestRewards, localDay } from '../src/rewards.ts'
import { readFileSync } from 'node:fs'

test('side quest keys match the server and a replay never duplicates XP or unlocks story badges', () => {
  const sql = readFileSync(new URL('../../../supabase/migrations/20270101000100_side_quests.sql', import.meta.url), 'utf8')
  for (const npc of neighbours) {
    const answers = npc.tasks.map(task => "'" + task[1] + "'").join(',')
    assert.ok(sql.includes("when '" + npc.id + "' then expected := array[" + answers + "]"))
  }
  const stamps = neighbours.map(n => ({ quest_id: n.id, activity_day: localDay() }))
  const stats = guestRewards(0, [], [], 0, 0, undefined, [], [], stamps.concat(stamps))
  assert.equal(stats.xp, 150)
  assert.deepEqual(stats.activityDays, [localDay()])
  assert.ok(!stats.badges.includes('Noticeboard restored'))
})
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
