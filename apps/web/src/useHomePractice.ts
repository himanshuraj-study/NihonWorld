import { useEffect, useState } from 'react'
import { loadAccountPractice } from './accountLearning.ts'
import { loadPracticeHistory } from './guestProgress.ts'
import type { PracticeSession } from './practice.ts'
import { planPractice } from './studyPlan.ts'
import type { LessonId } from './vowels.ts'

type PracticeLoad = { status: 'loading' | 'error' } | { status: 'ready'; sessions: PracticeSession[] }

export function useHomePractice(owner: string | null, completed: readonly LessonId[], visible: boolean) {
  const [load, setLoad] = useState<PracticeLoad>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [now, setNow] = useState(Date.now)
  const enabled = visible && completed.length > 0

  useEffect(() => {
    if (!enabled) return
    let active = true
    void (owner ? loadAccountPractice(owner) : loadPracticeHistory()).then(sessions => {
      if (active) {
        setNow(Date.now())
        setLoad({ status: 'ready', sessions })
      }
    }).catch(() => {
      if (active) setLoad({ status: 'error' })
    })
    return () => { active = false }
  }, [owner, attempt, enabled])

  // Never show the last visit's suggestions while fresh history is pending.
  if (!enabled && load.status !== 'loading') setLoad({ status: 'loading' })
  const summary = planPractice(load.status === 'ready' ? load.sessions : [], completed, now)
  const next = summary.next
  useEffect(() => {
    if (!visible) return
    const midnight = new Date(now).setHours(24, 0, 0, 0)
    const delay = Math.min(next ?? midnight, midnight) - Date.now()
    const timer = window.setTimeout(() => setNow(Date.now()), Math.max(0, delay))
    return () => window.clearTimeout(timer)
  }, [visible, next, now])

  function retry() {
    setLoad({ status: 'loading' })
    setAttempt(value => value + 1)
  }
  return { ...summary, status: load.status, now, retry }
}

export type HomePractice = ReturnType<typeof useHomePractice>
