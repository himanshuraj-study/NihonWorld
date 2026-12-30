import { useRef, useState } from 'react'
import { conversations, type Line, type Scene } from './conversations.ts'
import { Listen } from './SenseiAudio.tsx'
import './conversation.css'

function Phrase({ line, help = true }: { line: Line; help?: boolean }) {
  return <>
    <span lang="ja">{line.ja}</span>
    {help && <small>{line.reading} · {line.meaning}</small>}
  </>
}

function spoken(line: Line) {
  return line.ja.replace('Ｍサイズ', 'エムサイズ').replace('Ｌサイズ', 'エルサイズ')
}

export function ConversationPractice() {
  const [scene, setScene] = useState<Scene>()
  const [path, setPath] = useState<Line[]>([])
  const [step, setStep] = useState('start')
  const [choice, setChoice] = useState<number>()
  const [help, setHelp] = useState(false)
  const [misses, setMisses] = useState(0)
  const heading = useRef<HTMLHeadingElement>(null)
  const turn = scene?.turns[step]
  const selected = choice === undefined ? undefined : turn?.replies[choice]
  const done = turn?.replies.length === 0

  function moveTo(next: string) {
    setStep(next)
    setChoice(undefined)
    heading.current?.focus()
  }

  function start(next?: Scene) {
    setScene(next)
    setPath([])
    setMisses(0)
    moveTo('start')
  }

  return <section className="roleplay" aria-labelledby="roleplay-title">
    <div className="roleplay-head">
      <div>
        <p className="eyebrow">{scene ? done ? 'Conversation complete' : 'Turn ' + (path.length / 2 + 1) + ' of 3' : 'Free practice · 3 turns each'}</p>
        <h2 ref={heading} tabIndex={-1} id="roleplay-title">{scene?.title ?? 'Everyday conversations'}</h2>
      </div>
      {scene && <button onClick={() => start()}>All scenes</button>}
    </div>
    {!scene || !turn ? <div className="roleplay-scenes">
      {conversations.map(item => <button key={item.id} onClick={() => start(item)}>
        <span aria-hidden="true">{item.icon}</span>
        <strong>{item.title}</strong>
        <small>{item.partner} →</small>
      </button>)}
    </div> : done ? <>
      <p>{misses ? 'You finished after ' + misses + (misses === 1 ? ' retry.' : ' retries.') : 'Three replies, all on the first try!'}</p>
      <div className="roleplay-dialogue">
        {[...path, turn].map((line, i) => <div key={i}>
          <strong>{i % 2 ? 'You' : scene.partner}</strong>
          <Phrase line={line} />
        </div>)}
      </div>
      <Listen answer={[...path, turn].map(spoken).join(' ')} />
      <div className="actions">
        <button className="primary" onClick={() => start(scene)}>Try another path</button>
        <button onClick={() => start(conversations[(conversations.indexOf(scene) + 1) % conversations.length])}>Next scene →</button>
      </div>
    </> : <>
      <div className="roleplay-dialogue" key={step}>
        <div>
          <strong>{scene.partner}</strong>
          <Phrase line={turn} help={help} />
          <Listen answer={spoken(turn)} />
        </div>
      </div>
      <label className="roleplay-help">
        <input type="checkbox" checked={help} onChange={e => setHelp(e.target.checked)} />
        Show romaji and English
      </label>
      <strong>Say your reply aloud, then choose it.</strong>
      <div className="roleplay-options" key={scene.id + step}>
        {turn.replies.map((item, i) => <button key={item.ja}
          aria-pressed={choice === i} disabled={Boolean(selected?.next) && choice !== i}
          onClick={() => {
            if (choice === i) return
            setChoice(i)
            if (!item.next) setMisses(count => count + 1)
          }}>
          <Phrase line={item} help={help} />
        </button>)}
      </div>
      <div role="status">
        {selected && <p><strong>{selected.next ? 'Good choice!' : 'Try again.'}</strong> {selected.tip}
          {!help && <small>{selected.reading} · {selected.meaning}</small>}</p>}
      </div>
      {selected?.next && <>
        <Listen answer={spoken(selected)} />
        <button className="primary" onClick={() => {
          if (!selected.next) return
          setPath([...path, turn, selected])
          moveTo(selected.next)
        }}>{path.length === 4 ? 'Finish and review' : 'Continue'} →</button>
      </>}
    </>}
  </section>
}
