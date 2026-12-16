import { useEffect, useRef, useState } from 'react'
import type { RequestPreview } from './useSenseiAllowance.ts'

type Recognition = EventTarget & {
  lang: string
  processLocally: boolean
  start: () => void
  stop: () => void
  abort: () => void
}

type RecognitionWindow = Window & {
  SpeechRecognition?: new () => Recognition
  webkitSpeechRecognition?: new () => Recognition
}

const phrases = [
  { target: 'おはようございます', english: 'Good morning', example: 'おはようございます。' },
  { target: 'みずをのみます', english: 'I drink water', example: '水を飲みます。' },
  { target: 'えきはどこですか', english: 'Where is the station?', example: '駅はどこですか？' },
]

function localRecognition() {
  if (!window.isSecureContext) return null
  const browser = window as RecognitionWindow
  const Constructor = browser.SpeechRecognition ?? browser.webkitSpeechRecognition
  if (!Constructor || !('processLocally' in Constructor.prototype)) return null
  return Constructor
}

export function SenseiVoice({ enabled, blocked, request }: {
  enabled: boolean; blocked: boolean; request: RequestPreview
}) {
  const [checked, setChecked] = useState('')
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState<'idle' | 'starting' | 'listening' | 'stopping'>('idle')
  const [transcript, setTranscript] = useState('')
  const [typed, setTyped] = useState('')
  const [status, setStatus] = useState('')
  const [hasExample, setHasExample] = useState(false)
  const active = useRef<Recognition | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const phrase = phrases[index]
  const supported = enabled && Boolean(localRecognition())

  useEffect(() => {
    function releaseMicrophone() {
      const recognition = active.current
      active.current = null
      window.clearTimeout(timer.current)
      recognition?.abort()
    }
    function onVisibilityChange() {
      if (!document.hidden || !active.current) return
      releaseMicrophone()
      setPhase('idle')
      setStatus('Microphone stopped when you left this tab.')
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange)
      releaseMicrophone()
    }
  }, [])

  function start() {
    setChecked('')
    const Constructor = localRecognition()
    if (!enabled || !Constructor || active.current) return
    const recognition = new Constructor()
    recognition.lang = 'ja-JP'
    recognition.processLocally = true
    if (!recognition.processLocally) {
      setStatus('On-device recognition is unavailable. You can type your answer below.')
      return
    }
    active.current = recognition
    setTranscript('')
    setStatus('')
    setPhase('starting')
    let heard = false

    function finish() {
      active.current = null
      window.clearTimeout(timer.current)
      setPhase('idle')
    }

    recognition.addEventListener('start', () => {
      if (active.current === recognition) setPhase('listening')
    })
    recognition.addEventListener('result', event => {
      if (active.current !== recognition) return
      const result = event as Event & { results: ArrayLike<ArrayLike<{ transcript: string }>> }
      const text = result.results[0]?.[0]?.transcript.trim()
      if (text) {
        heard = true
        setTranscript(text)
      }
    })
    recognition.addEventListener('error', event => {
      if (active.current !== recognition) return
      const { error } = event as Event & { error?: string }
      if (error === 'language-not-supported') {
        setStatus('On-device Japanese recognition is unavailable. Type your answer below.')
      } else if (error === 'not-allowed' || error === 'service-not-allowed') {
        setStatus('Microphone access is blocked. Type your answer below.')
      } else {
        setStatus('Speech couldn’t be recognized. Try again or type your answer below.')
      }
      finish()
    })
    recognition.addEventListener('end', () => {
      if (active.current !== recognition) return
      if (!heard) setStatus('No speech was recognized. Try again or type your answer below.')
      finish()
    })
    try {
      recognition.start()
      timer.current = window.setTimeout(() => {
        if (active.current !== recognition) return
        finish()
        recognition.abort()
        setStatus('The microphone timed out. Try again or type your answer below.')
      }, 20000)
    } catch {
      finish()
      setStatus('The microphone couldn’t start. Type your answer below.')
    }
  }

  function stop() {
    const recognition = active.current
    if (!recognition) return
    if (phase === 'starting') {
      active.current = null
      window.clearTimeout(timer.current)
      recognition.abort()
      setPhase('idle')
      return
    }
    setPhase('stopping')
    try {
      recognition.stop()
    } catch {
      active.current = null
      window.clearTimeout(timer.current)
      recognition.abort()
      setPhase('idle')
      setStatus('The microphone stopped before a result was ready. Try again or type your answer below.')
    }
  }

  return (
    <section className="notice tutor-reply" aria-labelledby="sensei-speaking">
      <h2 id="sensei-speaking">Speaking practice</h2>
      <label>Target phrase <select value={index} disabled={phase !== 'idle'} onChange={event => {
        setIndex(Number(event.target.value))
        setChecked('')
        setTranscript('')
        setTyped('')
        setStatus('')
        setHasExample(false)
      }}>
        {phrases.map(({ english }, i) => <option key={english} value={i}>{english}</option>)}
      </select></label>
      <div className="tutor-languages">
        <div><strong>Target</strong><p lang="ja">{phrase.target}</p></div>
        {(transcript || hasExample) && (
          <div><strong>{hasExample ? 'Example transcript' : 'Recognized text'}</strong>
            <p lang="ja">{hasExample ? phrase.example : transcript}</p>
          </div>
        )}
      </div>
      {enabled ? (
        <>
          {supported ? (
            <div className="actions">
              <button onClick={phase === 'idle' ? start : stop} disabled={phase === 'stopping'}>
                {phase === 'idle' ? 'Start microphone' : phase === 'starting' ? 'Cancel microphone' :
                  phase === 'listening' ? 'Stop microphone' : 'Finishing…'}
              </button>
            </div>
          ) : <p>On-device speech recognition is unavailable in this browser.</p>}
          <p role="status">{phase === 'listening' ? 'Listening…' : status}</p>
          <div className="guest-settings">
            <label>Or type the phrase to compare <input value={typed}
              lang="ja" maxLength={100} onChange={event => {
                setChecked('')
                setTyped(event.target.value)
              }} /></label>
            {typed && <p>You typed: <span lang="ja">{typed}</span></p>}
            {phase === 'idle' && (typed.trim() || transcript) && <>
              <button disabled={blocked} onClick={async () => {
                const input = typed.trim() || transcript
                if (await request('voice')) setChecked(input)
              }}>Check {typed.trim() ? 'typed phrase' : 'transcript'} · 1 request</button>
              {checked && checked === (typed.trim() || transcript) && <p role="status">
                {[phrase.target, phrase.example].some(text =>
                  text.replace(/[。？?！!\s]/gu, '') === checked.replace(/[。？?！!\s]/gu, ''))
                  ? '一致しました。 The text matches the target.'
                  : 'もう一度。 Compare the spelling with the target and try again.'}
              </p>}
            </>}
          </div>
        </>
      ) : (
        <div className="actions"><button onClick={() => setHasExample(true)}>Show example transcript</button></div>
      )}
    </section>
  )
}
