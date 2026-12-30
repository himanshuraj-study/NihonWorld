import { useEffect, useRef, useState } from 'react'
import { SenseiSummary } from './SenseiSummary.tsx'
import { LiveSensei } from './LiveSensei.tsx'
import { ConversationPractice } from './ConversationPractice.tsx'
import { Listen, SenseiAudio } from './SenseiAudio.tsx'
import { SenseiPortrait } from './SenseiPortrait.tsx'
import './sensei.css'
import { SenseiVoice } from './SenseiVoice.tsx'
import { SenseiQuiz } from './SenseiQuiz.tsx'
import { useSenseiAllowance } from './useSenseiAllowance.ts'
import type { LessonId } from './vowels.ts'

const topics = {
  vowels: {
    question: 'How do I say the five vowels?',
    japanese: 'ひらがなの母音は、あ・い・う・え・おです。ゆっくり一つずつ言ってみましょう。',
    english: 'The five Hiragana vowels are あ (a), い (i), う (u), え (e) and お (o). Say each one slowly. Keep the sound steady, especially お, which is a single vowel.',
  },
  kana: {
    question: 'How can I tell さ and き apart?',
    japanese: '「さ」は上に横線が一本、「き」は二本あります。',
    english: 'Look at the top of each character. さ (sa) has one horizontal line and き (ki) has two. Try looking away and drawing both from memory.',
  },
  particle: {
    question: 'Why does を sound like お?',
    japanese: '「を」は助詞で、ふつう「お」と同じ音で読みます。たとえば、「みずをのむ」です。',
    english: 'を is listed as wo on the kana chart, but as a particle it is usually pronounced like お (o). In みずをのむ, “I drink water,” を marks water as the thing being drunk.',
  },
  review: {
    question: 'What should I do when I forget a kana?',
    japanese: '答えを見たら、もう一度かくして、思い出してみましょう。',
    english: 'Look at the answer, cover it, then try recalling it again. Mix the tricky kana with ones you know so you practise telling them apart.',
  },
} satisfies Record<string, { question: string; japanese: string; english: string }>

type Topic = keyof typeof topics
const topicKeys = Object.keys(topics) as Topic[]
const historyLimit = 12

function readHistory(key: string): Topic[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
    if (Array.isArray(saved)) {
      return saved.filter((entry): entry is Topic => typeof entry === 'string' && Object.hasOwn(topics, entry))
        .slice(-historyLimit)
    }
  } catch {
    // The tutor can still run with an empty history.
  }
  return []
}

export function SenseiTutor({ owner, completed, onClose }: { owner: string | null; completed: LessonId[]; onClose: () => void }) {
  const key = `nihonworld.sensei.history.${owner ?? 'guest'}`
  const [history, setHistory] = useState(() => readHistory(key))
  const [status, setStatus] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const reply = useRef<HTMLElement>(null)
  useEffect(() => { heading.current?.focus() }, [])
  useEffect(() => {
    if (status.startsWith('Reply ready.')) reply.current?.focus()
  }, [history, status])

  const { remaining, failed, busy, check } = useSenseiAllowance(owner)
  const blocked = Boolean(owner && (busy || failed || remaining === 0 || remaining === undefined))

  function ask(topic: Topic) {
    const updated = [...history, topic].slice(-historyLimit)
    setHistory(updated)
    try {
      localStorage.setItem(key, JSON.stringify(updated))
      setStatus('Reply ready.')
    } catch {
      setStatus('Reply ready. This browser couldn’t save the conversation.')
    }
  }

  function clear() {
    try {
      localStorage.removeItem(key)
      setHistory([])
      setStatus('Conversation cleared.')
      heading.current?.focus()
    } catch {
      setStatus('Couldn’t clear the saved conversation. Try again.')
    }
  }

  const latest = history.at(-1)
  return (
    <SenseiAudio><main className="welcome sensei-screen">
      <header className="sensei-banner">
        <div>
          <p className="eyebrow">Japanese study room</p>
          <h1 ref={heading} tabIndex={-1}>Ask Sensei</h1>
        </div>
        <SenseiPortrait />
      </header>
      <ConversationPractice key={owner ?? 'guest'} owner={owner} />
      {owner && <aside className="notice">
        <strong role="status">{failed ? 'Allowance unavailable' : remaining === undefined ? 'Checking allowance…' :
          `${remaining} of 5 preview requests left · Resets at midnight UTC`}</strong>
        <p>Live questions, generated quizzes and speaking checks share this limit. Built-in explanations are free.</p>
        {(failed || remaining === 0) && <p>Use the free quiz below or return to lessons.</p>}
        {failed && <button disabled={busy} onClick={() => void check('status')}>Check again</button>}
      </aside>}
      {owner && <LiveSensei key={owner} owner={owner} lesson={completed.at(-1)} blocked={blocked} refresh={() => void check('status')} />}
      <h2>Free explanations</h2>
      <p>Choose a question to see an explanation in Japanese and English.</p>
      <div className="actions" role="group" aria-label="Questions for Sensei">
        {topicKeys.map(topic => <button key={topic} onClick={() => ask(topic)}>{topics[topic].question}</button>)}
      </div>
      {latest && (
        <>
          <article ref={reply} tabIndex={-1} className="tutor-reply notice" aria-label="Sensei’s reply">
            <h2>{topics[latest].question}</h2>
            <div className="tutor-languages">
              <div><strong>Japanese</strong><p lang="ja">{topics[latest].japanese}</p>
                <Listen answer={topics[latest].japanese} /></div>
              <div><strong>English</strong><p lang="en">{topics[latest].english}</p></div>
            </div>
          </article>
          {history.length > 1 && (
            <details className="notice">
              <summary>Previous questions on this device</summary>
              {history.slice(0, -1).reverse().map((topic, index) => (
                <details key={`${index}-${topic}`}>
                  <summary>{topics[topic].question}</summary>
                  <p lang="ja">{topics[topic].japanese}</p>
                  <Listen answer={topics[topic].japanese} />
                  <p>{topics[topic].english}</p>
                </details>
              ))}
            </details>
          )}
        </>
      )}
      <SenseiQuiz completed={owner ? completed : null} blocked={blocked} request={check} />
      <SenseiSummary owner={owner} />
      <SenseiVoice enabled={Boolean(owner)} blocked={blocked} request={check} />
      <p role="status">{status === 'Reply ready.' ? '' : status}</p>
      <div className="actions">
        <button onClick={onClose}>Back to lessons</button>
        {history.length > 0 && <button disabled={busy} onClick={clear}>Clear built-in history</button>}
      </div>
    </main></SenseiAudio>
  )
}
