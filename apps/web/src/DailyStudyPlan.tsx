import { useEffect, useState, type ReactNode } from 'react'
import type { LessonProgress } from './accountProgress.ts'
import { challengeSize, challengeTarget } from './practice.ts'
import { challengeBonus, localDay } from './rewards.ts'
import { planLesson, type PlanRound } from './studyPlan.ts'
import type { HomePractice } from './useHomePractice.ts'
import { lessons, type LessonId } from './vowels.ts'
import { goals } from './settings.ts'
import { dailyRoutine } from './dailyRoutine.ts'
import type { Entry } from './mockNotebook.ts'
import { readNotebook } from './mockNotebookStore.ts'
import './dailyStudyPlan.css'

const prep = {
  Vocabulary: { view: 'vocabulary', tip: 'Recall five words before checking' },
  Grammar: { view: 'grammar', tip: 'Build a sentence with one pattern' },
  Reading: { view: 'reading', tip: 'Read a short story and find the clues' },
  Listening: { view: 'listening', tip: 'Listen once before reading the script' },
} as const

const art = {
  learn: <>
    <path fill="#d56291" d="m6 13 28-5 7 36-27 5q-5 1-6-5z"/>
    <path fill="#fff1cf" d="m10 39 24-5 2 7-24 5q-7 0-2-7"/>
    <path fill="#ffb0c9" d="M5 13q0-4 5-5l24-4 6 31-28 5q-4 0-4 4z"/>
    <path fill="#933e6c" d="m10 8 3-.5 5 31-3 .5z"/>
    <path fill="#fff5dd" d="m18 14 13-2 2 13-13 2z"/>
    <path stroke="#883967" strokeWidth="2" d="m21 18 8-1m-7 5 6-1"/>
    <path fill="#60c2ba" d="m25 40 6-1 2 12-4-2-2 3z"/>
  </>,
  review: <>
    <circle cx="26" cy="29" r="18" fill="#5485ad"/>
    <circle cx="26" cy="26" r="17" fill="#bbf1e6" stroke="#72cbbf" strokeWidth="3"/>
    <path d="M26 15v12l8 4M7 21A20 20 0 0 1 39 10" stroke="#30577a" strokeWidth="4" strokeLinecap="round" fill="none"/>
    <path fill="#30577a" d="m2 15 4 12 9-9z"/>
  </>,
  practice: <>
    <path stroke="#f2a755" strokeWidth="4" d="M14 12H5q0 16 14 16m18-16h10q0 16-14 16" fill="none"/>
    <path fill="#e48d48" d="M23 29h6v12h8v5H15v-5h8z"/>
    <path fill="#ffd482" d="M12 7h28q-1 26-14 27Q13 33 12 7"/>
    <path fill="#e58548" d="m26 11 2.4 5 5.6 1-4 4 .8 5-4.8-2.5-5 2.5 1-5-4-4 5.6-1z"/>
    <rect x="12" y="44" width="28" height="5" rx="2" fill="#ffbf88"/>
  </>,
}

function Step({ kind, label, title, children, onClick }: {
  kind: keyof typeof art; label: string; title: string; children: ReactNode; onClick?: () => void
}) {
  const content = <>
    <svg viewBox="0 0 54 54" aria-hidden="true">{art[kind]}</svg>
    <span><b>{label}</b><strong>{title}</strong><small>{children}</small></span>
    {onClick && <span aria-hidden="true">›</span>}
  </>
  return onClick
    ? <button className={kind} onClick={onClick}>{content}</button>
    : <div className={kind}>{content}</div>
}

