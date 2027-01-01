import { useEffect, useRef, useState, type ReactNode } from 'react'
import { jlptCourses, type CourseLevel } from './learningLibrary.ts'
import type { LibraryView } from './LearningLibrary.tsx'
import { centres, evaluateScores, levels, official, scoreSections } from './jlpt.ts'
import './jlpt.css'

const topics = ['Exam guide', 'Cities & fees', 'Registration', 'Scoring', 'Study plan'] as const
type Topic = typeof topics[number]
export type JlptPage = { topic?: Topic; level?: CourseLevel; city?: string }
type Learn = (view: LibraryView) => void

function Source({ url, children }: { url: string; children: ReactNode }) {
  return <a href={url} target="_blank" rel="noreferrer">{children} <span aria-hidden="true">↗</span></a>
}

function ExamGuide({ level }: { level: CourseLevel }) {
  const { minutes, target, pass } = levels[level]
  const labels = minutes.length === 3 ? ['Vocabulary', 'Grammar & reading', 'Listening'] : ['Language knowledge & reading', 'Listening']
  const duration = minutes.reduce((a, b) => a + b, 0)
  return <>
    <div className="ji-columns">
      <section>
        <span className="ji-kicker">Choose your level</span>
        <h2>{level} · {jlptCourses.find(course => course.level === level)?.title}</h2>
        <p>{target}</p>
        <div className="ji-stats">
          <div><strong>{duration} min</strong>Testing time</div>
          <div><strong>{pass} / 180</strong>Total needed</div>
          <div><strong>{scoreSections(level).length}</strong>Scored sections</div>
        </div>
        <div className="ji-timing" aria-hidden="true">{minutes.map((m, i) => <span key={i} style={{ flex: m }} />)}</div>
        {minutes.map((m, i) => <div className="ji-row" key={labels[i]}><span>{labels[i]}</span><b>{m} min</b></div>)}
        <p className="ji-note">Allow extra time for check-in, instructions and breaks. Listening time can vary with the recording. Each scoring section also has a minimum.</p>
        <div className="ji-links"><Source url={official.levels}>Level descriptions</Source><Source url={official.timing}>Test format</Source></div>
      </section>
      <section>
        <span className="ji-kicker">India · Exam calendar</span>
        <h2>When can I take it?</h2>
        <p className="ji-callout"><b>2027 dates pending verification</b>Check your city’s notice before booking travel. The windows below are typical, and some cities offer only one sitting.</p>
        {[
          ['July', 'March–April', 'September', '5 July 2026'],
          ['December', 'August–September', 'March the following year', '6 December 2026'],
        ].map(([month, window, result, date]) => <div className="ji-season" key={month}>
          <h3>Early {month}</h3>
          <p>Apply around <strong>{window}</strong>. Expect paper results around {result}.</p>
          <small>Past exam · Sunday {date}</small>
        </div>)}
        <div className="ji-links"><Source url={official.overseas}>Overseas schedule</Source><Source url={official.guide}>2026 guide (PDF)</Source></div>
      </section>
    </div>
    <section>
      <span className="ji-kicker">Eligibility & purpose</span>
      <h2>Before your first JLPT</h2>
      <div className="ji-trio">
        <div><h3>Who can apply?</h3><p>Non-native speakers of Japanese of any age can take the test. You can study independently and choose a level directly. Check the host’s ID rules, especially for children.</p></div>
        <div><h3>Which level fits?</h3><p>N5 is the easiest and N1 the most advanced. Try the official questions at two adjacent levels. If a university or employer asks for a specific level, check its exact requirement first.</p></div>
        <div><h3>What gets tested?</h3><p>The Japan Foundation and Japan Educational Exchanges and Services run this multiple-choice exam. It covers vocabulary, grammar, reading and listening. There’s no interview or essay.</p></div>
      </div>
      <div className="ji-links"><Source url={official.faq}>JLPT eligibility & FAQ</Source><Source url={official.questions}>Try official questions</Source></div>
    </section>
  </>
}

