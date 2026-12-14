import assert from 'node:assert/strict'
import { test } from 'node:test'
import { closeDemoSession, openDemoSession, readDemoSession } from '../src/demoAccounts.ts'

test('demo profiles can sign in again after sign-out and reject invalid nicknames', () => {
  const stored = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: key => stored.get(key) ?? null,
      setItem: (key, value) => stored.set(key, value),
      removeItem: key => stored.delete(key),
    },
  })
  try {
    assert.equal(readDemoSession(), null)
    assert.throws(() => openDemoSession('name@example.com', true), /nickname/)
    assert.throws(() => openDemoSession('fuji', false), /No demo profile/)
    assert.equal(openDemoSession('Fuji', true), 'fuji')
    assert.equal(readDemoSession(), 'fuji')
    assert.throws(() => openDemoSession('fuji', true), /already exists/)
    closeDemoSession()
    assert.equal(readDemoSession(), null)
    assert.equal(openDemoSession('fuji', false), 'fuji')
    assert.equal(openDemoSession('sakura', false), 'sakura')
  } finally {
    delete globalThis.localStorage
  }
})
