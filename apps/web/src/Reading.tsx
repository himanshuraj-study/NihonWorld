import { useEffect, useRef, useState } from 'react'
import { missed, readingParts, stories, type Story } from './stories.ts'
import './reading.css'
import { ReadingArt } from './ReadingArt.tsx'
import { checkpoint, spokenLine, type ReadingState } from './readingState.ts'
import { loadReading, saveReading } from './readingProgress.ts'
import { usePronunciation } from './usePronunciation.ts'

export function Reading({ owner, selected, choose }: { owner: string | null; selected?: string; choose: (id: string) => void }) {
  const [rows, setRows] = useState<ReadingState[]>([])
  const [initial, setInitial] = useState<string>()
  const [status, setStatus] = useState<'loading'|'ready'|'error'>('loading')
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    let active = true
    loadReading(owner).then(data => {
      if (!active) return
      setRows(data)
      setInitial(data.find(r => r.answers.length > 0 && r.answers.length < 4)?.story ?? data[0]?.story)
      setStatus('ready')
    }).catch(() => { if (active) setStatus('error') })
    return () => { active = false }
  }, [owner, retry])
  const story = stories.find(s => s.id === (selected ?? initial)) ?? stories[0]
  const level = story.level ?? 'N5'
  const shelf = stories.filter(s => (s.level ?? 'N5') === level)
  const [furigana, setFurigana] = useState(true)
  const [speed, setSpeed] = useState(0.85)
  if (status === 'loading') return <p role="status">Loading reading progress…</p>
  return <section className="reading">
    {status === 'error' ? <p role="alert">Progress unavailable. You can still practise without saving.
      <button onClick={() => { setStatus('loading'); setRetry(n => n + 1) }}>Reload progress</button></p> :
      <p className="reading-summary">{rows.filter(r => r.best >= 0).length} of {stories.length} quizzes completed ·
        {owner ? ' Saved to your account' : ' Saved in this browser'}</p>}
    <div className="reading-levels" role="group" aria-label="Reading level">
      {(['N5','N4'] as const).map(l => {
        const group = stories.filter(s => (s.level ?? 'N5') === l)
        const saved = rows.filter(r => group.some(s => s.id === r.story))
        const resume = saved.find(r => r.answers.length && r.answers.length < 4)
        const next = group.find(s => !saved.some(r => r.story === s.id && r.best >= 0))
        return <button key={l} aria-pressed={level === l} onClick={() => {
          if (level !== l) choose(resume?.story ?? next?.id ?? group[0].id)
        }}>{l} · {l === 'N5' ? 'Foundations' : 'Everyday life'}
          <small>{saved.filter(r => r.best >= 0).length} / {group.length} complete</small></button>
      })}
    </div>
    <select className="reading-picker" aria-label="Choose a story" value={story.id} onChange={e => choose(e.target.value)}>
      {shelf.map(s => {
        const row = rows.find(r => r.story === s.id)
        return <option key={s.id} value={s.id}>{s.title}{row?.answers.length && row.answers.length<4 ?
          ' · Resume' : row && row.best>=0 ? ' · '+row.best+'/4' : ''}</option>
      })}
    </select>
    <nav className="reading-shelf" aria-label="Short stories">
      {shelf.map((s, i) => {
        const row = rows.find(r => r.story === s.id)
        return <button key={s.id} aria-current={s === story ? 'page' : undefined}
        onClick={() => { if (s !== story) choose(s.id) }}>
        <span lang="ja">{s.mark}</span><span><small>{s.roles ? 'Dialogue' : 'Story'} 0{i + 1}</small>{s.title}
          {row && row.best >= 0 && <small>Best {row.best}/4</small>}
          {row && row.answers.length > 0 && row.answers.length < 4 && <small>Resume · {row.answers.length}/4</small>}
        </span>
      </button>})}
    </nav>
    <Passage key={story.id} story={story} furigana={furigana} toggle={() => setFurigana(!furigana)}
      speed={speed} setSpeed={setSpeed} saved={rows.find(r => r.story === story.id)}
      save={async row => {
        if (status === 'error') return
        const result = await saveReading(owner, row)
        setRows(old => [result, ...old.filter(r => r.story !== result.story)])
      }}
      next={() => choose(stories[(stories.indexOf(story) + 1) % stories.length].id)} />
  </section>
}

