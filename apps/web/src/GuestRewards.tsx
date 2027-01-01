import { useEffect, useState } from 'react'
import { noticeboardQuest, trailQuest } from './noticeboardQuest.ts'
import { loadQuestReward, loadPracticeHistory, type GuestProgress } from './guestProgress.ts'
import { loadAccountActivity, loadAccountPractice } from './accountLearning.ts'
import { loadStamps } from './sideQuestSync.ts'
import { loadDuelRewards } from './duelInvitations.ts'
import { loadConversations } from './conversationProgress.ts'
import { loadGrammar } from './grammarProgress.ts'
import { grammar, passedGrammar } from './grammar.ts'
import { sceneBadges } from './conversationRewards.ts'
import { accountRewardInputs, activityWeek, challengeBadges, guestRewards, outfitRewards } from './rewards.ts'
import { lessonIds, lessons, type LessonId } from './vowels.ts'
import { mastery, type Skill } from './mastery.ts'

const skills: Skill[] = ['recognition', 'typing', 'listening']

function WeeklyActivity({ days }: { days: number[] }) {
  const week = activityWeek(days)
  const [selected, select] = useState<number>()
  const current = week.find(item => item.day === selected) ?? week[6]
  const format = (day: number, options: Intl.DateTimeFormatOptions) =>
    new Date(day * 86400000).toLocaleDateString('en', { ...options, timeZone: 'UTC' })
  const dateLabel = (day: number) => format(day, { month: 'short', day: 'numeric' })
  const studied = week.filter(item => item.status === 'Studied').length
  return <section className="activity-week" aria-label="Weekly activity">
    <h3>Last 7 days <small>{studied} of 7 studied</small></h3>
    <div className="activity-days">
      {week.map(({ day, status, streak }, index) =>
        <button key={day} data-status={status} aria-pressed={current.day === day}
          aria-current={index === 6 ? 'date' : undefined}
          aria-label={`${dateLabel(day)}, ${status}, streak ${streak}`} onClick={() => select(day)}>
          {format(day, { weekday: 'narrow' })}
          <b>{format(day, { day: 'numeric' })}</b>
          <span aria-hidden="true">{{ Studied: '✓', 'Freeze used': '❄', Pending: '○', Inactive: '–' }[status]}</span>
        </button>)}
    </div>
    <p aria-live="polite">{current === week[6] && 'Today · '}{dateLabel(current.day)} · {current.status} · {current.streak}-day streak</p>
  </section>
}

function KanaMastery({ evidence, completed }: { evidence: ReturnType<typeof mastery>; completed: LessonId[] }) {
  const cards = completed.flatMap(id => [...lessons[id].cards])
  const mastered = cards.filter(card => evidence.get(card.kana)?.mastered).length
  return <details className="kana-summary">
    <summary>Kana mastery · {mastered} of {cards.length} mastered</summary>
    <p>Get recognition, typing and listening right across at least two days. Flashcards don’t count toward mastery.</p>
    {completed.map(id => <section key={id}>
      <h4>{lessons[id].title}</h4>
      <ul>{lessons[id].cards.map(({ kana }) => {
        const item = evidence.get(kana)
        const missing = skills.filter(skill => !item?.skills.has(skill))
        return <li key={kana} data-mastered={item?.mastered}>
          <b lang="ja">{kana}</b>
          <span>{item?.mastered ? '✓ Mastered' : missing.length ? 'Practice ' + missing.join(', ') : 'Recall on another day'}</span>
        </li>
      })}</ul>
    </section>)}
  </details>
}

const collection = [
  ...outfitRewards.map(item => ({ title: item.badge, icon: '✿', hint: `Pass ${item.required} ${item.required === 1 ? 'lesson' : 'lessons'}` })),
  { title: 'First practice', icon: '◎', hint: 'Finish a practice session' },
  ...challengeBadges,
  ...sceneBadges,
  { title: 'Three-day streak', icon: '☀', hint: 'Reach a 3-day streak' },
  { title: 'Seven-day streak', icon: '☀', hint: 'Reach a 7-day streak' },
  { title: 'Noticeboard restored', icon: '✦', hint: 'Complete the school square quest' },
  { title: 'Trail cards restored', icon: '✦', hint: 'Complete the north trail quest' },
]

async function loadRewardInputs(owner?: string) {
  if (owner) {
    const [history, activity, duel, stamps] = await Promise.all([loadAccountPractice(owner), loadAccountActivity(owner), loadDuelRewards(), loadStamps(owner)])
    return { history, ...accountRewardInputs(activity), duel, stamps }
  }
  const [history, quest, trail] = await Promise.all([
    loadPracticeHistory(), loadQuestReward(noticeboardQuest), loadQuestReward(trailQuest),
  ])
  return {
    history, days: [...(quest?.days ?? []), ...(trail?.days ?? [])],
    questXp: quest?.xp ?? 0, trailXp: trail?.xp ?? 0, duel: undefined, stamps: [],
  }
}

