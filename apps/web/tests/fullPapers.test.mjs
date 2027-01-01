import test from 'node:test'
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { fullPapers, examSections, report } from '../src/mockPaper.ts'
import { marks, total, trends } from '../src/mockStats.ts'

for (const [level, paper] of Object.entries(fullPapers)) {
  test(level + ' full paper content and timing', () => {
    const parts = examSections(level,true)
    assert.deepEqual(parts.map(s => s.minutes),level === 'N5' ? [20,40,30] : [25,55,35])
    assert.deepEqual(parts.flatMap(s => paper.slice(s.start,s.end)),paper)
    assert.equal(new Set(paper.map(q => q.prompt)).size,paper.length)
    for(const q of paper) {
      assert.ok(q.prompt && q.why && q.options[q.answer])
      assert.equal(q.options.length,q.skill === 'Listening' ? 3 : 4,q.prompt)
      assert.equal(new Set(q.options).size,q.options.length)
      if(q.skill === 'Reading' || q.skill === 'Listening') assert.ok(q.passage)
      if(q.skill === 'Listening') assert.ok(statSync(new URL('../public/audio/ja/listening/'+q.recording+'.wav',import.meta.url)).size > 48000)
    }
  })
  test(level + ' full scores use their own denominators', () => {
    const answers = paper.map(q => q.answer)
    const limits = marks(level,answers,true)
    assert.deepEqual(Object.values(limits),level==='N5'?[24,20,10,24]:[30,24,12,28])
    assert.equal(total(limits),paper.length)
    assert.ok(trends([limits],limits).skills.every(s => s.accuracy===1))
    answers[0] = -1
    assert.equal(report(paper,answers)[0].skill,'Vocabulary')
    assert.equal(total(marks(level,answers,true)),paper.length-1)
  })
}
