import { useEffect, useRef, useState } from 'react'
import { localDay } from './rewards.ts'
import { reviewKey } from './grammarReview.ts'
import { practiceLength } from './practice.ts'
import { skills } from './mockPaper.ts'
import { mastered, question, retryEntry, type Entry } from './mockNotebook.ts'
import { readNotebook, writeNotebook } from './mockNotebookStore.ts'
import { Clip } from './MockClip.tsx'

function date(day: number) {
  return new Date(day*86400000).toLocaleDateString(undefined,{month:'short',day:'numeric',timeZone:'UTC'})
}
export function MistakeNotebook({owner, close}: {owner: string | null; close: () => void}) {
  const [rows,set] = useState<Entry[]>()
  const [error,fail] = useState(false)
  const [version,reload] = useState(0)
  const [level,choose] = useState('All')
  const [skill,filter] = useState('All')
  const [queue,round] = useState<Entry[]>([])
  const [position,move] = useState(0)
  const [choice,pick] = useState<number>()
  const [correct,score] = useState(0)
  const [saving,busy] = useState(false)
  const title = useRef<HTMLHeadingElement>(null)
  const today = localDay()
  useEffect(() => {
    let active = true
    readNotebook(owner).then(data => { if (active) set(data) }).catch(() => { if (active) fail(true) })
    return () => { active = false }
  },[owner,version])
  useEffect(() => {
    title.current?.focus({preventScroll:true})
    window.scrollTo(0,0)
  },[position,queue])
  const filtered = (rows ?? []).filter(e => (level === 'All' || e.lesson.startsWith(level)) &&
    (skill === 'All' || question(e).skill === skill)).sort((a,b) => Number(mastered(a))-Number(mastered(b)) || a.due-b.due)
  const due = filtered.filter(e => !mastered(e) && e.due <= today)
  const entry = queue[position]
  const q = entry && question(entry)
  const next = entry && choice !== undefined ? retryEntry(entry,choice,today) : null
  async function answer(i: number) {
    if (saving || choice !== undefined) return
    busy(true)
    fail(false)
    const updated = retryEntry(entry,i,today)
    try {
      await writeNotebook(owner,[updated])
      set(rows?.map(e => reviewKey(e) === reviewKey(entry) ? updated : e))
      pick(i)
      if (i === q.answer) score(n => n+1)
    } catch { fail(true) } finally { busy(false) }
  }
  function reset(items: Entry[]) {
    round(items)
    move(0)
    pick(undefined)
    score(0)
    fail(false)
  }
  return <>
    <div className="mx-row"><button disabled={saving} onClick={() => queue.length ? reset([]) : close()}>
      ← {queue.length ? 'Notebook' : 'Mock exams'}</button>
      <small>{owner ? 'Private · Account' : 'Guest · This browser'}</small></div>
    <section className="mx-question">
      <h1 tabIndex={-1} ref={title}>{entry ? 'Review '+(position+1)+' of '+queue.length : queue.length ? 'Session complete' : 'Mistake Notebook'}</h1>
      {!rows ? error ? <p role="alert">Couldn’t open your notebook. <button onClick={() => { fail(false); reload(v=>v+1) }}>Retry</button></p> : <p role="status">Loading mistakes…</p>
      : entry ? <>
        <small>{entry.lesson} · {q.skill} · Q{entry.slot+1}</small>
        {q.recording ? <Clip key={q.recording} id={q.recording} /> : q.passage && <blockquote lang="ja">{q.passage}</blockquote>}
        <h2 lang="ja">{q.prompt}</h2>
        <div className="mx-options">{q.options.map((o,i) => <button key={i} lang="ja" disabled={saving || !!next}
          aria-pressed={choice===i} onClick={() => void answer(i)}><b>{String.fromCharCode(65+i)}</b>{o}</button>)}</div>
        {error && <p role="alert">Couldn’t save. Choose your answer again to retry.</p>}
        {next && <>
          <div role="status"><strong>{choice===q.answer ? 'Correct' : 'Correct answer · '+q.options[q.answer]}</strong>
            <p>{q.why}</p>
            <small>{mastered(next) ? 'Mastered' : next.due===today ? 'Try again after this session' : 'Next review · '+date(next.due)}</small>
          </div>
          {q.recording && <p lang="ja">{q.passage}</p>}
          <button className="primary" onClick={() => { move(position+1); pick(undefined) }}>{position+1===queue.length?'See results':'Next question →'}</button>
        </>}
      </> : queue.length ? <>
        <h2>{correct} / {queue.length} correct</h2>
        <p>{due.length} still due in your selection. Your exam scores stay unchanged.</p>
        <button className="primary" onClick={() => reset([])}>Return to notebook</button>
      </> : <>
        <div className="mx-controls">
          <select aria-label="Exam level" value={level} onChange={e=>choose(e.target.value)}>
            <option value="All">All levels</option><option>N5</option><option>N4</option>
          </select>
          <select aria-label="Skill" value={skill} onChange={e=>filter(e.target.value)}>
            <option value="All">All skills</option>{skills.map(s=><option key={s}>{s}</option>)}
          </select>
        </div>
        <div className="mx-metrics">
          <span>Due now<b>{due.length}</b></span><span>Later<b>{filtered.filter(e=>!mastered(e)&&e.due>today).length}</b></span>
          <span>Mastered<b>{filtered.filter(mastered).length}</b></span>
        </div>
        {due.length>0 && <button className="primary" onClick={()=>reset(due.slice(0,practiceLength))}>Review {Math.min(due.length,practiceLength)} now →</button>}
        <p>{!rows.length ? 'Wrong answers from completed mock exams will appear here. Skipped questions stay in the exam review.' :
          !filtered.length ? 'No mistakes match these filters.' : 'Correct retries return after 1, 3, 7 and 14 days. A final correct retry marks the question mastered.'}</p>
        {filtered.map(e=>{
          const item=question(e)
          return <details key={reviewKey(e)}>
            <summary>{e.lesson} · Q{e.slot+1} · {mastered(e)?'Mastered':e.due<=today?'Due now':date(e.due)}<br/><span lang="ja">{item.prompt}</span></summary>
            {item.recording && <Clip id={item.recording}/>}
            {item.passage && <p lang="ja">{item.passage}</p>}
            <p>Last mistake · {item.options[e.choice]}</p>
            <strong>Correct · {item.options[item.answer]}</strong><p>{item.why}</p>
          </details>
        })}
      </>}
    </section>
  </>
}
