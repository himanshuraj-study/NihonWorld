import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { papers, report, sections, remaining } from '../src/mockPaper.ts'

for (const [level,paper] of Object.entries(papers)) {
  test(level + ' has complete questions, sections and local audio', () => {
    assert.equal(paper.length,30)
    assert.deepEqual(sections.flatMap(s => paper.slice(s.start,s.end)),paper)
    for (const q of paper) {
      assert.ok(q.options[q.answer] && q.prompt && q.why)
      assert.equal(new Set(q.options).size,q.options.length)
      if (q.skill === 'Listening') assert.ok(existsSync(new URL('../public/audio/ja/listening/'+q.recording+'.wav',import.meta.url)))
    }
  })
  test(level + ' marks blanks, perfect and mixed papers and ranks weak areas', () => {
    const answers = paper.map(q => q.answer)
    assert.ok(report(paper,answers).every(s => s.right === s.total))
    assert.ok(report(paper,[]).every(s => !s.right))
    answers[0] = -1
    answers[29] = (answers[29]+1)%3
    const scores = report(paper,answers)
    assert.equal(scores[0].skill,'Listening')
    assert.deepEqual(scores[0].misses,[29])
    assert.equal(scores.reduce((n,s) => n+s.right,0),28)
  })
}
test('section deadline survives a background tab and never goes negative', () => {
  assert.equal(remaining(60000,0),60)
  assert.equal(remaining(60000,59999),1)
  assert.equal(remaining(60000,60000),0)
  assert.equal(remaining(60000,90000),0)
})
