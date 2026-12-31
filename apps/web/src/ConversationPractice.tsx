import { useEffect, useRef, useState } from 'react'
import { loadConversations, saveConversation } from './conversationProgress.ts'
import { sceneBadges, sceneXp, unlocked, type Completion } from './conversationRewards.ts'
import { localDay } from './rewards.ts'
import { conversations, type Line, type Scene } from './conversations.ts'
import { Listen } from './SenseiAudio.tsx'
import { SpeakingReply } from './SpeakingReply.tsx'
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

export function ConversationPractice({ owner, active = true }: { owner: string | null; active?: boolean }) {
  const [saved, setSaved] = useState<Completion[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'saving' | 'failed'>('loading')
  const [reload, setReload] = useState(0)
  const [answers, setAnswers] = useState('')
  const [reward, setReward] = useState('')
  useEffect(() => {
    let active = true
    loadConversations(owner).then(rows => {
      if (active) { setSaved(rows); setStatus('ready') }
    }).catch(() => { if (active) setStatus('failed') })
    return () => { active = false }
  }, [owner, reload])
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
  const available = conversations.filter(item => unlocked(item, saved))
  const finished = (item: Scene) => saved.some(row => row.scene === item.id)
  const nextScene = available.find(item => item !== scene && !finished(item)) ??
    available.find(item => item !== scene)

  async function finish(item: Scene, replies: string) {
    setStatus('saving')
    try {
      const earned = await saveConversation(owner, { scene: item.id, answers: replies, activity_day: localDay() })
      const rows = await loadConversations(owner)
      const bonuses = conversations.filter(s => !unlocked(s, saved) && unlocked(s, rows))
      const badges = sceneBadges.filter(b => saved.length < b.count && rows.length >= b.count)
      setSaved(rows)
      setReward([earned ? '+' + sceneXp + ' XP' : 'Already completed · XP counted once',
        ...bonuses.map(s => 'Unlocked ' + s.title), ...badges.map(b => b.icon + ' ' + b.title)].join(' · '))
      setStatus('ready')
    } catch { setStatus('failed') }
  }

  function moveTo(next: string) {
    setStep(next)
    setChoice(undefined)
    heading.current?.focus()
  }

  function start(next?: Scene) {
    if (next && !unlocked(next, saved)) return
    setReward('')
    setAnswers('')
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
      {scene && <button disabled={status === 'saving'} onClick={() => start()}>All scenes</button>}
    </div>
    {!scene || !turn ? <>
      {status === 'ready' ? <div>
        <strong>{saved.length} of {conversations.length} complete · {saved.length * sceneXp} XP</strong>
        <progress className="level-progress" aria-label="Conversations completed" value={saved.length} max={conversations.length} />
        <small>+{sceneXp} XP per new scene · {owner ? 'Saved to your account' : 'Saved in this browser'}</small>
      </div> : status === 'loading' ? <p role="status">Loading progress…</p> :
        <button onClick={() => { setStatus('loading'); setReload(n => n + 1) }}>Progress unavailable · Retry</button>}
      <div className="roleplay-scenes">
      {conversations.map(item => <button key={item.id} disabled={!unlocked(item, saved) || status === 'loading'} onClick={() => start(item)}>
        <span aria-hidden="true">{item.icon}</span>
        <strong>{item.title}</strong>
        <small>{finished(item) ? '✓ Complete · Replay' : unlocked(item, saved) ? item.partner + ' →' :
          item.required === 1 ? '🔒 Finish one starter' : '🔒 Finish all three starters'}</small>
      </button>)}
      </div>
    </> : done ? <>
      <div role="status">
        {status === 'saving' ? 'Saving conversation…' : status === 'failed' ?
          <button onClick={() => void finish(scene, answers)}>Couldn’t confirm progress · Retry save</button> :
          <strong>{reward}</strong>}
      </div>
      <p>{misses ? 'You finished after ' + misses + (misses === 1 ? ' retry.' : ' retries.') : 'Three replies, all on the first try!'}</p>
      <div className="roleplay-dialogue">
        {[...path, turn].map((line, i) => <div key={i}>
          <strong>{i % 2 ? 'You' : scene.partner}</strong>
          <Phrase line={line} />
        </div>)}
      </div>
      <Listen answer={[...path, turn].map(spoken).join(' ')} />
      <div className="actions">
        <button className="primary" disabled={status === 'saving'} onClick={() => start(scene)}>Try another path</button>
        {nextScene && <button disabled={status !== 'ready'} onClick={() => start(nextScene)}>{nextScene.title} →</button>}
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
      <strong>Choose a reply, then practise saying it.</strong>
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
        {active && <SpeakingReply key={step} target={selected.ja} audio={spoken(selected)} reading={selected.reading} />}
        <button className="primary" onClick={() => {
          if (!selected.next) return
          const replies = answers + choice
          setAnswers(replies)
          if (!scene.turns[selected.next].replies.length) void finish(scene, replies)
          setPath([...path, turn, selected])
          moveTo(selected.next)
        }}>{path.length === 4 ? 'Finish and review' : 'Continue'} →</button>
      </>}
    </>}
  </section>
}
