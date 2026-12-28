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

  return <section className="library-card rhythm-listening" aria-label="Listening practice">
    <h2>Listening practice</h2>
    {prompts.length === 0 && <>
      <p>Hear a word and choose the spelling that matches its timing.</p>
      <button onClick={start}>Start listening practice</button>
    </>}
    {prompt && <>
      <p>Word {index + 1} of {prompts.length}</p>
      <button ref={playButton} type="button" onClick={() =>
        pronunciation.play(prompt.word, rhythmRecordingPath(prompt.word, import.meta.env.BASE_URL), () => setHeard(true))}>
        {pronunciation.playing === prompt.word ? 'Replay word' : heard ? 'Hear again' : 'Play word'}
      </button>
      <KanaChoices options={prompt.options} language="ja" locked={!heard} answer={answer}
        correctAnswer={prompt.word} onSelect={choice => {
          setAnswer(choice)
          if (choice === prompt.word) setCorrectCount(count => count + 1)
        }} />
      <div role="status">
        {answer !== undefined && <p>{answer === prompt.word ? 'Correct! You heard' : 'You heard'}{' '}
          <strong lang="ja">{prompt.word}</strong>.</p>}
      </div>
      {answer !== undefined && <button ref={nextButton} onClick={() => {
        pronunciation.stop()
        setHeard(false)
        setAnswer(undefined)
        setIndex(value => value + 1)
      }}>{index + 1 === prompts.length ? 'See score' : 'Next word'}</button>}
    </>}
    {finished && <>
      <p role="status">You got {correctCount} out of {prompts.length} correct.</p>
      <button ref={restartButton} onClick={start}>Try again</button>
    </>}
    <small>Word audio synthesized with HTS Voice “Mei” © 2009–2013 Nagoya Institute of Technology,
      MMDAgent Project Team. <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a></small>
  </section>
}
