import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { assessmentItems, basicLessonIds, courseKanaCount, isLessonUnlocked, lessonIds, lessons, scoreAssessment } from '../src/vowels.ts'
import { kanaMark, kanaRecordingPath } from '../src/modifiedKana.ts'
import { toKatakana } from '../src/yoon.ts'
import { rhythmLessons, rhythmRecordingPath } from '../src/kanaRhythm.ts'

const correct = assessmentItems.map(item => item.reading)

test('timing cards and listening options each have a distinct bundled speech clip', () => {
  const words = new Set()
  for (const lesson of Object.values(rhythmLessons)) {
    for (const script of ['hiragana', 'katakana']) {
      for (const { kana } of lesson[script]) words.add(kana)
      for (const pair of lesson.listening[script]) {
        for (const kana of pair) words.add(kana)
      }
    }
  }

  const files = new Set()
  for (const kana of words) {
    const url = rhythmRecordingPath(kana, '/preview/')
    assert.match(url, /^\/preview\/audio\/ja\/rhythm\/[a-z]+\.wav$/, kana)
    assert.equal(files.has(url), false, kana)
    files.add(url)
    const clip = readFileSync(new URL(`../public/${url.slice('/preview/'.length)}`, import.meta.url))
    assert.equal(clip.toString('ascii', 0, 4), 'RIFF', kana)
    assert.equal(clip.toString('ascii', 8, 12), 'WAVE', kana)
    assert.ok(clip.length > 24000, kana)
  }
})

test('waits for all five answers', () => {
  assert.equal(scoreAssessment(correct.slice(0, 4)), null)
})

test('four correct answers pass the 70% threshold', () => {
  assert.deepEqual(scoreAssessment([...correct.slice(0, 4), 'wrong']), {
    correct: 4, total: 5, percentage: 80, passed: true,
  })
})

test('three correct answers fall below the threshold', () => {
  assert.deepEqual(scoreAssessment([...correct.slice(0, 3), 'wrong', 'wrong']), {
    correct: 3, total: 5, percentage: 60, passed: false,
  })
})

test('the K-row unlocks after the vowels assessment passes', () => {
  assert.equal(isLessonUnlocked('hiragana-vowels', {}), true)
  assert.equal(isLessonUnlocked('hiragana-k-row', {}), false)
  assert.equal(isLessonUnlocked('hiragana-k-row', { 'hiragana-vowels': { completed: true } }), true)
})

test('the S-row requires K-row completion and has independent assessment answers', () => {
  const progress = { 'hiragana-vowels': { completed: true } }
  assert.equal(isLessonUnlocked('hiragana-s-row', progress), false)
  assert.equal(isLessonUnlocked('hiragana-s-row', { ...progress, 'hiragana-k-row': { completed: false } }), false)
  assert.equal(isLessonUnlocked('hiragana-s-row', { ...progress, 'hiragana-k-row': { completed: true } }), true)
  const answers = lessons['hiragana-s-row'].assessment.map(item => item.reading)
  assert.equal(scoreAssessment(answers, 'hiragana-s-row')?.percentage, 100)
  assert.equal(scoreAssessment(answers, 'hiragana-k-row')?.percentage, 0)
})

test('the K-row is graded against its own kana', () => {
  const answers = lessons['hiragana-k-row'].assessment.map(item => item.reading)
  assert.equal(scoreAssessment(answers, 'hiragana-k-row')?.percentage, 100)
  assert.equal(scoreAssessment(correct, 'hiragana-k-row')?.percentage, 0)
})

test('the T-row unlocks after S-row completion and grades chi and tsu separately', () => {
  assert.equal(isLessonUnlocked('hiragana-t-row', { 'hiragana-k-row': { completed: true } }), false)
  assert.equal(isLessonUnlocked('hiragana-t-row', { 'hiragana-s-row': { completed: true } }), true)
  const answers = lessons['hiragana-t-row'].assessment.map(item => item.reading)
  assert.equal(scoreAssessment(answers, 'hiragana-t-row')?.percentage, 100)
  const swapped = answers.map(reading => reading === 'chi' ? 'tsu' : reading === 'tsu' ? 'chi' : reading)
  assert.equal(scoreAssessment(swapped, 'hiragana-t-row')?.passed, false)
})

