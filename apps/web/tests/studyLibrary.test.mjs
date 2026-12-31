import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { chapters, gradeChapter, matchesChapter, passedChapter } from '../src/n5Chapters.ts'

test('all five chapters have complete examples, dialogue and distinct quiz options', () => {
  assert.equal(chapters.length, 5)
  assert.equal(new Set(chapters.map(c => c.id)).size, 5)
  for (const c of chapters) {
    assert.equal(new Set(c.words.map(w => w[0])).size, 10)
    assert.equal(c.patterns.length, 3)
    assert.equal(c.dialogue.length, 4)
    for (const line of [...c.words, ...c.dialogue, ...c.patterns.flatMap(p => p.slice(2)), c.model]) {
      assert.equal(line.length, 3)
      assert.ok(line.every(s => s.trim()))
    }
    assert.equal(c.quiz.length, 5)
    for (const [prompt, options, index, explanation] of c.quiz) {
      assert.equal(new Set(options).size, 3)
      assert.ok(prompt && options[index] && explanation)
    }
  }
})

test('account and guest answer keys agree, only four or five correct pass', () => {
  const sql = readFileSync(new URL('../../../supabase/migrations/20261231000600_study_library.sql', import.meta.url),'utf8')
  for (const c of chapters) {
    const answers = c.quiz.map(q => q[2])
    assert.ok(sql.includes("when '"+c.id+"' then '"+answers.join('')+"'"))
    for (let score = 0; score <= 5; score++) {
      const attempt = answers.map((a,i) => i < score ? a : (a+1)%3)
      assert.equal(gradeChapter(c,attempt),score)
      assert.equal(passedChapter(c,score),score >= 4)
    }
    assert.equal(passedChapter(c),false)
    for (const bad of [[],[0,1,1,0],[...answers,0],[1,2,3,0,1],[0,1,0,1,-1]]) {
      assert.throws(() => gradeChapter(c,bad))
    }
  }
})

test('search supports Japanese, English, romaji and unaccented words', () => {
  for (const [index,word] of [[0,'学生'],[0,' GAKUSEI '],[3,'cafe'],[4,'station'],[4,'駅']]) {
    assert.ok(matchesChapter(chapters[index],word))
  }
  assert.equal(chapters.filter(c => matchesChapter(c,'  ')).length,5)
  assert.equal(chapters.filter(c => matchesChapter(c,'xyzxyz')).length,0)
})
