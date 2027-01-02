import assert from 'node:assert/strict'
import test from 'node:test'
import { learningOverview } from '../src/learningOverview.ts'
import { lessonIds } from '../src/vowels.ts'
import { grammar } from '../src/grammar.ts'
import { kanjiLessons } from '../src/kanjiCourse.ts'
import { stories } from '../src/stories.ts'
import { dialogues } from '../src/listening.ts'

const empty = { grammar: [], reviews: [], reading: [], listening: [], katakana: null, kanji: null }
const build = (data, passed = 1, due = 0) =>
  learningOverview({ ...empty, ...data }, true, lessonIds[passed] ?? lessonIds[0], passed, due)

test('guests see saved browser work and no invented scores for account-only paths', () => {
  const { paths, pick } = learningOverview({ grammar: [], reading: [], reviews: [] }, false, lessonIds[0], 0, 0)
  assert.equal(pick.target, 'hiragana')
  assert.deepEqual(paths.filter(p => p.accountOnly).map(p => p.name), ['Katakana','Kanji','Listening'])
  assert.deepEqual(paths.map(p => p.done), [0,undefined,undefined,0,0,undefined])
})

test('partial loads keep available scores, including completed zero-score reading and listening rounds', () => {
  const { paths, pick } = build({ kanji: undefined, grammar: undefined,
    reading: [{story:'breakfast',answers:'0120',best:0},{story:'umbrella',answers:'10',best:-1}],
    listening: [{scene:'bus',answers:'',best:0,reviews:{}}] })
  assert.deepEqual(paths.map(p => p.done), [1,0,undefined,undefined,1,1])
  assert.equal(pick.target.storyId, 'umbrella')
})

test('due work precedes unfinished quizzes and routes directly to the review', () => {
  const data = {
    grammar: [{lesson: grammar[0].id, answers:'0000', activity_day:1}],
    listening: [{scene:'bus', answers:'1', best:-1, reviews:{0:{due:'2000-01-01'}}}],
  }
  assert.equal(build(data,1,2).pick.target, 'review')
  assert.equal(build(data).pick.target.grammarId, 'review')
  assert.deepEqual(build({listening:data.listening}).pick.target, {view:'listening',listeningReview:true})
  assert.equal(build({listening:[{...data.listening[0],reviews:{}}]}).pick.resume,true)
})

test('script scores use the pass mark and saved quizzes reopen at the right lesson', () => {
  const katakana = {row_id:lessonIds[2], answers:['sa'], best_scores:{[lessonIds[0]]:70,[lessonIds[1]]:69}}
  const kanji = {lesson_id:kanjiLessons[3].id,answers:['one'],question_ids:['a','b'],best_scores:{nature:100}}
  const { paths, pick } = build({katakana,kanji})
  assert.deepEqual(paths.slice(1,3).map(p => p.done),[1,1])
  assert.deepEqual(pick.target.katakana,{rowId:lessonIds[2],quiz:true})
  assert.deepEqual(build({kanji}).pick.target.kanji,{index:3,practice:true})
})

test('fully finished paths offer revision without inventing another lesson', () => {
  const best = ids => Object.fromEntries(ids.map(id => [id,100]))
  const { pick, paths } = build({
    katakana:{best_scores:best(lessonIds),answers:null,row_id:lessonIds[0]},
    kanji:{best_scores:best(kanjiLessons.map(l=>l.id)),answers:[],question_ids:[]},
    grammar:grammar.map(l=>({lesson:l.id,answers:l.quiz.map(q=>q.correct).join(''),activity_day:1})),
    reading:stories.map(s=>({story:s.id,best:4,answers:'0120'})),
    listening:dialogues.map(d=>({scene:d.id,best:3,answers:'',reviews:{}})),
  },lessonIds.length)
  assert.ok(paths.every(p => p.done === p.total))
  assert.equal(pick,undefined)
})
