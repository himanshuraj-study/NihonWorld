import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { grammar, grammarPath, grammarScore, passedGrammar } from '../src/grammar.ts'
import { planGuestImport } from '../src/guestImportPlan.ts'
import { gradeReview, missedQuestions, reviewRound, reviewSchedule } from '../src/grammarReview.ts'

const perfect = grammar.map(item => ({
  lesson: item.id, answers: item.quiz.map(q => q.correct).join(''), activity_day: 100,
}))

test('grammar review restores old mistakes, retains new misses on lower scores and ignores invalid items', () => {
  const row = { ...perfect[0], answers: '1200' }
  const [miss] = missedQuestions(row)
  assert.equal(miss.slot, 3)
  assert.deepEqual(reviewSchedule([row], []), [miss])
  assert.deepEqual(reviewSchedule(perfect, missedQuestions({...row, answers:'1100'})).map(r=>r.slot), [1,3])
  assert.deepEqual(reviewSchedule([perfect[0]], [null, {...miss, slot:4}, {...miss, stage:-1},
    {...miss, lesson:'time'}, {...miss, due:NaN}]), [])
})

test('grammar reviews use four spaced follow-ups, retire, and reset after a miss', () => {
  const row = { ...perfect[0], answers: '1200' }
  let [item] = missedQuestions(row)
  for (const day of [101,104,111,125]) {
    item = gradeReview(item, true, item.due)
    const schedule = reviewSchedule([row], [item])
    assert.deepEqual(reviewRound(schedule, day - 1), [])
    assert.deepEqual(reviewRound(schedule, day), [item])
  }
  assert.deepEqual(reviewSchedule([row], [gradeReview(item,true,125)]), [])
  assert.deepEqual(gradeReview(item,false,125), {...item, stage:0, due:125})
})

test('grammar rounds limit the oldest due questions to ten', () => {
  const items = perfect.flatMap(row => missedQuestions({...row, answers:[...row.answers].map(n=>(Number(n)+1)%3).join('')}))
  items[23].due = 90
  const round = reviewRound(reviewSchedule(perfect, items),100)
  assert.equal(round.length,10)
  assert.equal(round[0].due,90)
})

test('grammar questions have distinct answers and match server grading keys in lesson order', () => {
  const sql = readFileSync(new URL('../../../supabase/migrations/20270101000500_grammar_paths.sql', import.meta.url), 'utf8')
  for (const key of ['lesson','answers']) assert.ok(sql.includes(perfect.map(row => "'" + row[key] + "'").join(',')))
  assert.equal(new Set(grammar.map(item => item.id)).size, 24)
  for (const item of grammar) {
    assert.equal(item.quiz.length, 4)
    assert.ok(item.build.length >= 3 && item.examples.length >= 2)
    for (const q of item.quiz) {
      assert.equal(new Set(q.choices).size, 3)
      assert.ok(q.choices[q.correct] && q.why)
    }
  }
  assert.equal(passedGrammar(perfect).length, 24)
})

test('original six retain their keys and N4 follows N5 without skipping a prerequisite', () => {
  assert.deepEqual(perfect.slice(0,6).map(r=>r.answers),['1201','0120','2012','1021','2101','0212'])
  assert.equal(grammar[12].id,'experience')
  assert.equal(grammarPath([...perfect.slice(0,11),perfect[12]]).length,11)
  assert.equal(grammarPath(perfect.slice(0,13)).length,13)
  assert.deepEqual(reviewSchedule(perfect, missedQuestions({...perfect[23],answers:'0000'})).map(r=>r.slot),[0,1,2])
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
  assert.equal(plan.after.xp, 480)
  assert.equal(plan.grammar[0].activity_day, 50)
  assert.deepEqual(planGuestImport(account, guest).grammar, [])
  assert.deepEqual(planGuestImport(guest, guest).grammar, [])
})
