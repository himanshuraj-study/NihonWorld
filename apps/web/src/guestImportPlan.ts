import type { LessonProgress } from './accountProgress.ts'
import type { PracticeSession } from './practice.ts'
import { grammarPath, grammarScore, type GrammarAttempt } from './grammar.ts'
import { validCompletions, type Completion } from './conversationRewards.ts'
import { accountRewardInputs, guestRewards, type ActivityDay } from './rewards.ts'
import { lessonIds, lessons, passMark, type LessonId } from './vowels.ts'

export type ImportRecords = {
  grammar?: GrammarAttempt[]
  scenes?: Completion[]
  duel?: { xp: number; firstDuel: boolean }
  lessons: LessonProgress
  history: PracticeSession[]
  days: ActivityDay[]
}

function activityKey(day: ActivityDay) {
  return `${day.source}:${day.activity_day}`
}

export function planGuestImport(guest: ImportRecords, account: ImportRecords) {
  const scoreChanges: { id: LessonId; previous?: number; score: number }[] = []
  const blockedLessons: LessonId[] = []
  const importScores: Partial<Record<LessonId, number>> = {}
  const updatedLessons = { ...account.lessons }
  let unchangedScores = 0
  let previousPass = true
  for (const id of lessonIds) {
    const guestScore = guest.lessons[id]?.bestScore
    const previous = account.lessons[id]?.bestScore
    if (guestScore !== undefined) {
      const score = Math.round(guestScore)
      const questions = lessons[id].assessment.length
      // The SQL import accepts only scores attainable with this lesson's question count.
      const valid = Array.from({ length: questions + 1 }, (_, correct) => Math.round(correct * 100 / questions)).includes(score)
      if (previous !== undefined && score <= previous) {
        unchangedScores++
      } else if (!previousPass || !valid) {
        blockedLessons.push(id)
      } else {
        importScores[id] = score
        scoreChanges.push({ id, previous, score })
        updatedLessons[id] = { version: 1, bestScore: score, completed: score >= passMark }
      }
    }
    previousPass = (updatedLessons[id]?.bestScore ?? 0) >= passMark
  }

  const sessionIds = new Set(account.history.map(session => session.id))
  const history = guest.history.filter(session => !sessionIds.has(session.id))
  const activityKeys = new Set(account.days.map(activityKey))
  const days = guest.days.filter(day => !activityKeys.has(activityKey(day)))
  const scenes = validCompletions(guest.scenes ?? []).filter(row => !account.scenes?.some(item => item.scene === row.scene))
  const grammar = grammarPath(guest.grammar ?? []).flatMap(row => {
    const old = account.grammar?.find(item => item.lesson === row.lesson)
    if (old && grammarScore(old) >= grammarScore(row)) return []
    return [old && grammarScore(old) >= passMark ? { ...row, activity_day: old.activity_day } : row]
  })

  function rewards(records: ImportRecords) {
    const { days, questXp, trailXp } = accountRewardInputs(records.days)
    const passed = Object.values(records.lessons).filter(lesson => lesson.completed).length
    return guestRewards(passed, days, records.history, questXp, trailXp, account.duel, records.scenes, records.grammar)
  }

  const before = rewards(account)
  const after = rewards({
    grammar: [...(account.grammar ?? []), ...grammar],
    scenes: [...(account.scenes ?? []), ...scenes],
    lessons: updatedLessons, history: [...account.history, ...history], days: [...account.days, ...days],
  })
  const existingDates = new Set(before.activityDays)
  return {
    scoreChanges, blockedLessons, importScores, history, days, scenes, grammar,
    unchangedScores,
    duplicateSessions: guest.history.length - history.length,
    duplicateActivity: guest.days.length - days.length,
    newDates: after.activityDays.filter(day => !existingDates.has(day)).sort((a, b) => a - b),
    newQuestBadges: after.badges.filter(badge => !before.badges.includes(badge) &&
      (badge === 'Noticeboard restored' || badge === 'Trail cards restored')),
    before, after,
  }
}
