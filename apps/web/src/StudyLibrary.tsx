import { useEffect, useMemo, useRef, useState } from 'react'
import { ChapterArt, LibraryCat } from './ChapterArt.tsx'
import { chapters, gradeChapter, matchesChapter, passedChapter, type Chapter, type Line } from './n5Chapters.ts'
import { loadStudy, saveStudy, type Item } from './studyProgress.ts'
import { KanaChoices } from './KanaChoices.tsx'
import './studyLibrary.css'

const sections = ['Words','Patterns','Dialogue','Exercises']
export type ChapterPage = { id: string; step: number }
type Props = {
  owner: string | null; page?: ChapterPage; open: (page?: ChapterPage) => void
  home: () => void; courses: () => void
}

function lastPage(key: string): ChapterPage | undefined {
  try {
    const page = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (chapters.some(c => c.id === page?.id) && Number.isInteger(page.step) && sections[page.step]) return page
  } catch { /* Reading is available without device storage. */ }
}

function Bookmark({marked, title, onClick, busy}: {
  marked: boolean; title: string; onClick: () => void; busy: boolean
}) {
  return <button className="book-mark" disabled={busy} aria-pressed={marked}
    aria-label={'Bookmark ' + title} onClick={onClick}>
    <svg width="19" height="22" viewBox="0 0 20 24" aria-hidden="true">
      <path d="M3 3Q3 2 4 2H16Q17 2 17 3V21L10 16L3 21Z" fill={marked ? 'currentColor':'none'}
        stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
    </svg>
  </button>
}

