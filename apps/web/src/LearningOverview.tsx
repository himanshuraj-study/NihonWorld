import { useEffect, useRef, useState } from 'react'
import { loadGrammar, loadReviews } from './grammarProgress.ts'
import { learningOverview, type Destination, type PathData } from './learningOverview.ts'
import { loadListening } from './listeningProgress.ts'
import { loadReading } from './readingProgress.ts'
import { loadKanji, loadKatakana } from './scriptProgress.ts'
import type { LessonId } from './vowels.ts'
import './learningOverview.css'

async function fetchPaths(owner: string | null): Promise<PathData> {
  const [katakana, kanji, grammar, reviews, reading, listening] = await Promise.all([
    owner ? loadKatakana(owner).catch(() => undefined) : undefined,
    owner ? loadKanji(owner).catch(() => undefined) : undefined,
    loadGrammar(owner).catch(() => undefined),
    loadReviews(owner).catch(() => undefined),
    loadReading(owner).catch(() => undefined),
    owner ? loadListening(owner).catch(() => undefined) : undefined,
  ])
  return { katakana, kanji, grammar, reviews, reading, listening }
}

export function LearningOverview({ owner, current, passed, kanaDue, open, refresh }: {
  owner: string | null; current: LessonId; passed: number; kanaDue: number
  open: (destination: Destination) => void
  refresh: () => void
}) {
  const panel = useRef<HTMLElement>(null)
  const [data, setData] = useState<PathData>()
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    let active = true
    const read = () => {
      void fetchPaths(owner).then(result => {
        if (active) { setData(result); setNow(Date.now()) }
      })
    }
    // Mobile hides this entire panel until the Progress tab is open.
    if (!window.IntersectionObserver) read()
    else {
      const observer = new IntersectionObserver(entries => {
        if (entries.some(e => e.isIntersecting)) {
          observer.disconnect()
          read()
        }
      }, { rootMargin: '160px' })
      observer.observe(panel.current!)
      return () => { active = false; observer.disconnect() }
    }
    return () => { active = false }
  }, [owner])
  useEffect(() => {
    if (!data) return
    const midnight = Math.min(new Date(now).setHours(24,0,0,0), new Date(now).setUTCHours(24,0,0,0))
    const timer = window.setTimeout(() => setNow(Date.now()), Math.max(0, midnight - Date.now()))
    return () => window.clearTimeout(timer)
  }, [now, data])
  const { paths, pick } = learningOverview(data ?? {}, !!owner, current, passed, kanaDue, now)
  const failed = paths.some(p => !p.accountOnly && p.done === undefined) || !data?.reviews
  return <section className="path-summary" ref={panel} aria-label="Learning paths">
    {!data ? <p role="status">Loading learning paths…</p> : <>
      {pick ? <button className="path-suggestion" onClick={() => open(pick.target)}>
        <span><small>{pick.due ? 'Due today' : pick.resume ? 'Resume quiz' : 'Today’s pick'} · {pick.name}</small>
          <strong>{pick.due ? 'Review ' + pick.due + (pick.name === 'Hiragana' ? ' kana' : pick.due === 1 ? ' question' : ' questions') : pick.title}</strong>
        </span><span aria-hidden="true">→</span>
      </button> : !failed && <strong>All saved paths complete. Pick a skill to revisit.</strong>}
      <div className="path-metrics">
        {paths.map(p => <button key={p.name} disabled={p.done === undefined && !p.accountOnly}
          onClick={() => open(p.target)}>
          <span className="path-name"><span lang="ja" aria-hidden="true">{p.symbol}</span>{p.name}</span>
          {p.done === undefined ? <small>{p.accountOnly ? 'Practice only' : 'Unavailable'}</small> : <>
            <span className="path-track" aria-hidden="true"><span style={{width: (p.done / p.total * 100) + '%'}} /></span>
            <small>{p.done}/{p.total} {p.name === 'Reading' || p.name === 'Listening' ? 'finished' : 'passed'}
              {p.due ? ' · ' + p.due + ' due' : p.resume ? ' · Resume' : ''}</small>
          </>}
        </button>)}
      </div>
      <footer>
        <small role="status">{failed ? 'Some progress is unavailable.' : owner ? 'Saved to your account' : 'Sign in to save all six paths.'}</small>
        <button onClick={refresh}>{failed ? 'Retry' : 'Refresh'}</button>
      </footer>
    </>}
  </section>
}
