import type { Anchor } from './lib/prefs.ts'

const OPTIONS: { value: Exclude<Anchor, null>; label: string }[] = [
  { value: 'isya', label: 'Setelah Isya' },
  { value: 'tidur', label: 'Sebelum tidur' },
  { value: 'pagi', label: 'Pagi' },
]

export default function Onboarding({ onDone }: { onDone: (anchor: Anchor) => void }) {
  return (
    <main className="app">
      <header className="masthead">
        <span className="brand">Faragh</span>
      </header>
      <section className="onboarding">
        <h1>Sepuluh ayat tiap malam</h1>
        <p className="onboarding-lead">
          Faragh memilih 10 ayat secara acak, satu per layar. Progres tersimpan di perangkat, tanpa akun.
        </p>
        <p className="onboarding-question">Kapan biasanya kamu buka?</p>
        <div className="pilihan">
          {OPTIONS.map((o) => (
            <button key={o.value} className="choice" onClick={() => onDone(o.value)}>
              {o.label}
            </button>
          ))}
        </div>
        <button className="link" onClick={() => onDone(null)}>
          Lewati
        </button>
      </section>
    </main>
  )
}