type Centre = typeof centres[number]
function Cities({ level, selected, choose }: { level: CourseLevel; selected: Centre; choose: (city: string) => void }) {
  const fee = selected.fees?.[level]
  return <section>
    <span className="ji-kicker">India · {centres.length} host cities</span>
    <h2>Compare {level} exam fees</h2>
    <p>These are past examples in rupees. Select a city for the session, extra charges and local instructions. Confirm the new total with the host before you pay.</p>
    <div className="ji-directory">
      <div className="ji-cities" role="group" aria-label="Choose an exam city">
        {centres.map(city => <button key={city.city} aria-pressed={city === selected} onClick={() => choose(city.city)}>
          <b>{city.city}</b><span>{city.fees ? '₹' + city.fees[level].toLocaleString('en-IN') : 'Ask host'}</span>
        </button>)}
      </div>
      <div className="ji-inset" aria-live="polite">
        <span className="ji-kicker">{selected.region} · {selected.julyOnly ? 'July only' : 'July & December'}</span>
        <h3>{selected.city}</h3>
        <p>{selected.host}</p>
        <div className="ji-price">{fee ? '₹' + fee.toLocaleString('en-IN') : 'Check with host'} <small>· {level}</small></div>
        <strong>{selected.period} · Past example</strong>
        <p>{selected.note}</p>
        <div className="ji-links">
          <Source url={selected.url}>Open {selected.city} host</Source>
          {selected.notice && <Source url={selected.notice}>Session notice{selected.notice.endsWith('.pdf') && ' (PDF)'}</Source>}
        </div>
      </div>
    </div>
    <p className="ji-note">The directory lists host cities and usual sessions. The host office and test venue can be different. Use your voucher and check for last-minute changes.</p>
    <div className="ji-links"><Source url={official.hosts}>Worldwide city directory</Source></div>
  </section>
}

const steps = [
  ['Read the new notice', 'Check city, year, level, seats, opening time and separate deadlines for payment or paper forms. Some levels fill before the closing date.'],
  ['Prepare your documents', 'Copy your name and date of birth exactly from the accepted ID. Prepare a recent photo in the specified size, an email you check and your postal address.'],
  ['Apply through the host', 'Follow the local instructions for online registration, tokens or in-person collection. Double-check spelling, level and city before submitting. Review correction and refund rules.'],
  ['Confirm your place', 'Use the host’s payment method. Save the receipt, completed form, application number and any results passcode privately. Check for a separate confirmation or document drop-off.'],
  ['Check the voucher', 'Download or collect the test voucher. Check the photo, level, reporting time and venue. Report errors to the host immediately and print the requested copies.'],
  ['Pack for exam day', 'Bring the voucher, accepted original photo ID, pencils and eraser as instructed. Check the rules on phones, watches and bags. Arrive before check-in closes and stay for every section.'],
]

function Registration({ centre, done, setDone, switchCity }: {
  centre: Centre; done: number[]; setDone: (list: number[]) => void; switchCity: () => void
}) {
  return <div className="ji-columns">
    <section>
      <span className="ji-kicker">Personal checklist · {done.length} of {steps.length}</span>
      <h2>How to register</h2>
      <p>Your ticks for this city and level last until you leave the centre. Only your host can register you.</p>
      {steps.map(([title, text], index) => <label className="ji-step" key={title}>
        <input type="checkbox" checked={done.includes(index)} onChange={event =>
          setDone(event.target.checked ? [...done, index] : done.filter(i => i !== index))} />
        <span><b>{title}</b>{text}</span>
      </label>)}
    </section>
    <section>
      <span className="ji-kicker">Local host · {centre.city}</span>
      <h2>{centre.host}</h2>
      <p>Look for the next session on the host’s own page.</p>
      <div className="ji-links"><button onClick={switchCity}>Change city</button><Source url={centre.url}>Visit {centre.city} host</Source><Source url={official.overseas}>Overseas procedure</Source></div>
      <h3>Need a testing accommodation?</h3>
      <p>Contact the host before registration for support with a disability, injury, illness or other condition. Ask which request form and evidence to submit, and when. Booking a seat alone does not arrange assistance.</p>
      <Source url={official.access}>Special Testing Accommodations</Source>
      <h3>What if payment fails?</h3>
      <p>If money left your bank but the portal shows no confirmation, check the application status and contact the host with your transaction reference before paying again. Never share passwords or one-time codes.</p>
      <h3>Where are my results?</h3>
      <p>Watch the host’s notice for online access and keep your registration details. Ask how to collect the score report and, if you pass, the proficiency certificate. The certificate has no expiry date, though institutions can require a recent result.</p>
      <div className="ji-links"><Source url="https://www.jlpt.jp/e/guideline/results_online.html">Results announcements</Source><Source url={official.faq}>Certificate FAQ</Source></div>
    </section>
  </div>
}

