import { useEffect, useState } from 'react'
import { supabase } from './auth.ts'
import { areas, marks, total, trends, type Marks } from './mockStats.ts'
import { fullPapers, type Level } from './mockPaper.ts'

type Result = Marks & { saved_at: string; attempt_id: string }
type Props = { full: boolean; owner: string; level: Level; attempt?: string; answers?: number[] }
async function sync({ full, owner, level, attempt, answers }: Props) {
  if (!supabase) throw Error()
  if (attempt && answers) {
    const { error } = await supabase.from(full ? 'full_mock_results' : 'mock_results').insert({
      user_id: owner, attempt_id: attempt, level, ...marks(level,answers,full),
    })
    // A restored result or a retry after a network interruption can already exist.
    if (error && error.code !== '23505') throw error
  }
  const { data,error } = await supabase.from(full ? 'full_mock_results' : 'mock_results')
    .select('saved_at,attempt_id,vocabulary,grammar,reading,listening')
    .eq('user_id',owner).eq('level',level).order('saved_at',{ascending:false}).limit(10)
  if (error) throw error
  return data as Result[]
}
export function MockHistory({ full, owner, level, attempt, answers }: Props) {
  const [rows, set] = useState<Result[]>()
  const [failed, fail] = useState(false)
  const [refresh, retry] = useState(0)
  useEffect(() => {
    let active = true
    sync({full,owner,level,attempt,answers}).then(data => {
      if (active) set(data)
    }).catch(() => { if (active) fail(true) })
    return () => { active = false }
  }, [full,owner,level,attempt,answers,refresh])
  const limits = full ? marks(level,fullPapers[level].map(q => q.answer),true) : areas
  const max = total(limits)
  const stats = rows && trends(rows,limits)
  return <section className="mx-history">
    <div className="mx-row"><h2>{level} · {full ? 'Full' : 'Short'} exam history</h2>
      <button disabled={!failed && !rows} onClick={() => { fail(false); set(undefined); retry(r => r+1) }}>
        {failed ? 'Retry' : 'Refresh'}</button></div>
    {failed ? <p role="alert">{attempt ? 'Sync unconfirmed. Retry before leaving this result.' : 'Could not load your history. You can still take an exam.'}</p>
      : !rows ? <p role="status">Syncing results…</p>
      : !stats ? <p>Finish all three sections to start tracking your {level} scores across devices.</p>
      : <>
        <small>{attempt && 'Saved to account · '}Latest {rows.length} completed {rows.length === 1 ? 'paper' : 'papers'}</small>
        <div className="mx-metrics">
          <span>Best<b>{stats.best}/{max}</b></span>
          <span>Average<b>{stats.average.toFixed(1)}</b></span>
          <span>Change<b>{stats.change === null ? '—' : (stats.change > 0 ? '+' : '') + stats.change}</b></span>
        </div>
        <p>{stats.change === null ? 'Take another paper to compare scores.' : 'Change compares your two latest scores in points out of {max}.'}</p>
        <div className="mx-layout">
          <div><strong>Scores · newest first</strong>
            {rows.map(r => <details key={r.attempt_id}><summary>
              {new Date(r.saved_at).toLocaleString(undefined,{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'})} · {total(r)}/{max}
              <progress aria-label="Score" max={max} value={total(r)} />
            </summary>
            {stats.skills.map(({area}) => <div className="mx-row" key={area}>{area}<span>{r[area]}/{limits[area]}</span></div>)}
            </details>)}
          </div>
          <div><strong>Skill accuracy</strong>
            {stats.skills.map(({area,accuracy}) => <div key={area}>
              <div className="mx-row">{area}<span>{Math.round(100*accuracy)}%</span></div>
              <progress aria-label={area} max={1} value={accuracy} />
            </div>)}
            <p>{stats.skills[0].accuracy === 1 ? 'Perfect across all four skills.' :
              'Focus next on ' + stats.skills.filter(s => s.accuracy === stats.skills[0].accuracy).map(s => s.area).join(', ') + '.'}</p>
          </div>
        </div>
      </>}
  </section>
}