function Passage({ story, furigana, toggle, next, speed, setSpeed, saved, save }: {
  story: Story; furigana: boolean; toggle: () => void; next: () => void
  speed: number; setSpeed: (value: number) => void; saved?: ReadingState; save: (row: ReadingState) => Promise<void>
}) {
  const audio = usePronunciation(true)
  const [saving, setSaving] = useState(false)
  const [pending, setPending] = useState<ReadingState>()
  const resume = saved?.answers && saved.answers.length < story.questions.length
  const continuousPlayback = useRef(false)
  function listen(index: number, continuous: boolean, rate = speed) {
    continuousPlayback.current = continuous
    audio.play(spokenLine(story.lines[index][0]), undefined, {
      rate,
      onHeard: () => {
        if (continuous && index + 1 < story.lines.length) listen(index + 1, true, rate)
      },
    })
  }
  async function persist(row: ReadingState) {
    setSaving(true)
    try { await save(row); setPending(undefined) }
    catch { setPending(row) }
    finally { setSaving(false) }
  }
  const [english, setEnglish] = useState(false)
  const [round, setRound] = useState(story.questions)
  const [answers, setAnswers] = useState<number[]>([])
  const [picked, setPicked] = useState<number>()
  const [started, setStarted] = useState(false)
  const title = useRef<HTMLHeadingElement>(null)
  const storyTitle = useRef<HTMLHeadingElement>(null)
  const question = round[answers.length]
  const wrong = missed(round, answers)
  const clue = picked === undefined ? undefined : question?.line
  useEffect(() => { if (started) title.current?.focus() }, [started, answers])
  useEffect(() => {
    if (storyTitle.current && storyTitle.current.getBoundingClientRect().top < 0) storyTitle.current.focus()
  }, [])

  function start(items: Story['questions'], previous = '') {
    audio.stop()
    setRound(items)
    setAnswers([...previous].map(Number))
    setPicked(undefined)
    setStarted(true)
  }
  return <div className="reading-layout">
    <article className="reading-page">
      <header className="reading-cover">
        <div><small>{story.level ?? 'N5'} · {story.roles ? 'Dialogue' : 'Story'}</small>
          <h2 tabIndex={-1} ref={storyTitle}>{story.title}</h2></div>
        <ReadingArt id={story.id}/>
      </header>
      <div className="reading-tools">
        <button className="primary" onClick={() => audio.playing ? audio.stop() : listen(0, true)}>
          {audio.playing ? '■ Stop' : '▶ Listen to story'}
        </button>
        <label>Speed <select value={speed} onChange={e => {
          const rate = Number(e.target.value)
          setSpeed(rate)
          const current = story.lines.findIndex(([ja]) => spokenLine(ja) === audio.playing)
          if (current >= 0) listen(current, continuousPlayback.current, rate)
        }}>
          {[0.65, 0.85, 1, 1.2].map(rate => <option key={rate} value={rate}>{rate}×</option>)}
        </select></label>
      </div>
      {audio.message && <p role="status">{audio.message}</p>}
      <div className="reading-tools">
        <button aria-pressed={furigana} onClick={toggle}>Furigana {furigana ? 'on' : 'off'}</button>
        <button aria-pressed={english} onClick={() => setEnglish(!english)}>{english ? 'Hide English' : 'Show English'}</button>
      </div>
      <ol>{story.lines.map(([ja, en], i) => <li key={ja} data-clue={i === clue} data-speaking={audio.playing === spokenLine(ja)}>
        {story.roles && <b className="reading-role">{story.roles[i%2]}</b>}
        <button className="line-play" aria-label={'Play sentence ' + (i + 1)} onClick={() => listen(i, false)}>▶</button>
        <span lang="ja">{readingParts(ja).map(({text, reading}, j) =>
          furigana && reading ? <ruby key={j}>{text}<rt>{reading}</rt></ruby> : text)}</span>
        {english && <small>{en}</small>}
      </li>)}</ol>
      <details><summary>Vocabulary · {story.words.length} words</summary>
        <dl>{story.words.map(([word, kana, meaning]) => <div key={word}>
          <dt lang="ja">{word} <small>{kana}</small></dt><dd>{meaning}</dd>
        </div>)}</dl>
      </details>
    </article>
    <section className="reading-check">
      <p className="eyebrow">{round === story.questions ? 'Reading check' : 'Second look'}</p>
      <h2 tabIndex={-1} ref={title}>{!started ? 'Ready to try?' : question ?
        'Question ' + (answers.length + 1) + ' of ' + round.length :
        (answers.length - wrong.length) + ' of ' + round.length + ' correct'}</h2>
      {!started ? <>
        <p>You can look back at the story while you answer. Each explanation points to a line in the text.</p>
        {resume && <button className="primary" onClick={() => start(story.questions, saved.answers)}>Resume question {saved.answers.length + 1} →</button>}
        {saved?.answers.length === story.questions.length &&
          <button onClick={() => start(story.questions, saved.answers)}>View last results</button>}
        <button className={resume ? '' : 'primary'} onClick={() => start(story.questions)}>{resume ? 'Start over' : 'Start quiz →'}</button>
      </> : question ? <>
        <p>{question.prompt}</p>
        {question.choices.map((option, i) => <button key={option} disabled={picked !== undefined}
          data-result={picked === undefined ? undefined : i === question.correct ? 'correct' : i === picked ? 'wrong' : undefined}
          onClick={() => setPicked(i)}>{option}</button>)}
        {picked !== undefined && <>
          <div className="reading-clue" role="status">
            <strong>{picked === question.correct ? 'Correct!' : 'Answer: ' + question.choices[question.correct]}</strong>
            <p lang="ja">{question.line + 1}. {readingParts(story.lines[question.line][0]).map(part => part.text).join('')}</p>
            {question.why}
          </div>
          <button className="primary" disabled={saving} onClick={() => {
            const updated = [...answers, picked]
            if (round === story.questions) void persist(checkpoint(story, updated, saved))
            setAnswers(updated)
            setPicked(undefined)
          }}>{answers.length + 1 === round.length ? 'See results' : 'Next question'} →</button>
        </>}
      </> : <>
        <p>{wrong.length ? 'Read the story again or practise just the questions you missed.' : 'You found every detail in this round.'}</p>
        {wrong.length > 0 && <button className="primary" onClick={() => start(wrong)}>Retry missed questions ({wrong.length})</button>}
        <button onClick={() => start(story.questions)}>Restart full quiz</button>
        <button disabled={saving} className={wrong.length ? '' : 'primary'} onClick={next}>
          {story === stories.at(-1) ? 'Return to first story' : 'Next story'} →</button>
      </>}
      {saving && <small role="status">Saving…</small>}
      {pending && !saving && <button onClick={() => void persist(pending)}>Couldn’t save progress · Retry</button>}
    </section>
  </div>
}
