import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mastery, recommend } from '../src/mastery.ts'

test('recommend a missing skill for due kana before weak and newly unlocked items', () => {
  const skills = new Set(['recognition'])
  const evidence = new Map([['い', { skills }]])
  const suggest = () => recommend(['hiragana-vowels'], evidence, ['い'], ['あ'])
  assert.equal(suggest().mode, 'typing')
  skills.add('typing')
  assert.equal(suggest().mode, 'listening')
  assert.deepEqual(suggest().focus.slice(0, 2), ['い', 'あ'])
})

test('mastery requires three skills over two days and resets after consecutive misses', () => {
  const history = []
  function attempt(mode, day, submitted = 'a') {
    history.push({ mode, activityDay: day, finishedAt: history.length,
      answers: [{ kana: 'あ', expected: 'a', submitted, correction: 'a' }] })
    return mastery(history).get('あ').mastered
  }
  attempt('mixed', 1)
  attempt('typing', 1)
  assert.equal(attempt('listening', 1), false)
  assert.equal(mastery(history).get('あ').recalls, 3)
  assert.equal(attempt('cards', 2), false)
  assert.equal(attempt('matching', 2), true)
  assert.equal(attempt('mixed', 2, 'i'), true)
  attempt('typing', 2)
  assert.equal(attempt('mixed', 3, 'i'), true)
  assert.equal(attempt('typing', 3, 'i'), false)
  assert.equal(mastery(history).get('あ').recalls, 0)
  assert.equal(attempt('typing', 4), false)
})
