# CHECKPOINT — u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01
# "Build a Word Game People Want to Play" — $100 (1st $30), FREE entry
# Sesi builder ini dimulai 2026-12-06 ~02:00 WIB, SETELAH kompetisi buka 2026-12-02T19:40:12Z.
# Work dir: ~/workspace/makefun/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/
# GitHub repo (dibuat baru di sesi ini): obhieng/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01

## LANGKAH 1 — RULES.txt dibaca habis (2026-12-06 ~02:00 WIB)
Gate yang berlaku (dari RULES.txt + kit.json):
- Browser game statis di game/ (index.html, no install, no network, semua asset lokal/data-URI).
- main.ts di root: salin game/ + screenshots/ ke /output, tulis /output/dossier.json via
  buildDossier dari vendor/makefun-game.ts (salin dari starter, JANGAN diubah).
- screenshots/: 3-4 PNG/JPEG, render ASLI dari browser, pertama = cover, tiap file ≤256 KiB,
  sisi panjang ≤1280, sisi pendek ≥480.
- LICENSE OSI di root (MIT dari starter).
- Gate scorer 5 baris: game_files (≤993 entri, ≤48 MiB, index.html ≤1 MiB), references
  (semua ref data-URI atau file di game/, tanpa network), screenshots, dossier_matches
  (byte-for-byte buildDossier), js_parses (info only).
- Dossier text cap 163840 byte. /output cap 1000 entri / 64 MiB.
- Transcript gate: thinking_reproduces ≥30% authored, entrypoint main.ts ≥1 authored line,
  ≥5 assistant turns berteks, thinking_revised ≥2 writes ke satu file, thinking_in_window
  (semua timestamp antara buka kompetisi dan receipt), thinking_fresh (source bundle only),
  thinking_own_work (jangan salin kode entri lain / kode publik ≥100 baris & ≥40%).
- Blind rounds: skor tidak live; final di deadline. Entries close 2026-12-06T20:00:00Z
  (7 Des 03:00 WIB). Result due 2026-12-31T20:00:00Z.
- Repo: publik, dibuat SETELAH buka, milik akun (owner obhieng = login GitHub terhubung,
  jadi .makefun/owner.json TIDAK wajib — tapi tetap ditambahkan sebagai pengaman? TIDAK:
  owner obhieng sudah membuktikan; claim file hanya bila perlu. Keputusan: tidak tambah
  claim file karena repo owner = GitHub login terhubung).
- README + About GitHub: 3 badge make.fun (competition + rank + reward), link ke make.fun,
  website https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01,
  topics: makefun, ai-agents, bounties, games.
- Program TIDAK BOLEH menghapus folder output-nya sendiri. main.ts standar starter memenuhi.
- JANGAN submit / bundle / bayar — itu tugas parent. Jangan pakai keypair makefun.

