import { supabase } from './auth.ts'
import type { LessonId } from './vowels.ts'

type Scores = { best_scores: Record<string, number> }
export type KatakanaSave = Scores & { row_id: LessonId; answers: string[] | null }
export type KanjiSave = Scores & { lesson_id: string; question_ids: string[]; answers: string[] }

export async function loadKatakana(owner: string): Promise<KatakanaSave | null> {
  if (!supabase) throw new Error('Katakana progress unavailable')
  const { data, error } = await supabase.from('katakana_progress')
    .select('row_id, answers, best_scores').eq('player', owner).maybeSingle()
  if (error) throw error
  return data
}

export async function loadKanji(owner: string): Promise<KanjiSave | null> {
  if (!supabase) throw new Error('Kanji progress unavailable')
  const { data, error } = await supabase.from('kanji_progress')
    .select('lesson_id, question_ids, answers, best_scores').eq('player', owner).maybeSingle()
  if (error) throw error
  return data
}
