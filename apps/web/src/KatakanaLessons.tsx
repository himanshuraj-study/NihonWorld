import { useEffect, useRef, useState } from 'react'
import { KanaChoices } from './KanaChoices.tsx'
import { lessonIds, lessons, passMark, type LessonId } from './vowels.ts'
import { supabase } from './auth.ts'
import { KanaLessonPath } from './KanaLessonPath.tsx'
import { usePronunciation } from './usePronunciation.ts'
import { StrokeOrder, type StrokeKana } from './StrokeOrder.tsx'
import { StudyDeck } from './StudyDeck.tsx'
import { kanaMark, kanaRecordingPath } from './modifiedKana.ts'
import { toKatakana } from './yoon.ts'
import { rhythmLesson, rhythmRecordingPath } from './kanaRhythm.ts'
import { JumpToRhythmListening, KanaRhythmListening } from './KanaRhythmListening.tsx'

const rows = lessonIds.map(id => ({
  id, label: lessons[id].label,
  cards: rhythmLesson(id)?.katakana.map(card => ({ ...card, recording: card.reading })) ??
    [...lessons[id].cards].map(card => ({
      kana: toKatakana(card.kana), reading: card.reading,
      recording: 'recording' in card ? card.recording : card.reading,
      meaning: undefined,
    })),
}))
const readings = rows.flatMap(row => row.cards.map(card => card.reading))
const loanwords = [
  ['パン', 'pan', 'bread'], ['カメラ', 'kamera', 'camera'],
  ['ケーキ', 'kēki', 'cake'], ['コーヒー', 'kōhī', 'coffee'],
]
const markedWords: Partial<Record<LessonId, readonly (readonly [string, string, string])[]>> = {
  'hiragana-g-row': [['ガム', 'gamu', 'gum'], ['ゲーム', 'gēmu', 'game']],
  'hiragana-z-row': [['ジャム', 'jamu', 'jam'], ['ゼロ', 'zero', 'zero']],
  'hiragana-d-row': [['ドア', 'doa', 'door'], ['ダンス', 'dansu', 'dance']],
  'hiragana-b-row': [['バス', 'basu', 'bus'], ['ベッド', 'beddo', 'bed']],
  'hiragana-p-row': [['パン', 'pan', 'bread'], ['ピアノ', 'piano', 'piano']],
  'hiragana-yoon-basics': [['キャンプ', 'kyanpu', 'camping'], ['シャツ', 'shatsu', 'shirt'], ['ショー', 'shō', 'show']],
  'hiragana-yoon-more': [['チャンス', 'chansu', 'chance'], ['チョコ', 'choko', 'chocolate'], ['ジュース', 'jūsu', 'juice']],
}

export type KatakanaScreen = { rowId: LessonId; quiz: boolean }

