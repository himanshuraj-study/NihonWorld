import { useEffect, useState } from 'react'
import { weeklyStandings, type Standing } from './playerDirectory.ts'

function nextMonday() {
  const date = new Date()
  date.setUTCHours(0, 0, 0, 0)
  return date.setUTCDate(date.getUTCDate() + 7 - (date.getUTCDay() + 6) % 7)
}

export function FriendsLeaderboard() {
  const [rows, setRows] = useState<Standing[]>()
  const [failed, setFailed] = useState(false)
  const [refresh, setRefresh] = useState(0)

  function reload() {
    setRows(undefined)
    setFailed(false)
    setRefresh(value => value + 1)
  }

  useEffect(() => {
    let active = true
    const timer = window.setTimeout(reload, Math.max(0, nextMonday() - Date.now()))
    void weeklyStandings().then(result => {
      if (active) setRows(result)
    }).catch(() => {
      if (active) setFailed(true)
    })
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [refresh])

  const leaders = rows?.filter(row => row.place !== null && row.place <= 3) ?? []
  const others = rows?.filter(row => row.place === null || row.place > 3) ?? []
  return (
    <section className="stats standings" aria-labelledby="standings-title">
      <div className="standings-header">
        <h2 id="standings-title">Weekly duel XP</h2>
        <button onClick={reload} disabled={!rows && !failed}>{failed ? 'Try again' : 'Refresh standings'}</button>
      </div>
      <p>You and your friends · Resets Monday at 00:00 UTC</p>
      {failed ? <p role="status">Couldn’t load the leaderboard.</p> : !rows ?
        <p role="status">Loading standings…</p> : <>
          {rows.length === 1 && <p>Add a friend to compare scores.</p>}
          {!leaders.length && <p className="arena-empty">Finish a duel with a correct answer to earn 5 XP. Your first three qualifying duels each day count.</p>}
          {leaders.length > 0 && <ol className="duel-podium" aria-label="Podium">
            {leaders.map((row, index) => (
              <li key={index} data-place={row.place} data-me={row.is_me}>
                <strong>#{row.place}</strong>
                <span>{row.display_name}{row.is_me && ' (you)'}</span>
                <b>{row.weekly_xp} XP</b>
              </li>
            ))}
          </ol>}
          {others.length > 0 && <ul className="duel-ranks" aria-label="Other standings">
            {others.map((row, index) => (
              <li key={index} data-me={row.is_me}>
                <strong>{row.place ? `#${row.place}` : '–'}</strong>
                <span>{row.display_name}{row.is_me && ' (you)'}</span>
                <b>{row.weekly_xp} XP</b>
              </li>
            ))}
          </ul>}
        </>}
    </section>
  )
}
