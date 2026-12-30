import { useEffect, useState } from 'react'
import { loadAccountLessons, loadGuestLessons, uploadLessons } from './accountProgress.ts'
import { importAccountActivity, loadAccountActivity, loadAccountPractice } from './accountLearning.ts'
import type { ActivityDay } from './rewards.ts'
import { loadPracticeHistory, loadQuestReward } from './guestProgress.ts'
import { noticeboardQuest, trailQuest } from './noticeboardQuest.ts'
import { planGuestImport, type ImportRecords } from './guestImportPlan.ts'
import { lessons } from './vowels.ts'
import { loadConversations, saveConversation } from './conversationProgress.ts'
import { conversations } from './conversations.ts'
import { loadDuelRewards } from './duelInvitations.ts'
import { loadGrammar, saveGrammar } from './grammarProgress.ts'
import { grammar, grammarScore } from './grammar.ts'

const activityLabels = { lesson: 'Lesson activity', noticeboard: 'Sensei’s noticeboard', trail: 'Aoi’s trail cards' }
const practiceLabels = { mixed: 'Mixed practice', listening: 'Listening', typing: 'Typing', matching: 'Matching', cards: 'Flashcards' }
const studyDate = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' })

function countLabel(count: number, singular: string, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`
}

async function readAccount(owner: string): Promise<ImportRecords> {
  const [lessons, history, days, scenes, duel, attempts] = await Promise.all([
    loadAccountLessons(owner), loadAccountPractice(owner), loadAccountActivity(owner),
    loadConversations(owner), loadDuelRewards(), loadGrammar(owner),
  ])
  return { lessons, history, days, scenes, duel, grammar: attempts }
}

async function readGuest(): Promise<ImportRecords> {
  const [lessons, history, board, trail] = await Promise.all([
    loadGuestLessons(), loadPracticeHistory(), loadQuestReward(noticeboardQuest), loadQuestReward(trailQuest),
  ])
  const days: ActivityDay[] = [...new Set(Object.values(lessons).flatMap(lesson => lesson.days ?? []))]
    .map(activity_day => ({ source: 'lesson', activity_day }))
  if (board) for (const activity_day of board.days?.length ? board.days : [-1]) days.push({ source: 'noticeboard', activity_day })
  if (trail) for (const activity_day of trail.days?.length ? trail.days : [-1]) days.push({ source: 'trail', activity_day })
  return { lessons, history, days, scenes: await loadConversations(), grammar: await loadGrammar() }
}

export function GuestLessonImport({ owner }: { owner: string }) {
  const [records, setRecords] = useState<{ guest: ImportRecords; account: ImportRecords }>()
  const [request, setRequest] = useState(0)
  const [notice, setNotice] = useState('')
  const [state, setState] = useState<'idle' | 'declined' | 'saving' | 'saved' | 'failed'>('idle')
  const [storageError, setStorageError] = useState(false)

  useEffect(() => {
    let active = true
    void Promise.all([readGuest(), readAccount(owner)]).then(([guest, account]) => {
      if (active) setRecords({ guest, account })
    }).catch(() => {
      if (active) setStorageError(true)
    })
    return () => { active = false }
  }, [owner, request])

  function refreshPreview() {
    setRecords(undefined)
    setStorageError(false)
    setNotice('')
    setState('idle')
    setRequest(value => value + 1)
  }

  if (storageError) return <div>
    <p role="status">Couldn’t compare this browser’s guest progress with your account.</p>
    <button onClick={refreshPreview}>Retry preview</button>
  </div>
  if (!records) return <p role="status">Comparing guest progress with your account…</p>
  const { guest, account } = records
  if (!Object.keys(guest.lessons).length && !guest.history.length && !guest.days.length && !guest.scenes?.length && !guest.grammar?.length) {
    return <p role="status">This browser has no saved guest learning progress to import.</p>
  }
  if (state === 'saved') return <p className="notice" role="status">Guest progress copied to your account.</p>
  if (state === 'declined') return <p role="status">Guest progress stays in this browser.</p>

  const plan = planGuestImport(guest, account)
  const hasChanges = Boolean(plan.scoreChanges.length || plan.history.length || plan.days.length || plan.scenes.length || plan.grammar.length)
  const skipped = plan.unchangedScores + plan.duplicateSessions + plan.duplicateActivity
  const newBadges = plan.after.badges.filter(badge => !plan.before.badges.includes(badge))
  const lostBadges = plan.before.badges.filter(badge => !plan.after.badges.includes(badge))

  async function requestImport() {
    if (state === 'saving' || !hasChanges) return
    setState('saving')
    setNotice('')
    try {
      const current = await readAccount(owner)
      const latest = planGuestImport(guest, current)
      if (JSON.stringify(latest) !== JSON.stringify(plan)) {
        setRecords({ guest, account: current })
        setNotice('Your account changed. Review the updated preview before confirming again.')
        setState('idle')
        return
      }
      if (plan.scoreChanges.length) await uploadLessons(owner, { import_scores: plan.importScores })
      await importAccountActivity(owner, plan.history, plan.days)
      for (const row of plan.scenes) await saveConversation(owner, row)
      for (const row of plan.grammar) await saveGrammar(owner, row)
      setState('saved')
    } catch {
      setState('failed')
    }
  }

  return (
    <section className="notice" aria-label="Import guest progress">
      <h2>Preview guest import</h2>
      {notice && <p role="status">{notice}</p>}
      {!hasChanges && <p role="status">There’s no new guest progress eligible to import.</p>}
      {hasChanges && <ul>
        <li>{countLabel(plan.scoreChanges.length, 'lesson score')} to add or improve</li>
        <li>{countLabel(plan.history.length, 'new practice session')}</li>
        {plan.grammar.map(row => <li key={row.lesson}>Grammar · {grammar.find(item => item.id === row.lesson)?.title} · New best {grammarScore(row)}%</li>)}
        {plan.scenes.map(row => <li key={row.scene}>Conversation · {conversations.find(item => item.id === row.scene)?.title}</li>)}
        <li>{countLabel(plan.newDates.length, 'new study date')}</li>
        <li>{countLabel(plan.newQuestBadges.length, 'newly credited quest')}</li>
      </ul>}
      {plan.scoreChanges.length > 0 && <details open>
        <summary>Lesson score changes</summary>
        <ul>{plan.scoreChanges.map(({ id, previous, score }) => <li key={id}>
          {lessons[id].title} · {previous === undefined ? `Add ${score}%` : `${previous}% → ${score}%`}
        </li>)}</ul>
      </details>}
      {plan.history.length > 0 && <details>
        <summary>Practice sessions ({plan.history.length})</summary>
        <ul>{plan.history.map(session => <li key={session.id}>
          {new Date(session.finishedAt).toLocaleString()} · {practiceLabels[session.mode ?? (session.answers[0]?.rating ? 'cards' : 'mixed')]} · {session.answers.length} items
        </li>)}</ul>
      </details>}
      {plan.newDates.length > 0 && <details>
        <summary>New study dates ({plan.newDates.length})</summary>
        <ul>{plan.newDates.map(day => <li key={day}>{studyDate.format(day * 86400000)}</li>)}</ul>
      </details>}
      {plan.days.length > 0 && <details>
        <summary>Lesson and quest activity ({plan.days.length})</summary>
        <ul>{plan.days.map(day => <li key={`${day.source}:${day.activity_day}`}>
          {activityLabels[day.source]} · {day.activity_day < 0 ? 'Completion with no saved date' : studyDate.format(day.activity_day * 86400000)}
        </li>)}</ul>
      </details>}
      {hasChanges && <p>Projected totals · {plan.before.xp} → {plan.after.xp} XP · streak {plan.before.streak} → {plan.after.streak} days</p>}
      {newBadges.length > 0 && <p>New badges · {newBadges.join(', ')}</p>}
      {lostBadges.length > 0 && <p>Badges affected by recalculated activity · {lostBadges.join(', ')}</p>}
      {skipped > 0 && <p>Skipped · {countLabel(plan.unchangedScores, 'equal or lower score')}, {countLabel(plan.duplicateSessions, 'duplicate session')}, {countLabel(plan.duplicateActivity, 'duplicate activity record')}</p>}
      {plan.blockedLessons.length > 0 && <p>Ineligible guest scores · {plan.blockedLessons.map(id => lessons[id].title).join(', ')}</p>}
      <p>Your account name and avatar stay as they are.</p>
      {state === 'failed' && <p role="status">Import couldn’t finish. Refresh the preview to see what’s still available.</p>}
      <div className="actions">
        {state === 'failed' ? <button onClick={refreshPreview}>Refresh preview</button> :
          hasChanges && <button className="primary" disabled={state === 'saving'} onClick={() => void requestImport()}>
            {state === 'saving' ? 'Importing…' : 'Confirm import'}
          </button>}
        <button disabled={state === 'saving'} onClick={() => setState('declined')}>Not now</button>
      </div>
    </section>
  )
}
