import { lessonIds, lessons, type LessonId } from './vowels.ts'

export const practiceLength = 10
export const ratings = ['Forgot', 'Hard', 'Good', 'Easy'] as const
export type Rating = typeof ratings[number]

export const intervals = [1, 3, 7, 14]

export function practiceTimeline(history: readonly PracticeSession[]) {
  const schedule = new Map<string, { stage: number; dueAt: number }>()
  const modes = new Set<PracticeSession['mode']>()
  let rewardedSessions = 0
  for (const session of [...history].sort((a, b) => a.finishedAt - b.finishedAt)) {
    const mode = session.mode ?? (session.answers[0]?.rating ? 'cards' : 'mixed')
    let eligible = !modes.has(mode)
    modes.add(mode)
    for (const answer of session.answers) {
      const { kana } = answer
      const previous = schedule.get(kana)
      if (previous && previous.dueAt <= session.finishedAt) eligible = true
      const correct = recalled(answer)
      if (correct && previous && session.finishedAt < previous.dueAt) continue
      const stage = correct && previous ? previous.stage + 1 : 0
      const date = new Date(session.finishedAt)
      const dueAt = stage < intervals.length
        ? date.setDate(date.getDate() + intervals[stage])
        : Infinity
      schedule.set(kana, { stage, dueAt })
    }
    if (eligible) rewardedSessions++
  }
  return { schedule, rewardedSessions }
}

export function scheduledReviews(history: readonly PracticeSession[], now = Date.now(), eligibleKana?: ReadonlySet<string>) {
  const { schedule } = practiceTimeline(history)
  const pending = [...schedule].filter(([kana, item]) => Number.isFinite(item.dueAt) && (!eligibleKana || eligibleKana.has(kana)))
    .sort((a, b) => a[1].dueAt - b[1].dueAt)
  return {
    due: pending.filter(([, item]) => item.dueAt <= now).map(([kana]) => kana),
    next: pending.find(([, item]) => item.dueAt > now)?.[1].dueAt,
  }
}

export type PracticeQuestion = {
  lessonId: LessonId
  kana: string
  reading: string
  options: string[]
}

export type PracticeSession = {
  activityDay?: number
  mode?: 'mixed' | 'listening' | 'typing' | 'matching' | 'cards'
  id: string
  finishedAt: number
  answers: {
    dailyChallenge?: boolean
    lessonId: LessonId
    kana: string
    expected: string
    submitted?: string
    rating?: Rating
    retryRating?: Rating
    attempts?: string[]
    correction?: string
  }[]
}

function recalled(answer: PracticeSession['answers'][number]) {
  return answer.rating ? answer.rating !== 'Forgot' : answer.submitted === answer.expected
}

export function shuffled<T>(items: readonly T[], random = Math.random): T[] {
  const copy = [...items]
  for (let end = copy.length - 1; end > 0; end--) {
    const index = Math.floor(random() * (end + 1))
    const last = copy[end]
    copy[end] = copy[index]
    copy[index] = last
  }
  return copy
}

export function buildPractice(completed: readonly LessonId[], random = Math.random, reviewKana: readonly string[] = [], listening = false): PracticeQuestion[] {
  const cards = lessonIds.filter(id => completed.includes(id))
    .flatMap(lessonId => lessons[lessonId].cards.map(card => ({ ...card, lessonId })))
  const recentMisses = new Set(reviewKana)
  const reviewCards = shuffled(cards.filter(card => recentMisses.has(card.kana)), random)
  const otherCards = shuffled(cards.filter(card => !recentMisses.has(card.kana)), random)
  const selected = [...reviewCards, ...otherCards].slice(0, practiceLength)
  return shuffled(selected, random).map(({ lessonId, kana, reading }) => {
    const eligibleReadings = cards.filter(card => card.reading !== reading && (!listening || card.kana !== 'を'))
      .map(card => card.reading)
    const distractors = shuffled([...new Set(eligibleReadings)], random).slice(0, 3)
    return { lessonId, kana, reading, options: shuffled([reading, ...distractors], random) }
  })
}

export function missedQuestions(questions: readonly PracticeQuestion[], answers: readonly string[]) {
  return questions.filter((question, index) => index < answers.length && answers[index] !== question.reading)
}

export const challengeSize = 5
export const challengeTarget = 4

export function dailyQuestions(completed: readonly LessonId[], priority: string[], random = Math.random) {
  const focus = new Set(priority.slice(0, challengeSize))
  const round = buildPractice(completed, random, [...focus])
  const selected = round.sort((a, b) => Number(focus.has(b.kana)) - Number(focus.has(a.kana)))
  return shuffled(selected.slice(0, challengeSize), random)
}

export function passedChallenge(session: PracticeSession) {
  const { answers } = session
  return session.mode === 'mixed' && answers.length === challengeSize &&
    new Set(answers.map(answer => answer.kana)).size === challengeSize &&
    answers.every(answer => answer.dailyChallenge === true && typeof answer.submitted === 'string' &&
      lessons[answer.lessonId]?.cards.some(card => card.kana === answer.kana && card.reading === answer.expected)) &&
    answers.filter(answer => answer.submitted === answer.expected).length >= challengeTarget
}

export function summarizePractice(sessions: readonly PracticeSession[]) {
  const newest = [...sessions].sort((a, b) => b.finishedAt - a.finishedAt)
  const latest = new Map<string, PracticeSession['answers'][number]>()
  for (const session of newest) {
    for (const answer of session.answers) {
      if (!latest.has(answer.kana)) latest.set(answer.kana, answer)
    }
  }
  return {
    recent: newest.slice(0, 5),
    review: [...latest.values()].filter(answer => !recalled(answer)),
  }
}

export function practiceReview(history: readonly PracticeSession[], completed: readonly LessonId[], now = Date.now()) {
  const eligibleKana = new Set<string>(completed.flatMap(id => lessons[id].cards.map(card => card.kana)))
  const { recent, review } = summarizePractice(history)
  return {
    ...scheduledReviews(history, now, eligibleKana),
    recent,
    review: review.filter(item => eligibleKana.has(item.kana)),
  }
}

export function mistakeNotebook(history: readonly PracticeSession[], completed: readonly LessonId[]) {
  const cards = new Map(completed.flatMap(id => lessons[id].cards.map(card => [card.kana, card.reading] as const)))
  const entries = new Map<string, {
    kana: string; reading: string; submitted?: string; misses: number; lastMiss: number; recovered: boolean
  }>()
  for (const session of [...history].sort((a, b) => a.finishedAt - b.finishedAt)) {
    for (const answer of session.answers) {
      const { kana, expected } = answer
      if (cards.get(kana) !== expected) continue
      const previous = entries.get(kana)
      if (recalled(answer)) {
        if (previous) previous.recovered = true
        continue
      }
      entries.set(kana, {
        kana, reading: expected, submitted: answer.rating ? undefined : answer.submitted,
        misses: (previous?.misses ?? 0) + 1, lastMiss: session.finishedAt, recovered: false,
      })
    }
  }
  return [...entries.values()].sort((a, b) => b.misses - a.misses || b.lastMiss - a.lastMiss)
}
