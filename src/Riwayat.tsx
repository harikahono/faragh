import { useMemo, useState, type ChangeEvent } from 'react'
import { groupBySurah, TOTAL_VERSES } from './lib/quran.ts'
import {
  exportProgress,
  importProgress,
  type Progress,
} from './lib/progress.ts'
import { ANCHOR_OPTIONS, type Anchor } from './lib/prefs.ts'

type Props = {
  progress: Progress
  anchor: Anchor
  onAnchor: (anchor: Anchor) => void
  onRestore: (p: Progress) => void
  onReset: () => void
  onBack: () => void
}

export default function Riwayat({ progress, anchor, onAnchor, onRestore, onReset, onBack }: Props) {
  const { read } = progress
  const groups = useMemo(() => groupBySurah(read), [read])
  const [note, setNote] = useState<string | null>(null)

  async function restore(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const p = importProgress(await file.text(), TOTAL_VERSES)
    if (!p) {
      setNote('File cadangan tidak dikenali.')
      return
    }
    onRestore(p)
    setNote(`Cadangan dipulihkan: ${p.read.length} ayat terbaca.`)
  }

  return (
    <main className="app">
      <header className="masthead">
        <span className="brand">Faragh</span>
        <button className="icon-button" onClick={onBack} aria-label="Kembali ke bacaan">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M17 10H4M9 5l-5 5 5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </header>

      <section className="riwayat-head">
        <h1>Riwayat bacaan</h1>
        <p className="riwayat-summary">
          {read.length} ayat terbaca dari {TOTAL_VERSES.toLocaleString('id-ID')}
        </p>
      </section>

      {groups.length === 0 ? (
        <section className="state" role="status">
          <p>Belum ada ayat yang ditandai selesai. Bacaan malam ini akan muncul di sini.</p>
        </section>
      ) : (
        <ol className="surah-list">
          {groups.map((g) => (
            <li className="surah-row" key={g.surah}>
              <div className="surah-line">
                <span className="surah-name">{g.name}</span>
                <span className="surah-count">
                  {g.ayahs.length}/{g.total}
                </span>
              </div>
              <p className="ayah-list">{g.ayahs.sort((a, b) => a - b).join(' · ')}</p>
            </li>
          ))}
        </ol>
      )}

      <section className="pengaturan">
        <p className="hint">Waktu buka</p>
        <div className="pilihan-inline">
          {ANCHOR_OPTIONS.map((o) => (
            <button
              key={o.value}
              className={anchor === o.value ? 'chip-button is-active' : 'chip-button'}
              aria-pressed={anchor === o.value}
              onClick={() => onAnchor(o.value)}
            >
              {o.label}
            </button>
          ))}
        </div>
        {(read.length > 0 || progress.totalDays > 0) && (
          <button className="link" onClick={onReset}>
            Hapus semua progres
          </button>
        )}
      </section>

      <section className="cadangan">
        <div className="cadangan-actions">
          <button className="link" onClick={() => exportProgress(progress)}>
            Unduh cadangan
          </button>
          <label className="link">
            Pulihkan cadangan
            <input className="sr-only" type="file" accept="application/json,.json" onChange={restore} />
          </label>
        </div>
        <p className="hint">Simpan salinan progres ke file, atau pulihkan dari file cadangan.</p>
        {note && (
          <p className="hint" role="status">
            {note}
          </p>
        )}
      </section>
    </main>
  )
}
