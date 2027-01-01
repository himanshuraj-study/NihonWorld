import { papers, fullPapers, type Level, type Item } from './mockPaper.ts'
import { gradeReview, type Review } from './grammarReview.ts'
import { intervals } from './practice.ts'

export type Entry = Review & { choice: number }
// Paper and slot identify the same question across devices. Keep existing slots stable.
const books: Record<string,Item[]> = {
  'N5-short': papers.N5, 'N4-short': papers.N4,
  'N5-full': fullPapers.N5, 'N4-full': fullPapers.N4,
}
export const question = (entry: Entry) => books[entry.lesson][entry.slot]
export function collect(level: Level, full: boolean, answers: number[], today: number): Entry[] {
  const lesson = level + (full ? '-full' : '-short')
  return books[lesson].flatMap((item,slot) => {
    const choice = answers[slot]
    return item.options[choice] && choice !== item.answer ? [{ lesson, slot, choice, stage: 0, due: today }] : []
  })
}
export function validEntry(e: Entry) {
  const q = e && Object.hasOwn(books,e.lesson) && books[e.lesson][e.slot]
  return !!q && Number.isInteger(e.slot) && Number.isInteger(e.choice) && !!q.options[e.choice] &&
    e.choice !== q.answer && Number.isInteger(e.stage) && e.stage >= 0 && e.stage <= intervals.length+1 &&
    Number.isInteger(e.due) && e.due >= 0
}
export const mastered = (entry: Entry) => entry.stage > intervals.length
export function retryEntry(entry: Entry, choice: number, today: number): Entry {
  if (mastered(entry) || entry.due > today || !question(entry).options[choice]) return entry
  const correct = choice === question(entry).answer
  return { ...gradeReview(entry,correct,today), choice: correct ? entry.choice : choice }
}
