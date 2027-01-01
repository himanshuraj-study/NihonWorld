import { useEffect, useRef, useState } from 'react'
import { hasStamp, stampKey, type Neighbour } from './neighbours.ts'

export function NeighbourQuest({ person, owner, close }: {
  person: Neighbour; owner: string | null; close: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const [step, setStep] = useState(0)
  const [choice, setChoice] = useState('')
  const [saved, setSaved] = useState(() => hasStamp(owner, person.id))
  const [seed] = useState(() => Math.floor(Math.random() * 3))
  useEffect(() => { dialog.current?.showModal() }, [])
  useEffect(() => { title.current?.focus() }, [step])
  const task = person.tasks[step]
  const correct = task && choice === task[1]
  function advance() {
    if (step + 1 === person.tasks.length) {
      try {
        localStorage.setItem(stampKey(owner, person.id), 'done')
        setSaved(true)
      } catch { setSaved(false) }
    }
    setStep(step + 1)
    setChoice('')
  }
  return <dialog className="neighbour" ref={dialog} onCancel={close} aria-labelledby="side-title">
    <div className="side-heading"><b>{person.stamp} {person.name}</b><button onClick={close} aria-label="Leave quest">×</button></div>
    <h2 id="side-title" ref={title} tabIndex={-1}>{person.title}</h2>
    {task ? <>
      <p>{person.greeting}</p>
      <small>Step {step + 1} of {person.tasks.length}</small>
      <strong lang="ja">{task[0]}</strong>
      {[0,1,2].map(i => {
        const answer = task[1 + (i + step + seed) % 3]
        return <button key={answer} disabled={!!correct} aria-pressed={choice === answer}
          onClick={() => setChoice(answer)}>{answer}</button>
      })}
      <p role="status">{choice && (correct ? 'Correct! ' : 'Try again. ') + task[4]}</p>
      {correct && <button className="primary" onClick={advance}>{step === 2 ? 'Collect stamp' : 'Next →'}</button>}
    </> : <>
      <strong>{person.stamp} Quest complete</strong>
      <p>{person.thanks}</p>
      <p>{saved ? 'Stamp saved on this device.' : 'Storage unavailable. This stamp could not be saved.'}</p>
      <button className="primary" onClick={close}>Back to the square</button>
    </>}
  </dialog>
}
