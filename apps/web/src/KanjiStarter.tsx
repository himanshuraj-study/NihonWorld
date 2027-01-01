import { LessonScene } from './LessonScene.tsx'
import { StudyDeck } from './StudyDeck.tsx'
import { StrokeOrder, type StrokeKanji } from './StrokeOrder.tsx'
import { useEffect, useRef, useState } from 'react'
import { buildKanjiPractice, kanjiLessons, scoreKanjiPractice, type KanjiQuestion } from './kanjiStarter.ts'
import { supabase } from './auth.ts'
import { passMark } from './vowels.ts'
import './kanjiCourse.css'

type KanjiScreen = { index: number; practice: boolean }
const emptyQuestions: KanjiQuestion[] = []

export function KanjiStarter({ owner, screen, onScreen }: {
  owner: string | null
  screen?: KanjiScreen
  onScreen: (screen: KanjiScreen) => void
}) {
  const [savedQuestions, setQuestions] = useState<KanjiQuestion[]>([])
  const [savedIndex, setLessonIndex] = useState(0)
  const [initialIndex, setInitialIndex] = useState(0)
  const lessonIndex = screen?.index ?? initialIndex
  const showPractice = screen?.practice ?? false
  const [strokeKanji, setStrokeKanji] = useState<StrokeKanji>()
  const strokeTrigger = useRef<HTMLButtonElement>(null)
  const [savedAnswers, setAnswers] = useState<string[]>([])
  const questions = savedIndex === lessonIndex ? savedQuestions : emptyQuestions
  const answers = savedIndex === lessonIndex ? savedAnswers : []
  const [selected, setSelected] = useState<string>()
  const [previousScreen, rememberScreen] = useState(screen)
  if (screen !== previousScreen) {
    rememberScreen(screen)
    setStrokeKanji(undefined)
    setSelected(undefined)
  }
  const [scores, setScores] = useState<Record<string, number>>({})
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'failed'>(owner ? 'loading' : 'ready')
  const [attempt, setAttempt] = useState(0)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const nextButton = useRef<HTMLButtonElement>(null)
  const wasInPractice = useRef(false)
  const question = questions[answers.length]
  const result = questions.length ? scoreKanjiPractice(questions, answers) : null
  const lesson = kanjiLessons[lessonIndex]
  const [level, setLevel] = useState<'N5' | 'N4'>()
  const [query, setQuery] = useState('')
  const [offset, setOffset] = useState<number>()
  const activeLevel = level ?? lesson.level
  const search = query.trim().normalize('NFKC').toLowerCase()
  const matches = kanjiLessons.flatMap((unit, index) => {
    const text = [unit.title, ...unit.cards.flatMap(c =>
      [c.character, c.meaning, c.word, c.reading, c.gloss, c.on, c.kun, c.also, c.alsoKana, c.alsoGloss])].join(' ').toLowerCase()
    return (search ? text.includes(search) : unit.level === activeLevel) ? [index] : []
  })
  const pageSize = 6
  const start = offset ?? Math.floor(Math.max(0, matches.indexOf(lessonIndex)) / pageSize) * pageSize

  useEffect(() => {
    if (!owner) return
    let active = true
    async function load() {
      try {
        if (!supabase) throw new Error('Kanji progress unavailable.')
        const { data, error } = await supabase.from('kanji_progress')
          .select('lesson_id, question_ids, answers, best_scores').eq('player', owner).maybeSingle()
        if (error) throw error
        if (!active) return
        if (data) {
          const index = kanjiLessons.findIndex(item => item.id === data.lesson_id)
          setScores(data.best_scores)
          if (index >= 0) {
            setLessonIndex(index)
            setInitialIndex(index)
            const pool = new Map(buildKanjiPractice(Math.random, kanjiLessons[index].cards).map(item => [item.id, item]))
            const round = (data.question_ids as string[]).flatMap(id => {
              const item = pool.get(id)
              return item ? [item] : []
            })
            if (round.length === data.question_ids.length && data.answers.length <= round.length) {
              setQuestions(round)
              setAnswers(data.answers)
            }
          }
        }
        setLoadState('ready')
      } catch {
        if (active) setLoadState('failed')
      }
    }
    void load()
    return () => { active = false }
  }, [owner, attempt])

  useEffect(() => {
    if (showPractice || wasInPractice.current || screen) heading.current?.focus()
    wasInPractice.current = showPractice
  }, [showPractice, questions, answers.length, screen])
  useEffect(() => {
    if (selected !== undefined) nextButton.current?.focus()
  }, [selected])

  async function save(index: number, round: KanjiQuestion[], submitted: string[] = []) {
    if (saving) return
    setSaveError(false)
    if (owner) {
      const target = kanjiLessons[index]
      const summary = round.length === target.cards.length * 2 ? scoreKanjiPractice(round, submitted) : null
      setSaving(true)
      try {
        if (!supabase) throw new Error('Kanji progress unavailable.')
        const { data, error } = await supabase.rpc('save_kanji_progress', {
          target_lesson: target.id, ordered_questions: round.map(item => item.id), submitted,
          score: summary ? Math.round(summary.correct * 100 / summary.total) : null,
        })
        if (error) throw error
        setScores(data)
      } catch {
        setSaveError(true)
        return
      } finally {
        setSaving(false)
      }
    }
    setLessonIndex(index)
    setLevel(undefined)
    setQuery('')
    setOffset(undefined)
    setStrokeKanji(undefined)
    setQuestions(round)
    setAnswers(submitted)
    setSelected(undefined)
    onScreen({ index, practice: round.length > 0 })
  }

  function backToStudyCards() {
    setSaveError(false)
    setSelected(undefined)
    onScreen({ index: lessonIndex, practice: false })
  }

  if (loadState !== 'ready') return <section className="library-section">
    <p role="status">{loadState === 'loading' ? 'Loading your Kanji progress…' : 'Couldn’t load your Kanji progress.'}</p>
    {loadState === 'failed' && <button onClick={() => {
      setLoadState('loading')
      setAttempt(value => value + 1)
    }}>Try again</button>}
  </section>

  const completed = (id: string) => (scores[id] ?? 0) >= passMark
  const saveStatus = saving || saveError ? <p role="status">{saving ? 'Saving progress…' : 'Couldn’t save progress. Try again.'}</p> : null

  if (showPractice && result) return <section className="library-section library-card kanji-practice" aria-labelledby="kanji-result">
    <h2 id="kanji-result" ref={heading} tabIndex={-1}>Practice complete</h2>
    <p><strong>{result.correct} of {result.total}</strong> correct</p>
    {owner && <p>{completed(lesson.id) ? 'Lesson completed' : `Score at least ${passMark}% on a full quiz to complete this lesson.`}</p>}
    {result.misses.length > 0 && <p>Review <span lang="ja">
      {[...new Set(result.misses.map(item => item.card.character))].join('、')}
    </span></p>}
    <div className="actions">
      {result.misses.length > 0 && <button className="primary" disabled={saving} onClick={() => void save(lessonIndex, result.misses)}>Retry missed questions</button>}
      <button disabled={saving} onClick={() => void save(lessonIndex, buildKanjiPractice(Math.random, lesson.cards))}>Retry this lesson</button>
      <button disabled={saving} onClick={backToStudyCards}>Back to study cards</button>
      {lessonIndex < kanjiLessons.length - 1 && <button disabled={saving} onClick={() => void save(lessonIndex + 1, [])}>Next lesson →</button>}
    </div>
    {saveStatus}
  </section>

  if (showPractice && question) return <section className="library-section library-card kanji-practice" aria-labelledby="kanji-question">
    <progress aria-label="Questions answered" value={answers.length} max={questions.length} />
    <p>Question {answers.length + 1} of {questions.length}</p>
    <h2 id="kanji-question" ref={heading} tabIndex={-1}>
      {question.skill === 'meaning' ? 'What does this kanji mean?' : 'How do you read this word?'}
    </h2>
    <p className="kanji-character" lang="ja">{question.skill === 'meaning' ? question.card.character : question.card.word}</p>
    <div className="kanji-choices" role="group" aria-label="Answers">
      {question.options.map(option => <button key={option} disabled={selected !== undefined}
        className={selected !== undefined && option === question.answer ? 'kanji-answer-correct' : undefined}
        lang={question.skill === 'reading' ? 'ja' : 'en'} onClick={() => setSelected(option)}>{option}</button>)}
    </div>
    {selected !== undefined && <>
      <p role="status">{selected === question.answer ? 'Correct.' : 'The answer is'}{' '}
        {question.skill === 'meaning' ? <strong>{question.card.meaning}</strong> :
          <><strong lang="ja">{question.card.word}（{question.card.reading}）</strong> · {question.card.gloss}</>}</p>
      <button className="primary" ref={nextButton} disabled={saving}
        onClick={() => void save(lessonIndex, questions, [...answers, selected])}>
        {answers.length + 1 === questions.length ? 'See results' : 'Next question'}
      </button>
    </>}
    <button disabled={saving} onClick={backToStudyCards}>Back to study cards</button>
    {saveStatus}
  </section>

  return <section className="library-section" aria-labelledby="kanji-cards">
    <div className="study-toolbar">
      <h2>Kanji study path</h2>
      {owner && <span>{kanjiLessons.filter(item => completed(item.id)).length} of {kanjiLessons.length} completed</span>}
    </div>
    <p>300 kanji in 75 lessons. These levels are study targets. The JLPT publishes no fixed kanji list.</p>
    <div className="kanji-filter">
      {(['N5','N4'] as const).map(l => <button key={l} aria-pressed={!search && activeLevel === l}
        onClick={() => { setQuery(''); setLevel(l); setOffset(0) }}>{l} · {l === 'N5' ? 'Foundations' : 'Everyday reading'}</button>)}
      <input type="search" aria-label="Search both levels by kanji, word, reading or meaning"
        placeholder="Search both levels · 水, みず, water" value={query}
        onChange={event => { setQuery(event.target.value); setOffset(0) }} />
      <a href="/materials/kanji-handbook.pdf" target="_blank" rel="noreferrer">Open study PDF ↗</a>
    </div>
    <div className="kanji-pager">
      <button disabled={!start} onClick={() => setOffset(start - pageSize)}>← Previous</button>
      <span role="status">{matches.length ? `${start + 1}–${Math.min(start + pageSize, matches.length)} of ${matches.length} lessons` : 'No match. Try a shorter search.'}</span>
      <button disabled={start + pageSize >= matches.length} onClick={() => setOffset(start + pageSize)}>Next →</button>
    </div>
    <div className="kanji-map" role="group" aria-label="Kanji lesson">
      {matches.slice(start, start + pageSize).map(index => {
        const item = kanjiLessons[index]
        return <button key={item.id} disabled={saving}
        aria-pressed={index === lessonIndex} onClick={() => {
          if (index !== lessonIndex) void save(index, [])
          else heading.current?.focus()
        }}>
        <LessonScene index={index} />
        <small>{item.level} · {index + 1} {completed(item.id) ? '✓ Completed' : index === lessonIndex ? '· Studying' : ''}</small>
        <b>{item.title}</b>
        <span lang="ja">{item.cards.map(card => card.character).join(' ')}</span>
      </button>})}
    </div>
    <div className="study-toolbar">
      <h2 id="kanji-cards" ref={heading} tabIndex={-1}>{lesson.level} · {lessonIndex + 1}. {lesson.title}</h2>
      {scores[lesson.id] !== undefined && <span>Best score · {scores[lesson.id]}%</span>}
    </div>
    <div className="kanji-hint"><strong>Memory cue</strong><p>{lesson.tip}</p>
      <details><summary>How to read these cards</summary>
        <p>Start with the word in gold. Say it, cover the reading and try the sentence. On readings in katakana often occur in compounds. Kun readings in hiragana often occur in standalone words or with kana endings. These are selected readings. A dash means no example of that type is taught here.</p>
      </details>
    </div>
    <StudyDeck key={lesson.id} className="library-grid word-list kanji-cards" label={lesson.title} stroke={strokeKanji}
      labels={lesson.cards.map(card => card.character)} onMove={() => setStrokeKanji(undefined)}>
      {lesson.cards.map(card => <li className="library-card" key={card.id}>
        <div className="study-pair">
          <strong className="kanji-character" lang="ja">{card.character}</strong>
          <div><h3>{card.meaning}</h3><small>{card.strokes} {card.strokes === 1 ? 'stroke' : 'strokes'}</small></div>
        </div>
        <p className="kanji-sounds">On <b lang="ja">{card.on}</b> Kun <b lang="ja">{card.kun || '—'}</b></p>
        <p><ruby lang="ja">{card.word}<rt>{card.reading}</rt></ruby> · {card.gloss}</p>
        <p className="study-example" lang="ja">{card.example}<br /><small>{card.exampleReading}</small></p>
        <p>{card.translation}</p>
        <p>Also <b lang="ja">{card.also}（{card.alsoKana}）</b> · {card.alsoGloss}</p>
        <button aria-label={`Stroke order for ${card.character}`}
          aria-expanded={strokeKanji === card.character}
          onClick={event => {
            strokeTrigger.current = event.currentTarget
            setStrokeKanji(strokeKanji === card.character ? undefined : card.character)
          }}>Stroke order</button>
      </li>)}
    </StudyDeck>
    {strokeKanji && <StrokeOrder key={strokeKanji} kana={strokeKanji} onClose={() => {
      setStrokeKanji(undefined)
      strokeTrigger.current?.focus()
    }} />}
    <div className="actions">
      {question ? <button className="primary" disabled={saving} onClick={() => onScreen({ index: lessonIndex, practice: true })}>
        Resume practice · Question {answers.length + 1} of {questions.length}
      </button> : <button className="primary" disabled={saving}
        onClick={() => void save(lessonIndex, buildKanjiPractice(Math.random, lesson.cards))}>Start lesson practice</button>}
      {result && <button disabled={saving} onClick={() => onScreen({ index: lessonIndex, practice: true })}>View last practice result</button>}
    </div>
    {saveStatus}
  </section>
}
