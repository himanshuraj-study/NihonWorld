import { useEffect, useRef, useState } from 'react'
import { buildKanjiPractice, kanjiStarter, scoreKanjiPractice, type KanjiQuestion } from './kanjiStarter.ts'

export function KanjiStarter() {
  const [questions, setQuestions] = useState<KanjiQuestion[]>([])
  const [answers, setAnswers] = useState<string[]>([])
  const [selected, setSelected] = useState<string>()
  const heading = useRef<HTMLHeadingElement>(null)
  const nextButton = useRef<HTMLButtonElement>(null)
  const question = questions[answers.length]
  const result = questions.length ? scoreKanjiPractice(questions, answers) : null

  useEffect(() => {
    if (questions.length) heading.current?.focus()
  }, [questions, answers.length])
  useEffect(() => {
    if (selected !== undefined) nextButton.current?.focus()
  }, [selected])

  function start(round: KanjiQuestion[]) {
    setQuestions(round)
    setAnswers([])
    setSelected(undefined)
  }

  if (result) return <section className="library-section library-card kanji-practice" aria-labelledby="kanji-result">
    <h2 id="kanji-result" ref={heading} tabIndex={-1}>Practice complete</h2>
    <p><strong>{result.correct} of {result.total}</strong> correct</p>
    {result.misses.length > 0 && <p>Review <span lang="ja">
      {[...new Set(result.misses.map(item => item.card.character))].join('、')}
    </span></p>}
    <div className="actions">
      {result.misses.length > 0 && <button className="primary" onClick={() => start(result.misses)}>Retry missed questions</button>}
      <button onClick={() => start(buildKanjiPractice())}>Try all questions again</button>
      <button onClick={() => {
        start([])
        requestAnimationFrame(() => heading.current?.focus())
      }}>Back to study cards</button>
    </div>
  </section>

  if (question) return <section className="library-section library-card kanji-practice" aria-labelledby="kanji-question">
    <p>Question {answers.length + 1} of {questions.length}</p>
    <h2 id="kanji-question" ref={heading} tabIndex={-1}>
      {question.skill === 'meaning' ? 'What does this kanji mean?' : 'How do you read this kanji on its own?'}
    </h2>
    <p className="kanji-character" lang="ja">{question.card.character}</p>
    <div className="kanji-choices" role="group" aria-label="Answers">
      {question.options.map(option => <button key={option} disabled={selected !== undefined}
        className={selected !== undefined && option === question.answer ? 'kanji-answer-correct' : undefined}
        lang={question.skill === 'reading' ? 'ja' : 'en'} onClick={() => setSelected(option)}>{option}</button>)}
    </div>
    {selected !== undefined && <>
      <p role="status">{selected === question.answer ? 'Correct.' : 'The answer is'}{' '}
        <strong lang="ja">{question.card.character}（{question.card.reading}）</strong> · {question.card.meaning}</p>
      <button className="primary" ref={nextButton} onClick={() => {
        setAnswers(previous => [...previous, selected])
        setSelected(undefined)
      }}>{answers.length + 1 === questions.length ? 'See results' : 'Next question'}</button>
    </>}
  </section>

  return <section className="library-section" aria-labelledby="kanji-cards">
    <h2 id="kanji-cards" ref={heading} tabIndex={-1}>Nature and everyday life</h2>
    <p>Learn each character as a word. Read its example, then practise recalling the meaning and reading.</p>
    <ul className="library-grid word-list kanji-cards">
      {kanjiStarter.map(card => <li className="library-card" key={card.id}>
        <strong className="kanji-character" lang="ja">{card.character}</strong>
        <h3>{card.meaning}</h3>
        <p><span lang="ja">{card.reading}</span> · {card.romaji}</p>
        <p><span lang="ja"><ruby>{card.example}<rt>{card.exampleReading}</rt></ruby></span> · {card.translation}</p>
      </li>)}
    </ul>
    <button className="primary" onClick={() => start(buildKanjiPractice())}>Start Kanji practice</button>
  </section>
}