test('the N-row follows the T-row and grades nu and ne independently', () => {
  const earlierProgress = { 'hiragana-s-row': { completed: true }, 'hiragana-t-row': { completed: false } }
  assert.equal(isLessonUnlocked('hiragana-n-row', earlierProgress), false)
  assert.equal(isLessonUnlocked('hiragana-n-row', { ...earlierProgress, 'hiragana-t-row': { completed: true } }), true)
  const answers = lessons['hiragana-n-row'].assessment.map(item => item.reading)
  const swapped = answers.map(reading => reading === 'nu' ? 'ne' : reading === 'ne' ? 'nu' : reading)
  assert.equal(scoreAssessment(answers, 'hiragana-n-row')?.passed, true)
  assert.equal(scoreAssessment(swapped, 'hiragana-n-row')?.percentage, 60)
})

test('the H-row follows the N-row and uses basic kana readings', () => {
  assert.equal(isLessonUnlocked('hiragana-h-row', { 'hiragana-t-row': { completed: true } }), false)
  assert.equal(isLessonUnlocked('hiragana-h-row', { 'hiragana-n-row': { completed: true } }), true)
  const answers = lessons['hiragana-h-row'].assessment.map(item => item.reading)
  const particleReadings = answers.map(reading => reading === 'ha' ? 'wa' : reading === 'he' ? 'e' : reading)
  assert.equal(scoreAssessment(answers, 'hiragana-h-row')?.percentage, 100)
  assert.equal(scoreAssessment(particleReadings, 'hiragana-h-row')?.percentage, 60)
})

test('the M-row requires H-row completion and has its own assessment', () => {
  assert.equal(isLessonUnlocked('hiragana-m-row', { 'hiragana-n-row': { completed: true } }), false)
  assert.equal(isLessonUnlocked('hiragana-m-row', { 'hiragana-h-row': { completed: true } }), true)
  const answers = lessons['hiragana-m-row'].assessment.map(item => item.reading)
  assert.equal(scoreAssessment(answers, 'hiragana-m-row')?.percentage, 100)
  assert.equal(scoreAssessment(answers, 'hiragana-h-row')?.percentage, 0)
})

test('the three-question Y-row unlocks after the M-row and keeps the 70% pass mark', () => {
  assert.equal(isLessonUnlocked('hiragana-y-row', { 'hiragana-h-row': { completed: true } }), false)
  assert.equal(isLessonUnlocked('hiragana-y-row', { 'hiragana-m-row': { completed: true } }), true)
  const answers = lessons['hiragana-y-row'].assessment.map(item => item.reading)
  assert.equal(scoreAssessment(answers, 'hiragana-y-row')?.percentage, 100)
  assert.equal(scoreAssessment([answers[0], answers[1], answers[0]], 'hiragana-y-row')?.passed, false)
})

test('the R-row follows the Y-row and distinguishes ru from ro', () => {
  assert.equal(isLessonUnlocked('hiragana-r-row', { 'hiragana-m-row': { completed: true } }), false)
  assert.equal(isLessonUnlocked('hiragana-r-row', { 'hiragana-y-row': { completed: true } }), true)
  const answers = lessons['hiragana-r-row'].assessment.map(item => item.reading)
  const swapped = answers.map(reading => reading === 'ru' ? 'ro' : reading === 'ro' ? 'ru' : reading)
  assert.equal(scoreAssessment(answers, 'hiragana-r-row')?.percentage, 100)
  assert.equal(scoreAssessment(swapped, 'hiragana-r-row')?.percentage, 60)
})

test('the final basic lesson follows the R-row and completes the 46 basic Hiragana', () => {
  assert.equal(isLessonUnlocked('hiragana-final-kana', { 'hiragana-y-row': { completed: true } }), false)
  assert.equal(isLessonUnlocked('hiragana-final-kana', { 'hiragana-r-row': { completed: true } }), true)
  const allKana = basicLessonIds.flatMap(id => lessons[id].cards.map(item => item.kana))
  assert.equal(allKana.length, 46)
  assert.equal(new Set(allKana).size, 46)
  assert.equal(scoreAssessment(['n', 'wa', 'wo'], 'hiragana-final-kana')?.passed, true)
  assert.equal(scoreAssessment(['n', 'wa', 'o'], 'hiragana-final-kana')?.passed, false)
})

test('every basic kana has a recording and every course kana has an assessment and base stroke paths', () => {
  const strokes = JSON.parse(readFileSync(new URL('../src/kanaStrokes.json', import.meta.url), 'utf8'))
  for (const { cards, assessment } of Object.values(lessons)) {
    assert.deepEqual(assessment.map(item => item.kana).sort(), cards.map(item => item.kana).sort())
    for (const card of cards) {
      const { kana, reading, recording: audio = reading } = card
      const mark = kanaMark(kana)
      if (kana.length === 1) assert.ok(strokes[mark?.base ?? kana]?.length, `${kana} must have base stroke data`)
      if (mark || kana.length > 1) {
        assert.equal(kanaRecordingPath(kana, reading, '/'), undefined)
        continue
      }
      const recording = readFileSync(new URL(`../public/audio/ja/${audio}.ogg`, import.meta.url))
      assert.equal(recording.toString('ascii', 0, 4), 'OggS', `${kana} must have an Ogg recording`)
    }
  }
})

