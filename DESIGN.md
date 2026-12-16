# Design System — Faragh

World: **editorial hangat**. Ground kertas, bukan layar. Satu ayat per halaman, bukan satu kartu per ayat.

## Warna

| Peran | Nilai | Catatan |
|---|---|---|
| `--paper` | `#f5f0e4` | Ground seluruh permukaan |
| `--paper-soft` | `#ece3d1` | Permukaan sekunder (tombol toast) |
| `--ink` | `#2a241d` | Teks utama, 13.49:1 |
| `--muted` | `#6f6353` | Teks sekunder, 5.15:1 (bukan abu-abu netral, ditint dari ink) |
| `--ochre` | `#8c6637` | Aksen tunggal, 4.54:1 |
| `--line` | `#d9cfbb` | Aturan tipis 1px |

`color-scheme: light`, `caret-color`, `accent-color`, `::selection`, dan `:focus-visible` ditema dari palet ini. Kontras minimum 4.5:1 untuk teks biasa.

Mode gelap ikut `prefers-color-scheme: dark` (semua token di-override di `@media`):

| Peran | Terang | Gelap |
|---|---|---|
| `--paper` | `#f5f0e4` | `#1c1814` |
| `--paper-soft` | `#ece3d1` | `#27221c` |
| `--ink` | `#2a241d` (13.49:1) | `#ece3d1` (13.84:1) |
| `--muted` | `#6f6353` (5.15:1) | `#a89a85` (6.41:1) |
| `--ochre` | `#8c6637` (4.54:1) | `#c99a5b` (6.94:1) |
| `--line` | `#d9cfbb` | `#3a332a` |

`theme-color` ada dua di `index.html` (media light/dark); manifest tetap `#f5f0e4`.

## Tipografi

| Peran | Face | Sumber |
|---|---|---|
| Display / judul | `Noto Serif Display` 400–600 | `public/fonts/noto-serif-display-latin-var.woff2` (self-hosted, latin) |
| Arab | `Amiri` 400 | `public/fonts/amiri-arabic-400.woff2` (self-hosted, arabic) |
| UI | system-ui stack | Platform |

Ukuran: brand 1.5rem, judul selesai `clamp(1.9rem, 7vw, 2.6rem)`, Arab `clamp(2.3rem, 10vw, 3.4rem)` dengan `line-height: 2`, terjemahan 1.05rem/1.75 `max-width: 65ch`. Dateline 0.78rem uppercase `letter-spacing: 0.12em`. Angka pakai `tabular-nums`. Teks Arab selalu `lang="ar" dir="rtl"`; string Arab tidak pernah diubah.

## Bentuk & jarak

- Radius maksimal 2px; sebagian besar elemen tanpa radius.
- Aturan 1px `--line` sebagai pemisah, bukan border kartu. Kotak kartu, bayangan, dan glass tidak dipakai.
- Kolom `max-width: 640px`, padding 24px + `env(safe-area-inset-*)`.
- Ritme vertikal 28px di `.app`; 28px di dalam `.verse`.

## Komponen

- **Onboarding** — sekali, skippable: judul display, satu kalimat nilai, satu pertanyaan waktu buka (`Setelah Isya` / `Sebelum tidur` / `Pagi`) + `Lewati`. Tanpa carousel, tanpa tour UI. Anchor dipakai di hint layar selesai.
- **Masthead** — nama di display serif, status di sans kecil, ikon riwayat (tiga aturan) dengan `aria-label`. `Offline ·` warna ochre saat tanpa koneksi.
- **Folio** — `role="group"` berisi label malam, 10 tanda `1px` (`<ol>` tersembunyi dari AT), dan hitungan `n/10`. Tanda selesai naik jadi `3px --ochre`. Bukan progress bar.
- **Verse** — dateline, Arab, terjemahan. Animasi masuk `420ms cubic-bezier(0.16, 1, 0.3, 1)` dengan blur + translate, di-key oleh `surah:ayah`.
- **Advance** — tombol 100% lebar, border 1px ochre, panah SVG stroke 1.4, label berubah di ayat ke-10.
- **State** — `role="status"` saat menyiapkan, `role="alert"` saat gagal; judul + sebab + tombol "Coba lagi" yang nyebut pemulihan.
- **Penutup malam** — judul display, aturan pendek 48px, satu baris angka, tombol "Lihat riwayat", hint "Sampai jumpa + anchor". Kartu `Pasang` (tombol install custom atau tip Share iOS, ada Tutup) di bawahnya, cuma setelah malam selesai dan sebelum di-dismiss. Tanpa kicker/eyebrow, tanpa stat-card, tanpa konfeti.
- **Riwayat** — judul display, ringkasan `n ayat terbaca`, daftar per surah dengan `n/total` dan nomor ayat, state kosong, section "Waktu buka" (chip 44px, `aria-pressed`) + "Hapus semua progres" (konfirmasi), serta "Unduh cadangan" + "Pulihkan cadangan" (input file `.sr-only` di dalam `<label>`) + caption penjelas di bawah aturan. Tanpa kata "json" di UI.
- **Keyboard** — `→`/space = Lanjut (kecuali fokus di tombol), `Esc` = tutup Riwayat. Ayat dibungkus `aria-live="polite"` yang stabil supaya pergantian ayat diumumkan.
- **PWABadge** — toast kertas dengan radius 2px dan bayangan offset+blur.

## Gerak

Satu momen: masuknya ayat. Lainnya cuma transisi state (200–300ms). `@media (prefers-reduced-motion: reduce)` mematikan semua animasi dan transisi.

## Batas

Copy UI dan komentar bahasa Indonesia, nada netral tanpa klaim agama. Tanpa UI kit, Tailwind, state library, router, dependency baru. Local-first: progres cuma di `localStorage` (`faragh.v2`) dengan "Unduh cadangan"; deck malam tersimpan supaya reload tidak mengacak ulang.
