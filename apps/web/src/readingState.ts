import { missed, readingParts, stories, type Story } from './stories.ts'

export type ReadingState = { story: string; answers: string; best: number; updated_at: string }

export function spokenLine(line: string) {
  return readingParts(line).map(part => part.text).join('')
}

export function checkpoint(story: Story, answers: number[], previous?: ReadingState): ReadingState {
  if (answers.length > story.questions.length ||
    answers.some((a, i) => !Number.isInteger(a) || !story.questions[i].choices[a])) throw new Error('Invalid answer')
  const score = answers.length === story.questions.length ? answers.length - missed(story.questions, answers).length : -1
  return { story: story.id, answers: answers.join(''), best: Math.max(score, previous?.best ?? -1),
    updated_at: new Date().toISOString() }
}

export function validReading(row: ReadingState) {
  return row && stories.some(s => s.id === row.story) && typeof row.answers === 'string' &&
    /^[012]{0,4}$/.test(row.answers) && Number.isInteger(row.best) && row.best >= -1 && row.best <= 4 &&
    Number.isFinite(Date.parse(row.updated_at))
}
