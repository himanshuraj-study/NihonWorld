import { test } from 'node:test'
import assert from 'node:assert/strict'
import { conversations } from '../src/conversations.ts'
import { japaneseSpeech } from '../src/senseiSpeech.ts'

for (const scene of conversations) {
  test(scene.id + ' has complete three-turn paths and actionable retries', () => {
    const visited = new Set()
    function walk(id, depth) {
      assert.ok(depth <= 3)
      const turn = scene.turns[id]
      assert.ok(turn, id)
      visited.add(id)
      for (const line of [turn, ...turn.replies]) {
        assert.ok(line.reading && line.meaning && japaneseSpeech(line.ja))
      }
      if (!turn.replies.length) {
        assert.equal(depth, 3)
        return 1
      }
      assert.equal(new Set(turn.replies.map(item => item.ja)).size, 3)
      assert.equal(turn.replies.filter(item => item.next === null).length, 1)
      assert.ok(turn.replies.every(item => item.tip))
      return turn.replies.reduce((count, item) =>
        item.next ? count + walk(item.next, depth + 1) : count, 0)
    }
    assert.equal(walk('start', 0), 8)
    assert.deepEqual(visited, new Set(Object.keys(scene.turns)))
  })
}
