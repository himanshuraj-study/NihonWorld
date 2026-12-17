import assert from 'node:assert/strict'
import { test } from 'node:test'
import { IDBFactory } from 'fake-indexeddb'
import {
  claimQuestReward, loadPracticeHistory, loadProgress, loadQuestReward, savePracticeSession, saveProgress,
} from '../src/guestProgress.ts'
import { noticeboardQuest, trailQuest } from '../src/noticeboardQuest.ts'
import { guestRewards, localDay } from '../src/rewards.ts'
import { scoreAssessment } from '../src/vowels.ts'

const lesson = 'hiragana-vowels'

test('a version-one guest keeps their best score and can complete each quest once', async () => {
  globalThis.indexedDB = new IDBFactory()
  await new Promise((resolve, reject) => {
    const request = indexedDB.open('nihonworld-guest', 1)
    request.onupgradeneeded = () => {
      request.result.createObjectStore('lesson-progress')
        .put({ version: 1, bestScore: 60, completed: false }, lesson)
    }
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      request.result.close()
      resolve()
    }
  })
  const perfect = scoreAssessment(['u', 'a', 'o', 'i', 'e'])
  assert.equal((await loadProgress(lesson)).bestScore, 60)
  const results = await Promise.all([saveProgress(lesson, perfect), saveProgress(lesson, perfect)])
  assert.deepEqual(results.map(result => result.xp).sort((a, b) => a - b), [0, 20])
  const failed = await saveProgress(lesson, scoreAssessment(['a', 'a', 'a', 'a', 'a']))
  assert.equal(failed.xp, 0)
  assert.equal(failed.saved.bestScore, 100)
  assert.equal(failed.saved.completed, true)

  const claims = await Promise.all([claimQuestReward(noticeboardQuest), claimQuestReward(noticeboardQuest)])
  assert.equal(claims.filter(claim => claim.firstCompletion).length, 1)
  assert.equal(await loadQuestReward(trailQuest), undefined)
  assert.equal((await claimQuestReward(trailQuest)).firstCompletion, true)
  const [saved, board, trail] = await Promise.all([
    loadProgress(lesson), loadQuestReward(noticeboardQuest), loadQuestReward(trailQuest),
  ])
  const days = [...saved.days, ...board.days, ...trail.days]
  assert.deepEqual(days, Array(3).fill(localDay()))
  const rewards = guestRewards(1, days, [], board.xp, trail.xp)
  assert.equal(rewards.xp, 80)
  assert.equal(rewards.streak, 1)
  assert.ok(rewards.badges.includes('Noticeboard restored'))
  assert.ok(rewards.badges.includes('Trail cards restored'))
})

test('practice retries preserve the original save and only due reviews earn repeat XP', async () => {
  globalThis.indexedDB = new IDBFactory()
  const finishedAt = new Date(2026, 11, 17, 12).getTime()
  const first = {
    id: 'first', mode: 'mixed', finishedAt,
    answers: [{ lessonId: lesson, kana: 'あ', expected: 'a', submitted: 'a' }],
  }
  assert.equal(await savePracticeSession(first), 10)
  assert.equal(await savePracticeSession({ ...first, finishedAt: finishedAt + 500, answers: [] }), 0)
  assert.deepEqual(await loadPracticeHistory(), [{ ...first, activityDay: localDay(finishedAt) }])
  assert.equal(await savePracticeSession({ ...first, id: 'early', finishedAt: finishedAt + 1000 }), 0)
  const due = new Date(2026, 11, 18, 12).getTime()
  assert.equal(await savePracticeSession({ ...first, id: 'due', finishedAt: due }), 10)
  assert.equal(await savePracticeSession({ ...first, id: 'due-again', finishedAt: due }), 0)
  assert.equal(guestRewards(0, [], await loadPracticeHistory(), 0).xp, 20)
})
