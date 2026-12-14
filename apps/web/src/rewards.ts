import { practiceTimeline, type PracticeSession } from './practice.ts'
import { lessonIds } from './vowels.ts'

export function localDay(timestamp = Date.now()) {
  const date = new Date(timestamp)
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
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

export function guestRewards(completed: number, days: number[], history: PracticeSession[], questXp: number) {
  const { rewardedSessions } = practiceTimeline(history)
  const xp = completed * 20 + rewardedSessions * 10 + questXp
  let level = 1
  let remaining = xp
  let target = 100
  while (remaining >= target) {
    remaining -= target
    target += 50
    level++
  }
  const activity = streakFor([...days, ...history.map(session => session.activityDay ?? localDay(session.finishedAt))])
  const badges = []
  if (completed) badges.push('First lesson')
  if (completed === lessonIds.length) badges.push('Basic Hiragana complete')
  if (history.length) badges.push('First practice')
  if (activity.best >= 3) badges.push('Three-day streak')
  if (activity.best >= 7) badges.push('Seven-day streak')
  if (questXp) badges.push('Noticeboard restored')
  return { xp, level, remaining, target, badges, ...activity }
}
