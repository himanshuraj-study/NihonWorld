import test from 'node:test'
import assert from 'node:assert/strict'
import { stories, readingParts, missed } from '../src/stories.ts'

test('story readings cover every kanji and keep kana endings outside ruby', () => {
  assert.deepEqual(readingParts('飲[の]みます。'), [{text:'飲', reading:'の'}, {text:'みます。', reading:undefined}])
  for (const story of stories) {
    for (const [line, translation] of story.lines) {
      assert.ok(translation)
      const parts = readingParts(line)
      assert.equal(parts.map(p => p.text).join(''), line.replace(/\[.*?\]/g,''))
      for (const p of parts) assert.equal(Boolean(p.reading), /\p{Script=Han}/u.test(p.text))
    }
    for (const [word, kana, meaning] of story.words) {
      assert.ok(meaning && kana && story.lines.some(([ja]) => ja.replace(/\[.*?\]/g,'').includes(word)))
    }
  }
})

test('each story has four supported questions and retries only incorrect items', () => {
  assert.equal(new Set(stories.map(s => s.id)).size, 3)
  for (const {questions, lines} of stories) {
    assert.equal(questions.length, 4)
    for (const q of questions) {
      assert.ok(lines[q.line] && q.why && q.choices[q.correct])
      assert.equal(new Set(q.choices).size, 3)
    }
    const answers = questions.map(q => q.correct)
    assert.deepEqual(missed(questions, answers), [])
    assert.deepEqual(missed(questions, answers.map(i => (i + 1) % 3)), questions)
    answers[2] = (answers[2] + 1) % 3
    assert.deepEqual(missed(questions, answers), [questions[2]])
    assert.deepEqual(missed([questions[2]], [questions[2].correct]), [])
  }
})
