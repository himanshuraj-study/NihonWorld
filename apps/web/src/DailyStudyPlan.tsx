import type { ReactNode } from 'react'
import type { LessonProgress } from './accountProgress.ts'
import { challengeSize, challengeTarget } from './practice.ts'
import { challengeBonus } from './rewards.ts'
import { planLesson, type PlanRound } from './studyPlan.ts'
import type { HomePractice } from './useHomePractice.ts'
import { lessons, type LessonId } from './vowels.ts'
import './dailyStudyPlan.css'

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

export function DailyStudyPlan({ current, progress, resume, practice, unlocked, onLesson, onPractice }: {
  current: LessonId; progress: LessonProgress; resume: boolean; practice: HomePractice; unlocked: boolean
  onLesson: (id: LessonId) => void; onPractice: (round?: PlanRound) => void
}) {
  const { id, action } = planLesson(progress, current, resume)
  const { due, focus, status, next, wonToday, now, recent } = practice
  const date = new Date(now).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })
  return <section className="daily-plan" aria-labelledby="today-plan">
    <header><h2 id="today-plan">Today’s Hiragana plan</h2><span>{date}</span></header>
    <div className="plan-steps">
      <Step kind="learn" label={action} title={id === 'hiragana-vowels' ? 'Vowels' : lessons[id].label} onClick={() => onLesson(id)}>
        <span lang="ja">{lessons[id].cards.slice(0, 5).map(card => card.kana).join(' ')}</span>
      </Step>
      {!unlocked ? <>
        <Step kind="review" label="Review" title="Spaced review">Your first review is due a day after practice.</Step>
        <Step kind="practice" label="Practise" title="Daily challenge">Pass Vowels to unlock {challengeSize} questions.</Step>
      </> : status !== 'ready' ? <div className="plan-message" role="status">
        {status === 'loading' ? 'Checking your reviews…' : <>
          Couldn’t load your practice history. <button onClick={practice.retry}>Try again</button>
        </>}
      </div> : <>
        {focus.length ? <Step kind="review" label="Review" onClick={() => onPractice('review')}
          title={due.length ? `${due.length} kana due` : 'Recent mistakes'}>
          <span lang="ja">{focus.slice(0, 4).join('　')}</span>{focus.length > 4 && ` +${focus.length - 4}`}
        </Step> : <Step kind="review" label="Review" title={recent.length ? 'All caught up' : 'No reviews yet'}>
          {next ? 'Next review · ' + new Date(next).toLocaleString('en', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
            : recent.length ? 'No kana due right now.' : 'Finish a practice round to schedule reviews.'}
        </Step>}
        {wonToday ? <Step kind="practice" label="Challenge complete" title="Extra practice" onClick={() => onPractice()}>
          +{challengeBonus} XP earned today
        </Step> : <Step kind="practice" label="Practise" title="Daily challenge" onClick={() => onPractice('challenge')}>
          {challengeTarget}/{challengeSize} right on the first try · +{challengeBonus} XP
        </Step>}
      </>}
    </div>
  </section>
}
