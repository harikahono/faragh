# Faragh

PWA ringan untuk membaca 10 ayat Al-Quran tiap malam. Luangkan sepuluh ayat. Tiap malam 10 ayat pilihan acak yang belum pernah dibaca, streak lokal, tanpa akun dan tanpa backend.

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
- `src/Riwayat.tsx` - ringkasan ayat terbaca per surah + unduh cadangan.
- `src/lib/quran.ts` - acak 10 ayat yang belum dibaca, lalu ambil teksnya per surah.
- `src/lib/progress.ts` - deck malam ini, ayat yang sudah dibaca, streak (1 hari libur dimaafkan), export JSON.
- `public/data/{1..114}.json` - teks Arab + terjemahan Indonesia per surah, dimuat saat dibutuhkan lalu di-cache service worker.
- `src/PWABadge.tsx` - prompt "ada versi baru".

## Data

Teks Arab (Uthmani) dan terjemahan Indonesia dari [alquran.cloud](https://alquran.cloud) (edisi `quran-uthmani` dan `id.indonesian`). Disimpan apa adanya; jangan ubah teks Arabnya.
