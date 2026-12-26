import { supabase } from './auth.ts'
import { trailQuest, type Quest } from './noticeboardQuest.ts'
import { localDay } from './rewards.ts'

export async function accountQuest(owner: string, quest: Quest) {
  if (!supabase) throw new Error('Account unavailable')
  const [activity, memory] = await Promise.all([
    supabase.from('account_activity_days').select('source').eq('user_id', owner)
      .eq('source', quest.id === trailQuest.id ? 'trail' : 'noticeboard').limit(1),
    supabase.from('village_memory').select('restored').eq('user_id', owner).eq('quest_id', quest.id).maybeSingle(),
  ])
  if (activity.error || memory.error) throw activity.error ?? memory.error
  const restored = memory.data?.restored ?? 0
  const completed = activity.data.length > 0 || restored === quest.prompts.length
  return { xp: completed ? quest.xp : undefined, index: completed ? 0 : restored }
}

export async function saveWords(owner: string, quest: Quest, answers: string[]) {
  if (!supabase) throw new Error('Account unavailable')
  const { data, error } = await supabase.rpc('save_village_words', {
    owner, quest: quest.id, answers, study_day: localDay(Date.now()),
  })
  if (error) throw error
  return { xp: quest.xp, firstCompletion: data === true }
}
