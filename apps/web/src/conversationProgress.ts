import { supabase } from './auth.ts'
import { conversations } from './conversations.ts'
import { validCompletions, type Completion } from './conversationRewards.ts'

const prefix = 'nihonworld.guest.conversation.'

export async function loadConversations(owner?: string | null): Promise<Completion[]> {
  if (!owner) {
    const rows = conversations.map(item => {
      const raw = localStorage.getItem(prefix + item.id)
      try { return raw && JSON.parse(raw) } catch { return null }
    })
    return validCompletions(rows)
  }
  if (!supabase) throw new Error('Account sync unavailable')
  const { data, error } = await supabase.from('conversation_completions')
    .select('scene, answers, activity_day').eq('user_id', owner)
  if (error) throw error
  return validCompletions(data)
}

export async function saveConversation(owner: string | null, row: Completion): Promise<boolean> {
  if (!owner) {
    const saved = await loadConversations()
    if (saved.some(item => item.scene === row.scene)) return false
    if (validCompletions([...saved, row]).length === saved.length) throw new Error('Invalid conversation')
    localStorage.setItem(prefix + row.scene, JSON.stringify(row))
    return true
  }
  if (!supabase) throw new Error('Account sync unavailable')
  const { data, error } = await supabase.rpc('complete_conversation', {
    owner, scene_id: row.scene, replies: row.answers, study_day: row.activity_day,
  })
  if (error || typeof data !== 'boolean') throw error ?? new Error('Unexpected save result')
  return data
}
