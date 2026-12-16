import { test } from 'node:test'
import assert from 'node:assert/strict'
import { completeDeck } from './progress.ts'
import { pickDeck, TOTAL_VERSES } from './quran.ts'

const TOTAL = TOTAL_VERSES
const rng = () => 0.42
const base = { day: '2026-12-16', done: 0, deck: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], read: [], streak: 0, lastDay: null, totalDays: 0 }

test('first completion starts streak, records read verses, rolls a fresh deck', () => {
  const p = completeDeck(base, rng)
  assert.equal(p.streak, 1)
  assert.equal(p.totalDays, 1)
  assert.equal(p.lastDay, '2026-12-16')
  assert.deepEqual(p.read, base.deck)
  assert.equal(p.deck.length, 10)
  assert.equal(p.deck.some((v) => p.read.includes(v)), false)
})

test('next day continues streak; one rest day is forgiven', () => {
  const next = completeDeck({ ...base, day: '2026-12-17', streak: 1, lastDay: '2026-12-16' }, rng)
  assert.equal(next.streak, 2)
  const afterRest = completeDeck({ ...base, day: '2026-12-19', streak: 2, lastDay: '2026-12-17' }, rng)
  assert.equal(afterRest.streak, 3)
})

test('two missed days reset streak', () => {
  const p = completeDeck({ ...base, day: '2026-12-20', streak: 3, lastDay: '2026-12-17' }, rng)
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
