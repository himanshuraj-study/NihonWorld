import { senseiClip } from './senseiPhrases.ts'
import { useEffect, useRef, useState } from 'react'
import { SenseiSummary } from './SenseiSummary.tsx'
import { LiveSensei } from './LiveSensei.tsx'
import { ConversationPractice } from './ConversationPractice.tsx'
import { Listen, SenseiAudio } from './SenseiAudio.tsx'
import { SenseiPortrait } from './SenseiPortrait.tsx'
import { useStopSenseiAudio } from './useStopSenseiAudio.ts'
import { StudyIcon } from './StudyIcon.tsx'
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
const tools = [
  ['questions', 'Questions', 'Ask', 'Japanese & English'],
  ['conversation', 'Conversations', 'Talk', 'Real-life situations'],
  ['quiz', 'Mini quiz', 'Quiz', 'Hiragana practice'],
  ['voice', 'Speaking', 'Speak', 'Listen and repeat'],
  ['summary', 'Study summary', 'Review', 'What to practise next'],
] as const
export type StudyTool = typeof tools[number][0]
const topicMarks = { vowels: 'あ', kana: 'き', particle: 'を', review: '復' }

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

type TutorProps = {
  owner: string | null; completed: LessonId[]; onClose: () => void
  tool: StudyTool; choose: (tool: StudyTool) => void
}

export function SenseiTutor(props: TutorProps) {
  return <SenseiAudio><StudyRoom {...props} /></SenseiAudio>
}

function StudyRoom({ owner, completed, onClose, tool, choose }: TutorProps) {
  const key = `nihonworld.sensei.history.${owner ?? 'guest'}`
  const [history, setHistory] = useState(() => readHistory(key))
  const [status, setStatus] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const reply = useRef<HTMLElement>(null)
  const workspace = useRef<HTMLDivElement>(null)
  const stopAudio = useStopSenseiAudio()
  const previous = useRef(tool)
  useEffect(() => {
    if (previous.current === tool) return
    previous.current = tool
    stopAudio()
    workspace.current?.focus({ preventScroll: true })
    const top = workspace.current?.getBoundingClientRect().top ?? 0
    if (top < 0 || top > window.innerHeight * .7) workspace.current?.scrollIntoView()
  }, [tool, stopAudio])
  useEffect(() => { heading.current?.focus() }, [])
  useEffect(() => {
    if (status.startsWith('Reply ready.')) reply.current?.focus()
  }, [history, status])

  const { remaining, failed, busy, check } = useSenseiAllowance(owner)
  const blocked = Boolean(owner && (busy || failed || remaining === 0 || remaining === undefined))

  function ask(topic: Topic) {
    stopAudio()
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
    <main className="dashboard sensei-screen">
      <div className="room-top">
        <button onClick={onClose}>← Back to lessons</button>
        <span>{owner ? 'Account practice' : 'Guest practice'}</span>
      </div>
      <header className="sensei-banner">
        <div>
          <p className="eyebrow" lang="ja">先生の教室</p>
          <h1 ref={heading} tabIndex={-1}>Ask Sensei</h1>
          <p>Ask a question or practise a little Japanese.</p>
        </div>
        <SenseiPortrait />
      </header>
      <div className="room-layout">
        <nav className="room-tools" aria-label="Study activities">
          {tools.map(([id, label, short, description]) => <button key={id}
            aria-current={tool === id ? 'page' : undefined} onClick={() => { if (tool !== id) choose(id) }}>
            <StudyIcon name={id} />
            <span><b>{label}</b><small aria-hidden="true">{description}</small><span>{short}</span></span>
            <i aria-hidden="true">›</i>
          </button>)}
        </nav>
        <div className="room-workspace" ref={workspace} tabIndex={-1} role="region" aria-label={tools.find(t => t[0] === tool)?.[1]}>
          {owner && tool !== 'conversation' && tool !== 'summary' && <aside className="room-allowance">
            <strong role="status">{failed ? 'Allowance unavailable' : remaining === undefined ? 'Checking allowance…' :
              `${remaining} of 5 preview requests left`}</strong>
            <details><summary>How it works</summary>
              <p>Live questions, generated quizzes and speaking checks share five requests a day. The limit resets at midnight UTC. Built-in explanations and the vowel quiz are always free.</p>
            </details>
            {failed && <button disabled={busy} onClick={() => void check('status')}>Check again</button>}
          </aside>}
          <div hidden={tool !== 'questions'}>
            {owner && <LiveSensei key={owner} owner={owner} lesson={completed.at(-1)} blocked={blocked} refresh={() => void check('status')} />}
            <section className="room-topics">
              <p className="eyebrow">Free explanations</p>
              <h2>What would you like to know?</h2>
              <p>Pick a question for a Japanese and English explanation.</p>
              <div className="room-questions" role="group" aria-label="Questions for Sensei">
                {topicKeys.map(topic => <button key={topic} aria-pressed={topic === latest} onClick={() => ask(topic)}>
                  <span lang="ja" aria-hidden="true">{topicMarks[topic]}</span>{topics[topic].question}
                  <i aria-hidden="true">→</i></button>)}
              </div>
              {latest && (
                <>
                  <article ref={reply} tabIndex={-1} className="tutor-reply notice" aria-label="Sensei’s reply">
                    <h3>{topics[latest].question}</h3>
                    <div className="tutor-languages">
                      <div><strong>Japanese</strong><p lang="ja">{topics[latest].japanese}</p>
                        <Listen answer={topics[latest].japanese} recording={senseiClip(latest)} /></div>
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
                          <Listen answer={topics[topic].japanese} recording={senseiClip(topic)} />
                          <p>{topics[topic].english}</p>
                        </details>
                      ))}
                    </details>
                  )}
                </>
              )}
              <p role="status">{status === 'Reply ready.' ? '' : status}</p>
              {history.length > 0 && <button className="room-clear" disabled={busy} onClick={clear}>Clear built-in history</button>}
            </section>
          </div>
          {/* Keep the learner’s place, but release the microphone when leaving either speaking activity. */}
          <div hidden={tool !== 'conversation'}><ConversationPractice owner={owner} active={tool === 'conversation'} /></div>
          <div hidden={tool !== 'quiz'}><SenseiQuiz completed={owner ? completed : null} blocked={blocked} request={check} /></div>
          <div hidden={tool !== 'summary'}><SenseiSummary owner={owner} /></div>
          {tool === 'voice' && <SenseiVoice enabled={Boolean(owner)} blocked={blocked} request={check} />}
        </div>
      </div>
    </main>
  )
}