function Scoring({ level }: { level: CourseLevel }) {
  const sections = scoreSections(level)
  const [entries, setEntries] = useState(() => sections.map(() => ''))
  const result = evaluateScores(level, entries)
  const pass = levels[level].pass
  return <div className="ji-columns">
    <section>
      <span className="ji-kicker">{level} · Score checker</span>
      <h2>Do my scores qualify?</h2>
      <p>Enter whole, scaled section scores from a report. Raw correct answers and mock percentages cannot predict an official result.</p>
      {sections.map(({ name, min, max }, i) => <label key={name} className="ji-score">
        <span><b>{name}</b><small>Minimum {min} of {max}</small></span>
        <input type="text" inputMode="numeric" placeholder="—" value={entries[i]}
          aria-invalid={!!entries[i] && (!/^\d+$/.test(entries[i]) || Number(entries[i]) > max)}
          onChange={event => setEntries(entries.map((old, index) => index === i ? event.target.value : old))} />
      </label>)}
      <div className="ji-callout" role="status">
        {result ? <>
          <b>{result.total} / 180 · {result.cefr ? 'Meets the thresholds' : 'Below the thresholds'}</b>
          {result.cefr ? 'CEFR reference · ' + result.cefr : result.shortfalls.join(' · ')}
        </> : <>Enter a score from zero to the maximum for each section. You need at least {pass} overall.</>}
      </div>
      <div className="actions">
        <button onClick={() => setEntries(sections.length === 2 ? [String(pass - 18), '18'] : ['42', String(pass - 60), '18'])}>Try a borderline case</button>
        <button onClick={() => setEntries(sections.map(() => ''))}>Clear scores</button>
      </div>
    </section>
    <section>
      <span className="ji-kicker">Understanding your report</span>
      <h2>Two rules for a pass</h2>
      <p>Reach <strong>{pass} / 180</strong> overall and meet <strong>every section minimum</strong>. Missing a required test block means failure and no scores, even if you took the others.</p>
      <h3>Why can {pass} still fall short?</h3>
      <p>A listening score of 18 misses the minimum by one point. Extra reading marks cannot cover it. Try the example and raise listening to 19.</p>
      <h3>Test blocks and score sections</h3>
      <p>{sections.length === 2 ? 'N4 and N5 have three timed blocks. On your report, vocabulary is combined with grammar and reading for 120 points. Listening is worth 60.' :
        'N1, N2 and N3 report language knowledge, reading and listening separately. Each is worth 60, even when the first two share a timed block.'} Scaling accounts for differences in question difficulty.</p>
      <h3>What does CEFR mean?</h3>
      <p>The Common European Framework of Reference gives successful candidates a comparison for the skills tested. This indication does not assess speaking, interaction or writing.</p>
      <div className="ji-links"><Source url={official.scores}>Scoring rules</Source><Source url={official.report}>Score report & CEFR (PDF)</Source></div>
    </section>
  </div>
}

function StudyPlan({ level, learn }: { level: CourseLevel; learn: Learn }) {
  const plan = levels[level]
  const workbook = 'https://www.jlpt.jp/samples/sample2018/pdf/' + level
  return <div className="ji-columns">
    <section>
      <span className="ji-kicker">NihonWorld practice · {level}</span>
      <h2>Try a short reading</h2>
      <div className="ji-inset">
        <p className="ji-example" lang="ja">{plan.example}</p>
        <strong>{plan.prompt}</strong>
        <details key={level}><summary>Reveal the reasoning</summary><p>{plan.answer}</p></details>
      </div>
      <h3>Today’s 30-minute routine</h3>
      {plan.drills.map((drill, i) => <div key={drill} className="ji-drill"><b>{[5, 15, 10][i]} min</b><p>{drill}</p></div>)}
      {(level === 'N5' || level === 'N4') && <>
        <h3>Practise in NihonWorld</h3>
        <div className="actions">
          <button onClick={() => learn('kanji')}>Kanji</button>
          {level === 'N5' && <>
            <button onClick={() => learn('grammar')}>Grammar</button>
            <button onClick={() => learn('reading')}>Reading</button>
            <button onClick={() => learn('listening')}>Listening</button>
          </>}
          <button onClick={() => learn('study')}>Study Library</button>
        </div>
      </>}
    </section>
    <section>
      <span className="ji-kicker">Suggested revision cycle</span>
      <h2>Four weeks of practice</h2>
      <p>Repeat the cycle as needed. Start at your current level and use the official materials to check readiness.</p>
      <h3>Week 1 · Find weak spots</h3>
      <p>Try each official item type without a dictionary. Mark guesses as well as mistakes. Sort them into vocabulary, grammar, reading and listening.</p>
      <h3>Week 2 · Repair mistakes</h3>
      <p>Make one card per missed word with a sentence on the front and its reading and meaning on the back. Recall it after one, three and seven days. For grammar, write why the closest wrong answer fails.</p>
      <h3>Week 3 · Practise under time</h3>
      <p>Use the official workbook and a paper answer sheet. Set {level} timers for {plan.minutes.join(' / ')} minutes in order. Play audio once. Check that the question and answer numbers match as you go.</p>
      <h3>Week 4 · Rehearse exam day</h3>
      <p>Retake missed items without notes. For each listening mistake, compare the transcript with what you heard and repeat the key phrase aloud. Recheck your voucher, route and arrival time.</p>
      <div className="ji-links"><Source url={official.questions}>Official sample questions</Source><Source url={official.workbook}>Workbooks & audio</Source></div>
    </section>
    <section className="ji-materials">
      <span className="ji-kicker">Official practice workbook · Vol. 2 · 2018</span>
      <h2>{level} practice PDFs</h2>
      <p>Print an answer sheet and try the questions before checking the key. Use this guide’s current timings and open the workbook site above for listening audio.</p>
      <div className="ji-links">
        <Source url={workbook + 'sheet.pdf'}>Answer sheet</Source>
        <Source url={workbook + 'V.pdf'}>Vocabulary</Source>
        <Source url={workbook + 'G.pdf'}>Grammar</Source>
        <Source url={workbook + 'R.pdf'}>Reading</Source>
        <Source url={workbook + 'L.pdf'}>Listening booklet</Source>
        <Source url={workbook + 'answer.pdf'}>Answer key</Source>
      </div>
    </section>
  </div>
}

