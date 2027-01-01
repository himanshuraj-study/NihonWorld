import { supabase } from './auth.ts'
import { reviewKey } from './grammarReview.ts'
import { validEntry, type Entry } from './mockNotebook.ts'

const guestKey = 'nihon.guest.mockNotebook.v1'
function guestEntries(): Entry[] {
  const rows = JSON.parse(localStorage.getItem(guestKey) ?? '[]')
  return Array.isArray(rows) ? rows.filter(validEntry) : []
}
export async function readNotebook(owner: string | null): Promise<Entry[]> {
  if (!owner) return guestEntries()
  if (!supabase) throw Error()
  const {data,error} = await supabase.from('mock_notebook').select('lesson,slot,choice,stage,due').eq('user_id',owner)
  if (error) throw error
  return data.filter(validEntry)
}
export async function writeNotebook(owner: string | null, rows: Entry[]) {
  if (!rows.length) return
  if (!owner) {
    const merged = new Map([...guestEntries(), ...rows].map(e => [reviewKey(e),e]))
    localStorage.setItem(guestKey, JSON.stringify([...merged.values()]))
    return
  }
  if (!supabase) throw Error()
  const {error} = await supabase.from('mock_notebook').upsert(rows.map(row => ({ ...row, user_id: owner })))
  if (error) throw error
}
