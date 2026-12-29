import { useEffect, useState } from 'react'
import { loadDuelHistory, type DuelHistoryEntry } from './duelInvitations.ts'

const pageSize = 20
const labels = { win: 'Won', loss: 'Lost', draw: 'Draw', cancelled: 'Canceled' }
const date = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

export function DuelHistory() {
  const [page, setPage] = useState(0)
  const [retry, setRetry] = useState(0)
  const [rows, setRows] = useState<DuelHistoryEntry[]>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let active = true
    void loadDuelHistory(page * pageSize).then(result => {
      if (active) setRows(result)
    }).catch(() => {
      if (active) setFailed(true)
    })
    return () => { active = false }
  }, [page, retry])

  function changePage(next: number) {
    setRows(undefined)
    setPage(next)
  }

  return <section className="stats" aria-labelledby="duel-history">
    <h2 id="duel-history">Duel match history</h2>
    {failed ? <p role="status">Couldn’t load your matches. <button onClick={() => {
      setFailed(false)
      setRetry(value => value + 1)
    }}>Try again</button></p> : !rows ? <p role="status">Loading match history…</p> : <>
      {!rows.length && <p className="arena-empty">Your completed and canceled duels will appear here.</p>}
      {rows.slice(0, pageSize).map(match => <article className="player-match" key={match.match_id}>
        <h3><span className="arena-outcome" data-outcome={match.outcome}>{labels[match.outcome]}</span>{match.opponent_name}</h3>
        <p><time dateTime={match.played_at}>{date.format(new Date(match.played_at))}</time></p>
        {match.score !== null && <p>You {match.score}/10 · Opponent {match.opponent_score}/10</p>}
        <p>{match.xp > 0 ? `+${match.xp} XP` : '0 XP'}</p>
      </article>)}
      <div className="actions">
        {page > 0 && <button onClick={() => changePage(page - 1)}>Newer matches</button>}
        {rows.length > pageSize && <button onClick={() => changePage(page + 1)}>Older matches</button>}
      </div>
    </>}
  </section>
}
