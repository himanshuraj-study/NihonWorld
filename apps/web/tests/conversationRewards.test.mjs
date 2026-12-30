import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { conversations } from '../src/conversations.ts'
import { unlocked, validCompletions } from '../src/conversationRewards.ts'
import { guestRewards, localDay } from '../src/rewards.ts'
import { planGuestImport } from '../src/guestImportPlan.ts'

const rows = conversations.map(({id}, i) => ({
  scene: id, answers: ['010', '101', '010', '000', '101'][i], activity_day: localDay(),
}))
const stats = scenes => guestRewards(0, [], [], 0, 0, undefined, scenes)

test('only unique starter completions unlock travel scenes', () => {
  assert.equal(unlocked(conversations[3], []), false)
  assert.equal(unlocked(conversations[3], [rows[2]]), true)
  assert.equal(unlocked(conversations[4], [rows[0], rows[0], rows[3]]), false)
  assert.equal(unlocked(conversations[4], rows.slice(0, 3)), true)
  assert.equal(stats(rows.slice(3)).xp, 0)
  assert.equal(stats([{ ...rows[0], answers: '111' }]).xp, 0)
})

test('first completions give XP, activity and badges, repeats never double count', () => {
  const first = stats([rows[0], rows[0]])
  assert.equal(first.xp, 10)
  assert.deepEqual(first.badges, ['First conversation'])
  assert.equal(first.activeToday, true)
  assert.equal(stats([...rows, ...rows]).xp, 50)
  assert.deepEqual(stats(rows).badges, ['First conversation', 'World traveller'])
})

test('guest preview keeps existing rewards and imports missing scenes before locked bonuses', () => {
  const empty = {days:[], history:[], lessons:{}}
  const plan = planGuestImport({...empty, scenes:rows.toReversed()}, {
    ...empty, scenes:[rows[0]], duel:{xp:5,firstDuel:true},
  })
  assert.deepEqual(plan.scenes, rows.slice(1))
  assert.equal(plan.before.xp, 15)
  assert.equal(plan.after.xp, 55)
  assert.equal(planGuestImport({...empty, scenes:rows}, {...empty, scenes:rows}).scenes.length, 0)
})

test('database accepts exactly the same reply paths as the scripts', () => {
  const sql = readFileSync(new URL('../../../supabase/migrations/20261231000200_conversation_rewards.sql', import.meta.url), 'utf8')
  for (const scene of conversations) {
    const line = sql.split('\n').find(l => l.includes("when '" + scene.id + "' then answers"))
    const accepted = []
    for (let n = 0; n < 27; n++) {
      const answers = n.toString(3).padStart(3, '0')
      const data = [...rows.slice(0, scene.required ?? 0), { scene: scene.id, answers, activity_day: 1 }]
      if (validCompletions(data).length === data.length) accepted.push("'" + answers + "'")
    }
    assert.equal(accepted.length, 8)
    assert.deepEqual(line.match(/'[012]{3}'/g), accepted)
  }
})
