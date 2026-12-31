import { useEffect, useRef, useState } from 'react'

type PlaybackOptions = { onHeard?: () => void; source?: 'listening'; rate?: number }

export function usePronunciation(enabled: boolean) {
  const utterance = useRef<SpeechSynthesisUtterance | null>(null)
  const clip = useRef<HTMLAudioElement | null>(null)
  const [message, setMessage] = useState('')
  const [playing, setPlaying] = useState<string | null>(null)
  const [source, setSource] = useState<PlaybackOptions['source']>()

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

  function play(text: string, recording?: string, { onHeard, source, rate = recording ? 0.8 : 0.85 }: PlaybackOptions = {}) {
    cancelPlayback()
    setSource(source)
    setPlaying(null)
    setMessage('')

    if (recording) {
      const source = recording
      const audio = new Audio()
      // Kana recordings have both formats so browsers can choose a supported codec.
      const mp3 = recording.endsWith('.ogg') && audio.canPlayType('audio/mpeg')
        ? recording.replace(/\.ogg$/, '.mp3') : null
      audio.src = mp3 ?? source
      audio.loop = false
      audio.defaultPlaybackRate = rate
      audio.playbackRate = rate
      audio.preservesPitch = true
      clip.current = audio
      const finish = (error = '') => {
        if (clip.current !== audio) return
        clip.current = null
        if (error) audio.pause()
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
      const tryPlayback = () => {
        void audio.play().catch((error: unknown) => {
          if (clip.current !== audio) return
          if (error instanceof DOMException && error.name === 'NotAllowedError') {
            finish('The browser blocked audio playback. Allow sound for this site, then select the audio button again.')
          } else {
            retryRecording()
          }
        })
      }
      let usingMp3 = Boolean(mp3)
      function retryRecording() {
        if (clip.current !== audio) return
        if (usingMp3 && audio.canPlayType('audio/ogg; codecs="vorbis"')) {
          usingMp3 = false
          audio.src = source
          tryPlayback()
          return
        }
        finish('The recording could not load or play. Select the audio button to try again.')
      }
      tryPlayback()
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
    next.rate = rate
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
    next.onend = () => {
      if (utterance.current === next) onHeard?.()
      finish()
    }
    next.onerror = () => finish('Pronunciation could not play. Select the audio button to try again.')
    try {
      // Make Stop available while the browser is starting the voice.
      setPlaying(text)
      speech.speak(next)
    } catch {
      finish('Pronunciation could not play. Select the audio button to try again.')
    }
  }

  function stop() {
    cancelPlayback()
    setSource(undefined)
    setPlaying(null)
    setMessage('')
  }

  return { message, playing, source, play, stop }
}
