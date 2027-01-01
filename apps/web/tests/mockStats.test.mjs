import test from 'node:test'
import assert from 'node:assert/strict'
import { trends, marks, total, areas } from '../src/mockStats.ts'
import { papers } from '../src/mockPaper.ts'

test('first score has no change and blanks count as zero', () => {
  assert.equal(trends([]),null)
  const empty = marks('N4',[])
  assert.equal(total(empty),0)
  assert.equal(trends([empty]).change,null)
})
test('scores and direction use newest first and skills use their own totals', () => {
  const best = marks('N5',papers.N5.map(q=>q.answer))
  assert.deepEqual(best,areas)
  const partial = {...best,vocabulary:8,listening:4}
  const stats = trends([partial,best])
  assert.equal(stats.change,-4)
  assert.equal(stats.average,28)
  assert.equal(stats.best,30)
  assert.equal(stats.skills[0].area,'listening')
  assert.equal(trends([best,partial]).change,4)
  assert.equal(trends([best,best]).change,0)
})
