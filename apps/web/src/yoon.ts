export const yoonBasics = [
  { kana: 'きゃ', reading: 'kya', word: 'きゃく', wordReading: 'kyaku', meaning: 'guest, customer' },
  { kana: 'きゅ', reading: 'kyu', word: 'きゅう', wordReading: 'kyū', meaning: 'nine' },
  { kana: 'きょ', reading: 'kyo', word: 'きょう', wordReading: 'kyō', meaning: 'today' },
  { kana: 'しゃ', reading: 'sha', word: 'しゃしん', wordReading: 'shashin', meaning: 'photo' },
  { kana: 'しゅ', reading: 'shu', word: 'しゅみ', wordReading: 'shumi', meaning: 'hobby' },
  { kana: 'しょ', reading: 'sho', word: 'しょくじ', wordReading: 'shokuji', meaning: 'meal' },
] as const

export const yoonMore = [
  { kana: 'ちゃ', reading: 'cha', word: 'おちゃ', wordReading: 'ocha', meaning: 'tea' },
  { kana: 'ちゅ', reading: 'chu', word: 'ちゅうい', wordReading: 'chūi', meaning: 'caution' },
  { kana: 'ちょ', reading: 'cho', word: 'ちょっと', wordReading: 'chotto', meaning: 'a little' },
  { kana: 'じゃ', reading: 'ja', word: 'じゃま', wordReading: 'jama', meaning: 'obstruction' },
  { kana: 'じゅ', reading: 'ju', word: 'じゅぎょう', wordReading: 'jugyō', meaning: 'class, lesson' },
  { kana: 'じょ', reading: 'jo', word: 'じょせい', wordReading: 'josei', meaning: 'woman' },
] as const

export function toKatakana(hiragana: string) {
  return [...hiragana].map(kana => String.fromCodePoint(kana.codePointAt(0)! + 0x60)).join('')
}
