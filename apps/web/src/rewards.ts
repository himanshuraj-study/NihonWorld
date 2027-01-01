import { passedChallenge, practiceTimeline, type PracticeSession } from './practice.ts'
import { basicLessonIds } from './vowels.ts'
import { passedGrammar, type GrammarAttempt } from './grammar.ts'
import { validCompletions, sceneXp, sceneBadges, type Completion } from './conversationRewards.ts'
import { defaultLook, type Look } from './avatar.ts'
import { noticeboardQuest, trailQuest } from './noticeboardQuest.ts'
import { sideQuestXp } from './neighbours.ts'

export type ActivityDay = { source: 'lesson' | 'noticeboard' | 'trail'; activity_day: number }

export function accountRewardInputs(activity: ActivityDay[]) {
  return {
    days: activity.map(day => day.activity_day).filter(day => day >= 0),
    questXp: activity.some(day => day.source === 'noticeboard') ? noticeboardQuest.xp : 0,
    trailXp: activity.some(day => day.source === 'trail') ? trailQuest.xp : 0,
  }
}

export const outfitRewards = [
  { color: 'Amber', badge: 'First lesson', required: 1 },
  { color: 'Plum', badge: 'Basic Hiragana complete', required: basicLessonIds.length },
] as const

export function earnedLook(look: Look, completed: number): Look {
  const reward = outfitRewards.find(item => item.color === look.color)
  return reward && completed < reward.required ? { ...look, color: defaultLook.color } : look
}

export function localDay(timestamp = Date.now()) {
  const date = new Date(timestamp)
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
}

export const challengeBonus = 5
export const challengeBadges = [
  { title: 'First challenge', icon: '★', hint: 'Pass a daily Hiragana challenge', days: 1 },
  { title: 'Seven challenges', icon: '✦', hint: 'Pass challenges on seven different days', days: 7 },
]

export function challengeDays(history: PracticeSession[]) {
  return new Set(history.filter(passedChallenge).map(session => session.activityDay ?? localDay(session.finishedAt)))
}

export function practiceEarned(history: PracticeSession[], id: string) {
  const previous = history.filter(item => item.id !== id)
  const base = practiceTimeline(history).rewardedSessions > practiceTimeline(previous).rewardedSessions ? 10 : 0
  return base + (challengeDays(history).size - challengeDays(previous).size) * challengeBonus
}

export function streakFor(days: number[], today = localDay()) {
  let last: number | undefined
  let streak = 0
  let best = 0
  let freeze = false
  for (const day of [...new Set(days)].sort((a, b) => a - b)) {
    if (day > today) break
    if (last !== undefined && day > last + 1) {
      if (day === last + 2 && freeze) freeze = false
      else {
        streak = 0
        freeze = false
      }
    }
    streak++
    if (streak % 7 === 0) freeze = true
    best = Math.max(best, streak)
    last = day
  }
  if (last !== undefined && today > last + 1) {
    if (today !== last + 2 || !freeze) streak = 0
    freeze = false
  }
  return { streak, best, freeze, activeToday: last === today }
}

export function activityWeek(days: number[], today = localDay()) {
  const active = new Set(days)
  return Array.from({ length: 7 }, (_, index) => {
    const day = today - 6 + index
    // Evaluate closed dates at the following midnight, before the next day's activity.
    const streak = streakFor(days.filter(value => value <= day), Math.min(day + 1, today)).streak
    const status = active.has(day) ? 'Studied' : day === today ? 'Pending' : streak ? 'Freeze used' : 'Inactive'
    return { day, streak, status }
  })
}

export function guestRewards(completed: number, days: number[], history: PracticeSession[], questXp: number, trailXp = 0,
  duel = { xp: 0, firstDuel: false }, scenes: Completion[] = [], grammar: GrammarAttempt[] = [],
  stamps: { quest_id: string; activity_day: number }[] = []) {
  const stampDays = new Map(stamps.map(row => [row.quest_id, row.activity_day]))
  days = days.concat([...stampDays.values()])
  const passed = passedGrammar(grammar)
  const finished = validCompletions(scenes)
  const { rewardedSessions } = practiceTimeline(history)
  const challenges = challengeDays(history).size
  const xp = (completed + passed.length) * 20 + rewardedSessions * 10 + questXp + trailXp + duel.xp + challenges * challengeBonus + finished.length * sceneXp
    + stampDays.size * sideQuestXp
  let level = 1
  let remaining = xp
  let target = 100
  while (remaining >= target) {
    remaining -= target
    target += 50
    level++
  }
  const activityDays = [...new Set([...days, ...passed.map(row => row.activity_day), ...finished.map(row => row.activity_day), ...history.map(session => session.activityDay ?? localDay(session.finishedAt))])]
  const activity = streakFor(activityDays)
  const badges: string[] = outfitRewards.filter(item => completed >= item.required).map(item => item.badge)
  if (history.length) badges.push('First practice')
  for (const badge of challengeBadges) if (challenges >= badge.days) badges.push(badge.title)
  if (activity.best >= 3) badges.push('Three-day streak')
  if (activity.best >= 7) badges.push('Seven-day streak')
  if (questXp) badges.push('Noticeboard restored')
  if (trailXp) badges.push('Trail cards restored')
  if (duel.firstDuel) badges.push('First Duel')
  for (const badge of sceneBadges) if (finished.length >= badge.count) badges.push(badge.title)
  return { xp, level, remaining, target, badges, activityDays, ...activity }
}
