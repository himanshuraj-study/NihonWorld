import { useEffect, useRef, useState, type FormEvent } from 'react'
import { parsePlayerId } from './playerId.ts'
import { findPlayerById, loadMyPlayerId, type PlayerMatch } from './playerDirectory.ts'

export function Players({ onClose }: { onClose: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null)
  const [id, setId] = useState('')
  const [loadError, setLoadError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [copyMessage, setCopyMessage] = useState('')
  const [query, setQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [searchMessage, setSearchMessage] = useState('')
  const [match, setMatch] = useState<PlayerMatch | null>(null)

  useEffect(() => { heading.current?.focus() }, [])
  useEffect(() => {
    let active = true
    void loadMyPlayerId().then(saved => {
      if (active) setId(saved)
    }).catch(() => {
      if (active) setLoadError(true)
    })
    return () => { active = false }
  }, [attempt])

  async function copyId() {
    try {
      await navigator.clipboard.writeText(id)
      setCopyMessage('Player ID copied.')
    } catch {
      setCopyMessage('Select the Player ID above to copy it manually.')
    }
  }

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (searching) return
    setMatch(null)
    const target = parsePlayerId(query)
    if (!target) {
      setSearchMessage('Enter an 8-digit Player ID or a previously shared long ID.')
      return
    }
    setSearching(true)
    setSearchMessage('Searching…')
    try {
      const result = await findPlayerById(target)
      setMatch(result)
      setSearchMessage(result ? 'Player found.' : 'No player found with that ID.')
    } catch {
      setSearchMessage('Couldn’t search for players. Try again.')
    } finally {
      setSearching(false)
    }
  }

  return <main className="welcome study players">
    <h1 ref={heading} tabIndex={-1}>Find players</h1>
    <section className="stats" aria-labelledby="your-player-id">
      <h2 id="your-player-id">Your Player ID</h2>
      {loadError ? <>
        <p role="status">Couldn’t load your Player ID.</p>
        <button onClick={() => { setLoadError(false); setAttempt(value => value + 1) }}>Try again</button>
      </> : id ? <>
        <p>Share your 8-digit ID so another signed-in learner can find you.</p>
        <div className="actions player-id-actions">
          <input aria-label="Your Player ID" readOnly value={id} />
          <button onClick={() => void copyId()}>Copy ID</button>
        </div>
        <p role="status">{copyMessage}</p>
      </> : <p role="status">Loading your Player ID…</p>}
    </section>
    <section className="stats" aria-labelledby="player-search">
      <h2 id="player-search">Search by Player ID</h2>
      <form className="guest-settings" onSubmit={event => void search(event)}>
        <label>Player ID
          <input value={query} onChange={event => setQuery(event.target.value)} autoComplete="off"
            placeholder="8-digit Player ID"
            spellCheck={false} maxLength={80} readOnly={searching} required />
        </label>
        <button className="primary" disabled={searching}>{searching ? 'Searching…' : 'Find player'}</button>
      </form>
      <p role="status">{searchMessage}</p>
      {match && <article className="player-match" aria-label="Matching player">
        <h3>{match.display_name}{match.player_id === id && ' (you)'}</h3>
        <p>{match.player_id}</p>
      </article>}
    </section>
    <button onClick={onClose}>Back to learning</button>
  </main>
}
