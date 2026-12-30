import type { PracticeSession } from './practice.ts'
import { localDay } from './rewards.ts'
import { lessons, type LessonId } from './vowels.ts'

type Score = { correct: number; total: number }

export function accuracy(score: Score) {
  return score.total ? Math.round(100 * score.correct / score.total) : undefined
}

export function practiceAnalytics(history: readonly PracticeSession[], completed: readonly LessonId[], today = localDay()) {
  const eligible = new Set(completed.flatMap(id => lessons[id].cards.map(card => card.kana)))
  const byKana = new Map<string, Score>()
  const days = Array.from({ length: 7 }, (_, i) => ({ day: today - 6 + i, correct: 0, total: 0 }))
  const overall = { correct: 0, total: 0 }
  const current = { correct: 0, total: 0 }
  const previous = { correct: 0, total: 0 }

  for (const session of history) {
    const age = today - (session.activityDay ?? localDay(session.finishedAt))
    if (session.mode === 'cards' || age < 0) continue
    for (const answer of session.answers) {
      if (answer.rating || answer.submitted === undefined || !eligible.has(answer.kana)) continue
      const score = byKana.get(answer.kana) ?? { correct: 0, total: 0 }
      byKana.set(answer.kana, score)
      const counters = [overall, score]
      if (age < 7) counters.push(current, days[6 - age])
      else if (age < 14) counters.push(previous)
      for (const counter of counters) {
        counter.total++
        if (answer.expected === answer.submitted) counter.correct++
      }
    }
  }

  const ranked = [...byKana].map(([kana, score]) => ({ kana, ...score, rate: score.correct / score.total }))
  const weakest = ranked.filter(item => item.rate < 0.8)
    .sort((a, b) => a.rate - b.rate || b.total - a.total).slice(0, 5)
  const strongest = ranked.filter(item => item.rate >= 0.8)
    .sort((a, b) => b.rate - a.rate || b.total - a.total).slice(0, 5)
  return { overall, current, previous, days, weakest, strongest }
}
