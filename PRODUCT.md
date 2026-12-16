# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Orang yang mau membaca 10 ayat Al-Quran tiap malam sebagai ritual ringan. Datang dari Home Screen (PWA) di HP, cahaya redup, sebelum tidur, satu tangan, sering tanpa koneksi. Tidak mau akun, tidak mau dikejar target, tidak mau notifikasi yang bikin cemas.

## Product Purpose

Faragh menyediakan 10 ayat berurutan per malam, satu ayat per layar, lalu berhenti. Sukses = selesai dengan tenang dan besok kembali ke ayat berikutnya. Bukan pencapaian, bukan streak kompetitif.

## Positioning

Local-first, tanpa backend/akun/global counter. Data cuma di localStorage + export. Mekanisme yang gak bisa ditiru produk generic: urutan ayat nyambung lintas surah dan wrap-around di seluruh Quran, dengan streak forgiving (1 hari libur dimaafkan, gap >2 hari reset).

## Operating Context

Ritual malam; pergantian hari pakai tanggal lokal `faragh.v1`. 114 surah, 6236 ayat, data `[arabic, translation][]` di `public/data/{1..114}.json` (2.7 MB). PWA `generateSW` + `registerType: 'prompt'`. iOS: storage tab Safari bisa hilang setelah 7 hari tanpa interaksi; Home Screen app bebas.

## Capabilities and Constraints

Fungsi: getDeck 10 ayat berurutan (cache Map per surah), progres pos/day/done/streak/lastDay/totalDays, completeDeck, exportProgress, toast update/offline.

Batas: tanpa audio, UI kit, Tailwind, state library, router, dependency baru (tanya dulu). Copy UI & komentar bahasa Indonesia, nada netral tanpa klaim agama. Teks Arab tidak diubah. Cache: navigasi NetworkFirst, asset hashed CacheFirst, `/data/*.json` StaleWhileRevalidate; jangan CacheFirst HTML. Test logika non-trivial di `src/lib/*.test.ts` (node:test).

Belum ada: import backup, onboarding first-run, push reminder, share card, Circle/invite link, swipe gesture.

## Brand Commitments

Nama **Faragh**. Voice netral, Indonesia, tanpa klaim agama dan tanpa gamifikasi cemas. Logo `public/favicon.svg`. Arah visual **editorial hangat** (keputusan user 2026-12-17): ground kertas/ochre hangat, serif editorial, komitmen penuh; ninggalkan dark navy + gold lama.

## Evidence on Hand

`blueprint_campaign_pwa_10_ayat_malam.txt` (blueprint kampanye, aspirasional: global counter, share card, Web Push, Circle — sebagian sengaja tidak diimplementasi). `README.md`, `AGENTS.md`. Tidak ada testimoni, pengguna, benchmark, atau lisensi data pihak ketiga yang terdokumentasi — jangan dikarang.

## Product Principles

1. Ringan itu fitur; hapus sebelum menambah.
2. Local-first: data user milik user, selalu ada jalur keluar (export).
3. Streak forgiving, bukan hukuman; jangan tambah notifikasi yang bikin cemas.
4. Baca, bukan pencapaian: angka dan progres turun pangkatnya dari teks.
5. Teks Arab adalah bahan utama, bukan isi komponen.

## Accessibility & Inclusion

Teks Arab `lang="ar" dir="rtl"` harus dipertahankan. Target WCAG AA untuk kontras teks terjemahan/UI di ground hangat. Hormati `prefers-reduced-motion`. Safe-area iOS sudah dipakai, jangan hilangkan.
