import { supabase } from './auth.ts'
import { grammar, grammarPath, grammarScore, type GrammarAttempt } from './grammar.ts'
import { passMark } from './vowels.ts'

const prefix = 'nihonworld.guest.grammar.'

export async function loadGrammar(owner?: string | null) {
  if (!owner) return grammarPath(grammar.map(item => {
    const raw = localStorage.getItem(prefix + item.id)
    try { return raw && JSON.parse(raw) } catch { return null }
  }))
  if (!supabase) throw new Error('Account unavailable')
  const { data, error } = await supabase.from('grammar_progress')
    .select('lesson, answers, activity_day').eq('user_id', owner)
  if (error) throw error
  return grammarPath(data)
}

export async function saveGrammar(owner: string | null, attempt: GrammarAttempt) {
  if (owner) {
    if (!supabase) throw new Error('Account unavailable')
    const { error } = await supabase.rpc('save_grammar_attempt', {
      owner, lesson_id: attempt.lesson, responses: attempt.answers, study_day: attempt.activity_day,
    })
    if (error) throw error
    return
  }
  const rows = await loadGrammar(null)
  const previous = rows.find(row => row.lesson === attempt.lesson)
  if (previous && grammarScore(previous) >= grammarScore(attempt)) return
  if (!grammarPath([...rows, attempt]).includes(attempt)) throw new Error('Invalid attempt')
  const day = previous && grammarScore(previous) >= passMark ? previous.activity_day : attempt.activity_day
  localStorage.setItem(prefix + attempt.lesson, JSON.stringify({ ...attempt, activity_day: day }))
}
