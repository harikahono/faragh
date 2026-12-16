import { pickDeck } from './quran.ts'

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
const DECK_SIZE = 10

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

function migrate(old: Record<string, unknown>, total: number): Progress {
  const readTotal = typeof old.totalDays === 'number' ? old.totalDays * DECK_SIZE : 0
  const read = Array.from({ length: Math.min(readTotal, total) }, (_, i) => i)
  return {
    day: typeof old.day === 'string' ? old.day : dateStr(),
    done: 0,
    deck: pickDeck(read, DECK_SIZE),
    read,
    streak: typeof old.streak === 'number' ? old.streak : 0,
    lastDay: typeof old.lastDay === 'string' ? old.lastDay : null,
    totalDays: typeof old.totalDays === 'number' ? old.totalDays : 0,
  }
}

export function loadProgress(totalVerses: number, rng: () => number = Math.random): Progress {
  const today = dateStr()
  let p: Progress
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const obj = JSON.parse(raw) as Record<string, unknown>
      p = {
        day: typeof obj.day === 'string' ? obj.day : today,
        done: typeof obj.done === 'number' ? Math.max(0, Math.min(DECK_SIZE, obj.done)) : 0,
        deck: indices(obj.deck, totalVerses),
        read: indices(obj.read, totalVerses),
        streak: typeof obj.streak === 'number' ? obj.streak : 0,
        lastDay: typeof obj.lastDay === 'string' ? obj.lastDay : null,
        totalDays: typeof obj.totalDays === 'number' ? obj.totalDays : 0,
      }
    } else {
      const legacy = localStorage.getItem(OLD_KEY)
      p = legacy ? migrate(JSON.parse(legacy) as Record<string, unknown>, totalVerses) : {
        day: today, done: 0, deck: pickDeck([], DECK_SIZE, rng), read: [],
        streak: 0, lastDay: null, totalDays: 0,
      }
    }
  } catch {
    p = { day: today, done: 0, deck: pickDeck([], DECK_SIZE, rng), read: [], streak: 0, lastDay: null, totalDays: 0 }
  }
  if (p.deck.length !== DECK_SIZE || p.deck.some((v) => p.read.includes(v))) {
    p = { ...p, deck: pickDeck(p.read, DECK_SIZE, rng) }
  }
  if (p.day !== today) {
    // new day: yesterday's half-read deck is discarded, fresh unread verses are rolled
    p = { ...p, day: today, done: 0, deck: pickDeck(p.read, DECK_SIZE, rng) }
  }
  return p
}

export function saveProgress(p: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p))
  } catch {
    // storage full or blocked: progress simply won't persist
  }
}

export function completeDeck(p: Progress, rng: () => number = Math.random): Progress {
  const gap = p.lastDay ? daysBetween(p.lastDay, p.day) : Infinity
  // one rest day is forgiven; longer gaps reset the streak
  const streak = gap <= 2 ? p.streak + 1 : 1
  const read = [...new Set([...p.read, ...p.deck])]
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

export function exportProgress() {
  const blob = new Blob([localStorage.getItem(KEY) ?? '{}'], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `faragh-${dateStr()}.json`
  a.click()
  URL.revokeObjectURL(url)
}
