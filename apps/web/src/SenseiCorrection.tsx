import { useState } from 'react'
import type { PracticeQuestion } from './practice.ts'
import { localSenseiExplanation, practiceExplanationContext } from './senseiExplanation.ts'

export function SenseiCorrection({ item, answer }: { item: PracticeQuestion; answer: string }) {
  const [choice, setChoice] = useState('')
  const context = practiceExplanationContext(item, answer)
  if (!context) return null

  const reply = localSenseiExplanation(context)
  const alternatives = [context.kana, context.submittedKana[0]].sort()
  const solved = context.submittedKana.includes(choice)

  return (
    <details className="notice tutor-reply sensei-correction">
      <summary>Ask Sensei about this mistake</summary>
      <div className="tutor-languages">
        <div><strong>English</strong><p lang="en">{reply.english}</p></div>
        <div><strong lang="ja">日本語</strong><p lang="ja">{reply.japanese}</p></div>
      </div>
      <p>Which of these matches “{context.submitted}”?</p>
      <div className="actions">
        {alternatives.map(kana => (
          <button key={kana} lang="ja" aria-pressed={choice === kana}
            onClick={() => setChoice(kana)}>{kana}</button>
        ))}
      </div>
      <p role="status">{choice && (solved
        ? `Correct! ${choice} is “${context.submitted}”.`
        : `${choice} is “${context.correct}”. Try the other one.`)}</p>
    </details>
  )
}
