import { supabase } from './auth.ts'
import type { VillagePosition } from './villageMap.ts'

export type VillagePeer = VillagePosition & {
  marker: string
  display_name: string
  style: string | null
  color: string | null
}

export async function syncVillagePresence(position: VillagePosition): Promise<VillagePeer[]> {
  if (!supabase) throw new Error('Shared village unavailable.')
  const { data, error } = await supabase.rpc('sync_village_presence', {
    tile_x: position.x, tile_y: position.y,
  })
  if (error) throw error
  return data as VillagePeer[]
}
