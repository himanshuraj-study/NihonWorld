import { useEffect, useRef, useState } from 'react'
import { loadQuestReward } from './guestProgress.ts'
import { journal, questStatus } from './questJournal.ts'
import { isLessonUnlocked, lessons, type LessonId } from './vowels.ts'

export function QuestJournal({ completed, onVisit, onLesson, onClose }: {
  completed: LessonId[]
  onVisit: () => void
  onLesson: (lesson: LessonId) => void
  onClose: () => void
}) {
  const title = useRef<HTMLHeadingElement>(null)
  const [earned, setEarned] = useState<string[]>()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    title.current?.focus()
    let active = true
    void Promise.all(journal.map(async ({ quest }) => {
      const reward = await loadQuestReward(quest)
      return reward ? [quest.id] : []
    })).then(ids => {
      if (active) setEarned(ids.flat())
    }).catch(() => {
      if (active) setFailed(true)
    })
    return () => { active = false }
  }, [attempt])

  const progress = Object.fromEntries(completed.map(id => [id, { completed: true }]))
  return (
    <main className="welcome">
      <p className="eyebrow">Village</p>
      <h1 ref={title} tabIndex={-1}>Quest journal</h1>
      {failed ? <p role="alert">Couldn’t read your quest history. <button onClick={() => {
        setFailed(false)
        setAttempt(attempt + 1)
      }}>Retry</button></p>
        : !earned ? <p role="status">Loading quests…</p> : <>
          <p>{earned.length} of {journal.length} quests completed</p>
          {journal.map(({ quest, area, npc, lesson }) => {
            const status = questStatus(quest, completed, earned)
            return (
              <section key={quest.id} className="notice tutor-reply">
                <p className="eyebrow">{status} · {quest.xp} XP {status === 'Completed' ? 'earned' : 'on first completion'}</p>
                <h2>{quest.title}</h2>
                <p>{quest.speaker} · {area} · Column {npc.x + 1}, row {npc.y + 1}</p>
                {status === 'Locked' ? <>
                  <p>Pass {lessons[lesson].title} to unlock.</p>
                  {isLessonUnlocked(lesson, progress) && <button onClick={() => onLesson(lesson)}>Study {lessons[lesson].label}</button>}
                </> : <p>{status === 'Completed' ? quest.thanks : quest.intro}</p>}
              </section>
            )
          })}
        </>}
      <div className="actions">
        <button className="primary" onClick={onVisit}>Enter village</button>
        <button onClick={onClose}>Back to lessons</button>
      </div>
    </main>
  )
}
