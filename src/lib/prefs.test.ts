import { test } from 'node:test'
import assert from 'node:assert/strict'
import { loadPrefs, savePrefs } from './prefs.ts'

const store = new Map<string, string>()
globalThis.localStorage = {
  getItem: (key: string) => store.get(key) ?? null,
  setItem: (key: string, value: string) => void store.set(key, value),
  removeItem: (key: string) => void store.delete(key),
  clear: () => store.clear(),
  key: () => null,
  length: 0,
} as Storage

test('loadPrefs returns defaults when empty or corrupt', () => {
  store.clear()
  assert.deepEqual(loadPrefs(), { onboarded: false, anchor: null, installDismissed: false })
  store.set('faragh.prefs', '{broken')
  assert.deepEqual(loadPrefs(), { onboarded: false, anchor: null, installDismissed: false })
})

test('loadPrefs sanitizes unknown anchors and round-trips a valid record', () => {
  store.clear()
  store.set('faragh.prefs', JSON.stringify({ onboarded: true, anchor: 'malam', installDismissed: 1 }))
  assert.deepEqual(loadPrefs(), { onboarded: true, anchor: null, installDismissed: false })

  savePrefs({ onboarded: true, anchor: 'isya', installDismissed: true })
  assert.deepEqual(loadPrefs(), { onboarded: true, anchor: 'isya', installDismissed: true })
})
