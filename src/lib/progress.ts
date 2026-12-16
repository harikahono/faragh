import { pickDeck } from './quran.ts'

export const DECK_SIZE = 10

export type Progress = {
  day: string // local date of the current deck
  done: number // how many of today's 10 verses are marked done (0..10)
  deck: number[] // global indices of this night's verses, stable across reload
  read: number[] // all verse indices ever read
  streak: number
  lastDay: string | null // last day a deck was completed
  totalDays: number
}

const KEY = 'faragh.v2'
const OLD_KEY = 'faragh.v1'

function pad(n: number) {
  return String(n).padStart(2, '0')
}

export function dateStr(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function parseDate(s: string) {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

function daysBetween(a: string, b: string) {
  return Math.round((parseDate(b).getTime() - parseDate(a).getTime()) / 86_400_000)
}

function indices(values: unknown, total: number): number[] {
  if (!Array.isArray(values)) return []
  return [...new Set(values.filter((v): v is number =>
    typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < total,
  ))]
}

export function emptyProgress(day = dateStr(), rng: () => number = Math.random): Progress {
  return {
    day,
    done: 0,
    deck: pickDeck([], DECK_SIZE, rng),
    read: [],
    streak: 0,
    lastDay: null,
    totalDays: 0,
  }
}

function sanitize(obj: Record<string, unknown>, total: number, today: string): Progress {
  return {
    day: typeof obj.day === 'string' ? obj.day : today,
    done: typeof obj.done === 'number' ? Math.max(0, Math.min(DECK_SIZE, obj.done)) : 0,
    deck: indices(obj.deck, total),
    read: indices(obj.read, total),
    streak: typeof obj.streak === 'number' ? obj.streak : 0,
    lastDay: typeof obj.lastDay === 'string' ? obj.lastDay : null,
    totalDays: typeof obj.totalDays === 'number' ? obj.totalDays : 0,
  }
}

function migrate(old: Record<string, unknown>, total: number, today: string, rng: () => number): Progress {
  // v1 read sequentially from index 0, so the first totalDays*10 verses were read
  const readTotal = typeof old.totalDays === 'number' ? old.totalDays * DECK_SIZE : 0
  const read = Array.from({ length: Math.min(readTotal, total) }, (_, i) => i)
  return {
    ...emptyProgress(today, rng),
    deck: pickDeck(read, DECK_SIZE, rng),
    read,
    streak: typeof old.streak === 'number' ? old.streak : 0,
    lastDay: typeof old.lastDay === 'string' ? old.lastDay : null,
    totalDays: typeof old.totalDays === 'number' ? old.totalDays : 0,
  }
}

function readLegacy(total: number, today: string, rng: () => number): Progress {
  try {
    const raw = localStorage.getItem(OLD_KEY)
    if (raw) return migrate(JSON.parse(raw) as Record<string, unknown>, total, today, rng)
  } catch {
    // unreadable legacy record: start clean
  }
  return emptyProgress(today, rng)
}

export function rollDay(p: Progress, rng: () => number = Math.random): Progress {
  const today = dateStr()
  if (p.day === today) return p
  // new day: yesterday's half-read deck is discarded, fresh unread verses are rolled
  return { ...p, day: today, done: 0, deck: pickDeck(p.read, DECK_SIZE, rng) }
}

function repair(p: Progress, rng: () => number): Progress {
  p = rollDay(p, rng)
  // a fresh deck must be unread; read verses in the already-done prefix are expected
  if (p.deck.length !== DECK_SIZE || p.deck.some((v, i) => i >= p.done && p.read.includes(v))) {
    p = { ...p, deck: pickDeck(p.read, DECK_SIZE, rng) }
  }
  return p
}

export function loadProgress(totalVerses: number, rng: () => number = Math.random): Progress {
  const today = dateStr()
  let p: Progress
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) p = sanitize(JSON.parse(raw) as Record<string, unknown>, totalVerses, today)
    else p = readLegacy(totalVerses, today, rng)
  } catch {
    // corrupt v2: the legacy record may still be readable
    p = readLegacy(totalVerses, today, rng)
  }
  return repair(p, rng)
}

export function importProgress(text: string, totalVerses: number, rng: () => number = Math.random): Progress | null {
  try {
    const p = sanitize(JSON.parse(text) as Record<string, unknown>, totalVerses, dateStr())
    // a Faragh backup always carries either read verses or finished nights
    if (p.read.length === 0 && p.totalDays === 0) return null
    return repair(p, rng)
  } catch {
    return null
  }
}

export function saveProgress(p: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p))
  } catch {
    // storage full or blocked: progress simply won't persist
  }
}

export function advanceProgress(p: Progress, rng: () => number = Math.random): Progress {
  const index = p.deck[p.done]
  if (index === undefined) return p
  const read = p.read.includes(index) ? p.read : [...p.read, index]
  const done = p.done + 1
  if (done < DECK_SIZE) return { ...p, done, read }
  const gap = p.lastDay ? daysBetween(p.lastDay, p.day) : Infinity
  // one rest day is forgiven; longer gaps reset the streak
  const streak = gap <= 2 ? p.streak + 1 : 1
  return {
    ...p,
    deck: pickDeck(read, DECK_SIZE, rng),
    read,
    done: 0,
    streak,
    lastDay: p.day,
    totalDays: p.totalDays + 1,
  }
}

export function exportProgress(p: Progress) {
  const blob = new Blob([JSON.stringify(p)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `faragh-${dateStr()}.json`
  a.click()
  URL.revokeObjectURL(url)
}
