import { locate, TOTAL_VERSES } from './lib/quran.ts'
import { SURAHS } from './data/surahs.ts'
import { exportProgress } from './lib/progress.ts'

type Group = { surah: number; name: string; total: number; ayahs: number[] }

function groupBySurah(read: number[]): Group[] {
  const groups = new Map<number, Group>()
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

export default function Riwayat({ read, onBack }: { read: number[]; onBack: () => void }) {
  const groups = groupBySurah(read)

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

      <section className="cadangan">
        <button className="link" onClick={exportProgress}>
          Unduh cadangan
        </button>
        <p className="hint">Simpan salinan progres. Berguna buat pindah HP atau kalau data perangkat kehapus.</p>
      </section>
    </main>
  )
}
