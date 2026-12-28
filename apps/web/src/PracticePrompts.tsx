import { useState } from 'react'
import { KanaChoices } from './KanaChoices.tsx'
import { usePronunciation } from './usePronunciation.ts'
import { shuffled, type PracticeQuestion, type PracticeSession } from './practice.ts'
import { kanaRecordingPath } from './modifiedKana.ts'

type PromptProps = {
  item: PracticeQuestion
  answer?: string
  onSelect: (value: string) => void
}

export function ListeningPrompt({ item, answer, onSelect }: PromptProps) {
  const audio = usePronunciation(true)
  const [heard, setHeard] = useState(false)
  const particle = item.kana === 'を'
  const recording = particle ? 'o' : item.reading
  return (
    <>
      {particle && <p><span lang="ja">みず ＿ のむ</span> · I drink water. Listen to the missing particle and choose its Romaji chart label.</p>}
      <button className="primary" disabled={!!audio.playing} onClick={() =>
        audio.play(item.kana, kanaRecordingPath(item.kana, recording, import.meta.env.BASE_URL), { onHeard: () => setHeard(true) })
      }>{audio.playing ? 'Playing…' : heard ? 'Replay' : 'Hear kana'}</button>
      {audio.message && <p role="alert">{audio.message}</p>}
      {heard && <KanaChoices options={item.options} answer={answer} correctAnswer={item.reading} onSelect={onSelect} />}
    </>
  )
}

export function TypingPrompt({ item, answer, onSelect }: PromptProps) {
  const [value, setValue] = useState('')
  return (
    <>
      <div className="prompt kana" lang="ja">{item.kana}</div>
      <form className="actions" onSubmit={event => {
        event.preventDefault()
        if (answer === undefined && value.trim()) onSelect(value.trim().toLowerCase())
      }}>
        <input aria-label="Romaji chart label" placeholder="Type Romaji" autoComplete="off"
          spellCheck={false} maxLength={12} disabled={answer !== undefined}
          value={value} onChange={event => setValue(event.target.value)} />
        <button disabled={!value.trim() || answer !== undefined}>Check answer</button>
      </form>
    </>
  )
}

export function Matching({ questions, onFinish }: {
  questions: PracticeQuestion[]
  onFinish: (session: PracticeSession) => void
}) {
  const [choices] = useState(() => shuffled([...new Set(questions.map(item => item.reading))]))
  const [selected, setSelected] = useState<PracticeQuestion>()
  const [attempts, setAttempts] = useState<Record<string, string[]>>({})
  const [message, setMessage] = useState('')
  const matched = questions.filter(item => attempts[item.kana]?.includes(item.reading))

  function pair(reading: string) {
    if (!selected) return
    const { kana } = selected
    const updated = { ...attempts, [kana]: [...(attempts[kana] ?? []), reading] }
    setAttempts(updated)
    if (reading !== selected.reading) {
      setMessage(`${kana} is labeled ${selected.reading}. Try again.`)
      return
    }
    setSelected(undefined)
    setMessage(`${kana} · ${reading} matched!`)
    if (matched.length + 1 === questions.length) {
      onFinish({
        id: crypto.randomUUID(), finishedAt: Date.now(),
        answers: questions.map(({ kana, lessonId, reading }) => ({
          kana, lessonId, expected: reading, submitted: updated[kana][0], attempts: updated[kana],
        })),
      })
    }
  }

  return (
    <>
      <p>Choose a kana, then its Romaji label. {matched.length} of {questions.length} matched.</p>
      <div className="pairs">
        <div>{questions.map(item => (
          <button lang="ja" key={item.kana} disabled={matched.includes(item)} aria-pressed={selected === item}
            onClick={() => { setSelected(item); setMessage('') }}>
            {item.kana}{matched.includes(item) && ' ✓'}
          </button>
        ))}</div>
        <div>{choices.map(reading => {
          const done = questions.every(item => item.reading !== reading || matched.includes(item))
          return <button key={reading} disabled={!selected || done} onClick={() => pair(reading)}>{reading}{done && ' ✓'}</button>
        })}</div>
      </div>
      <p role="status">{message}</p>
    </>
  )
}
