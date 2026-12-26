import type { LessonProgress } from './accountProgress.ts'
import { isLessonUnlocked, lessonIds, type LessonId } from './vowels.ts'

function resumeKey(owner: string) {
  return `nihonworld:account:last-lesson:${owner}`
}

export function loadLastAccountLesson(owner: string): LessonId | undefined {
  try {
    const saved = localStorage.getItem(resumeKey(owner))
    return lessonIds.find(id => id === saved)
  } catch {
    return undefined
  }
}

export function saveLastAccountLesson(owner: string, lesson: LessonId) {
  try {
    localStorage.setItem(resumeKey(owner), lesson)
  } catch {
    // The dashboard can still resume within this session.
  }
}

export function accountLessonTarget(progress: LessonProgress, lastOpened?: LessonId) {
  const canContinue = (id: LessonId) => !progress[id]?.completed && isLessonUnlocked(id, progress)
  if (lastOpened && canContinue(lastOpened)) return { id: lastOpened, resume: true }
  return { id: lessonIds.find(canContinue) ?? lessonIds[0], resume: false }
}
