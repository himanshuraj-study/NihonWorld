import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { ChapterPage } from './StudyLibrary.tsx'
import type { ReadingPage } from './ReadingRoom.tsx'
import type { JlptPage } from './JlptCentre.tsx'
import { KanjiStarter } from './KanjiStarter.tsx'
import { StudyDeck } from './StudyDeck.tsx'
import { GrammarLessons } from './GrammarLessons.tsx'
import { Reading } from './Reading.tsx'
import { Listening } from './Listening.tsx'
import { KatakanaLessons, type KatakanaScreen } from './KatakanaLessons.tsx'
import { JapaneseGuideDetails, JapaneseGuideTopics } from './JapaneseGuide.tsx'
import { GuideRoadmap } from './GuideRoadmap.tsx'
import { GuideKanaMarks } from './GuideKanaMarks.tsx'
import { jlptCourses, searchVocabulary, vocabulary, vocabularyGroups, type CourseLevel } from './learningLibrary.ts'

const StudyLibrary = lazy(() => import('./StudyLibrary.tsx'))
const ReadingRoom = lazy(() => import('./ReadingRoom.tsx'))
const JlptCentre = lazy(() => import('./JlptCentre.tsx'))
const MockExam = lazy(() => import('./MockExam.tsx'))

export type LibraryView = 'study' | 'foundations' | 'guide' | 'grammar' | 'reading' | 'listening' | 'kana-marks' | 'vocabulary' | 'courses' | 'katakana' | 'kanji' | 'jlpt' | 'mock' | CourseLevel
export type LibraryScreen = {
  view: LibraryView
  notebook?: boolean
  jlpt?: JlptPage
  chapter?: ChapterPage
  material?: ReadingPage
  grammarId?: string
  storyId?: string
  dialogueId?: string
  listeningReview?: boolean
  katakana?: KatakanaScreen
  kanji?: { index: number; practice: boolean }
}

const scripts = [
  { id: 'hiragana', name: 'Hiragana', glyph: 'あ', example: 'たべる', reading: 'taberu', meaning: 'to eat', explanation: 'Hiragana represents sounds. It’s used for particles such as を, grammatical endings such as ます, and words written without kanji. Learn it first so you can read basic Japanese without relying on romaji.' },
  { id: 'katakana', name: 'Katakana', glyph: 'ア', example: 'パン', reading: 'pan', meaning: 'bread', explanation: 'Katakana represents many of the same sounds as Hiragana. You’ll often see it in loanwords, foreign names, and sound effects. Recognizing it helps you read menus, names, and signs.' },
  { id: 'kanji', name: 'Kanji', glyph: '山', example: '山', reading: 'yama', meaning: 'mountain', explanation: 'Kanji characters carry meaning and may have different readings in different words. Learn a character through words you can use. For example, 山 is yama on its own and zan in 火山 (kazan, volcano).' },
] as const

const tabs = [
  ['study', 'Study Library'],
  ['guide', 'Japanese guide'],
  ['grammar', 'Grammar'],
  ['reading', 'Reading'],
  ['listening', 'Listening'],
  ['vocabulary', 'Vocabulary'],
  ['courses', 'Course catalog'],
] as const

