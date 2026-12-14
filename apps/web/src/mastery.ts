import { localDay } from './rewards.ts'
import type { PracticeSession } from './practice.ts'
import { lessons, type LessonId } from './vowels.ts'

export type Skill = 'recognition' | 'typing' | 'listening'

export function recommend(completed: readonly LessonId[], evidence: ReturnType<typeof mastery>, due: string[], weak: string[]) {
  const recent: string[] = [...completed].reverse().flatMap(id => lessons[id].cards.map(card => card.kana))
  const developing = recent.filter(kana => !evidence.get(kana)?.mastered)
  const focus = [...new Set([...due, ...weak, ...developing, ...recent])].filter(kana => recent.some(item => item === kana))
  const first = focus[0]
  const skills = evidence.get(first)?.skills
  let mode: 'mixed' | 'typing' | 'listening' = 'mixed'
  if (skills?.has('recognition')) {
    if (!skills.has('typing')) mode = 'typing'
    else if (!skills.has('listening')) mode = 'listening'
  }
  const reason = due.includes(first) ? 'Due for review' : weak.includes(first) ? 'Recent miss' :
    developing.includes(first) ? 'Building mastery' : 'Lesson refresher'
  return { mode, reason, focus }
}
type Evidence = {
  recalls: number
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
        skills: new Set(), days: new Set(), mistakes: 0, mastered: false, recalls: 0,
      }
      if (answer.expected === answer.submitted) {
        item.recalls++
        item.mistakes = 0
        item.skills.add(skill)
        item.days.add(session.activityDay ?? localDay(session.finishedAt))
        item.mastered = item.skills.size === 3 && item.days.size >= 2
      } else if (++item.mistakes >= 2) {
        item.recalls = 0
        item.mastered = false
        item.skills.clear()
        item.days.clear()
      }
      items.set(answer.kana, item)
    }
  }
  return items
}
