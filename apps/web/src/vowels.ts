import { modifiedKanaRows } from './modifiedKana.ts'
import { yoonBasics, yoonMore } from './yoon.ts'
import { rhythmLessons } from './kanaRhythm.ts'

export const vowels = [
  { kana: 'あ', reading: 'a', word: 'あさ', wordReading: 'asa', meaning: 'morning' },
  { kana: 'い', reading: 'i', word: 'いぬ', wordReading: 'inu', meaning: 'dog' },
  { kana: 'う', reading: 'u', word: 'うみ', wordReading: 'umi', meaning: 'sea' },
  { kana: 'え', reading: 'e', word: 'えき', wordReading: 'eki', meaning: 'station' },
  { kana: 'お', reading: 'o', word: 'おと', wordReading: 'oto', meaning: 'sound' },
] as const

const kRow = [
  { kana: 'か', reading: 'ka', word: 'かお', wordReading: 'kao', meaning: 'face' },
  { kana: 'き', reading: 'ki', word: 'きく', wordReading: 'kiku', meaning: 'to listen' },
  { kana: 'く', reading: 'ku', word: 'くち', wordReading: 'kuchi', meaning: 'mouth' },
  { kana: 'け', reading: 'ke', word: 'けむり', wordReading: 'kemuri', meaning: 'smoke' },
  { kana: 'こ', reading: 'ko', word: 'こえ', wordReading: 'koe', meaning: 'voice' },
] as const

const sRow = [
  { kana: 'さ', reading: 'sa', word: 'さかな', wordReading: 'sakana', meaning: 'fish' },
  { kana: 'し', reading: 'shi', word: 'しお', wordReading: 'shio', meaning: 'salt' },
  { kana: 'す', reading: 'su', word: 'すし', wordReading: 'sushi', meaning: 'sushi' },
  { kana: 'せ', reading: 'se', word: 'せかい', wordReading: 'sekai', meaning: 'world' },
  { kana: 'そ', reading: 'so', word: 'そら', wordReading: 'sora', meaning: 'sky' },
] as const

const tRow = [
  { kana: 'た', reading: 'ta', word: 'たこ', wordReading: 'tako', meaning: 'octopus' },
  { kana: 'ち', reading: 'chi', word: 'ちかてつ', wordReading: 'chikatetsu', meaning: 'subway' },
  { kana: 'つ', reading: 'tsu', word: 'つき', wordReading: 'tsuki', meaning: 'moon' },
  { kana: 'て', reading: 'te', word: 'てがみ', wordReading: 'tegami', meaning: 'letter' },
  { kana: 'と', reading: 'to', word: 'とり', wordReading: 'tori', meaning: 'bird' },
] as const

const nRow = [
  { kana: 'な', reading: 'na', word: 'なつ', wordReading: 'natsu', meaning: 'summer' },
  { kana: 'に', reading: 'ni', word: 'にく', wordReading: 'niku', meaning: 'meat' },
  { kana: 'ぬ', reading: 'nu', word: 'たぬき', wordReading: 'tanuki', meaning: 'raccoon dog' },
  { kana: 'ね', reading: 'ne', word: 'ねこ', wordReading: 'neko', meaning: 'cat' },
  { kana: 'の', reading: 'no', word: 'のり', wordReading: 'nori', meaning: 'edible seaweed' },
] as const

const hRow = [
  { kana: 'は', reading: 'ha', word: 'はな', wordReading: 'hana', meaning: 'flower' },
  { kana: 'ひ', reading: 'hi', word: 'ひと', wordReading: 'hito', meaning: 'person' },
  { kana: 'ふ', reading: 'fu', word: 'ふね', wordReading: 'fune', meaning: 'boat' },
  { kana: 'へ', reading: 'he', word: 'へや', wordReading: 'heya', meaning: 'room' },
  { kana: 'ほ', reading: 'ho', word: 'ほし', wordReading: 'hoshi', meaning: 'star' },
] as const

