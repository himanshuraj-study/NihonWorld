import { lessonIds, lessons } from './vowels.ts'

export const jlptCourses = [
  { level: 'N5', title: 'Japanese foundations', description: 'Build basic vocabulary and grammar, and practise reading and listening in familiar situations.' },
  { level: 'N4', title: 'Everyday Japanese', description: 'Read short passages on familiar topics and follow simple everyday conversations.' },
  { level: 'N3', title: 'Beyond the basics', description: 'Work with everyday articles and follow conversations at a more natural pace.' },
  { level: 'N2', title: 'Japanese in wider contexts', description: 'Read a wider range of texts and listen to conversations and reports on varied topics.' },
  { level: 'N1', title: 'Advanced Japanese', description: 'Develop the reading and listening skills needed for complex texts and discussions across a range of topics.' },
] as const

export type CourseLevel = typeof jlptCourses[number]['level']

export const vocabulary = lessonIds.flatMap(lessonId =>
  lessons[lessonId].cards.map(card => ({
    id: `${lessonId}:${card.kana}`,
    lessonId,
    word: card.word,
    reading: card.wordReading,
    meaning: card.meaning,
  })),
)

export function searchVocabulary(query: string) {
  const words = query.normalize('NFKC').trim().toLowerCase().split(/\s+/)
  return vocabulary.filter(item => {
    const text = `${item.word} ${item.reading} ${item.meaning}`.normalize('NFKC').toLowerCase()
    return words.every(word => text.includes(word))
  })
}
