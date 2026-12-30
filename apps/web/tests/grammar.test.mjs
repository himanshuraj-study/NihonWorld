import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { grammar, grammarPath, grammarScore, passedGrammar } from '../src/grammar.ts'
import { planGuestImport } from '../src/guestImportPlan.ts'

const perfect = grammar.map(item => ({
  lesson: item.id, answers: item.quiz.map(q => q.correct).join(''), activity_day: 100,
}))

test('grammar questions have distinct answers and match server grading keys in lesson order', () => {
  const sql = readFileSync(new URL('../../../supabase/migrations/20261231000300_grammar_progress.sql', import.meta.url), 'utf8')
  for (const key of ['lesson','answers']) assert.ok(sql.includes(perfect.map(row => "'" + row[key] + "'").join(',')))
  assert.equal(new Set(grammar.map(item => item.id)).size, 6)
  for (const item of grammar) {
    assert.equal(item.quiz.length, 4)
    assert.ok(item.build.length >= 3 && item.examples.length >= 2)
    for (const q of item.quiz) {
      assert.equal(new Set(q.choices).size, 3)
      assert.ok(q.choices[q.correct] && q.why)
    }
  }
  assert.equal(passedGrammar(perfect).length, 6)
})

test('scores enforce complete attempts, first failure, best result and sequential unlocks', () => {
  const score = answers => ({ ...perfect[0], answers })
  for (const invalid of ['120', '12012', '1231', '', null]) assert.equal(grammarScore(score(invalid)), -1)
  assert.equal(grammarScore(score('1200')), 75)
  assert.equal(grammarScore(score('1100')), 50)
  assert.equal(grammarPath([perfect[1]]).length, 0)
  assert.deepEqual(grammarPath([score('1100'), perfect[1]]), [score('1100')])
  assert.equal(passedGrammar([score('1200'), perfect[1], score('1100')]).length, 2)
})

test('import protects an earlier pass day, counts each lesson once and skips lower scores', () => {
  const account = {days:[], history:[], lessons:{}, grammar:[{...perfect[0], answers:'1200',activity_day:50}]}
  const guest = {...account, grammar:perfect}
  const plan = planGuestImport(guest, account)
  assert.equal(plan.before.xp, 20)
  assert.equal(plan.after.xp, 120)
  assert.equal(plan.grammar[0].activity_day, 50)
  assert.deepEqual(planGuestImport(account, guest).grammar, [])
  assert.deepEqual(planGuestImport(guest, guest).grammar, [])
})
