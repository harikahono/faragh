export type Progress = {
  pos: number // global index of the first verse of the current deck
  day: string // local date of the current deck
  done: number // how many of today's 10 verses are marked done (0..10)
  streak: number
  lastDay: string | null // last day a deck was completed
  totalDays: number
}

const KEY = 'faragh.v1'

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

export function loadProgress(): Progress {
  const today = dateStr()
  const fallback: Progress = { pos: 0, day: today, done: 0, streak: 0, lastDay: null, totalDays: 0 }
  let p: Progress
  try {
    const raw = localStorage.getItem(KEY)
    p = raw ? { ...fallback, ...JSON.parse(raw) } : fallback
  } catch {
    p = fallback
  }
  if (p.day !== today) {
    // new day: yesterday's half-read deck is discarded, today starts from same position
    p = { ...p, day: today, done: 0 }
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

export function completeDeck(p: Progress, totalVerses: number): Progress {
  const gap = p.lastDay ? daysBetween(p.lastDay, p.day) : Infinity
  // one rest day is forgiven; longer gaps reset the streak
  const streak = gap <= 2 ? p.streak + 1 : 1
  return {
    ...p,
    pos: (p.pos + 10) % totalVerses,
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