export default function StudyLibrary({owner,page,open,home,courses}: Props) {
  const prefix = 'nihonworld.study.' + (owner ?? 'guest') + '.'
  const resume = useMemo(() => page ?? lastPage(prefix+'resume'), [page,prefix])
  const [rows,setRows] = useState<Item[]>([])
  const [query,setQuery] = useState('')
  const [onlySaved,setOnlySaved] = useState(false)
  const [romaji,setRomaji] = useState(true)
  const [english,setEnglish] = useState(true)
  const [loading,setLoading] = useState(true)
  const [loadError,setLoadError] = useState(false)
  const [retry,setRetry] = useState(0)
  const [busy,setBusy] = useState(false)
  const [failed,setFailed] = useState<{chapter: Chapter; value: boolean | number[]}>()
  const heading = useRef<HTMLHeadingElement>(null)
  const index = chapters.findIndex(c => c.id === page?.id)
  const chapter = chapters[index]
  const step = page?.step ?? 0
  useEffect(() => {
    let active = true
    loadStudy(owner).then(data => {
      if (active) { setRows(data); setLoadError(false) }
    }).catch(() => { if (active) setLoadError(true) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [owner,retry])

  useEffect(() => {
    heading.current?.focus({preventScroll:true})
    window.scrollTo(0,0)
    if (!page) return
    try { localStorage.setItem(prefix+'resume',JSON.stringify(page)) } catch { /* Optional position. */ }
  }, [page,prefix])

  async function update(c: Chapter, value: boolean | number[]) {
    setBusy(true)
    try {
      const saved = await saveStudy(owner,c,value)
      setRows(old => [...old.filter(r => r.chapter !== c.id),saved])
      setFailed(undefined)
    } catch { setFailed({chapter:c,value}) }
    finally { setBusy(false) }
  }
  const row = (c: Chapter) => rows.find(r => r.chapter === c.id)
  const passed = (c: Chapter) => passedChapter(c,row(c)?.best)
  const count = chapters.filter(passed).length
  const last = chapters.find(c => c.id === resume?.id)
  const target = (last && !passed(last) ? last : chapters.find(c => !passed(c))) ?? chapters[0]
  const filtered = chapters.filter(c => (!onlySaved || row(c)?.bookmarked) && matchesChapter(c,query))
  function mark(c: Chapter) {
    const marked = !!row(c)?.bookmarked
    return <Bookmark title={c.title} marked={marked} busy={loading || busy || loadError} onClick={() => void update(c,!marked)}/>
  }
  function go(n: number) { open({id:chapter.id,step:n}) }
  function line([ja,reading,meaning]: Line) {
    return <div className="book-line">
      <strong lang="ja">{ja}</strong>
      {romaji && <small>{reading}</small>}
      {english && <span>{meaning}</span>}
    </div>
  }
  return <main className="dashboard books">
    <header className="books-bar">
      <button onClick={() => chapter ? open() : home()}>← {chapter ? 'Study Library' : 'Back to learning'}</button>
      {chapter ? mark(chapter) : <button onClick={courses}>Course catalog →</button>}
    </header>
    {loading && <p role="status">Loading your shelf…</p>}
    {loadError && <div role="alert">Saved progress unavailable. You can still read and practise.
      <button disabled={loading} onClick={() => {setLoading(true); setRetry(n=>n+1)}}>Reload progress</button></div>}
    {failed && <div role="alert">Couldn’t save “{failed.chapter.title}”.
      <button disabled={busy} onClick={() => void update(failed.chapter,failed.value)}>Retry save</button>
      <button disabled={busy} onClick={() => setFailed(undefined)}>Dismiss</button></div>}
    {!chapter ? <>
      <section className="books-hero">
        <div>
          <p className="eyebrow">N5 foundations · 初級</p>
          <h1 ref={heading} tabIndex={-1}>Study Library</h1>
          <p>Follow Mina through her first days in Japan. Learn the words, try the conversations and test yourself.</p>
          <button className="primary" onClick={() => open({id:target.id,step:last === target ? resume?.step ?? 0 : 0})}>
            {count === chapters.length ? 'Revisit' : target === last ? 'Continue' : 'Start'} · {target.title} →</button>
        </div>
        <LibraryCat />
      </section>
      <section className="books-index">
        <div>
          <h2>Your chapters</h2>
          {!loadError && !loading && <div className="book-track">
            <span aria-hidden="true">{chapters.map(c => <i key={c.id} data-done={passed(c)}/>)}</span>
            {count} of {chapters.length} complete
          </div>}
        </div>
        <div className="books-filters">
          <input type="search" placeholder="Search chapters or words" aria-label="Search chapters or words"
            value={query} onChange={e => setQuery(e.target.value)}/>
          <button aria-pressed={onlySaved} onClick={() => setOnlySaved(!onlySaved)}>Bookmarks · {rows.filter(r => r.bookmarked).length}</button>
        </div>
      </section>
      <div className="books-grid">
        {filtered.map(c => {
          const best = row(c)?.best ?? -1
          const active = c === last && !passed(c)
          return <article key={c.id}>
            <button className="book-cover" onClick={() => open({id:c.id,step:active ? resume?.step ?? 0 : 0})}>
              <ChapterArt scene={c.id}/>
              <span className="cover-body">
                <small>Chapter 0{chapters.indexOf(c)+1} <span lang="ja">{c.japanese}</span></small>
                <strong>{c.title}</strong><span>{c.goal}</span>
                <span className="cover-foot">{passed(c) ? '✓ Completed' : active ? 'Continue' : 'Open chapter'}
                  {best >= 0 && ' · Best '+best+'/5'} <b aria-hidden="true">→</b></span>
              </span>
            </button>
            {mark(c)}
          </article>
        })}
      </div>
      {!filtered.length && <div className="book-paper" role="status">
        <p>{query ? 'No matching chapters. Try “station” or “駅”.' : 'Tap the bookmark on a chapter cover to keep it here.'}</p>
        <button onClick={() => { setOnlySaved(false); setQuery('') }}>Show all chapters</button>
      </div>}
      <p className="book-caption">{owner ? 'Best scores and bookmarks sync to your account.' : 'Guest scores and bookmarks stay in this browser.'} Notes and your reading position stay on this device.</p>
    </> : <>
      <section className="book-heading">
        <ChapterArt scene={chapter.id}/>
        <div>
          <p className="eyebrow">N5 · Chapter 0{index+1} / 05</p>
          <h1 tabIndex={-1} ref={heading}>{chapter.title}</h1>
          <p>{chapter.goal}</p>
        </div>
      </section>
      <nav className="book-steps" aria-label="Chapter sections">
        {sections.map((title,i) => <button key={title} aria-current={step === i ? 'step' : undefined}
          onClick={() => { if (step !== i) go(i) }}>{title}</button>)}
      </nav>
      <div className="book-tools">
        <h2>{['Key vocabulary','Sentence patterns','Read both parts','Chapter check'][step]}</h2>
        {step < 3 && <div>
          <button aria-pressed={romaji} onClick={() => setRomaji(!romaji)}>{romaji ? '✓ ' : ''}Romaji</button>
          <button aria-pressed={english} onClick={() => setEnglish(!english)}>{english ? '✓ ' : ''}English</button>
        </div>}
      </div>
      {step === 0 && <>
        <p className="book-scene">{chapter.scene}</p>
        <p className="book-scene">{romaji || english ? 'Turn off both hints to practise with flashcards.' : 'Recall each reading and meaning, then tap the card to check.'}</p>
        <div className="book-words">{chapter.words.map(word =>
          <div key={word[0]}>{romaji || english ? line(word) :
            <details className="book-line">
              <summary><strong lang="ja">{word[0]}</strong></summary>
              <small>{word[1]}</small><span>{word[2]}</span>
            </details>}</div>)}</div>
      </>}
      {step === 1 && chapter.patterns.map(([form,why,a,b],i) => <article className="book-paper" key={form}>
        <small className="eyebrow">Pattern 0{i+1}</small>
        <h3>{form}</h3><p>{why}</p>
        <div className="book-pair">{line(a)}{line(b)}</div>
      </article>)}
      {step === 2 && <article className="book-paper">
        <p>{chapter.scene}</p>
        {chapter.dialogue.map((speech,i) => <div className="book-bubble" key={speech[0]}>
          <b>{chapter.speakers[i%2]}</b>{line(speech)}
        </div>)}
        <aside><strong>Notice the difference</strong><p>{chapter.pitfall}</p></aside>
        <h3>Your turn</h3><p>{chapter.task}</p>
        <details><summary>Compare with a sample answer</summary>{line(chapter.model)}</details>
      </article>}
      {step === 3 && <ChapterCheck key={chapter.id} chapter={chapter} busy={loading || busy}
        save={answers => void update(chapter,answers)}
        next={index+1 < chapters.length ? () => open({id:chapters[index+1].id,step:0}) : () => open()}
        last={index+1 === chapters.length} />}
      <Notes key={'notes-'+chapter.id} storageKey={prefix+chapter.id+'.notes'}/>
      <div className="book-footer">
        <button onClick={() => step ? go(step-1) : open()}>← {sections[step-1] ?? 'All chapters'}</button>
        {step < 3 && <button className="primary" onClick={() => go(step+1)}>{sections[step+1]} →</button>}
      </div>
    </>}
  </main>
}

function Notes({storageKey}: {storageKey:string}) {
  const [text,setText] = useState(() => {
    try {return localStorage.getItem(storageKey) ?? ''} catch {return ''}
  })
  const [failed,setFailed] = useState(false)
  return <details className="book-notes">
    <summary>My chapter notes {text && '· '+text.length+' characters'}</summary>
    <textarea rows={4} maxLength={4000} aria-label="My chapter notes" placeholder="Write a sentence of your own…" value={text}
      onChange={e => {
        setText(e.target.value)
        try {localStorage.setItem(storageKey,e.target.value); setFailed(false)} catch {setFailed(true)}
      }} />
    <small role="status">{failed ? 'Couldn’t save. Copy your note before leaving.' : 'Saved automatically in this browser only.'}</small>
  </details>
}

function ChapterCheck({chapter,save,next,last,busy}: {
  chapter: Chapter; save:(answers:number[])=>void; next:()=>void; last:boolean; busy:boolean
}) {
  const [round,setRound] = useState(chapter.quiz)
  const [answers,setAnswers] = useState<number[]>([])
  const [picked,setPicked] = useState<number>()
  const ref = useRef<HTMLHeadingElement>(null)
  const q = round[answers.length]
  const full = round === chapter.quiz
  const wrong = round.filter((item,i) => item[2] !== answers[i])
  function restart(items: Chapter['quiz']) {
    setRound(items)
    setAnswers([])
    ref.current?.focus()
  }
  return <article className="book-paper chapter-check">
    <h3 ref={ref} tabIndex={-1}>{q ? (full ? 'Question ' : 'Review ') + (answers.length+1) + ' of ' + round.length :
      (round.length-wrong.length)+' of '+round.length+' correct'}</h3>
    <progress aria-label="Questions completed" className="level-progress" value={answers.length} max={round.length}/>
    {q ? <>
      <p>{q[0]}</p>
      <KanaChoices options={q[1]} answer={picked === undefined ? undefined : q[1][picked]} correctAnswer={q[1][q[2]]}
        onSelect={option => setPicked(q[1].indexOf(option))}/>
      {picked === undefined ? <small>{full ? 'Get 4 of 5 correct to complete the chapter. Finish the quiz to save your score.' : 'Review only · Your best score stays the same.'}</small> :
        <>
          <aside role="status"><strong>{picked === q[2] ? 'Correct!' : 'Answer: '+q[1][q[2]]}</strong><p>{q[3]}</p></aside>
          <button className="primary" disabled={busy} onClick={() => {
            const result = [...answers,picked]
            if (full && result.length === round.length) save(result)
            setPicked(undefined)
            setAnswers(result)
            ref.current?.focus()
          }}>{answers.length+1 === round.length ? 'See results' : 'Next question'} →</button>
        </>}
    </> : <>
      <p>{full ? passedChapter(chapter,gradeChapter(chapter,answers)) ? 'You passed this chapter.' :
        'Review the examples, then try the full quiz again for a score of 4 or higher.' :
        'Review finished. Only the full quiz counts toward completion.'}</p>
      {busy && <p role="status">Saving…</p>}
      {wrong.length > 0 && <button onClick={() => restart(wrong)}>Retry missed questions</button>}
      <button onClick={() => restart(chapter.quiz)}>Restart full quiz</button>
      <button className="primary" disabled={busy} onClick={next}>{last ? 'Return to library' : 'Next chapter'} →</button>
    </>}
  </article>
}
