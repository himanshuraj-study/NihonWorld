import { useEffect, useRef, useState } from 'react'
import { jlptCourses, searchVocabulary, vocabulary, type CourseLevel } from './learningLibrary.ts'

export type LibraryView = 'guide' | 'vocabulary' | 'courses' | 'katakana' | 'kanji' | CourseLevel

const scripts = [
  { id: 'hiragana', name: 'Hiragana', glyph: 'あ', example: 'たべる', reading: 'taberu', meaning: 'to eat', explanation: 'Hiragana represents sounds. It’s used for particles such as を, grammatical endings such as ます, and words written without kanji. Learn it first so you can read basic Japanese without relying on romaji.' },
  { id: 'katakana', name: 'Katakana', glyph: 'ア', example: 'パン', reading: 'pan', meaning: 'bread', explanation: 'Katakana represents many of the same sounds as Hiragana. You’ll often see it in loanwords, foreign names, and sound effects. Recognizing it helps you read menus, names, and signs.' },
  { id: 'kanji', name: 'Kanji', glyph: '山', example: '山', reading: 'yama', meaning: 'mountain', explanation: 'Kanji characters carry meaning and may have different readings in different words. Learn a character through words you can use. For example, 山 is yama on its own and san in 火山 (kazan, volcano).' },
] as const

const tabs = [
  ['guide', 'Japanese guide'],
  ['vocabulary', 'Vocabulary'],
  ['courses', 'Course catalog'],
] as const

const kanjiSampler = [
  { word: '山', kana: 'やま', meaning: 'mountain' },
  { word: '川', kana: 'かわ', meaning: 'river' },
  { word: '木', kana: 'き', meaning: 'tree' },
  { word: '水', kana: 'みず', meaning: 'water' },
] as const

export function LearningLibrary({ view, onNavigate, onReturn, onHiragana }: {
  view: LibraryView
  onNavigate: (view: LibraryView) => void
  onReturn: () => void
  onHiragana: () => void
}) {
  const heading = useRef<HTMLHeadingElement>(null)
  const [query, setQuery] = useState('')
  const course = jlptCourses.find(item => item.level === view)
  const script = scripts.find(item => item.id === view)
  const activeTab = course ? 'courses' : script ? 'guide' : view
  const title = course ? `JLPT ${course.level} Preparation` : script?.name ??
    (view === 'guide' ? 'How Japanese works' : view === 'vocabulary' ? 'Hiragana vocabulary' : 'JLPT course catalog')

  useEffect(() => { heading.current?.focus() }, [view])

  return <main className="dashboard learning-library">
    <header className="library-header">
      <button onClick={onReturn}>← Back to learning</button>
      <nav aria-label="Learning library">
        {tabs.map(([id, label]) => <button key={id} onClick={() => onNavigate(id)}
          aria-current={activeTab === id ? 'page' : undefined}>{label}</button>)}
      </nav>
    </header>
    <section className="library-hero">
      {(course || script) && <p className="library-badge">Coming soon</p>}
      <h1 ref={heading} tabIndex={-1}>{title}</h1>
      <p>{course?.description ?? script?.explanation ??
        (view === 'guide' ? 'Pick a reason to learn, then practise with Japanese you can use.' :
          view === 'vocabulary' ? 'Look up the words you meet in the Hiragana lessons.' :
            'Explore the planned video courses, from beginner Japanese at N5 to advanced Japanese at N1.')}</p>
    </section>

    {view === 'guide' && <>
      <section className="library-section" aria-labelledby="script-guide">
        <h2 id="script-guide">Three scripts, one sentence</h2>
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
              : <button onClick={() => onNavigate(item.id)}>{item.name} lessons <span className="library-badge">Coming soon</span></button>}
          </article>)}
        </div>
        <p className="library-source"><a href="https://www.irodori.jpf.go.jp/en/starter/pdf.html">The Japan Foundation’s Irodori beginner resources</a></p>
      </section>
      <section className="library-section" aria-labelledby="study-guide">
        <h2 id="study-guide">Why learn Japanese?</h2>
        <p>Use it to read signs and menus when you travel, speak with Japanese friends or colleagues, prepare for exchange study, or enjoy books and media in their original language.</p>
        <h2>How to start</h2>
        <ol className="library-steps">
          <li>Start with Hiragana and read a few words aloud each day. Use romaji as a temporary aid.</li>
          <li>Add Katakana and basic phrases. Listen to short examples and repeat what you hear.</li>
          <li>Learn Kanji through words and sentences. Recall the reading or meaning before revealing the answer, then revisit missed items over several days.</li>
          <li>Read and listen to short, understandable material. Practise speaking or writing about something you care about.</li>
        </ol>
      </section>
    </>}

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

    {script && <section className="library-section" aria-labelledby="script-preview">
      <h2 id="script-preview">{script.id === 'kanji' ? 'Try four kanji' : 'Try reading an example'}</h2>
      {script.id === 'kanji' ? <>
        <p>Look at each character, then say its reading before checking the line underneath.</p>
        <ul className="library-grid word-list">
          {kanjiSampler.map(item => <li className="library-card" key={item.word}>
            <strong lang="ja">{item.word}</strong>
            <span><span lang="ja">{item.kana}</span> · {item.meaning}</span>
          </li>)}
        </ul>
      </> : <p><strong lang="ja">{script.example}</strong> · {script.reading} · {script.meaning}</p>}
      <p>{script.name} lessons are coming soon.</p>
      <button onClick={() => onNavigate('guide')}>Back to the Japanese guide</button>
    </section>}
  </main>
}

function VocabularyList({ query, onQuery }: { query: string; onQuery: (query: string) => void }) {
  const results = searchVocabulary(query)
  return <section className="library-section" aria-labelledby="vocabulary-search">
    <h2 id="vocabulary-search">Find a word</h2>
    <label className="library-search">Search by Japanese, romaji, or English
      <input type="search" value={query} onChange={event => onQuery(event.target.value)} />
    </label>
    <p role="status">{results.length} of {vocabulary.length} words</p>
    {results.length === 0 ? <p>No matches. Try a different word or spelling.</p> :
      <ul className="library-grid word-list">
        {results.map(item => <li className="library-card" key={item.id}>
          <strong lang="ja">{item.word}</strong>
          <span>{item.reading} · {item.meaning}</span>
        </li>)}
      </ul>}
  </section>
}
