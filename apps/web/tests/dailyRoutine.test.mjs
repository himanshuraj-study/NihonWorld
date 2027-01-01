import test from 'node:test'
import assert from 'node:assert/strict'
import { dailyRoutine } from '../src/dailyRoutine.ts'
const row = {lesson:'N5-short',slot:10,stage:0,choice:0,due:8}

test('every daily budget is allocated once, with both reviews ahead of new material',()=>{
  for(const minutes of [5,10,15,30]){
    const plan=dailyRoutine(minutes,8,true,true,[row])
    assert.deepEqual(plan.steps.map(s=>s.activity),['notebook','kana','lesson','prep'])
    assert.equal(plan.steps.reduce((sum,s)=>sum+s.minutes,0),minutes)
    assert.equal(plan.skill,'Grammar')
    assert.equal(plan.due,1)
  }
})
test('upcoming mistakes guide practice without early grading and mastery removes them',()=>{
  const plan=dailyRoutine(10,7,false,true,[row,{...row,stage:5,due:1,slot:20}])
  assert.equal(plan.skill,'Grammar')
  assert.equal(plan.due,0)
  assert.deepEqual(plan.steps.map(s=>s.activity),['lesson','kana','prep'])
})
test('new learners start with a lesson and rotate skills',()=>{
  const plans=[0,1,2,3].map(day=>dailyRoutine(5,day,false,false,[]))
  assert.equal(new Set(plans.map(p=>p.skill)).size,4)
  assert.ok(plans.every(p=>p.steps[0].activity==='lesson' && !p.weak))
})
