import { test } from 'node:test'
import assert from 'node:assert/strict'
import { checkpointKey, greeting, readCheckpoint } from '../src/npcMemory.ts'
import { noticeboardQuest, trailQuest } from '../src/noticeboardQuest.ts'
import { lessonIds } from '../src/vowels.ts'

test('quest checkpoints stay separate and reject invalid indexes', () => {
  assert.notEqual(checkpointKey(trailQuest), checkpointKey(noticeboardQuest))
  for (const value of [null, 'invalid', '-1', '1.5', '3']) {
    assert.equal(readCheckpoint(trailQuest, value), 0)
  }
  assert.equal(readCheckpoint(trailQuest, '2'), 2)
  assert.match(greeting(trailQuest, lessonIds.slice(0, 2), false, 2), /2 of 3/)
})

test('completed dialogue takes priority over checkpoints and recognizes later lessons', () => {
  const passed = lessonIds.slice(0, 3)
  assert.match(greeting(noticeboardQuest, passed, false, 0), /faded/)
  assert.match(greeting(noticeboardQuest, passed, true, 1), /station.*S-row/)
  assert.match(greeting(trailQuest, lessonIds.slice(0, 10), true, 0), /cards.*all ten basic/)
  assert.match(greeting(trailQuest, lessonIds, true, 0), /cards.*all Hiragana lessons/)
})
