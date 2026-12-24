import { useEffect, useRef, useState } from 'react'
import { KanaChoices } from './KanaChoices.tsx'
import { lessonIds, lessons, passMark, type LessonId } from './vowels.ts'
import { supabase } from './auth.ts'

const rows = lessonIds.map(id => ({
  id, label: lessons[id].label,
  cards: [...lessons[id].cards].map(({ kana, reading }) => ({
    kana: String.fromCodePoint(kana.codePointAt(0)! + 0x60), reading,
  })),
}))
const readings = rows.flatMap(row => row.cards.map(card => card.reading))
const loanwords = [
  ['パン', 'pan', 'bread'], ['カメラ', 'kamera', 'camera'],
  ['ケーキ', 'kēki', 'cake'], ['コーヒー', 'kōhī', 'coffee'],
]

export function KatakanaLessons({ owner }: { owner: string | null }) {
  const [rowId, setRowId] = useState<LessonId>(lessonIds[0])
  const [answers, setAnswers] = useState<string[] | null>(null)
  const [selected, setSelected] = useState<string>()
  const [scores, setScores] = useState<Partial<Record<LessonId, number>>>({})
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'failed'>(owner ? 'loading' : 'ready')
  const [attempt, setAttempt] = useState(0)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const row = rows.find(item => item.id === rowId) ?? rows[0]
  const question = answers && row.cards[answers.length]
  const completed = (id: LessonId) => (scores[id] ?? 0) >= passMark

  useEffect(() => {
    if (!owner) return
    let active = true
    const load = async () => {
      try {
        if (!supabase) throw new Error('Katakana progress unavailable.')
        const { data, error } = await supabase.from('katakana_progress')
          .select('row_id, answers, best_scores').eq('player', owner).maybeSingle()
        if (error) throw error
        if (!active) return
        if (data && lessonIds.includes(data.row_id)) {
          setRowId(data.row_id)
          setAnswers(data.answers)
          setScores(data.best_scores)
        }
        setLoadState('ready')
      } catch {
        if (active) setLoadState('failed')
      }
    }
    void load()
    return () => { active = false }
  }, [owner, attempt])

  async function save(rowId: LessonId, checkpoint: string[] | null) {
    if (saving) return
    setSaveError(false)
    if (owner) {
      setSaving(true)
      try {
        if (!supabase) throw new Error('Katakana progress unavailable.')
        const { data, error } = await supabase.rpc('save_katakana_progress', { target_row: rowId, submitted: checkpoint })
        if (error) throw error
        setScores(data)
      } catch {
        setSaveError(true)
        return
      } finally {
        setSaving(false)
      }
    }
    setRowId(rowId)
    setAnswers(checkpoint)
    setSelected(undefined)
  }

  useEffect(() => {
    if (answers) heading.current?.focus()
  }, [answers])
  useEffect(() => { if (selected !== undefined) next.current?.focus() }, [selected])

  if (loadState !== 'ready') return <section className="library-section">
    <p role="status">{loadState === 'loading' ? 'Loading your Katakana progress…' : 'Couldn’t load your Katakana progress.'}</p>
    {loadState === 'failed' && <button onClick={() => {
      setLoadState('loading')
      setAttempt(value => value + 1)
    }}>Try again</button>}
  </section>

  const saveStatus = saving || saveError ? <p role="status">{saving ? 'Saving progress…' : 'Couldn’t save progress. Try the same action again.'}</p> : null

  if (answers && question) {
    const options = row.cards.map(card => card.reading)
    if (options.length < 4) options.push(...readings.filter(reading => !options.includes(reading)).slice(0, 4 - options.length))
    const offset = (answers.length * 2 + 1) % options.length
    return <section className="library-section library-card kanji-practice">
      <p>Question {answers.length + 1} of {row.cards.length}</p>
      <h2 tabIndex={-1} ref={heading}>Choose the reading for <span lang="ja">{question.kana}</span></h2>
      <KanaChoices options={[...options.slice(offset), ...options.slice(0, offset)]}
        answer={selected} correctAnswer={question.reading} onSelect={setSelected} />
      {selected !== undefined && <>
        <p role="status">{selected === question.reading ? 'Correct.' : 'The correct reading is'} <strong>{question.reading}</strong>.</p>
        <button ref={next} className="primary" disabled={saving} onClick={() => void save(row.id, [...answers, selected])}>
          {answers.length + 1 === row.cards.length ? 'See results' : 'Next question'}
        </button>
      </>}
      <button disabled={saving} onClick={() => void save(row.id, null)}>Back to study cards</button>
      {saveStatus}
    </section>
  }

  if (answers) {
    const missed = row.cards.filter((card, index) => card.reading !== answers[index])
    return <section className="library-section library-card">
      <h2 tabIndex={-1} ref={heading}>Practice complete</h2>
      <p>{row.cards.length - missed.length} of {row.cards.length} correct</p>
      {owner && <p>{completed(row.id) ? 'Row completed' : 'Score at least 70% to complete this row.'}</p>}
      {missed.length > 0 && <p>Review {missed.map(card => <span key={card.kana}> · <span lang="ja">{card.kana}</span> {card.reading}</span>)}</p>}
      <div className="actions">
        <button disabled={saving} onClick={() => void save(row.id, [])}>Try this row again</button>
        <button disabled={saving} onClick={() => void save(row.id, null)}>Back to study cards</button>
      </div>
      {saveStatus}
    </section>
  }

  return <section className="library-section" aria-labelledby="katakana-cards">
    <h2 id="katakana-cards">Basic Katakana</h2>
    <p>Study the 46 basic characters one row at a time, then practise their readings.</p>
    {owner && <p>{rows.filter(item => completed(item.id)).length} of {rows.length} rows completed</p>}
    <label className="library-search">Katakana row
      <select value={row.id} disabled={saving} onChange={event => void save(event.target.value as LessonId, null)}>
        {rows.map(item => <option key={item.id} value={item.id}>
          {item.label}{completed(item.id) ? ' · Completed' : ''}
        </option>)}
      </select>
    </label>
    <ul className="library-grid word-list">
      {row.cards.map(card => <li key={card.kana} className="library-card">
        <strong className="kanji-character" lang="ja">{card.kana}</strong><span>{card.reading}</span>
      </li>)}
    </ul>
    {row.id === 'hiragana-final-kana' && <p><span lang="ja">ヲ</span> is usually pronounced “o” in modern Japanese. The chart uses “wo” to distinguish it from <span lang="ja">オ</span>.</p>}
    <button className="primary" disabled={saving} onClick={() => void save(row.id, [])}>Practise {row.label}</button>
    {saveStatus}
    <h3>Try common loanwords</h3>
    <p>The mark <span lang="ja">ー</span> lengthens the vowel before it. In <span lang="ja">ケーキ</span>, the first e sound is held longer.</p>
    <ul className="library-grid word-list">
      {loanwords.map(([word, reading, meaning]) => <li key={word} className="library-card">
        <strong lang="ja">{word}</strong><span>{reading} · {meaning}</span>
      </li>)}
    </ul>
  </section>
}
