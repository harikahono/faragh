export type Anchor = 'isya' | 'tidur' | 'pagi' | null

export type Prefs = {
  onboarded: boolean
  anchor: Anchor
  installDismissed: boolean
}

const KEY = 'faragh.prefs'
const ANCHORS = new Set(['isya', 'tidur', 'pagi'])

export const ANCHOR_OPTIONS: { value: Exclude<Anchor, null>; label: string }[] = [
  { value: 'isya', label: 'Setelah Isya' },
  { value: 'tidur', label: 'Sebelum tidur' },
  { value: 'pagi', label: 'Pagi' },
]

export const ANCHOR_HINT: Record<string, string> = {
  isya: 'besok setelah Isya',
  tidur: 'besok sebelum tidur',
  pagi: 'besok pagi',
}

function empty(): Prefs {
  return { onboarded: false, anchor: null, installDismissed: false }
}

export function loadPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return empty()
    const o = JSON.parse(raw) as Record<string, unknown>
    return {
      onboarded: o.onboarded === true,
      anchor: typeof o.anchor === 'string' && ANCHORS.has(o.anchor) ? (o.anchor as Anchor) : null,
      installDismissed: o.installDismissed === true,
    }
  } catch {
    return empty()
  }
}

export function savePrefs(p: Prefs) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p))
  } catch {
    // storage full or blocked: preference simply won't persist
  }
}
