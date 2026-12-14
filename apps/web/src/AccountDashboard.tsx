import type { LessonProgress } from './accountProgress.ts'
import { isLessonUnlocked, lessonIds, lessons, passMark, type LessonId } from './vowels.ts'

export function AccountDashboard({ progress, available, onLesson, onGuest }: {
  progress: LessonProgress
  available: boolean
  onLesson: (id: LessonId) => void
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
