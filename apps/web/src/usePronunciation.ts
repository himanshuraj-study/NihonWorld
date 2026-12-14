import { useEffect, useRef, useState } from 'react'

export function usePronunciation(enabled: boolean) {
  const utterance = useRef<SpeechSynthesisUtterance | null>(null)
  const clip = useRef<HTMLAudioElement | null>(null)
  const [message, setMessage] = useState('')
  const [playing, setPlaying] = useState<string | null>(null)

  useEffect(() => {
    if (!enabled) return
    const speech = window.speechSynthesis
    // Some browsers populate the voice list only after the first call.
    speech?.getVoices()
    return () => {
      cancelPlayback()
    }
  }, [enabled])

  function cancelPlayback() {
    if (clip.current) {
      const activeClip = clip.current
      clip.current = null
      activeClip.pause()
    }
    if (utterance.current !== null) {
      utterance.current = null
      window.speechSynthesis.cancel()
    }
  }

  function play(text: string, recording?: string, onHeard?: () => void) {
    cancelPlayback()
    setPlaying(null)
    setMessage('')

    if (recording) {
      const audio = new Audio(recording)
      audio.loop = false
      audio.playbackRate = 0.8
      audio.preservesPitch = true
      clip.current = audio
      const finish = (error = '') => {
        if (clip.current !== audio) return
        clip.current = null
        setPlaying(null)
        setMessage(error)
      }
      audio.onplaying = () => {
        if (clip.current === audio) setPlaying(text)
      }
      audio.onended = () => {
        if (clip.current === audio) onHeard?.()
        finish()
      }
      const failed = () => finish('The recording could not play. Select Hear kana to try again.')
      audio.onerror = failed
      void audio.play().catch(failed)
      return
    }

    const speech = window.speechSynthesis
    if (!speech || typeof window.SpeechSynthesisUtterance !== 'function') {
      setMessage('Pronunciation playback is unavailable in this browser.')
      return
    }

    const voices = speech.getVoices().filter(voice => /^ja(?:-|$)/i.test(voice.lang))
    const voice = voices.find(candidate => candidate.localService) ?? voices[0]
    if (!voice) {
      setMessage('This browser has no Japanese voice available. If you add a Japanese system voice, return here and try again.')
      return
    }

    const next = new SpeechSynthesisUtterance(text)
    next.voice = voice
    next.lang = voice.lang
    next.rate = 0.85
    utterance.current = next

    function finish(error?: string) {
      if (utterance.current !== next) return
      utterance.current = null
      setPlaying(null)
      setMessage(error ?? '')
    }

    next.onstart = () => {
      if (utterance.current === next) setPlaying(text)
    }
    next.onend = () => finish()
    next.onerror = () => finish('Pronunciation could not play. Select the audio button to try again.')
    try {
      speech.speak(next)
    } catch {
      finish('Pronunciation could not play. Select the audio button to try again.')
    }
  }

  function stop() {
    cancelPlayback()
    setPlaying(null)
    setMessage('')
  }

  return { message, playing, play, stop }
}
