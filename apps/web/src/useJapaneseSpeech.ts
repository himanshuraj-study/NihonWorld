import { useEffect, useRef, useState } from 'react'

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

function localRecognition() {
  if (!window.isSecureContext) return null
  const browser = window as RecognitionWindow
  const Constructor = browser.SpeechRecognition ?? browser.webkitSpeechRecognition
  if (!Constructor || !('processLocally' in Constructor.prototype)) return null
  return Constructor
}

export function useJapaneseSpeech(enabled: boolean) {
  const [phase, setPhase] = useState<'idle' | 'starting' | 'listening' | 'stopping'>('idle')
  const [transcript, setTranscript] = useState('')
  const [status, setStatus] = useState('')
  const active = useRef<Recognition | null>(null)
  const timer = useRef<number | undefined>(undefined)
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
    const Constructor = localRecognition()
    if (!enabled || !Constructor || active.current) return
    let recognition: Recognition
    try {
      recognition = new Constructor()
      recognition.lang = 'ja-JP'
      recognition.processLocally = true
      if (!recognition.processLocally) throw new Error()
    } catch {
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

  return { phase, transcript, setTranscript, status, setStatus, supported, start, stop }
}
