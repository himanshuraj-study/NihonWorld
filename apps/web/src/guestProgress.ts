import type { AssessmentResult, LessonId } from './vowels.ts'
import type { Quest } from './noticeboardQuest.ts'
import { practiceTimeline, type PracticeSession } from './practice.ts'
import { localDay } from './rewards.ts'

export type GuestProgress = {
  version: 1
  bestScore: number
  completed: boolean
  days?: number[]
}

const storeName = 'lesson-progress'
const questStore = 'quest-rewards'
const practiceStore = 'practice-sessions'

type QuestReward = {
  xp: number
  days?: number[]
}

function openProgress(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('nihonworld-guest', 3)
    request.onupgradeneeded = ({ oldVersion }) => {
      if (oldVersion < 1) request.result.createObjectStore(storeName)
      if (oldVersion < 2) request.result.createObjectStore(questStore)
      if (oldVersion < 3) request.result.createObjectStore(practiceStore, { keyPath: 'id' })
    }
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result)
  })
}

export async function loadPracticeHistory(): Promise<PracticeSession[]> {
  const database = await openProgress()
  try {
    return await new Promise((resolve, reject) => {
      const request = database.transaction(practiceStore).objectStore(practiceStore).getAll()
      request.onsuccess = () => resolve(request.result as PracticeSession[])
      request.onerror = () => reject(request.error)
    })
  } finally {
    database.close()
  }
}

export async function savePracticeSession(session: PracticeSession): Promise<number> {
  const database = await openProgress()
  try {
    return await new Promise<number>((resolve, reject) => {
      const transaction = database.transaction(practiceStore, 'readwrite')
      const store = transaction.objectStore(practiceStore)
      const request = store.getAll()
      let xp = 0
      request.onsuccess = () => {
        const before = request.result as PracticeSession[]
        if (before.some(item => item.id === session.id)) return
        const after = [...before, session]
        xp = practiceTimeline(after).rewardedSessions > practiceTimeline(before).rewardedSessions ? 10 : 0
        store.add({ ...session, activityDay: localDay(session.finishedAt) })
      }
      transaction.oncomplete = () => resolve(xp)
      transaction.onabort = () => reject(transaction.error ?? new Error('Practice session save aborted'))
    })
  } finally {
    database.close()
  }
}

export async function loadProgress(lessonKey: LessonId): Promise<GuestProgress | undefined> {
  const database = await openProgress()
  try {
    return await new Promise((resolve, reject) => {
      const read = database.transaction(storeName).objectStore(storeName).get(lessonKey)
      read.onsuccess = () => resolve(read.result as GuestProgress | undefined)
      read.onerror = () => reject(read.error)
    })
  } finally {
    database.close()
  }
}

export async function saveProgress(lessonKey: LessonId, result: AssessmentResult): Promise<{ saved: GuestProgress; xp: number }> {
  const database = await openProgress()
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(storeName, 'readwrite')
      const store = transaction.objectStore(storeName)
      const request = store.get(lessonKey)
      let progress: GuestProgress
      let xp = 0

      request.onsuccess = () => {
        const previous = request.result as GuestProgress | undefined
        if (result.passed && !previous?.completed) xp = 20
        progress = {
          version: 1,
          bestScore: Math.max(previous?.bestScore ?? 0, result.percentage),
          completed: result.passed || previous?.completed === true,
          days: [...new Set([...(previous?.days ?? []), localDay()])],
        }
        store.put(progress, lessonKey)
      }
      transaction.oncomplete = () => resolve({ saved: progress, xp })
      transaction.onabort = () => reject(transaction.error ?? new Error('Progress update aborted'))
    })
  } finally {
    database.close()
  }
}

export async function loadQuestReward(quest: Quest): Promise<QuestReward | undefined> {
  const database = await openProgress()
  try {
    return await new Promise((resolve, reject) => {
      const read = database.transaction(questStore).objectStore(questStore).get(quest.id)
      read.onsuccess = () => resolve(read.result as QuestReward | undefined)
      read.onerror = () => reject(read.error)
    })
  } finally {
    database.close()
  }
}

export async function claimQuestReward(quest: Quest): Promise<{ xp: number; firstCompletion: boolean }> {
  const database = await openProgress()
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(questStore, 'readwrite')
      const store = transaction.objectStore(questStore)
      const request = store.get(quest.id)
      let result: { xp: number; firstCompletion: boolean }
      request.onsuccess = () => {
        const previous = request.result as QuestReward | undefined
        result = { xp: previous?.xp ?? quest.xp, firstCompletion: !previous }
        const days = [...new Set([...(previous?.days ?? []), localDay()])]
        store.put({ xp: result.xp, days }, quest.id)
      }
      transaction.oncomplete = () => resolve(result)
      transaction.onabort = () => reject(transaction.error ?? new Error('Quest reward update aborted'))
    })
  } finally {
    database.close()
  }
}
