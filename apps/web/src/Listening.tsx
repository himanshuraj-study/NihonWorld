import { useEffect, useRef, useState } from 'react'
import { dialogues, type Dialogue } from './listening.ts'
import { missed } from './stories.ts'
import { listeningPlan, type ListeningRow } from './listeningState.ts'
import { answerListening, loadListening } from './listeningProgress.ts'
import './reading.css'

export function Listening({ owner, selected, choose, startReview }: {
  owner: string | null; selected?: string; choose: (id: string) => void; startReview?: boolean
}) {
  const [rows, setRows] = useState<ListeningRow[]>([])
  const [status, setStatus] = useState(owner ? 'loading' : 'ready')
  const [refresh, setRefresh] = useState(0)
  const [initial, setInitial] = useState<string>()
  const [review, setReview] = useState<{ id: string; items: Dialogue['questions'] }>()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    if (!owner) return
    let active = true
    loadListening(owner).then(saved => {
      if (!active) return
      setRows(saved)
      const plan = listeningPlan(saved)
      setInitial((startReview && plan.first ? plan.first.id : plan.resume) ?? saved[0]?.scene)
      if (startReview && plan.first) setReview({ id: plan.first.id, items: plan.questions })
      setStatus('ready')
    }).catch(() => { if (active) setStatus('failed') })
    return () => { active = false }
  }, [owner, refresh, startReview])
  function reload() {
    setStatus('loading')
    setReview(undefined)
    setError('')
    setRefresh(value => value + 1)
  }
  const scene = dialogues.find(d => d.id === (selected ?? initial)) ?? dialogues[0]
  const [speed, setSpeed] = useState(1)
  const [guest, setGuest] = useState<Record<string, number>>({})
  if (status === 'loading') return <p role="status">Loading your listening progress…</p>
  if (status === 'failed') return <p role="alert">Couldn’t load listening progress. <button onClick={reload}>Try again</button></p>
  const best: Record<string, number> = owner ? Object.fromEntries(rows.filter(r => r.best >= 0).map(r => [r.scene,r.best])) : guest
  const plan = listeningPlan(rows)
  const current = rows.find(r => r.scene === scene.id)
  const items = review?.id === scene.id ? review.items : undefined
  function open(id: string) {
    setReview(undefined)
    choose(id)
  }
  const shelf = dialogues.filter(d => d.level === scene.level)
  const next = shelf[(shelf.indexOf(scene) + 1) % shelf.length]
  const score = (d: Dialogue) => (best[d.id] === undefined ? '' : ' · Best ' + best[d.id] + '/3') +
    (rows.find(r => r.scene === d.id)?.answers ? ' · Resume' : '')
  return <section className="reading">
    {owner && <section className="listening-plan" aria-label="Listening revision">
      <div><strong>{plan.count ? plan.count + ' to review' : 'No reviews due'}</strong>
        <p role="status">{saving ? 'Saving…' : error || (plan.first ? 'Replay missed details from your conversations.' :
          plan.next ? 'Next review · ' + plan.next + ' UTC' : 'Missed questions will appear here.')}</p>
      </div>
      {plan.first && !items && <button disabled={saving} className="primary" onClick={() => {
        if (!plan.first) return
        setReview({ id: plan.first.id, items: plan.questions })
        if (scene !== plan.first) choose(plan.first.id)
      }}>Review · {plan.first.title} ({plan.questions.length})</button>}
      {items && <button disabled={saving} onClick={() => setReview(undefined)}>Return to challenge</button>}
      <button disabled={saving} onClick={reload}>Refresh progress</button>
    </section>}
    <div inert={saving}>
    <div className="reading-levels" role="group" aria-label="Listening level">
      {(['N5','N4'] as const).map(level => {
        const group = dialogues.filter(d => d.level === level)
        const remaining = group.filter(d => best[d.id] === undefined)
        return <button key={level} aria-pressed={scene.level === level}
          onClick={() => { if (scene.level !== level) open((group.find(d => rows.some(r => r.scene === d.id && r.answers)) ?? remaining[0] ?? group[0]).id) }}>
          {level} · {level === 'N5' ? 'Essentials' : 'Everyday plans'}
          <small>{group.length - remaining.length} of {group.length} {owner ? 'complete' : 'this visit'}</small>
        </button>
      })}
    </div>
    <select className="reading-picker" aria-label="Choose a conversation" value={scene.id} onChange={e => open(e.target.value)}>
      {shelf.map((d,i) => <option key={d.id} value={d.id}>{i+1}. {d.title}{score(d)}</option>)}
    </select>
    <nav className="reading-shelf" aria-label="Listening challenges">
      {shelf.map((d, i) => <button key={d.id} aria-current={scene === d ? 'page' : undefined}
        onClick={() => { if (scene !== d) open(d.id) }}>
        <span lang="ja">{d.mark}</span><span><small>Scene 0{i + 1}{score(d)}</small>{d.title}</span>
      </button>)}
    </nav>
    </div>
    <Challenge key={scene.id + (items ? '-review' : '')} scene={scene} speed={speed} changeSpeed={setSpeed} next={next} choose={open}
      items={items} checkpoint={current?.answers ?? ''} saving={saving} error={error} reload={reload}
      save={async (slot, choice, reviewing) => {
        if (!owner) return true
        setSaving(true)
        setError('')
        try {
          const result = await answerListening(owner, scene.id, slot, choice, reviewing, current?.revision ?? 0)
          setRows(old => [result, ...old.filter(r => r.scene !== scene.id)])
          return true
        } catch (e) {
          setError((e as Error)?.message === 'Stale listening progress' ? 'Progress changed elsewhere. Refresh to continue.' :
            'Save unconfirmed. Try again or refresh progress.')
          return false
        } finally { setSaving(false) }
      }}
      finish={value => setGuest(old => ({ ...old, [scene.id]: Math.max(old[scene.id] ?? 0, value) }))} />
  </section>
}

