import { lessonIds, lessons } from './vowels.ts'
import { kanjiLessons } from './kanjiStarter.ts'

export const jlptCourses = [
  { level: 'N5', title: 'Japanese foundations', description: 'Build basic vocabulary and grammar, and practise reading and listening in familiar situations.' },
  { level: 'N4', title: 'Everyday Japanese', description: 'Read short passages on familiar topics and follow simple everyday conversations.' },
  { level: 'N3', title: 'Beyond the basics', description: 'Work with everyday articles and follow conversations at a more natural pace.' },
  { level: 'N2', title: 'Japanese in wider contexts', description: 'Read a wider range of texts and listen to conversations and reports on varied topics.' },
  { level: 'N1', title: 'Advanced Japanese', description: 'Develop the reading and listening skills needed for complex texts and discussions across a range of topics.' },
] as const

export type CourseLevel = typeof jlptCourses[number]['level']

export const vocabularyGroups = [
  { id: 'hiragana', title: 'Hiragana', lessons: lessonIds.map(id => ({ id, title: lessons[id].title })) },
  { id: 'kanji', title: 'Kanji', lessons: kanjiLessons.map(lesson => ({ id: 'kanji-' + lesson.id, title: lesson.title })) },
] as const

type VocabularyWord = {
  id: string
  script: 'hiragana' | 'kanji'
  lessonId: string
  lessonTitle: string
  word: string
  reading: string
  meaning: string
  example?: { text: string; reading: string; translation: string }
}

export const vocabulary: VocabularyWord[] = [
  ...lessonIds.flatMap(lessonId => lessons[lessonId].cards.map(card => ({
    id: `${lessonId}:${card.kana}`,
    script: 'hiragana' as const,
    lessonId,
    lessonTitle: lessons[lessonId].title,
    word: card.word,
    reading: card.wordReading,
    meaning: card.meaning,
  }))),
  ...kanjiLessons.flatMap(lesson => lesson.cards.map(card => ({
    id: `kanji-${lesson.id}:${card.id}`,
    script: 'kanji' as const,
    lessonId: 'kanji-' + lesson.id,
    lessonTitle: `Kanji · ${lesson.title}`,
    word: card.word,
    reading: card.reading,
    meaning: card.gloss,
    example: { text: card.example, reading: card.exampleReading, translation: card.translation },
  }))),
]

export function searchVocabulary(query: string, filter = '') {
  const words = query.normalize('NFKC').trim().toLowerCase().split(/\s+/)
  return vocabulary.filter(item => {
    if (filter && item.script !== filter && item.lessonId !== filter) return false
    const text = `${item.word} ${item.reading} ${item.meaning}`.normalize('NFKC').toLowerCase()
    return words.every(word => text.includes(word))
  })
}
