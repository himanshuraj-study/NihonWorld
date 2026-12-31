import type { LessonProgress } from './accountProgress.ts'
import { buildPractice, dailyQuestions, practiceLength, practiceReview, type PracticeSession } from './practice.ts'
import { challengeDays, localDay } from './rewards.ts'
import { lessonIds, type LessonId } from './vowels.ts'

export type PlanRound = 'review' | 'challenge'

export function planLesson(progress: LessonProgress, current: LessonId, resume: boolean) {
  if (lessonIds.every(id => progress[id]?.completed)) {
    const weakest = lessonIds.reduce((best, id) =>
      (progress[id]?.bestScore ?? 100) < (progress[best]?.bestScore ?? 100) ? id : best)
    return { id: weakest, action: 'Revisit' }
  }
  return { id: current, action: resume ? 'Resume' : progress[current] ? 'Retry' : 'Learn' }
}

export function planPractice(history: PracticeSession[], completed: readonly LessonId[], now: number) {
  const summary = practiceReview(history, completed, now)
  const missed = summary.review.map(answer => answer.kana)
  const focus = summary.due.length ? summary.due : missed
  return {
    ...summary,
    focus: focus.slice(0, practiceLength),
    wonToday: challengeDays(history).has(localDay(now)),
  }
}

// Recheck the saved history at launch in case the last round changed on another device.
export function planQuestions(round: PlanRound, history: PracticeSession[], completed: readonly LessonId[], now: number) {
  const { focus, due, review, wonToday } = planPractice(history, completed, now)
  if (round === 'challenge') {
    if (wonToday) return []
    return dailyQuestions(completed, [...new Set([...due, ...review.map(item => item.kana)])])
  }
  if (!focus.length) return []
  return buildPractice(completed, Math.random, focus).filter(question => focus.includes(question.kana))
}
