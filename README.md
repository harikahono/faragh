<div align="center">
  <img src="public/favicon.svg" width="96" alt="Logo Faragh" />

  # Faragh

  *Baca 10 ayat Al-Quran tiap malam — ringan, offline, tanpa akun.*

  [![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev)
  [![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
  [![PWA](https://img.shields.io/badge/PWA-installable-5A0FC8?style=flat-square&logo=googlechrome&logoColor=white)](https://web.dev/progressive-web-apps/)

  [Fitur](#fitur) • [Jalankan](#jalankan) • [Cara kerja](#cara-kerja) • [Struktur](#struktur) • [Data](#data)
</div>

---

Faragh adalah PWA untuk satu kebiasaan kecil: **sepuluh ayat Al-Quran per malam**, satu ayat per layar. Tanpa akun, tanpa backend, tanpa notifikasi yang bikin cemas. Data bacaan disimpan di perangkat, bisa diekspor kapan saja.

> Nama "Faragh" diambil dari hadis riwayat Bukhari 6412: *"Ni'matān maghbūnun fīhimā katsīrun min an-nās: aṣ-ṣiḥḥah wal-farāgh"* — dua nikmat yang banyak orang tertipu: kesehatan dan waktu luang.

<p align="center">
  <img src="public/screenshots/baca.png" width="240" alt="Layar baca satu ayat" />
  <img src="public/screenshots/desktop.png" width="480" alt="Layar baca di desktop" />
</p>

## Fitur

- **10 ayat acak, unread-first** — deck malam diacak dari ayat yang belum pernah dibaca; ayat yang sudah dibaca baru boleh terulang setelah semua habis. Deck disimpan, jadi reload atau retry tidak mengacak ulang.
- **Satu ayat per layar** — Arab (`lang="ar" dir="rtl"`, font Amiri) + terjemahan Indonesia, dengan animasi masuk yang menghormati `prefers-reduced-motion`.
- **Riwayat** — ringkasan ayat terbaca per surah (`Nama 25/286` + daftar nomor ayat), plus unduh/pulihkan cadangan JSON.
- **Onboarding sekali jalan** — layar pertama memilih waktu buka (setelah Isya / sebelum tidur / pagi), bisa dilewati.
- **Streak forgiving** — satu hari libur dimaafkan; gap lebih dari 2 hari baru reset.
- **PWA penuh** — offline-first, prompt update manual (`registerType: 'prompt'`), kartu pasang di layar selesai (Android `beforeinstallprompt`, iOS share tip), mode gelap otomatis, safe-area iOS.
- **Aksesibel & thumb-friendly** — target sentuh minimal 44px, `aria-live` untuk pergantian ayat, pintasan keyboard.
- **Tanpa berat** — React 19 + Vite saja. Tanpa Tailwind, tanpa UI kit, tanpa state library, tanpa router.

## Jalankan

Butuh Node.js 24+ (tes memakai `node --test` dengan type stripping).

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # tsc -b && vite build → dist/
npm run preview   # serve dist — pakai ini untuk tes PWA/service worker
npm run lint
npm test          # node --test src/lib/*.test.ts
```

> [!NOTE]
> Tes service worker & install prompt paling akurat di `npm run preview`, bukan `npm run dev` — di dev mode service worker dimatikan.

## Cara kerja

| Alur | Yang terjadi |
|---|---|
| Buka app | `loadProgress()` baca `faragh.v2`, migrasi dari `faragh.v1`, roll hari baru |
| Baca | 10 ayat `faragh.v2.deck` di-fetch per surah dari `/data/{n}.json`, tampil satu per layar |
| Tekan Lanjut | ayat masuk `read` saat itu juga; selesai 10 → deck baru diacak, streak & `totalDays` naik |
| Malam berikutnya | `day` berbeda → deck baru; ayat yang sudah dibaca di tengah malam tetap tercatat di `read` |

Storage (semuanya lokal, tidak ada network):

| Key | Isi |
|---|---|
| `faragh.v2` | deck malam, ayat terbaca, streak, `lastDay`, `totalDays` |
| `faragh.v1` | data lama, dibaca sekali saat migrasi |
| `faragh.prefs` | status onboarding, waktu buka, dismiss kartu pasang |

> [!TIP]
> Untuk mulai dari nol saat testing: hapus key `faragh.*` di localStorage, lalu reload. Tombol "Hapus semua progres" di layar Riwayat melakukan hal yang sama tanpa DevTools.

## Struktur

```
src/
  App.tsx          layar baca + layar selesai, state lokal
  Onboarding.tsx   layar pertama sekali jalan (pilih waktu buka)
  Riwayat.tsx      ringkasan per surah + cadangan + pengaturan
  Pasang.tsx       kartu install PWA (Android / iOS)
  PWABadge.tsx     toast "ada versi baru" / offline-ready
  lib/quran.ts     acak deck, locate index → surah/ayat, ambil teks
  lib/progress.ts  deck, ayat terbaca, streak, export/import
  lib/prefs.ts     onboarding, waktu buka, dismiss (faragh.prefs)
  data/surahs.ts   114 surah + jumlah ayat (sumber dari alquran.cloud)
  index.css        token desain (palet terang/gelap), font, reset
  App.css          seluruh style layar
public/
  data/{1..114}.json  [arabic, translation][] per surah
  fonts/             Amiri (arab) + Noto Serif Display (latin), self-hosted
  screenshots/       gambar manifest & README
```

Desain dan konvensi repo didokumentasikan di [DESIGN.md](DESIGN.md) dan [AGENTS.md](AGENTS.md).

## Data

- **Arab (Uthmani)** dan **terjemahan Indonesia** dari [alquran.cloud](https://alquran.cloud) (edisi `quran-uthmani` dan `id.indonesian`), di-cache sebagai `public/data/{1..114}.json` — total 6.236 ayat, ±2.7 MB.
- Data dimuat per surah saat dibutuhkan (`/data/{n}.json`), di-cache service worker dengan strategi StaleWhileRevalidate, jadi malam pertama butuh koneksi dan sisanya tidak.
- Teks Arab disimpan apa adanya; boleh dibersihkan (BOM, basmalah berlebih) saat generating, **bukan** saat render.

> [!IMPORTANT]
> Urutan ayat nyambung lintas surah dan wrap-around di seluruh Quran: ayat terakhir Al-Baqarah disusul ayat pertama Ali 'Imran, dan setelah An-Nas kembali ke Al-Fatihah. Index global `0..6235` dipetakan oleh `locate()` di `src/lib/quran.ts`.

## Di luar cakupan

Sengaja tidak ada (lihat [PRODUCT.md](PRODUCT.md)): audio/tartil, tafsir, transliterasi Latin, multi-terjemahan, akun, backend, global counter, push reminder, dan swipe gesture.
