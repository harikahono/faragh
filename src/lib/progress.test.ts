import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  advanceProgress,
  dateStr,
  DECK_SIZE,
  importProgress,
  loadProgress,
  rollDay,
  saveProgress,
  type Progress,
} from './progress.ts'
import { pickDeck, TOTAL_VERSES } from './quran.ts'

const store = new Map<string, string>()
globalThis.localStorage = {
  getItem: (key: string) => store.get(key) ?? null,
  setItem: (key: string, value: string) => void store.set(key, value),
  removeItem: (key: string) => void store.delete(key),
  clear: () => store.clear(),
  key: () => null,
  length: 0,
} as Storage

const TOTAL = TOTAL_VERSES
const rng = () => 0.42
const base = (): Progress => ({
  day: '2026-12-16',
  done: 0,
  deck: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  read: [],
  streak: 0,
  lastDay: null,
  totalDays: 0,
})

function finish(p: Progress): Progress {
  for (let i = 0; i < DECK_SIZE; i++) p = advanceProgress(p, rng)
  return p
}

test('first completion starts streak, records read verses, rolls a fresh deck', () => {
  const p = finish(base())
  assert.equal(p.streak, 1)
  assert.equal(p.totalDays, 1)
  assert.equal(p.lastDay, '2026-12-16')
  assert.deepEqual(p.read, base().deck)
  assert.equal(p.deck.length, DECK_SIZE)
  assert.equal(p.deck.some((v) => p.read.includes(v)), false)
})

test('verses are recorded as they are read, even mid-deck', () => {
  const p = advanceProgress(advanceProgress(base(), rng), rng)
  assert.equal(p.done, 2)
  assert.deepEqual(p.read, [0, 1])
})

test('next day continues streak; one rest day is forgiven', () => {
  const next = finish({ ...base(), day: '2026-12-17', streak: 1, lastDay: '2026-12-16' })
  assert.equal(next.streak, 2)
  const afterRest = finish({ ...base(), day: '2026-12-19', streak: 2, lastDay: '2026-12-17' })
  assert.equal(afterRest.streak, 3)
})

test('two missed days reset streak', () => {
  const p = finish({ ...base(), day: '2026-12-20', streak: 3, lastDay: '2026-12-17' })
  assert.equal(p.streak, 1)
})

test('pickDeck only returns unread verses, unique', () => {
  const read = Array.from({ length: 100 }, (_, i) => i)
  const deck = pickDeck(read, 10, rng)
  assert.equal(deck.length, 10)
  assert.equal(new Set(deck).size, 10)
  assert.equal(deck.some((v) => read.includes(v)), false)
})

test('pickDeck allows repeats once every verse has been read', () => {
  const read = Array.from({ length: TOTAL }, (_, i) => i)
  const deck = pickDeck(read, 10, rng)
  assert.equal(deck.length, 10)
  assert.equal(new Set(deck).size, 10)
})

test('loadProgress keeps the same-day deck, drops a stale night', () => {
  store.clear()
  const today = dateStr()
  const deck = Array.from({ length: DECK_SIZE }, (_, i) => 100 + i)
  saveProgress({ ...base(), day: today, done: 5, deck, read: deck.slice(0, 5) })
  const same = loadProgress(TOTAL, rng)
  assert.deepEqual(same.deck, deck)
  assert.equal(same.done, 5)

  saveProgress({ ...base(), day: '2020-01-01', done: 3, deck, read: deck.slice(0, 3) })
  const next = loadProgress(TOTAL, rng)
  assert.equal(next.day, today)
  assert.equal(next.done, 0)
  assert.equal(next.deck.length, DECK_SIZE)
  assert.equal(next.deck.some((v) => deck.slice(0, 3).includes(v)), false)
})

test('rollDay keeps same-day progress and rolls a fresh deck on a new day', () => {
  const today = dateStr()
  const same = { ...base(), day: today, done: 4, read: [0, 1, 2, 3] }
  assert.equal(rollDay(same, rng), same)

  const next = rollDay({ ...same, day: '2020-01-01' }, rng)
  assert.equal(next.day, today)
  assert.equal(next.done, 0)
  assert.deepEqual(next.read, [0, 1, 2, 3])
  assert.equal(next.deck.length, DECK_SIZE)
  assert.equal(next.deck.some((v) => next.read.includes(v)), false)
})

test('loadProgress migrates faragh.v1 and keeps streak', () => {
  store.clear()
  store.set('faragh.v1', JSON.stringify({ streak: 2, lastDay: '2026-12-16', totalDays: 2 }))
  const p = loadProgress(TOTAL, rng)
  assert.equal(p.read.length, 20)
  assert.equal(p.streak, 2)
  assert.equal(p.totalDays, 2)
})

test('loadProgress falls back to faragh.v1 when v2 is corrupt', () => {
  store.clear()
  store.set('faragh.v1', JSON.stringify({ streak: 2, lastDay: '2026-12-16', totalDays: 2 }))
  store.set('faragh.v2', '{not json')
  const p = loadProgress(TOTAL, rng)
  assert.equal(p.read.length, 20)
  assert.equal(p.streak, 2)
})

test('importProgress rejects bad or empty backups and restores a real one', () => {
  assert.equal(importProgress('not json', TOTAL, rng), null)
  assert.equal(importProgress('{}', TOTAL, rng), null)
  const restored = importProgress(
    JSON.stringify({ ...base(), read: [5, 6], totalDays: 1, streak: 1 }),
    TOTAL,
    rng,
  )
  assert.ok(restored)
  assert.deepEqual(restored.read, [5, 6])
  assert.equal(restored.streak, 1)
})
