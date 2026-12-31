import { useState } from 'react'
import { useJapaneseSpeech } from './useJapaneseSpeech.ts'
import { Listen } from './SenseiAudio.tsx'
import { useStopSenseiAudio } from './useStopSenseiAudio.ts'
import type { RequestPreview } from './useSenseiAllowance.ts'

const phrases = [
  { target: 'おはようございます', english: 'Good morning', example: 'おはようございます。' },
  { target: 'みずをのみます', english: 'I drink water', example: '水を飲みます。' },
  { target: 'えきはどこですか', english: 'Where is the station?', example: '駅はどこですか？' },
]

export function SenseiVoice({ enabled, blocked, request }: {
  enabled: boolean; blocked: boolean; request: RequestPreview
}) {
  const [checked, setChecked] = useState('')
  const [index, setIndex] = useState(0)
  const [typed, setTyped] = useState('')
  const [hasExample, setHasExample] = useState(false)
  const phrase = phrases[index]
  const stopAudio = useStopSenseiAudio()
  const { phase, transcript, setTranscript, status, setStatus, supported, start, stop } = useJapaneseSpeech(enabled)

  return (
    <section className="notice tutor-reply" aria-labelledby="sensei-speaking">
      <p className="eyebrow">Listen and repeat</p>
      <h2 id="sensei-speaking">Speaking practice</h2>
      <label className="phrase-picker">Choose a phrase <select value={index} disabled={phase !== 'idle'} onChange={event => {
        stopAudio()
        setIndex(Number(event.target.value))
        setChecked('')
        setTranscript('')
        setTyped('')
        setStatus('')
        setHasExample(false)
      }}>
        {phrases.map(({ english }, i) => <option key={english} value={i}>{english}</option>)}
      </select></label>
      <div className="tutor-languages phrase-display">
        <div><strong>{phrase.english}</strong><p lang="ja">{phrase.target}</p>
          {phase === 'idle' && <Listen answer={phrase.target} />}</div>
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
              <button className="primary" onClick={phase === 'idle' ? () => { stopAudio(); setChecked(''); start() } : stop} disabled={phase === 'stopping'}>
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
        <div className="actions"><button aria-expanded={hasExample} onClick={() => setHasExample(!hasExample)}>{hasExample ? 'Hide' : 'Show'} example transcript</button></div>
      )}
    </section>
  )
}
