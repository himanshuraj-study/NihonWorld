import { useEffect, useRef, useState } from 'react'
import { Listen } from './SenseiAudio.tsx'
import { useStopSenseiAudio } from './useStopSenseiAudio.ts'
import { useJapaneseSpeech } from './useJapaneseSpeech.ts'
import { compareReply } from './conversationSpeech.ts'
import { recordReply } from './replyRecorder.ts'

type Props = { target: string; audio: string; reading: string }

export function SpeakingReply(props: Props) {
  const [open, setOpen] = useState(false)
  return <section className="reply-studio" aria-label="Speaking practice for this reply">
    <button className="reply-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
      <span aria-hidden="true">🎙</span> {open ? 'Close speaking practice' : 'Practise speaking'} <small>Optional · Free</small>
    </button>
    {open ? <Studio {...props} /> : <Listen answer={props.audio} />}
  </section>
}

function Studio({ target, audio, reading }: Props) {
  const speech = useJapaneseSpeech(true)
  const stopAudio = useStopSenseiAudio()
  const recorder = useRef<ReturnType<typeof recordReply> | null>(null)
  const replay = useRef<HTMLAudioElement>(null)
  const [phase, setPhase] = useState<'idle' | 'asking' | 'recording' | 'finishing'>('idle')
  const [url, setUrl] = useState('')
  const [message, setMessage] = useState('')
  const [typed, setTyped] = useState('')
  const [checked, setChecked] = useState('')
  const canRecord = typeof navigator.mediaDevices?.getUserMedia === 'function' && typeof MediaRecorder !== 'undefined'
  const busy = phase !== 'idle' || speech.phase !== 'idle'
  const result = compareReply(target, checked || speech.transcript)

  useEffect(() => {
    function hide() {
      if (!document.hidden) return
      replay.current?.pause()
      if (!recorder.current) return
      recorder.current.cancel()
      recorder.current = null
      setPhase('idle')
      setMessage('Recording discarded when you left this tab.')
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      recorder.current?.cancel()
    }
  }, [])
  useEffect(() => () => { if (url) URL.revokeObjectURL(url) }, [url])

  function prepare() {
    replay.current?.pause()
    stopAudio()
    setChecked('')
    speech.setTranscript('')
    speech.setStatus('')
    setMessage('')
  }

  function record() {
    if (phase === 'asking') {
      recorder.current?.cancel()
      recorder.current = null
      setPhase('idle')
      return
    }
    if (phase === 'recording') {
      setPhase('finishing')
      recorder.current?.stop()
      return
    }
    prepare()
    setUrl('')
    setPhase('asking')
    recorder.current = recordReply(() => setPhase('recording'), clip => {
      recorder.current = null
      setPhase('idle')
      if (clip) setUrl(URL.createObjectURL(clip))
      else setMessage('Couldn’t record. Check microphone access or try typing below.')
    })
  }

  return <div className="reply-tools">
    <div><strong lang="ja">{target}</strong><small>{reading}</small></div>
    {!busy && <div onClickCapture={() => replay.current?.pause()}><Listen answer={audio} /></div>}
    <small>Your voice stays on this device. Closing practice or moving on discards the clip.</small>
    {speech.supported ? <button disabled={phase !== 'idle' || speech.phase === 'stopping'}
      onClick={() => {
        if (speech.phase !== 'idle') return speech.stop()
        prepare()
        speech.start()
      }}>
      {{ idle: 'Speak and check', starting: 'Cancel microphone', listening: 'Stop and check', stopping: 'Checking…' }[speech.phase]}
    </button> : <small>Japanese speech recognition is unavailable on this device. You can still compare typed text.</small>}
    {canRecord && <button disabled={speech.phase !== 'idle' || phase === 'finishing'} onClick={record}>
      {{ idle: url ? 'Record again' : 'Record for replay · 15s', asking: 'Cancel recording', recording: 'Stop recording', finishing: 'Preparing replay…' }[phase]}
    </button>}
    <div role="status">
      {phase === 'recording' ? '● Recording for replay only…' : speech.phase === 'listening' ? 'Listening…' : speech.status || message}
    </div>
    {url && !busy && <>
      <audio ref={replay} controls src={url} aria-label="Your recorded reply" onPlay={stopAudio} />
      <button onClick={() => setUrl('')}>Discard recording</button>
    </>}
    <form onSubmit={event => {
      event.preventDefault()
      if (!busy) { prepare(); setChecked(typed.trim()) }
    }}>
      <label>Type your reply in Japanese
        <input lang="ja" value={typed} disabled={busy} maxLength={100} autoComplete="off"
          onChange={event => { setTyped(event.target.value); setChecked(''); speech.setTranscript('') }} />
      </label>
      <button disabled={busy || !compareReply(target, typed)}>Check text</button>
    </form>
    <div role="status">
      {result && <>
        <small>{checked ? 'You typed' : 'Recognized speech'}</small>
        <span lang="ja">{checked || speech.transcript}</span>
        {!result.match && <><small>Target reading · first difference highlighted</small>
          <span lang="ja">{result.expected.slice(0, result.first)}<mark>{result.expected[result.first] ?? '⏹'}</mark>{result.expected.slice(result.first + 1)}</span></>}
        <p>{result.tip}</p>
      </>}
    </div>
    <small>Feedback compares words. Speech recognition can mishear you and cannot grade pitch or accent.</small>
  </div>
}
