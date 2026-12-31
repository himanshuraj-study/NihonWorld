import { supabase } from './auth.ts'
import { chapters, gradeChapter, type Chapter } from './n5Chapters.ts'

export type Item = { chapter: string; bookmarked: boolean; best: number }
const prefix = 'nihonworld.guest.n5.'

function guestItem(chapter: string): Item {
  const value = localStorage.getItem(prefix + chapter)
  try {
    const row = value && JSON.parse(value)
    if (row?.chapter === chapter && typeof row.bookmarked === 'boolean' &&
        Number.isInteger(row.best) && row.best >= -1 && row.best <= 5) return row
  } catch { /* Leave the chapter readable if this entry is damaged. */ }
  return {chapter, bookmarked:false, best:-1}
}

export async function loadStudy(owner: string | null): Promise<Item[]> {
  if (!owner) return chapters.map(c => guestItem(c.id))
  if (!supabase) throw new Error('Account unavailable')
  const {data,error} = await supabase.from('study_library').select('chapter,bookmarked,best').eq('user_id', owner)
  if (error) throw error
  return data
}

export async function saveStudy(owner: string | null, chapter: Chapter, value: boolean | number[]): Promise<Item> {
  const answers = Array.isArray(value) ? value : null
  const bookmark = typeof value === 'boolean' ? value : null
  if (!owner) {
    const row = guestItem(chapter.id)
    if (bookmark !== null) row.bookmarked = bookmark
    if (answers) row.best = Math.max(row.best, gradeChapter(chapter, answers))
    localStorage.setItem(prefix + chapter.id, JSON.stringify(row))
    return row
  }
  if (!supabase) throw new Error('Account unavailable')
  const {data,error} = await supabase.rpc('save_study_item', {
    owner, chapter_id: chapter.id, bookmark, responses: answers?.join('') ?? null,
  })
  if (error) throw error
  return data
}