export function LearningLibrary({ owner, screen, onNavigate, onScreen, onReturn, onHiragana }: {
  owner: string | null
  screen: LibraryScreen
  onNavigate: (view: LibraryView) => void
  onScreen: (screen: LibraryScreen, replace?: boolean) => void
  onReturn: () => void
  onHiragana: () => void
}) {
  const { view } = screen
  const heading = useRef<HTMLHeadingElement>(null)
  const [query, setQuery] = useState('')
  const course = jlptCourses.find(item => item.level === view)
  const script = scripts.find(item => item.id === view)
  const activeTab = course ? 'courses' : script || view === 'kana-marks' ? 'guide' : view
  const title = course ? `JLPT ${course.level} Preparation` : script?.name ??
    (view === 'guide' ? 'Japanese for beginners' : view === 'kana-marks' ? 'Modified kana' :
      view === 'listening' ? 'Listening practice' : view === 'reading' ? 'Japanese reading' : view === 'grammar' ? 'N5 & N4 grammar' : view === 'vocabulary' ? 'Vocabulary' : 'JLPT course catalog')

  useEffect(() => { heading.current?.focus() }, [view])

  if (view === 'mock') return <Suspense fallback={<p role="status">Opening mock exams…</p>}>
    <MockExam openNotebook={screen.notebook} key={owner ?? 'guest'} owner={owner} home={onReturn} learn={onNavigate} />
  </Suspense>
  if (view === 'jlpt') return <Suspense fallback={<p role="status">Opening the JLPT information centre…</p>}>
    <JlptCentre page={screen.jlpt} change={(jlpt, replace) => onScreen({ view, jlpt }, replace)}
      home={onReturn} learn={onNavigate} />
  </Suspense>

  if (view === 'study') return <Suspense fallback={<p role="status">Opening your study library…</p>}>
    <ReadingRoom key={owner ?? 'guest'} owner={owner} page={screen.material}
      open={(material,replace)=>onScreen({view,material},replace)} home={onReturn} practice={()=>onNavigate('foundations')} />
  </Suspense>

  if (view === 'foundations') return <Suspense fallback={<p role="status">Opening practice…</p>}>
    <StudyLibrary key={owner ?? 'guest'} owner={owner} page={screen.chapter}
      open={chapter => onScreen({view,chapter})} home={() => onNavigate('study')} courses={() => onNavigate('courses')} />
  </Suspense>

  if (view === 'katakana') return <KatakanaLessons key={owner ?? 'guest'} owner={owner}
    screen={screen.katakana} onScreen={katakana => onScreen(katakana ? { view, katakana } : { view })} onHome={onReturn} />

  return <main className="dashboard learning-library">
    <header className="library-header">
      <select className="mobile-library-select" aria-label="Learning library" value={view}
        onChange={event => onNavigate(event.target.value as LibraryView)}>
        {!tabs.some(([id]) => id === view) && <option value={view}>{title}</option>}
        {tabs.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select>
      <button onClick={onReturn}>← Back to learning</button>
      <nav aria-label="Learning library">
        {tabs.map(([id, label]) => <button key={id} onClick={() => onNavigate(id)}
          aria-current={activeTab === id ? 'page' : undefined}>{label}</button>)}
      </nav>
    </header>
    <section className="library-hero">
      {course && <p className="library-badge">Coming soon</p>}
      <h1 ref={heading} tabIndex={-1}>{title}</h1>
      <p>{course?.description ?? script?.explanation ??
        (view === 'guide' ? 'Follow a learning roadmap, practise the writing systems, and read everyday conversations with Aoi and Sensei.' :
          view === 'kana-marks' ? 'Learn how two strokes or a small circle change a kana’s sound.' :
          view === 'grammar' ? 'Start with simple sentences, then learn to give advice, describe experiences and make plans. These 24 independent lessons are practice for the JLPT.' :
          view === 'reading' ? 'Choose an N5 or N4 practice story or conversation. Try Japanese first, then reveal the English and check your understanding.' :
          view === 'listening' ? 'Listen to a conversation, answer three questions and compare what you heard with the Japanese and English transcript.' :
          view === 'vocabulary' ? 'Review words from your Hiragana and Kanji lessons.' :
            'Explore the planned video courses, from beginner Japanese at N5 to advanced Japanese at N1.')}</p>
      {(view === 'guide' || view === 'courses' || course) &&
        <div className="actions"><button onClick={() => onScreen({ view: 'jlpt', jlpt: { level: course?.level } })}>
          JLPT information centre · India →
        </button></div>}
    </section>

    {view === 'listening' && <Listening key={owner ?? 'guest'} owner={owner} selected={screen.dialogueId}
      startReview={screen.listeningReview} choose={dialogueId => onScreen({ view, dialogueId })} />}
    {view === 'reading' && <Reading key={owner ?? 'guest'} owner={owner} selected={screen.storyId}
      choose={storyId => onScreen({ view, storyId })} />}
    {view === 'grammar' && <GrammarLessons key={owner ?? 'guest'} owner={owner} selected={screen.grammarId}
      choose={grammarId => onScreen({ view, grammarId })} />}
    {view === 'guide' && <>
      <JapaneseGuideTopics />
      <GuideRoadmap onOpen={destination => destination === 'hiragana' ? onHiragana() : onNavigate(destination)} />
      <section className="library-section" aria-labelledby="script-guide">
        <h2 id="script-guide" tabIndex={-1}>Three scripts, one sentence</h2>
        <p><span lang="ja">パンを食べます。</span> means “I eat bread.” <span lang="ja">パン</span> is Katakana,
          <span lang="ja"> を</span> and <span lang="ja">べます</span> are Hiragana, and <span lang="ja">食</span> is Kanji.</p>
        <div className="library-grid">
          {scripts.map(item => <article className="library-card" key={item.id}>
            <p className="library-glyph" lang="ja">{item.glyph}</p>
            <h3>{item.name}</h3>
            <p>{item.explanation}</p>
            <p><strong lang="ja">{item.example}</strong> · {item.reading} · {item.meaning}</p>
            {item.id === 'hiragana'
              ? <button className="primary" onClick={onHiragana}>Open Hiragana lessons</button>
              : item.id === 'kanji' ? <button onClick={() => onNavigate('kanji')}>Open Kanji lessons</button>
                : <button onClick={() => onNavigate('katakana')}>Open Katakana lessons</button>}
          </article>)}
        </div>
      </section>
      <section className="library-section" aria-labelledby="study-guide">
        <h2 id="study-guide">Why learn Japanese?</h2>
        <p>Use it to read signs and menus when you travel, speak with Japanese friends or colleagues, prepare for exchange study, or enjoy books and media in their original language.</p>
      </section>
      <JapaneseGuideDetails onHiragana={onHiragana} onVocabulary={() => onNavigate('vocabulary')} />
    </>}

    {view === 'kana-marks' && <GuideKanaMarks />}
    {view === 'vocabulary' && <VocabularyList query={query} onQuery={setQuery} />}

    {view === 'courses' && <section className="library-section" aria-label="Planned JLPT courses">
      <div className="library-grid">
        {jlptCourses.map(item => <article className="library-card" key={item.level}>
          <p className="library-badge">Coming soon</p>
          <h2>JLPT {item.level}</h2>
          <h3>{item.title}</h3>
          <p>{item.description}</p>
          <button onClick={() => onNavigate(item.level)}>Preview {item.level}</button>
        </article>)}
      </div>
      <p className="library-source"><a href="https://www.jlpt.jp/e/about/levelsummary.html">Official JLPT level descriptions</a></p>
    </section>}

    {course && <section className="library-section library-card" aria-labelledby="planned-course">
      <h2 id="planned-course">Planned course materials</h2>
      <ul className="library-steps">
        <li>Recorded video lessons</li>
        <li>Downloadable PDF study guides and PowerPoint slides</li>
        <li>NihonWorld course completion certificate</li>
      </ul>
      <p>Enrollment will open when the course is available. The planned NihonWorld certificate records course completion. Official JLPT certification comes from the JLPT organizers after passing the exam.</p>
      <button onClick={() => onNavigate('courses')}>Back to the course catalog</button>
    </section>}

    {view === 'kanji' && <>
      <KanjiStarter key={owner ?? 'guest'} owner={owner} screen={screen.kanji}
        onScreen={kanji => onScreen({ view, kanji })} />
      <p className="library-source"><a href="https://www.irodori.jpf.go.jp/assets/data/Kanji_all.pdf">The Japan Foundation’s Irodori Kanji reference</a></p>
    </>}
  </main>
}

function VocabularyList({ query, onQuery }: { query: string; onQuery: (query: string) => void }) {
  const [filter, setFilter] = useState('')
  const [recall, setRecall] = useState(false)
  const results = searchVocabulary(query, filter)
  return <section className="library-section lexicon" aria-labelledby="vocabulary-search">
    <div className="study-toolbar">
      <h2 id="vocabulary-search">Find a word</h2>
      <button aria-pressed={recall} onClick={() => setRecall(!recall)}>
        {recall ? '✓ Self-study' : 'Self-study'}
      </button>
    </div>
    <div className="word-tools">
      <input type="search" aria-label="Search by Japanese, romaji, or English"
        placeholder="Japanese, romaji or English" value={query} onChange={event => onQuery(event.target.value)} />
      <select aria-label="Filter by script or lesson" value={filter} onChange={event => setFilter(event.target.value)}>
        <option value="">All lessons</option>
        {vocabularyGroups.map(group => <optgroup key={group.id} label={group.title}>
          <option value={group.id}>All {group.title} lessons</option>
          {group.lessons.map(lesson => <option key={lesson.id} value={lesson.id}>{lesson.title}</option>)}
        </optgroup>)}
      </select>
      {(filter || query) && <button onClick={() => { setFilter(''); onQuery('') }}>Clear</button>}
    </div>
    <p role="status">{results.length} of {vocabulary.length} words{recall && ' · Read each word aloud, then reveal its meaning.'}</p>
    {results.length === 0 ? <p>No matches. Try another spelling or clear the filters.</p> :
      <StudyDeck className="library-grid word-list" label="Vocabulary" key={filter + ':' + query}>
        {results.map(item => {
          const answer = <div className="word-answer">
            <span lang={item.script === 'kanji' ? 'ja' : undefined}>{item.reading}</span>
            <b>{item.meaning}</b>
            {item.example && <div className="study-example">
              <p lang="ja">{item.example.text}</p>
              <small lang="ja">{item.example.reading}</small>
              <p>{item.example.translation}</p>
            </div>}
          </div>
          return <li className="library-card" key={item.id}>
            <small>{item.lessonTitle}</small>
            <strong lang="ja">{item.word}</strong>
            {recall ? <details><summary>Reading &amp; meaning</summary>{answer}</details> : answer}
          </li>
        })}
      </StudyDeck>}
  </section>
}