test('modified kana rows unlock sequentially and share their grading keys with Supabase', () => {
  const migration = readFileSync(new URL('../../../supabase/migrations/20261226000200_modified_kana_progress.sql', import.meta.url), 'utf8')
  const newRows = lessonIds.slice(basicLessonIds.length, 15)
  assert.equal(newRows.length, 5)
  for (const [index, id] of newRows.entries()) {
    const previous = lessonIds[basicLessonIds.length + index - 1]
    const { cards, assessment } = lessons[id]
    const answers = assessment.map(card => card.reading)
    assert.equal(isLessonUnlocked(id, {}), false)
    assert.equal(isLessonUnlocked(id, { [previous]: { completed: true } }), true)
    assert.equal(scoreAssessment(answers, id)?.percentage, 100)
    assert.equal(scoreAssessment([...answers.slice(0, 3), 'x', 'x'], id)?.passed, false)
    assert.equal(scoreAssessment([...answers.slice(0, 4), 'x'], id)?.passed, true)
    const sqlArray = values => `array[${values.map(value => `'${value}'`).join(',')}]`
    assert.ok(migration.includes(`(${basicLessonIds.length + index + 1}, '${id}', ${sqlArray(answers)})`))
    assert.ok(migration.includes(`when '${id}' then ${sqlArray(cards.map(card => card.reading))}`))
  }
  assert.deepEqual(lessons['hiragana-d-row'].cards.slice(1, 3).map(card => card.reading), ['ji', 'zu'])
})

test('small kana keep both characters in Katakana and are graded in both scripts', () => {
  const migration = readFileSync(new URL('../../../supabase/migrations/20261228000100_yoon_progress.sql', import.meta.url), 'utf8')
  assert.equal(toKatakana('きゃ'), 'キャ')
  assert.equal(toKatakana('じゅ'), 'ジュ')
  for (const [id, previous, position] of [
    ['hiragana-yoon-basics', 'hiragana-p-row', 16],
    ['hiragana-yoon-more', 'hiragana-yoon-basics', 17],
  ]) {
    assert.equal(isLessonUnlocked(id, {}), false)
    assert.equal(isLessonUnlocked(id, { [previous]: { completed: true } }), true)
    const answers = lessons[id].assessment.map(card => card.reading)
    assert.equal(scoreAssessment([...answers.slice(0, 4), 'x', 'x'], id)?.passed, false)
    assert.equal(scoreAssessment([...answers.slice(0, 5), 'x'], id)?.passed, true)
    const key = `array[${answers.map(answer => `'${answer}'`).join(',')}]`
    assert.ok(migration.includes(`(${position}, '${id}', ${key})`))
    assert.ok(migration.includes(`when '${id}' then ${key}`))
  }
})

test('rhythm assessments use script-specific words and matching server keys', () => {
  const sql = readFileSync(new URL('../../../supabase/migrations/20261228000200_kana_rhythm_progress.sql', import.meta.url), 'utf8')
  assert.equal(courseKanaCount, 93)
  for (const [position, id, previous] of [
    [18, 'hiragana-small-tsu', 'hiragana-yoon-more'],
    [19, 'hiragana-long-vowels', 'hiragana-small-tsu'],
  ]) {
    const { hiragana, katakana } = rhythmLessons[id]
    const answers = hiragana.map(card => card.reading)
    const sqlKey = cards => `array[${cards.map(card => `'${card.reading}'`).join(',')}]`
    assert.ok(sql.includes(`(${position}, '${id}', ${sqlKey(hiragana)})`))
    assert.ok(sql.includes(`when '${id}' then ${sqlKey(katakana)}`))
    assert.equal(isLessonUnlocked(id, {}), false)
    assert.equal(isLessonUnlocked(id, { [previous]: { completed: true } }), true)
    assert.equal(scoreAssessment(answers, id)?.percentage, 100)
    assert.equal(scoreAssessment([answers[1], answers[0], ...answers.slice(2)], id)?.passed, false)
    for (const card of [...hiragana, ...katakana]) {
      assert.match(card.reading, /^[a-z]{1,12}$/)
      assert.equal(kanaRecordingPath(card.kana, card.reading, '/'), undefined)
    }
  }
})