export function GuestRewards({ progress, profile = false, owner }: {
  progress: Partial<Record<LessonId, GuestProgress>>; profile?: boolean; owner?: string
}) {
  const [stats, setStats] = useState<ReturnType<typeof guestRewards>>()
  const [grammarCount, setGrammarCount] = useState(0)
  const [levelUp, setLevelUp] = useState(false)
  const [evidence, setEvidence] = useState<ReturnType<typeof mastery>>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let active = true
    let timer: number
    async function refresh() {
      try {
        const lessons = Object.values(progress)
        const days = lessons.flatMap(item => item.days ?? [])
        const [inputs, scenes, attempts] = await Promise.all([loadRewardInputs(owner), loadConversations(owner), loadGrammar(owner)])
        if (!active) return
        setGrammarCount(passedGrammar(attempts).length)
        if (profile) setEvidence(mastery(inputs.history))
        const nextStats = guestRewards(lessons.filter(item => item.completed).length,
          days.concat(inputs.days), inputs.history, inputs.questXp, inputs.trailXp, inputs.duel, scenes, attempts, inputs.stamps)
        setStats(previous => {
          if (previous && nextStats.level > previous.level) setLevelUp(true)
          return nextStats
        })
        setFailed(false)
      } catch {
        if (active) setFailed(true)
      }
      if (active) timer = window.setTimeout(refresh, new Date().setHours(24, 0, 0, 0) - Date.now())
    }
    void refresh()
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [progress, profile, owner])

  if (failed) return <p role="status">Couldn’t load your rewards. Reload to try again.</p>
  if (!stats) return <p>Loading rewards…</p>
  const completed = lessonIds.filter(id => progress[id]?.completed)
  return <>
    <RewardSummary stats={stats} profile={profile} levelUp={levelUp} account={Boolean(owner)} />
    {profile && <p>N5 grammar · {grammarCount} of {grammar.length} lessons passed</p>}
    {profile && evidence && completed.length > 0 && <KanaMastery completed={completed} evidence={evidence} />}
  </>
}

function RewardSummary({ stats, profile, account = false, levelUp = false }: {
  stats: ReturnType<typeof guestRewards>; profile: boolean; account?: boolean; levelUp?: boolean
}) {
  const badges = account ? [...collection, { title: 'First Duel', icon: '⚔', hint: 'Finish your first Hiragana duel.' }] : collection
  return (
    <section className="notice" aria-label="Rewards">
      {profile ? <div className="profile-metrics">
        <span><b>{stats.xp}</b>Total XP</span>
        <span><b>{stats.level}</b>Level</span>
        <span><b>{stats.streak}</b>Day streak</span>
      </div> : <strong key={stats.xp} className="xp-count">Level {stats.level} · {stats.xp} XP</strong>}
      {levelUp && <p className="level-celebration" role="status">🌟 Level up! You reached level {stats.level}!</p>}
      <progress className="level-progress" aria-label="Level progress" value={stats.remaining} max={stats.target} />
      <p>{stats.target - stats.remaining} XP to level {stats.level + 1}</p>
      {profile ? <p>Best streak · {stats.best} days · {stats.freeze ? '1 freeze available' : 'No freeze available'}</p> :
        <div className="journal-record">
          <span><b>{stats.streak}</b>Day streak</span>
          <span><b>{stats.best}</b>Best streak</span>
          <span><b>{stats.freeze ? 1 : 0}</b>Freezes</span>
        </div>}
      <WeeklyActivity days={stats.activityDays} />
      <p className="journal-goal">{stats.activeToday ? '✓ Daily goal complete' : 'Finish a lesson assessment, practice session or quest to meet today’s goal.'}</p>
      <details>
        <summary>Badges and rewards · {stats.badges.length} of {badges.length} earned</summary>
        <ul className="badge-list">{badges.map(({ title, icon, hint }) => {
          const unlocked = stats.badges.includes(title)
          const outfit = outfitRewards.find(item => item.badge === title)
          return <li key={title} data-earned={unlocked}>
            <span aria-hidden="true">{icon}</span>
            <strong>{title}</strong>
            <small>{unlocked ? outfit ? `Earned · Equip ${outfit.color} in ${account ? 'Edit profile' : 'Guest settings'}` : 'Earned' : hint}</small>
          </li>
        })}</ul>
        <p>Earn 20 XP for each new lesson passed, 10 XP for each new conversation, practice mode or session with due reviews, and 30 XP for a new quest.</p>
        {account && <p>Earn 5 XP for finishing a duel with at least one correct answer, up to 3 rewarded duels per UTC day.</p>}
        <p>Every seven active days in a streak earns a freeze. You can hold one. It automatically protects one missed day.</p>
      </details>
    </section>
  )
}
