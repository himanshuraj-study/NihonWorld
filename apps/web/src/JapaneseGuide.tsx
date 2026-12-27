import { useState } from 'react'
import { GuideDialogues } from './GuideDialogues.tsx'
import { GuideKanaMarks } from './GuideKanaMarks.tsx'

const topics = [
  ['guide-roadmap', 'Learning roadmap'],
  ['script-guide', 'Writing systems'],
  ['guide-marks', 'Dakuten and handakuten'],
  ['guide-sounds', 'Pronunciation'],
  ['guide-grammar', 'Grammar'],
  ['guide-dialogues', 'Aoi and Sensei'],
  ['guide-phrases', 'Everyday phrases'],
  ['guide-check', 'Quick check'],
  ['guide-plan', 'Daily routine'],
] as const

const phrases = [
  { text: 'はじめまして。', reading: 'hajimemashite', meaning: 'Nice to meet you.', context: 'Say this when you meet someone for the first time.' },
  { text: 'すみません。', reading: 'sumimasen', meaning: 'Excuse me.', context: 'Use this to get someone’s attention or to apologize briefly.' },
  { text: '水をください。', reading: 'みずをください · mizu o kudasai', meaning: 'Water, please.', context: 'Swap 水 for another item when ordering or requesting something.' },
  { text: '駅はどこですか。', reading: 'えきはどこですか · eki wa doko desu ka', meaning: 'Where is the station?', context: 'Replace 駅 with the place you’re looking for.' },
  { text: 'もう一度お願いします。', reading: 'もういちどおねがいします · mō ichido onegai shimasu', meaning: 'One more time, please.', context: 'Use this when you need someone to repeat what they said.' },
  { text: 'いくらですか。', reading: 'ikura desu ka', meaning: 'How much is it?', context: 'Point to the item or mention it first if there is more than one.' },
] as const

const questions = [
  { id: 'loanword', prompt: 'Which script is パン written in?', options: ['Hiragana', 'Katakana', 'Kanji'], answer: 'Katakana', explanation: 'パン is a loanword meaning “bread” and uses Katakana.' },
  { id: 'rhythm', prompt: 'What does the small っ do in きって?', options: ['Lengthens the vowel', 'Adds a beat before the next consonant', 'Ends the sentence'], answer: 'Adds a beat before the next consonant', explanation: 'In きって (“stamp”), hold the t closure for one beat before saying て.' },
  { id: 'object', prompt: 'Which particle marks the thing you drink in 水を飲みます?', options: ['は', 'で', 'を'], answer: 'を', explanation: 'を marks 水 (“water”) as the object of 飲みます (“drink”).' },
  { id: 'dakuten', prompt: 'What is the reading of が?', options: ['ka', 'ga', 'pa'], answer: 'ga', explanation: 'The two strokes change か (ka) into が (ga).' },
  { id: 'handakuten', prompt: 'Which Katakana starts パン (bread)?', options: ['ハ', 'バ', 'パ'], answer: 'パ', explanation: 'The circle in パ changes ha to pa.' },
] as const

export function JapaneseGuideTopics() {
  return <nav className="guide-topics" aria-label="Guide topics">
    {topics.map(([id, label]) => <button key={id} onClick={() => document.getElementById(id)?.focus()}>
      {label}
    </button>)}
  </nav>
}

