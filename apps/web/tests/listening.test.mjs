import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dialogues } from '../src/listening.ts'
import { listeningPlan } from '../src/listeningState.ts'
import { missed } from '../src/stories.ts'
import { phrases } from '../src/senseiPhrases.ts'

test('listening revision groups the oldest due scene, keeps partial quizzes and skips future items', () => {
  const rows = [
    { scene: 'bus', answers: '10', reviews: { 0: {due:'2027-01-04'} } },
    { scene: 'cafe', answers: '', reviews: { 0: {due:'2027-01-04'}, 1: {due:'2027-01-05'}, 2: {due:'2027-01-02'} } },
    { scene: 'retired', answers: '', reviews: { 0: {due:'2026-12-20'} } },
  ]
  const plan = listeningPlan(rows,'2027-01-04')
  assert.equal(plan.resume,'bus')
  assert.equal(plan.count,3)
  assert.equal(plan.first.id,'cafe')
  assert.deepEqual(plan.questions,[dialogues[0].questions[2],dialogues[0].questions[0]])
  assert.equal(plan.next,'2027-01-05')
  assert.equal(listeningPlan(rows,'2027-01-01').count,0)
  assert.equal(listeningPlan([]).first,undefined)
})

test('server grading keys match all published listening quizzes', () => {
  const sql = readFileSync(new URL('../../../supabase/migrations/20270101000700_listening_sync.sql', import.meta.url),'utf8')
  for (const d of dialogues) assert.ok(sql.includes("when '" + d.id + "' then '" + d.questions.map(q => q.correct).join('') + "'"))
})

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

test('both levels have six scenes with four ordered playback cues inside each recording', () => {
  for (const level of ['N5','N4']) assert.equal(dialogues.filter(d => d.level === level).length, 6)
  for (const { id, starts, lines } of dialogues) {
    const wav = readFileSync(new URL('../public/audio/ja/listening/' + id + '.wav', import.meta.url))
    assert.equal(starts.length, lines.length)
    assert.equal(starts[0], 0)
    starts.forEach((start,i) => {
      const end = starts[i+1] ?? (wav.length-44)/48000
      assert.ok(end > start + .5, id)
      assert.ok(Math.abs(wav.readInt16LE(44 + Math.round(start*24000)*2)) < 500, id)
    })
  }
})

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
