import { useEffect, useRef, useState } from 'react'
import { buildKanjiPractice, kanjiLessons, scoreKanjiPractice, type KanjiQuestion } from './kanjiStarter.ts'

export function KanjiStarter() {
  const [questions, setQuestions] = useState<KanjiQuestion[]>([])
  const [lessonIndex, setLessonIndex] = useState(0)
  const [answers, setAnswers] = useState<string[]>([])
  const [selected, setSelected] = useState<string>()
  const heading = useRef<HTMLHeadingElement>(null)
  const nextButton = useRef<HTMLButtonElement>(null)
  const question = questions[answers.length]
  const result = questions.length ? scoreKanjiPractice(questions, answers) : null
  const lesson = kanjiLessons[lessonIndex]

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
      <button onClick={() => start(buildKanjiPractice(Math.random, lesson.cards))}>Retry this lesson</button>
      <button onClick={() => {
        start([])
        requestAnimationFrame(() => heading.current?.focus())
      }}>Back to study cards</button>
      {lessonIndex < kanjiLessons.length - 1 && <button onClick={() => {
        setLessonIndex(lessonIndex + 1)
        start([])
        requestAnimationFrame(() => heading.current?.focus())
      }}>Next lesson →</button>}
    </div>
  </section>

  if (question) return <section className="library-section library-card kanji-practice" aria-labelledby="kanji-question">
    <p>Question {answers.length + 1} of {questions.length}</p>
    <h2 id="kanji-question" ref={heading} tabIndex={-1}>
      {question.skill === 'meaning' ? 'What does this kanji mean?' : 'How do you read this word?'}
    </h2>
    <p className="kanji-character" lang="ja">{question.skill === 'meaning' ? question.card.character : question.card.word}</p>
    <div className="kanji-choices" role="group" aria-label="Answers">
      {question.options.map(option => <button key={option} disabled={selected !== undefined}
        className={selected !== undefined && option === question.answer ? 'kanji-answer-correct' : undefined}
        lang={question.skill === 'reading' ? 'ja' : 'en'} onClick={() => setSelected(option)}>{option}</button>)}
    </div>
    {selected !== undefined && <>
      <p role="status">{selected === question.answer ? 'Correct.' : 'The answer is'}{' '}
        {question.skill === 'meaning' ? <strong>{question.card.meaning}</strong> :
          <><strong lang="ja">{question.card.word}（{question.card.reading}）</strong> · {question.card.gloss}</>}</p>
      <button className="primary" ref={nextButton} onClick={() => {
        setAnswers(previous => [...previous, selected])
        setSelected(undefined)
      }}>{answers.length + 1 === questions.length ? 'See results' : 'Next question'}</button>
    </>}
  </section>

  return <section className="library-section" aria-labelledby="kanji-cards">
    <h2 id="kanji-cards" ref={heading} tabIndex={-1}>{lesson.title}</h2>
    <label className="library-search">Kanji lesson
      <select value={lessonIndex} onChange={event => setLessonIndex(Number(event.target.value))}>
        {kanjiLessons.map((item, index) => <option key={item.id} value={index}>{index + 1}. {item.title}</option>)}
      </select>
    </label>
    <p>Learn four kanji in context, then practise their meanings and the readings of the featured words.</p>
    <ul className="library-grid word-list kanji-cards">
      {lesson.cards.map(card => <li className="library-card" key={card.id}>
        <strong className="kanji-character" lang="ja">{card.character}</strong>
        <h3>{card.meaning}</h3>
        <p><ruby lang="ja">{card.word}<rt>{card.reading}</rt></ruby> · {card.gloss}</p>
        <p lang="ja">{card.example}<br /><small>{card.exampleReading}</small></p>
        <p>{card.translation}</p>
      </li>)}
    </ul>
    <button className="primary" onClick={() => start(buildKanjiPractice(Math.random, lesson.cards))}>Start lesson practice</button>
  </section>
}