export default function JlptCentre({ page, change, learn, home }: {
  page?: JlptPage; change: (page: JlptPage, replace?: boolean) => void; learn: Learn; home: () => void
}) {
  const { topic = topics[0], level = 'N5', city } = page ?? {}
  const selected = centres.find(c => c.city === city) ?? centres[0]
  const [checklists, setChecklists] = useState<Record<string, number[]>>({})
  const key = selected.city + level
  const heading = useRef<HTMLHeadingElement>(null)
  const bar = useRef<HTMLElement>(null)
  useEffect(() => { heading.current?.focus(); window.scrollTo(0, 0) }, [])
  function open(next: Topic) {
    change({ ...page, topic: next })
    bar.current?.scrollIntoView({ block: 'nearest' })
    bar.current?.querySelectorAll('button')[topics.indexOf(next)].focus({ preventScroll: true })
  }
  return <main className="dashboard ji">
    <div className="ji-top"><button onClick={home}>← Back to learning</button><small>Sources checked 31 Dec 2026</small></div>
    <header className="ji-hero">
      <div>
        <span className="ji-kicker">日本語能力試験　 /　India</span>
        <h1 tabIndex={-1} ref={heading}>JLPT information centre</h1>
        <p>Plan your Japanese-Language Proficiency Test in India. Choose a level to see timings, local fees and a practice plan.</p>
        <button className="primary" onClick={() => learn('mock')}>Take an N5 or N4 mock exam →</button>
      </div>
      <img src="/jlpt-journey.svg" alt="" />
    </header>
    <nav className="ji-topics" aria-label="Exam topics" ref={bar}>
      {topics.map((item, i) => <button key={item} aria-current={item === topic ? 'page' : undefined} onClick={() => open(item)}>
        <span aria-hidden="true">0{i + 1}</span>{item}
      </button>)}
    </nav>
    <div className="ji-levels" role="group" aria-label="Exam level">
      <b>Exam level</b>
      <div>{jlptCourses.map(({ level: id }) => <button key={id} aria-pressed={level === id}
        onClick={() => change({ ...page, level: id }, true)}>{id}</button>)}</div>
      <small>N5 beginner　→　N1 advanced</small>
    </div>
    {topic === 'Exam guide' && <ExamGuide level={level} />}
    {topic === 'Cities & fees' && <Cities level={level} selected={selected} choose={city => change({ ...page, city }, true)} />}
    {topic === 'Registration' && <Registration centre={selected} done={checklists[key] ?? []}
      setDone={done => setChecklists({ ...checklists, [key]: done })} switchCity={() => open('Cities & fees')} />}
    {topic === 'Scoring' && <Scoring key={level} level={level} />}
    {topic === 'Study plan' && <StudyPlan level={level} learn={learn} />}
    <footer className="ji-top">
      <p>Independent guide by NihonWorld. Apply only through your local host. If the JLPT site is under maintenance, use the host links or <Source url={official.guide}>official guide (PDF)</Source>.</p>
      <button onClick={() => open(topics[(topics.indexOf(topic) + 1) % topics.length])}>{topics[(topics.indexOf(topic) + 1) % topics.length]} →</button>
    </footer>
  </main>
}
