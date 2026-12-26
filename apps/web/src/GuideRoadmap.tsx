type GuideDestination = 'hiragana' | 'katakana' | 'kanji' | 'vocabulary' | 'courses'

const stages = [
  { title: 'Read Hiragana', focus: 'Learn one row at a time. Listen, trace, and recall each character in shuffled order. Use romaji to check a reading, then cover it. Start saying greetings from day one.', practice: 'Read あさ (morning) and ねこ (cat), then write each from its sound.', check: 'Read a few unfamiliar kana words aloud without the chart.', link: 'hiragana', action: 'Open Hiragana lessons' },
  { title: 'Read Katakana and kana marks', focus: 'Learn Katakana alongside simple loanwords. Study dakuten, handakuten, small っ and small ゃ・ゅ・ょ, and long vowels. Give similar shapes like シ and ツ extra review.', practice: 'Read パン, バス, and コーヒー. Tap the beats and say the words.', check: 'Read a short menu and explain why パ and バ sound different.', link: 'katakana', action: 'Open Katakana lessons' },
  { title: 'Build everyday sentences', focus: 'Learn useful words in phrases. Start with polite です and ます, then add negatives, past tense, and common particles. Use one new pattern to ask and answer a real question.', practice: 'Use 水を飲みます as a model. Replace 水 with お茶 and say what you drink.', check: 'Introduce yourself, say one thing you do, and order something without a script.', link: 'vocabulary', action: 'Review vocabulary' },
  { title: 'Learn Kanji through words', focus: 'Study each character in a useful word and sentence. Use kana readings as support, then recall them from the full word. Learn another reading when you meet a word that uses it.', practice: 'Read 山 (やま) and 火山 (かざん), then make a note of where the reading changes.', check: 'Read a short beginner text, recognize familiar Kanji words, and explain the main idea.', link: 'kanji', action: 'Open Kanji lessons' },
  { title: 'Listen, speak, read, and write', focus: 'Pick a familiar topic each week. Listen to a short exchange, read its transcript, repeat one line, and create your own version. Use listening and reading materials with a clear task, such as finding a time or place.', practice: 'Role-play asking for directions, then write a short message saying where you’ll meet.', check: 'Understand the main point of a short exchange and answer with your own sentence.', link: 'irodori', action: 'Study with Irodori Starter' },
  { title: 'Choose your next goal', focus: 'For everyday Japanese, keep practising conversations and short messages. For JLPT study, use official sample questions to find the right level, then practise reading and listening under a timer and review your mistakes.', practice: 'Pick a task for next week and write down the language you need to do it.', check: 'Repeat the task later without notes and use the result to plan your next week.', link: 'courses', action: 'Preview NihonWorld’s planned courses' },
] as const

export function GuideRoadmap({ onOpen }: { onOpen: (destination: GuideDestination) => void }) {
  return <section className="library-section" aria-labelledby="guide-roadmap">
    <h2 id="guide-roadmap" tabIndex={-1}>Your Japanese learning roadmap</h2>
    <p>Start with the earliest checkpoint you can’t yet do comfortably. The stages overlap. Keep listening and speaking while you learn to read.</p>
    <ol className="guide-roadmap">
      {stages.map(stage => <li key={stage.link}>
        <article className="library-card">
          <h3>{stage.title}</h3>
          <p>{stage.focus}</p>
          <p><strong>Try it.</strong> {stage.practice}</p>
          <p><strong>Checkpoint.</strong> {stage.check}</p>
          {stage.link === 'irodori'
            ? <a href="https://www.irodori.jpf.go.jp/en/starter/pdf.html">{stage.action}</a>
            : <button onClick={() => onOpen(stage.link)}>{stage.action}</button>}
        </article>
      </li>)}
    </ol>
    <details className="library-card guide-phrase guide-week">
      <summary>How to plan a week and know what to review</summary>
      <p>Choose one useful task, such as ordering a drink. Study two or three short phrases, listen to a model, and practise changing one word. Save one mistake to revisit the next day. At the end of the week, do the task with your notes closed.</p>
      <p>Keep a simple record of what you could do on your own, what needed a hint, and what you’ll try again. On a busy day, recall three words and say one sentence. With more time, add a short reading or listening task and repeat it after a break.</p>
    </details>
  </section>
}
