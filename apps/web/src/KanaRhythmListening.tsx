import { useEffect, useRef, useState } from 'react'
import { KanaChoices } from './KanaChoices.tsx'
import { rhythmRecordingPath } from './kanaRhythm.ts'
import { shuffled } from './practice.ts'
import type { usePronunciation } from './usePronunciation.ts'

type Props = {
  pairs: readonly (readonly [string, string])[]
  pronunciation: ReturnType<typeof usePronunciation>
}

type Prompt = { word: string; options: readonly string[] }

export function JumpToRhythmListening() {
  return <a href="#rhythm-listening" onClick={event => {
    const section = document.getElementById('rhythm-listening')
    if (!section) return
    event.preventDefault()
    section.focus({ preventScroll: true })
    section.scrollIntoView({ block: 'start' })
  }}>Jump to listening practice ↓</a>
}

export function KanaRhythmListening({ pairs, pronunciation }: Props) {
  const [prompts, setPrompts] = useState<Prompt[]>([])
  const [index, setIndex] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [heard, setHeard] = useState(false)
  const [answer, setAnswer] = useState<string>()
  const playButton = useRef<HTMLButtonElement>(null)
  const nextButton = useRef<HTMLButtonElement>(null)
  const restartButton = useRef<HTMLButtonElement>(null)
  const prompt = prompts[index]
  const finished = prompts.length > 0 && index === prompts.length
  const isListeningAudio = pronunciation.source === 'listening'
  const playing = isListeningAudio && pronunciation.playing === prompt?.word

  useEffect(() => {
    if (finished) restartButton.current?.focus()
    else if (answer !== undefined) nextButton.current?.focus()
    else if (prompt) playButton.current?.focus()
  }, [answer, finished, prompt])

  function start() {
    pronunciation.stop()
    setPrompts(shuffled(pairs.flatMap(pair => pair.map(word => ({ word, options: shuffled(pair) })))))
    setIndex(0)
    setCorrectCount(0)
    setHeard(false)
    setAnswer(undefined)
  }

  return <section className="rhythm-listening" id="rhythm-listening" tabIndex={-1} aria-labelledby="rhythm-listening-heading">
    <header className="rhythm-listening-header">
      <h2 id="rhythm-listening-heading">Listening practice</h2>
      <p>Hear a word and choose the spelling that matches its timing.</p>
    </header>
    <div className="rhythm-listening-body">
      {prompts.length === 0 && <button className="primary" onClick={start}>Start listening practice</button>}
      {prompt && <>
        <div className="rhythm-listening-progress">
          <span>Word {index + 1} of {prompts.length}</span>
          <progress aria-label="Words answered" value={index + Number(answer !== undefined)} max={prompts.length} />
        </div>
        <div className="rhythm-audio">
          <button className="rhythm-play" ref={playButton} type="button" aria-disabled={playing} onClick={() => {
            if (playing) return
            pronunciation.play(prompt.word, rhythmRecordingPath(prompt.word, import.meta.env.BASE_URL), {
              source: 'listening', onHeard: () => setHeard(true),
            })
          }}>
            <span className="rhythm-play-icon" aria-hidden="true" />
            {playing ? 'Playing…' : heard ? 'Replay word' : 'Play word'}
          </button>
          {!heard && <p>Listen first to reveal the choices.</p>}
          {isListeningAudio && pronunciation.message && <p role="alert">{pronunciation.message}</p>}
        </div>
        {heard && <KanaChoices options={prompt.options} language="ja" answer={answer}
          correctAnswer={prompt.word} onSelect={choice => {
            setAnswer(choice)
            if (choice === prompt.word) setCorrectCount(count => count + 1)
          }} />}
        <div role="status">
          {answer !== undefined && <div className="rhythm-feedback" data-correct={answer === prompt.word}>
            <strong>{answer === prompt.word ? 'Correct!' : 'The word you heard'}</strong>
            <p><span lang="ja">{[...prompt.word].join('・')}</span> <span>· {[...prompt.word].length} beats</span></p>
          </div>}
        </div>
        {answer !== undefined && <button className="primary" ref={nextButton} onClick={() => {
          pronunciation.stop()
          setHeard(false)
          setAnswer(undefined)
          setIndex(value => value + 1)
        }}>{index + 1 === prompts.length ? 'See score' : 'Next word'}</button>}
      </>}
      {finished && <div className="rhythm-score">
        <p role="status"><strong>{correctCount} / {prompts.length}</strong> words correct</p>
        <button className="primary" ref={restartButton} onClick={start}>Try again</button>
      </div>}
    </div>
    <details className="rhythm-credits">
      <summary>About the audio</summary>
      <small>Word audio synthesized with HTS Voice “Mei” © 2009–2013 Nagoya Institute of Technology,
        MMDAgent Project Team. <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a></small>
    </details>
  </section>
}
