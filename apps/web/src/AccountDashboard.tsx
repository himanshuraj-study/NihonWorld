import { useEffect, useState } from 'react'
import { loadAccountPractice } from './accountLearning.ts'
import type { LessonProgress } from './accountProgress.ts'
import { scheduledReviews, summarizePractice, type PracticeSession } from './practice.ts'
import { isLessonUnlocked, lessonIds, lessons, passMark, type LessonId } from './vowels.ts'

export function AccountDashboard({ owner, progress, available, onLesson, onPractice, onGuest }: {
  owner: string
  progress: LessonProgress
  available: boolean
  onLesson: (id: LessonId) => void
  onPractice: () => void
  onGuest: () => void
}) {
  const completed = lessonIds.filter(id => progress[id]?.completed)
  const kanaCovered = completed.reduce((count, id) => count + lessons[id].cards.length, 0)
  const review = lessonIds.flatMap(id => {
    const saved = progress[id]
    return saved && saved.bestScore < 100 && isLessonUnlocked(id, progress)
      ? [{ id, score: saved.bestScore }]
      : []
  }).sort((a, b) => a.score - b.score).slice(0, 3)

  return (
    <aside className="account-dashboard" aria-labelledby="account-progress">
      <h2 id="account-progress">Your progress</h2>
      {available && (
        <>
          <section className="stats" aria-label="Hiragana course progress">
            <p><strong>{completed.length} of {lessonIds.length}</strong> lessons passed</p>
            <progress className="level-progress" aria-label="Hiragana lessons passed"
              value={completed.length} max={lessonIds.length} />
            <p>{kanaCovered} of 46 kana covered in completed lessons</p>
          </section>
          {completed.length ? <ReviewDashboard key={owner} owner={owner} completed={completed} onPractice={onPractice} /> : (
            <section className="stats" aria-labelledby="account-practice">
              <h3 id="account-practice">Practice and review</h3>
              <p>Pass your first lesson to unlock practice.</p>
            </section>
          )}
          {review.length > 0 && (
            <section className="stats account-review" aria-labelledby="account-review">
              <h3 id="account-review">Lessons to revisit</h3>
              <p>Based on your saved best scores.</p>
              <ul>
                {review.map(({ id, score }) => (
                  <li key={id}>
                    <button onClick={() => onLesson(id)}>
                      <span>{lessons[id].title}</span>
                      <span>{Math.round(score)}% · {score < passMark ? 'Retry' : 'Review'}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
      <button onClick={onGuest}>Back to guest learning</button>
    </aside>
  )
}

type PracticeLoad = { status: 'loading' | 'error' } | { status: 'ready'; sessions: PracticeSession[] }

function ReviewDashboard({ owner, completed, onPractice }: {
  owner: string
  completed: readonly LessonId[]
  onPractice: () => void
}) {
  const [load, setLoad] = useState<PracticeLoad>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [now, setNow] = useState(Date.now)

  useEffect(() => {
    let active = true
    void loadAccountPractice(owner).then(sessions => {
      if (active) {
        setNow(Date.now())
        setLoad({ status: 'ready', sessions })
      }
    }).catch(() => {
      if (active) setLoad({ status: 'error' })
    })
    return () => { active = false }
  }, [owner, attempt])

  const kana = new Set<string>(completed.flatMap(id => lessons[id].cards.map(card => card.kana)))
  const sessions = load.status === 'ready' ? load.sessions : []
  const { due, next } = scheduledReviews(sessions, now)
  const { review, recent } = summarizePractice(sessions)
  const availableDue = due.filter(character => kana.has(character))
  const weak = review.filter(item => kana.has(item.kana))
  const lastSession = recent[0]

  useEffect(() => {
    if (next === undefined) return
    const timer = window.setTimeout(() => setNow(Date.now()), next - now)
    return () => window.clearTimeout(timer)
  }, [next, now])

  return (
    <section className="stats" aria-labelledby="account-practice">
      <h3 id="account-practice">Practice and review</h3>
      {load.status === 'loading' && <p role="status">Loading your practice history…</p>}
      {load.status === 'error' && <>
        <p role="status">Couldn’t load your practice history.</p>
        <button onClick={() => {
          setLoad({ status: 'loading' })
          setAttempt(value => value + 1)
        }}>Retry history</button>
      </>}
      {load.status === 'ready' && (lastSession ? <>
        <p><strong>{availableDue.length}</strong> kana due for review</p>
        {availableDue.length > 0 && <p lang="ja">{availableDue.slice(0, 10).join('、')}</p>}
        {weak.length > 0 && <p>Needs practice <span lang="ja">{weak.slice(0, 10).map(item => item.kana).join('、')}</span></p>}
        <p>Last practiced {new Date(lastSession.finishedAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}</p>
      </> : <p>Finish a practice session to start scheduling reviews.</p>)}
      <button className="primary" onClick={onPractice}>{availableDue.length ? 'Open review practice' : 'Open practice'}</button>
    </section>
  )
}
