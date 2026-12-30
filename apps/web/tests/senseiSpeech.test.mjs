import { test } from 'node:test'
import assert from 'node:assert/strict'
import { japaneseSpeech } from '../src/senseiSpeech.ts'

test('read Japanese in order, skipping English, markdown and romanization', () => {
  assert.equal(japaneseSpeech('Use **は** (wa). Example: 私は学生です。 (Watashi wa gakusei desu.)'), 'は。 私は学生です。')
  assert.equal(japaneseSpeech('駅はどこですか？\nCoffee: コーヒー！'), '駅はどこですか？ コーヒー！')
  assert.equal(japaneseSpeech('あ・い・う・え・おです。ゆっくり。'), 'あ・い・う・え・おです。 ゆっくり。')
})

test('retain numbers, normalize dakuten, ignore non-Japanese replies', () => {
  assert.equal(japaneseSpeech('At 3pm: ３時にか\u3099っこうへ。'), '３時にがっこうへ。')
  for (const answer of ['', '123. **Try again!**', '... ！？']) assert.equal(japaneseSpeech(answer), '')
})
