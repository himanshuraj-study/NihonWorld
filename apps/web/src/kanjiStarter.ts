import { shuffled } from './practice.ts'

export const kanjiStarter = [
  { id: 'mountain', character: '山', reading: 'やま', romaji: 'yama', meaning: 'mountain',
    example: '高い山', exampleReading: 'たかいやま', translation: 'a tall mountain' },
  { id: 'river', character: '川', reading: 'かわ', romaji: 'kawa', meaning: 'river',
    example: '川のそば', exampleReading: 'かわのそば', translation: 'by the river' },
  { id: 'tree', character: '木', reading: 'き', romaji: 'ki', meaning: 'tree',
    example: '大きな木', exampleReading: 'おおきなき', translation: 'a big tree' },
  { id: 'water', character: '水', reading: 'みず', romaji: 'mizu', meaning: 'water',
    example: '水を飲む', exampleReading: 'みずをのむ', translation: 'to drink water' },
] as const

type KanjiCard = typeof kanjiStarter[number]
export type KanjiQuestion = {
  id: string
  card: KanjiCard
  skill: 'meaning' | 'reading'
  answer: string
  options: string[]
}

export function buildKanjiPractice(random = Math.random): KanjiQuestion[] {
  return shuffled(kanjiStarter, random).flatMap(card =>
    (['meaning', 'reading'] as const).map(skill => ({
      id: `${card.id}:${skill}`,
      card,
      skill,
      answer: card[skill],
      options: shuffled(kanjiStarter.map(item => item[skill]), random),
    })),
  )
}

export function scoreKanjiPractice(questions: readonly KanjiQuestion[], answers: readonly string[]) {
  if (answers.length !== questions.length) return null
  const misses = questions.filter((question, index) => question.answer !== answers[index])
  return { correct: questions.length - misses.length, total: questions.length, misses }
}
