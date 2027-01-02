import test from 'node:test'
import assert from 'node:assert/strict'
import { stories, readingParts, missed } from '../src/stories.ts'
import { readFileSync } from 'node:fs'
import { checkpoint, spokenLine, validReading } from '../src/readingState.ts'

test('narration reads the original Japanese once without pronunciation annotations', () => {
  assert.equal(spokenLine(stories[0].lines[0][0]), '毎朝、わたしは七時に起きます。')
  for (const s of stories) for (const [line] of s.lines)
    assert.equal(spokenLine(line), line.replace(/\[.*?\]/g, ''))
})

test('saved checkpoints preserve high scores and agree with the server answer keys', () => {
  const sql = readFileSync(new URL('../../../supabase/migrations/20270101000600_reading_paths.sql', import.meta.url), 'utf8')
  for (const story of stories) {
    const correct = story.questions.map(q => q.correct)
    assert.ok(sql.includes("when '" + story.id + "' then '" + correct.join('') + "'"))
    const partial = checkpoint(story, correct.slice(0, 3))
    assert.equal(partial.best, -1)
    assert.deepEqual([...partial.answers].map(Number), correct.slice(0,3))
    assert.ok(validReading(JSON.parse(JSON.stringify(partial))))
    const full = checkpoint(story, correct, partial)
    assert.equal(full.best, 4)
    assert.equal(checkpoint(story, [0], full).best, 4)
    assert.equal(checkpoint(story, [0,0,0,0], full).best, 4)
    assert.throws(() => checkpoint(story, [3]))
    for (const answers of ['123', '00000', null]) assert.ok(!validReading({...full, answers}))
  }
})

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

test('each level includes six readings, paired dialogue and matching illustrations', () => {
  const art = readFileSync(new URL('../src/ReadingArt.tsx', import.meta.url),'utf8')
  for (const level of ['N5','N4']) {
    const group = stories.filter(s => (s.level ?? 'N5') === level)
    assert.equal(group.length,6)
    assert.ok(group.some(s=>s.roles) && group.some(s=>!s.roles))
    for (const story of group) {
      assert.ok(art.includes(story.id + ': <'))
      if (story.roles) {
        assert.equal(new Set(story.roles).size,2)
        assert.equal(story.lines.length % 2,0)
      }
    }
  }
})

test('each story has four supported questions and retries only incorrect items', () => {
  assert.equal(new Set(stories.map(s => s.id)).size, 12)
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
