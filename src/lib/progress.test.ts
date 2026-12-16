import { test } from 'node:test'
import assert from 'node:assert/strict'
import { completeDeck } from './progress.ts'

const base = { pos: 0, day: '2026-12-16', done: 0, streak: 0, lastDay: null, totalDays: 0 }
const TOTAL = 6236

test('first completion starts streak and advances position', () => {
  const p = completeDeck(base, TOTAL)
  assert.equal(p.streak, 1)
  assert.equal(p.pos, 10)
  assert.equal(p.totalDays, 1)
  assert.equal(p.lastDay, '2026-12-16')
})

test('next day continues streak; one rest day is forgiven', () => {
  const next = completeDeck({ ...base, pos: 10, day: '2026-12-17', streak: 1, lastDay: '2026-12-16' }, TOTAL)
  assert.equal(next.streak, 2)
  const afterRest = completeDeck({ ...base, pos: 20, day: '2026-12-19', streak: 2, lastDay: '2026-12-17' }, TOTAL)
  assert.equal(afterRest.streak, 3)
})

test('two missed days reset streak', () => {
  const p = completeDeck({ ...base, pos: 20, day: '2026-12-20', streak: 3, lastDay: '2026-12-17' }, TOTAL)
  assert.equal(p.streak, 1)
})

test('position wraps around the whole Quran', () => {
  const p = completeDeck({ ...base, pos: TOTAL - 5, day: '2026-12-16', lastDay: null }, TOTAL)
  assert.equal(p.pos, 5)
})
