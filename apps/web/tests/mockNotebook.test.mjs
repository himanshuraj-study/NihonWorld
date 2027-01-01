import {test} from 'node:test'
import assert from 'node:assert/strict'
import {collect,question,retryEntry,mastered,validEntry} from '../src/mockNotebook.ts'
import {papers,fullPapers} from '../src/mockPaper.ts'

for (const level of ['N4','N5']) for(const full of [true,false]) {
  test(level + (full?' full':' short') + ' only stores attempted errors',()=>{
    const qs=(full?fullPapers:papers)[level]
    const answers=qs.map(q=>q.answer)
    answers[0]=-1
    answers[1]=99
    answers[2]=(answers[2]+1)%4
    const items=collect(level,full,answers,10)
    assert.equal(items.length,1)
    assert.equal(question(items[0]),qs[2])
    assert.ok(validEntry(items[0]))
    assert.ok(!validEntry({...items[0],slot:qs.length}))
    assert.ok(!validEntry({...items[0],stage:-1}))
  })
}
test('due days, reset, final mastery and duplicate grading',()=>{
  let [e]=collect('N5',false,[0],100)
  const correct=question(e).answer
  e=retryEntry(e,correct,100)
  assert.equal(e.due,101)
  assert.equal(retryEntry(e,correct,100),e)
  e=retryEntry(e,0,101)
  assert.equal(e.stage,0)
  for(const delay of [1,3,7,14]){
    const day=e.due
    e=retryEntry(e,correct,day)
    assert.equal(e.due,day+delay)
    assert.equal(mastered(e),false)
  }
  e=retryEntry(e,correct,e.due)
  assert.ok(mastered(e))
  assert.equal(retryEntry(e,0,200),e)
})
