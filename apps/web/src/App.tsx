import { useEffect, useRef, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { loadPracticeHistory, saveProgress } from './guestProgress.ts'
import { loadAccountLessons, loadGuestLessons, uploadLessons, type LessonProgress } from './accountProgress.ts'
import { accountLessonTarget, loadLastAccountLesson, saveLastAccountLesson } from './accountLessonResume.ts'
import { loadAccountAvatar, loadAccountPractice, saveAccountAvatar, type AccountAvatar } from './accountLearning.ts'
import { mastery } from './mastery.ts'
import { usePronunciation } from './usePronunciation.ts'
import { StrokeOrder, type StrokeKana } from './StrokeOrder.tsx'
import { MixedPractice } from './MixedPractice.tsx'
import { GuestRewards } from './GuestRewards.tsx'
import { earnedLook } from './rewards.ts'
import { Avatar } from './AvatarPreview.tsx'
import { defaultLook } from './avatar.ts'
import { GuestSettings } from './GuestSettings.tsx'
import { DemoAccount } from './DemoAccount.tsx'
import { AccountDashboard } from './AccountDashboard.tsx'
import { DailyStudyPlan } from './DailyStudyPlan.tsx'
import type { PlanRound } from './studyPlan.ts'
import { useHomePractice } from './useHomePractice.ts'
import { LearningLibrary, type LibraryScreen, type LibraryView } from './LearningLibrary.tsx'
import { LearningOverview } from './LearningOverview.tsx'
import { Players } from './Players.tsx'
import { EmailAccount } from './EmailAccount.tsx'
import { accountDisplayName, accountHome, applyAccountSession, type AccountSession } from './accountSession.ts'
import { ChangePassword } from './ChangePassword.tsx'
import { auth, initialAuthCallback } from './auth.ts'
import { invalidAuthLink, readAuthCallback } from './authCallback.ts'
import { PasswordRecovery } from './PasswordRecovery.tsx'
import { closeDemoSession, readDemoSession } from './demoAccounts.ts'
import { StudyTime } from './StudyTime.tsx'
import { KanaLessonPath } from './KanaLessonPath.tsx'
import { loadSettings } from './settings.ts'
import { noticeboardQuest, trailQuest } from './noticeboardQuest.ts'
import { VillageQuest } from './VillageQuest.tsx'
import { KanaChoices } from './KanaChoices.tsx'
import { QuestJournal } from './QuestJournal.tsx'
import { SenseiTutor, type StudyTool } from './SenseiTutor.tsx'
import { GuestVillage } from './GuestVillage.tsx'
import { villageStart } from './villageMap.ts'
import { basicLessonIds, isLessonUnlocked, lessonIds, lessons, nextLesson, passMark, scoreAssessment, type AssessmentResult, type LessonId } from './vowels.ts'
import { kanaMark, kanaRecordingPath } from './modifiedKana.ts'
import { rhythmLesson, rhythmRecordingPath } from './kanaRhythm.ts'
import { JumpToRhythmListening, KanaRhythmListening } from './KanaRhythmListening.tsx'
import { useScreenHistory } from './useScreenHistory.ts'
import './mobileHome.css'
import { StudyDeck } from './StudyDeck.tsx'

const copyrightYear = new Date().getFullYear()

type Page = 'hiragana' | 'welcome' | 'lesson' | 'assessment' | 'result' | 'practice' | 'village' | 'journal' | 'quest' | 'trailQuest' | 'account' | 'tutor' | 'library' | 'players'
type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'
const phoneTabs = [
  ['Home', 'M3 10 12 3l9 7v11h-6v-7H9v7H3Z'],
  ['Learn', 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14'],
  ['Village', 'M2 4q10 3 20 0M4 10h16M7 6 6 21M17 6l1 15M12 6v4'],
  ['Tools', 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'],
  ['Progress', 'M3 20h18M5 16v-5m7 5V4m7 12V8'],
] as const
type PhoneTab = Exclude<typeof phoneTabs[number][0], 'Village'>
type Screen = {
  phoneTab?: PhoneTab
  page: Page
  planRound?: PlanRound
  lessonId?: LessonId
  attempt?: number
  library?: LibraryScreen
  tool?: StudyTool
  createAccount?: boolean
}

function App() {
  const [account, setAccount] = useState<AccountSession>(() => ({
    session: auth ? undefined : null,
    awaitingCallback: Boolean(auth && initialAuthCallback === 'code'),
    recoveryOwner: null,
  }))
  const [accountNotice, setAccountNotice] = useState(initialAuthCallback === 'error' ? invalidAuthLink : '')
  useEffect(() => {
    const { data } = auth?.onAuthStateChange((event, session) => {
      setAccount(previous => applyAccountSession(previous, event, session))
    }) ?? {}
    return () => data?.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!auth || initialAuthCallback === 'none') return
    let active = true
    void auth.initialize().then(({ error }) => {
      if (!active) return
      const current = new URL(window.location.href)
      if (!error && readAuthCallback(current) === 'none') return
      setAccount(previous => ({ ...previous, awaitingCallback: false }))
      setAccountNotice(invalidAuthLink)
      for (const key of ['code', 'error', 'error_code', 'error_description', 'sb_flow_id']) current.searchParams.delete(key)
      const fragment = new URLSearchParams(current.hash.slice(1))
      if (['error', 'error_code', 'error_description'].some(key => fragment.has(key))) current.hash = ''
      window.history.replaceState(window.history.state, '', current)
    })
    return () => { active = false }
  }, [])

  const home = accountHome(account)
  if (auth && home.kind === 'recovery') return <PasswordRecovery auth={auth} owner={home.owner} onClose={message => {
    setAccountNotice(message)
    setAccount(previous => ({ ...previous, recoveryOwner: null }))
  }} />
  if (home.kind === 'checking') return <main className="welcome study">
    <h1>NihonWorld</h1><p role="status">Checking your account…</p>
  </main>
  const user = home.kind === 'account' ? home.user : null
  return <LearningApp key={user?.id ?? 'guest'} user={user} accountNotice={accountNotice} />
}

function SakuraMark() {
  return <span className="sakura-mark" aria-hidden="true">
    {[0, 1, 2, 3, 4].map(petal => <span key={petal} style={{ transform: `rotate(${petal * 72}deg)` }}><i /></span>)}
  </span>
}

function LearningApp({ user, accountNotice }: {
  user: User | null; accountNotice: string
}) {
  const owner = user?.id ?? null
  const { route, navigate } = useScreenHistory<Screen>({
    page: auth && !owner && initialAuthCallback !== 'none' ? 'account' : 'welcome',
  })
  const [attempt, setAttempt] = useState(0)
  const page = (route.page === 'assessment' || route.page === 'result') && route.attempt !== attempt
    ? 'lesson' : route.page
  const lessonId = route.lessonId ?? 'hiragana-vowels'
  const library = route.library ?? { view: 'guide' }
  const createAccount = route.createAccount ?? false
  function setPage(next: Page) {
    navigate(next === 'lesson' ? { page: next, lessonId } : { page: next })
  }
  const [demoHandle, setDemoHandle] = useState(readDemoSession)
  const [villagePosition, setVillagePosition] = useState(villageStart)
  const pronunciation = usePronunciation(page === 'lesson')
  const [progress, setProgress] = useState<LessonProgress>({})
  const [loading, setLoading] = useState(true)
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [lastAccountLesson, setLastAccountLesson] = useState(() => owner ? loadLastAccountLesson(owner) : undefined)
  const [storageWarning, setStorageWarning] = useState(false)
  const [settings, setSettings] = useState(loadSettings)
  const [accountAvatar, setAccountAvatar] = useState<AccountAvatar>()
  const [avatarFailed, setAvatarFailed] = useState(false)
  const settingsDialog = useRef<HTMLDialogElement>(null)
  const changePasswordButton = useRef<HTMLButtonElement>(null)
  const [changingPassword, setChangingPassword] = useState(false)
  const profileDialog = useRef<HTMLDialogElement>(null)
  const profileEditHeading = useRef<HTMLHeadingElement>(null)
  const editProfileButton = useRef<HTMLButtonElement>(null)
  const [editingProfile, setEditingProfile] = useState(false)
  const aboutSettings = useRef<HTMLDetailsElement>(null)
  const menu = useRef<HTMLDetailsElement>(null)
  const [settingsSession, setSettingsSession] = useState(0)
  const [signingOut, setSigningOut] = useState(false)
  const [accountMessage, setAccountMessage] = useState('')
  const accountsAvailable = Boolean(auth) || import.meta.env.DEV
  const hasSession = auth ? Boolean(user) : import.meta.env.DEV && Boolean(demoHandle)
  useEffect(() => {
    if (!profileDialog.current?.open) return
    const target = editingProfile ? profileEditHeading.current : editProfileButton.current
    target?.focus()
  }, [editingProfile])

  useEffect(() => {
    document.documentElement.classList.toggle('large-text', settings.largeText)
    return () => { document.documentElement.classList.remove('large-text') }
  }, [settings.largeText])

  function openSettings(showAbout = false) {
    setChangingPassword(false)
    setSettingsSession(session => session + 1)
    if (aboutSettings.current) aboutSettings.current.open = showAbout
    settingsDialog.current?.showModal()
    if (showAbout) aboutSettings.current?.querySelector('summary')?.focus()
  }

  function openAccount(create = false) {
    if (!accountsAvailable) return
    navigate({ page: 'account', createAccount: create })
  }

  async function signOutFromSettings() {
    if (signingOut) return
    setSigningOut(true)
    setAccountMessage('')
    try {
      if (auth) {
        const { error } = await auth.signOut({ scope: 'local' })
        if (error) throw error
      } else {
        closeDemoSession()
        setDemoHandle(null)
      }
      setAccountMessage('Signed out.')
    } catch {
      setAccountMessage('Couldn’t sign out. Try again.')
    } finally {
      setSigningOut(false)
    }
  }

  const phoneTab = route.phoneTab ?? 'Home'
  const [showPath, setShowPath] = useState(false)
  const dashboard = useRef<HTMLElement>(null)
  useEffect(() => {
    if (page === 'welcome' && window.matchMedia('(max-width: 780px)').matches) {
      dashboard.current?.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
  }, [page, phoneTab])

  function switchTab(tab: PhoneTab) {
    if (menu.current) menu.current.open = false
    if (tab === phoneTab) window.scrollTo(0, 0)
    else navigate({ page: 'welcome', phoneTab: tab })
  }

  function navigateHome(destination: 'learn' | 'practice' | 'village' | 'tutor' | 'journal' | 'players') {
    if (menu.current) menu.current.open = false
    if (destination === 'learn') {
      if (window.matchMedia('(max-width: 780px)').matches) return switchTab('Learn')
      const path = document.getElementById('path')
      path?.focus()
      path?.scrollIntoView({ block: 'start' })
    } else {
      setPage(destination)
    }
  }

  function openLibrary(view: LibraryView) {
    if (menu.current) menu.current.open = false
    navigate({ page: 'library', library: { view } })
  }
  const [showRomaji, setShowRomaji] = useState(settings.romaji)
  const [earned, setEarned] = useState(0)
  const [automatic, setAutomatic] = useState(true)
  const [evidence, setEvidence] = useState<ReturnType<typeof mastery>>(new Map())
  useEffect(() => {
    if (page !== 'lesson') return
    let active = true
    void (owner ? loadAccountPractice(owner) : loadPracticeHistory()).then(history => {
      if (active) setEvidence(mastery(history))
    }).catch(() => {
      if (active) setEvidence(new Map())
    })
    return () => { active = false }
  }, [owner, page])
  const [strokeKana, setStrokeKana] = useState<StrokeKana | null>(null)
  const [answers, setAnswers] = useState<string[]>([])
  const [questionIndex, setQuestionIndex] = useState(0)
  const [result, setResult] = useState<AssessmentResult | null>(null)
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')
  const heading = useRef<HTMLHeadingElement>(null)
  const nextQuestion = useRef<HTMLButtonElement>(null)
  const { title: lessonTitle, cards, assessment: assessmentItems } = lessons[lessonId]
  const followingLesson = nextLesson(lessonId)
  const basicKanaComplete = basicLessonIds.every(id => progress[id]?.completed)
  const courseComplete = lessonIds.every(id => progress[id]?.completed)
  const lessonMark = kanaMark(cards[0].kana)
  const rhythm = rhythmLesson(lessonId)
  const completedLessons = lessonIds.filter(id => progress[id]?.completed)
  const homePractice = useHomePractice(owner, completedLessons, page === 'welcome' && !loading && !storageWarning)
  const guestLook = earnedLook(settings.look, completedLessons.length)
  const profileLook = owner ? earnedLook(accountAvatar?.look ?? defaultLook, completedLessons.length) : guestLook
  const profileName = user ? accountDisplayName(accountAvatar?.name, user.user_metadata?.display_name) : settings.name || 'Guest profile'

  useEffect(() => {
    if (!owner) return
    let active = true
    void loadAccountAvatar(owner).then(saved => {
      if (active) {
        setAccountAvatar(saved)
        setAvatarFailed(false)
      }
    }).catch(() => {
      if (active) setAvatarFailed(true)
    })
    return () => { active = false }
  }, [owner, loadAttempt])

  useEffect(() => {
    let active = true
    void (owner ? loadAccountLessons(owner) : loadGuestLessons()).then(saved => {
      if (active) setProgress(current => owner ? saved : { ...saved, ...current })
    }).catch(() => {
      if (active) setStorageWarning(true)
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [owner, loadAttempt])

  function reloadLessons() {
    setLoading(true)
    setStorageWarning(false)
    setAvatarFailed(false)
    setLoadAttempt(value => value + 1)
  }

  useEffect(() => {
    if (page !== 'welcome') heading.current?.focus()
  }, [page, questionIndex, lessonId])

  function openLesson(id: LessonId) {
    if (owner && (loading || storageWarning)) return
    if (!isLessonUnlocked(id, progress)) return
    if (owner && !progress[id]?.completed) {
      setLastAccountLesson(id)
      saveLastAccountLesson(owner, id)
    }
    pronunciation.stop()
    setShowRomaji(settings.romaji)
    setAutomatic(true)
    if (settings.audio) {
      const first = lessons[id].cards[0]
      pronunciation.play(first.kana, rhythmRecordingPath(first.kana, import.meta.env.BASE_URL)
        ?? kanaRecordingPath(first.kana, first.reading, import.meta.env.BASE_URL))
    }
    setStrokeKana(null)
    setAttempt(attempt + 1)
    setQuestionIndex(0)
    setAnswers([])
    setResult(null)
    navigate({ page: 'lesson', lessonId: id })
  }

  function startAssessment() {
    pronunciation.stop()
    setAnswers([])
    setQuestionIndex(0)
    setResult(null)
    setSaveStatus('idle')
    setAttempt(attempt + 1)
    navigate({ page: 'assessment', lessonId, attempt: attempt + 1 })
  }

  async function persistResult(completed: AssessmentResult) {
    setSaveStatus('saving')
    try {
      if (owner) {
        await uploadLessons(owner, { lesson_id: lessonId, answers })
        setProgress(await loadAccountLessons(owner))
        setEarned(0)
        setSaveStatus('saved')
        return
      }
      const { saved, xp } = await saveProgress(lessonId, completed)
      setEarned(xp)
      setProgress(previous => ({ ...previous, [lessonId]: saved }))
      setStorageWarning(false)
      setSaveStatus('saved')
    } catch {
      setSaveStatus('error')
    }
  }

  function advanceAssessment() {
    if (answers[questionIndex] === undefined) return
    if (questionIndex + 1 < assessmentItems.length) {
      setQuestionIndex(questionIndex + 1)
      return
    }

    const completed = scoreAssessment(answers, lessonId)
    if (!completed) return
    setResult(completed)
    navigate({ page: 'result', lessonId, attempt }, true)
    void persistResult(completed)
  }

  const item = assessmentItems[questionIndex]
  const submitted = answers[questionIndex]
  useEffect(() => {
    if (page === 'assessment' && submitted !== undefined) nextQuestion.current?.focus()
  }, [page, submitted])
  const title = {
    hiragana: 'Hiragana path',
    welcome: 'NihonWorld',
    lesson: lessonTitle,
    assessment: rhythm ? 'Read the word' : 'Read the kana',
    result: result?.passed ? 'Lesson passed' : 'Review your answers',
    practice: 'Mixed Hiragana practice',
    village: 'Village',
    journal: 'Quest journal',
    quest: 'Village quest',
    trailQuest: trailQuest.title,
    account: 'Demo account',
    tutor: 'Ask Sensei',
    library: 'Learning library',
    players: 'Find players',
  }[page]

  if (page === 'players' && owner) return <Players onClose={() => setPage('welcome')} />
  if (page === 'library') return <LearningLibrary owner={owner} screen={library}
    onNavigate={openLibrary} onScreen={(screen,replace) => navigate({ page: 'library', library: screen },replace)}
    onReturn={() => navigate({ page: 'welcome', phoneTab })} onHiragana={() => {
      if (owner && (loading || storageWarning)) setPage('welcome')
      else openLesson(lessonIds[0])
    }} />
  if (page === 'tutor') return <SenseiTutor owner={owner} completed={completedLessons}
    tool={route.tool ?? 'questions'} choose={tool => navigate({ page: 'tutor', tool })} onClose={() => setPage('welcome')} />
  if (page === 'account') {
    if (auth) return <EmailAccount auth={auth} user={user} profileName={profileName} look={profileLook}
      initialCreate={createAccount} accountNotice={accountNotice} onClose={() => {
        if (owner) reloadLessons()
        setPage('welcome')
      }} />
    return <DemoAccount handle={demoHandle} initialCreate={createAccount} onSessionChange={setDemoHandle} onGuest={() => setPage('welcome')} />
  }
  if (page === 'practice') {
    return <MixedPractice completed={completedLessons} owner={owner} planRound={route.planRound} onClose={() => setPage('welcome')} />
  }
  if (page === 'journal') {
    return <QuestJournal owner={owner} completed={completedLessons} onVisit={() => setPage('village')}
      onLesson={openLesson} onClose={() => setPage('welcome')} />
  }
  if (page === 'village') {
    return (
      <GuestVillage
        owner={owner}
        look={profileLook}
        position={villagePosition}
        onMove={setVillagePosition}
        questUnlocked={progress['hiragana-vowels']?.completed === true}
        trailOpen={progress['hiragana-k-row']?.completed === true}
        ambienceEnabled={settings.ambience}
        onGuide={() => setPage('trailQuest')}
        onTalk={() => setPage('quest')}
        onClose={() => setPage('welcome')}
      />
    )
  }
  if (page === 'quest' || page === 'trailQuest') {
    return <VillageQuest owner={owner} name={owner ? profileName : settings.name} passed={completedLessons}
      quest={page === 'quest' ? noticeboardQuest : trailQuest} onClose={() => setPage('village')} />
  }

  if (page === 'welcome' || page === 'hiragana') {
    const accountTarget = owner ? accountLessonTarget(progress, lastAccountLesson) : undefined
    const current = accountTarget?.id ?? lessonIds.find(id => !progress[id]?.completed) ?? lessonIds[0]
    const lesson = lessons[current]
    const count = completedLessons.length
    const lessonNumber = lessonIds.indexOf(current) + 1
    const lessonAction = courseComplete ? 'Review vowels' : accountTarget?.resume ? 'Resume lesson' :
      owner && progress[current] ? 'Retry lesson' : count || progress[current] ? 'Continue learning' : 'Start learning'
    const lessonPath = <KanaLessonPath label="Hiragana lessons" entries={lessonIds.map(id => {
      const saved = progress[id]
      const locked = !isLessonUnlocked(id, progress) || Boolean(owner && (loading || storageWarning))
      const row = lessons[id]
      return { id, locked, label: row.label, kana: row.cards.map(card => card.kana),
        state: saved?.completed ? 'passed' : id === current ? 'current' : '',
        open: () => openLesson(id),
        status: locked ? <><i aria-hidden="true" />Locked</> :
          saved ? (saved.completed ? '✓ ' : 'Retry · ') + Math.round(saved.bestScore) + '%' : 'Up next →',
      }
    })} />
    if (page === 'hiragana') return <main className="dashboard">
      <header className="library-header">
        <button onClick={() => navigate({ page: 'welcome', phoneTab })}>← Back to learning</button>
      </header>
      <section className="panorama">
        <p className="chapter">{courseComplete ? 'Course review' : 'Lesson ' + String(lessonNumber).padStart(2, '0') + ' of ' + lessonIds.length}</p>
        <h1 ref={heading} tabIndex={-1}>{current === 'hiragana-final-kana' ? 'Final Hiragana' : lesson.title}</h1>
        <p className="sample" lang="ja">{lesson.cards.map(card => card.kana).join('　')}</p>
      </section>
      <div className="actions">
        <button className="primary" disabled={loading || storageWarning} onClick={() => openLesson(current)}>
          {lessonAction} →
        </button>
      </div>
      <div className="section-title"><h2>Hiragana path</h2><span>{count} / {lessonIds.length} lessons</span></div>
      {loading ? <p role="status">Loading lessons…</p> : storageWarning ?
        <div className="notice"><p role="status">Couldn’t load progress.</p><button onClick={reloadLessons}>Retry</button></div> :
        lessonPath}
    </main>
    const openPath = () => navigate({ page: 'hiragana', phoneTab })
    return (
      <main ref={dashboard} tabIndex={-1} data-phone={phoneTab} className={owner ? 'dashboard' : 'dashboard guest-dashboard'}>
        <header className="mast">
          <details ref={menu} className="home-menu" onKeyDown={event => {
            if (event.key !== 'Escape' || !event.currentTarget.open) return
            event.currentTarget.open = false
            event.currentTarget.querySelector('summary')?.focus()
          }}>
            <summary className="header-icon" aria-label="Menu"><span className="menu-lines" aria-hidden="true" /></summary>
            <nav aria-label="Main">
              <button onClick={() => navigateHome('learn')}>Learn</button>
              <button onClick={() => openLibrary('study')}>Study Library</button>
              <button onClick={() => openLibrary('guide')}>Japanese guide</button>
              <button onClick={() => openLibrary('grammar')}>Grammar</button>
              <button onClick={() => openLibrary('reading')}>Reading</button>
              <button onClick={() => openLibrary('listening')}>Listening</button>
              <button onClick={() => openLibrary('vocabulary')}>Vocabulary</button>
              <button onClick={() => openLibrary('jlpt')}>JLPT information centre</button>
              <button onClick={() => openLibrary('mock')}>JLPT mock exams</button>
              <button onClick={() => openLibrary('courses')}>Course catalog</button>
              <button disabled={!count || loading || storageWarning} onClick={() => navigateHome('practice')}>Practice</button>
              <button onClick={() => navigateHome('village')}>Village</button>
              {owner && <button onClick={() => navigateHome('players')}>Find players and friends</button>}
              <button onClick={() => navigateHome('tutor')}>Ask Sensei</button>
            </nav>
          </details>
          <strong className="brand"><SakuraMark /> NihonWorld</strong>
          <div className="header-actions">
            <button className="profile header-icon" aria-label="Profile" aria-haspopup="dialog" onClick={() => {
              profileDialog.current?.showModal()
            }}><Avatar look={profileLook} /></button>
            <button className="header-icon settings-gear" aria-label="Settings" title="Settings" aria-haspopup="dialog"
              onClick={() => openSettings()}><span aria-hidden="true">⚙</span></button>
          </div>
        </header>
        <dialog ref={profileDialog} className="site-profile" aria-labelledby="profile-title" onClose={() => setEditingProfile(false)}>
          <button className="close" aria-label="Close profile" onClick={() => profileDialog.current?.close()}>×</button>
          {editingProfile ? <>
            <h2 id="profile-title" ref={profileEditHeading} tabIndex={-1}>Edit profile</h2>
            <GuestSettings guest settings={owner && accountAvatar ? { ...settings, ...accountAvatar, name: profileName } : settings}
              completed={count} onCancel={() => setEditingProfile(false)}
              syncProfile={owner ? value => saveAccountAvatar(owner, value) : undefined}
              onSave={value => {
                if (owner) setAccountAvatar({ name: value.name, look: value.look })
                else setSettings(value)
                setEditingProfile(false)
              }} />
          </> : <>
          <div className="profile-preview">
            <Avatar look={profileLook} />
            <h2 id="profile-title">{profileName}</h2>
            <p>{owner ? 'Progress and avatar sync to your account' : 'Guest progress on this browser'}</p>
            {avatarFailed ? <button onClick={reloadLessons}>Retry loading avatar</button> :
              <button ref={editProfileButton} disabled={loading || storageWarning || Boolean(owner && !accountAvatar)}
                onClick={() => setEditingProfile(true)}>Edit profile</button>}
            {owner && <button onClick={() => {
              profileDialog.current?.close()
              navigateHome('players')
            }}>Player ID and search</button>}
          </div>
          {loading ? <p role="status">Loading progress…</p> : storageWarning ?
            <button onClick={reloadLessons}>Retry loading progress</button> : <>
            <GuestRewards progress={progress} owner={owner ?? undefined} profile />
            <section className="profile-course">
              <h3>Hiragana · {Math.round(count / lessonIds.length * 100)}%</h3>
              <progress className="level-progress" aria-label="Hiragana completion" value={count} max={lessonIds.length} />
              <p>{count} of {lessonIds.length} lessons passed · {completedLessons.reduce((sum, id) => sum + lessons[id].cards.length, 0)} kana covered</p>
              {count === lessonIds.length ? <strong>All lessons passed!</strong> :
                <button onClick={() => openLesson(current)}>Continue · {lesson.title}</button>}
            </section>
          </>}
          {accountsAvailable && <div className="actions">
            {hasSession ? <button onClick={() => openAccount()}>Open account</button> : <>
            <button onClick={() => openAccount()}>Sign in</button>
            <button onClick={() => openAccount(true)}>Sign up</button>
            </>}
          </div>}
          </>}
        </dialog>
        <dialog ref={settingsDialog} className="site-settings" aria-labelledby="settings-title" onClose={() => setChangingPassword(false)}>
          <button className="close" aria-label="Close settings" onClick={() => settingsDialog.current?.close()}>×</button>
          <h2 id="settings-title">Settings</h2>
          <p className="settings-note">Preferences apply to this browser.</p>
          <GuestSettings key={settingsSession} settings={settings} completed={count} guest={!owner} onSave={setSettings} />
          {accountsAvailable && <section className="settings-section settings-account" aria-labelledby="settings-account-title">
            <h3 id="settings-account-title">Account</h3>
            <p>{hasSession ? 'You’re signed in.' : 'You’re browsing as a guest.'}
              {!auth && ' Demo profiles are stored in this browser.'}</p>
            <div className="actions">
              {hasSession ? <>
                <button disabled={signingOut} onClick={() => openAccount()}>Open account</button>
                {auth && <button type="button" ref={changePasswordButton} disabled={signingOut}
                  aria-expanded={changingPassword} onClick={() => setChangingPassword(value => !value)}>Change password</button>}
                <button disabled={signingOut} onClick={() => void signOutFromSettings()}>{signingOut ? 'Signing out…' : 'Sign out'}</button>
              </> : <>
                <button onClick={() => openAccount()}>Sign in</button>
                <button onClick={() => openAccount(true)}>Sign up</button>
              </>}
            </div>
            {auth && hasSession && changingPassword && <ChangePassword auth={auth} onCancel={() => {
              setChangingPassword(false)
              changePasswordButton.current?.focus()
            }} />}
            <p role="status">{accountMessage}</p>
          </section>}
          <details className="settings-section settings-about" ref={aboutSettings}>
            <summary>About NihonWorld</summary>
            <p>NihonWorld is a Japanese learning project for beginners. Study Hiragana, practise what you remember, and use it in village quests.</p>
            <p>The guest experience saves your progress in this browser.</p>
          </details>
        </dialog>
        <h1 className="phone-only phone-heading">{phoneTab === 'Learn' ? 'Your lessons' : phoneTab === 'Tools' ? 'Study tools' : phoneTab}</h1>
        <section className="panorama">
          <div className="petals" aria-hidden="true">{Array.from({ length: 12 }, (_, i) =>
            <i key={i} style={{ left: (i * 37 % 100) + '%', animationDelay: -i * 1.7 + 's' }} />)}</div>
          <p className="chapter">{courseComplete ? 'Course review' :
            `Lesson ${String(owner ? lessonNumber : count + 1).padStart(2, '0')} of ${lessonIds.length}`}</p>
          <h1>{current === 'hiragana-final-kana' ? 'Final Hiragana' : lesson.title}</h1>
          <p className="sample" lang="ja">{lesson.cards.map(card => card.kana).join('　')}</p>
          <button className="phone-only primary" disabled={loading || storageWarning}
            onClick={() => openLesson(current)}>{lessonAction} →</button>
        </section>
        <button className="phone-only phone-meter" onClick={openPath}>
          <span>Hiragana path</span>
          <progress aria-label="Completed lessons" value={count} max={lessonIds.length} />
          <span>{count}/{lessonIds.length} ›</span>
        </button>
        {count > 0 && !loading && !storageWarning && homePractice.status === 'ready' && homePractice.due.length > 0 &&
          <button className="phone-only phone-review" onClick={() => navigate({ page: 'practice', planRound: 'review' })}>
            {homePractice.due.length} kana due · Review now →
          </button>}
        <section className="script-selector" aria-labelledby="script-selector-label">
          <h2 id="script-selector-label">Choose a writing system</h2>
          <div className="script-options">
            <button className="primary" onClick={openPath}>
              <span className="script-symbol" lang="ja" aria-hidden="true">あ</span>
              <span><strong>Hiragana</strong><small>View lesson path</small></span>
            </button>
            <button onClick={() => openLibrary('katakana')}>
              <span className="script-symbol" lang="ja" aria-hidden="true">ア</span>
              <span><strong>Katakana</strong><small>View lesson path</small></span>
            </button>
            <button onClick={() => openLibrary('kanji')}>
              <span className="script-symbol" lang="ja" aria-hidden="true">山</span>
              <span><strong>Kanji</strong><small>Start Kanji</small></span>
            </button>
          </div>
          <button className="kana-marks-link" onClick={() => openLibrary('kana-marks')}>Learn dakuten and handakuten</button>
        </section>
        {!loading && !storageWarning && <DailyStudyPlan key={owner ?? 'guest'} owner={owner} minutes={settings.minutes}
          onStudy={view => navigate({ page: 'library', phoneTab, library: view === 'notebook' ? {view:'mock', notebook:true} : {view} })}
          current={current} progress={progress}
          resume={Boolean(accountTarget?.resume)} practice={homePractice} unlocked={count > 0}
          onLesson={openLesson} onPractice={planRound => navigate({ page: 'practice', planRound })} />}
        <section className="guest-village-card" aria-labelledby="guest-village-title">
            <div>
              <h2 id="guest-village-title">School square</h2>
              <p>{count ? 'Meet Sensei in the courtyard or check your village quests.' : 'Explore the courtyard. Pass Vowels to unlock Sensei’s first quest.'}</p>
              {owner && <small>Quest progress and rewards sync to your account.</small>}
            </div>
            <div className="actions">
              <button onClick={() => setPage('village')}>Explore the village <span aria-hidden="true">→</span></button>
              <button disabled={loading || storageWarning} onClick={() => setPage('journal')}>Quest journal</button>
            </div>
        </section>
        <div className="phone-only phone-shortcuts"><h2>Quick access</h2>
          <button onClick={() => switchTab('Tools')}>All tools →</button>
        </div>
        <nav className="library-shortcuts" aria-label="Explore Japanese learning">
          <button className="books-link" onClick={() => openLibrary('study')}>
            <span className="library-glyph" lang="ja" aria-hidden="true">学</span>
            <span><strong>Study Library</strong><small>Study notes, PDFs and slides</small></span>
          </button>
          {accountsAvailable && <button className="duel-link" onClick={() => owner ? navigateHome('players') : openAccount()}>
            <span className="library-glyph" aria-hidden="true">1v1</span>
            <span><strong>1v1 Duel</strong><small>{owner ? 'Challenge a friend to Hiragana' : 'Sign in to challenge a friend'}</small></span>
          </button>}
          <button className="sensei-shortcut" onClick={() => navigateHome('tutor')}>
            <span className="library-glyph" lang="ja" aria-hidden="true">先</span>
            <span><strong>Ask Sensei</strong><small>{owner ? 'Japanese explanations and practice' : 'Try the scripted tutor demo'}</small></span>
          </button>
          <button className={accountsAvailable ? undefined : 'guide-link'} onClick={() => openLibrary('guide')}>
            <span className="library-glyph" lang="ja" aria-hidden="true">あ</span>
            <span><strong>Japanese guide</strong><small>Hiragana, Katakana, Kanji, and how to start</small></span>
          </button>
          <button onClick={() => openLibrary('grammar')}>
            <span className="library-glyph" lang="ja" aria-hidden="true">文</span>
            <span><strong>Grammar</strong><small>N5 &amp; N4 · Build sentences and practise</small></span>
          </button>
          <button onClick={() => openLibrary('reading')}>
            <span className="library-glyph" lang="ja" aria-hidden="true">読</span>
            <span><strong>Reading</strong><small>N5 &amp; N4 · Stories and conversations</small></span>
          </button>
          <button onClick={() => openLibrary('listening')}>
            <span className="library-glyph" lang="ja" aria-hidden="true">聞</span>
            <span><strong>Listening</strong><small>Hear everyday conversations and catch the details</small></span>
          </button>
          <button onClick={() => openLibrary('vocabulary')}>
            <span className="library-glyph" lang="ja" aria-hidden="true">語</span>
            <span><strong>Vocabulary</strong><small>Look up words from your lessons</small></span>
          </button>
          <button onClick={() => openLibrary('mock')}>
            <span className="library-glyph" lang="ja" aria-hidden="true">筆</span>
            <span><strong>JLPT mock exams</strong><small>N5 &amp; N4 · Timed practice</small></span>
          </button>
          <button onClick={() => openLibrary('jlpt')}>
            <span className="library-glyph" lang="ja" aria-hidden="true">試</span>
            <span><strong>JLPT information centre</strong><small>India · Dates, fees and scores</small></span>
          </button>
          <button onClick={() => openLibrary('courses')}>
            <span className="library-glyph" aria-hidden="true">N5</span>
            <span><strong>JLPT prep courses</strong><small>N5 to N1 · Coming soon</small></span>
          </button>
        </nav>
        {owner && loading && <p role="status">Loading account lessons…</p>}
        {storageWarning && (owner ? (
          <div className="notice"><p role="status">Couldn’t load your account lessons.</p>
            <button onClick={reloadLessons}>Retry</button>
          </div>
        ) : <p role="status">Saved progress could not be loaded. You can still take the lesson.</p>)}
        <div className="columns">
          <section id="path" tabIndex={-1}>
            <div className="section-title"><h2>Hiragana path</h2><span>{count} / {lessonIds.length} lessons</span></div>
            <button className="phone-only phone-expand" aria-expanded={showPath} onClick={() => setShowPath(!showPath)}>
              {showPath ? 'Collapse lessons −' : 'Show all ' + lessonIds.length + ' lessons +'}
            </button>
            {lessonPath}
          </section>
          <aside className={owner ? 'account-dashboard' : undefined} aria-labelledby="account-progress">
            <h2 id="account-progress">Your progress</h2>
            {!loading && !storageWarning && <LearningOverview owner={owner} current={current} passed={count} refresh={reloadLessons}
              kanaDue={count && homePractice.status === 'ready' ? homePractice.due.length : 0}
              open={destination => {
                if (destination === 'hiragana') openLesson(current)
                else if (destination === 'review') navigate({ page: 'practice', planRound: 'review', phoneTab })
                else navigate({ page: 'library', phoneTab, library: destination })
              }} />}
            {owner ? <AccountDashboard practice={homePractice} progress={progress} available={!loading && !storageWarning}
              onLesson={openLesson} onPractice={() => navigateHome('practice')} /> :
            <div className="stats study-journal">
              <button className="journal-cover" onClick={() => profileDialog.current?.showModal()} aria-haspopup="dialog">
                <Avatar look={guestLook} />
                <span><strong>{settings.name || 'Guest'}</strong>View profile →</span>
              </button>
              <StudyTime active={false} minutes={settings.minutes} />
              {!storageWarning && !loading && <GuestRewards progress={progress} />}
            </div>}
          </aside>
        </div>
        <div className="phone-only phone-account">
          <button onClick={() => openSettings(true)}>About</button>
          {accountsAvailable && <button onClick={() => openAccount()}>{hasSession ? 'Account' : 'Sign in'}</button>}
        </div>
        <nav className="phone-only phone-dock" aria-label="Dashboard">
          {phoneTabs.map(([tab, icon]) => <button key={tab} aria-current={tab === phoneTab ? 'page' : undefined}
            onClick={() => tab === 'Village' ? navigateHome('village') : switchTab(tab)}>
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d={icon} /></svg>{tab}
          </button>)}
        </nav>
        <footer className="home-footer">
          <div className="footer-intro">
            <strong className="brand"><SakuraMark /> NihonWorld</strong>
            <p>Learn Japanese through stories and quests.</p>
          </div>
          <nav aria-labelledby="footer-learn">
            <h2 id="footer-learn">
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14" /></svg>
              Learn
            </h2>
            <button onClick={() => navigateHome('learn')}>Hiragana</button>
            <button onClick={() => openLibrary('katakana')}>Katakana</button>
            <button onClick={() => openLibrary('kanji')}>Kanji</button>
            <button onClick={() => openLibrary('kana-marks')}>Kana marks</button>
          </nav>
          <nav aria-labelledby="footer-resources">
            <h2 id="footer-resources">
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 4h5v16H3zM8 6h5v14H8zM14 6l4-1 4 14-4 1zM3 9h5m0 7h5" /></svg>
              Resources
            </h2>
            <button onClick={() => openLibrary('study')}>Study Library</button>
            <button onClick={() => openLibrary('guide')}>Japanese guide</button>
            <button onClick={() => openLibrary('vocabulary')}>Vocabulary</button>
            <button onClick={() => openLibrary('jlpt')}>JLPT information centre</button>
            <button onClick={() => openLibrary('courses')}>Course catalog</button>
          </nav>
          <nav aria-labelledby="footer-practice">
            <h2 id="footer-practice">
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-6 2zM14 6l4 4M4 16l4 4m5 1h9" /></svg>
              Practice
            </h2>
            <button onClick={() => openLibrary('grammar')}>Grammar</button>
            <button onClick={() => openLibrary('reading')}>Reading</button>
            <button onClick={() => openLibrary('listening')}>Listening</button>
            <button onClick={() => navigateHome('tutor')}>Ask Sensei</button>
          </nav>
          <nav aria-labelledby="footer-explore">
            <h2 id="footer-explore">
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 4q10 3 20 0M3 10h18M7 6 6 21M17 6l1 15M12 6v4M4 21h4m8 0h4" /></svg>
              Explore
            </h2>
            <button onClick={() => navigateHome('village')}>School square</button>
            <button disabled={loading || storageWarning} onClick={() => navigateHome('journal')}>Quest journal</button>
            {accountsAvailable && <button onClick={() => owner ? navigateHome('players') : openAccount()}>1v1 Duel</button>}
            <button onClick={() => openSettings(true)}>About</button>
          </nav>
          <div className="footer-bottom">
            <small>© {copyrightYear} NihonWorld</small>
            {accountsAvailable && <button onClick={() => openAccount()}>{hasSession ? 'Account' : 'Sign in'}</button>}
            <button className="footer-top" onClick={() => {
              menu.current?.querySelector('summary')?.focus({ preventScroll: true })
              window.scrollTo(0, 0)
            }}>Back to top <span aria-hidden="true">↑</span></button>
          </div>
        </footer>
      </main>
    )
  }

  return (
    <main className={`welcome study ${page}${rhythm && page === 'lesson' ? ' rhythm-study' : ''}`}>
      {!owner && page !== 'result' && <StudyTime active minutes={settings.minutes} />}
      <p className="eyebrow">{page === 'assessment' ? `Question ${questionIndex + 1} of ${assessmentItems.length}` : `Hiragana · Lesson ${lessonIds.indexOf(lessonId) + 1} of ${lessonIds.length}`}</p>
      {page === 'assessment' && <progress className="level-progress" aria-label="Assessment progress" value={questionIndex + 1} max={assessmentItems.length} />}
      <h1 ref={heading} tabIndex={-1}>{title}</h1>

      {page === 'lesson' && (
        <>
          {!rhythm && <p>Read each character and see how it appears in a word.</p>}
          {lessonId === 'hiragana-t-row' && showRomaji && (
            <p className="notice">In this row, <span lang="ja">ち</span> is <strong>chi</strong> and <span lang="ja">つ</span> is <strong>tsu</strong>. Listen to each sound before the assessment.</p>
          )}
          {lessonId === 'hiragana-h-row' && showRomaji && (
            <p className="notice"><span lang="ja">ふ</span> is written <strong>fu</strong> in Romaji. As particles, <span lang="ja">は</span> is read <strong>wa</strong> and <span lang="ja">へ</span> is read <strong>e</strong>. This assessment uses their basic readings, <strong>ha</strong> and <strong>he</strong>.</p>
          )}
          {lessonMark && <p className="notice">Add {lessonMark.name} <span lang="ja">{lessonMark.symbol}</span> to the base kana to change its sound. For example, <span lang="ja">{lessonMark.base} → {cards[0].kana}</span>.</p>}
          {rhythm ? <aside className="rhythm-note">
            <p>{rhythm.note.hiragana}</p>
            <JumpToRhythmListening />
          </aside> :
            cards[0].kana.length > 1 && <p className="notice">Small <span lang="ja">ゃ・ゅ・ょ</span> join the kana before them into one beat. Compare <span lang="ja">きや</span> (ki · ya, two beats) with <span lang="ja">きゃ</span> (kya, one beat).</p>}
          {lessonId === 'hiragana-d-row' && <p><span lang="ja">ぢ／じ</span> share the reading <strong>ji</strong>, and <span lang="ja">づ／ず</span> share <strong>zu</strong> in standard Japanese. Learn which spelling each word uses.</p>}
          {lessonId === 'hiragana-final-kana' && showRomaji && (
            <p className="notice"><span lang="ja">を</span> is labeled <strong>wo</strong> in the kana chart. As a particle, it marks the object of a verb and usually sounds like <strong>o</strong>. The recording uses this common pronunciation. <span lang="ja">ん</span> is a nasal sound, as in <span lang="ja">ほん</span> (<strong>hon</strong>).</p>
          )}
          <button className="romaji" onClick={() => {
            setAutomatic(false)
            setShowRomaji(value => !value)
          }} aria-controls="kana-cards">
            {showRomaji ? 'Hide Romaji' : 'Show Romaji'}
          </button>
          <StudyDeck key={lessonId} id="kana-cards" className="kana-grid" label={lessonTitle} stroke={strokeKana}
            labels={cards.map(card => card.kana)} onMove={() => { pronunciation.stop(); setStrokeKana(null) }}>
            {cards.map(vowel => (
              <li className="kana-card" key={vowel.kana}
                data-recalls={automatic ? Math.min(4, evidence.get(vowel.kana)?.recalls ?? 0) : 0}>
                <strong className="kana" lang="ja">{vowel.kana}</strong>
                {showRomaji && <strong className="reading-hint">{vowel.reading}</strong>}
                {!rhythm && <span className="example" lang="ja">{vowel.word}</span>}
                {!rhythm && showRomaji && <span className="reading-hint">{vowel.wordReading}</span>}
                <span>{vowel.meaning}</span>
                <div className="audio-actions">
                  <button onClick={() => pronunciation.play(vowel.kana, rhythm
                    ? rhythmRecordingPath(vowel.kana, import.meta.env.BASE_URL)
                    : kanaRecordingPath(vowel.kana, 'recording' in vowel ? vowel.recording : vowel.reading, import.meta.env.BASE_URL))}
                    aria-label={`Hear ${rhythm ? 'word' : 'kana'} ${vowel.kana}`}>
                    {rhythm ? 'Hear word' : 'Hear kana'}{!pronunciation.source && pronunciation.playing === vowel.kana && <span aria-hidden="true"> ♪</span>}
                  </button>
                  {!rhythm && <button onClick={() => pronunciation.play(vowel.word)} aria-label={`Hear word ${vowel.word}`}>
                    Hear word{pronunciation.playing === vowel.word && <span aria-hidden="true"> ♪</span>}
                  </button>}
                  {vowel.kana.length === 1 && <button
                    onClick={() => setStrokeKana(vowel.kana as StrokeKana)}
                    aria-label={`Stroke order for ${vowel.kana}`}
                    aria-controls={strokeKana === vowel.kana ? 'stroke-order' : undefined}
                    aria-pressed={strokeKana === vowel.kana}
                  >
                    Stroke order
                  </button>}
                </div>
              </li>
            ))}
          </StudyDeck>
          <div role="status">
            {!pronunciation.source && pronunciation.message && <p className="notice">{pronunciation.message}</p>}
          </div>
          {rhythm && <KanaRhythmListening key={lessonId} pairs={rhythm.listening.hiragana} pronunciation={pronunciation} />}
          {strokeKana && <StrokeOrder key={strokeKana} kana={strokeKana} />}
          <div className="actions">
            <button className="primary" onClick={startAssessment}>Start assessment</button>
            <button onClick={() => { pronunciation.stop(); setPage('welcome') }}>Home</button>
          </div>
        </>
      )}

      {page === 'assessment' && (
        <>
          <p>{lessonId === 'hiragana-final-kana' ? 'Choose the matching kana chart label.' : 'Choose the reading that matches.'} The pass mark is {passMark}%.</p>
          <div className="prompt kana" lang="ja">{item.kana}</div>
          <KanaChoices options={cards.map((_, index) => cards[(index + (rhythm ? questionIndex * 2 + 1 : 0)) % cards.length].reading)} answer={submitted} correctAnswer={item.reading}
            onSelect={reading => setAnswers(previous => previous.length === questionIndex ? [...previous, reading] : previous)} />
          {submitted !== undefined && (
            <p className="notice study-feedback" data-correct={submitted === item.reading} role="status">
              {submitted === item.reading ? 'Correct.' : `You chose ${submitted}.`}{' '}
              <span lang="ja">{item.kana}</span> {'recording' in item ? 'is labeled' : 'is read as'} <strong>{item.reading}</strong>.
            </p>
          )}
          <div className="actions">
            <button ref={nextQuestion} className="primary" disabled={submitted === undefined} onClick={advanceAssessment}>
              {questionIndex + 1 === assessmentItems.length ? 'See results' : 'Next question'}
            </button>
            <button onClick={() => setPage('lesson')}>Back to lesson</button>
          </div>
        </>
      )}

      {page === 'result' && result && (
        <>
          <p className="score">{result.correct} / {result.total} correct · {Math.round(result.percentage)}%</p>
          {saveStatus === 'saved' && earned > 0 && <p className="earned" role="status">✦ +{earned} XP</p>}
          {lessonId === 'hiragana-final-kana' && result.passed && basicKanaComplete && (
            <p className="notice">You’ve completed all 46 basic Hiragana.</p>
          )}
          {!result.passed && <p>Score at least {passMark}% to pass. You can try again any time.</p>}
          {answers.some((answer, index) => answer !== assessmentItems[index].reading) && (
            <ul className="corrections" aria-label="Missed answers">
              {assessmentItems.map((vowel, index) => (
                answers[index] !== vowel.reading && (
                  <li key={vowel.kana}><span lang="ja">{vowel.kana}</span> {'recording' in vowel ? 'is labeled' : 'is read as'} <strong>{vowel.reading}</strong>. You chose {answers[index]}.</li>
                )
              ))}
            </ul>
          )}
          <p className="notice" role="status">
            {saveStatus === 'saving' && 'Saving progress…'}
            {saveStatus === 'saved' && (owner ? 'Progress saved to your account.' : 'Progress saved in this browser.')}
            {saveStatus === 'error' && (owner ? 'Couldn’t save your account progress. Try again.' : 'Progress could not be saved in this browser.')}
          </p>
          <div className="actions">
            {saveStatus === 'error' && <button className="primary" onClick={() => void persistResult(result)}>Retry save</button>}
            {followingLesson && isLessonUnlocked(followingLesson, progress) && saveStatus !== 'saving' && (
              <button className="primary" onClick={() => openLesson(followingLesson)}>Start {lessons[followingLesson].label}</button>
            )}
            <button disabled={saveStatus === 'saving'} onClick={startAssessment}>Try again</button>
            {completedLessons.length > 0 && (
              <button disabled={saveStatus === 'saving'} onClick={() => setPage('practice')}>Mixed Hiragana practice</button>
            )}
            <button disabled={saveStatus === 'saving'} onClick={() => setPage('welcome')}>View progress</button>
          </div>
        </>
      )}
    </main>
  )
}

export default App
