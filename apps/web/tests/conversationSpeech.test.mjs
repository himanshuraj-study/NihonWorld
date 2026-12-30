import test from 'node:test'
import assert from 'node:assert/strict'
import { conversations } from '../src/conversations.ts'
import { compareReply, readingOf } from '../src/conversationSpeech.ts'
import { recordReply } from '../src/replyRecorder.ts'

test('every selectable speaking target has a kana comparison', () => {
  for (const scene of conversations) for (const turn of Object.values(scene.turns)) {
    for (const reply of turn.replies.filter(item => item.next)) {
      const kana = readingOf(reply.ja)
      assert.match(kana, /^[ぁ-ゖー]+$/u, reply.ja)
      assert.ok(compareReply(reply.ja, kana).match)
    }
  }
})

test('compare variants and locate a missed pause, long vowel or extra ending', () => {
  assert.ok(compareReply('カレーをください。', 'かれーを下さい！').match)
  assert.ok(compareReply('一枚ください。', '１枚 下さい').match)
  assert.ok(compareReply('Ｍサイズでお願いします。', 'エムサイズでおねがいします').match)
  assert.equal(compareReply('一泊です', 'いぱくです').first, 1)
  assert.match(compareReply('ラーメン', 'らめん').tip, /vowel/)
  assert.match(compareReply('はい', 'はいです').tip, /extra/)
  assert.equal(compareReply('はい', ' 。 '), null)
})

test('recording releases microphone on stop, denial, cancellation and late permission', async t => {
  const original = Object.getOwnPropertyDescriptor(navigator, 'mediaDevices')
  const previous = globalThis.MediaRecorder
  t.after(() => {
    if (original) Object.defineProperty(navigator, 'mediaDevices', original)
    else delete navigator.mediaDevices
    if (previous) globalThis.MediaRecorder = previous
    else delete globalThis.MediaRecorder
  })
  let stops = 0
  const stream = { getTracks: () => [{ stop() { stops++ } }] }
  const media = { getUserMedia: async () => stream }
  Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: media })
  globalThis.MediaRecorder = class {
    start() { this.state = 'recording' }
    stop() {
      this.ondataavailable({ data: new Blob(['test']) })
      this.onstop()
    }
  }
  const results = []
  const start = () => recordReply(() => {}, clip => results.push(clip?.size))
  const first = start()
  await Promise.resolve()
  first.stop()
  assert.equal(stops, 1)
  assert.deepEqual(results, [4])
  const second = start()
  await Promise.resolve()
  second.cancel()
  assert.equal(stops, 2)
  start().cancel()
  await Promise.resolve()
  assert.equal(stops, 3)
  assert.deepEqual(results, [4])
  media.getUserMedia = async () => { throw new Error('denied') }
  start()
  await Promise.resolve()
  assert.deepEqual(results, [4, undefined])
})
