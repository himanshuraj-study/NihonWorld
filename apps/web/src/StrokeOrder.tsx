import { useEffect, useRef, useState } from 'react'
import hiragana from './kanaStrokes.json'
import katakana from './katakanaStrokes.json'
import kanji from './kanjiStrokes.json'
import { kanaMark, type ModifiedHiragana } from './modifiedKana.ts'

const strokeData = { ...hiragana, ...katakana, ...kanji }
export type StrokeKana = keyof typeof hiragana | keyof typeof katakana | ModifiedHiragana
export type StrokeKanji = keyof typeof kanji

const strokeDuration = 480
const strokeInterval = 640

export function StrokeOrder({ kana, onClose }: { kana: StrokeKana | StrokeKanji; onClose?: () => void }) {
  const mark = kanaMark(kana)
  const base = (mark?.base ?? kana) as keyof typeof strokeData
  const strokes = strokeData[base]
  const [replay, setReplay] = useState(0)
  const [step, setStep] = useState<number | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    heading.current?.focus()
  }, [])

  function replayStrokes() {
    setStep(null)
    setReplay(previous => previous + 1)
  }

  return (
    <section id="stroke-order" className="stroke-panel" aria-labelledby="stroke-heading">
      <div>
        <h2 id="stroke-heading" ref={heading} tabIndex={-1}>
          Stroke order for <span lang="ja">{kana}</span>
        </h2>
        <p>{strokes.length} {mark ? 'base strokes' : 'strokes'}. The numbers mark where each stroke begins.</p>
        {mark && <p>Write <span lang="ja">{base}</span> as shown, then add {mark.name} <span lang="ja">{mark.symbol}</span> at the upper right.</p>}
        <div className="actions">
          <button className="primary" onClick={replayStrokes}>Replay strokes</button>
          {onClose && <button onClick={onClose}>Close stroke order</button>}
        </div>
        <div className="actions" role="group" aria-label="Show strokes one at a time">
          {strokes.map((_, index) => (
            <button key={index} aria-pressed={step === index} onClick={() => setStep(index)}>
              Stroke {index + 1}
            </button>
          ))}
        </div>
        <p className="stroke-credit">
          Stroke paths by Ulrich Apel and the <a href="https://kanjivg.tagaini.net/">KanjiVG project</a>, adapted under <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>.
        </p>
      </div>
      <svg
        key={replay}
        className="stroke-diagram"
        viewBox="0 0 109 109"
        role="img"
        aria-label={step === null ? `${base}, diagram of ${strokes.length} numbered strokes` : `${base}, showing strokes 1 through ${step + 1}`}
      >
        <path className="stroke-guide" d="M54.5 4v101M4 54.5h101" />
        {strokes.map((stroke, index) => (
          <path key={index} d={stroke.d} className="stroke-outline" />
        ))}
        {strokes.map((stroke, index) => (
          (step === null || index <= step) && (
            <path
              key={index}
              d={stroke.d}
              pathLength="1"
              className={step === null ? 'stroke-ink stroke-animated' : 'stroke-ink'}
              style={step === null ? { animationDelay: `${index * strokeInterval}ms`, animationDuration: `${strokeDuration}ms` } : undefined}
            />
          )
        ))}
        {strokes.map((stroke, index) => (
          <text key={index} x={stroke.x} y={stroke.y} className="stroke-number">{index + 1}</text>
        ))}
      </svg>
    </section>
  )
}
