# TAMBAL BAN! — Juragan Tambal Ban

Game arcade HTML5: kamu jadi **tukang tambal ban pinggir jalan**. Pelanggan datang
dengan ban bocor — sepeda, motor, mobil, sampai truk — dan setiap ban dikerjakan
dalam 3 tahap nyata ala kios tambal ban sungguhan: cari bocor di bak air, tempel
karet tambal, lalu pompa angin sampai pas. Satu shift = 5 pelanggan. Uang hasil
kerja bisa dibelanjakan di toko antar-shift untuk upgrade peralatan. Reputasi
3 hati — pelanggan kabur = hati hilang, hati habis = bangkrut, game over.

> Program **1 Hari 1 Project** — 2026-12-02. Repo `junanda24/daily-tambal-ban`.

## Kenapa ide ini dipilih

Riset web 2026-12-02: **tidak ada game tambal ban**. Yang ada hanya jasa tambal
ban beneran dan cerita viral tukang tambal ban. Kios tambal ban itu ikon Indonesia
banget — kompresor, bak air, tambal tubeless, tip top — tapi belum pernah ada yang
menjadikannya game. Tiga mekanik berbeda dalam satu pekerjaan (observasi +
refleks, timing, kontrol tahan-lepas) bikin tiap tahap terasa beda di tangan,
bukan satu mini-game yang diulang.

## Fitur

- **3 tahap kerja per ban**: Cari Bocor (ketuk titik gelembung paling deras di
  bak air, ada pengecoh; salah ketuk −2 detik), Tempel (timing bar, zona hijau
  + zona sempurna), Pompa Angin (tahan & lepas di zona hijau 26–38 PSI,
  target 32 PSI; lewat 45 PSI = ban meletus!).
- **4 kendaraan**: Sepeda, Motor, Mobil (mulai hari 2), Truk (mulai hari 3) —
  beda waktu, lebar zona, jumlah pengecoh, dan tarif.
- **Sistem shift & hari**: 1 shift = 5 pelanggan, kesulitan naik tiap hari
  (waktu makin sempit, jarum makin cepat, zona makin kecil), endless.
- **Ekonomi & toko upgrade**: koin dari kualitas kerja; 4 upgrade × 3 level —
  Pompa Pro, Karet Super, Bak Air Jumbo, Kompresor Cepat.
- **Kombo & reputasi**: tahap "Sempurna" beruntun menaikkan pengali koin
  (maks x3); pekerjaan gagal atau ban meletus = pelanggan marah, −1 hati.
- **Game feel**: partikel gelembung & koin, screen shake saat ban meletus,
  animasi pelanggan datang/pergi, langit berubah per hari
  (pagi → siang → sore → malam), papan BUKA/TUTUP.
- **Suara synth WebAudio** (blip, ding, koin, letusan) + mute tersimpan.
- **High score** (hari & koin terbaik) tersimpan di localStorage.
- **Kontrol lengkap**: sentuh/klik + keyboard (Spasi, Enter, P jeda, M mute,
  Esc menu). Hormat `prefers-reduced-motion`. Tutorial 3 tahap saat pertama main.

## Cara main

1. Buka gamenya, tekan **MULAI SHIFT** (pertama kali ada tutorial singkat).
2. **Tahap 1 — Cari Bocor**: perhatikan gelembung di bak air. Gelembung yang
   paling deras & cepat keluar dari titik bocor asli. Ketuk titik itu sebelum
   waktu habis.
3. **Tahap 2 — Tempel**: tekan tombol / Spasi saat jarum tepat di zona hijau
   (tengah-tengah = SEMPURNA, +100).
4. **Tahap 3 — Pompa**: TAHAN tombol POMPA / Spasi, LEPAS saat jarum di zona
   hijau (30–34 PSI = PAS BANGET). Jangan sampai lewat 45 PSI — ban meletus!
5. Selesaikan 5 pelanggan → lihat ringkasan shift → belanja upgrade di toko →
   lanjut hari berikutnya. Jaga 3 hatimu!

## Cara menjalankan dari source

Tidak butuh build step, tidak butuh server, tidak butuh backend:

```bash
# cara 1: buka langsung
open src/index.html

# cara 2: server statis (opsional)
cd src && python3 -m http.server 8000
# lalu buka http://localhost:8000
```

## Tech stack

- HTML5 + CSS + JavaScript murni (satu file `src/index.html`, tanpa framework)
- Canvas 2D untuk area kerja (bak air, ban, gelembung, gauge) + DOM untuk
  HUD/menu/modal
- WebAudio API (semua suara di-synth, tanpa file audio)
- Google Fonts: Press Start 2P + VT323 (fallback font sistem bila offline)
- localStorage untuk high score, mute, dan status tutorial

## Struktur folder

```
2026-12-02-tambal-ban/
├── README.md
├── src/
│   └── index.html        # game lengkap (HTML + CSS + JS inline)
├── tests/
│   └── verify.js         # harness verifikasi jsdom (79 checks)
└── openspec/
    └── changes/
        └── archive/
            └── 2026-12-02-tambal-ban/
                ├── proposal.md
                ├── specs/tambal-ban/spec.md
                ├── design.md
                └── tasks.md
```

## Link hasil

- Game (artifact, slug `tambal-ban`): dibuka lewat kartu artifact di app Muse
- Repo: https://github.com/junanda24/daily-tambal-ban
- Tanggal rilis: 2026-12-02

## Verifikasi mandiri

`tests/verify.js` (jsdom, Node): memainkan alur penuh lewat DOM event asli —
menu → cara main → mute → tutorial → shift hari 1 (1 pekerjaan sempurna,
1 campuran, 2 gagal, 1 sempurna) → ringkasan → toko (tombol beli disabled
saat koin kurang, beli sukses potong koin Rp15.000) → hari 2 (jalur ban
meletus: −1 hati + shake) → game over → high score tersimpan → keyboard
(Spasi/P/Esc). Hasil: **79/79 hijau, 0 error console/jsdom**.

Jalur sukses presisi (ketuk titik bocor, jarum di zona sempurna, pompa pas di
30–34 PSI) diverifikasi dengan mengarahkan input lewat pembacaan state —
transisinya sendiri digerakkan lewat DOM event asli, bukan pemanggilan fungsi
internal.

## Catatan / temuan saat build

- Cari Bocor sengaja tidak memberi label "SEMPURNA": kombo hanya dari tahap
  Tempel & Pompa, supaya pemain tidak bisa farming kombo dari tahap observasi.
- Ban meletus mengurangi hati langsung (bukan hanya skor 0) — ini satu-satunya
  kegagalan tahap yang langsung memotong reputasi, karena "meletus" adalah
  kesalahan paling fatal di mata pelanggan.
- Waktu cari bocor punya batas bawah 8 detik dan lebar zona pompa batas bawah
  8 PSI — kesulitan endless tetap bisa dimainkan, tidak mustahil.
- Font Google Fonts gagal dimuat di sandbox audit (egress lockdown); di
  halaman terbit font dimuat dari CDN. Bila offline, fallback font sistem
  tetap menjaga game bisa dimainkan.
- Yang disengaja tidak dibuat: mode multiplayer / papan skor online (tanpa
  backend sesuai spek), pilihan kendaraan manual (pelanggan datang acak —
  itu intinya jadi tukang), dan suara kompresor ambien (di-skip supaya tidak
  mengganggu; efek suara seperlunya saja).
