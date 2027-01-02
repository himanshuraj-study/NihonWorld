import { grammar, passedGrammar, type GrammarAttempt } from './grammar.ts'
import { reviewSchedule, type Review } from './grammarReview.ts'
import { kanjiLessons } from './kanjiCourse.ts'
import type { LibraryScreen } from './LearningLibrary.tsx'
import { dialogues } from './listening.ts'
import { listeningPlan, type ListeningRow } from './listeningState.ts'
import type { ReadingState } from './readingState.ts'
import { localDay } from './rewards.ts'
import type { KanjiSave, KatakanaSave } from './scriptProgress.ts'
import { stories } from './stories.ts'
import { lessonIds, lessons, passMark, type LessonId } from './vowels.ts'

// Missing results indicate a failed read. A null script save is a successful read with no attempts.
export type PathData = {
  katakana?: KatakanaSave | null
  kanji?: KanjiSave | null
  grammar?: GrammarAttempt[]
  reviews?: Review[]
  reading?: ReadingState[]
  listening?: ListeningRow[]
}
export type Destination = LibraryScreen | 'hiragana' | 'review'
type Path = {
  name: string; symbol: string; total: number; done?: number
  title: string; target: Destination; resume?: boolean; due?: number; accountOnly?: boolean
}

export function learningOverview(data: PathData, member: boolean, current: LessonId, passed: number,
  kanaDue: number, now = Date.now()) {
  const today = localDay(now)
  const { katakana, kanji, grammar: attempts, reviews, reading, listening } = data
  const kRow = katakana?.row_id
  const kResume = !!(kRow && lessons[kRow] && katakana.answers && katakana.answers.length < lessons[kRow].cards.length)
  const kNext = lessonIds.find(id => (katakana?.best_scores[id] ?? 0) < passMark)
  const row = kResume ? kRow : kNext ?? lessonIds[0]
  const unit = kanjiLessons.findIndex(l => l.id === kanji?.lesson_id)
  const inQuiz = unit >= 0 && !!kanji && kanji.question_ids.length > kanji.answers.length
  const nextUnit = kanjiLessons.findIndex(l => (kanji?.best_scores[l.id] ?? 0) < passMark)
  const index = inQuiz ? unit : Math.max(0, nextUnit)
  const grammarCount = attempts && passedGrammar(attempts).length
  const grammarDue = attempts && reviews ? reviewSchedule(attempts, reviews).filter(r => r.due <= today).length : 0
  const topic = grammar[grammarCount ?? 0] ?? grammar[0]
  const partial = reading?.find(r => r.answers.length > 0 && r.answers.length < 4)
  const story = stories.find(s => s.id === partial?.story) ??
    stories.find(s => !reading?.some(r => r.story === s.id && r.best >= 0)) ?? stories[0]
  const plan = listeningPlan(listening ?? [], new Date(now).toISOString().slice(0,10))
  const scene = plan.first ?? dialogues.find(d => d.id === plan.resume) ??
    dialogues.find(d => !listening?.some(r => r.scene === d.id && r.best >= 0)) ?? dialogues[0]
  const paths: Path[] = [
    { name: 'Hiragana', symbol: 'あ', done: passed, total: lessonIds.length, title: lessons[current].title,
      target: kanaDue ? 'review' : 'hiragana', due: kanaDue },
    { name: 'Katakana', symbol: 'ア', total: lessonIds.length, accountOnly: !member,
      done: katakana === undefined ? undefined : lessonIds.filter(id => (katakana?.best_scores[id] ?? 0) >= passMark).length,
      title: 'Katakana ' + lessons[row].label, resume: kResume,
      target: { view: 'katakana', katakana: { rowId: row, quiz: kResume } } },
    { name: 'Kanji', symbol: '山', total: kanjiLessons.length, accountOnly: !member,
      done: kanji === undefined ? undefined : kanjiLessons.filter(l => (kanji?.best_scores[l.id] ?? 0) >= passMark).length,
      title: kanjiLessons[index].title, resume: inQuiz,
      target: { view: 'kanji', kanji: { index, practice: inQuiz } } },
    { name: 'Grammar', symbol: '文', total: grammar.length, done: grammarCount, due: grammarDue,
      title: topic.title, target: { view: 'grammar', grammarId: grammarDue ? 'review' : topic.id } },
    { name: 'Reading', symbol: '読', total: stories.length, done: reading?.filter(r => r.best >= 0).length,
      title: story.title, resume: !!partial, target: { view: 'reading', storyId: story.id } },
    { name: 'Listening', symbol: '聞', total: dialogues.length, accountOnly: !member,
      done: listening?.filter(r => r.best >= 0).length, due: plan.count, resume: !!plan.resume,
      title: scene.title, target: plan.first ? { view: 'listening', listeningReview: true } :
        { view: 'listening', dialogueId: scene.id } },
  ]
  const unfinished = paths.filter(p => p.done !== undefined && p.done < p.total)
  const pick = paths.find(p => p.due) ?? paths.find(p => p.resume) ??
    (passed === 0 ? paths[0] : unfinished.length ? unfinished[today % unfinished.length] : undefined)
  return { paths, pick }
}
