import { useEffect, useRef, useState } from 'react'
import { grammar, grammarScore, passedGrammar, n5Length, type GrammarAttempt } from './grammar.ts'
import { loadGrammar, loadReviews, saveGrammar, saveReviews } from './grammarProgress.ts'
import { gradeReview, missedQuestions, reviewKey, reviewRound, reviewSchedule, type Review } from './grammarReview.ts'
import { localDay } from './rewards.ts'
import { passMark } from './vowels.ts'
import './grammar.css'

function nextReview(days: number) {
  return days === 1 ? 'Next review tomorrow' : 'Next review in ' + days + ' days'
}

export function GrammarLessons({ owner, selected, choose }: {
  owner: string | null; selected?: string; choose: (id: string) => void
}) {
  const [rows, setRows] = useState<GrammarAttempt[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [reviewError, setReviewError] = useState(false)
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [retry, setRetry] = useState(0)
  const [initial, setInitial] = useState(0)
  useEffect(() => {
    let active = true
    Promise.all([loadGrammar(owner), loadReviews(owner).catch(() => null)]).then(([saved, history]) => {
      if (!active) return
      setReviewError(history === null)
      setReviews(history ?? [])
      setRows(saved)
      setInitial(Math.min(passedGrammar(saved).length, grammar.length - 1))
      setState('ready')
    }).catch(() => { if (active) setState('error') })
    return () => { active = false }
  }, [owner, retry])

  const count = passedGrammar(rows).length
  const schedule = reviewSchedule(rows, reviews)
  const today = localDay()
  const due = schedule.filter(r => r.due <= today).length
  const reviewing = selected === 'review' && !reviewError
  async function record(items: Review[]) {
    await saveReviews(owner, items)
    const keys = new Set(items.map(reviewKey))
    setReviews(previous => [...previous.filter(r => !r || !keys.has(reviewKey(r))), ...items])
  }
  const index = selected ? grammar.findIndex(item => item.id === selected) : initial
  const current = index < 0 || index > count ? Math.min(count, grammar.length - 1) : index

  if (state === 'loading') return <p role="status">Loading grammar progress…</p>
  if (state === 'error') return <div className="notice">Couldn’t load your grammar progress.
    <button onClick={() => { setState('loading'); setRetry(n => n + 1) }}>Try again</button>
  </div>
  return <section className="grammar">
    <nav aria-label="Grammar lessons">
      <strong>{count} of {grammar.length} lessons passed</strong>
      <progress className="level-progress" aria-label="Grammar progress" max={grammar.length} value={count} />
      <small>{count * 20} XP earned · 20 XP per first pass</small>
      <button className="grammar-review" aria-current={reviewing ? 'page' : undefined}
        disabled={!due && !reviewError} onClick={() => {
          if (reviewError) { setState('loading'); setRetry(n => n + 1) }
          else choose('review')
        }}>
        <span aria-hidden="true">↻</span>
        <span>Review mistakes<small>{reviewError ? 'Couldn’t load · Retry' : due ? due + ' due now' :
          schedule.length ? nextReview(schedule[0].due - today) : 'No questions due'}</small></span>
      </button>
      <select className="grammar-jump" aria-label="Switch grammar lesson" value={current}
        onChange={event => choose(grammar[Number(event.target.value)].id)}>
        {grammar.map((item,i) => <option key={item.id} value={i} disabled={i>count}>
          {i<n5Length?'N5':'N4'} · {item.title}{i>count?' · Locked':''}
        </option>)}
      </select>
      {[0,n5Length].map(start => {
        const end = start ? grammar.length : n5Length
        const passed = Math.max(0,Math.min(end,count)-start)
        const active = current >= start && current < end
        return <details className="grammar-track" key={start+'-'+active} open={active && !reviewing}>
          <summary>{start ? 'N4 · Everyday situations' : 'N5 · Foundations'}<small>{passed} of {end-start} passed</small></summary>
          {start>count && <p>Finish N5 to unlock these lessons.</p>}
          {grammar.map((item, i) => i>=start && i<end && <button key={item.id} disabled={i > count}
        aria-current={!reviewing && i === current ? 'step' : undefined} onClick={() => choose(item.id)}>
        <span lang="ja">{item.mark}</span>
        <span>{item.title}<small>{i > count ? 'Locked' : rows[i] ?
          (i < count ? '✓ Passed' : 'Retry') + ' · Best ' + grammarScore(rows[i]) + '%' : 'Up next'}</small></span>
      </button>)}
        </details>
      })}
      <small>{owner ? 'Best scores sync to your account.' : 'Best scores stay in this browser.'}</small>
    </nav>
    {reviewing ? <ReviewSession schedule={schedule} record={record} back={() => choose(grammar[Math.min(count, grammar.length - 1)].id)} /> :
    <Lesson key={current} index={current} onNext={() => choose(grammar[current + 1].id)}
      review={() => choose('review')} due={reviewError ? 0 : due}
      save={async row => {
        await saveGrammar(owner, row)
        await record(missedQuestions(row))
        setRows(await loadGrammar(owner))
      }} />}
  </section>
}

function Lesson({ index, onNext, save, review, due }: {
  review: () => void; due: number
  index: number; onNext: () => void; save: (row: GrammarAttempt) => Promise<void>
}) {
  const lesson = grammar[index]
  const [stage, setStage] = useState<'study' | 'build' | 'quiz' | 'result'>('study')
  const [answers, setAnswers] = useState('')
  const [picked, setPicked] = useState<number>()
  const [saving, setSaving] = useState<'busy' | 'saved' | 'failed'>('busy')
  const title = useRef<HTMLHeadingElement>(null)
  const question = lesson.quiz[answers.length]
  const score = grammarScore({ lesson: lesson.id, answers, activity_day: localDay() })
  const passed = score >= passMark
  useEffect(() => {
    title.current?.focus({ preventScroll: true })
    if (stage === 'study' && !index && window.scrollY === 0) return
    if (title.current && (title.current.getBoundingClientRect().top < 0 ||
      title.current.getBoundingClientRect().top > window.innerHeight * 0.6))
      title.current.scrollIntoView({ block: 'start' })
  }, [stage, answers, index])

  function reset(next: 'study' | 'quiz') {
    setPicked(undefined)
    setAnswers('')
    setStage(next)
  }

  async function finish(result: string) {
    setStage('result')
    setSaving('busy')
    try {
      await save({ lesson: lesson.id, answers: result, activity_day: localDay() })
      setSaving('saved')
    } catch { setSaving('failed') }
  }

  return <article className="grammar-panel">
    <p className="eyebrow">{index<n5Length ? 'N5' : 'N4'} · Lesson {index<n5Length ? index+1 : index-n5Length+1} · {lesson.title}</p>
    <h2 tabIndex={-1} ref={title}>{stage === 'study' ? lesson.pattern :
      stage === 'build' ? 'Build a sentence' : stage === 'quiz' ? 'Question ' + (answers.length + 1) + ' of 4' :
        (passed ? 'Lesson passed' : 'Keep practising') + ' · ' + score + '%'}</h2>
    {stage === 'study' && <>
      <p>{lesson.explanation}</p>
      <div className="grammar-model" aria-label="Sentence parts">
        {lesson.build.map((word,i) => <span lang="ja" key={i}>{word}</span>)}
        {lesson.examples[0][0] === lesson.build.join('')+'。' && <small>{lesson.examples[0][1]}</small>}
        <small>{lesson.meaning}</small>
      </div>
      {lesson.examples.filter(([ja]) => ja !== lesson.build.join('')+'。').map(([ja, reading, meaning]) => <div className="grammar-example" key={ja}>
        <strong lang="ja">{ja}</strong><small>{reading}</small>{meaning}
      </div>)}
      <button className="primary" onClick={() => setStage('build')}>Build a sentence →</button>
    </>}
    {stage === 'build' && <Builder index={index} onStart={() => reset('quiz')} />}
    {stage === 'quiz' && question && <>
      <p className="grammar-prompt">{question.prompt}</p>
      {question.choices.map((option, i) => <button key={option}
        disabled={picked !== undefined} data-answer={picked === undefined ? undefined :
          i === question.correct ? 'right' : i === picked ? 'wrong' : undefined}
        onClick={() => setPicked(i)}>{option}</button>)}
      {picked !== undefined && <>
        <p role="status"><strong>{picked === question.correct ? 'Correct!' : 'Answer: ' + question.choices[question.correct]}</strong> {question.why}</p>
        <button className="primary" onClick={() => {
          const result = answers + picked
          setPicked(undefined)
          setAnswers(result)
          if (result.length === lesson.quiz.length) void finish(result)
        }}>{answers.length === 3 ? 'See results' : 'Next question'} →</button>
      </>}
    </>}
    {stage === 'result' && <>
      <p>{score / 25} of 4 correct. {passed ? index === grammar.length - 1 ? 'You’ve finished both grammar paths!' :
        index === n5Length-1 ? 'N5 complete! Your N4 lessons are unlocked.' :
        'You can move on to the next pattern.' : 'Get at least three right to pass. Review the examples, then try again.'}</p>
      <div role="status">{saving === 'busy' ? 'Saving…' : saving === 'saved' ? 'Best score saved.' :
        <button onClick={() => void finish(answers)}>Couldn’t save · Retry save</button>}</div>
      {passed && saving === 'saved' && index + 1 < grammar.length &&
        <button className="primary" onClick={onNext}>Next · {grammar[index + 1].title} →</button>}
      {saving === 'saved' && due > 0 && <button onClick={review}>Review mistakes · {due} due →</button>}
      {saving !== 'busy' && <button onClick={() => reset('quiz')}>Retry quiz</button>}
    </>}
    {stage !== 'study' && !(stage === 'result' && saving === 'busy') &&
      <button onClick={() => reset('study')}>Back to examples</button>}
  </article>
}

function ReviewSession({ schedule, record, back }: {
  schedule: Review[]; record: (items: Review[]) => Promise<void>; back: () => void
}) {
  const [queue, setQueue] = useState(() => reviewRound(schedule, localDay()))
  const [cleared, setCleared] = useState(0)
  const [picked, setPicked] = useState<number>()
  const [status, setStatus] = useState<'ready' | 'saving' | 'failed'>('ready')
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus() }, [queue])
  const item = queue[0]
  const more = reviewRound(schedule, localDay())
  if (!item) return <article className="grammar-panel">
    <h2 ref={heading} tabIndex={-1}>{cleared ? 'Review complete' : 'All caught up'}</h2>
    {cleared > 0 && <p>You corrected {cleared} {cleared === 1 ? 'question' : 'questions'}.</p>}
    {more.length ? <button className="primary" onClick={() => {
      setCleared(0)
      setQueue(more)
    }}>Review next {more.length} →</button> :
      <p>{schedule.length ? nextReview(schedule[0].due - localDay()) + '.' :
        'No more mistakes to review. Keep going with your lessons.'}</p>}
    <button onClick={back}>Back to lessons</button>
  </article>
  const lesson = grammar.find(l => l.id === item.lesson)!
  const question = lesson.quiz[item.slot]
  const right = picked === question.correct
  async function advance() {
    setStatus('saving')
    const next = gradeReview(item, right, localDay())
    try {
      await record([next])
      setPicked(undefined)
      if (right) setCleared(n => n + 1)
      setQueue(right ? queue.slice(1) : [...queue.slice(1), next])
      setStatus('ready')
    } catch { setStatus('failed') }
  }
  return <article className="grammar-panel">
    <p className="eyebrow">Review mistakes · {queue.length} left</p>
    <h2 ref={heading} tabIndex={-1}>{lesson.title}</h2>
    <progress className="level-progress" aria-label="Questions corrected" max={queue.length + cleared} value={cleared} />
    <p className="grammar-prompt">{question.prompt}</p>
    {question.choices.map((option, i) => <button key={option} disabled={picked !== undefined}
      data-answer={picked === undefined ? undefined : i === question.correct ? 'right' : i === picked ? 'wrong' : undefined}
      onClick={() => setPicked(i)}>{option}</button>)}
    {picked !== undefined && <>
      <div className="grammar-example" role="status">
        <strong>{right ? 'Correct!' : 'Answer: ' + question.choices[question.correct]}</strong>
        <p>{question.why}</p>
        {!right && <small>You’ll try this one again in this round.</small>}
      </div>
      <button className="primary" disabled={status === 'saving'} onClick={advance}>
        {status === 'failed' ? 'Couldn’t save · Retry' : status === 'saving' ? 'Saving…' :
          queue.length > 1 ? 'Save and continue →' : right ? 'Finish review' : 'Try again'}</button>
    </>}
    <small>Review won’t change your quiz score or XP.</small>
    <button onClick={back} disabled={status === 'saving'}>Back to lessons</button>
  </article>
}

