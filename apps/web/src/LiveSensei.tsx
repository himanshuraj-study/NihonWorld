import { useEffect, useState } from 'react'
import { supabase } from './auth.ts'
import { lessons, type LessonId } from './vowels.ts'

export function LiveSensei({ blocked, refresh, lesson }: {
  blocked: boolean; refresh: () => void; lesson?: LessonId
}) {
  const [enabled, setEnabled] = useState(false)
  const [question, setQuestion] = useState('')
  const [pending, setPending] = useState(false)
  const [reply, setReply] = useState('')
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
  function edit(text: string) {
    setQuestion(text)
    setReply('')
    setError(false)
  }
  async function ask() {
    if (pending || blocked || !question.trim()) return
    setPending(true)
    setError(false)
    setReply('')
    try {
      const result = await supabase?.functions.invoke('sensei', {
        body: { action: 'ask', question: question.trim(), consent: true },
      })
      if (typeof result?.data?.answer !== 'string') throw new Error()
      setReply(result.data.answer)
    } catch {
      setError(true)
    } finally {
      refresh()
      setPending(false)
    }
  }

  return <section className="notice tutor-reply" aria-labelledby="live-title">
    <p className="eyebrow">Private pilot · India · 18+</p>
    <h2 id="live-title">Ask Gemini Sensei</h2>
    <div className="actions">
      <button disabled={pending} onClick={() => edit('When do I use は instead of が?')}>Grammar</button>
      <button disabled={pending} onClick={() => edit('How do I say “Where is the station?” politely?')}>Translate</button>
      <button disabled={pending} onClick={() => edit('Why is 水を飲みます correct instead of 水が飲みます here? I mean “I drink water.”')}>Explain a mistake</button>
      <button disabled={pending} onClick={() => edit('Give me a reading exercise using ' + kana)}>Practise my kana</button>
    </div>
    <label>Your Japanese question
      <textarea rows={3} maxLength={500} value={question} disabled={pending}
        style={{ display: 'block', width: '100%', resize: 'vertical', font: 'inherit', padding: '0.75rem', borderRadius: '0.75rem' }}
        onChange={event => edit(event.target.value)} aria-describedby="gemini-privacy" />
    </label>
    <p id="gemini-privacy">Send only this question to Google Gemini. Google may review and use it to improve its products. Leave out personal information. Each attempt uses one request, even if Gemini fails.</p>
    <div className="actions">
      <button className="primary" disabled={blocked || pending || !question.trim()} onClick={ask}>
        {pending ? 'Asking…' : 'Send to Gemini'}
      </button>
      <button disabled={pending || !question} onClick={() => edit('')}>Clear</button>
    </div>
    <div role="status">
      {error && <p>Gemini couldn’t answer. Try a free explanation below.</p>}
      {reply && <><p style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{reply}</p><small>AI answers can contain mistakes.</small></>}
    </div>
  </section>
}
