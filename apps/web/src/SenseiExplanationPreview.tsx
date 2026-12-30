import { useId, useRef, useState } from 'react'
import { auth } from './auth.ts'
import type { PracticeQuestion } from './practice.ts'
import { mockSenseiExplanation, practiceExplanationContext, readSenseiExplanation, senseiCurriculumVersion } from './senseiExplanation.ts'

const live = import.meta.env.VITE_SENSEI_LIVE === '1'

export function SenseiExplanationPreview({ item, answer }: { item: PracticeQuestion; answer: string }) {
  const title = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [reply, setReply] = useState<ReturnType<typeof mockSenseiExplanation>>()
  const [sending, setSending] = useState(false)
  const [message, setMessage] = useState('')
  const context = practiceExplanationContext(item, answer)
  if (!context) return null

  async function explain() {
    if (!context || !dialog.current?.open) return
    dialog.current.close()
    if (!live) {
      setReply(mockSenseiExplanation(context, true))
      return
    }
    setSending(true)
    try {
      const session = (await auth?.getSession())?.data.session
      if (!session) {
        setMessage('Sign in again to ask Sensei.')
        return
      }
      const response = await fetch('/api/sensei-explanation', {
        method: 'POST',
        headers: { Authorization: `Bearer ${session.access_token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          version: senseiCurriculumVersion, requestId: crypto.randomUUID(), consent: true,
          lessonId: item.lessonId, kana: context.kana, submitted: context.submitted,
        }),
        signal: AbortSignal.timeout(17000),
      })
      const data = await response.json()
      const explanation = response.ok ? readSenseiExplanation(data) : undefined
      if (explanation) setReply(explanation)
      else if (response.status === 429 && typeof data?.error === 'string') setMessage(data.error)
      else setMessage('Sensei couldn’t explain this answer. The practice feedback is still available.')
    } catch {
      setMessage('Sensei couldn’t explain this answer. The practice feedback is still available.')
    } finally {
      setSending(false)
      trigger.current?.focus()
    }
  }

  return (
    <section className="notice tutor-reply" aria-label="Sensei explanation">
      <button ref={trigger} disabled={sending} aria-haspopup="dialog" onClick={() => {
        setReply(undefined)
        setMessage('')
        dialog.current?.showModal()
      }}>Ask Sensei about this mistake</button>
      <dialog className="site-profile" ref={dialog} aria-labelledby={title} onClose={() => trigger.current?.focus()}>
        <h2 id={title}>Preview this explanation request</h2>
        <p>{live ? 'Send the kana and chart readings below to OpenAI for a bilingual explanation. An accepted request uses one of your five daily requests.' : 'This development preview uses a mock reply in your browser and uses no daily requests.'}</p>
        <dl>
          <dt>Question</dt><dd>Choose the chart label for <span lang="ja">{context.kana}</span>.</dd>
          <dt>Your answer</dt><dd>{context.submitted}</dd>
          <dt>Correct answer</dt><dd>{context.correct}</dd>
          <dt>Curriculum note</dt><dd>The label {context.submitted} belongs to <span lang="ja">{context.submittedKana.join('・')}</span>.</dd>
        </dl>
        <div className="actions">
          <button autoFocus onClick={() => dialog.current?.close()}>Keep local feedback</button>
          <button className="primary" onClick={() => void explain()}>{live ? 'Send this explanation request' : 'Show mock explanation'}</button>
        </div>
      </dialog>
      <div aria-live="polite">
        {sending && <p>Sensei is preparing your explanation…</p>}
        {message && <p>{message}</p>}
        {reply && <div className="tutor-languages">
          <div><strong>English</strong><p lang="en">{reply.english}</p></div>
          <div><strong>Japanese</strong><p lang="ja">{reply.japanese}</p></div>
        </div>}
      </div>
    </section>
  )
}
