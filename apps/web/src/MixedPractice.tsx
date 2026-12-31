import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import { planQuestions, type PlanRound } from './studyPlan.ts'
import { KanaChoices } from './KanaChoices.tsx'
import { Flashcards } from './Flashcards.tsx'
import { SenseiCorrection } from './SenseiCorrection.tsx'
import { PracticeAnalytics } from './PracticeAnalytics.tsx'
import { StudyTime } from './StudyTime.tsx'
import { mastery, recommend } from './mastery.ts'
import { ListeningPrompt, Matching, TypingPrompt } from './PracticePrompts.tsx'
import { mistakeNotebook, practiceLength, ratings } from './practice.ts'
import { loadPracticeHistory, savePracticeSession } from './guestProgress.ts'
import { loadAccountPractice, saveAccountPractice } from './accountLearning.ts'
import { challengeBonus, challengeDays, localDay, practiceEarned } from './rewards.ts'
import { challengeSize, challengeTarget, dailyQuestions, passedChallenge } from './practice.ts'
import { buildPractice, missedQuestions, practiceReview, type PracticeQuestion, type PracticeSession } from './practice.ts'
import type { LessonId } from './vowels.ts'

type Mode = NonNullable<PracticeSession['mode']>
const labels = { mixed: 'Mixed practice', typing: 'Typing', listening: 'Listening', matching: 'Matching', cards: 'Flashcards' }
const modes = [
  ['mixed', 'あ', 'Choose the reading'],
  ['cards', '▤', 'Reveal and rate'],
  ['typing', 'Aa', 'Type from memory'],
  ['listening', '♫', 'Identify the sound'],
  ['matching', '↔', 'Pair kana and readings'],
] as const

