import { useCallback, useEffect, useState } from 'react'
import PWABadge from './PWABadge.tsx'
import './App.css'
import { getDeck, TOTAL_VERSES, type Verse } from './lib/quran'
import {
  completeDeck,
  exportProgress,
  loadProgress,
  saveProgress,
  type Progress,
} from './lib/progress'

const DECK_SIZE = 10

function App() {
  const [progress, setProgress] = useState<Progress>(() => loadProgress())
  const [deck, setDeck] = useState<Verse[] | null>(null)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)

  const doneToday = progress.lastDay === progress.day

  useEffect(() => {
    saveProgress(progress)
  }, [progress])

  useEffect(() => {
    if (doneToday) return
    let alive = true
    setError(false)
    setDeck(null)
    getDeck(progress.pos, DECK_SIZE)
      .then((d) => alive && setDeck(d))
      .catch(() => alive && setError(true))
    return () => {
      alive = false
    }
  }, [progress.pos, doneToday, attempt])

  const advance = useCallback(() => {
    if (!deck) return
    const next = progress.done + 1
    if (next < DECK_SIZE) {
      setProgress((p) => ({ ...p, done: next }))
    } else {
      setProgress((p) => completeDeck(p, TOTAL_VERSES))
    }
  }, [deck, progress.done])

  if (doneToday) {
    return (
      <main className="app">
        <section className="done">
          <p className="eyebrow">Faragh</p>
          <h1>Selesai untuk malam ini</h1>
          <div className="stats">
            <div>
              <strong>{progress.streak}</strong>
              <span>hari beruntun</span>
            </div>
            <div>
              <strong>{progress.totalDays}</strong>
              <span>malam selesai</span>
            </div>
          </div>
          <p className="hint">Besok lanjut dari ayat berikutnya. Sampai jumpa.</p>
          <button className="link" onClick={exportProgress}>
            Simpan data (export)
          </button>
        </section>
        <PWABadge />
      </main>
    )
  }

  return (
    <main className="app">
      <header className="top">
        <span className="brand">Faragh</span>
        <span className="chip">{progress.streak > 0 ? `${progress.streak} hari beruntun` : 'Mulai malam ini'}</span>
      </header>

      <div className="progress" aria-label="Progres bacaan hari ini">
        <div className="bar">
          <div style={{ width: `${(progress.done / DECK_SIZE) * 100}%` }} />
        </div>
        <span>
          {progress.done}/{DECK_SIZE}
        </span>
      </div>

      {error && (
        <section className="state">
          <p>Gagal memuat ayat.</p>
          <button className="primary" onClick={() => setAttempt((a) => a + 1)}>
            Coba lagi
          </button>
        </section>
      )}

      {!error && !deck && <section className="state">Memuat ayat…</section>}

      {deck && !error && (
        <>
          <article className="verse" key={`${deck[progress.done].surah}:${deck[progress.done].ayah}`}>
            <p className="ref">
              {deck[progress.done].surahName} · ayat {deck[progress.done].ayah}
            </p>
            <p className="arabic" lang="ar" dir="rtl">
              {deck[progress.done].arabic}
            </p>
            <p className="translation">{deck[progress.done].translation}</p>
          </article>
          <button className="primary" onClick={advance}>
            {progress.done + 1 < DECK_SIZE ? 'Lanjut' : 'Selesaikan 10 ayat'}
          </button>
        </>
      )}

      <PWABadge />
    </main>
  )
}

export default App
