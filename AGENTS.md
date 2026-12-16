# AGENTS.md

Faragh - PWA baca 10 ayat Al-Quran tiap malam. Ringan, local-first, tanpa akun/backend.

## Commands

```bash
npm run dev      # vite dev server
npm run build    # tsc -b && vite build
npm run preview  # serve dist (tes PWA/SW di sini, bukan di dev)
npm run lint
npm test         # node --test src/lib/*.test.ts
```

## Structure

- `src/App.tsx` - layar baca (1 ayat/layar), layar selesai, state lokal di sini tanpa state library.
- `src/Onboarding.tsx` - layar pertama sekali saja: pilih waktu buka (anchor), skippable.
- `src/Pasang.tsx` - kartu pasang PWA setelah malam selesai (Android `beforeinstallprompt`, iOS share tip), dismiss diingat.
- `src/Riwayat.tsx` - layar riwayat (ringkasan per surah) + unduh/pulihkan cadangan.
- `src/lib/quran.ts` - acak 10 ayat (utamakan yang belum dibaca), ambil teks per index; fetch `/data/{surah}.json` per surah, di-cache di Map.
- `src/lib/progress.ts` - deck, ayat terbaca, streak, export/import. Key localStorage `faragh.v2` (naikkan versi kalau shape berubah); migrasi dari `faragh.v1`.
- `src/lib/prefs.ts` - preferensi ringan (`faragh.prefs`): status onboarding, anchor waktu, dismiss kartu pasang.
- `src/data/surahs.ts` - daftar 114 surah + jumlah ayat (jangan diedit manual).
- `public/data/{1..114}.json` - `[arabic, translation][]` per surah.
- `src/PWABadge.tsx` - toast update/offline.

## Rules

- **Jangan ubah teks Arab** di `public/data/`. Boleh strip BOM/basmalah berlebih saat generating, bukan saat render.
- **Ringan itu fitur.** Tanpa audio, tanpa UI kit, tanpa Tailwind, tanpa state library, tanpa router. Tanya dulu sebelum nambah dependency.
- **Local-first.** Tanpa login, tanpa server, tanpa global counter. Data user cuma di localStorage; sediakan export.
- **Streak forgiving.** 1 hari libur dimaafkan, gap >2 hari reset. Jangan tambah notifikasi yang bikin cemas.
- **PWA**: `registerType: 'prompt'` (jangan `autoUpdate`). Cache: navigasi NetworkFirst (fallback precache `index.html`), asset hashed CacheFirst, `/data/*.json` StaleWhileRevalidate. `navigateFallback` sengaja `undefined` supaya HTML tidak disaji CacheFirst.
- **iOS**: storage tab Safari bisa dihapus setelah 7 hari tanpa interaksi; Home Screen app bebas. Jangan jadikan localStorage satu-satunya salinan jangka panjang.
- Copy UI dan komentar pakai bahasa Indonesia, nada netral (tanpa klaim agama).
- Test baru untuk logika non-trivial di `src/lib/*.test.ts` (node:test, tanpa framework).
