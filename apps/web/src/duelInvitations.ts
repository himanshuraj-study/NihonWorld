import { supabase } from './auth.ts'
import type { PlayerMatch } from './playerDirectory.ts'

export type DuelInvite = PlayerMatch & {
  id: string
  direction: 'incoming' | 'outgoing'
  expires_at: string
  accepted: boolean
}
export type DuelResponse = 'accept' | 'decline' | 'cancel'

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
