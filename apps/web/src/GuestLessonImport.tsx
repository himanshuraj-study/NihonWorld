import { useEffect, useState } from 'react'
import { loadGuestLessons, uploadLessons, type LessonProgress } from './accountProgress.ts'
import { importAccountActivity } from './accountLearning.ts'
import type { ActivityDay } from './rewards.ts'
import { loadPracticeHistory, loadQuestReward } from './guestProgress.ts'
import { noticeboardQuest, trailQuest } from './noticeboardQuest.ts'
import type { PracticeSession } from './practice.ts'

export function GuestLessonImport({ owner }: { owner: string }) {
  const [lessons, setLessons] = useState<LessonProgress>()
  const [guestActivity, setGuestActivity] = useState<{ history: PracticeSession[]; days: ActivityDay[] }>()
  const [state, setState] = useState<'idle' | 'declined' | 'saving' | 'saved' | 'failed'>('idle')
  const [storageError, setStorageError] = useState(false)

  useEffect(() => {
    let active = true
    void Promise.all([loadGuestLessons(), loadPracticeHistory(), loadQuestReward(noticeboardQuest), loadQuestReward(trailQuest)])
    .then(([result, history, board, trail]) => {
      if (!active) return
      const days: ActivityDay[] = [...new Set(Object.values(result).flatMap(lesson => lesson.days ?? []))]
        .map(activity_day => ({ source: 'lesson', activity_day }))
      if (board) for (const activity_day of board.days?.length ? board.days : [-1]) days.push({ source: 'noticeboard', activity_day })
      if (trail) for (const activity_day of trail.days?.length ? trail.days : [-1]) days.push({ source: 'trail', activity_day })
      setLessons(result)
      setGuestActivity({ history, days })
    }).catch(() => {
      if (active) setStorageError(true)
    })
    return () => { active = false }
  }, [])

  async function requestImport() {
    if (!lessons || !guestActivity || state === 'saving') return
    setState('saving')
    try {
      const importScores = Object.fromEntries(Object.entries(lessons)
        .map(([id, progress]) => [id, Math.round(progress.bestScore)]))
      if (Object.keys(importScores).length > 0) await uploadLessons(owner, { import_scores: importScores })
      await importAccountActivity(owner, guestActivity.history, guestActivity.days)
      setState('saved')
    } catch {
      setState('failed')
    }
  }

  if (storageError) return <p role="status">Guest progress couldn’t be read from this browser.</p>
  if (!lessons || !guestActivity) return <p role="status">Checking this browser for guest progress…</p>
  const hasProgress = Object.keys(lessons).length > 0 || guestActivity.history.length > 0 || guestActivity.days.length > 0
  if (!hasProgress) return <p role="status">This browser has no saved guest learning progress to import.</p>
  if (state === 'saved') return <p className="notice" role="status">Guest progress copied to your account.</p>
  if (state === 'declined') return <p role="status">Guest progress stays in this browser.</p>

  return (
    <section className="notice" aria-label="Import guest progress">
      <p>Copy this browser’s lesson scores, practice answers, activity dates and completed village quests to your account? We’ll keep your best scores and skip duplicate records. Your account name and avatar stay as they are.</p>
      {state === 'failed' && <p role="status">Import couldn’t finish. Retry to copy the remaining progress.</p>}
      <div className="actions">
        <button className="primary" disabled={state === 'saving'} onClick={() => void requestImport()}>
          {state === 'saving' ? 'Importing…' : 'Import guest progress'}
        </button>
        <button disabled={state === 'saving'} onClick={() => setState('declined')}>Not now</button>
      </div>
    </section>
  )
}
