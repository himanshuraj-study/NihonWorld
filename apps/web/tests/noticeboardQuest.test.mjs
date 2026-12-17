import assert from 'node:assert/strict'
import { test } from 'node:test'
import { noticeboardQuest, trailQuest } from '../src/noticeboardQuest.ts'
import { lessons, vowels } from '../src/vowels.ts'
import { guestRewards } from '../src/rewards.ts'
import { questStatus } from '../src/questJournal.ts'

test('journal distinguishes locked, available and independently completed quests', () => {
  const passed = ['hiragana-vowels']
  assert.equal(questStatus(noticeboardQuest, passed, []), 'Available')
  assert.equal(questStatus(trailQuest, passed, [noticeboardQuest.id]), 'Locked')
  passed.push('hiragana-k-row')
  assert.equal(questStatus(trailQuest, passed, []), 'Available')
  assert.equal(questStatus(trailQuest, passed, [trailQuest.id]), 'Completed')
  assert.equal(questStatus(noticeboardQuest, passed, [trailQuest.id]), 'Available')
})
import { moveInVillage, nearGuide } from '../src/villageMap.ts'

test('Aoi can be approached at the trail entrance and blocks her own tile', () => {
  const gate = { x: 10, y: 2 }
  assert.equal(nearGuide(gate), true)
  assert.equal(nearGuide({ x: 10, y: 3 }), false)
  assert.equal(moveInVillage(gate, 'left', true), gate)
})

test('trail cards use K-row clues and award a separate badge', () => {
  assert.notEqual(trailQuest.id, noticeboardQuest.id)
  assert.equal(trailQuest.prompts.length, 3)
  for (const prompt of trailQuest.prompts) {
    assert.ok(lessons['hiragana-k-row'].cards.some(card => card.word === prompt.word))
    assert.equal(prompt.choices.filter(choice => choice === prompt.word[0]).length, 1)
  }
  const stats = guestRewards(2, [], [], 0, trailQuest.xp)
  assert.equal(stats.xp, 70)
  assert.ok(stats.badges.includes(trailQuest.result))
  assert.ok(!stats.badges.includes(noticeboardQuest.result))
  assert.equal(guestRewards(2, [], [], noticeboardQuest.xp, trailQuest.xp).xp, 100)
})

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
