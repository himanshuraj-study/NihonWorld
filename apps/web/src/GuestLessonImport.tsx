import { useEffect, useState } from 'react'
import { loadGuestLessons, uploadLessons, type LessonProgress } from './accountProgress.ts'
import { importAccountActivity, saveAccountAvatar } from './accountLearning.ts'
import type { ActivityDay } from './rewards.ts'
import { loadPracticeHistory, loadQuestReward } from './guestProgress.ts'
import { noticeboardQuest, trailQuest } from './noticeboardQuest.ts'
import { loadSettings } from './settings.ts'
import { defaultLook } from './avatar.ts'
import type { PracticeSession } from './practice.ts'

export function GuestLessonImport({ owner }: { owner: string }) {
  const [lessons, setLessons] = useState<LessonProgress>()
  const [guestActivity, setGuestActivity] = useState<{ history: PracticeSession[]; days: ActivityDay[] }>()
  const [copyAvatar, setCopyAvatar] = useState(false)
  const [guestSettings] = useState(loadSettings)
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
      if (copyAvatar) await saveAccountAvatar(owner, guestSettings, true)
      setState('saved')
    } catch {
      setState('failed')
    }
  }

  if (storageError) return <p role="status">Guest progress couldn’t be read from this browser.</p>
  if (!lessons || !guestActivity) return null
  const hasAvatar = Boolean(guestSettings.name || guestSettings.look.style !== defaultLook.style ||
    guestSettings.look.color !== defaultLook.color)
  const hasProgress = Object.keys(lessons).length > 0 || guestActivity.history.length > 0 || guestActivity.days.length > 0
  if (!hasProgress && !hasAvatar) return null
  if (state === 'saved') return <p className="notice" role="status">Guest progress copied to your account.</p>
  if (state === 'declined') return <p role="status">Guest progress stays in this browser.</p>

  return (
    <section className="notice" aria-label="Import guest progress">
      <p>{hasProgress ?
        'Copy this browser’s lesson scores, practice answers, activity dates and completed village quests to your account? We’ll keep your best scores and skip duplicate records.' :
        'Copy this browser’s guest avatar to your account?'}</p>
      {hasAvatar && <label><input type="checkbox" checked={copyAvatar} disabled={state === 'saving'}
        onChange={event => setCopyAvatar(event.target.checked)} /> Copy my display name and avatar if my account has no saved avatar</label>}
      {state === 'failed' && <p role="status">Import couldn’t finish. Retry to copy the remaining progress.</p>}
      <div className="actions">
        <button className="primary" disabled={state === 'saving' || (!hasProgress && !copyAvatar)} onClick={() => void requestImport()}>
          {state === 'saving' ? 'Importing…' : 'Import guest progress'}
        </button>
        <button disabled={state === 'saving'} onClick={() => setState('declined')}>Not now</button>
      </div>
    </section>
  )
}
