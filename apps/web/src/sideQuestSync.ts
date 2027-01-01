import { useEffect, useState } from 'react'
import { supabase } from './auth.ts'
import { localDay } from './rewards.ts'
import { hasStamp, type Neighbour } from './neighbours.ts'

export async function loadStamps(owner: string) {
  if (!supabase) throw new Error('Account unavailable')
  const { data, error } = await supabase.from('side_quest_stamps')
    .select('quest_id,activity_day').eq('user_id', owner)
  if (error) throw error
  return data as { quest_id: string; activity_day: number }[]
}

export async function finishSideQuest(owner: string, quest: Neighbour['id'], answers: string[]) {
  if (!supabase) throw new Error('Account unavailable')
  const { data, error } = await supabase.rpc('finish_side_quest', {
    owner, quest, answers, study_day: localDay(),
  })
  if (error || typeof data !== 'boolean') throw new Error('Stamp save failed')
  return data
}

export function useStamps(owner: string | null) {
  const [ids, setIds] = useState<string[]>([])
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!owner) return
    let active = true
    void loadStamps(owner).then(rows => {
      if (active) setIds(old => [...new Set([...old, ...rows.map(row => row.quest_id)])])
    }).catch(() => { if (active) setFailed(true) })
    return () => { active = false }
  }, [owner])
  return {
    failed,
    earned: (id: string) => ids.includes(id),
    collected: (id: string) => ids.includes(id) || hasStamp(owner, id),
    add: (id: string) => setIds(old => old.includes(id) ? old : [...old, id]),
  }
}
