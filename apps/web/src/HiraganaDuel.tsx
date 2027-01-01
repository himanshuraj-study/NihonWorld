import { useEffect, useRef, useState } from 'react'
import { supabase } from './auth.ts'

type DuelState =
  | { status: 'waiting' | 'finishing' | 'cancelled' | 'unavailable' }
  | { status: 'countdown'; remainingMs: number }
  | { status: 'question'; round: number; kana: string; options: string[]; selected: string | null; remainingMs: number }
  | { status: 'finished'; mine: number; theirs: number; myTime: number; theirTime: number; result: 'win' | 'loss' | 'draw' }

type Answer = { round: number; choice: string }

export function HiraganaDuel({ id, opponent, onClose }: { id: string; opponent: string; onClose: () => void }) {
  const [state, setState] = useState<DuelState>()
  const [seconds, setSeconds] = useState(0)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const pending = useRef<Answer | null>(null)

  useEffect(() => {
    heading.current?.focus()
    let active = true
    let busy = false
    let stopped = false
    let pollAfter = 0
    let deadline = 0

    async function tick() {
      const now = performance.now()
      setSeconds(Math.max(0, Math.ceil((deadline - now) / 1000)))
      if (busy || stopped || (!pending.current && now < Math.min(pollAfter, deadline || Infinity))) return
      busy = true
      const answer = pending.current
      pending.current = null
      try {
        if (!supabase) throw new Error('Duel unavailable')
        const { data, error: rpcError } = await supabase.rpc('play_hiragana_duel', {
          match_id: id, answer_round: answer?.round ?? null, answer_choice: answer?.choice ?? null,
        })
        if (rpcError) throw rpcError
        if (!active) return
        const next = data as DuelState
        deadline = 'remainingMs' in next ? now + next.remainingMs : 0
        setState(next)
        setSeconds(Math.max(0, Math.ceil((deadline - performance.now()) / 1000)))
        setError(false)
        stopped = next.status === 'finished' || next.status === 'cancelled' || next.status === 'unavailable'
      } catch {
        if (active) setError(true)
        deadline = 0
      } finally {
        busy = false
        pollAfter = performance.now() + 800
        if (active && answer) setSaving(false)
      }
    }

    const timer = window.setInterval(() => void tick(), 100)
    void tick()
    return () => { active = false; window.clearInterval(timer) }
  }, [id])

  return <main className="welcome study players duel-board">
    <h1 ref={heading} tabIndex={-1}>Hiragana duel</h1>
    <p>Playing with {opponent}</p>
    {!state && !error && <p role="status">Joining the duel…</p>}
    {error && <p role="status">Connection interrupted. Reconnecting…</p>}
    {state?.status === 'waiting' && <p role="status">Waiting for {opponent} to join from their invitations.</p>}
    {state?.status === 'countdown' && <p role="status">Get ready. The duel starts in {seconds} seconds.</p>}
    {state?.status === 'question' && <section className="stats duel-round" aria-label="Current question">
      <div className="duel-clock" data-urgent={seconds <= 3}>
      <p role="status">Question {state.round} of 10</p>
      <p role="timer">{seconds}s left</p>
      </div>
      <progress aria-label="Time remaining" max={10} value={seconds} />
      <h2>Choose the reading for <span lang="ja">{state.kana}</span></h2>
      <div className="actions" role="group" aria-label="Possible readings">
        {state.options.map(option => <button key={option} aria-pressed={option === state.selected}
          disabled={saving || error || !!state.selected || seconds === 0} onClick={() => {
            pending.current = { round: state.round, choice: option }
            setSaving(true)
          }}>{option}</button>)}
      </div>
      {state.selected && <p role="status">Saved · Next question when time runs out.</p>}
    </section>}
    {state?.status === 'finishing' && <p role="status">Waiting for both players to finish…</p>}
    {state?.status === 'cancelled' && <p role="status">The duel ended because a player disconnected.</p>}
    {state?.status === 'unavailable' && <p role="status">This duel is no longer available.</p>}
    {state?.status === 'finished' && <section className="stats" aria-label="Final scores">
      <h2>{state.result === 'win' ? 'You won' : state.result === 'loss' ? `${opponent} won` : 'Draw'}</h2>
      <ul>
        <li>You · {state.mine}/10 · {(state.myTime / 1000).toFixed(3)} seconds on correct answers</li>
        <li>{opponent} · {state.theirs}/10 · {(state.theirTime / 1000).toFixed(3)} seconds on correct answers</li>
      </ul>
    </section>}
    <button onClick={onClose}>Back to friends</button>
  </main>
}
