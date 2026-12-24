import { useEffect, useRef, useState } from 'react'
import { KanaChoices } from './KanaChoices.tsx'
import { lessonIds, lessons, type LessonId } from './vowels.ts'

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

export function KatakanaLessons() {
  const [rowId, setRowId] = useState<LessonId>(lessonIds[0])
  const [answers, setAnswers] = useState<string[] | null>(null)
  const [selected, setSelected] = useState<string>()
  const heading = useRef<HTMLHeadingElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const row = rows.find(item => item.id === rowId) ?? rows[0]
  const question = answers && row.cards[answers.length]

  useEffect(() => {
    if (answers) heading.current?.focus()
  }, [answers])
  useEffect(() => { if (selected !== undefined) next.current?.focus() }, [selected])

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
        <button ref={next} className="primary" onClick={() => {
          setAnswers([...answers, selected])
          setSelected(undefined)
        }}>{answers.length + 1 === row.cards.length ? 'See results' : 'Next question'}</button>
      </>}
      <button onClick={() => setAnswers(null)}>Back to study cards</button>
    </section>
  }

  if (answers) {
    const missed = row.cards.filter((card, index) => card.reading !== answers[index])
    return <section className="library-section library-card">
      <h2 tabIndex={-1} ref={heading}>Practice complete</h2>
      <p>{row.cards.length - missed.length} of {row.cards.length} correct</p>
      {missed.length > 0 && <p>Review {missed.map(card => <span key={card.kana}> · <span lang="ja">{card.kana}</span> {card.reading}</span>)}</p>}
      <div className="actions">
        <button onClick={() => setAnswers([])}>Try this row again</button>
        <button onClick={() => setAnswers(null)}>Back to study cards</button>
      </div>
    </section>
  }

  return <section className="library-section" aria-labelledby="katakana-cards">
    <h2 id="katakana-cards">Basic Katakana</h2>
    <p>Study the 46 basic characters one row at a time, then practise their readings.</p>
    <label className="library-search">Katakana row
      <select value={row.id} onChange={event => setRowId(event.target.value as LessonId)}>
        {rows.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
      </select>
    </label>
    <ul className="library-grid word-list">
      {row.cards.map(card => <li key={card.kana} className="library-card">
        <strong className="kanji-character" lang="ja">{card.kana}</strong><span>{card.reading}</span>
      </li>)}
    </ul>
    {row.id === 'hiragana-final-kana' && <p><span lang="ja">ヲ</span> is usually pronounced “o” in modern Japanese. The chart uses “wo” to distinguish it from <span lang="ja">オ</span>.</p>}
    <button className="primary" onClick={() => setAnswers([])}>Practise {row.label}</button>
    <h3>Try common loanwords</h3>
    <p>The mark <span lang="ja">ー</span> lengthens the vowel before it. In <span lang="ja">ケーキ</span>, the first e sound is held longer.</p>
    <ul className="library-grid word-list">
      {loanwords.map(([word, reading, meaning]) => <li key={word} className="library-card">
        <strong lang="ja">{word}</strong><span>{reading} · {meaning}</span>
      </li>)}
    </ul>
  </section>
}
