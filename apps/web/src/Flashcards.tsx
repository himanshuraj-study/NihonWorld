import { useEffect, useRef, useState } from 'react'
import { ratings, type PracticeQuestion, type PracticeSession, type Rating } from './practice.ts'
import { lessons } from './vowels.ts'

type Props = {
  questions: PracticeQuestion[]
  onFinish: (session: PracticeSession) => void
  onExit: () => void
}

export function Flashcards({ questions, onFinish, onExit }: Props) {
  const [answers, setAnswers] = useState<PracticeSession['answers']>([])
  const [revealed, setRevealed] = useState(false)
  const prompt = useRef<HTMLHeadingElement>(null)
  const retry = answers.length === questions.length
  const pending = answers.find(answer => answer.rating === 'Forgot' && !answer.retryRating)
  const card = retry ? questions.find(question => question.kana === pending?.kana) : questions[answers.length]
  useEffect(() => {
    if (!revealed) prompt.current?.focus()
  }, [revealed])
  if (!card) return null
  const { kana, lessonId, reading } = card
  const example = lessons[lessonId].cards.find(item => item.kana === kana)

  function rate(rating: Rating) {
    const updated: PracticeSession['answers'] = retry
      ? answers.map(answer => answer === pending ? { ...answer, retryRating: rating } : answer)
      : [...answers, { kana, lessonId, expected: reading, rating }]
    if (updated.length === questions.length && !updated.some(item => item.rating === 'Forgot' && !item.retryRating)) {
      onFinish({ id: crypto.randomUUID(), finishedAt: Date.now(), answers: updated })
      return
    }
    setAnswers(updated)
    setRevealed(false)
  }

  return (
    <section>
      <h2 ref={prompt} tabIndex={-1}>{retry ? 'Try again' : `Card ${answers.length + 1} of ${questions.length}`}</h2>
      <div className="prompt kana" lang="ja">{kana}</div>
      {revealed ? (
        <>
          <div className="notice" role="status">
            <strong>{reading}</strong>{kana === 'を' && ' · Usually pronounced o as a particle'}
            {example && <p><span lang="ja">{example.word}</span> · {example.wordReading} · {example.meaning}</p>}
          </div>
          <p>How well did you remember it?</p>
          <div className="actions">
            {ratings.map(rating => <button key={rating} onClick={() => rate(rating)}>{rating}</button>)}
          </div>
        </>
      ) : <button className="primary" onClick={() => setRevealed(true)}>Reveal answer</button>}
      <div className="actions"><button onClick={onExit}>Exit without saving</button></div>
    </section>
  )
}