export function JapaneseGuideDetails({ onHiragana, onVocabulary }: {
  onHiragana: () => void
  onVocabulary: () => void
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const correct = questions.filter(question => answers[question.id] === question.answer).length
  const answered = Object.keys(answers).length

  return <>
    <GuideKanaMarks />
    <section className="library-section" aria-labelledby="guide-sounds">
      <h2 id="guide-sounds" tabIndex={-1}>Japanese sounds and rhythm</h2>
      <div className="library-grid">
        <article className="library-card">
          <h3>Five vowels</h3>
          <p>Start with <span lang="ja">あ・い・う・え・お</span> (a, i, u, e, o). Listen and repeat each sound before practising a word.</p>
        </article>
        <article className="library-card">
          <h3>Long vowels</h3>
          <p>Hold the vowel for an extra beat. <span lang="ja">おばさん</span> (obasan) means “aunt,” and <span lang="ja">おばあさん</span> (obaasan) means “grandmother.” Katakana often marks an extra beat with <span lang="ja">ー</span>, as in <span lang="ja">ケーキ</span> (cake).</p>
        </article>
        <article className="library-card">
          <h3>Small kana</h3>
          <p>Small <span lang="ja">っ</span> adds a beat before the next consonant, as in <span lang="ja">きって</span> (kitte, stamp). Small <span lang="ja">ゃ・ゅ・ょ</span> combine with the preceding kana. <span lang="ja">きゃ</span> (kya) takes one beat.</p>
        </article>
        <article className="library-card">
          <h3>The beat for ん</h3>
          <p><span lang="ja">ん／ン</span> takes its own beat. Tap twice for <span lang="ja">パン</span> (pa · n), then three times for <span lang="ja">りんご</span> (ri · n · go). Its sound changes a little depending on what follows.</p>
        </article>
      </div>
    </section>
    <section className="library-section" aria-labelledby="guide-grammar">
      <h2 id="guide-grammar" tabIndex={-1}>Build your first sentence</h2>
      <p>The main verb usually comes near the end. Particles show how words fit together. When the topic is understood, you can often leave it out.</p>
      <div className="library-card guide-stack">
        <p><strong lang="ja">私は家で水を飲みます。</strong> · I drink water at home.</p>
        <p lang="ja">わたしはいえでみずをのみます。</p>
        <dl className="guide-particles">
          <div><dt lang="ja">は</dt><dd>Marks the topic. Say <em>wa</em> here.</dd></div>
          <div><dt lang="ja">で</dt><dd>Marks where this action happens.</dd></div>
          <div><dt lang="ja">を</dt><dd>Marks the object. Say <em>o</em> here.</dd></div>
          <div><dt lang="ja">に</dt><dd>Can mark a destination or a specific time, as in <span lang="ja">駅に行きます</span> (I go to the station).</dd></div>
          <div><dt lang="ja">の</dt><dd>Links nouns, as in <span lang="ja">私の本</span> (my book).</dd></div>
        </dl>
        <p><span lang="ja">飲みます</span> is the polite form of “drink.” To ask “Do you drink water?”, add <span lang="ja">か</span> at the end of <span lang="ja">水を飲みます</span>.</p>
      </div>
      <div className="guide-chart">
        <table>
          <caption>Four polite forms of “drink”</caption>
          <thead><tr><th scope="col">When</th><th scope="col">Affirmative</th><th scope="col">Negative</th></tr></thead>
          <tbody>
            <tr><th scope="row">Non-past</th><td lang="ja">飲みます</td><td lang="ja">飲みません</td></tr>
            <tr><th scope="row">Past</th><td lang="ja">飲みました</td><td lang="ja">飲みませんでした</td></tr>
          </tbody>
        </table>
      </div>
    </section>
    <GuideDialogues />
    <section className="library-section" aria-labelledby="guide-phrases">
      <h2 id="guide-phrases" tabIndex={-1}>Everyday phrases</h2>
      <p>Try reading each phrase aloud, then open it to check the reading and when to use it.</p>
      <div className="library-grid">
        {phrases.map(phrase => <details className="library-card guide-phrase" key={phrase.text}>
          <summary><span lang="ja">{phrase.text}</span></summary>
          <p>{phrase.reading}</p>
          <p><strong>{phrase.meaning}</strong> {phrase.context}</p>
        </details>)}
      </div>
    </section>
    <section className="library-section" aria-labelledby="guide-check">
      <h2 id="guide-check" tabIndex={-1}>Quick check</h2>
      <div className="guide-stack">
        {questions.map(question => <article className="library-card guide-question" key={question.id}>
          <h3 id={`guide-question-${question.id}`}>{question.prompt}</h3>
          <div className="guide-options" role="radiogroup" aria-labelledby={`guide-question-${question.id}`}>
            {question.options.map(option => <label key={option}>
              <input type="radio" name={`guide-${question.id}`} checked={answers[question.id] === option}
                onChange={() => setAnswers(previous => ({ ...previous, [question.id]: option }))} />
              <span>{option}</span>
            </label>)}
          </div>
          <p className="guide-feedback" aria-live="polite">{answers[question.id] && (
            answers[question.id] === question.answer ? `Correct. ${question.explanation}` : 'Try another answer.'
          )}</p>
        </article>)}
      </div>
      <div className="guide-topics">
        <p>{correct} of {questions.length} correct</p>
        <button disabled={!answered} onClick={() => setAnswers({})}>Reset answers</button>
      </div>
    </section>
    <section className="library-section" aria-labelledby="guide-plan">
      <h2 id="guide-plan" tabIndex={-1}>A 10-minute study routine</h2>
      <ol className="library-steps">
        <li><strong>2 minutes.</strong> Recall yesterday’s words before checking the answers.</li>
        <li><strong>3 minutes.</strong> Study a few kana, or learn a new Kanji through one word and a sentence.</li>
        <li><strong>3 minutes.</strong> Listen to a short exchange and repeat one line aloud.</li>
        <li><strong>2 minutes.</strong> Write or say one sentence useful for travel, work or connecting with someone. Revisit anything you missed tomorrow.</li>
      </ol>
      <div className="guide-topics">
        <button className="primary" onClick={onHiragana}>Open Hiragana lessons</button>
        <button onClick={onVocabulary}>Review vocabulary</button>
      </div>
      <ul className="library-steps library-source">
        <li><a href="https://www.irodori.jpf.go.jp/en/starter/pdf.html">Irodori Starter lessons and audio</a></li>
        <li><a href="https://www.erin.jpf.go.jp/en/lesson/01/basic/">Erin’s Challenge video on first-meeting greetings</a></li>
      </ul>
    </section>
  </>
}
