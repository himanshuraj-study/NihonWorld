import { shuffled } from './practice.ts'
import { kanjiLessons, type KanjiCard } from './kanjiCourse.ts'

export { kanjiLessons }
export const kanjiStarter = kanjiLessons[0].cards

export type KanjiQuestion = {
  id: string
  card: KanjiCard
  skill: 'meaning' | 'reading'
  answer: string
  options: string[]
}

export function buildKanjiPractice(random = Math.random, cards: readonly KanjiCard[] = kanjiStarter): KanjiQuestion[] {
  return shuffled(cards, random).flatMap(card =>
    (['meaning', 'reading'] as const).map(skill => ({
      id: `${card.id}:${skill}`,
      card,
      skill,
      answer: card[skill],
      options: shuffled(cards.map(item => item[skill]), random),
    })),
  )
}

export function scoreKanjiPractice(questions: readonly KanjiQuestion[], answers: readonly string[]) {
  if (answers.length !== questions.length) return null
  const misses = questions.filter((question, index) => question.answer !== answers[index])
  return { correct: questions.length - misses.length, total: questions.length, misses }
}
