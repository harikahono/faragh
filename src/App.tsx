import { useCallback, useEffect, useState } from 'react'
import Onboarding from './Onboarding.tsx'
import Pasang, { type PromptEvent } from './Pasang.tsx'
import PWABadge from './PWABadge.tsx'
import Riwayat from './Riwayat.tsx'
import './App.css'
import { getDeckByRefs, TOTAL_VERSES, type Verse } from './lib/quran'
import {
  advanceProgress,
  DECK_SIZE,
  emptyProgress,
  loadProgress,
  rollDay,
  saveProgress,
  type Progress,
} from './lib/progress'
import { ANCHOR_HINT, loadPrefs, savePrefs, type Anchor } from './lib/prefs'

function App() {
  const [progress, setProgress] = useState<Progress>(() => loadProgress(TOTAL_VERSES))
  const [prefs, setPrefs] = useState(() => loadPrefs())
  const [deck, setDeck] = useState<Verse[] | null>(null)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [online, setOnline] = useState(() => navigator.onLine)
  const [view, setView] = useState<'baca' | 'riwayat'>('baca')
  const [installPrompt, setInstallPrompt] = useState<PromptEvent | null>(null)

  const doneToday = progress.lastDay === progress.day

  useEffect(() => {
    const sync = () => setOnline(navigator.onLine)
    window.addEventListener('online', sync)
    window.addEventListener('offline', sync)
    return () => {
      window.removeEventListener('online', sync)
      window.removeEventListener('offline', sync)
    }
  }, [])

  useEffect(() => {
    const capture = (e: Event) => {
      e.preventDefault()
      setInstallPrompt(e as PromptEvent)
    }
    window.addEventListener('beforeinstallprompt', capture)
    return () => window.removeEventListener('beforeinstallprompt', capture)
  }, [])

  useEffect(() => {
    const onPop = () => setView('baca')
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  useEffect(() => {
    // app left open past midnight: roll the deck when the tab comes back
    const refresh = () => {
      if (document.visibilityState === 'visible') setProgress((p) => rollDay(p))
    }
    document.addEventListener('visibilitychange', refresh)
    return () => document.removeEventListener('visibilitychange', refresh)
  }, [])

  useEffect(() => {
    saveProgress(progress)
  }, [progress])

  useEffect(() => {
    savePrefs(prefs)
  }, [prefs])

  useEffect(() => {
    if (doneToday) return
    let alive = true
    setError(false)
    setDeck(null)
    getDeckByRefs(progress.deck)
      .then((d) => alive && setDeck(d))
      .catch(() => alive && setError(true))
    return () => {
      alive = false
    }
  }, [progress.deck, doneToday, attempt])

  const advance = useCallback(() => {
    if (!deck) return
    setProgress(advanceProgress)
  }, [deck])

  const openRiwayat = useCallback(() => {
    history.pushState({ riwayat: true }, '')
    setView('riwayat')
  }, [])

  const closeRiwayat = useCallback(() => {
    if (history.state?.riwayat) history.back()
    else setView('baca')
  }, [])

  const resetProgress = useCallback(() => {
    if (!window.confirm('Hapus semua progres bacaan? Tindakan ini tidak bisa dibatalkan.')) return
    setProgress(emptyProgress())
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (view === 'riwayat') {
        if (e.key === 'Escape') closeRiwayat()
        return
      }
      if (!prefs.onboarded || doneToday) return
      if (e.key === 'ArrowRight' || e.key === ' ') {
        if (e.key === ' ' && (e.target as HTMLElement | null)?.tagName === 'BUTTON') return
        e.preventDefault()
        advance()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [view, prefs.onboarded, doneToday, advance, closeRiwayat])

  function finishOnboarding(anchor: Anchor) {
    setPrefs((p) => ({ ...p, onboarded: true, anchor }))
  }

  if (!prefs.onboarded) {
    return <Onboarding onDone={finishOnboarding} />
  }

  if (view === 'riwayat') {
    return (
      <Riwayat
        progress={progress}
        anchor={prefs.anchor}
        onAnchor={(anchor) => setPrefs((p) => ({ ...p, anchor }))}
        onRestore={setProgress}
        onReset={resetProgress}
        onBack={closeRiwayat}
      />
    )
  }

  if (doneToday) {
    const hint = prefs.anchor ? ` ${ANCHOR_HINT[prefs.anchor]}` : ''
    return (
      <main className="app">
        <section className="done">
          <h1>Selesai untuk malam ini</h1>
          <p className="closing">
            {progress.streak} hari beruntun · {progress.totalDays} malam selesai
          </p>
          <p className="hint">Besok 10 ayat baru. Sampai jumpa{hint}.</p>
          <button className="primary" onClick={openRiwayat}>
            Lihat riwayat
          </button>
        </section>
        {!prefs.installDismissed && (
          <Pasang
            prompt={installPrompt}
            onDismiss={() => {
              setInstallPrompt(null)
              setPrefs((p) => ({ ...p, installDismissed: true }))
            }}
          />
        )}
        <PWABadge />
      </main>
    )
  }

  const verse = deck?.[progress.done]

  return (
    <main className="app">
      <header className="masthead">
        <span className="brand">Faragh</span>
        <span className="masthead-actions">
          {!online && <span className="offline-dot">Offline ·</span>}
          <span className="chip">
            {progress.streak > 0 ? `${progress.streak} hari beruntun` : 'Mulai malam ini'}
          </span>
          <button className="icon-button" onClick={openRiwayat} aria-label="Buka riwayat bacaan">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M3 4.5h14M3 10h14M3 15.5h9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </button>
        </span>
      </header>

      <div className="folio" role="group" aria-label="Progres bacaan hari ini">
        <span className="folio-label">
          {progress.totalDays === 0 && progress.done === 0 ? 'Malam pertama' : 'Malam ini'}
        </span>
        <ol className="tally" aria-hidden="true">
          {Array.from({ length: DECK_SIZE }, (_, i) => (
            <li key={i} className={i < progress.done ? 'is-done' : undefined} />
          ))}
        </ol>
        <span className="folio-count">
          {progress.done}/{DECK_SIZE}
        </span>
      </div>

      {progress.totalDays === 0 && progress.done === 0 && (
        <p className="intro">Sepuluh ayat pilihan, satu per layar. Tekan Lanjut untuk melanjutkan bacaan.</p>
      )}

      {error && (
        <section className="state" role="alert">
          <h2>{online ? 'Gagal memuat ayat' : 'Sedang tanpa koneksi'}</h2>
          <p>
            {online
              ? 'Data ayat belum bisa diambil. Coba lagi sebentar.'
              : 'Ayat yang belum tersimpan di perangkat belum bisa dibuka.'}
          </p>
          <button className="primary" onClick={() => setAttempt((a) => a + 1)}>
            Coba lagi
          </button>
        </section>
      )}

      {!error && !deck && (
        <section className="state" role="status">
          <p>Menyiapkan ayat…</p>
          <span className="state-mark" aria-hidden="true" />
        </section>
      )}

      {verse && !error && (
        <>
          <div className="verse-wrap" aria-live="polite" aria-atomic="true">
            <article className="verse" key={`${verse.surah}:${verse.ayah}`}>
              <p className="dateline">
                {verse.surahName} · ayat {verse.ayah}
              </p>
              <p className="arabic" lang="ar" dir="rtl">
                {verse.arabic}
              </p>
              <p className="translation">{verse.translation}</p>
            </article>
          </div>
          <button className="advance" onClick={advance}>
            <span>{progress.done + 1 < DECK_SIZE ? 'Lanjut' : 'Selesaikan 10 ayat'}</span>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </>
      )}

      <PWABadge />
    </main>
  )
}

export default App
