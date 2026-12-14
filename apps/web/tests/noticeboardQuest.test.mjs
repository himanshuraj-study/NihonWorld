import assert from 'node:assert/strict'
import { test } from 'node:test'
import { noticeboardQuest } from '../src/noticeboardQuest.ts'
import { vowels } from '../src/vowels.ts'

test('the noticeboard uses words from the prerequisite lesson and has one correct choice per prompt', () => {
  assert.equal(noticeboardQuest.xp, 30)
  assert.equal(noticeboardQuest.prompts.length, 3)
  for (const prompt of noticeboardQuest.prompts) {
    assert.ok(vowels.some(card => card.word === prompt.word))
    assert.equal(prompt.word[0], prompt.kana)
    assert.equal(new Set(prompt.choices).size, prompt.choices.length)
    assert.equal(prompt.choices.filter(choice => choice === prompt.kana).length, 1)
  }
})
