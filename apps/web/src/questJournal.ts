import { noticeboardQuest, trailQuest, type Quest } from './noticeboardQuest.ts'
import { guide, teacher } from './villageMap.ts'
import type { LessonId } from './vowels.ts'

export const journal = [
  { quest: noticeboardQuest, lesson: 'hiragana-vowels', area: 'School square', npc: teacher },
  { quest: trailQuest, lesson: 'hiragana-k-row', area: 'North trail', npc: guide },
] as const

export function questStatus(quest: Quest, completed: readonly LessonId[], earned: readonly string[]) {
  if (earned.includes(quest.id)) return 'Completed'
  return journal.some(entry => entry.quest.id === quest.id && completed.includes(entry.lesson)) ? 'Available' : 'Locked'
}