export function MixedPractice({ completed, owner, planRound, onClose }: {
  completed: readonly LessonId[]; owner: string | null; planRound?: PlanRound; onClose: () => void
}) {
  const [questions, setQuestions] = useState<PracticeQuestion[]>([])
  const [firstAnswers, setFirstAnswers] = useState<string[]>([])
  const [retryAnswers, setRetryAnswers] = useState<string[]>([])
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState<'ready' | 'first' | 'retry' | 'results' | 'cards' | 'matching'>('ready')
  const [mode, setMode] = useState<Mode>('mixed')
  const [history, setHistory] = useState<PracticeSession[]>([])
  const [historyFailed, setHistoryFailed] = useState(false)
  const notebook = useMemo(() => mistakeNotebook(history, completed), [history, completed])
  const [showRecovered, setShowRecovered] = useState(false)
  const pending = notebook.filter(entry => !entry.recovered)
  const entries = showRecovered ? notebook.filter(entry => entry.recovered) : pending
  const [finished, setFinished] = useState<PracticeSession>()
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle')
  const evidence = mastery(history)
  const mastered = [...evidence].filter(([, item]) => item.mastered).map(([kana]) => kana)
  const [loaded, setLoaded] = useState(false)
  const [earned, setEarned] = useState(0)
  const [now, setNow] = useState(Date.now)
  const [daily, setDaily] = useState(false)
  const wins = useMemo(() => challengeDays(history), [history])
  const wonToday = wins.has(localDay(now))
  const { due, next: nextDue, recent, review } = practiceReview(history, completed, now)
  const suggestion = recommend(completed, evidence, due, review.map(item => item.kana))
  useEffect(() => {
    const midnight = new Date(now).setHours(24, 0, 0, 0)
    const timer = window.setTimeout(() => setNow(Date.now()), Math.max(0, Math.min(nextDue ?? midnight, midnight) - Date.now()))
    return () => window.clearTimeout(timer)
  }, [nextDue, now])
  const heading = useRef<HTMLHeadingElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const misses = missedQuestions(questions, firstAnswers)
  const retry = phase === 'retry'
  const round = retry ? misses : questions
  const item = round[index]
  const answer = (retry ? retryAnswers : firstAnswers)[index]

  const preparingPlan = Boolean(planRound && !loaded)
  useEffect(() => { heading.current?.focus() }, [phase, index, preparingPlan])
  useEffect(() => {
    if ((phase === 'first' || phase === 'retry') && answer !== undefined) next.current?.focus()
  }, [phase, answer])
  const openPlanRound = useEffectEvent((saved: PracticeSession[]) => {
    if (!planRound) return
    const round = planQuestions(planRound, saved, completed, Date.now())
    begin('mixed', round, planRound === 'challenge')
  })
  useEffect(() => {
    let active = true
    void (owner ? loadAccountPractice(owner) : loadPracticeHistory()).then(saved => {
      if (!active) return
      setHistory(current => [...saved.filter(session => !current.some(item => item.id === session.id)), ...current])
      openPlanRound(saved)
    }).catch(() => {
      if (active) setHistoryFailed(true)
    }).finally(() => {
      if (active) setLoaded(true)
    })
    return () => { active = false }
  }, [owner])

  function start(mode: Mode, priority = [...practiceReview(history, completed).due, ...review.map(item => item.kana)]) {
    begin(mode, buildPractice(completed, Math.random, [...new Set(priority)].slice(0, practiceLength), mode === 'listening'))
  }

  function reviewMistakes(kana: string[]) {
    const selected = new Set(kana.slice(0, practiceLength))
    const round = buildPractice(completed, Math.random, [...selected])
    begin('mixed', round.filter(question => selected.has(question.kana)))
  }

  function startChallenge() {
    const focus = [...new Set([...due, ...review.map(item => item.kana)])]
    begin('mixed', dailyQuestions(completed, focus), true)
  }

  function begin(mode: Mode, session: PracticeQuestion[], challenge = false) {
    if (session.length === 0) return
    setDaily(challenge)
    setQuestions(session)
    setFirstAnswers([])
    setRetryAnswers([])
    setIndex(0)
    setFinished(undefined)
    setSaveState('idle')
    setMode(mode)
    setPhase(mode === 'cards' || mode === 'matching' ? mode : 'first')
  }

  function finish(result: PracticeSession) {
    const session = { ...result, mode, activityDay: localDay(result.finishedAt) }
    setFinished(session)
    setPhase('results')
    void persist(session)
  }

  async function persist(session: PracticeSession) {
    setSaveState('saving')
    try {
      if (owner) {
        const inserted = await saveAccountPractice(owner, session)
        const saved = await loadAccountPractice(owner)
        setEarned(inserted ? practiceEarned(saved, session.id) : 0)
        setHistory(saved)
      } else {
        setEarned(await savePracticeSession(session))
        setHistory(current => [...current.filter(item => item.id !== session.id), session])
      }
      setNow(Date.now())
      setSaveState('saved')
    } catch {
      setSaveState('failed')
    }
  }

  function select(reading: string) {
    const save = retry ? setRetryAnswers : setFirstAnswers
    save(answers => answers.length === index ? [...answers, reading] : answers)
  }

  function advance() {
    if (answer === undefined) return
    if (index + 1 < round.length) {
      setIndex(index + 1)
    } else if (!retry && misses.length) {
      setIndex(0)
      setPhase('retry')
    } else {
      const correctionByKana = new Map(misses.map((question, i) => [question.kana, retryAnswers[i]]))
      const session = {
        id: crypto.randomUUID(),
        finishedAt: Date.now(),
        answers: questions.map(({ lessonId, kana, reading }, i) => ({
          ...(daily && { dailyChallenge: true }),
          lessonId, kana, expected: reading, submitted: firstAnswers[i], correction: correctionByKana.get(kana),
        })),
      }
      finish(session)
    }
  }

  const flashResults = finished?.answers[0]?.rating !== undefined
  const title = retry ? 'Try missed kana again' : phase === 'results' ? 'Practice results' :
    phase === 'ready' ? 'Hiragana practice' : daily ? 'Daily challenge' : labels[mode]

  if (preparingPlan) return <main className="welcome study"><p role="status">Preparing practice…</p></main>
  return (
    <main className={`welcome study practice ${phase}`}>
      {!owner && phase !== 'ready' && phase !== 'results' && <StudyTime active />}
      <p className="eyebrow">Practice / Hiragana</p>
      <h1 tabIndex={-1} ref={heading}>{title}</h1>
      {(phase === 'first' || retry) && <progress className="level-progress" aria-label="Round progress" value={index + 1} max={round.length} />}
      {phase === 'results' && saveState === 'saved' && earned > 0 && <p className="earned" role="status">✦ +{earned} XP</p>}
      {loaded && !historyFailed && (phase === 'ready' || (phase === 'results' && saveState === 'saved')) && (
        <div role="status">
          {due.length > 0 && <p>Due now ({due.length}) · <span lang="ja">{due.slice(0, 10).join('、')}</span></p>}
          {!due.length && nextDue && <p>Next review · {new Date(nextDue).toLocaleString()}</p>}
          {!due.length && !nextDue && <p>{history.length ? 'All scheduled reviews complete.' : 'Your first review is due one day after practice.'}</p>}
        </div>
      )}
      {phase === 'ready' && (
        <>
          {loaded && !historyFailed && completed.length > 0 && (
            <section className="notice daily-challenge">
              <h2>{wonToday ? '✓ Daily challenge complete' : 'Daily challenge'}</h2>
              <p>{wonToday ? `Today’s +${challengeBonus} XP bonus is saved. Come back tomorrow for another challenge.` :
                `Get ${challengeTarget} of ${challengeSize} right on your first try for +${challengeBonus} bonus XP. Due and missed kana come first.`}</p>
              {wins.size > 0 && <p>Challenge days won · {wins.size}</p>}
              {!wonToday && <button className="primary" onClick={startChallenge}>Start daily challenge →</button>}
            </section>
          )}
          <p>Review up to 10 kana from lessons you’ve passed.</p>
          {loaded && !historyFailed && suggestion.focus.length > 0 && (
            <section className="notice recommended">
              <p>{suggestion.reason} · <span lang="ja">{suggestion.focus.slice(0, 5).join('、')}</span></p>
              <button className="primary" onClick={() => start(suggestion.mode, suggestion.focus)}>
                Recommended · {labels[suggestion.mode]}
              </button>
            </section>
          )}
          {loaded && !historyFailed && (
            <details className="notice">
              <summary>Mastered kana · {mastered.length}</summary>
              <p>Recognize, type and identify each sound on the first try across at least two days. Two consecutive misses reset that kana.</p>
              {mastered.length > 0 && <p lang="ja">{mastered.join('、')}</p>}
              <p>For を, use the sentence to identify the particle that sounds like お.</p>
            </details>
          )}
          {loaded && !historyFailed && <PracticeAnalytics history={history} completed={completed} onReview={reviewMistakes} />}
          {loaded && !historyFailed && (
            <details className="notice mistake-notebook">
              <summary>Mistake notebook · {pending.length} to review</summary>
              {notebook.length === 0 ? <p>Missed kana will appear here after you finish a practice session.</p> : <>
                <div className="actions" role="group" aria-label="Notebook filter">
                  <button aria-pressed={!showRecovered} onClick={() => setShowRecovered(false)}>To review ({pending.length})</button>
                  <button aria-pressed={showRecovered} onClick={() => setShowRecovered(true)}>Recalled ({notebook.length - pending.length})</button>
                </div>
                <p>{showRecovered ? 'You got these right on the first try in a later session.' :
                  'A first-try success in a later session moves a kana to Recalled.'}</p>
                {entries.length > 0 && <>
                  <button className="primary" onClick={() => reviewMistakes(entries.map(entry => entry.kana))}>
                    Practise {Math.min(entries.length, practiceLength)} kana
                  </button>
                  <ul>
                    {entries.map(entry => (
                      <li key={entry.kana}>
                        <strong lang="ja">{entry.kana}</strong>
                        <div>
                          <b>{entry.reading}</b> · {entry.submitted ? `You answered “${entry.submitted}”` : 'Forgot on a flashcard'}
                          <small>Missed {entry.misses} {entry.misses === 1 ? 'time' : 'times'} · Last missed {new Date(entry.lastMiss).toLocaleDateString()}</small>
                        </div>
                        <button aria-label={`Practise ${entry.kana}`} onClick={() => reviewMistakes([entry.kana])}>Practise</button>
                      </li>
                    ))}
                  </ul>
                </>}
              </>}
            </details>
          )}
          <div className="modes">
            {modes.map(([id, icon, description]) => (
              <button key={id} disabled={!loaded} onClick={() => start(id)}>
                <span aria-hidden="true">{icon}</span>
                <strong>{labels[id]}</strong>
                <small>{description}</small>
              </button>
            ))}
          </div>
          {recent.length > 0 && (
            <section className="notice" aria-labelledby="recent-practice-heading">
              <h2 id="recent-practice-heading">Recent practice</h2>
              <ul>
                {recent.map(session => (
                  <li key={session.id}>
                    {new Date(session.finishedAt).toLocaleDateString()} · {session.answers[0]?.rating
                      ? `Flashcards · ${session.answers.filter(item => item.rating === 'Forgot').length} of ${session.answers.length} forgotten`
                      : `${labels[session.mode ?? 'mixed']} · ${session.answers.filter(item => item.submitted === item.expected).length} / ${session.answers.length} on the first try`}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {historyFailed && <p className="notice" role="status">Saved practice history could not be loaded. You can still practise.</p>}
          <div className="actions">
            <button onClick={onClose}>Back to lessons</button>
          </div>
        </>
      )}

      {phase === 'cards' && (
        <Flashcards questions={questions} onExit={() => setPhase('ready')} onFinish={finish} />
      )}
      {phase === 'matching' && (
        <>
          <Matching questions={questions} onFinish={finish} />
          <button onClick={() => setPhase('ready')}>Exit without saving</button>
        </>
      )}
      {(phase === 'first' || retry) && item && (
        <>
          <p>{retry ? 'Correction' : 'Question'} {index + 1} of {round.length}. {mode === 'typing' ? 'Type the Romaji chart label.' : mode === 'listening' ? 'Listen before answering.' : 'Choose the matching kana chart label.'}</p>
          {mode === 'typing' ? (
            <TypingPrompt key={phase + index} item={item} answer={answer} onSelect={select} />
          ) : mode === 'listening' ? (
            <ListeningPrompt key={phase + index} item={item} answer={answer} onSelect={select} />
          ) : (
            <>
              <div className="prompt kana" lang="ja">{item.kana}</div>
              <KanaChoices options={item.options} answer={answer} correctAnswer={item.reading} onSelect={select} />
            </>
          )}
          {answer !== undefined && (
            <p className="notice study-feedback" data-correct={answer === item.reading} role="status">
              {answer === item.reading ? 'Correct.' : `Your answer was ${answer}.`}{' '}
              <span lang="ja">{item.kana}</span> is labeled <strong>{item.reading}</strong>.
              {item.kana === 'を' && ' As a particle, it usually sounds like o.'}
            </p>
          )}
          {mode === 'mixed' && answer !== undefined && answer !== item.reading && (
            <SenseiCorrection key={phase + index} item={item} answer={answer} />
          )}
          <div className="actions">
            <button ref={next} className="primary" disabled={answer === undefined} onClick={advance}>
              {index + 1 < round.length ? 'Next question' : (!retry && misses.length ? 'Review missed kana' : 'See practice results')}
            </button>
            <button onClick={onClose}>Back to lessons</button>
          </div>
        </>
      )}

      {phase === 'results' && (
        <>
          {daily && finished && saveState === 'saved' && (
            <section className="notice daily-challenge">
              <h2>{passedChallenge(finished) ? 'Challenge passed!' : 'Keep practising'}</h2>
              {wonToday ? <p>Today’s bonus is saved · {wins.size} challenge days won</p> : <>
                <p>Aim for {challengeTarget} correct before the correction round.</p>
                <button onClick={startChallenge}>Retry daily challenge</button>
              </>}
            </section>
          )}
          {flashResults ? (
            <section>
              <h2>First ratings</h2>
              {ratings.map(rating => (
                <p key={rating}>{rating} · {finished?.answers.filter(answer => answer.rating === rating).length}</p>
              ))}
              {finished?.answers.filter(answer => answer.retryRating).map(answer => (
                <p key={answer.kana}><span lang="ja">{answer.kana}</span> · {answer.expected} · Retry {answer.retryRating}</p>
              ))}
            </section>
          ) : <p className="score">{finished?.answers.filter(entry => entry.expected === entry.submitted).length} / {questions.length} correct on the first try</p>}
          {mode === 'matching' && finished?.answers.filter(entry => entry.attempts && entry.attempts.length > 1).map(entry => (
            <p key={entry.kana}>{entry.kana} · {entry.expected} · {entry.attempts?.length} attempts</p>
          ))}
          {misses.length > 0 && (
            <>
              <p>{misses.length - missedQuestions(misses, retryAnswers).length} / {misses.length} correct in the correction round</p>
              <ul className="corrections" aria-label="Kana missed on the first try">
                {misses.map(({ kana, reading }, i) => (
                  <li key={kana}><span lang="ja">{kana}</span> · <strong>{reading}</strong> · {retryAnswers[i] === reading ? 'Correct on retry' : 'Keep practising'}</li>
                ))}
              </ul>
            </>
          )}
          <p className="notice" role="status">
            {saveState === 'saving' && 'Saving practice results…'}
            {saveState === 'saved' && (owner ? 'Practice results synced to your account.' : 'Practice results saved in this browser.')}
            {saveState === 'failed' && (owner ? 'Couldn’t confirm account sync. Try saving again.' : 'Practice results could not be saved in this browser.')}
          </p>
          <div className="actions">
            {saveState === 'failed' && finished && <button onClick={() => void persist(finished)}>Retry save</button>}
            <button className="primary" onClick={() => start(mode)} disabled={saveState === 'saving'}>New practice session</button>
            <button onClick={() => setPhase('ready')} disabled={saveState === 'saving'}>Choose practice mode</button>
            <button onClick={onClose} disabled={saveState === 'saving'}>Back to lessons</button>
          </div>
        </>
      )}
    </main>
  )
}
