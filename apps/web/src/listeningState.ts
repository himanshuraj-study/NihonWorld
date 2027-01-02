import { dialogues } from './listening.ts'

export type ListeningRow = {
  scene: string
  answers: string
  best: number
  revision: number
  reviews: Record<string, { stage: number; due: string }>
}

export function listeningPlan(rows: ListeningRow[], today = new Date().toISOString().slice(0,10)) {
  const entries = rows.flatMap(row => {
    const scene = dialogues.find(d => d.id === row.scene)
    if (!scene) return []
    return Object.entries(row.reviews).flatMap(([index, review]) => {
      const question = scene.questions[Number(index)]
      return question ? [{ scene, question, due: review.due }] : []
    })
  }).sort((a,b) => a.due.localeCompare(b.due))
  const due = entries.filter(e => e.due <= today)
  const first = due[0]?.scene
  return {
    first, count: due.length,
    questions: due.filter(e => e.scene === first).map(e => e.question),
    next: entries.find(e => e.due > today)?.due,
    resume: rows.find(r => r.answers.length)?.scene,
  }
}
