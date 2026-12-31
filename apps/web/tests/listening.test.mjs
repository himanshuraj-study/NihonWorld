import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dialogues } from '../src/listening.ts'
import { missed } from '../src/stories.ts'
import { phrases } from '../src/senseiPhrases.ts'

const tutorClips = ['focus', 'general', 'vowels', 'kana', 'particle', 'review'].map(id => ({ id }))
for (const [folder, items] of [['listening', dialogues], ['sensei', [...phrases, ...tutorClips]]]) {
  test(folder + ' prompts have distinct, non-silent 24 kHz mono recordings', () => {
    assert.equal(new Set(items.map(item => item.id)).size, items.length)
    for (const item of items) {
      const wav = readFileSync(new URL('../public/audio/ja/' + folder + '/' + item.id + '.wav', import.meta.url))
      assert.equal(wav.toString('ascii',8,12), 'WAVE')
      assert.equal(wav.readUInt16LE(22), 1)
      assert.equal(wav.readUInt32LE(24), 24000)
      assert.equal(wav.readUInt16LE(34), 16)
      let voiced = 0
      for (let i=44; i<wav.length; i+=2) if (Math.abs(wav.readInt16LE(i)) > 500) voiced++
      assert.ok(voiced > (folder === 'sensei' ? 2400 : 24000))
    }
  })
}

test('each listening answer cites a line and only misses repeat', () => {
  for (const {questions, lines} of dialogues) {
    assert.equal(questions.length, 3)
    assert.equal(lines.length, 4)
    for (const [ja,en] of lines) assert.ok(ja && en)
    for (const q of questions) {
      assert.ok(lines[q.line] && q.why && q.choices[q.correct])
      assert.equal(new Set(q.choices).size, 3)
    }
    const answers = questions.map(q => q.correct)
    assert.deepEqual(missed(questions, answers), [])
    assert.deepEqual(missed(questions, answers.map(i => (i + 1) % 3)), questions)
    answers[0] = (answers[0] + 1) % 3
    assert.deepEqual(missed(questions, answers), [questions[0]])
  }
})
