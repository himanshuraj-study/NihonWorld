import { buildPractice, shuffled } from './practice.ts'
import type { LessonId } from './vowels.ts'

// A generator can select three kana. Only the curriculum supplies answers and options.
export function senseiPractice(
  completed: readonly LessonId[] | null,
  select: (pool: string[]) => unknown = pool => shuffled(pool).slice(0, 3),
) {
  const cards = buildPractice(completed?.length ? completed : ['hiragana-vowels'],
    completed ? Math.random : () => 0.5)
  const fallback = cards.slice(0, 3)
  if (!completed) return { questions: fallback, replaced: false }
  try {
    const picks = select(cards.map(card => card.kana))
    if (Array.isArray(picks) && picks.length === 3 && new Set(picks).size === 3) {
      const questions = picks.flatMap(kana => cards.filter(card => card.kana === kana))
      if (questions.length === 3) return { questions, replaced: false }
    }
  } catch {
    // Local practice remains available if selection fails.
  }
  return { questions: fallback, replaced: true }
}
