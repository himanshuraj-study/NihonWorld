import { test } from 'node:test'
import assert from 'node:assert/strict'
import { centres, evaluateScores, levels, scoreSections } from '../src/jlpt.ts'

test('JLPT timed blocks and score groupings differ', () => {
  for (const [level, minutes, pass, cutoff] of [
    ['N5', [20,40,30], 80, [61,19]],
    ['N4', [25,55,35], 90, [71,19]],
    ['N3', [30,70,40], 95, [57,19,19]],
    ['N2', [105,50], 90, [52,19,19]],
    ['N1', [110,55], 100, [60,21,19]],
  ]) {
    assert.deepEqual(levels[level].minutes, minutes)
    assert.equal(levels[level].pass, pass)
    assert.equal(scoreSections(level).reduce((sum, {max}) => sum + max, 0), 180)
    const result = evaluateScores(level, cutoff.map(String))
    assert.equal(result.total, pass)
    assert.deepEqual(result.shortfalls, [])
    for (const [i, {min}] of scoreSections(level).entries()) {
      const failed = scoreSections(level).map(({max}, j) => String(i === j ? min - 1 : max))
      assert.equal(evaluateScores(level, failed).cefr, null)
    }
  }
})

test('invalid or incomplete marks are never treated as zero', () => {
  for (const bad of ['', ' ', '1.5', '1e2', '-1', '121', 'abc']) {
    assert.equal(evaluateScores('N4', [bad, '40']), null)
  }
  assert.equal(evaluateScores('N3', ['60','60']), null)
  assert.equal(evaluateScores('N5', ['60','30','20']), null)
  assert.equal(evaluateScores('N2', ['61','40','20']), null)
  assert.equal(evaluateScores('N5', ['0','0']).total, 0)
  assert.equal(evaluateScores('N5', ['60','19']).cefr, null)
})

test('CEFR references apply only to passing scores', () => {
  for (const [level, cutoff, before, after] of [['N3',104,'A2','B1'],['N2',112,'B1','B2'],['N1',142,'B2','C1']]) {
    assert.equal(evaluateScores(level, ['43','40', String(cutoff - 84)]).cefr, before)
    assert.equal(evaluateScores(level, ['43','40', String(cutoff - 83)]).cefr, after)
  }
  assert.equal(evaluateScores('N4',['120','18']).cefr, null)
})

test('India hosts have dated sources and fees for every level or an explicit gap', () => {
  assert.equal(new Set(centres.map(c => c.city)).size, 8)
  for (const c of centres) {
    assert.match(c.period, /2026/)
    assert.equal(new URL(c.url).protocol, 'https:')
    if (c.city === 'Santiniketan') {
      assert.equal(c.fees, undefined)
      assert.ok(c.julyOnly)
    } else for (const key of Object.keys(levels)) assert.ok(c.fees[key] > 0)
  }
  assert.equal(centres.find(c => c.city === 'Chennai').fees.N5, 2207)
  assert.equal(centres.find(c => c.city === 'Mumbai').fees.N2, 2729)
})
