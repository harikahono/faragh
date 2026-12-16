# Faragh

PWA ringan untuk membaca 10 ayat Al-Quran tiap malam. Luangkan sepuluh ayat. Lanjut berurutan dari ayat terakhir, streak lokal, tanpa akun dan tanpa backend.

Nama diambil dari hadis Bukhari 6412: *"Ni'matān maghbūnun fīhimā katsīrun min an-nās: aṣ-ṣiḥḥah wal-farāgh"* - dua nikmat yang banyak orang tertipu: kesehatan dan waktu luang.

## Jalankan

```bash
npm install
npm run dev       # http://localhost:5173
npm run build
npm run preview
npm test
```

## Isi

- `src/App.tsx` - layar baca (satu ayat per layar) + layar selesai.
- `src/lib/quran.ts` - ambil 10 ayat berurutan dari data per surah.
- `src/lib/progress.ts` - posisi, streak (1 hari libur dimaafkan), export JSON.
- `public/data/{1..114}.json` - teks Arab + terjemahan Indonesia per surah, dimuat saat dibutuhkan lalu di-cache service worker.
- `src/PWABadge.tsx` - prompt "ada versi baru".

## Data

Teks Arab (Uthmani) dan terjemahan Indonesia dari [alquran.cloud](https://alquran.cloud) (edisi `quran-uthmani` dan `id.indonesian`). Disimpan apa adanya; jangan ubah teks Arabnya.
