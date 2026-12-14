import { localDay } from './rewards.ts'
import type { PracticeSession } from './practice.ts'

export type Skill = 'recognition' | 'typing' | 'listening'
type Evidence = {
  skills: Set<Skill>
  days: Set<number>
  mistakes: number
  mastered: boolean
}

export function mastery(history: readonly PracticeSession[]) {
  const items = new Map<string, Evidence>()
  for (const session of [...history].sort((a, b) => a.finishedAt - b.finishedAt)) {
    const skill = session.mode === 'typing' || session.mode === 'listening' ? session.mode : 'recognition'
    for (const answer of session.answers) {
      if (session.mode === 'cards' || answer.rating) continue
      const item: Evidence = items.get(answer.kana) ?? {
        skills: new Set(), days: new Set(), mistakes: 0, mastered: false,
      }
      if (answer.expected === answer.submitted) {
        item.mistakes = 0
        item.skills.add(skill)
        item.days.add(session.activityDay ?? localDay(session.finishedAt))
        item.mastered = item.skills.size === 3 && item.days.size >= 2
      } else if (++item.mistakes >= 2) {
        item.mastered = false
        item.skills.clear()
        item.days.clear()
      }
      items.set(answer.kana, item)
    }
  }
  return items
}
