import { supabase } from './auth.ts'

export type PlayerMatch = { player_id: string; display_name: string }
export type Friendship = PlayerMatch & { status: 'incoming' | 'outgoing' | 'friend' }
export type FriendAction = 'send' | 'accept' | 'decline' | 'cancel' | 'remove'

export type Standing = { display_name: string; is_me: boolean; weekly_xp: number; place: number | null }

export async function weeklyStandings(): Promise<Standing[]> {
  if (!supabase) throw new Error('Leaderboard unavailable.')
  const { data, error } = await supabase.rpc('weekly_duel_standings')
  if (error) throw error
  return data as Standing[]
}

export async function loadFriendships(): Promise<Friendship[]> {
  if (!supabase) throw new Error('Friends are unavailable.')
  const { data, error } = await supabase.rpc('list_my_friends')
  if (error) throw error
  return data as Friendship[]
}

export async function changeFriendship(playerId: string, action: FriendAction) {
  if (!supabase) throw new Error('Friends are unavailable.')
  const { error } = await supabase.rpc('change_friendship', { target_code: playerId, action })
  if (error) throw error
}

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
