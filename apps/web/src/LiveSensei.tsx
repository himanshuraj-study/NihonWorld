import { useEffect, useRef, useState } from 'react'
import { supabase } from './auth.ts'
import { Listen } from './SenseiAudio.tsx'
import { lessons, type LessonId } from './vowels.ts'

type Turn = { question: string; answer: string }

function readChat(key: string): Turn[] {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) ?? '[]')
    if (Array.isArray(saved)) return saved.filter(turn =>
      typeof turn?.question === 'string' && typeof turn.answer === 'string').slice(-5)
  } catch { /* Private browsing may disable storage. */ }
  return []
}

export function LiveSensei({ owner, blocked, refresh, lesson }: {
  owner: string; blocked: boolean; refresh: () => void; lesson?: LessonId
}) {
  const [enabled, setEnabled] = useState(false)
  const [question, setQuestion] = useState('')
  const [pending, setPending] = useState(false)
  const key = 'nihonworld.live-chat.' + owner
  const [chat, setChat] = useState(() => readChat(key))
  const [share, setShare] = useState(false)
  const [storageError, setStorageError] = useState(false)
  const input = useRef<HTMLTextAreaElement>(null)
  const latest = chat.at(-1)
  const [error, setError] = useState(false)
  useEffect(() => {
    let active = true
    async function checkAccess() {
      try {
        const result = await supabase?.functions.invoke('sensei', { body: { action: 'status' } })
        if (active && result?.data?.enabled === true) setEnabled(true)
      } catch { /* Built-in topics remain available offline. */ }
    }
    void checkAccess()
    return () => { active = false }
  }, [])

  if (!enabled) return null
  const kana = lesson ? lessons[lesson].cards.map(card => card.kana).join(' ') : 'あ い う え お'
  function save(turns: Turn[]) {
    setChat(turns)
    try {
      if (turns.length) sessionStorage.setItem(key, JSON.stringify(turns))
      else sessionStorage.removeItem(key)
      setStorageError(false)
    } catch { setStorageError(true) }
  }
  function edit(text: string, follow = false) {
    setQuestion(text)
    setShare(follow)
    setError(false)
    input.current?.focus()
  }
  async function ask() {
    if (pending || blocked || !question.trim()) return
    setPending(true)
    setError(false)
    const prompt = question.trim()
    try {
      const result = await supabase?.functions.invoke('sensei', {
        body: { action: 'ask', question: prompt, consent: true,
          ...(share && latest ? { previous: latest, sharePrevious: true } : {}) },
      })
      if (typeof result?.data?.answer !== 'string') throw new Error()
      save([...chat, { question: prompt, answer: result.data.answer }].slice(-5))
      setQuestion('')
      setShare(false)
    } catch {
      setError(true)
    } finally {
      refresh()
      setPending(false)
    }
  }

  return <section className="notice tutor-reply sensei-chat" aria-labelledby="live-title">
    <p className="eyebrow">Private pilot · India · 18+</p>
    <h2 id="live-title">Ask Gemini Sensei</h2>
    {chat.length > 1 && <details>
      <summary>Earlier in this tab ({chat.length - 1})</summary>
      {chat.slice(0, -1).map((turn, i) => <Exchange key={i} turn={turn} />)}
    </details>}
    <div aria-live="polite">
      {latest && <Exchange turn={latest} />}
      {pending && <p className="sensei-thinking">Sensei is thinking…</p>}
      {error && <p>Gemini couldn’t answer. Your question is still here. Try a free explanation below.</p>}
      {storageError && <p>Couldn’t update this tab’s saved chat.</p>}
    </div>
    {latest && latest.answer.length <= 4000 && <div className="actions">
      <button disabled={pending} onClick={() => edit('Explain that more simply.', true)}>Simplify</button>
      <button disabled={pending} onClick={() => edit('Show me another example.', true)}>Another example</button>
      <button disabled={pending} onClick={() => edit('Quiz me on that.', true)}>Quiz me</button>
    </div>}
    {!latest && <div className="actions">
      <button disabled={pending} onClick={() => edit('When do I use は instead of が?')}>Grammar</button>
      <button disabled={pending} onClick={() => edit('How do I say “Where is the station?” politely?')}>Translate</button>
      <button disabled={pending} onClick={() => edit('Why is 水を飲みます correct instead of 水が飲みます here? I mean “I drink water.”')}>Explain a mistake</button>
      <button disabled={pending} onClick={() => edit('Give me a reading exercise using ' + kana)}>Practise my kana</button>
    </div>}
    {latest && latest.answer.length <= 4000 && <label className="share-turn">
      <input type="checkbox" checked={share} disabled={pending} onChange={e => setShare(e.target.checked)} />
      Include the last question and answer for a follow-up
    </label>}
    <label>Your Japanese question
      <textarea ref={input} rows={3} maxLength={500} value={question} disabled={pending}
        placeholder={share ? 'Ask about the last answer…' : 'Ask a new question…'}
        onChange={event => { setQuestion(event.target.value); setError(false) }} aria-describedby="gemini-privacy" />
    </label>
    <p id="gemini-privacy">{share ? 'Sends this question and the last exchange.' : 'Sends only this question.'} Google may review messages to improve its products. Omit personal information. Each attempt costs one request, even on failure.</p>
    <div className="actions">
      <button className="primary" disabled={blocked || pending || !question.trim()} onClick={ask}>
        {pending ? 'Asking…' : share ? 'Send follow-up to Gemini' : 'Send to Gemini'}
      </button>
      <button disabled={pending || (!question && !latest)} onClick={() => { save([]); edit('') }}>Clear chat</button>
    </div>
    <small>Last five exchanges saved in this tab only. AI can make mistakes.</small>
  </section>
}

function Exchange({ turn }: { turn: Turn }) {
  return <article className="sensei-turn">
    <p><strong>You</strong>{turn.question}</p>
    <p><strong>Sensei</strong>{turn.answer.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
      i % 2 ? <b key={i}>{part.slice(2, -2)}</b> : part)}</p>
    <Listen answer={turn.answer} />
  </article>
}
