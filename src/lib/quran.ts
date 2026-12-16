import { SURAHS } from '../data/surahs.ts'

export type Verse = {
  surah: number
  surahName: string
  ayah: number
  arabic: string
  translation: string
}

export const TOTAL_VERSES = SURAHS.reduce((sum, s) => sum + s.count, 0)

type SurahRows = [string, string][]
const cache = new Map<number, Promise<SurahRows>>()

function loadSurah(n: number): Promise<SurahRows> {
  let p = cache.get(n)
  if (!p) {
    p = fetch(`/data/${n}.json`).then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      return r.json() as Promise<SurahRows>
    })
    // drop failed fetches so retry works
    p.catch(() => cache.delete(n))
    cache.set(n, p)
  }
  return p
}

export function locate(globalIndex: number) {
  let rest = ((globalIndex % TOTAL_VERSES) + TOTAL_VERSES) % TOTAL_VERSES
  for (const s of SURAHS) {
    if (rest < s.count) return { surah: s.n, name: s.name, ayah: rest + 1 }
    rest -= s.count
  }
  throw new Error('index out of range')
}

export function pickDeck(
  read: number[],
  count = 10,
  rng: () => number = Math.random,
): number[] {
  const seen = new Set(read)
  const pool: number[] = []
  for (let i = 0; i < TOTAL_VERSES; i++) if (!seen.has(i)) pool.push(i)
  // once every verse has been read, allow repeats
  if (pool.length < count) {
    const extra = new Set(pool)
    for (let i = 0; i < TOTAL_VERSES && pool.length < count; i++) {
      if (!extra.has(i)) {
        pool.push(i)
        extra.add(i)
      }
    }
  }
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, count)
}

export type SurahGroup = { surah: number; name: string; total: number; ayahs: number[] }

export function groupBySurah(read: number[]): SurahGroup[] {
  const groups = new Map<number, SurahGroup>()
  for (const index of read) {
    const r = locate(index)
    let g = groups.get(r.surah)
    if (!g) {
      g = { surah: r.surah, name: r.name, total: SURAHS[r.surah - 1].count, ayahs: [] }
      groups.set(r.surah, g)
    }
    g.ayahs.push(r.ayah)
  }
  return [...groups.values()].sort((a, b) => a.surah - b.surah)
}

export async function getDeckByRefs(refs: number[]): Promise<Verse[]> {
  const located = refs.map(locate)
  const surahIds = [...new Set(located.map((r) => r.surah))]
  const data = new Map<number, SurahRows>()
  await Promise.all(
    surahIds.map(async (id) => data.set(id, await loadSurah(id))),
  )
  return located.map((r) => {
    const row = data.get(r.surah)![r.ayah - 1]
    if (!row) throw new Error('missing verse')
    return {
      surah: r.surah,
      surahName: r.name,
      ayah: r.ayah,
      arabic: row[0],
      translation: row[1],
    }
  })
}
