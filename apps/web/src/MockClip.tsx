import { useRef, useState } from 'react'

export function Clip({ id }: { id: string }) {
  const [failed, fail] = useState(false)
  const player = useRef<HTMLAudioElement>(null)
  return <>
    <audio ref={player} controls preload="metadata" aria-label="Japanese dialogue"
      src={import.meta.env.BASE_URL + 'audio/ja/listening/' + id + '.wav'} onError={() => fail(true)} />
    {failed && <p role="alert">Audio unavailable. <button onClick={() => { fail(false); player.current?.load() }}>Retry audio</button></p>}
  </>
}
