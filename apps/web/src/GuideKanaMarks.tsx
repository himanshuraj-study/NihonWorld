import { useState } from 'react'
import { KanaChoices } from './KanaChoices.tsx'

const rows = [
  { label: 'K → G', hira: ['かきくけこ', 'がぎぐげご'], kata: ['カキクケコ', 'ガギグゲゴ'], readings: 'ga gi gu ge go' },
  { label: 'S → Z', hira: ['さしすせそ', 'ざじずぜぞ'], kata: ['サシスセソ', 'ザジズゼゾ'], readings: 'za ji zu ze zo' },
  { label: 'T → D', hira: ['たちつてと', 'だぢづでど'], kata: ['タチツテト', 'ダヂヅデド'], readings: 'da ji zu de do' },
  { label: 'H → B', hira: ['はひふへほ', 'ばびぶべぼ'], kata: ['ハヒフヘホ', 'バビブベボ'], readings: 'ba bi bu be bo' },
  { label: 'H → P', hira: ['はひふへほ', 'ぱぴぷぺぽ'], kata: ['ハヒフヘホ', 'パピプペポ'], readings: 'pa pi pu pe po' },
] as const

const drills = [
  { word: 'かぎ', meaning: 'key', kana: 'ぎ', options: ['ki', 'gi', 'ge'], expected: 'gi', hint: 'The two strokes change き (ki) to ぎ (gi).' },
  { word: 'みず', meaning: 'water', kana: 'ず', options: ['zu', 'su', 'ze'], expected: 'zu', hint: 'The two strokes change す (su) to ず (zu).' },
  { word: 'ドア', meaning: 'door', kana: 'ド', options: ['to', 'bo', 'do'], expected: 'do', hint: 'The two strokes change ト (to) to ド (do).' },
  { word: 'バス', meaning: 'bus', kana: 'バ', options: ['ha', 'ba', 'pa'], expected: 'ba', hint: 'The two strokes change ハ (ha) to バ (ba).' },
  { word: 'パン', meaning: 'bread', kana: 'パ', options: ['ba', 'ha', 'pa'], expected: 'pa', hint: 'The small circle changes ハ (ha) to パ (pa).' },
]

export function GuideKanaMarks() {
  const [script, setScript] = useState<'hira' | 'kata'>('hira')
  const [answers, setAnswers] = useState<Record<string, string>>({})
  return <section className="library-section" aria-labelledby="guide-marks">
    <h2 id="guide-marks" tabIndex={-1}>Dakuten and handakuten</h2>
    <p>Dakuten <span lang="ja">゛</span> are two small strokes that change the sound of certain kana. Handakuten <span lang="ja">゜</span> is a small circle that changes the H row to the P row. Both marks work in Hiragana and Katakana.</p>
    <div className="guide-topics" role="group" aria-label="Chart script">
      <button aria-pressed={script === 'hira'} onClick={() => setScript('hira')}>Hiragana</button>
      <button aria-pressed={script === 'kata'} onClick={() => setScript('kata')}>Katakana</button>
    </div>
    <div className="guide-chart">
      <table>
        <caption>{script === 'hira' ? 'Hiragana' : 'Katakana'} sound changes</caption>
        <thead><tr><th scope="col">Row</th><th scope="col">Base kana</th><th scope="col">With the mark</th><th scope="col">Readings</th></tr></thead>
        <tbody>{rows.map(row => <tr key={row.label}>
          <th scope="row">{row.label}</th>
          <td lang="ja">{[...row[script][0]].join(' ')}</td>
          <td lang="ja">{[...row[script][1]].join(' ')}</td>
          <td>{row.readings}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <p><span lang="ja">じ／ぢ</span> and <span lang="ja">ず／づ</span> usually sound alike in standard Japanese. Learn the spelling in the word, such as <span lang="ja">じかん</span> (time), <span lang="ja">はなぢ</span> (nosebleed), <span lang="ja">みず</span> (water), and <span lang="ja">つづく</span> (to continue). In some loanwords, <span lang="ja">ヴ</span> represents a v sound, as in <span lang="ja">ヴァイオリン</span>.</p>
    <h3>Read the marked kana</h3>
    <div className="guide-drills">
      {drills.map(item => <article key={item.word} className="library-card">
        <h4>Read <span lang="ja">{item.kana}</span> in <span lang="ja">{item.word}</span> ({item.meaning})</h4>
        <KanaChoices options={item.options} answer={answers[item.word]} correctAnswer={item.expected}
          onSelect={choice => setAnswers(previous => ({ ...previous, [item.word]: choice }))} />
        <div aria-live="polite">{answers[item.word] && <p>{answers[item.word] === item.expected ? 'Correct. ' : 'Look at the mark. '}{item.hint}</p>}</div>
      </article>)}
    </div>
    <button className="guide-reset" disabled={Object.keys(answers).length === 0} onClick={() => setAnswers({})}>Reset kana practice</button>
    <p className="library-source"><a href="https://www.kyoiku.metro.tokyo.lg.jp/documents/d/kyoiku/1_11_2#page=1">Tokyo Metropolitan Board of Education kana reference</a></p>
  </section>
}