function Challenge({ scene, speed, changeSpeed, next, choose, finish, items, checkpoint, save, saving, error, reload }: {
  items?: Dialogue['questions']; checkpoint: string; saving: boolean; error: string; reload: () => void
  save: (slot: number, choice: number, reviewing: boolean) => Promise<boolean>
  finish: (value: number) => void
  scene: Dialogue; speed: number; changeSpeed: (value: number) => void; next: Dialogue; choose: (id: string) => void
}) {
  const player = useRef<HTMLAudioElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const [heard, setHeard] = useState(false)
  const [failed, setFailed] = useState(false)
  const [round, setRound] = useState(items ?? scene.questions)
  const [answers, setAnswers] = useState<number[]>(() => items ? [] : Array.from(checkpoint, Number))
  const [picked, setPicked] = useState<number>()
  const question = round[answers.length]
  const wrong = missed(round, answers)
  function playFrom(index: number) {
    const audio = player.current
    if (!audio) return
    audio.currentTime = scene.starts[index]
    audio.playbackRate = speed
    void audio.play().catch(error => { if (error.name !== 'AbortError') setFailed(true) })
  }
  useEffect(() => {
    if (player.current) player.current.playbackRate = speed
  }, [speed])
  useEffect(() => {
    if (heard) heading.current?.focus()
  }, [heard, answers])

  function retry(items: Dialogue['questions']) {
    if (player.current) {
      player.current.pause()
      player.current.currentTime = 0
      player.current.focus()
    }
    setHeard(false)
    setRound(items)
    setAnswers(items === scene.questions ? Array.from(checkpoint, Number) : [])
    setPicked(undefined)
  }

  return <div className="reading-layout">
    <article className="reading-page">
      <div className="reading-cover">
        <div><small>{scene.level} · {scene.roles.join(' & ')}</small><h2>{scene.title}</h2></div>
        <svg className="reading-art" viewBox="0 0 144 80" aria-hidden="true">
          <circle cx="72" cy="40" r="38" fill="#ffbd93" opacity=".15"/>
          {[10,22,16,34,54,22,38,64,42,20,32,12,20,8].map((height,i) =>
            <rect key={i} x={5+i*10} y={40-height/2} width="5" height={height} rx="3" fill={i<7?'#ffd09d':'#f6aacf'}/>)}
        </svg>
      </div>
      <audio className="listening-player" ref={player} controls preload="metadata"
        aria-label={scene.title + ' in Japanese'} src={import.meta.env.BASE_URL + 'audio/ja/listening/' + scene.id + '.wav'}
        onEnded={() => setHeard(true)} onError={() => setFailed(true)}
        onLoadedMetadata={e => { e.currentTarget.playbackRate = speed; setFailed(false) }} />
      <div className="reading-tools" role="group" aria-label="Playback speed">
        {[0.75, 1, 1.25].map(rate => <button key={rate} aria-pressed={speed === rate}
          onClick={() => changeSpeed(rate)}>{rate === 1 ? 'Normal' : rate === .75 ? 'Slow' : '1.25×'}</button>)}
      </div>
      {failed && <p role="alert">The recording couldn’t load. <button onClick={() => player.current?.load()}>Retry audio</button></p>}
      {!question || failed ? <details className="listening-script">
        <summary>Japanese and English transcript</summary>
        {scene.lines.map(([ja, en], i) => <div key={ja}>
          <small>{scene.roles[i % 2]}</small><p lang="ja">{ja}</p><small>{en}</small>
          {!failed && <button className="listen-from" aria-label={'Play from line ' + (i+1)} onClick={() => playFrom(i)}>▶ Play from here</button>}
        </div>)}
      </details> : <p className="listening-hint">Replay as often as you like. Finish the quiz to see the transcript.</p>}
    </article>
    <section className="reading-check">
      <p className="eyebrow">{round === scene.questions ? 'Listening check' : 'Missed questions'}</p>
      <h2 ref={heading} tabIndex={-1}>{!heard ? 'Listen first' : question ?
        'Question ' + (answers.length + 1) + ' of ' + round.length :
        (round.length - wrong.length) + ' of ' + round.length + ' correct'}</h2>
      {!heard ? <p>Press play. {answers.length ? 'Resume at question ' + (answers.length+1) + ' after listening.' : 'The questions will appear when the recording ends.'}</p> : question ? <>
        <p>{question.prompt}</p>
        {question.choices.map((option, i) => <button key={option} disabled={picked !== undefined}
          data-result={picked === undefined ? undefined : i === question.correct ? 'correct' : i === picked ? 'wrong' : undefined}
          onClick={() => setPicked(i)}>{option}</button>)}
        {picked !== undefined && <>
          <div className="reading-clue" role="status">
            <strong>{picked === question.correct ? 'Correct!' : 'Answer: ' + question.choices[question.correct]}</strong>
            <p lang="ja">{scene.lines[question.line][0]}</p>{question.why}
            {!failed && <button className="listen-from" onClick={() => playFrom(question.line)}>▶ Hear the clue</button>}
          </div>
          {error && <div role="alert">{error} <button onClick={reload}>Refresh progress</button></div>}
          <button className="primary" disabled={saving} onClick={async () => {
            if (!await save(scene.questions.indexOf(question), picked, round !== scene.questions)) return
            const updated = [...answers, picked]
            if (round === scene.questions && updated.length === round.length) finish(round.length - missed(round, updated).length)
            setAnswers(updated)
            setPicked(undefined)
          }}>{saving ? 'Saving…' : answers.length + 1 === round.length ? 'See results' : 'Next question'} →</button>
        </>}
      </> : <>
        <p>{wrong.length ? 'Check the transcript, then listen again for the details you missed.' : 'You caught every detail in this round.'}</p>
        {wrong.length > 0 && <button className="primary" onClick={() => retry(wrong)}>Retry missed questions ({wrong.length})</button>}
        <button onClick={() => retry(scene.questions)}>{checkpoint ? 'Resume challenge' : 'Restart challenge'}</button>
        <button onClick={() => choose(next.id)}>Next · {next.title} →</button>
      </>}
    </section>
  </div>
}
