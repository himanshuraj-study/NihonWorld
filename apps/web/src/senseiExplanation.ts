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

export function localSenseiExplanation(context: ExplanationContext) {
  const { kana, submitted, correct, submittedKana } = context
  const base = kana.normalize('NFD')
  const other = submittedKana.find(value => value.normalize('NFD').replace(/[\u3099\u309a]/g, '') ===
    base.replace(/[\u3099\u309a]/g, ''))
  let englishTip = ''
  let japaneseTip = ''
  if (other) {
    englishTip = ' Check the upper right for two strokes (dakuten) or a circle (handakuten).'
    japaneseTip = '右上に濁点（゛）や半濁点（゜）があるか見てみましょう。'
  } else if (kana.length === 2 && 'ゃゅょ'.includes(kana[1])) {
    englishTip = ' Read the small kana together with the first one in a single beat.'
    japaneseTip = '小さい文字を前の文字と合わせて、一拍で読みます。'
  }
  return {
    english: `On the chart, ${kana} is “${correct}”. You chose “${submitted}”, which matches ${submittedKana.join(' or ')}.${englishTip}`,
    japanese: `ひらがな表では「${kana}」は「${correct}」です。「${submitted}」は「${submittedKana.join('」または「')}」のローマ字です。${japaneseTip}`,
  }
}