export function DailyStudyPlan({ owner, minutes, current, progress, resume, practice, unlocked, onLesson, onPractice, onStudy }: {
  owner: string | null; minutes: number
  current: LessonId; progress: LessonProgress; resume: boolean; practice: HomePractice; unlocked: boolean
  onLesson: (id: LessonId) => void; onPractice: (round?: PlanRound) => void
  onStudy: (view: 'notebook' | 'grammar' | 'listening' | 'reading' | 'vocabulary') => void
}) {
  const { id, action } = planLesson(progress, current, resume)
  const { due, focus, status, next, wonToday, now, recent } = practice
  const today = localDay(now)
  const budgetKey = 'nihon.plan.' + (owner ?? 'guest')
  const [override, setOverride] = useState<{day:number; goal:number; time:number} | null>(() => {
    try { return JSON.parse(sessionStorage.getItem(budgetKey) ?? 'null') } catch { return null }
  })
  const time = override?.day === today && override.goal === minutes && goals.includes(override.time) ? override.time : minutes
  function setTime(value: number) {
    const choice = {day:today, goal:minutes, time:value}
    setOverride(choice)
    try { sessionStorage.setItem(budgetKey, JSON.stringify(choice)) } catch { /* Use this visit only. */ }
  }
  const [entries, setEntries] = useState<Entry[]>()
  const [failed, fail] = useState(false)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    let active = true
    readNotebook(owner).then(data => { if (active) setEntries(data) }).catch(() => { if (active) fail(true) })
    return () => { active = false }
  }, [owner,attempt,today])
  const routine = dailyRoutine(time,today,unlocked && !!due.length,unlocked && !!focus.length,entries ?? [])
  const date = new Date(now).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })
  function card({activity,minutes: duration}: typeof routine.steps[number]) {
    const label = duration ? duration+' min · ' : 'Extra · '
    switch(activity) {
      case 'lesson': return <Step key={activity} kind="learn" label={label+action} title={id === 'hiragana-vowels' ? 'Hiragana vowels' : lessons[id].label} onClick={() => onLesson(id)}>
        <span lang="ja">{lessons[id].cards.slice(0, 5).map(card => card.kana).join(' ')}</span>
      </Step>
      case 'kana': return <Step key={activity} kind="review" label={label+'Review'} onClick={() => onPractice('review')}
        title={due.length ? due.length+' kana due' : 'Recent mistakes'}>
        <span lang="ja">{focus.slice(0, 4).join('　')}</span>{focus.length > 4 && ' +'+(focus.length - 4)}
      </Step>
      case 'notebook': return <Step key={activity} kind="review" label={label+'JLPT review'} title="Mistake Notebook" onClick={() => onStudy('notebook')}>
        {routine.due} due · Retry missed questions
      </Step>
      case 'prep': return <Step key={activity} kind="practice" label={label+'JLPT prep'} title={routine.skill}
        onClick={() => onStudy(prep[routine.skill].view)}>
        {routine.weak ? routine.weak+' unresolved · ' : ''}{prep[routine.skill].tip}
      </Step>
    }
  }
  return <section className="daily-plan" aria-labelledby="today-plan">
    <header><h2 id="today-plan">Today’s study plan</h2><span>{date}</span></header>
    <div className="plan-budget" role="group" aria-label="Time available">
      {goals.map(goal => <button key={goal} aria-pressed={time===goal} onClick={()=>setTime(goal)}>{goal} min</button>)}
    </div>
    <p className="plan-note">Suggested time per activity · Work at your own pace</p>
    <div className="plan-steps">{routine.steps.filter(s=>s.minutes).map(card)}</div>
    {failed ? <p role="alert">Notebook unavailable. <button onClick={()=>{fail(false);retry(n=>n+1)}}>Retry</button></p>
      : !entries && <p role="status">Checking your notebook…</p>}
    {unlocked && status==='error' && <p role="alert">Couldn’t load kana reviews. <button onClick={practice.retry}>Try again</button></p>}
    {unlocked && status==='loading' && <p role="status">Checking your reviews…</p>}
    <div className="plan-more">
      {routine.steps.filter(s=>!s.minutes).map(s=><div className="plan-steps" key={s.activity}>{card(s)}</div>)}
      {unlocked && status==='ready' && <button onClick={() => onPractice(wonToday ? undefined : 'challenge')}>
        {wonToday ? 'Challenge complete · +'+challengeBonus+' XP · Extra practice' : 'Daily challenge · '+challengeTarget+'/'+challengeSize+' right on the first try · +'+challengeBonus+' XP'} →
      </button>}
    </div>
    {unlocked && status==='ready' && !focus.length && <p className="plan-note">
      {next ? 'Next kana review · ' + new Date(next).toLocaleString('en', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
        : recent.length ? 'No kana due right now.' : 'Finish a practice round to schedule reviews.'}
    </p>}
  </section>
}
