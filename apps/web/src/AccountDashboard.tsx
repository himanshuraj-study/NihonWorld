import type { LessonProgress } from './accountProgress.ts'
import type { HomePractice } from './useHomePractice.ts'
import { courseKanaCount, isLessonUnlocked, lessonIds, lessons, passMark, type LessonId } from './vowels.ts'

export function AccountDashboard({ practice, progress, available, onLesson, onPractice }: {
  practice: HomePractice
  progress: LessonProgress
  available: boolean
  onLesson: (id: LessonId) => void
  onPractice: () => void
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
            <p>{kanaCovered} of {courseKanaCount} study cards covered in completed lessons</p>
          </section>
          {completed.length ? <ReviewDashboard load={practice} onPractice={onPractice} /> : (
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
    </aside>
  )
}

function ReviewDashboard({ load, onPractice }: {
  load: HomePractice
  onPractice: () => void
}) {
  const { due, recent, review } = load
  const lastSession = recent[0]

  return (
    <section className="stats" aria-labelledby="account-practice">
      <h3 id="account-practice">Practice and review</h3>
      {load.status === 'loading' && <p role="status">Loading your practice history…</p>}
      {load.status === 'error' && <>
        <p role="status">Couldn’t load your practice history.</p>
        <button onClick={load.retry}>Retry history</button>
      </>}
      {load.status === 'ready' && (lastSession ? <>
        <p><strong>{due.length}</strong> kana due for review</p>
        {due.length > 0 && <p lang="ja">{due.slice(0, 10).join('、')}</p>}
        {review.length > 0 && <p>Needs practice <span lang="ja">{review.slice(0, 10).map(item => item.kana).join('、')}</span></p>}
        <p>Last practiced {new Date(lastSession.finishedAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}</p>
      </> : <p>Finish a practice session to start scheduling reviews.</p>)}
      <button className="primary" onClick={onPractice}>{due.length ? 'Open review practice' : 'Open practice'}</button>
    </section>
  )
}
