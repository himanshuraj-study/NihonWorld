import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { usePronunciation } from './usePronunciation.ts'
import { japaneseSpeech } from './senseiSpeech.ts'

const Current = createContext<{ current: (() => void) | null } | null>(null)

export function SenseiAudio({ children }: { children: ReactNode }) {
  const current = useRef<(() => void) | null>(null)
  return <Current.Provider value={current}>{children}</Current.Provider>
}

export function Listen({ answer }: { answer: string }) {
  const text = japaneseSpeech(answer)
  return text ? <Playback key={text} text={text} /> : null
}

function Playback({ text }: { text: string }) {
  const playerRef = useContext(Current)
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
    play(text, undefined, { rate: atSlowSpeed ? 0.65 : 0.9 })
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
    <small role="status">{message || (playing ? 'Playing Japanese…' : 'Free · Your browser may use an online voice.')}</small>
  </div>
}
