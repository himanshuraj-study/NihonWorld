import { Avatar } from './AvatarPreview.tsx'
import { defaultLook } from './avatar.ts'

const aoiLook = { style: 'Bun', color: 'Jade' } as const

const scenes = [
  {
    title: 'At the bakery',
    lines: [
      { speaker: 'Aoi', text: 'すみません。パンをください。', reading: 'すみません。パンをください。', meaning: 'Excuse me. Bread, please.' },
      { speaker: 'Sensei', text: 'はい、どうぞ。', reading: 'はい、どうぞ。', meaning: 'Sure, here you go.' },
    ],
    tip: 'Look for the circle on パ in パン. It changes ハ (ha) to パ (pa). Try replacing パン with 水 (みず, water).',
  },
  {
    title: 'Finding the bus stop',
    lines: [
      { speaker: 'Aoi', text: 'バス停はどこですか。', reading: 'バスていはどこですか。', meaning: 'Where is the bus stop?' },
      { speaker: 'Sensei', text: '駅の前です。', reading: 'えきのまえです。', meaning: 'It’s in front of the station.' },
    ],
    tip: 'The two strokes on バ make the “ba” in バス. In バス停は, read the topic particle は as wa.',
  },
  {
    title: 'Talking about yesterday',
    lines: [
      { speaker: 'Sensei', text: '昨日、何をしましたか。', reading: 'きのう、なにをしましたか。', meaning: 'What did you do yesterday?' },
      { speaker: 'Aoi', text: '図書館で本を読みました。', reading: 'としょかんでほんをよみました。', meaning: 'I read a book at the library.' },
    ],
    tip: 'で marks where Aoi read. を marks what she read. 読みました is the polite past form of 読みます.',
  },
] as const

export function GuideDialogues() {
  return <section className="library-section" aria-labelledby="guide-dialogues">
    <h2 id="guide-dialogues" tabIndex={-1}>Practise with Aoi and Sensei</h2>
    <p>Read each scene aloud, reveal the meanings, then try playing both parts with one word changed.</p>
    <div className="guide-scenes">
      {scenes.map(scene => <article key={scene.title} className="library-card">
        <h3>{scene.title}</h3>
        {scene.lines.map(line => <div className="guide-dialogue-line" key={line.text}>
          <span className="guide-character" aria-hidden="true">
            <Avatar sensei={line.speaker === 'Sensei'} look={line.speaker === 'Sensei' ? defaultLook : aoiLook} />
          </span>
          <div>
            <strong>{line.speaker}</strong>
            <p lang="ja">{line.text}</p>
            <details className="guide-phrase">
              <summary>Reading and meaning</summary>
              {line.reading !== line.text && <p lang="ja">{line.reading}</p>}
              <p>{line.meaning}</p>
            </details>
          </div>
        </div>)}
        <p>{scene.tip}</p>
      </article>)}
    </div>
  </section>
}
