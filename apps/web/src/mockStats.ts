import { fullPapers, papers, report, type Level } from './mockPaper.ts'

export const areas = { vocabulary: 10, grammar: 8, reading: 6, listening: 6 }
type Area = keyof typeof areas
export type Marks = Record<Area, number>
export function marks(level: Level, answers: number[], full = false): Marks {
  const result = { vocabulary: 0, grammar: 0, reading: 0, listening: 0 }
  for (const row of report((full ? fullPapers : papers)[level], answers)) result[row.skill.toLowerCase() as Area] = row.right
  return result
}
export function total(m: Marks) {
  return m.vocabulary + m.grammar + m.reading + m.listening
}
export function trends(rows: Marks[], limits = areas) {
  if (!rows.length) return null
  const scores = rows.map(total)
  const skills = (Object.keys(areas) as Area[]).map(area => ({
    area, accuracy: rows.reduce((sum,row) => sum + row[area],0) / (limits[area]*rows.length)
  })).sort((a,b) => a.accuracy-b.accuracy)
  return { skills, best: Math.max(...scores), average: scores.reduce((a,b) => a+b,0)/scores.length,
    change: scores.length > 1 ? scores[0]-scores[1] : null }
}
