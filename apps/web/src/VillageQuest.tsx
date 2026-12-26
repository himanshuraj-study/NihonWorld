import { useEffect, useRef, useState } from 'react'
import { KanaChoices } from './KanaChoices.tsx'
import { Avatar } from './AvatarPreview.tsx'
import { defaultLook } from './avatar.ts'
import { claimQuestReward, loadQuestReward } from './guestProgress.ts'
import { accountQuest, saveWords } from './accountVillage.ts'
import { trailQuest, type Quest } from './noticeboardQuest.ts'
import { checkpointKey, greeting, readCheckpoint } from './npcMemory.ts'
import type { LessonId } from './vowels.ts'

export function VillageQuest({ owner, quest, name, passed, onClose }: {
  owner: string | null
  quest: Quest; name: string; passed: LessonId[]; onClose: () => void
}) {
  const guide = quest.id === trailQuest.id
  const speaker = guide ? 'Aoi' : 'Sensei'
  const location = guide ? 'North trail' : 'School square'
  const [topic, setTopic] = useState<'welcome' | 'story' | 'hint'>('welcome')
  const [memory, setMemory] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [checkpointFailed, setCheckpointFailed] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const restored = useRef<string[]>([])
  const [phase, setPhase] = useState<'intro' | 'puzzle' | 'result'>('intro')
  const [index, setIndex] = useState(0)
  const [answer, setAnswer] = useState<string>()
  const [reward, setReward] = useState<Awaited<ReturnType<typeof claimQuestReward>>>()
  const [savedXp, setSavedXp] = useState<number>()
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle')
  const title = useRef<HTMLHeadingElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const prompt = quest.prompts[index]
  const correct = answer === prompt.kana

  useEffect(() => {
    let active = true
    void (owner ? accountQuest(owner, quest) : loadQuestReward(quest)).then(value => {
      if (!active) return
      setSavedXp(value?.xp)
      if (value && 'index' in value) {
        setIndex(value.index)
        restored.current = quest.prompts.slice(0, value.index).map(word => word.kana)
      } else if (!owner && !value) {
        try {
          setIndex(readCheckpoint(quest, localStorage.getItem(checkpointKey(quest))))
        } catch {
          setCheckpointFailed(true)
        }
      }
      setMemory('ready')
    }).catch(() => {
      if (active) setMemory('failed')
    })
    return () => { active = false }
  }, [quest, owner])
  useEffect(() => { title.current?.focus() }, [phase, index])
  useEffect(() => {
    if (answer !== undefined) next.current?.focus()
  }, [answer])

  async function saveReward() {
    setSaveState('saving')
    try {
      const result = owner ? await saveWords(owner, quest, restored.current) : await claimQuestReward(quest)
      setReward(result)
      setSavedXp(result.xp)
      setSaveState('saved')
      if (owner) return
      try {
        localStorage.removeItem(checkpointKey(quest))
      } catch {
        // A completed reward takes precedence over any old checkpoint.
      }
    } catch {
      setSaveState('failed')
    }
  }

  async function choose(option: string) {
    if (answer !== undefined) return
    setAnswer(option)
    if (option !== prompt.kana) return
    if (owner) restored.current[index] = option
    if (savedXp !== undefined || memory !== 'ready') return
    if (index + 1 === quest.prompts.length) return
    try {
      if (owner) {
        setSyncing(true)
        await saveWords(owner, quest, restored.current.slice())
      } else localStorage.setItem(checkpointKey(quest), String(index + 1))
      setCheckpointFailed(false)
    } catch {
      setCheckpointFailed(true)
    } finally {
      setSyncing(false)
    }
  }

  function advance() {
    if (answer === undefined) return
    if (correct && index + 1 === quest.prompts.length) {
      setPhase('result')
      void saveReward()
      return
    }
    setAnswer(undefined)
    if (correct) setIndex(index + 1)
    else title.current?.focus()
  }

  return (
    <main className="welcome village-quest" data-quest={guide ? 'trail' : 'noticeboard'}>
      {phase === 'puzzle' && <StudyTime active />}
      <p className="eyebrow">{location} / Language quest</p>
      <h1 ref={title} tabIndex={-1}>{phase === 'result' ? quest.result : quest.title}</h1>

      {memory === 'loading' && <p role="status">Checking quest progress…</p>}
      {syncing && <p role="status">Saving your place…</p>}
      {checkpointFailed && phase !== 'result' && <p role="status">Couldn’t save your place. Finish in one visit to keep your progress.</p>}
      {phase === 'intro' && memory !== 'loading' && (
        <>
          <section className="dialogue-card village-dialogue">
            <div aria-hidden="true">
              <Avatar sensei={!guide} look={guide ? { style: 'Bun', color: 'Jade' } : defaultLook} />
            </div>
            <div><strong>{speaker}</strong>
              <small>{location}</small>
              <p className="sensei-line" aria-live="polite">
                {topic === 'welcome' && <>{name && `Hi, ${name}! `}{memory === 'failed' ? quest.intro : greeting(quest, passed, savedXp !== undefined, index)}</>}
                {topic === 'story' && (guide ? 'On the trail we call out and listen for an echo. Can you hear your own voice coming back?' : 'We meet at the station in the morning. Then we take the train to the sea!')}
                {topic === 'hint' && (guide ? 'Say か・き・く・け・こ slowly. Which sound starts the word on each card?' : 'Try saying あ・い・う・え・お. Each word on the board begins with one of these vowels.')}
              </p>
            </div>
          </section>
          <p className="notice">{memory === 'failed' ? 'Quest history unavailable. You can still play.' : savedXp === undefined ? `First completion reward · ${quest.xp} XP` : `Quest complete · ${savedXp} XP already earned`}</p>
          <div className="actions">
            <button className="primary" onClick={() => setPhase('puzzle')}>{savedXp !== undefined ? 'Replay quest' : index ? `Resume at word ${index + 1}` : 'Start quest'}</button>
            <button aria-pressed={topic === 'story'} onClick={() => setTopic(topic === 'story' ? 'welcome' : 'story')}>{guide ? 'How do we play?' : 'Where are we going?'}</button>
            <button aria-pressed={topic === 'hint'} onClick={() => setTopic(topic === 'hint' ? 'welcome' : 'hint')}>Give me a hint</button>
            <button disabled={syncing} onClick={onClose}>Back to village</button>
          </div>
        </>
      )}

      {phase === 'puzzle' && (
        <>
          <div className="quest-progress">
            <p>{guide ? 'Card' : 'Word'} {index + 1} of {quest.prompts.length} · {index + Number(correct)} restored</p>
            <progress className="level-progress" aria-label={guide ? 'Trail cards restored' : 'Noticeboard words restored'}
              value={index + Number(correct)} max={quest.prompts.length} />
          </div>
          <div className="quest-notice quest-word kana" lang="ja">
            <span className="quest-gap">{correct ? prompt.kana : '□'}</span>{prompt.word.slice(1)}
          </div>
          <p className="quest-clue">Which kana starts the word for <strong>{prompt.meaning}</strong>?</p>
          <KanaChoices options={prompt.choices} answer={answer} correctAnswer={prompt.kana} onSelect={choose} />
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
              {answer !== undefined && !correct ? 'Try again' : index + 1 === quest.prompts.length ? 'Finish quest' : 'Next word'}
            </button>
            <button disabled={syncing} onClick={onClose}>Back to village</button>
          </div>
        </>
      )}

      {phase === 'result' && (
        <>
          <p className="quest-farewell">
            “{quest.thanks}”<small>— {speaker}</small>
          </p>
          <p className="notice" role="status">
            {saveState === 'saving' && 'Saving your quest reward…'}
            {saveState === 'failed' && 'Your reward could not be saved. Please try again.'}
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
