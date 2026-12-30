import { supabase } from './auth.ts'
import { stories } from './stories.ts'
import { validReading, type ReadingState } from './readingState.ts'

const prefix = 'nihonworld.guest.reading.'

export async function loadReading(owner: string | null): Promise<ReadingState[]> {
  if (!owner) return stories.map(({id}) => {
    const value = localStorage.getItem(prefix + id)
    try { return value && JSON.parse(value) } catch { return null }
  }).filter(validReading).sort((a,b) => Date.parse(b.updated_at) - Date.parse(a.updated_at))
  if (!supabase) throw new Error('Account unavailable')
  const { data, error } = await supabase.from('reading_progress').select('story,answers,best,updated_at')
    .eq('user_id', owner).order('updated_at', { ascending: false })
  if (error) throw error
  return data.filter(validReading)
}

export async function saveReading(owner: string | null, row: ReadingState): Promise<ReadingState> {
  if (!owner) {
    const old = (await loadReading(null)).find(item => item.story === row.story)
    const saved = { ...row, best: Math.max(old?.best ?? -1, row.best) }
    localStorage.setItem(prefix + row.story, JSON.stringify(saved))
    return saved
  }
  if (!supabase) throw new Error('Account unavailable')
  const { data, error } = await supabase.rpc('save_reading_progress', {
    owner, story_id: row.story, responses: row.answers,
  })
  if (error) throw error
  return { ...row, best: data }
}