function Builder({ index, onStart }: { index: number; onStart: () => void }) {
  const { build, meaning } = grammar[index]
  const [tiles, setTiles] = useState<number[]>([])
  const full = tiles.length === build.length
  const correct = full && tiles.every((id, i) => id === i)
  const order = build.map((_, i) => (i + Math.ceil(build.length / 2)) % build.length).reverse()
  const first = tiles.findIndex((id, i) => id !== i)
  return <>
    <p>{meaning}</p>
    <div className="grammar-example" aria-live="polite">
      {tiles.length ? <strong lang="ja">{tiles.map(id => build[id]).join('')}{full && '。'}</strong> : 'Choose the words in order.'}
    </div>
    <div className="grammar-tiles">{order.map(id => <button key={id} lang="ja" disabled={tiles.includes(id)}
      onClick={() => setTiles([...tiles, id])}>{build[id]}</button>)}</div>
    {full && <p role="status">{correct ? 'That’s right! Get 3 of 4 quiz questions right to pass.' :
      'Try putting 「' + build[first] + '」 in position ' + (first + 1) + '. '}</p>}
    {correct ? <button className="primary" onClick={onStart}>Start quiz →</button> :
      <div className="grammar-tiles">
        <button disabled={!tiles.length} onClick={() => setTiles(tiles.slice(0, -1))}>Undo</button>
        <button disabled={!tiles.length} onClick={() => setTiles([])}>Start over</button>
      </div>}
  </>
}
