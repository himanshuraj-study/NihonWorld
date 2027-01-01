import { useEffect, useRef, useState } from 'react'
import { loadQuestReward } from './guestProgress.ts'
import { accountQuest } from './accountVillage.ts'
import { neighbours, sideQuestXp } from './neighbours.ts'
import { useStamps } from './sideQuestSync.ts'
import './villagePhone.css'
import { journal, questStatus } from './questJournal.ts'
import { isLessonUnlocked, lessons, type LessonId } from './vowels.ts'

export function QuestJournal({ owner, completed, onVisit, onLesson, onClose }: {
  owner: string | null
  completed: LessonId[]
  onVisit: () => void
  onLesson: (lesson: LessonId) => void
  onClose: () => void
}) {
  const title = useRef<HTMLHeadingElement>(null)
  const stamps = useStamps(owner)
  const [earned, setEarned] = useState<string[]>()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    title.current?.focus()
    let active = true
    void Promise.all(journal.map(async ({ quest }) => {
      const reward = owner ? await accountQuest(owner, quest) : await loadQuestReward(quest)
      return reward?.xp ? [quest.id] : []
    })).then(ids => {
      if (active) setEarned(ids.flat())
    }).catch(() => {
      if (active) setFailed(true)
    })
    return () => { active = false }
  }, [attempt, owner])

  const progress = Object.fromEntries(completed.map(id => [id, { completed: true }]))
  return (
    <main className="welcome quest-book">
      <header>
      <p className="eyebrow">Village</p>
      <h1 ref={title} tabIndex={-1}>Quest journal</h1>
      </header>
      {failed ? <p role="alert">Couldn’t read your quest history. <button onClick={() => {
        setFailed(false)
        setAttempt(attempt + 1)
      }}>Retry</button></p>
        : !earned ? <p role="status">Loading quests…</p> : <>
          <p>{earned.length} of {journal.length} quests completed</p>
          <progress className="level-progress" aria-label="Quests completed" max={journal.length} value={earned.length} />
          <div className="quest-pages">
          {journal.map(({ quest, area, npc, lesson }) => {
            const status = questStatus(quest, completed, earned)
            return (
              <section key={quest.id} data-state={status}>
                <div className="quest-stamp"><strong>{status}</strong>
                  <small>{quest.xp} XP {status === 'Completed' ? 'earned' : 'on first completion'}</small>
                </div>
                <h2>{quest.title}</h2>
                <p>{quest.speaker} · {area} · Column {npc.x + 1}, row {npc.y + 1}</p>
                {status === 'Locked' ? <>
                  <p>Pass {lessons[lesson].title} to unlock.</p>
                  {isLessonUnlocked(lesson, progress) && <button onClick={() => onLesson(lesson)}>Study {lessons[lesson].label}</button>}
                </> : <p>{status === 'Completed' ? quest.thanks : quest.intro}</p>}
              </section>
            )
          })}
          </div>
        </>}
      <section className="stamp-book">
        <h2>Side quests</h2>
        <p>Tap a villager’s name in the square to walk over. {owner
          ? 'Earn ' + sideQuestXp + ' XP once per side quest on your account.'
          : 'Guest stamps stay on this device. Play while signed in to earn XP.'}</p>
        {stamps.failed && <p role="alert">Couldn’t load account stamps. Reopen the journal to retry.</p>}
        {neighbours.map(person => <div key={person.id}>
          <strong>{person.stamp} {person.title}</strong>
          <p>{person.name} · {stamps.earned(person.id) ? '✓ Account stamp · +' + sideQuestXp + ' XP'
            : stamps.collected(person.id) ? owner ? 'Local stamp · Replay for account credit' : 'Stamp collected' : 'Ready to play'}</p>
        </div>)}
      </section>
      <div className="actions">
        <button className="primary" onClick={onVisit}>Enter village</button>
        <button onClick={onClose}>Back to lessons</button>
      </div>
    </main>
  )
}
