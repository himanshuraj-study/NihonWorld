import { useEffect, useRef, useState } from 'react'
import { dialogues, type Dialogue } from './listening.ts'
import { missed } from './stories.ts'
import './reading.css'

export function Listening({ selected, choose }: { selected?: string; choose: (id: string) => void }) {
  const scene = dialogues.find(d => d.id === selected) ?? dialogues[0]
  const [speed, setSpeed] = useState(1)
  const [best, setBest] = useState<Record<string, number>>({})
  const shelf = dialogues.filter(d => d.level === scene.level)
  const next = shelf[(shelf.indexOf(scene) + 1) % shelf.length]
  const score = (d: Dialogue) => best[d.id] === undefined ? '' : ' · Best ' + best[d.id] + '/3'
  return <section className="reading">
    <div className="reading-levels" role="group" aria-label="Listening level">
      {(['N5','N4'] as const).map(level => {
        const group = dialogues.filter(d => d.level === level)
        const remaining = group.filter(d => best[d.id] === undefined)
        return <button key={level} aria-pressed={scene.level === level}
          onClick={() => { if (scene.level !== level) choose((remaining[0] ?? group[0]).id) }}>
          {level} · {level === 'N5' ? 'Essentials' : 'Everyday plans'}
          <small>{group.length - remaining.length} of {group.length} this visit</small>
        </button>
      })}
    </div>
    <select className="reading-picker" aria-label="Choose a conversation" value={scene.id} onChange={e => choose(e.target.value)}>
      {shelf.map((d,i) => <option key={d.id} value={d.id}>{i+1}. {d.title}{score(d)}</option>)}
    </select>
    <nav className="reading-shelf" aria-label="Listening challenges">
      {shelf.map((d, i) => <button key={d.id} aria-current={scene === d ? 'page' : undefined}
        onClick={() => { if (scene !== d) choose(d.id) }}>
        <span lang="ja">{d.mark}</span><span><small>Scene 0{i + 1}{score(d)}</small>{d.title}</span>
      </button>)}
    </nav>
    <Challenge key={scene.id} scene={scene} speed={speed} changeSpeed={setSpeed} next={next} choose={choose}
      finish={value => setBest(old => ({ ...old, [scene.id]: Math.max(old[scene.id] ?? 0, value) }))} />
  </section>
}

function Challenge({ scene, speed, changeSpeed, next, choose, finish }: {
  finish: (value: number) => void
  scene: Dialogue; speed: number; changeSpeed: (value: number) => void; next: Dialogue; choose: (id: string) => void
}) {
  const player = useRef<HTMLAudioElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const [heard, setHeard] = useState(false)
  const [failed, setFailed] = useState(false)
  const [round, setRound] = useState(scene.questions)
  const [answers, setAnswers] = useState<number[]>([])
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
    setAnswers([])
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
      {!heard ? <p>Press play. The questions will appear when the recording ends.</p> : question ? <>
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
          <button className="primary" onClick={() => {
            const updated = [...answers, picked]
            if (round === scene.questions && updated.length === round.length) finish(round.length - missed(round, updated).length)
            setAnswers(updated)
            setPicked(undefined)
          }}>{answers.length + 1 === round.length ? 'See results' : 'Next question'} →</button>
        </>}
      </> : <>
        <p>{wrong.length ? 'Check the transcript, then listen again for the details you missed.' : 'You caught every detail in this round.'}</p>
        {wrong.length > 0 && <button className="primary" onClick={() => retry(wrong)}>Retry missed questions ({wrong.length})</button>}
        <button onClick={() => retry(scene.questions)}>Restart challenge</button>
        <button onClick={() => choose(next.id)}>Next · {next.title} →</button>
      </>}
    </section>
  </div>
}
