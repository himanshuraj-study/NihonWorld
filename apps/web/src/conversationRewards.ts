import { conversations, type Scene } from './conversations.ts'

export type Completion = { scene: string; answers: string; activity_day: number }
export const sceneXp = 10
export const sceneBadges = [
  { title: 'First conversation', icon: '💬', hint: 'Finish one conversation', count: 1 },
  { title: 'World traveller', icon: '🧳', hint: 'Finish all five conversations', count: 5 },
]

export function unlocked(scene: Scene, saved: Completion[]) {
  const starters = conversations.filter(item => !item.required && saved.some(row => row.scene === item.id))
  return starters.length >= (scene.required ?? 0)
}

export function validCompletions(rows: Completion[]) {
  const saved: Completion[] = []
  for (const scene of conversations) {
    const row = rows.find(item => item?.scene === scene.id)
    if (!row || !unlocked(scene, saved) || typeof row.answers !== 'string' || !/^[012]{3}$/.test(row.answers)
      || !Number.isInteger(row.activity_day) || row.activity_day < 0 || row.activity_day > Math.floor(Date.now() / 86400000) + 1) continue
    let turn = scene.turns.start
    for (const index of row.answers) {
      const next = turn.replies[Number(index)]?.next
      if (!next) break
      turn = scene.turns[next]
    }
    if (!turn.replies.length) saved.push(row)
  }
  return saved
}
