import { useEffect, useRef, useState } from 'react'
import { KanaChoices } from './KanaChoices.tsx'
import { claimNoticeboardReward, loadNoticeboardReward } from './guestProgress.ts'
import { noticeboardQuest } from './noticeboardQuest.ts'

export function VillageQuest({ onClose }: { onClose: () => void }) {
  const [phase, setPhase] = useState<'intro' | 'puzzle' | 'result'>('intro')
  const [index, setIndex] = useState(0)
  const [answer, setAnswer] = useState<string>()
  const [reward, setReward] = useState<Awaited<ReturnType<typeof claimNoticeboardReward>>>()
  const [savedXp, setSavedXp] = useState<number>()
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle')
  const title = useRef<HTMLHeadingElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const prompt = noticeboardQuest.prompts[index]
  const correct = answer === prompt.kana

  useEffect(() => {
    let active = true
    void loadNoticeboardReward().then(value => {
      if (active) setSavedXp(value?.xp)
    }).catch(() => {
      // The quest can still be played. A save failure is shown when claiming the reward.
    })
    return () => { active = false }
  }, [])
  useEffect(() => { title.current?.focus() }, [phase, index])
  useEffect(() => {
    if (answer !== undefined) next.current?.focus()
  }, [answer])

  async function saveReward() {
    setSaveState('saving')
    try {
      const result = await claimNoticeboardReward()
      setReward(result)
      setSavedXp(result.xp)
      setSaveState('saved')
    } catch {
      setSaveState('failed')
    }
  }

  function advance() {
    if (answer === undefined) return
    if (correct && index + 1 === noticeboardQuest.prompts.length) {
      setPhase('result')
      void saveReward()
      return
    }
    setAnswer(undefined)
    if (correct) setIndex(value => value + 1)
    else title.current?.focus()
  }

  return (
    <main className="welcome">
      {phase === 'puzzle' && <StudyTime active />}
      <p className="eyebrow">Village / Language quest</p>
      <h1 ref={title} tabIndex={-1}>{phase === 'result' ? 'Noticeboard restored' : noticeboardQuest.title}</h1>

      {phase === 'intro' && (
        <>
          <p>The schoolteacher needs help restoring three words on the village noticeboard for a trip to the sea.</p>
          <div className="quest-notice">
            <p><strong>Schoolteacher</strong></p>
            <p>“A few kana have faded. Use the English clues to put the missing characters back.”</p>
          </div>
          <p className="notice">{savedXp === undefined ? `First completion reward · ${noticeboardQuest.xp} XP` : `Quest complete · ${savedXp} XP already earned`}</p>
          <div className="actions">
            <button className="primary" onClick={() => setPhase('puzzle')}>{savedXp === undefined ? 'Start quest' : 'Replay quest'}</button>
            <button onClick={onClose}>Back to village</button>
          </div>
        </>
      )}

      {phase === 'puzzle' && (
        <>
          <p>Word {index + 1} of {noticeboardQuest.prompts.length} · {prompt.meaning}</p>
          <div className="quest-notice quest-word kana" lang="ja">
            <span className="quest-gap">{correct ? prompt.kana : '□'}</span>{prompt.word.slice(1)}
          </div>
          <KanaChoices options={prompt.choices} answer={answer} onSelect={option => setAnswer(previous => previous ?? option)} />
          {answer !== undefined && (
            <p className="notice" role="status">
              {correct ? (
                <>Restored. <span lang="ja">{prompt.word}</span> ({prompt.wordReading}) means <strong>{prompt.meaning}</strong>.</>
              ) : (
                <>You chose <span lang="ja">{answer}</span>. The word for {prompt.meaning} starts with <strong><span lang="ja">{prompt.kana}</span></strong>. Try it again.</>
              )}
            </p>
          )}
          <div className="actions">
            <button ref={next} className="primary" disabled={answer === undefined} onClick={advance}>
              {answer !== undefined && !correct ? 'Try again' : index + 1 === noticeboardQuest.prompts.length ? 'Finish quest' : 'Next word'}
            </button>
            <button onClick={onClose}>Back to village</button>
          </div>
        </>
      )}

      {phase === 'result' && (
        <>
          <p>“Thank you! Now everyone knows to meet at the station in the morning for our trip to the sea.”</p>
          <p className="notice" role="status">
            {saveState === 'saving' && 'Saving your quest reward…'}
            {saveState === 'failed' && 'Your reward could not be saved in this browser.'}
            {reward && (reward.firstCompletion ? <span className="earned">✦ Quest complete · +{reward.xp} XP</span> : 'Quest replay complete · reward already earned')}
          </p>
          <div className="actions">
            {saveState === 'failed' && <button className="primary" onClick={() => void saveReward()}>Retry save</button>}
            <button disabled={saveState === 'saving'} onClick={onClose}>Back to village</button>
          </div>
        </>
      )}
    </main>
  )
}
import { StudyTime } from './StudyTime.tsx'
