import { senseiClip } from './senseiPhrases.ts'
import { useEffect, useRef, useState } from 'react'
import { loadAccountLessons } from './accountProgress.ts'
import { Listen } from './SenseiAudio.tsx'
import { lessonIds, lessons } from './vowels.ts'

type Focus = { label: string; score: number }

export function SenseiSummary({ owner }: { owner: string | null }) {
  const [phase, setPhase] = useState<'idle' | 'ask' | 'loading' | 'generic' | 'ready' | 'error'>('idle')
  const [focus, setFocus] = useState<Focus[]>([])
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (phase !== 'idle' && phase !== 'loading') heading.current?.focus()
  }, [phase])

  async function summarize() {
    if (!owner) {
      setFocus([{ label: lessons['hiragana-k-row'].label, score: 60 }])
      setPhase('ready')
      return
    }
    setPhase('loading')
    try {
      const scores = await loadAccountLessons(owner)
      setFocus(lessonIds.flatMap(id => {
        const result = scores[id]
        return result && result.bestScore < 100 ? [{ label: lessons[id].label, score: result.bestScore }] : []
      }).sort((a, b) => a.score - b.score).slice(0, 3))
      setPhase('ready')
    } catch {
      setPhase('error')
    }
  }

  const hasFocus = phase === 'ready' && focus.length > 0
  const tip = hasFocus
    ? 'このレッスンをもう一度見て、ローマ字を隠してから読んでみましょう。'
    : 'ひらがなを三つ選んで、見ないで読んだり書いたりしてみましょう。'
  const title = phase === 'ask' ? 'Use your lesson scores?' : phase === 'generic' ? 'General study tip' :
    phase === 'ready' ? owner ? 'Your study summary' : 'Example study summary' : 'Study summary'

  return (
    <section className="notice tutor-reply" aria-labelledby="sensei-summary">
      <p className="eyebrow">{owner ? 'Hiragana review' : 'Example report'}</p>
      <h2 id="sensei-summary" ref={heading} tabIndex={-1}>{title}</h2>
      {phase === 'idle' && <p>{owner ? 'Find up to three lessons to revisit based on your best scores, or get a general study tip.' :
        'See how Sensei picks a lesson to revisit and suggests what to practise. This example uses sample scores.'}</p>}
      {phase === 'ask' && (
        <>
          <p>Sensei can use the Hiragana lesson names and best scores saved to this account. The summary is generated in your browser.</p>
          <div className="actions">
            <button className="primary" onClick={() => void summarize()}>Use my scores this time</button>
            <button onClick={() => setPhase('generic')}>Give me a general tip</button>
          </div>
        </>
      )}
      {phase === 'loading' && <p role="status">Reading your account’s lesson scores…</p>}
      {phase === 'error' && <p role="status">Couldn’t load your scores. Request a summary to try again.</p>}
      {hasFocus && (
        <ul className="summary-scores">{focus.map(item => <li key={item.label}>
          <strong>{item.label}</strong><span>Best score {item.score}%</span>
          <progress aria-label={item.label} className="level-progress" value={item.score} max={100} />
        </li>)}</ul>
      )}
      {(phase === 'generic' || phase === 'ready') && (
        <div className="tutor-languages">
          <div><strong>Japanese</strong><p lang="ja">{tip}</p>
            <Listen answer={tip} recording={senseiClip(hasFocus ? 'focus' : 'general')} /></div>
          <div><strong>English</strong><p>{hasFocus
            ? 'Revisit these lessons and try reading each kana with the Romaji hidden.'
            : 'Pick three kana and try to say and write them from memory.'}</p></div>
        </div>
      )}
      {phase === 'ready' && owner && !hasFocus && <p>There are no saved scores below 100% to highlight yet.</p>}
      {phase !== 'ask' && phase !== 'loading' && (
        <div className="actions">
          <button className="primary" onClick={() => owner ? setPhase('ask') : void summarize()}>
            {owner ? 'Request study summary' : 'Show an example summary'}
          </button>
        </div>
      )}
    </section>
  )
}
