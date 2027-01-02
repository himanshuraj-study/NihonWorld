import { supabase } from './auth.ts'
import type { ListeningRow } from './listeningState.ts'

export async function loadListening(owner: string): Promise<ListeningRow[]> {
  if (!supabase) throw new Error('Account unavailable')
  const { data, error } = await supabase.from('listening_progress')
    .select('scene,answers,best,revision,reviews').eq('user_id', owner).order('updated_at', { ascending: false })
  if (error) throw error
  return data
}

export async function answerListening(owner: string, scene: string, slot: number, choice: number,
  reviewing: boolean, expected: number): Promise<ListeningRow> {
  if (!supabase) throw new Error('Account unavailable')
  const { data, error } = await supabase.rpc('answer_listening', {
    owner, scene_id: scene, slot, choice, reviewing, expected,
  })
  if (error) throw error
  return data
}
