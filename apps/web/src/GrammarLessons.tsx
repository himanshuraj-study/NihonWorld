import { useEffect, useRef, useState } from 'react'
import { grammar, grammarScore, passedGrammar, type GrammarAttempt } from './grammar.ts'
import { loadGrammar, saveGrammar } from './grammarProgress.ts'
import { localDay } from './rewards.ts'
import { passMark } from './vowels.ts'
import './grammar.css'
import './grammar.css'

export function GrammarLessons({ owner, selected, choose }: {
  owner: string | null; selected?: string; choose: (id: string) => void
}) {
  const [rows, setRows] = useState<GrammarAttempt[]>([])
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [retry, setRetry] = useState(0)
  const [initial, setInitial] = useState(0)
  useEffect(() => {
    let active = true
    loadGrammar(owner).then(saved => {
      if (!active) return
      setRows(saved)
      setInitial(Math.min(passedGrammar(saved).length, grammar.length - 1))
      setState('ready')
    }).catch(() => { if (active) setState('error') })
    return () => { active = false }
  }, [owner, retry])

  const count = passedGrammar(rows).length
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
      {grammar.map((item, i) => <button key={item.id} disabled={i > count}
        aria-current={i === current ? 'step' : undefined} onClick={() => choose(item.id)}>
        <span lang="ja">{item.mark}</span>
        <span>{item.title}<small>{i > count ? 'Locked' : rows[i] ?
          (i < count ? '✓ Passed' : 'Retry') + ' · Best ' + grammarScore(rows[i]) + '%' : 'Up next'}</small></span>
      </button>)}
      <small>{owner ? 'Best scores sync to your account.' : 'Best scores stay in this browser.'}</small>
    </nav>
    <Lesson key={current} index={current} onNext={() => choose(grammar[current + 1].id)}
      save={async row => {
        await saveGrammar(owner, row)
        setRows(await loadGrammar(owner))
      }} />
  </section>
}

function Lesson({ index, onNext, save }: {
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
    <p className="eyebrow">Lesson {index + 1} · {lesson.title}</p>
    <h2 tabIndex={-1} ref={title}>{stage === 'study' ? lesson.pattern :
      stage === 'build' ? 'Build a sentence' : stage === 'quiz' ? 'Question ' + (answers.length + 1) + ' of 4' :
        (passed ? 'Lesson passed' : 'Keep practising') + ' · ' + score + '%'}</h2>
    {stage === 'study' && <>
      <p>{lesson.explanation}</p>
      {lesson.examples.map(([ja, reading, meaning]) => <div className="grammar-example" key={ja}>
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
      <p>{score / 25} of 4 correct. {passed ? index === grammar.length - 1 ? 'You’ve finished all six grammar lessons!' :
        'You can move on to the next pattern.' : 'Get at least three right to pass. Review the examples, then try again.'}</p>
      <div role="status">{saving === 'busy' ? 'Saving…' : saving === 'saved' ? 'Best score saved.' :
        <button onClick={() => void finish(answers)}>Couldn’t save · Retry save</button>}</div>
      {passed && saving === 'saved' && index + 1 < grammar.length &&
        <button className="primary" onClick={onNext}>Next · {grammar[index + 1].title} →</button>}
      {saving !== 'busy' && <button onClick={() => reset('quiz')}>Retry quiz</button>}
    </>}
    {stage !== 'study' && !(stage === 'result' && saving === 'busy') &&
      <button onClick={() => reset('study')}>Back to examples</button>}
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
