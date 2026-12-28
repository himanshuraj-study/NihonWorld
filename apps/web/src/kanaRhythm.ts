function word(kana: string, reading: string, meaning: string) {
  return { kana, reading, word: kana, wordReading: reading, meaning }
}

export const rhythmLessons = {
  'hiragana-small-tsu': {
    label: 'Small tsu',
    hiragana: [
      word('きて', 'kite', 'come (request form)'), word('きって', 'kitte', 'postage stamp'),
      word('さか', 'saka', 'slope'), word('さっか', 'sakka', 'writer'), word('きっぷ', 'kippu', 'ticket'),
    ],
    katakana: [
      word('カップ', 'kappu', 'cup'), word('カット', 'katto', 'cut'), word('ベッド', 'beddo', 'bed'),
      word('バッグ', 'baggu', 'bag'), word('サッカー', 'sakkaa', 'soccer'),
    ],
    note: {
      hiragana: 'Small っ takes one beat. Get ready for the next consonant and hold it briefly. Tap き・て twice, then き・っ・て three times.',
      katakana: 'Small ッ takes one beat. Get ready for the next consonant and hold it briefly. Tap カ・ッ・プ three times. Write the held consonant twice in romaji: kappu.',
    },
    listening: {
      hiragana: [['きて', 'きって'], ['さか', 'さっか']],
      katakana: [['バグ', 'バッグ']],
    },
  },
  'hiragana-long-vowels': {
    label: 'Long vowels',
    hiragana: [
      word('おばさん', 'obasan', 'aunt'), word('おばあさん', 'obaasan', 'grandmother'),
      word('おじさん', 'ojisan', 'uncle'), word('おじいさん', 'ojiisan', 'grandfather'), word('こおり', 'koori', 'ice'),
    ],
    katakana: [
      word('ビル', 'biru', 'building'), word('ビール', 'biiru', 'beer'), word('ケーキ', 'keeki', 'cake'),
      word('コーヒー', 'koohii', 'coffee'), word('タクシー', 'takushii', 'taxi'),
    ],
    note: {
      hiragana: 'Hold a long vowel for two beats. Compare お・ば・さ・ん with お・ば・あ・さ・ん. The extra あ lengthens the a. These quizzes show long vowels with two letters, as in obaasan. In other words, long o is often written with う, as in きょう.',
      katakana: 'The mark ー holds the vowel before it for one extra beat. Compare ビ・ル with ビ・ー・ル. These quizzes show the extra beat with a repeated vowel, as in biiru.',
    },
    listening: {
      hiragana: [['おばさん', 'おばあさん'], ['おじさん', 'おじいさん']],
      katakana: [['ビル', 'ビール']],
    },
  },
} as const

export function rhythmLesson(id: string) {
  return Object.hasOwn(rhythmLessons, id) ? rhythmLessons[id as keyof typeof rhythmLessons] : undefined
}

const rhythmRecordings = new Map(
  Object.values(rhythmLessons)
    .flatMap(lesson => [...lesson.hiragana, ...lesson.katakana])
    .map(({ kana, reading }) => [kana, reading]),
)
rhythmRecordings.set('バグ', 'bagu')

export function rhythmRecordingPath(kana: string, baseUrl: string) {
  const reading = rhythmRecordings.get(kana)
  return reading && `${baseUrl}audio/ja/rhythm/${reading}.wav`
}