export function KatakanaLessons({ owner, screen, onScreen, onHome }: {
  owner: string | null
  screen?: KatakanaScreen
  onScreen: (screen?: KatakanaScreen) => void
  onHome: () => void
}) {
  const path = !screen
  const [romaji, setRomaji] = useState(true)
  const [strokeKana, setStrokeKana] = useState<StrokeKana>()
  const [savedRow, setRowId] = useState<LessonId>(lessonIds[0])
  const [checkpoint, setAnswers] = useState<string[] | null>(null)
  const rowId = screen?.rowId ?? savedRow
  const answers = (path || screen?.quiz) && rowId === savedRow ? checkpoint : null
  const [selected, setSelected] = useState<string>()
  const [previousScreen, rememberScreen] = useState(screen)
  if (screen !== previousScreen) {
    rememberScreen(screen)
    setStrokeKana(undefined)
    setSelected(undefined)
  }
  const [scores, setScores] = useState<Partial<Record<LessonId, number>>>({})
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'failed'>(owner ? 'loading' : 'ready')
  const [attempt, setAttempt] = useState(0)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const row = rows.find(item => item.id === rowId) ?? rows[0]
  const lessonTitle = `Katakana ${row.label}`
  const rhythm = rhythmLesson(row.id)
  const lessonMark = kanaMark(row.cards[0].kana)
  const pronunciation = usePronunciation(!path && answers === null)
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
    const cards = rows.find(item => item.id === rowId)?.cards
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
    } else if (cards && checkpoint?.length === cards.length) {
      const score = Math.round(100 * cards.filter((card, index) => card.reading === checkpoint[index]).length / cards.length)
      setScores(previous => ({ ...previous, [rowId]: Math.max(score, previous[rowId] ?? 0) }))
    }
    setRowId(rowId)
    setAnswers(checkpoint)
    setSelected(undefined)
    setStrokeKana(undefined)
    return true
  }

  useEffect(() => {
    heading.current?.focus()
  }, [path, rowId, answers, loadState])
  useEffect(() => { if (selected !== undefined) next.current?.focus() }, [selected])

  if (loadState !== 'ready') return <main className="welcome study">
    <h1 ref={heading} tabIndex={-1}>Katakana</h1>
    <p role="status">{loadState === 'loading' ? 'Loading your Katakana progress…' : 'Couldn’t load your Katakana progress.'}</p>
    {loadState === 'failed' && <button onClick={() => {
      setLoadState('loading')
      setAttempt(value => value + 1)
    }}>Try again</button>}
    <button onClick={onHome}>Home</button>
  </main>

  const saveStatus = saving || saveError ? <p role="status">{saving ? 'Saving progress…' : 'Couldn’t save progress. Try the same action again.'}</p> : null

  if (path) return <main className="dashboard">
    <header className="library-header"><button onClick={onHome}>← Back to learning</button></header>
    <section className="panorama">
      <p className="chapter">Lesson {String(rows.indexOf(row) + 1).padStart(2, '0')} of {rows.length}</p>
      <h1 ref={heading} tabIndex={-1}>{lessonTitle}</h1>
      <p className="sample" lang="ja">{row.cards.map(card => card.kana).join('　')}</p>
    </section>
    <div className="actions"><button className="primary" onClick={() => onScreen({ rowId, quiz: answers !== null })}>
      {answers?.length === row.cards.length ? 'View last result' : answers ? 'Resume assessment' : 'Open lesson'} →
    </button></div>
    <div className="section-title"><h2>Katakana path</h2><span>{rows.filter(item => completed(item.id)).length} / {rows.length} lessons</span></div>
    <KanaLessonPath label="Katakana lessons" entries={rows.map(item => ({
      id: item.id, label: item.label, kana: item.cards.map(card => card.kana), locked: saving,
      state: completed(item.id) ? 'passed' : item.id === rowId ? 'current' : '',
      status: scores[item.id] !== undefined ? `${completed(item.id) ? '✓ ' : 'Retry · '}${scores[item.id]}%` :
        item.id === rowId ? 'Up next →' : 'Open →',
      open: async () => {
        if (item.id === rowId || await save(item.id, null)) onScreen({ rowId: item.id, quiz: item.id === rowId && answers !== null })
      },
    }))} />
    {saveStatus}
  </main>

  if (answers && question) {
    const options = row.cards.map(card => card.reading)
    if (options.length < 4) options.push(...readings.filter(reading => !options.includes(reading)).slice(0, 4 - options.length))
    const offset = (answers.length * 2 + 1) % options.length
    return <main className="welcome study assessment">
      <p className="eyebrow">Question {answers.length + 1} of {row.cards.length}</p>
      <progress className="level-progress" aria-label="Assessment progress" value={answers.length + 1} max={row.cards.length} />
      <h1 tabIndex={-1} ref={heading}>{rhythm ? 'Read the word' : 'Read the kana'}</h1>
      <p>Choose the reading that matches. The pass mark is {passMark}%.</p>
      <div className="prompt kana" lang="ja">{question.kana}</div>
      <KanaChoices options={[...options.slice(offset), ...options.slice(0, offset)]}
        answer={selected} correctAnswer={question.reading} onSelect={setSelected} />
      {selected !== undefined && <p className="notice study-feedback" data-correct={selected === question.reading} role="status">
        {selected === question.reading ? 'Correct.' : `You chose ${selected}.`} The chart reading is <strong>{question.reading}</strong>.
      </p>}
      <div className="actions">
        <button ref={next} className="primary" disabled={saving || selected === undefined}
          onClick={() => { if (selected !== undefined) void save(row.id, [...answers, selected]) }}>
          {answers.length + 1 === row.cards.length ? 'See results' : 'Next question'}
        </button>
        <button disabled={saving} onClick={() => onScreen({ rowId, quiz: false })}>Back to lesson</button>
        <button disabled={saving} onClick={() => onScreen()}>Katakana path</button>
      </div>
      {saveStatus}
    </main>
  }

  if (answers) {
    const missed = row.cards.filter((card, index) => card.reading !== answers[index])
    const percent = Math.round((row.cards.length - missed.length) * 100 / row.cards.length)
    return <main className="welcome study result">
      <p className="eyebrow">{lessonTitle}</p>
      <h1 tabIndex={-1} ref={heading}>{percent >= passMark ? 'Lesson passed' : 'Keep practising'}</h1>
      <p className="score">{row.cards.length - missed.length} / {row.cards.length} correct · {percent}%</p>
      {owner && <p>{completed(row.id) ? 'Row completed' : 'Score at least 70% to complete this row.'}</p>}
      {missed.length > 0 && <ul className="corrections" aria-label="Missed answers">
        {missed.map(card => <li key={card.kana}><span lang="ja">{card.kana}</span> · {card.reading}</li>)}</ul>}
      <div className="actions">
        <button disabled={saving} onClick={() => void save(row.id, [])}>Try this row again</button>
        <button disabled={saving} onClick={() => onScreen({ rowId, quiz: false })}>Back to lesson</button>
        <button disabled={saving} onClick={() => onScreen()}>Katakana path</button>
      </div>
      {saveStatus}
    </main>
  }

  return <main className={`welcome study lesson${rhythm ? ' rhythm-study' : ''}`}>
    <p className="eyebrow">Katakana · Lesson {rows.indexOf(row) + 1} of {rows.length}</p>
    <h1 tabIndex={-1} ref={heading}>{lessonTitle}</h1>
    {!rhythm && <p>Read each character and listen to its pronunciation.</p>}
    {lessonMark && <p className="notice">Add {lessonMark.name} <span lang="ja">{lessonMark.symbol}</span> to the base kana to change its sound. For example, <span lang="ja">{lessonMark.base} → {row.cards[0].kana}</span>.</p>}
    {rhythm ? <aside className="rhythm-note">
      <p>{rhythm.note.katakana}</p>
      <JumpToRhythmListening />
    </aside> :
      row.cards[0].kana.length > 1 && <p className="notice">Small <span lang="ja">ャ・ュ・ョ</span> join the kana before them into one beat. Compare <span lang="ja">キヤ</span> (ki · ya, two beats) with <span lang="ja">キャ</span> (kya, one beat).</p>}
    {row.id === 'hiragana-d-row' && <p><span lang="ja">ヂ／ジ</span> share the reading <strong>ji</strong>, and <span lang="ja">ヅ／ズ</span> share <strong>zu</strong> in standard Japanese.</p>}
    <button className="romaji" aria-controls="kana-cards" onClick={() => setRomaji(value => !value)}>
      {romaji ? 'Hide Romaji' : 'Show Romaji'}
    </button>
    <StudyDeck key={row.id} id="kana-cards" className="kana-grid" label={lessonTitle} stroke={strokeKana}
      labels={row.cards.map(card => card.kana)} onMove={() => { pronunciation.stop(); setStrokeKana(undefined) }}>
      {row.cards.map(card => <li key={card.kana} className="kana-card">
        <strong className="kana" lang="ja">{card.kana}</strong>
        {romaji && <strong className="reading-hint">{card.reading}</strong>}
        {card.meaning && <span>{card.meaning}</span>}
        <div className="audio-actions"><button aria-label={`Hear ${rhythm ? 'word' : 'kana'} ${card.kana}`} onClick={() =>
          pronunciation.play(card.kana, rhythm
            ? rhythmRecordingPath(card.kana, import.meta.env.BASE_URL)
            : kanaRecordingPath(card.kana, card.recording, import.meta.env.BASE_URL))}>
          {rhythm ? 'Hear word' : 'Hear kana'}{!pronunciation.source && pronunciation.playing === card.kana && <span aria-hidden="true"> ♪</span>}
        </button>
          {card.kana.length === 1 && <button aria-label={`Stroke order for ${card.kana}`}
            aria-pressed={strokeKana === card.kana}
            aria-controls={strokeKana === card.kana ? 'stroke-order' : undefined}
            onClick={() => setStrokeKana(card.kana as StrokeKana)}>Stroke order</button>}
        </div>
      </li>)}
    </StudyDeck>
    {row.id === 'hiragana-final-kana' && <p><span lang="ja">ヲ</span> is usually pronounced “o” in modern Japanese. The chart uses “wo” to distinguish it from <span lang="ja">オ</span>.</p>}
    {!pronunciation.source && pronunciation.message && <p className="notice" role="status">{pronunciation.message}</p>}
    {rhythm && <KanaRhythmListening key={row.id} pairs={rhythm.listening.katakana} pronunciation={pronunciation} />}
    {strokeKana && <StrokeOrder key={strokeKana} kana={strokeKana} />}
    <div className="actions">
      {checkpoint && rowId === savedRow && <button disabled={saving} onClick={() => onScreen({ rowId, quiz: true })}>
        {checkpoint.length === row.cards.length ? 'View last result' : 'Resume assessment'}
      </button>}
      <button className="primary" disabled={saving} onClick={async () => {
        if (await save(row.id, [])) onScreen({ rowId, quiz: true })
      }}>Start assessment</button>
      <button onClick={() => onScreen()}>Katakana path</button>
      <button onClick={onHome}>Home</button>
    </div>
    {saveStatus}
    {!rhythm && <>
      <h3>Try common loanwords</h3>
      <p>The mark <span lang="ja">ー</span> lengthens the vowel before it. In <span lang="ja">ケーキ</span>, the first e sound is held longer.</p>
      <ul className="library-grid word-list">
        {(markedWords[row.id] ?? loanwords).map(([word, reading, meaning]) => <li key={word} className="library-card">
          <strong lang="ja">{word}</strong><span>{reading} · {meaning}</span>
        </li>)}
      </ul>
    </>}
  </main>
}