const mRow = [
  { kana: 'ま', reading: 'ma', word: 'まち', wordReading: 'machi', meaning: 'town' },
  { kana: 'み', reading: 'mi', word: 'みみ', wordReading: 'mimi', meaning: 'ear' },
  { kana: 'む', reading: 'mu', word: 'むし', wordReading: 'mushi', meaning: 'insect' },
  { kana: 'め', reading: 'me', word: 'めがね', wordReading: 'megane', meaning: 'glasses' },
  { kana: 'も', reading: 'mo', word: 'もも', wordReading: 'momo', meaning: 'peach' },
] as const

const yRow = [
  { kana: 'や', reading: 'ya', word: 'やま', wordReading: 'yama', meaning: 'mountain' },
  { kana: 'ゆ', reading: 'yu', word: 'ゆき', wordReading: 'yuki', meaning: 'snow' },
  { kana: 'よ', reading: 'yo', word: 'よる', wordReading: 'yoru', meaning: 'night' },
] as const

const rRow = [
  { kana: 'ら', reading: 'ra', word: 'さくら', wordReading: 'sakura', meaning: 'cherry blossom' },
  { kana: 'り', reading: 'ri', word: 'りす', wordReading: 'risu', meaning: 'squirrel' },
  { kana: 'る', reading: 'ru', word: 'はる', wordReading: 'haru', meaning: 'spring' },
  { kana: 'れ', reading: 're', word: 'れきし', wordReading: 'rekishi', meaning: 'history' },
  { kana: 'ろ', reading: 'ro', word: 'ろく', wordReading: 'roku', meaning: 'six' },
] as const

const finalKana = [
  { kana: 'わ', reading: 'wa', word: 'わに', wordReading: 'wani', meaning: 'crocodile' },
  { kana: 'を', reading: 'wo', recording: 'o', word: 'みずをのむ', wordReading: 'mizu o nomu', meaning: 'to drink water' },
  { kana: 'ん', reading: 'n', word: 'ほん', wordReading: 'hon', meaning: 'book' },
] as const

