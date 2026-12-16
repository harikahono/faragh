import { SURAHS } from '../data/surahs'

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

function locate(globalIndex: number) {
  let rest = ((globalIndex % TOTAL_VERSES) + TOTAL_VERSES) % TOTAL_VERSES
  for (const s of SURAHS) {
    if (rest < s.count) return { surah: s.n, name: s.name, ayah: rest + 1, rows: s }
    rest -= s.count
  }
  throw new Error('index out of range')
}

export async function getDeck(start: number, count = 10): Promise<Verse[]> {
  const refs = Array.from({ length: count }, (_, i) => locate(start + i))
  const surahIds = [...new Set(refs.map((r) => r.surah))]
  const data = new Map<number, SurahRows>()
  await Promise.all(
    surahIds.map(async (id) => data.set(id, await loadSurah(id))),
  )
  return refs.map((r) => {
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
