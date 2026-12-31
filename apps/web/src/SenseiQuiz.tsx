import { useEffect, useRef, useState } from 'react'
import { KanaChoices } from './KanaChoices.tsx'
import { missedQuestions } from './practice.ts'
import { senseiPractice } from './senseiPractice.ts'
import { lessons, type LessonId } from './vowels.ts'

import type { RequestPreview } from './useSenseiAllowance.ts'

export function SenseiQuiz({ completed, blocked, request }: {
  completed: LessonId[] | null; blocked: boolean; request: RequestPreview
}) {
  const [round, setRound] = useState<ReturnType<typeof senseiPractice>>()
  const [answers, setAnswers] = useState<string[]>([])
  const [index, setIndex] = useState(0)
  const title = useRef<HTMLHeadingElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const item = round?.questions[index]
  const answer = answers[index]
  const missed = round ? missedQuestions(round.questions, answers) : []
  const example = item && lessons[item.lessonId].cards.find(card => card.kana === item.kana)

  useEffect(() => {
    if (answer !== undefined) next.current?.focus()
    else if (round) title.current?.focus()
  }, [round, index, answer])

  function start(newRound: ReturnType<typeof senseiPractice>) {
    setRound(newRound)
    setAnswers([])
    setIndex(0)
  }

  return (
    <section className="notice tutor-reply" aria-labelledby="quiz-title">
      <p className="eyebrow">Hiragana · {round ? 'Practice' : '3 questions'}</p>
      <h2 id="quiz-title" tabIndex={-1} ref={title}>
        {item ? `Question ${index + 1} of ${round?.questions.length}` : round ? 'Practice complete' : 'Hiragana mini quiz'}
      </h2>
      {!round && <>
        <div className="quiz-fan" lang="ja" aria-hidden="true"><span>あ</span><span>い</span><span>う</span></div>
        <p>{completed?.length ? 'Review your completed lessons or try the free vowel quiz.' : 'Match three vowels to their sounds.'} You can retry any you miss.</p>
      </>}
      {round && <progress className="level-progress" aria-label="Questions answered" max={round.questions.length} value={answers.length} />}
      {round?.replaced && <p role="status">The suggested set was unavailable. Using course questions instead.</p>}
      {item && round ? (
        <>
          <p><span lang="ja">どう読みますか？</span> How do you read this kana?</p>
          <strong lang="ja" className="quiz-character">{item.kana}</strong>
          <KanaChoices options={item.options} answer={answer} correctAnswer={item.reading} onSelect={value => setAnswers([...answers, value])} />
          {answer !== undefined && <>
            <p role="status">{answer === item.reading ? 'Correct!' : 'Try this one again after the round.'} {item.kana} = {item.reading}
              {example && <> · <span lang="ja">{example.word}</span> ({example.wordReading}) — {example.meaning}</>}
            </p>
            <button ref={next} className="primary" onClick={() => setIndex(index + 1)}>
              {index + 1 === round.questions.length ? 'See results' : 'Next question'}
            </button>
          </>}
        </>
      ) : (
        <>
          {round && <p>{answers.length - missed.length} of {answers.length} correct this round. {missed.map(q => q.kana).join(' · ')}</p>}
          <div className="actions">
            {missed.length > 0 && <button onClick={() => start({ questions: missed, replaced: false })}>Retry missed kana</button>}
            {completed && <button disabled={blocked} onClick={async () => {
              if (await request('quiz')) start(senseiPractice(completed))
            }}>Generate practice · 1 request</button>}
            <button className="primary" onClick={() => start(senseiPractice(null))}>{completed ? 'Free vowel quiz' : 'Start vowel quiz →'}</button>
          </div>
        </>
      )}
      {!round && <small>Practice only · No XP awarded</small>}
    </section>
  )
}
