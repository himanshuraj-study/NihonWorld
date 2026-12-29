import type { PracticeQuestion } from './practice.ts'
import { lessonIds, lessons } from './vowels.ts'

export const senseiCurriculumVersion = 1

export type ExplanationContext = {
  kana: string
  submitted: string
  correct: string
  submittedKana: string[]
}

export function practiceExplanationContext(item: PracticeQuestion, submitted: string): ExplanationContext | undefined {
  if (!item.options.includes(submitted)) return
  const context = curriculumExplanationContext(item.lessonId, item.kana, submitted)
  return context?.correct === item.reading ? context : undefined
}

export function curriculumExplanationContext(lessonId: string, kana: string, submitted: string): ExplanationContext | undefined {
  const id = lessonIds.find(id => id === lessonId)
  const card = id && lessons[id].cards.find(card => card.kana === kana)
  if (!card || submitted === card.reading) return

  const submittedKana = lessonIds.flatMap(id => lessons[id].cards
    .filter(card => card.reading === submitted)
    .map(card => card.kana))
  if (submittedKana.length === 0) return

  return { kana: card.kana, submitted, correct: card.reading, submittedKana }
}

export function readSenseiExplanation(value: unknown) {
  if (!value || typeof value !== 'object' || Object.keys(value).length !== 2) return
  const { english, japanese } = value as Record<string, unknown>
  if (typeof english !== 'string' || typeof japanese !== 'string') return
  if (!english.trim() || !japanese.trim() || english.length > 650 || japanese.length > 650) return
  return { english: english.trim(), japanese: japanese.trim() }
}

export function mockSenseiExplanation(context: ExplanationContext, consent: boolean) {
  if (!consent) return
  const { kana, submitted, correct, submittedKana } = context
  return {
    english: `On the kana chart, ${kana} is labeled “${correct}.” The label “${submitted}” belongs to ${submittedKana.join(' or ')}.`,
    japanese: `ひらがな表では「${kana}」のローマ字は「${correct}」です。「${submitted}」は「${submittedKana.join('」または「')}」のローマ字です。`,
  }
}
