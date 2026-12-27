import { useId, useRef, useState } from 'react'
import type { PracticeQuestion } from './practice.ts'
import { mockSenseiExplanation, practiceExplanationContext } from './senseiExplanation.ts'

export function SenseiExplanationPreview({ item, answer }: { item: PracticeQuestion; answer: string }) {
  const title = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [reply, setReply] = useState<ReturnType<typeof mockSenseiExplanation>>()
  const context = practiceExplanationContext(item, answer)
  if (!context) return null

  function explain() {
    if (!context || !dialog.current?.open) return
    setReply(mockSenseiExplanation(context, true))
    dialog.current.close()
  }

  return (
    <section className="notice tutor-reply" aria-label="Sensei explanation preview">
      <button ref={trigger} aria-haspopup="dialog" onClick={() => {
        setReply(undefined)
        dialog.current?.showModal()
      }}>Ask Sensei about this mistake</button>
      <dialog className="site-profile" ref={dialog} aria-labelledby={title} onClose={() => trigger.current?.focus()}>
        <h2 id={title}>Preview this explanation request</h2>
        <p>This development preview uses a mock reply in your browser and uses no daily requests.</p>
        <dl>
          <dt>Question</dt><dd>Choose the chart label for <span lang="ja">{context.kana}</span>.</dd>
          <dt>Your answer</dt><dd>{context.submitted}</dd>
          <dt>Correct answer</dt><dd>{context.correct}</dd>
          <dt>Curriculum note</dt><dd>The label {context.submitted} belongs to <span lang="ja">{context.submittedKana.join('・')}</span>.</dd>
        </dl>
        <div className="actions">
          <button autoFocus onClick={() => dialog.current?.close()}>Keep local feedback</button>
          <button className="primary" onClick={explain}>Show mock explanation</button>
        </div>
      </dialog>
      <div aria-live="polite">
        {reply && <div className="tutor-languages">
          <div><strong>English</strong><p lang="en">{reply.english}</p></div>
          <div><strong>Japanese</strong><p lang="ja">{reply.japanese}</p></div>
        </div>}
      </div>
    </section>
  )
}
