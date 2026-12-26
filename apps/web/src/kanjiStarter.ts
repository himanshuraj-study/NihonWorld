import { shuffled } from './practice.ts'
import type { StrokeKanji } from './StrokeOrder.tsx'

function card(id: string, character: StrokeKanji, meaning: string,
  [word, reading, gloss]: readonly [string, string, string],
  [example, exampleReading, translation]: readonly [string, string, string]) {
  return { id, character, meaning, word, reading, gloss, example, exampleReading, translation }
}

export const kanjiStarter = [
  card('mountain', '山', 'mountain', ['火山', 'かざん', 'volcano'],
    ['あの火山はとても高いです。', 'あのかざんはとてもたかいです。', 'That volcano is very tall.']),
  card('river', '川', 'river', ['川', 'かわ', 'river'],
    ['川のそばを歩きます。', 'かわのそばをあるきます。', 'I walk beside the river.']),
  card('tree', '木', 'tree', ['木', 'き', 'tree'],
    ['庭に大きな木があります。', 'にわにおおきなきがあります。', 'There is a big tree in the garden.']),
  card('water', '水', 'water', ['水', 'みず', 'water'],
    ['朝、水を飲みます。', 'あさ、みずをのみます。', 'I drink water in the morning.']),
]

export const kanjiLessons = [
  { id: 'nature', title: 'Nature', cards: kanjiStarter },
  { id: 'numbers', title: 'Counting', cards: [
    card('one', '一', 'one', ['一つ', 'ひとつ', 'one item'],
      ['りんごを一つください。', 'りんごをひとつください。', 'One apple, please.']),
    card('two', '二', 'two', ['二人', 'ふたり', 'two people'],
      ['友だちが二人来ます。', 'ともだちがふたりきます。', 'Two friends are coming.']),
    card('three', '三', 'three', ['三時', 'さんじ', 'three o’clock'],
      ['三時に駅で会います。', 'さんじにえきであいます。', 'We’ll meet at the station at three.']),
    card('four', '四', 'four', ['四つ', 'よっつ', 'four items'],
      ['箱が四つあります。', 'はこがよっつあります。', 'There are four boxes.']),
  ] },
  { id: 'calendar', title: 'Days of the week', cards: [
    card('sun', '日', 'sun / day', ['日曜日', 'にちようび', 'Sunday'],
      ['日曜日は家にいます。', 'にちようびはいえにいます。', 'I’ll be at home on Sunday.']),
    card('moon', '月', 'moon / month', ['月曜日', 'げつようび', 'Monday'],
      ['月曜日に学校へ行きます。', 'げつようびにがっこうへいきます。', 'I go to school on Monday.']),
    card('fire', '火', 'fire', ['火曜日', 'かようび', 'Tuesday'],
      ['火曜日に日本語を勉強します。', 'かようびににほんごをべんきょうします。', 'I study Japanese on Tuesday.']),
    card('gold', '金', 'gold / money', ['金曜日', 'きんようび', 'Friday'],
      ['金曜日に映画を見ます。', 'きんようびにえいがをみます。', 'I’ll watch a movie on Friday.']),
  ] },
  { id: 'people', title: 'People and family', cards: [
    card('person', '人', 'person', ['日本人', 'にほんじん', 'Japanese person'],
      ['田中さんは日本人です。', 'たなかさんはにほんじんです。', 'Tanaka is Japanese.']),
    card('child', '子', 'child', ['子ども', 'こども', 'child'],
      ['子どもが公園で遊んでいます。', 'こどもがこうえんであそんでいます。', 'A child is playing in the park.']),
    card('father', '父', 'father', ['父', 'ちち', 'my father'],
      ['父は毎朝コーヒーを飲みます。', 'ちちはまいあさコーヒーをのみます。', 'My father drinks coffee every morning.']),
    card('mother', '母', 'mother', ['母', 'はは', 'my mother'],
      ['母と買い物に行きます。', 'ははとかいものにいきます。', 'I’m going shopping with my mother.']),
  ] },
  { id: 'town', title: 'School and town', cards: [
    card('study', '学', 'study / learning', ['学生', 'がくせい', 'student'],
      ['私は学生です。', 'わたしはがくせいです。', 'I’m a student.']),
    card('school', '校', 'school', ['学校', 'がっこう', 'school'],
      ['学校は駅の近くです。', 'がっこうはえきのちかくです。', 'The school is near the station.']),
    card('station', '駅', 'station', ['駅', 'えき', 'station'],
      ['駅まで歩きます。', 'えきまであるきます。', 'I’ll walk to the station.']),
    card('shop', '店', 'shop', ['店', 'みせ', 'shop'],
      ['この店でパンを買います。', 'このみせでパンをかいます。', 'I’ll buy bread at this shop.']),
  ] },
  { id: 'actions', title: 'Everyday actions', cards: [
    card('eat', '食', 'eat', ['食べる', 'たべる', 'to eat'],
      ['朝ごはんを食べます。', 'あさごはんをたべます。', 'I eat breakfast.']),
    card('drink', '飲', 'drink', ['飲む', 'のむ', 'to drink'],
      ['休み時間にお茶を飲みます。', 'やすみじかんにおちゃをのみます。', 'I drink tea during the break.']),
    card('see', '見', 'see / watch', ['見る', 'みる', 'to see or watch'],
      ['夜、テレビを見ます。', 'よる、テレビをみます。', 'I watch TV at night.']),
    card('go', '行', 'go', ['行く', 'いく', 'to go'],
      ['明日、図書館へ行きます。', 'あした、としょかんへいきます。', 'I’m going to the library tomorrow.']),
  ] },
] as const

type KanjiCard = ReturnType<typeof card>
export type KanjiQuestion = {
  id: string
  card: KanjiCard
  skill: 'meaning' | 'reading'
  answer: string
  options: string[]
}

export function buildKanjiPractice(random = Math.random, cards: readonly KanjiCard[] = kanjiStarter): KanjiQuestion[] {
  return shuffled(cards, random).flatMap(card =>
    (['meaning', 'reading'] as const).map(skill => ({
      id: `${card.id}:${skill}`,
      card,
      skill,
      answer: card[skill],
      options: shuffled(cards.map(item => item[skill]), random),
    })),
  )
}

export function scoreKanjiPractice(questions: readonly KanjiQuestion[], answers: readonly string[]) {
  if (answers.length !== questions.length) return null
  const misses = questions.filter((question, index) => question.answer !== answers[index])
  return { correct: questions.length - misses.length, total: questions.length, misses }
}
