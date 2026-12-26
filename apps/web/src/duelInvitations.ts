import { supabase } from './auth.ts'
import type { PlayerMatch } from './playerDirectory.ts'

export type DuelInvite = PlayerMatch & {
  id: string
  direction: 'incoming' | 'outgoing'
  expires_at: string
  accepted: boolean
}
export type DuelResponse = 'accept' | 'decline' | 'cancel'

export type DuelHistoryEntry = {
  match_id: string
  played_at: string
  opponent_name: string
  outcome: 'win' | 'loss' | 'draw' | 'cancelled'
  score: number | null
  opponent_score: number | null
  xp: number
}

export async function loadDuelHistory(offset: number): Promise<DuelHistoryEntry[]> {
  if (!supabase) throw new Error('Duel history unavailable.')
  const { data, error } = await supabase.rpc('my_hiragana_duel_history', { offset })
  if (error) throw error
  return data as DuelHistoryEntry[]
}

export async function loadDuelRewards(): Promise<{ xp: number; firstDuel: boolean }> {
  if (!supabase) throw new Error('Duel rewards unavailable.')
  const { data, error } = await supabase.rpc('my_hiragana_duel_rewards')
  if (error) throw error
  return data as { xp: number; firstDuel: boolean }
}

export async function loadDuelInvites(): Promise<DuelInvite[]> {
  if (!supabase) throw new Error('Duel invitations unavailable.')
  const { data, error } = await supabase.rpc('list_hiragana_duel_invites')
  if (error) throw error
  return data as DuelInvite[]
}

export async function inviteToDuel(playerId: string) {
  if (!supabase) throw new Error('Duel invitations unavailable.')
  const { error } = await supabase.rpc('send_hiragana_duel_invite', { target_code: playerId })
  if (error) throw error
}

export async function respondToDuel(inviteId: string, action: DuelResponse) {
  if (!supabase) throw new Error('Duel invitations unavailable.')
  const { data, error } = await supabase.rpc('respond_to_hiragana_duel_invite', { invite_id: inviteId, action })
  if (error) throw error
  return data === true
}
