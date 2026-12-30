import { useEffect, useRef, useState } from 'react'
import { missed, readingParts, stories, type Story } from './stories.ts'
import './reading.css'

export function Reading({ selected, choose }: { selected?: string; choose: (id: string) => void }) {
  const story = stories.find(s => s.id === selected) ?? stories[0]
  const [furigana, setFurigana] = useState(true)
  return <section className="reading">
    <nav aria-label="Short stories">
      {stories.map((s, i) => <button key={s.id} aria-current={s === story ? 'page' : undefined}
        onClick={() => { if (s !== story) choose(s.id) }}>
        <span lang="ja">{s.mark}</span><span><small>Story 0{i + 1}</small>{s.title}</span>
      </button>)}
    </nav>
    <Passage key={story.id} story={story} furigana={furigana} toggle={() => setFurigana(!furigana)}
      next={() => choose(stories[(stories.indexOf(story) + 1) % stories.length].id)} />
  </section>
}

function Passage({ story, furigana, toggle, next }: {
  story: Story; furigana: boolean; toggle: () => void; next: () => void
}) {
  const [english, setEnglish] = useState(false)
  const [round, setRound] = useState(story.questions)
  const [answers, setAnswers] = useState<number[]>([])
  const [picked, setPicked] = useState<number>()
  const [started, setStarted] = useState(false)
  const title = useRef<HTMLHeadingElement>(null)
  const storyTitle = useRef<HTMLHeadingElement>(null)
  const question = round[answers.length]
  const wrong = missed(round, answers)
  const clue = picked === undefined ? undefined : question?.line
  useEffect(() => { if (started) title.current?.focus() }, [started, answers])
  useEffect(() => {
    if (storyTitle.current && storyTitle.current.getBoundingClientRect().top < 0) storyTitle.current.focus()
  }, [])

  function start(items: Story['questions']) {
    setRound(items)
    setAnswers([])
    setPicked(undefined)
    setStarted(true)
  }
  return <div className="reading-layout">
    <article className="reading-page">
      <h2 tabIndex={-1} ref={storyTitle}>{story.title}</h2>
      <div className="reading-tools">
        <button aria-pressed={furigana} onClick={toggle}>Furigana {furigana ? 'on' : 'off'}</button>
        <button aria-pressed={english} onClick={() => setEnglish(!english)}>{english ? 'Hide English' : 'Show English'}</button>
      </div>
      <ol>{story.lines.map(([ja, en], i) => <li key={ja} data-clue={i === clue}>
        <span lang="ja">{readingParts(ja).map(({text, reading}, j) =>
          furigana && reading ? <ruby key={j}>{text}<rt>{reading}</rt></ruby> : text)}</span>
        {english && <small>{en}</small>}
      </li>)}</ol>
      <details><summary>Vocabulary · {story.words.length} words</summary>
        <dl>{story.words.map(([word, kana, meaning]) => <div key={word}>
          <dt lang="ja">{word} <small>{kana}</small></dt><dd>{meaning}</dd>
        </div>)}</dl>
      </details>
    </article>
    <section className="reading-check">
      <p className="eyebrow">{round === story.questions ? 'Reading check' : 'Second look'}</p>
      <h2 tabIndex={-1} ref={title}>{!started ? 'Ready to try?' : question ?
        'Question ' + (answers.length + 1) + ' of ' + round.length :
        (answers.length - wrong.length) + ' of ' + round.length + ' correct'}</h2>
      {!started ? <>
        <p>You can look back at the story while you answer. Each explanation points to a line in the text.</p>
        <button className="primary" onClick={() => start(story.questions)}>Start quiz →</button>
      </> : question ? <>
        <p>{question.prompt}</p>
        {question.choices.map((option, i) => <button key={option} disabled={picked !== undefined}
          data-result={picked === undefined ? undefined : i === question.correct ? 'correct' : i === picked ? 'wrong' : undefined}
          onClick={() => setPicked(i)}>{option}</button>)}
        {picked !== undefined && <>
          <div className="reading-clue" role="status">
            <strong>{picked === question.correct ? 'Correct!' : 'Answer: ' + question.choices[question.correct]}</strong>
            <p lang="ja">{question.line + 1}. {readingParts(story.lines[question.line][0]).map(part => part.text).join('')}</p>
            {question.why}
          </div>
          <button className="primary" onClick={() => {
            setAnswers([...answers, picked])
            setPicked(undefined)
          }}>{answers.length + 1 === round.length ? 'See results' : 'Next question'} →</button>
        </>}
      </> : <>
        <p>{wrong.length ? 'Read the story again or practise just the questions you missed.' : 'You found every detail in this round.'}</p>
        {wrong.length > 0 && <button className="primary" onClick={() => start(wrong)}>Retry missed questions ({wrong.length})</button>}
        <button onClick={() => start(story.questions)}>Restart full quiz</button>
        <button className={wrong.length ? '' : 'primary'} onClick={next}>
          {story === stories.at(-1) ? 'Return to first story' : 'Next story'} →</button>
      </>}
    </section>
  </div>
}
