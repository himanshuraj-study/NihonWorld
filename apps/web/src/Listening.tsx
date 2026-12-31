import { useEffect, useRef, useState } from 'react'
import { dialogues, type Dialogue } from './listening.ts'
import { missed } from './stories.ts'
import './reading.css'

export function Listening({ selected, choose }: { selected?: string; choose: (id: string) => void }) {
  const scene = dialogues.find(d => d.id === selected) ?? dialogues[0]
  const [speed, setSpeed] = useState(1)
  const next = dialogues[(dialogues.indexOf(scene) + 1) % dialogues.length]
  return <section className="reading">
    <nav aria-label="Listening challenges">
      {dialogues.map((d, i) => <button key={d.id} aria-current={scene === d ? 'page' : undefined}
        onClick={() => { if (scene !== d) choose(d.id) }}>
        <span lang="ja">{d.mark}</span><span><small>Scene 0{i + 1}</small>{d.title}</span>
      </button>)}
    </nav>
    <Challenge key={scene.id} scene={scene} speed={speed} changeSpeed={setSpeed} next={next} choose={choose} />
  </section>
}

function Challenge({ scene, speed, changeSpeed, next, choose }: {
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
      <p className="eyebrow">{scene.roles.join(' · ')}</p>
      <h2>{scene.title}</h2>
      <audio className="listening-player" ref={player} controls preload="metadata"
        aria-label={scene.title + ' in Japanese'} src={import.meta.env.BASE_URL + 'audio/ja/listening/' + scene.id + '.wav'}
        onEnded={() => setHeard(true)} onError={() => setFailed(true)}
        onLoadedMetadata={e => { e.currentTarget.playbackRate = speed; setFailed(false) }} />
      <div className="reading-tools" role="group" aria-label="Playback speed">
        {[0.75, 1, 1.25].map(rate => <button key={rate} aria-pressed={speed === rate}
          onClick={() => changeSpeed(rate)}>{rate}×</button>)}
      </div>
      {failed && <p role="alert">The recording couldn’t load. <button onClick={() => player.current?.load()}>Retry audio</button></p>}
      {!question || failed ? <details className="listening-script">
        <summary>Japanese and English transcript</summary>
        {scene.lines.map(([ja, en], i) => <div key={ja}>
          <small>{scene.roles[i % 2]}</small><p lang="ja">{ja}</p><small>{en}</small>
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
          </div>
          <button className="primary" onClick={() => {
            setAnswers([...answers, picked])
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
