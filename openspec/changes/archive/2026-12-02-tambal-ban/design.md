# Design — TAMBAL BAN!

## Stack
- Web artifact static, **satu file HTML mandiri** (`index.html`: struktur +
  CSS + JS inline) — disiplin single-file untuk game di ARCHITECTURE.md.
- Canvas 2D untuk area kerja (bak air + ban + gelembung + gauge pompa),
  DOM untuk HUD/menu/modal (lebih mudah diakses & responsif).
- WebAudio API (synth, tanpa file suara). Google Fonts: Press Start 2P
  (judul) + VT323 (teks game) — sesuai hasil ui-ux-pro-max `--design-system`
  ("arcade game roadside tire repair shop playful"): gaya **Pixel Art**,
  palet gelap #0F172A + merah neon #DC2626 + biru #2563EB + hijau #22C55E.
  Adaptasi: suasana kios pinggir jalan malam hari — aspal gelap, lampu kios
  kuning hangat, langit berubah per hari.
- Tanpa framework, tanpa build step, tanpa backend.

## Visual direction (local-impeccable: Experience mode)
- Dunia visual: kios tambal ban pinggir jalan, malam hari, lampu bohlam kuning,
  papan kayu "TAMBAL BAN 24 JAM", ban-ban bekas menumpuk, kompresor biru,
  bak air seng. Pixel-art procedural: semua gambar digambar dengan kode
  (canvas/SVG), aset 100% original.
- Tipografi: Press Start 2P untuk judul & angka besar; VT323 untuk teks isi
  (mudah dibaca, nuansa arcade).
- Warna (token CSS): `--bg:#0F172A`, `--asphalt:#1E293B`, `--kiosk:#F59E0B`,
  `--red:#DC2626`, `--blue:#2563EB`, `--green:#22C55E`, `--cream:#FEF3C7`,
  `--ink:#0F172A`, `--card:#192134`, `--border:rgba(255,255,255,.08)`.
- Tiga momen delight: (1) ban meletus — shake + partikel karet + "DUAR!";
  (2) pelanggan puas — jempol + koin berterbangan ke dompet; (3) pergantian
  hari — langit berubah warna + papan "HARI KE-N" bergoyang masuk.

## Arsitektur kode (ARCHITECTURE.md §1 & §5)
Satu file, pola baku JS:
- `STATE` — satu objek `state` (screen, day, coins, hearts, combo, upgrades,
  customer, stage, timers). Tidak ada variabel global berserakan.
- `DATA` — konstanta: `VEHICLES`, `CUSTOMER_NAMES`, `COMMENTS`, `UPGRADES`,
  `DIFFICULTY` (fungsi skala per hari).
- `STORE` — satu modul localStorage (`tambalban.highscore.v1`, `tambalban.mute.v1`).
- `AUDIO` — modul synth WebAudio (blip/ding/buzz/cling/pop), hormat mute.
- `RENDER` — fungsi murni state → DOM/canvas per layar; canvas digambar
  per-frame via satu `requestAnimationFrame` + delta time.
- `EVENTS` — handler tipis: input → update state → render.
- Entity game (gelembung, partikel) punya `update(dt)`/`render(ctx)`,
  object pooling sederhana untuk partikel/gelembung.
- State machine eksplisit: MENU, TUTORIAL, SHIFT_INTRO, STAGE, JOB_RESULT,
  SHIFT_SUMMARY, SHOP, GAME_OVER, PAUSED (overlay).
- Batas file: kode dipecah per bagian berkomentar; tidak ada god function
  raksasa; tiap fungsi < 60 baris sebisa mungkin.

## State — lima keranjang (ARCHITECTURE.md)
1. **Lokal**: semua state game di satu objek `state` (bukan global store).
2. **URL**: tidak dipakai (game bukan shareable state).
3. **Server state**: tidak ada (tanpa backend).
4. **Global client UI**: hanya mute + jeda (flag di state).
5. **Form**: tidak ada form.

## Alur layar
MENU → (TUTORIAL, sekali) → SHIFT_INTRO → STAGE 1 (Cari Bocor) →
STAGE 2 (Tempel) → STAGE 3 (Pompa) → JOB_RESULT → (pelanggan berikut |
SHIFT_SUMMARY) → SHOP → SHIFT_INTRO (hari+1) … → GAME_OVER (hati 0).

## Animasi & interaksi
- Transisi layar: fade/slide 200ms; pelanggan masuk dengan slide-in.
- Gelembung: naik dengan wobble sinus; partikel koin: gravitasi sederhana.
- Screen shake: offset acak 6px selama 300ms (nonaktif bila reduced-motion).
- Timing bar: jarum 60fps via rAF; gauge pompa: jarum + angka PSI live.
- Suara: oscillator + noise buffer; semua efek < 300ms, volume rendah.

## Anti-AI-slop
Copy Bahasa Indonesia natural khas bengkel pinggir jalan; komentar pelanggan
acak ("Wah, mantap! Bannya kenceng lagi.", "Lain kali jangan meletus ya, Mas!",
"Ini tambalannya awet nggak?"). Tanpa frasa generik ("selamat datang di...",
"pengalaman terbaik...").

## IP check
Semua aset digambar sendiri via kode. Tidak ada gambar/karakter berlisensi.
Istilah bengkel (tubeless, tip top, kompresor) adalah istilah umum.