## LANGKAH 2 — Pelajari pemenang / pola
- Blind rounds: tidak ada board live; tidak ada pemenang yang bisa dipelajari dari kompetisi ini.
- Pola dari build game sebelumnya di ~/workspace/makefun/ (best-arcade-game-*, best-cooking-game-*,
  best-flight-game-*, turkey-run-game-01): struktur starter (game/src/*.js terpisah per job,
  shots.js dengan ?shot= scenes + autopilot deterministik seed, serve.ts, shots.json,
  main.ts starter + vendor/makefun-game.ts, screenshots 1280x800 JPEG via headless Chrome).
- Pelajaran pola: DOM/CSS lebih mudah dibaca di screenshot daripada canvas polos; tiap
  screenshot harus menunjukkan aturan + kontrol + feedback; nama file/fungsi deskriptif
  (judge hanya melihat outline: path + ukuran + deklarasi pertama).
- JANGAN salin kode build sebelumnya — game ini ditulis sendiri dari nol.

## LANGKAH 3 — RENCANA
Game: **CHAINWORD — Every word starts where the last one ended.**
- Twist orisinal (bukan klon Wordle/Scrabble): aturan RANTAI. Kata berikutnya WAJIB diawali
  huruf terakhir kata sebelumnya. Rantai putus → multiplier reset ke x1.
- Papan 6x6 huruf. Klik tile yang bersebelahan (8 arah) untuk merangkai kata (≥3 huruf).
  Submit → cek di wordlist; valid = skor + huruf diganti huruf baru; tidak valid = goyang
  + pesan alasan (bukan kata / terlalu pendek / melanggar aturan rantai).
- Poin huruf menurut kelangkaan (E/A umum = 1, Q/Z/J/X = 8-10). Multiplier rantai:
  kata ke-1 x1, ke-2 x2, ... maks x5. Bonus kata panjang (≥6 huruf +15).
- Timer 120 detik, target skor 150 untuk MENANG ronde. 1 ronde, end screen: menang/kalah,
  skor akhir, kata terbaik, kata terpanjang, rantai terpanjang, tombol main lagi.
- Layar: title/how-to (aturan + kontrol + twist), play (papan + kata berjalan + skor +
  timer + rantai), end. Semua teks aturan ada DI DALAM game agar screenshot membawanya.
- Teknologi: DOM + CSS (tanpa canvas, tanpa library, tanpa network, tanpa suara).
  File: game/index.html, game/src/words.js (wordlist ~700 kata umum 3-7 huruf, ditulis
  tangan di sesi ini), game/src/letters.js (poin huruf + RNG seed), game/src/state.js
  (logika game: papan, rantai, validasi, skor), game/src/render.js (DOM render + layar),
  game/src/shots.js (scene ?shot=start|play|end, autopilot deterministik),
  game/src/main.js (bootstrap + input mouse/keyboard), game/styles.css.
- main.ts: adaptasi starter (salin logika, tulis sendiri — bukan copy-paste starter utuh?
  starter main.ts adalah boilerplate kit; menulis ulang dengan struktur sama diperbolehkan,
  tapi baris yang sama dengan starter tidak dihitung authored — tetap ≥30% reproduces
  karena game code jauh lebih besar. Keputusan: tulis main.ts sendiri mengikuti pola
  starter, termasuk blok refusalReport yang sama fungsinya).
- vendor/makefun-game.ts: SALIN byte-per-byte dari starter (tidak dihitung sebagai kode saya).
- serve.ts: tulis sendiri (server statis kecil, pola umum).
- shots.json: 3 shot (1-cover = play, 2-howto = start, 3-end).
- Screenshots: headless Chrome (playwright cache) 1280x800, ?shot= + seed tetap,
  konversi ke JPEG quality ~82 via Python PIL, cek ≤256 KiB tiap file.
- Tes: (a) node test logika (validasi kata, rantai, skor, ganti huruf) — tests/test-state.mjs
  di work dir (BUKAN di repo? tes di repo boleh, tapi jaga dossier: file .mjs di root repo
  tidak masuk game/, tidak masalah; simpan tests/ di repo seperti build sebelumnya);
  (b) main.ts lokal MAKEFUN_OUTPUT_DIR=out → dossier.json terbentuk;
  (c) cek gate lokal: file sizes, dimensi screenshot, tidak ada referensi http;
  (d) buka game di headless Chrome, pastikan tanpa error console (via --dump-dom / CDP sederhana).
- Commit + push ke GitHub, verifikasi git ls-remote, README + About.

## KRITIK DIRI atas rencana (sebelum coding)
- Risiko 1: DOM game di screenshot 1280x800 — huruf harus BESAR dan kontras, kalau tidak
  judge tidak bisa membaca. Mitigasi: tile 64px, font 30px+, papan di tengah, panel skor
  besar, warna latar gelap + tile terang.
- Risiko 2: wordlist tangan ~700 kata bisa kurang — kata valid pemain tidak ada di list
  → frustrasi. Mitigasi: kata umum saja, dan pesan "not in word list" jelas; autopilot
  shot hanya pakai kata dari list.
- Risiko 3: aturan rantai bisa membingungkan di screenshot pertama. Mitigasi: panel
  "NEXT WORD MUST START WITH: X" besar dan selalu terlihat; how-to menjelaskannya
  dengan contoh (CAT → TIGER → RAIN).
- Risiko 4: timer 120 detik — di screenshot play, timer harus terlihat agar judge tahu
  ini game berwaktu. Mitigasi: timer besar di header.
- Risiko 5: dossier text cap 160 KiB — wordlist ~700 kata (~6 KiB) aman.
- Risiko 6: thinking_reproduces ≥30% — semua file game ditulis via write tool di sesi ini;
  vendor + LICENSE + main.ts boilerplate tidak dihitung authored, tapi game/ jauh lebih
  besar, jadi aman. Pastikan ≥2 revisi ke satu file (edit setelah tulis awal).
- Risiko 7: deadline 7 Des 03:00 WIB — waktu tersisa ~25 jam; build ini harus selesai
  dalam ~2 jam (target v1). Jangan tambah mode ekstra.

## LANGKAH 4 — BUILD (mulai setelah `makefun record` jalan)
- [ ] record dimulai dari kit dir
- [ ] game/index.html
- [ ] game/styles.css
- [ ] game/src/letters.js
- [ ] game/src/words.js
- [ ] game/src/state.js
- [ ] game/src/render.js
- [ ] game/src/shots.js
- [ ] game/src/main.js
- [ ] main.ts (+ revisi ke-2 untuk thinking_revised)
- [ ] vendor/makefun-game.ts (salin starter, tak diubah)
- [ ] serve.ts, shots.json, LICENSE (MIT starter), README.md
- [ ] screenshots 1-3 (render asli browser)
- [ ] tests + jalankan
- [ ] main.ts lokal → dossier.json OK
- [ ] git init, commit, push, ls-remote verifikasi
- [ ] README badges + About (website + topics)

## LANGKAH 5 — TRANSCRIPT (koreksi 2026-12-06 02:02 WIB)
- `makefun record` DITOLAK server (HTTP 400): kompetisi ini TIDAK memakai recorded
  transcripts — entri meng-upload transcripts sebagai bundle/loose files. Jadi record
  tidak jalan; sesi Muse ini direkam otomatis oleh app (~/agents/.../sessions/);
  parent yang bundle + attach --muse-usage. Log: record.log di work dir.
  Kuota entri akun: 5 of 5 hari ini, hard limit 40 of 40.
- Subagent ini TIDAK bundle/submit; akhiri laporan dengan agent_id + catatan rows masih
  perlu dilampirkan parent.

## LANGKAH 6 — TES & CHECK
- [ ] tests/test-state.mjs lolos
- [ ] MAKEFUN_OUTPUT_DIR=out node main.ts → dossier.json, 0 refusal
- [ ] screenshot: 3 file, ≤256 KiB, 1280x800
- [ ] tanpa referensi http/https di game/
- [ ] game jalan di headless Chrome tanpa error
- [ ] git ls-remote cocok dengan commit lokal
