# Spec — TAMBAL BAN! (tambal-ban)

## Ringkasan
Game arcade: pemain menjalankan kios tambal ban. Satu shift = 5 pelanggan.
Tiap pelanggan = 3 tahap kerja (Cari Bocor → Tempel → Pompa). Koin dari kualitas
kerja dipakai beli upgrade antar-shift. Reputasi 3 hati; hati habis = game over.

## Requirement

### R1 — Layar & state machine
- SHALL ada state machine eksplisit: `MENU → TUTORIAL? → SHIFT_INTRO → STAGE →
  JOB_RESULT → SHIFT_SUMMARY → SHOP → (SHIFT_INTRO | GAME_OVER)`.
- WHEN game dibuka, THEN tampil layar menu: judul, tombol "MULAI SHIFT",
  "CARA MAIN", tombol suara, dan high score (hari terbaik & koin terbanyak)
  bila ada.
- WHEN pemain menekan MULAI SHIFT pertama kali, THEN tampil tutorial singkat
  3 tahap (bisa di-skip), lalu SHIFT_INTRO hari ke-1.

### R2 — Pelanggan & kendaraan
- SHALL ada 4 jenis kendaraan: Sepeda, Motor, Mobil, Truk.
- WHEN shift dimulai, THEN 5 pelanggan di-generate: Sepeda selalu ada di hari 1;
  Motor mulai hari 1; Mobil mulai hari 2; Truk mulai hari 3.
- WHEN pelanggan datang, THEN tampil kartu pelanggan: nama acak Indonesia,
  kendaraan, jenis bocor (paku/baut/kaca), dan tarif dasar.
- SHALL tiap kendaraan punya parameter kesulitan: waktu cari-bocor, lebar zona
  tempel, lebar zona pompa, jumlah gelembung pengecoh.

### R3 — Tahap 1: Cari Bocor
- SHALL tampil bak air berisi ban; gelembung naik terus-menerus dari titik bocor
  asli (lebih rapat & cepat) dan dari titik-titik pengecoh (lebih jarang).
- WHEN pemain mengetuk titik bocor asli (radius toleransi), THEN lanjut ke
  tahap Tempel dengan skor tahap = f(sisa waktu).
- WHEN pemain mengetuk titik pengecoh, THEN waktu berkurang 2 detik + efek
  "bukan di sini" (bukan gagal).
- WHEN timer habis tanpa ketemu, THEN tahap gagal (skor 0) dan lanjut ke tahap
  Tempel (pelanggan masih menunggu; kegagalan dicatat).

### R4 — Tahap 2: Tempel
- SHALL tampil timing bar horizontal dengan jarum bergerak bolak-balik dan zona
  hijau (zona sempurna di tengah, lebih sempit).
- WHEN pemain menekan (klik/ketuk/Spasi) saat jarum di zona sempurna, THEN skor
  100 + label "SEMPURNA!" + kombo naik.
- WHEN jarum di zona hijau biasa, THEN skor 70 + label "Bagus!".
- WHEN jarum di luar zona hijau, THEN tambalan gagal: 1x kesempatan ulang;
  gagal kedua = tahap gagal (skor 0).
- SHALL kecepatan jarum naik tiap hari dan tiap jenis kendaraan lebih berat.

### R5 — Tahap 3: Pompa Angin
- SHALL tampil gauge PSI 0–50 dengan zona hijau di sekitar 32 PSI dan zona
  merah di atas 40 PSI; menahan tombol/Spasi menaikkan PSI, melepas
  menghentikannya; PSI bergetar (wobble) saat dipompa.
- WHEN pemain melepas di zona sempurna (30–34 PSI), THEN skor 100 +
  label "PAS BANGET!".
- WHEN melepas di zona hijau (26–38 PSI), THEN skor 70.
- WHEN melepas di bawah 26 PSI, THEN "kurang angin": 1x kesempatan ulang;
  gagal kedua = tahap gagal.
- WHEN PSI melewati 45 PSI, THEN ban meletus: efek ledakan + screen shake +
  suara letusan, tahap gagal, pelanggan marah (hati reputasi −1 langsung).
