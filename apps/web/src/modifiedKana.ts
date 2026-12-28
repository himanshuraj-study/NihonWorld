export const modifiedKanaRows = {
  g: [
    { kana: 'が', reading: 'ga', word: 'がっこう', wordReading: 'gakkō', meaning: 'school' },
    { kana: 'ぎ', reading: 'gi', word: 'かぎ', wordReading: 'kagi', meaning: 'key' },
    { kana: 'ぐ', reading: 'gu', word: 'ぐあい', wordReading: 'guai', meaning: 'condition' },
    { kana: 'げ', reading: 'ge', word: 'げんき', wordReading: 'genki', meaning: 'well, energetic' },
    { kana: 'ご', reading: 'go', word: 'ごはん', wordReading: 'gohan', meaning: 'rice, meal' },
  ],
  z: [
    { kana: 'ざ', reading: 'za', word: 'ざっし', wordReading: 'zasshi', meaning: 'magazine' },
    { kana: 'じ', reading: 'ji', word: 'じかん', wordReading: 'jikan', meaning: 'time' },
    { kana: 'ず', reading: 'zu', word: 'みず', wordReading: 'mizu', meaning: 'water' },
    { kana: 'ぜ', reading: 'ze', word: 'ぜんぶ', wordReading: 'zenbu', meaning: 'all, everything' },
    { kana: 'ぞ', reading: 'zo', word: 'ぞう', wordReading: 'zō', meaning: 'elephant' },
  ],
  d: [
    { kana: 'だ', reading: 'da', word: 'だいがく', wordReading: 'daigaku', meaning: 'university' },
    { kana: 'ぢ', reading: 'ji', word: 'はなぢ', wordReading: 'hanaji', meaning: 'nosebleed' },
    { kana: 'づ', reading: 'zu', word: 'つづく', wordReading: 'tsuzuku', meaning: 'to continue' },
    { kana: 'で', reading: 'de', word: 'でんわ', wordReading: 'denwa', meaning: 'telephone' },
    { kana: 'ど', reading: 'do', word: 'どこ', wordReading: 'doko', meaning: 'where' },
  ],
  b: [
    { kana: 'ば', reading: 'ba', word: 'ばしょ', wordReading: 'basho', meaning: 'place' },
    { kana: 'び', reading: 'bi', word: 'えび', wordReading: 'ebi', meaning: 'shrimp' },
    { kana: 'ぶ', reading: 'bu', word: 'ぶた', wordReading: 'buta', meaning: 'pig' },
    { kana: 'べ', reading: 'be', word: 'べんとう', wordReading: 'bentō', meaning: 'boxed lunch' },
    { kana: 'ぼ', reading: 'bo', word: 'ぼうし', wordReading: 'bōshi', meaning: 'hat' },
  ],
  p: [
    { kana: 'ぱ', reading: 'pa', word: 'ぱっと', wordReading: 'patto', meaning: 'in a flash' },
    { kana: 'ぴ', reading: 'pi', word: 'えんぴつ', wordReading: 'enpitsu', meaning: 'pencil' },
    { kana: 'ぷ', reading: 'pu', word: 'てんぷら', wordReading: 'tenpura', meaning: 'tempura' },
    { kana: 'ぺ', reading: 'pe', word: 'ぺこぺこ', wordReading: 'pekopeko', meaning: 'very hungry' },
    { kana: 'ぽ', reading: 'po', word: 'さんぽ', wordReading: 'sanpo', meaning: 'walk, stroll' },
  ],
} as const

export type ModifiedHiragana = (typeof modifiedKanaRows)[keyof typeof modifiedKanaRows][number]['kana']

export function kanaMark(kana: string) {
  if (kana.length !== 1) return
  const [base, mark] = kana.normalize('NFD')
  if (mark === '\u3099') return { base, name: 'dakuten', symbol: '゛' }
  if (mark === '\u309A') return { base, name: 'handakuten', symbol: '゜' }
}

export function kanaRecordingPath(kana: string, reading: string, baseUrl: string) {
  return kana.length > 1 || kanaMark(kana) ? undefined : `${baseUrl}audio/ja/${reading}.ogg`
}
