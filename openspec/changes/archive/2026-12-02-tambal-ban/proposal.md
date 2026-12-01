# Proposal — TAMBAL BAN! (2026-12-02)

## Apa ini
Game arcade HTML5: kamu jadi **tukang tambal ban pinggir jalan**. Pelanggan datang
dengan ban bocor (sepeda, motor, mobil, truk). Setiap ban dikerjakan dalam 3 tahap
nyata ala kios tambal ban sungguhan:

1. **Cari Bocor** — celupkan ban ke bak air, gelembung naik dari titik bocor. Ketuk
   titik bocornya sebelum waktu habis (ada gelembung pengecoh).
2. **Tempel** — timing bar: hentikan jarum di zona hijau untuk menempel karet tambal.
3. **Pompa Angin** — tahan untuk memompa, lepas tepat di zona hijau (target 32 PSI).
   Kepompa = ban meletus, kurang angin = pelanggan ngomel.

Satu shift = 5 pelanggan. Uang hasil kerja bisa dibelanjakan di toko antar-shift
untuk upgrade (pompa pro, karet super, bak air besar, kompresor cepat). Reputasi
3 hati — pelanggan kabur = hati hilang, hati habis = bangkrut, game over.
High score tersimpan di localStorage.

## Kenapa ide ini mengejutkan
- **Tidak ada game tambal ban.** Riset web 2026-12-02: yang ada hanya jasa tambal
  ban beneran dan cerita viral tukang tambal ban. Genre ini belum pernah digarap.
- **Kios tambal ban itu ikon Indonesia banget** — kompresor, bak air, tambal
  tubeless, tip top — tapi tidak pernah ada yang menjadikannya game. Junan pasti
  mikir "kok kepikiran sih".
- **Tiga mekanik berbeda dalam satu pekerjaan**, bukan satu mini-game diulang:
  cari (observasi + refleks), tempel (timing), pompa (kontrol tahan-lepas).
  Tiap tahap terasa beda di tangan.
- Kedalaman nyata: 4 jenis kendaraan, eskalasi kesulitan per hari, 4 upgrade
  × 3 level, kombo, reputasi, ekonomi koin — bukan demo sekali main.

## Kenapa bentuk output ini
Game web artifact (HTML5 canvas + DOM HUD): langsung dimainkan di HP tanpa
install, kontrol sentuh + keyboard, suara synth WebAudio, high score lokal.
Tidak ada backend — semua state lokal, tidak butuh login/database. Satu file
HTML mandiri sesuai disiplin single-file untuk game di ARCHITECTURE.md.

## Kenapa tanpa backend
Logika game sepenuhnya client-side; tidak ada data bersama antar pemain, tidak
ada pembayaran, tidak ada konten dinamis. Backend hanya menambah biaya tanpa
manfaat.

## Uji standar TERCENGANG
- "Kalau Junan lihat jam 5 pagi, senyum kaget atau 'oh'?" → Senyum kaget.
  Tukang tambal ban sebagai pahlawan game itu absurd tapi nyata.
- Bukan utilitas satu fungsi (bukan kalkulator/konverter/checklist). Ini produk
  game lengkap: loop, ekonomi, progresi, fail state, high score.
- Bukan reskin game yang sudah ada: GORENGAN PANAS! (timing goreng) dan
  TAWAR!/WARTEG! (tycoon) beda mekanik; TAMBAL BAN! punya 3 mekanik kerja
  manual yang belum pernah dipakai di program ini.

## Anti-AI-slop
Copy Bahasa Indonesia natural khas kios pinggir jalan ("Waduh, bannya kena paku!",
"Pompa pelan-pelan, jangan sampai meletus!"), tanpa frasa generik AI.
Semua aset visual original (digambar via SVG/canvas procedural) — tanpa sprite
atau karakter berlisensi. Tidak ada lorem ipsum, tidak ada placeholder.

## IP check
Tidak ada aset pihak ketiga. Nama, suara, dan gambar dibuat sendiri.
Kata "tambal ban", "tubeless", "tip top" adalah istilah umum bengkel.
