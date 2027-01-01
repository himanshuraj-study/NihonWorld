import { test } from 'node:test'
import assert from 'node:assert/strict'
import { villageLight } from '../src/villageLight.ts'

test('village lighting changes at each local boundary and wraps through midnight', () => {
  assert.deepEqual([0,4,5,7,8,16,17,19,20,23].map(villageLight),
    ['Night','Night','Dawn','Dawn','Day','Day','Dusk','Dusk','Night','Night'])
})
