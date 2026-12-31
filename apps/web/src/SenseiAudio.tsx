import { useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { SenseiPlayer } from './useStopSenseiAudio.ts'
import { usePronunciation } from './usePronunciation.ts'
import { japaneseSpeech } from './senseiSpeech.ts'

export function SenseiAudio({ children }: { children: ReactNode }) {
  const current = useRef<(() => void) | null>(null)
  return <SenseiPlayer.Provider value={current}>{children}</SenseiPlayer.Provider>
}

type AudioSource = { recording?: string }

export function Listen({ answer, recording }: { answer: string } & AudioSource) {
  const text = japaneseSpeech(answer)
  return text ? <Playback key={recording ?? text} text={text} recording={recording} /> : null
}

function Playback({ text, recording }: { text: string } & AudioSource) {
  const playerRef = useContext(SenseiPlayer)
  const { play, playing, stop, message } = usePronunciation(true)
  const [slow, setSlow] = useState(false)
  const group = useRef<HTMLDivElement>(null)
  const mine = useRef<(() => void) | null>(null)

  useEffect(() => {
    const parents: HTMLDetailsElement[] = []
    let parent = group.current?.closest('details')
    while (parent) {
      parents.push(parent)
      parent = parent.parentElement?.closest('details')
    }
    function onToggle() {
      if (parents.some(item => !item.open)) mine.current?.()
    }
    parents.forEach(item => item.addEventListener('toggle', onToggle))
    return () => {
      parents.forEach(item => item.removeEventListener('toggle', onToggle))
      if (playerRef && playerRef.current === mine.current) playerRef.current = null
    }
  }, [playerRef])

  function listen(atSlowSpeed: boolean) {
    playerRef?.current?.()
    mine.current = stop
    if (playerRef) playerRef.current = stop
    setSlow(atSlowSpeed)
    play(text, recording, { rate: atSlowSpeed ? 0.65 : recording ? 1 : 0.9 })
  }

  return <div className="sensei-audio" ref={group}>
    <div role="group" aria-label="Japanese pronunciation">
      <button type="button" onClick={() => playing && !slow ? stop() : listen(false)}>
        {playing && !slow ? '■ Stop' : '▶ Listen'}
      </button>
      <button type="button" onClick={() => playing && slow ? stop() : listen(true)}>
        {playing && slow ? '■ Stop' : 'Slow'}
      </button>
    </div>
    <small role="status">{message || (playing ? 'Playing Japanese…' :
      recording ? 'Built-in audio · No voice download needed' : 'Free · Your browser may use an online voice.')}</small>
  </div>
}
