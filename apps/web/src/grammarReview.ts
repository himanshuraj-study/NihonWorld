import { grammar, grammarScore, type GrammarAttempt } from './grammar.ts'
import { intervals, practiceLength } from './practice.ts'

// Quiz slots are stable within each lesson, just like the saved answer strings.
export type Review = { lesson: string; slot: number; stage: number; due: number }
export const reviewKey = (r: Review) => r.lesson + ':' + r.slot

export function missedQuestions(row: GrammarAttempt): Review[] {
  if (grammarScore(row) < 0) return []
  const lesson = grammar.find(item => item.id === row.lesson)!
  return lesson.quiz.flatMap((q, slot) => Number(row.answers[slot]) === q.correct ? [] :
    [{ lesson: row.lesson, slot, stage: 0, due: row.activity_day }])
}

export function reviewSchedule(rows: GrammarAttempt[], saved: Review[]) {
  // Older quizzes have only a best answer string. Explicit reviews take priority.
  const items = new Map<string, Review>()
  for (const r of [...rows.flatMap(missedQuestions), ...saved]) {
    if (!r || !rows.some(row => row.lesson === r.lesson) ||
      !Number.isInteger(r.slot) || !grammar.find(item => item.id === r.lesson)?.quiz[r.slot] ||
      !Number.isInteger(r.stage) || r.stage < 0 || r.stage > intervals.length + 1 ||
      !Number.isInteger(r.due) || r.due < 0) continue
    items.set(reviewKey(r), r)
  }
  return [...items.values()].filter(r => r.stage <= intervals.length).sort((a,b) => a.due - b.due)
}

export function reviewRound(schedule: Review[], today: number) {
  return schedule.filter(r => r.due <= today).slice(0, practiceLength)
}

export function gradeReview(item: Review, correct: boolean, today: number): Review {
  if (!correct) return { ...item, stage: 0, due: today }
  return { ...item, stage: item.stage + 1, due: today + (intervals[item.stage] ?? 0) }
}