- SHALL ada tombol "LEPAS" besar yang mudah disentuh di HP.

### R6 — Penilaian pekerjaan & reputasi
- SHALL tiap pekerjaan punya skor total = rata-rata 3 skor tahap (0–100) dan
  rating bintang 1–3 (≥85 = 3 bintang, ≥60 = 2, ≥30 = 1, <30 = 0).
- WHEN pekerjaan selesai, THEN tampil kartu hasil: skor per tahap, bintang,
  koin didapat = tarif dasar × (0.5 + skor/200) × pengali kombo, dibulatkan.
- WHEN pekerjaan gagal total (skor <30 ATAU ban meletus), THEN pelanggan pergi
  marah, koin 0, reputasi −1 hati.
- WHEN reputasi mencapai 0, THEN game over (tidak lanjut ke pelanggan berikut).

### R7 — Shift, hari, & eskalasi
- SHALL satu shift = 5 pelanggan; setelah pelanggan ke-5 tampil ringkasan shift
  (total koin, rata-rata bintang, pelanggan puas/marah).
- WHEN shift selesai, THEN hari naik 1; kesulitan naik: waktu cari −5%/hari
  (min 8 dtk), kecepatan jarum +8%/hari, lebar zona pompa −3%/hari (min 8 PSI).
- SHALL tidak ada batas hari (endless); skor akhir = hari tertinggi + koin.

### R8 — Toko upgrade antar-shift
- SHALL tampil toko antar-shift dengan 4 upgrade, masing-masing 3 level,
  harga naik per level, dibeli dengan koin yang dimiliki:
  - Pompa Pro: zona pompa +3 PSI per level.
  - Karet Super: zona tempel +8% per level.
  - Bak Air Jumbo: pengecoh −1 per level (min 1) + gelembung bocor lebih jelas.
  - Kompresor Cepat: waktu cari +3 dtk per level.
- WHEN koin tidak cukup, THEN tombol beli nonaktif dengan label harga.
- WHEN pemain menekan "LANJUT HARI BERIKUTNYA", THEN shift berikutnya dimulai.

### R9 — Kombo & skor
- SHALL kombo naik +1 tiap tahap "Sempurna" beruntun (maks x3); kombo reset
  bila ada tahap gagal atau tidak sempurna.
- SHALL pengali koin = 1 + 0.25 × (kombo − 1) saat pekerjaan selesai.
- SHALL high score (hari tertinggi, koin terbanyak, skor shift terbaik)
  tersimpan di localStorage dan tampil di menu + game over.

### R10 — Suara, kontrol, & aksesibilitas
- SHALL ada suara synth WebAudio: gelembung (blip), sukses (ding), gagal
  (buzz), koin (cling), letusan (noise burst); tombol mute (M) tersimpan.
- SHALL kontrol: mouse/touch untuk semua aksi; keyboard: Spasi = tempel/pompa/
  lanjut, Enter = mulai/lanjut, P = jeda, M = mute, Esc = kembali ke menu.
- SHALL semua tombol interaktif minimal 44×44px; teks kontras ≥ 4.5:1;
  `prefers-reduced-motion` mematikan screen shake & animasi non-esensial.
- SHALL ada tombol jeda selama shift; jeda menghentikan semua timer.

### R11 — Game feel & delight
- SHALL ada: partikel gelembung & percikan, screen shake saat ban meletus,
  animasi pelanggan datang/pergi, langit berubah (pagi→siang→sore→malam)
  mengikuti nomor hari, papan "BUKA/TUTUP" di kios, dan komentar pelanggan
  acak khas Indonesia.
- SHALL tidak ada softlock: setiap tahap selalu punya jalan keluar (timer habis
  = gagal tapi lanjut; tombol jeda & keluar selalu tersedia).

### R12 — Tanpa backend
- SHALL game 100% client-side: tanpa login, tanpa database, tanpa network
  (kecuali font Google Fonts bila tersedia; fallback font sistem bila offline).
