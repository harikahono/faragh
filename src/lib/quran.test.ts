import { test } from 'node:test'
import assert from 'node:assert/strict'
import { groupBySurah, locate, TOTAL_VERSES } from './quran.ts'

test('locate maps global index to surah and ayah', () => {
  assert.deepEqual(locate(0), { surah: 1, name: 'Al-Faatiha', ayah: 1 })
  assert.deepEqual(locate(7), { surah: 2, name: 'Al-Baqara', ayah: 1 })
  assert.deepEqual(locate(293), { surah: 3, name: 'Aal-i-Imraan', ayah: 1 })
})

test('locate wraps around the whole Quran', () => {
  assert.equal(locate(TOTAL_VERSES).surah, 1)
})

test('groupBySurah groups read indices by surah with counts', () => {
  const groups = groupBySurah([0, 6, 7, 8])
  assert.equal(groups.length, 2)
  assert.equal(groups[0].surah, 1)
  assert.equal(groups[0].total, 7)
  assert.deepEqual(groups[0].ayahs.sort(), [1, 7])
  assert.equal(groups[1].surah, 2)
  assert.equal(groups[1].total, 286)
  assert.deepEqual(groups[1].ayahs.sort(), [1, 2])
})

test('groupBySurah returns empty for no read verses', () => {
  assert.deepEqual(groupBySurah([]), [])
})
