import { supabase } from './auth.ts'

export type PlayerMatch = { player_id: string; display_name: string }

export async function loadMyPlayerId(): Promise<string> {
  if (!supabase) throw new Error('Player IDs are unavailable.')
  const { data, error } = await supabase.rpc('get_my_short_player_id')
  if (error || typeof data !== 'string') throw error ?? new Error('Player ID is missing.')
  return data
}

export async function findPlayerById(id: string): Promise<PlayerMatch | null> {
  if (!supabase) throw new Error('Player lookup is unavailable.')
  const { data, error } = await supabase.rpc('find_player_by_code', { target_id: id }).maybeSingle<PlayerMatch>()
  if (error) throw error
  return data
}
