import { supabase } from './auth.ts'
import { loadProgress, type GuestProgress } from './guestProgress.ts'
import { lessonIds, passMark, type LessonId } from './vowels.ts'
import { localDay } from './rewards.ts'

export type LessonProgress = Partial<Record<LessonId, GuestProgress>>

export async function loadGuestLessons(): Promise<LessonProgress> {
  const entries = await Promise.all(lessonIds.map(async id => [id, await loadProgress(id)] as const))
  return Object.fromEntries(entries.filter(([, progress]) => progress !== undefined))
}

export async function loadAccountLessons(owner: string): Promise<LessonProgress> {
  if (!supabase) throw new Error('Cloud progress is unavailable.')
  const { data, error } = await supabase.from('hiragana_progress')
    .select('lesson_id, best_score').eq('user_id', owner)
  if (error) throw error
  const progress: LessonProgress = {}
  for (const { lesson_id: id, best_score: score } of data) {
    if (lessonIds.includes(id)) progress[id as LessonId] = { version: 1, bestScore: score, completed: score >= passMark }
  }
  return progress
}

export async function uploadLessons(owner: string, payload:
  { lesson_id: LessonId; answers: string[] } | { import_scores: Partial<Record<LessonId, number>> },
) {
  if (!supabase) throw new Error('Cloud progress is unavailable.')
  const { error } = 'answers' in payload
    ? await supabase.rpc('save_account_assessment', { owner, payload, study_day: localDay() })
    : await supabase.rpc('save_hiragana_progress', { owner, payload })
  if (error) throw error
}
