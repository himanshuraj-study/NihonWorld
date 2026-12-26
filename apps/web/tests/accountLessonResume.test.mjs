import assert from 'node:assert/strict'
import { test } from 'node:test'
import { accountLessonTarget, loadLastAccountLesson, saveLastAccountLesson } from '../src/accountLessonResume.ts'
import { lessonIds } from '../src/vowels.ts'

const [vowels, kRow, sRow] = lessonIds

test('signed-in learners start at the next unlocked lesson and resume an unfinished lesson', () => {
  assert.deepEqual(accountLessonTarget({}), { id: vowels, resume: false })
  assert.deepEqual(accountLessonTarget({}, vowels), { id: vowels, resume: true })
  const progress = { [vowels]: { completed: true } }
  assert.deepEqual(accountLessonTarget(progress, vowels), { id: kRow, resume: false })
  assert.deepEqual(accountLessonTarget(progress, kRow), { id: kRow, resume: true })
  assert.deepEqual(accountLessonTarget(progress, sRow), { id: kRow, resume: false })
})

test('a completed course offers review', () => {
  const progress = Object.fromEntries(lessonIds.map(id => [id, { completed: true }]))
  assert.deepEqual(accountLessonTarget(progress, sRow), { id: vowels, resume: false })
})

test('the browser remembers each account separately and tolerates invalid or blocked storage', t => {
  const values = new Map()
  const originalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const storage = {
    getItem: key => values.get(key),
    setItem: (key, value) => values.set(key, value),
  }
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage })
  t.after(() => {
    if (originalStorage) Object.defineProperty(globalThis, 'localStorage', originalStorage)
    else delete globalThis.localStorage
  })
  saveLastAccountLesson('first', kRow)
  saveLastAccountLesson('second', vowels)
  assert.equal(loadLastAccountLesson('first'), kRow)
  assert.equal(loadLastAccountLesson('second'), vowels)
  assert.equal(loadLastAccountLesson('third'), undefined)

  values.set('nihonworld:account:last-lesson:first', 'removed-lesson')
  assert.equal(loadLastAccountLesson('first'), undefined)
  t.mock.method(storage, 'getItem', () => { throw new Error('blocked') })
  t.mock.method(storage, 'setItem', () => { throw new Error('blocked') })
  assert.equal(loadLastAccountLesson('first'), undefined)
  assert.doesNotThrow(() => saveLastAccountLesson('first', vowels))
})
