import { useEffect, useRef, useState } from 'react'
import type { LibraryView } from './LearningLibrary.tsx'
import { levels, official } from './jlpt.ts'
import { papers, fullPapers, examSections, remaining, report, type Level, type Skill } from './mockPaper.ts'
import './mockExam.css'
import { MockHistory } from './MockHistory.tsx'
import { Clip } from './MockClip.tsx'
import { MistakeNotebook } from './MistakeNotebook.tsx'
import { collect } from './mockNotebook.ts'
import { writeNotebook } from './mockNotebookStore.ts'
import { localDay } from './rewards.ts'

type Attempt = {
  pendingDay?: number
  resultId?: string
  full?: boolean
  level: Level
  part: number
  deadline: number
  index: number
  answers: number[]
  flags: boolean[]
}
const revision = {
  Vocabulary: 'Cover the reading and say the word aloud. Write one phrase using it, then try again tomorrow.',
  Grammar: 'Rewrite each missed sentence with the correct form. Change the subject or tense and say it again.',
  Reading: 'Underline the words that prove the answer. Check dates, exceptions and changes of plan before choosing.',
  Listening: 'Replay the missed clip without looking. Note who, when and where, then check the transcript and repeat.',
}
function restore(key: string): Attempt | null {
  try {
    const a = JSON.parse(sessionStorage.getItem(key) ?? 'null')
    if (a && ['N5','N4'].includes(a.level) && a.answers?.length === (a.full ? fullPapers : papers)[a.level as Level].length && a.flags?.length === a.answers.length &&
      Number.isFinite(a.deadline) && Number.isInteger(a.part) && a.part >= 0 && a.part <= 3 &&
      Number.isInteger(a.index) && (a.full ? fullPapers : papers)[a.level as Level][a.index]) return a
  } catch { /* Storage is optional. */ }
  return null
}
export default function MockExam({ owner, home, learn, openNotebook }: {
  openNotebook?: boolean
  owner: string | null; home: () => void; learn: (view: LibraryView) => void
}) {
  const key = 'nihon.mock.v1.' + (owner ?? 'guest')
  const [run, setRun] = useState(() => restore(key))
  const [notebook, openBook] = useState(Boolean(openNotebook && (!run || run.part === 3)))
  const [writing, setWriting] = useState(false)
  const [level, choose] = useState<Level>(run?.level ?? 'N5')
  const [now, tick] = useState(Date.now)
  const [review, showReview] = useState(false)
  const [filter, select] = useState<Skill | 'All' | 'Missed'>('All')
  const [storageError, warn] = useState(false)
  const top = useRef<HTMLElement>(null)
  const [full, setFull] = useState(run?.full ?? false)
  const paper = (full ? fullPapers : papers)[level]
  const sections = examSections(level, full)
  const minutes = sections.reduce((sum,s) => sum+s.minutes,0)
  const part = run?.part ?? 0
  const section = sections[part]
  const deadline = run?.deadline ?? 0
  const seconds = remaining(deadline, now)
  const expired = deadline > 0 && !seconds
  const index = run?.index ?? 0
  const item = paper[index]
  useEffect(() => {
    if (!deadline || expired) return
    const timer = window.setInterval(() => tick(Date.now()), 250)
    return () => window.clearInterval(timer)
  }, [deadline, expired])
  function save(next: Attempt | null) {
    setRun(next)
    try {
      if (next) sessionStorage.setItem(key, JSON.stringify(next))
      else sessionStorage.removeItem(key)
    } catch { warn(true) }
  }
  useEffect(() => {
    top.current?.querySelector('h1')?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [index, part, review, expired, deadline, notebook])

  function start() {
    const time = Date.now()
    tick(time)
    save({ full, level, part, index: section.start, deadline: time + section.minutes * 60000,
      answers: run?.answers ?? Array(paper.length).fill(-1), flags: run?.flags ?? Array(paper.length).fill(false) })
  }
  async function syncMistakes(result: Attempt) {
    if (result.pendingDay === undefined) return
    setWriting(true)
    try {
      await writeNotebook(owner,collect(result.level,!!result.full,result.answers,result.pendingDay))
      save({...result,pendingDay:undefined})
    } catch { /* Keep the pending attempt for an explicit retry. */ }
    finally { setWriting(false) }
  }
  function finish() {
    showReview(false)
    if (!run) return
    const done = part + 1 === sections.length
    const result = { ...run, deadline: 0, part: part + 1, pendingDay: done ? localDay() : undefined,
      resultId: owner && done ? crypto.randomUUID() : undefined }
    save(result)
    void syncMistakes(result)
  }
  function body() {
    if (!run) return <>
      <header className="mx-hero">
        <small>日本語能力試験　 /　Practice room</small>
        <h1 tabIndex={-1}>JLPT mock exams</h1>
        <p>{paper.length} questions · {minutes} minutes · Instant feedback after the paper</p>
      </header>
      <div className="mx-layout">
        <section>
          <h2>Choose your paper</h2>
          <div className="mx-format" role="group" aria-label="Exam format">
            <button aria-pressed={!full} onClick={() => setFull(false)}>Short<br/>25 min</button>
            <button aria-pressed={full} onClick={() => setFull(true)}>Full length<br/>{levels[level].minutes.reduce((a,b) => a+b,0)} min</button>
          </div>
          {(['N5','N4'] as const).map(l => <button key={l} className="mx-level" aria-pressed={level === l} onClick={() => choose(l)}>
            <b>{l}</b><span>{levels[l].target}</span>
          </button>)}
          <button className="primary" onClick={start}>Start {level} vocabulary →</button>
          <p>{section.minutes} minutes for this section. The timer keeps running if you leave.</p>
        </section>
        <section>
          <h2>Exam plan</h2>
          {sections.map(s => <div className="mx-row" key={s.name}><strong>{s.name}</strong><span>{s.end-s.start} Q · {s.minutes} min</span></div>)}
          <p>Take a break between sections. When time runs out, your answers lock. Blanks earn zero.</p>
          <p>Independent {full ? "full-length" : "short"} mock. The full {level} test uses {levels[level].minutes.join(' / ')} minutes for these sections. We report raw marks, not official scaled scores.</p>
          <a href={official.guide} target="_blank" rel="noreferrer">Official JLPT guide ↗</a>
        </section>
      </div>
      {owner && <MockHistory key={level+String(full)} full={full} owner={owner} level={level} />}
    </>
    const { answers, flags } = run
    if (!section) {
      const scores = report(paper, answers)
      const count = scores.reduce((n,s) => n+s.right,0)
      const missed = scores.filter(s => s.misses.length)
      return <>
        <header className="mx-hero"><small>{level} / {full ? 'Full length' : 'Short'} / Practice result</small>
          <h1 tabIndex={-1}>{count} / {paper.length} · {Math.round(count / paper.length * 100)}%</h1>
          <p>{answers.filter(a => a < 0).length} unanswered · Raw marks only. This does not predict a JLPT pass.</p>
        </header>
        <div className="mx-layout">
          <section><h2>Skill breakdown</h2>
            {scores.map(s => <div key={s.skill}>
              <div className="mx-row"><strong>{s.skill}</strong>{s.right} / {s.total}</div>
              <progress aria-label={s.skill} max={s.total} value={s.right} />
            </div>)}
          </section>
          <section><h2>Your revision plan</h2>
            {!missed.length && <p>Perfect paper. Try a fresh set of <a href={official.questions}>official sample questions</a> without hints.</p>}
            {missed.slice(0,2).map((s,i) => <div key={s.skill}>
              <strong>{i ? 'Then' : 'Start with'} {s.skill.toLowerCase()} · Q{s.misses.map(n => n+1).join(', ')}</strong>
              <p>{revision[s.skill]}</p>
              <button onClick={() => learn(s.skill.toLowerCase() as LibraryView)}>Practise {s.skill.toLowerCase()} →</button>
            </div>)}
          </section>
        </div>
        {owner && run.resultId && <MockHistory key={run.resultId} full={full} owner={owner} level={level} attempt={run.resultId} answers={answers} />}
        <section><div className="mx-row"><h2>Answer review</h2>
          <select aria-label="Filter answers" value={filter} onChange={e => select(e.target.value as typeof filter)}>
            {['All','Missed',...scores.map(s => s.skill)].map(f => <option key={f}>{f}</option>)}
          </select></div>
          {filter === 'Missed' && !missed.length && <p>No missed answers.</p>}
          {paper.map((q,i) => {
            const ok = answers[i] === q.answer
            if (filter !== 'All' && (filter === 'Missed' ? ok : filter !== q.skill)) return null
            return <details key={level+i}>
              <summary>{i+1}. {ok ? '✓ Correct' : answers[i] < 0 ? 'Skipped' : 'Missed'} · <span lang="ja">{q.prompt}</span></summary>
              {q.recording && <Clip id={q.recording} />}
              {q.passage && <p lang="ja">{q.passage}</p>}
              <p>Your answer · <span lang="ja">{q.options[answers[i]] ?? 'Unanswered'}</span></p>
              <strong>Correct · <span lang="ja">{q.options[q.answer]}</span></strong><p>{q.why}</p>
            </details>
          })}
        </section>
        <button disabled={writing} onClick={() => { save(null); select('All') }}>Choose another paper</button>
      </>
    }
    if (!deadline) return <section>
      <small>{level} · Break · No timer running</small>
      <h1 tabIndex={-1}>{section.name}</h1>
      <p>{section.end-section.start} questions · {section.minutes} minutes. Your previous section is locked.</p>
      {part === 2 && <><p>Check your volume with this sample. Each clip covers {full ? 'two' : 'three'} questions. You can replay it.</p><Clip id={level === 'N5' ? 'weekend' : 'cafe'} /></>}
      <button className="primary" onClick={start}>Start section →</button>
    </section>
    const numbers = paper.slice(section.start,section.end).map((_,i) => i+section.start)
    const blanks = numbers.filter(i => answers[i] < 0).length
    function go(i: number) {
      if (run) save({ ...run, index: i })
      showReview(false)
    }
    const submit = <button className="primary" onClick={finish}>{part === 2 ? 'Submit & see results' : 'Lock section & continue'}</button>
    if (expired) return <section><h1 tabIndex={-1}>Time’s up</h1>
      <p>{section.name} is locked. {blanks} unanswered.</p>{submit}</section>
    return <>
      <div className="mx-clock" data-low={seconds <= 60}>
        <strong>{level} · {section.name}</strong>
        <b role="timer">{Math.floor(seconds/60)}:{String(seconds%60).padStart(2,'0')}</b>
        <progress aria-label="Questions answered" value={numbers.length-blanks} max={numbers.length} />
      </div>
      {review ? <section>
        <h1 tabIndex={-1}>Check your answers</h1>
        <p>{blanks} unanswered · {numbers.filter(i => flags[i]).length} flagged. Select a number to revisit it. Submitting locks this section.</p>
        <div className="mx-map">{numbers.map(i => <button key={i} onClick={() => go(i)}
          aria-label={'Question '+(i+1)+(answers[i]<0?', unanswered':', answered')+(flags[i]?', flagged':'')}>
          {i+1} {answers[i]<0?'–':'✓'}{flags[i]?' ⚑':''}</button>)}</div>
        {submit}
      </section> : <section className="mx-question">
        <div className="mx-row"><small>Question {index+1} / {paper.length}</small>
          <button aria-pressed={flags[index]} onClick={() => save({...run, flags: flags.map((v,i) => i===index?!v:v)})}>{flags[index]?'⚑ Flagged':'⚐ Flag'}</button></div>
        {item.recording ? <Clip key={item.recording} id={item.recording} /> : item.passage && <blockquote lang="ja">{item.passage}</blockquote>}
        {full && item.prompt.endsWith('→　？') && <small>Choose the matching reading, spelling or meaning.</small>}
        <h1 tabIndex={-1} lang="ja">{item.prompt}</h1>
        <div className="mx-options" role="group" aria-label="Answer choices">
          {item.options.map((o,i) => <button key={i} aria-pressed={answers[index]===i} lang="ja" onClick={() => {
            if (Date.now() < deadline) save({...run, answers: answers.map((v,j) => j===index?i:v)})
            else tick(Date.now())
          }}><b>{String.fromCharCode(65+i)}</b>{o}</button>)}
        </div>
        <div className="mx-controls">
          <button disabled={index===section.start} onClick={() => go(index-1)}>Back</button>
          <button onClick={() => showReview(true)}>Review</button>
          <button className="primary" onClick={() => index+1===section.end ? showReview(true) : go(index+1)}>
            {index+1===section.end?'Check':answers[index]<0?'Skip':'Next'} →</button>
        </div>
      </section>}
    </>
  }
  if (notebook) return <main className="mx" ref={top}><MistakeNotebook owner={owner} close={() => openBook(false)} /></main>
  return <main className="mx" ref={top}>
    <div className="mx-row"><button onClick={home}>← Learning</button>
      {!run && <button onClick={() => learn('jlpt')}>Exam guide</button>}</div>
    {storageError && <p role="alert">Storage unavailable. Stay on this page to keep your answers.</p>}
    {(!run || !section) && <div className="mx-row">
      <button className="mx-book" disabled={writing} onClick={() => openBook(true)}>Mistake Notebook →</button>
      {writing ? <small role="status">Saving mistakes…</small> : run?.pendingDay !== undefined ?
        <p role="alert">Mistakes unsaved. Retry before changing papers. <button onClick={() => void syncMistakes(run)}>Retry</button></p>
        : <small>{owner ? 'Mistakes sync to your account' : 'Mistakes saved in this browser'}</small>}
    </div>}
    {body()}
    {!storageError && <p>Full answer sheets stay in this tab. Only incorrect choices from completed papers enter your notebook.</p>}
    {run && section && <details><summary>End attempt early</summary>
      <p>All remaining questions will be marked unanswered. Early exits do not count toward exam history.</p>
      <button onClick={() => { showReview(false); save({...run, deadline:0, part: sections.length}) }}>End and mark paper</button>
    </details>}
  </main>
}
