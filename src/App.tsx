import { useCallback, useEffect, useState } from 'react'
import PWABadge from './PWABadge.tsx'
import Riwayat from './Riwayat.tsx'
import './App.css'
import { getDeckByRefs, TOTAL_VERSES, type Verse } from './lib/quran'
import {
  completeDeck,
  exportProgress,
  loadProgress,
  saveProgress,
  type Progress,
} from './lib/progress'

const DECK_SIZE = 10

function App() {
  const [progress, setProgress] = useState<Progress>(() => loadProgress(TOTAL_VERSES))
  const [deck, setDeck] = useState<Verse[] | null>(null)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [online, setOnline] = useState(() => navigator.onLine)
  const [view, setView] = useState<'baca' | 'riwayat'>('baca')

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
    saveProgress(progress)
  }, [progress])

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
    const next = progress.done + 1
    if (next < DECK_SIZE) {
      setProgress((p) => ({ ...p, done: next }))
    } else {
      setProgress((p) => completeDeck(p))
    }
  }, [deck, progress.done])

  if (view === 'riwayat') {
    return <Riwayat read={progress.read} onBack={() => setView('baca')} />
  }

  if (doneToday) {
    return (
      <main className="app">
        <section className="done">
          <h1>Selesai untuk malam ini</h1>
          <p className="closing">
            {progress.streak} hari beruntun · {progress.totalDays} malam selesai
          </p>
          <p className="hint">Besok 10 ayat baru. Sampai jumpa.</p>
          <button className="link" onClick={exportProgress}>
            Simpan data (export)
          </button>
        </section>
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
          <button className="icon-button" onClick={() => setView('riwayat')} aria-label="Buka riwayat bacaan">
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
          <article className="verse" key={`${verse.surah}:${verse.ayah}`}>
            <p className="dateline">
              {verse.surahName} · ayat {verse.ayah}
            </p>
            <p className="arabic" lang="ar" dir="rtl">
              {verse.arabic}
            </p>
            <p className="translation">{verse.translation}</p>
          </article>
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
