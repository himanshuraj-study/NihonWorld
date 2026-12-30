import { accuracy, practiceAnalytics } from './practiceAnalytics.ts'
import type { PracticeSession } from './practice.ts'
import type { LessonId } from './vowels.ts'

const weekday = new Intl.DateTimeFormat(undefined, { weekday: 'short', timeZone: 'UTC' })

export function PracticeAnalytics({ history, completed, onReview }: {
  history: PracticeSession[]
  completed: readonly LessonId[]
  onReview: (kana: string[]) => void
}) {
  const { overall, current, previous, days, weakest, strongest } = practiceAnalytics(history, completed)
  const recent = accuracy(current)
  const prior = accuracy(previous)
  const change = recent !== undefined && prior !== undefined ? recent - prior : undefined
  return (
    <details className="notice practice-analytics">
      <summary>Learning insights{overall.total > 0 && ` · ${accuracy(overall)}% first-try accuracy`}</summary>
      {!overall.total ? <p>Finish a mixed, typing, listening or matching round to see your accuracy.</p> : <>
        <p>{overall.correct} of {overall.total} correct on the first try across all graded practice.</p>
        <h2>Last 7 days</h2>
        <p>{recent === undefined ? 'No graded answers this week' : `${recent}% correct · ${current.correct}/${current.total}`}
          {change !== undefined && ` · ${change > 0 ? '+' : ''}${change} percentage points vs. the previous 7 days`}
        </p>
        <ul className="accuracy-chart" aria-label="Daily first-try accuracy">
          {days.map(({ day, correct, total }) => {
            const percent = accuracy({ correct, total })
            const label = weekday.format(day * 86400000)
            return <li key={day} aria-label={`${label}, ${total ? `${correct} of ${total} correct` : 'no practice'}`}>
              <b>{percent === undefined ? '–' : `${percent}%`}</b>
              <span aria-hidden="true"><i style={{ height: `${percent ?? 0}%` }} /></span>
              {label}
            </li>
          })}
        </ul>
        {prior === undefined && <p>Weekly change appears once both weeks have graded answers.</p>}
        {([['Strongest · 80% and above', strongest], ['Needs practice · below 80%', weakest]] as const)
          .map(([label, items]) => items.length > 0 && <div key={label}>
            <h3>{label}</h3>
            <ul className="accuracy-kana">
              {items.map(item => <li key={item.kana}>
                <strong lang="ja">{item.kana}</strong> {item.correct}/{item.total}
              </li>)}
            </ul>
          </div>)}
        {weakest.length > 0 && <button className="primary" onClick={() => onReview(weakest.map(item => item.kana))}>
          Practise my weakest kana
        </button>}
      </>}
    </details>
  )
}
