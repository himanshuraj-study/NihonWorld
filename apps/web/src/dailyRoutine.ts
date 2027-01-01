import { mastered, question, type Entry } from './mockNotebook.ts'
import { skills } from './mockPaper.ts'

export type Activity = 'lesson' | 'kana' | 'notebook' | 'prep'
export function dailyRoutine(minutes: number, today: number, kanaDue: boolean, weakKana: boolean, rows: Entry[]) {
  const active = rows.filter(e => !mastered(e))
  const due = active.filter(e => e.due <= today)
  const counts = skills.map(skill => ({skill,count:active.filter(e => question(e).skill === skill).length}))
  const focus = counts.sort((a,b) => b.count-a.count)[0]
  const skill = focus.count ? focus.skill : skills[today % skills.length]
  const order: Activity[] = []
  if (due.length) order.push('notebook')
  if (kanaDue) order.push('kana')
  order.push('lesson')
  if (!kanaDue && weakKana) order.push('kana')
  order.push('prep')
  const budget = [5,10,15,30].includes(minutes) ? minutes : 10
  const count = Math.min(order.length,budget === 5 ? 2 : budget === 10 ? 3 : 4)
  const base = Math.floor(budget/count)
  const steps = order.map((activity,i) => ({
    activity, minutes: i >= count ? 0 : base + Number(i < budget%count),
  }))
  return { due:due.length, skill, weak:focus.count, steps }
}
