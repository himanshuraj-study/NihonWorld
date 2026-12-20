import { supabase } from './auth.ts'
import { readLook } from './avatar.ts'
import { practiceTimeline, type PracticeSession } from './practice.ts'
import { localDay, type ActivityDay } from './rewards.ts'
import type { Settings } from './settings.ts'

export type AccountAvatar = Pick<Settings, 'name' | 'look'>

function client() {
  if (!supabase) throw new Error('Account sync is unavailable.')
  return supabase
}

type PracticeRow = {
  id: string
  finished_at: number
  activity_day: number
  mode: PracticeSession['mode'] | null
  answers: PracticeSession['answers']
}

function practiceRow(owner: string, session: PracticeSession) {
  return {
    user_id: owner,
    id: session.id,
    finished_at: session.finishedAt,
    activity_day: session.activityDay ?? localDay(session.finishedAt),
    mode: session.mode ?? null,
    answers: session.answers,
  }
}

function practiceSession(row: PracticeRow): PracticeSession {
  return {
    id: row.id,
    finishedAt: row.finished_at,
    activityDay: row.activity_day,
    mode: row.mode ?? undefined,
    answers: row.answers.filter(answer => answer && typeof answer.kana === 'string' && typeof answer.expected === 'string'),
  }
}

const pageSize = 500

export async function loadAccountPractice(owner: string): Promise<PracticeSession[]> {
  const sessions: PracticeSession[] = []
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await client().from('account_practice_sessions')
      .select('id, finished_at, activity_day, mode, answers').eq('user_id', owner)
      .order('finished_at').order('id').range(offset, offset + pageSize - 1)
    if (error) throw error
    sessions.push(...data.map(practiceSession))
    if (data.length < pageSize) return sessions
  }
}

export async function saveAccountPractice(owner: string, session: PracticeSession) {
  const { data, error } = await client().from('account_practice_sessions')
    .upsert(practiceRow(owner, session), { onConflict: 'user_id,id', ignoreDuplicates: true }).select('id')
  if (error) throw error
  return data.length > 0
}

export function practiceEarned(history: PracticeSession[], id: string) {
  const previous = history.filter(item => item.id !== id)
  return practiceTimeline(history).rewardedSessions > practiceTimeline(previous).rewardedSessions ? 10 : 0
}

export async function loadAccountActivity(owner: string) {
  const days: ActivityDay[] = []
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await client().from('account_activity_days')
      .select('source, activity_day').eq('user_id', owner)
      .order('activity_day').order('source').range(offset, offset + pageSize - 1)
    if (error) throw error
    days.push(...data as ActivityDay[])
    if (data.length < pageSize) return days
  }
}

export async function loadAccountAvatar(owner: string): Promise<AccountAvatar> {
  const { data, error } = await client().from('account_avatars')
    .select('display_name, hairstyle, outfit').eq('user_id', owner).maybeSingle()
  if (error) throw error
  return { name: data?.display_name ?? '', look: readLook({ style: data?.hairstyle, color: data?.outfit }) }
}

export async function saveAccountAvatar(owner: string, avatar: AccountAvatar, keepExisting = false) {
  const { error } = await client().from('account_avatars').upsert({
    user_id: owner, display_name: avatar.name, hairstyle: avatar.look.style, outfit: avatar.look.color,
  }, { onConflict: 'user_id', ignoreDuplicates: keepExisting })
  if (error) throw error
}

export async function importAccountActivity(owner: string, history: PracticeSession[], days: ActivityDay[]) {
  for (let start = 0; start < history.length; start += 50) {
    const { error } = await client().from('account_practice_sessions')
      .upsert(history.slice(start, start + 50).map(session => practiceRow(owner, session)),
        { onConflict: 'user_id,id', ignoreDuplicates: true })
    if (error) throw error
  }
  for (let start = 0; start < days.length; start += pageSize) {
    const { error } = await client().from('account_activity_days')
      .upsert(days.slice(start, start + pageSize).map(day => ({ ...day, user_id: owner })),
        { onConflict: 'user_id,source,activity_day', ignoreDuplicates: true })
    if (error) throw error
  }
}
