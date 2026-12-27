import type { PracticeQuestion } from './practice.ts'
import { lessonIds, lessons } from './vowels.ts'

type ExplanationContext = {
  kana: string
  submitted: string
  correct: string
  submittedKana: string[]
}

export function practiceExplanationContext(item: PracticeQuestion, submitted: string): ExplanationContext | undefined {
  const card = lessons[item.lessonId]?.cards.find(card => card.kana === item.kana)
  if (!card || card.reading !== item.reading || submitted === card.reading || !item.options.includes(submitted)) return

  const submittedKana = lessonIds.flatMap(id => lessons[id].cards
    .filter(card => card.reading === submitted)
    .map(card => card.kana))
  if (submittedKana.length === 0) return

  return { kana: card.kana, submitted, correct: card.reading, submittedKana }
}

export function mockSenseiExplanation(context: ExplanationContext, consent: boolean) {
  if (!consent) return
  const { kana, submitted, correct, submittedKana } = context
  return {
    english: `On the kana chart, ${kana} is labeled “${correct}.” The label “${submitted}” belongs to ${submittedKana.join(' or ')}.`,
    japanese: `ひらがな表では「${kana}」のローマ字は「${correct}」です。「${submitted}」は「${submittedKana.join('」または「')}」のローマ字です。`,
  }
}
