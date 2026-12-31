import assert from 'node:assert/strict'
import { test } from 'node:test'
import { jlptCourses, searchVocabulary, vocabulary } from '../src/learningLibrary.ts'

test('the starter vocabulary uses unique IDs and can be searched by script, romaji or meaning', () => {
  assert.equal(new Set(vocabulary.map(word => word.id)).size, vocabulary.length)
  assert.deepEqual(searchVocabulary('  '), vocabulary)
  for (const query of ['いぬ', 'ＩＮＵ', 'dog inu']) {
    assert.ok(searchVocabulary(query).some(item => item.word === 'いぬ'))
  }
  assert.deepEqual(searchVocabulary('unmatched-query'), [])
})

test('the catalog includes all five JLPT levels in learner order', () => {
  assert.deepEqual(jlptCourses.map(course => course.level), ['N5', 'N4', 'N3', 'N2', 'N1'])
})

test('Kanji vocabulary includes the lesson examples and respects script and lesson filters', () => {
  assert.equal(searchVocabulary('', 'kanji').length, 300)
  const [volcano] = searchVocabulary('かざん volcano', 'kanji-nature')
  assert.equal(volcano.word, '火山')
  assert.ok(volcano.example.text.includes('火山'))
  assert.ok(volcano.example.reading.includes('かざん'))
  assert.match(volcano.example.translation, /volcano/)
  assert.deepEqual(searchVocabulary('火山', 'hiragana'), [])
  assert.deepEqual(searchVocabulary('火山', 'kanji-numbers'), [])
})