export const passMark = 70
export const assessmentItems = [vowels[2], vowels[0], vowels[4], vowels[1], vowels[3]] as const
export const lessons = {
  'hiragana-vowels': { title: 'Hiragana vowels', label: 'vowels', cards: vowels, assessment: assessmentItems },
  'hiragana-k-row': { title: 'Hiragana K-row', label: 'K-row', cards: kRow, assessment: [kRow[3], kRow[1], kRow[4], kRow[0], kRow[2]] },
  'hiragana-s-row': { title: 'Hiragana S-row', label: 'S-row', cards: sRow, assessment: [sRow[1], sRow[4], sRow[0], sRow[3], sRow[2]] },
  'hiragana-t-row': { title: 'Hiragana T-row', label: 'T-row', cards: tRow, assessment: [tRow[2], tRow[0], tRow[3], tRow[4], tRow[1]] },
  'hiragana-n-row': { title: 'Hiragana N-row', label: 'N-row', cards: nRow, assessment: [nRow[3], nRow[1], nRow[4], nRow[2], nRow[0]] },
  'hiragana-h-row': { title: 'Hiragana H-row', label: 'H-row', cards: hRow, assessment: [hRow[2], hRow[4], hRow[1], hRow[0], hRow[3]] },
  'hiragana-m-row': { title: 'Hiragana M-row', label: 'M-row', cards: mRow, assessment: [mRow[4], mRow[2], mRow[0], mRow[3], mRow[1]] },
  'hiragana-y-row': { title: 'Hiragana Y-row', label: 'Y-row', cards: yRow, assessment: [yRow[1], yRow[2], yRow[0]] },
  'hiragana-r-row': { title: 'Hiragana R-row', label: 'R-row', cards: rRow, assessment: [rRow[3], rRow[0], rRow[4], rRow[1], rRow[2]] },
  'hiragana-final-kana': { title: 'Hiragana わ, を, and ん', label: 'final kana', cards: finalKana, assessment: [finalKana[2], finalKana[0], finalKana[1]] },
  'hiragana-g-row': { title: 'Hiragana dakuten · G-row', label: 'Dakuten · G-row', cards: modifiedKanaRows.g, assessment: modifiedKanaRows.g },
  'hiragana-z-row': { title: 'Hiragana dakuten · Z-row', label: 'Dakuten · Z-row', cards: modifiedKanaRows.z, assessment: modifiedKanaRows.z },
  'hiragana-d-row': { title: 'Hiragana dakuten · D-row', label: 'Dakuten · D-row', cards: modifiedKanaRows.d, assessment: modifiedKanaRows.d },
  'hiragana-b-row': { title: 'Hiragana dakuten · B-row', label: 'Dakuten · B-row', cards: modifiedKanaRows.b, assessment: modifiedKanaRows.b },
  'hiragana-p-row': { title: 'Hiragana handakuten · P-row', label: 'Handakuten · P-row', cards: modifiedKanaRows.p, assessment: modifiedKanaRows.p },
  'hiragana-yoon-basics': { title: 'Hiragana small ゃ・ゅ・ょ', label: 'Small kana · K and S', cards: yoonBasics, assessment: yoonBasics },
  'hiragana-yoon-more': { title: 'Hiragana small kana · Ch and J', label: 'Small kana · Ch and J', cards: yoonMore, assessment: yoonMore },
  'hiragana-small-tsu': { title: 'Hiragana small っ', label: 'Small tsu', cards: rhythmLessons['hiragana-small-tsu'].hiragana, assessment: rhythmLessons['hiragana-small-tsu'].hiragana },
  'hiragana-long-vowels': { title: 'Hiragana long vowels', label: 'Long vowels', cards: rhythmLessons['hiragana-long-vowels'].hiragana, assessment: rhythmLessons['hiragana-long-vowels'].hiragana },
} as const
export type LessonId = keyof typeof lessons
export const basicLessonIds = ['hiragana-vowels', 'hiragana-k-row', 'hiragana-s-row', 'hiragana-t-row', 'hiragana-n-row', 'hiragana-h-row', 'hiragana-m-row', 'hiragana-y-row', 'hiragana-r-row', 'hiragana-final-kana'] as const
export const lessonIds = [...basicLessonIds, 'hiragana-g-row', 'hiragana-z-row', 'hiragana-d-row', 'hiragana-b-row', 'hiragana-p-row', 'hiragana-yoon-basics', 'hiragana-yoon-more', 'hiragana-small-tsu', 'hiragana-long-vowels'] as const
export const courseKanaCount = lessonIds.reduce((total, id) => total + lessons[id].cards.length, 0)

export function previousLesson(lesson: LessonId): LessonId | undefined {
  return lessonIds[lessonIds.indexOf(lesson) - 1]
}

export function nextLesson(lesson: LessonId): LessonId | undefined {
  return lessonIds[lessonIds.indexOf(lesson) + 1]
}

export function isLessonUnlocked(lesson: LessonId, progress: Partial<Record<LessonId, { completed: boolean }>>) {
  const prerequisite = previousLesson(lesson)
  return prerequisite === undefined || progress[prerequisite]?.completed === true
}

export function scoreAssessment(answers: readonly string[], lesson: LessonId = 'hiragana-vowels') {
  const questions = lessons[lesson].assessment
  if (answers.length !== questions.length) return null

  const correct = questions.filter((item, index) => item.reading === answers[index]).length
  const percentage = (correct / questions.length) * 100
  return { correct, total: questions.length, percentage, passed: percentage >= passMark }
}

export type AssessmentResult = NonNullable<ReturnType<typeof scoreAssessment>>
