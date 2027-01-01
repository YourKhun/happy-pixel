# Happy Pixel · Catatan Status & Serah Terima (`v6.10.0`)

## v6.10.0 · 1 Januari 2027

Kandidat lokal v6.10.0 di atas v6.9.0 (`edcf204`), rilis sebelumnya yang sudah berhasil dipublikasikan. Kandidat ini belum di-push, diberi tag atau di-deploy. Tunggu persetujuan Rafi sebelum publikasi. Lihat [HANDOFF.md](HANDOFF.md).

### Prioritas 4 — simpanan dan performa

- Dua tab sebelumnya bisa menimpa progres satu sama lain. Dalam uji reproduksi, saldo 6.000.000 di kedua penyimpanan berubah menjadi 17. Sekarang `src/storage.js` memeriksa salinan terakhir yang dibaca tab dan membandingkan isi IndexedDB dalam transaksi tulis. Tab yang tertinggal menjeda penyimpanan. Ketuk indikator untuk menyimpan salinan JSON terlebih dulu atau memuat progres terbaru.
- Saat halaman ponsel disembunyikan atau ditutup, catatan sementara di `localStorage` melindungi transaksi yang terputus. Pemulihan hanya berlaku jika kedua sumber masih sesuai. Format tetap v3, `DB_SCHEMA=1`, slot `original`, kompatibel dengan v1/v2, tapak lama, hadiah, pohon Natal dan kode `HP3:`. Uji juga mencakup sepuluh penyimpanan beruntun, format masa depan, putus transaksi, serta kasus saat hanya satu penyimpanan tersedia.
- `src/world.js` memakai ulang data petak dan bayangan serta mengganti sprite lama saat peningkatan. `src/model.js` menghitung jumlah per jenis sekali, membandingkan jarak kuadrat, dan memakai ulang kandidat pendidikan. Simulasi memakai ulang hasil hitung kota saat populasi stabil.
- Pengukuran di PC, Brave headless, profil OS sementara dan HTTP loopback. Kota uji berisi 845 petak, 358 hunian/bisnis, dan 78 penyedia layanan area. Angka median di bawah berasal dari pemanggilan JavaScript untuk menggambar peta. Waktu presentasi layar dan FPS perangkat fisik dapat berbeda.
- Median penghitungan kota 3,8 → 3,2 ms, menggambar peta 8,1 → 3,4 ms dan mode bangun 13,3 → 4,6 ms. Pengukuran satu save asinkron besar memerlukan 209 ms pada uji terakhir. Hasil bergantung pada beban mesin.

### Prioritas 5 — ekonomi dan level

- Setelah empat kenaikan, harga berulang naik linear. Batas hunian 2,6× harga dasar, bisnis 3×, utilitas dan layanan berulang 2×. Tiga rumah pertama tetap 350 koin. Rumah ke-20 berubah dari 1.230 ke 810 dan menara air ke-20 dari 2.980 ke 1.540. Pompa ke-20 naik dari 460 ke 830. Pengembalian 50% tetap berdasarkan biaya yang tercatat saat membeli.
- Tarif bawaan tetap 9%, 11%, dan 2%. Di atas ambang, tambahan tarif efektif menjadi `selisih / (1 + selisih / skala)`, dengan skala 6 untuk pajak warga dan bisnis, 2 untuk pajak bangunan. Panel Kelola mempratinjau perubahan saldo harian dan sisa XP ke level berikutnya. Hadiah offline menandai interval yang sudah dihitung untuk mencegah penghitungan ganda. Batas 8 jam per sesi dan 16 jam per 24 jam tetap berlaku.
- Misi 1–4 memberi 20, 25, 30, dan 35 XP. Misi 5–8 memberi 40 XP, lalu misi 9–15 memberi 50 XP. Dekorasi sejenis setelah yang pertama memberi 4 XP ketika memecahkan rekor jumlah terpasang. Setiap level tetap membutuhkan 100 XP. Progres yang sudah diperoleh tidak diubah.
- Simulasi memakai langkah 5 menit game. Kota awal dengan enam ruas jalan, panen tiap tiga jam, tanpa hadiah misi atau belanja tambahan, memiliki saldo 1.732 / 2.524 / 5.560 / 9.520 pada hari berlalu ke-1 / 7 / 30 / 60. Skenario kota besar dengan pajak bawaan dan tanpa panen bertahan di 2.024 warga, 94% kepuasan dan surplus harian 1.284. Pada 1.200 warga, pajak maksimal menurunkan target populasi dari 2.024 menjadi 1.325.
- Simulasi 15 misi dimulai dengan 5.000 koin dan bonus tutorial, tanpa hibah atau pendapatan offline. Dengan ekspansi hunian dan kantor bergantian, misi 9 selesai pada hari 23 dan misi 15 pada hari 34 dengan 1.548 warga dan saldo 10.318. Uji lain yang membeli kapasitas lebih awal selesai pada hari 39. Angka ini bergantung pada tata kota, frekuensi panen dan urutan belanja.

### Verifikasi

- 8 suite lulus dari folder `tests/` dengan perintah `node tests/<nama>.cjs` untuk setiap berkas. Daftarnya meliputi `release.cjs`, `stage6-drag-build.cjs`, `stage6-audio.cjs`, `utility-range.cjs`, `stage6-move-and-coins.cjs`, `city-stress.cjs`, `economy.cjs`, `upgrade-city.cjs`.
- `tests/city-stress.cjs` menguji peta padat, gerakan kamera 3×, sprite, pemulihan dan konflik antartab. `tests/economy.cjs` mencakup 60 hari ekonomi serta rute semua misi. `tests/upgrade-city.cjs` menjalankan HTML dan service worker dari commit rilis sebelumnya di loopback, lalu menguji pembaruan nyata di origin uji yang sama. Commit lama harus tersedia di Git lokal.
- Pengujian memakai Windows PowerShell 5.1, Node, Brave headless dan profil OS sementara. Layar emulasi mencakup 320×568, 360×740, 390×844, 568×320 dan 844×390. Salinan layar HP lokal ada di `work/priority45/`. Tidak ada perangkat Android/iOS yang terdeteksi, ADB tidak tersedia. Uji HP fisik, Safari/iOS asli, dan verifikasi kandidat di server rilis masih tertunda.
- Uji fisik yang disarankan memakai kota uji terpisah. Coba zoom dan geser pada 3×, pindah aplikasi saat menyimpan, buka lagi dalam orientasi berbeda, dan pastikan dialog konflik dapat mengunduh salinan lalu memuat versi terbaru. Pertahankan semua save pemain.
- Jalur B tetap khusus GitHub Pages. Pertahankan `loading.js` dan `surat.json`. Jangan menyisipkan surat ke HTML atau menghubungkan jalur ini ke itch.io.

## v6.9.0 · 31 Desember 2026

Kandidat lokal Prioritas 3 di atas patch save `95542ef`. Belum di-push atau dirilis. Lihat [HANDOFF.md](HANDOFF.md) untuk langkah berikutnya.

### Pengaruh penempatan layanan

Layanan dan penerimanya harus aktif di jaringan jalan dengan listrik dan air. Radius dihitung dari pusat tapak ke pusat tapak dengan toleransi 0,25 petak. Setiap kenaikan tingkat bangunan menambah satu petak hingga tingkat 3. Pratinjau pemasangan, pemindahan dan inspeksi menampilkan batas area. Warna abu-abu menandakan jaringan belum siap.

| Layanan | Radius tingkat 1–3 | Dampak di dalam jangkauan |
| --- | --- | --- |
| Pos polisi | 5–7 | +1 koin/hari per hunian atau bisnis dan hingga +2 kepuasan kota |
| Pemadam kebakaran | 6–8 | +1 koin/hari per hunian atau bisnis dan hingga +2 kepuasan kota |
| Kantor pos | 5–7 | +2 koin/hari per bisnis dan hingga +2 kepuasan kota dari hunian serta bisnis |
| Halte bus | 4–6 | +2 lowongan per hunian dan +1 per bisnis |
| Parkiran | 4–6 | +1 lowongan per hunian dan +2 per bisnis |
| TK, terbuka di Lv. 2 | 4–6 | 120 tempat per tingkat |
| Sekolah, Lv. 3 | 7–9 | 250 tempat per tingkat |
| Perpustakaan, Lv. 5 | 9–11 | 320 tempat per tingkat dan +1 XP per hari untuk seluruh kota, berapa pun jumlah perpustakaan aktif |

Untuk polisi, pemadam, dan pos, setiap jenis memberi `round(2 × jumlah bangunan aktif terjangkau / jumlah seluruh hunian dan bisnis aktif)`. Tanpa penerima nilainya nol. Total maksimal +6 menggantikan bonus datar lama. Satu penerima hanya mendapat satu bonus per jenis. Jika area tumpang tindih, penyedia terdekat mendapat kredit. Pendidikan mengisi daya tampung hunian terdekat mulai dari fasilitas dengan radius terkecil. Setiap tempat dihitung satu kali. Kontribusi toko buku tetap berlaku untuk seluruh kota.

Inspeksi menunjukkan jumlah hunian dan bisnis terjangkau, bonus, dan status sambungan. Ketuk hunian atau bisnis untuk mengecek layanan yang diterima. Kepuasan menunjukkan cakupan dan poin. Kelola menyertakan penghasilan area dalam saldo harian, tambahan lowongan, pendidikan efektif, dan XP harian.

### Hasil uji lokal

- Build dan pengujian memakai Windows PowerShell 5.1, Node, Playwright dan Brave headless. Semua profil OS sementara, asal HTTP loopback, dan kota uji sintetis. Cakupan visual meliputi layar 320×568, 390×844, 568×320, 844×390 dan 1280×720. Bukti lokal ada di `work/priority3/`.
- Uji rilis mencakup 8 layanan, radius dan tumpang tindih, putus jalan/listrik/air secara terpisah, XP tengah malam, ketuk dialog, kamera, 51 bangunan aktif, 16 teaser terlihat, 55 terkunci, jembatan utara Lv. 3, 15 misi, tutorial dan pemulihan save.
- Simulasi 60 hari memakai tarif bawaan, tanpa panen koin manual. Skenario awal dengan utilitas berlebih menghasilkan 288 koin dan biaya 309 per hari (−21). Setelah panel surya turun dari tingkat 3 ke 2 dan satu kantor naik dari tingkat 1 ke 2, bonus area memberi 15 dari 350 koin pendapatan awal (4,3%), +6 kepuasan, +12 lowongan, dan +1 XP per hari. Hari 1, 7, 30 dan 60 mencapai 144 warga, 77% kepuasan dan surplus 75 per hari. Saldo naik dari 10.000 ke 14.500. Angka ini khusus tata kota uji tersebut.
- Format save tetap `SAVE_VERSION=3`, `DB_SCHEMA=1`, slot `original`. Migrasi v1/v2, ekspor dan impor ulang v3 dan kode `HP3:` mempertahankan tapak lama 1×1 balai kota dan kafe, `christmasTree` serta `claimed`. Semua bonus dihitung ulang dari bangunan sehingga tidak ada data area baru di save.
- Belum diuji pada HP fisik, Safari/iOS asli atau rilis daring ini. Emulasi sentuh memakai Chromium.
- Jalur B lulus 5 suite di `tests/` yakni `release.cjs`, `utility-range.cjs`, `stage6-move-and-coins.cjs`, `stage6-drag-build.cjs` dan `stage6-audio.cjs`.
- `loading.js` dan `surat.json` tetap utuh. Build Jalur B tidak menyisipkan berkas surat ke HTML. Jalur B hanya untuk GitHub Pages.

## v6.8.1 · 30 Desember 2026

Status: **siap lokal (ter-commit lokal, belum di-push/deploy ke GitHub Pages)**. File `loading.js` dan `surat.json` asli tetap utuh tidak diubah.

- **Perlindungan simpanan & kode save (`src/storage.js`, `src/game.js`, `src/play.js`):** menambahkan **Salin/Tempel Kode Save (`HP3:`)** di Pengaturan (mendukung non-ASCII/emoji, checksum v3) serta permintaan `navigator.storage.persist()` non-blocking saat startup.
- **Hasil uji lokal:** `node build.cjs` (`397 KiB + sw.js`), `tests/release.cjs` (termasuk uji round-trip kode save `HP3:`), `tests/utility-range.cjs`, `tests/stage6-move-and-coins.cjs`, `tests/stage6-drag-build.cjs`, `tests/stage6-audio.cjs` → **PASS**.

## v6.8.0 · 30 Desember 2026

Status: **sudah di-push ke GitHub Pages (`f9b4cc7`)**. File `loading.js` dan `surat.json` asli tetap utuh tidak diubah.

- **Wave 2 aktif (`src/buildings.js`, `src/wave2.js`, `src/pixel.js`, `src/props.js`, `src/icons.js`, `src/world.js`, `src/life.js`):** 27 bangunan, jalan, jembatan, layanan, dan dekorasi baru aktif (total **51 bangunan aktif**: 24 Wave 1 + 27 Wave 2) lengkap dengan sprite isometrik pixel art (sadar musim salju & glow malam) dan ikon auto-crop.
- **Jalan, jembatan & seberang sungai (`src/model.js`, `src/storage.js`, `src/play.js`, `src/touch.js`, `src/audio.js`):** 5 tipe jalan/jembatan Wave 2 tergabung ke jaringan utilitas (`isRoad` / `isDragRoad` / `isBridge`), **`future_bridge`** dapat dipasang/dibongkar di petak sungai (`y === -4` / `-5`), dan **lahan seberang sungai (`y <= -6`) terbuka otomatis di Level 3** (papan kunci tersembunyi otomatis di Lv. 3+).
- **Menu bangun lebih rapi (`src/game.js`):** `#build` hanya menampilkan item aktif (`wave <= 2`) + **16 teaser Wave 3** (Wave 4–5 tetap terkunci di `lockedTeasers`, total 55 terkunci).
- **Misi 11–15 (`src/model.js`):** 5 misi baru hingga target **1.200 warga** (`serviceBonus` mencakup `future_post_office` dan `future_parking_lot`, maks. `6`). `SAVE_VERSION = 3` tetap kompatibel dengan save v1/v2/v3.
- **Hasil uji lokal (30 Desember 2026, Brave desktop + Playwright profil sementara, tanpa save pemain asli):**
  - `node build.cjs` → **PASS** (`Happy Pixel v6.8 · 394 KiB (+ sw.js)`).
  - `tests/release.cjs`, `tests/utility-range.cjs`, `tests/stage6-move-and-coins.cjs`, `tests/stage6-drag-build.cjs`, `tests/stage6-audio.cjs` → **PASS**.
  - Verifikasi HTTP loopback (`verify-wave2.cjs` di scratch) → **PASS** (metadata `6.8.0` / Jalur `B` / `HappyPixel`, surat terjadwal termuat lewat HTTP, migrasi real **v1 → v3** & **v2 → v3** dengan jembatan lama & baru utuh, 15 misi, 27 Wave 2 aktif, 55 terkunci).
- **Batasan uji:** **perangkat HP fisik** dan **deploy live Jalur B `v6.8.0`** belum diuji (menunggu persetujuan push).

## v6.7.0 · 30 Desember 2026

Status: **sudah di-push ke GitHub Pages (`6f35170`)**. File `loading.js` dan `surat.json` asli tetap utuh tidak diubah.

- **Katalog, utilitas & gameplay:** Sumber katalog ada di `src/buildings.js` (106 entri: Gelombang 1 membuka 24 bangunan berdasarkan level kota, 82 entri Gelombang 2–5 terkunci sebagai teaser). Sebelas bangunan memakai gambar baru. Tutorial memakai pompa air (`pump`) dan warung (`stall`), tetap kompatibel dengan `water`/`shop` lama. Tombol **Ambil Semua** memanen koin seluruh kota (maks. 30 partikel, tanpa bisa di-rewind undo). Kabel listrik dan pipa air mengikuti jaringan jalan yang tersambung. Gedung lama mempertahankan luas petaknya (mis. `cafe` lama `1×1`, `hall` v1 `1×1`).
- **UX bar bangunan:** Mouse wheel vertikal di bar bangunan (`#build`) langsung menggeser daftar kartu ke samping tanpa mengubah zoom kamera, dilengkapi tombol panah **`‹` / `›`** saat daftar meluap (posisi scroll dipertahankan dalam kategori yang sama).
- **Penyimpanan & migrasi:** Format simpanan **v3** (`SAVE_VERSION = 3`) membaca dan memigrasikan **v1** dan **v2**. `DB_NAME = 'HappyPixel'`, `DB_SCHEMA = 1`, serta slot `original` dipertahankan. Setiap simpan memeriksa checksum FNV-1a dan membaca kembali data, serta menjaga salinan sebelumnya (`original.previous` / `.previous`). Gunakan profil sementara untuk uji dan jangan hapus data pemain.
- **Pembaruan Jalur B:** `src/updates.js` (`RELEASE_CHANNEL = 'B'`, `GAME_VERSION = '6.7.0'`) memeriksa `version.json` saat dibuka, online kembali, dan tiap 10 menit (tidak di-cache SW). Mendukung `notes_special` dan sumber terpisah `HappyPixel.specialNotesURL` (opsional, saat ini `notes_special: []`). Terbitkan build terlebih dahulu, pastikan game dapat dimainkan, lalu terbitkan `version.json` yang sesuai.
- **Hasil uji lokal (30 Desember 2026, Brave desktop + Playwright profil sementara, tanpa save pemain asli):**
  - `node build.cjs` → **PASS** (`Happy Pixel v6.7 · 359 KiB (+ sw.js)`).
  - `tests/release.cjs` → **PASS** (panen sentuh/off-screen/kamera, checksum v3 + `previous` + migrasi v2 + kuota + retry/pemulihan, catatan rilis Jalur B `notes_special` & `specialNotesURL`, Later, blokir reload saat simpan gagal, reload aman, offline SW, tutorial + bonus, 24 aktif + 82 terkunci + layanan + footprint lama, pemulihan saat 2 salinan terbaru rusak, ekspor/impor Pengaturan).
  - `tests/utility-range.cjs`, `tests/stage6-move-and-coins.cjs`, `tests/stage6-drag-build.cjs`, `tests/stage6-audio.cjs` → **PASS**.
  - Verifikasi profil uji HTTP tambahan (`verify-b-v67.cjs`) → **PASS** (metadata `6.7.0` / Jalur `B` / `HappyPixel`, surat terjadwal `surat-natal-2026` & `surat-tahun-baru-2027` termuat lewat HTTP, scroll wheel & panah `‹` / `›` bar bangunan, migrasi real **v1 → v3** & **v2 → v3** dengan footprint lama & Pohon Natal 2026 utuh).
- **Catatan & batasan uji:**
  - `build.cjs` tidak lagi menyisipkan isi `surat.json` ke dalam `index.html` (dimuat lewat HTTP/HTTPS dan di-cache oleh `sw.js`). Oleh karena itu, 2 tes lama berbasis `file://` (`tests/stage6-xmas-northlock.cjs` & `tests/stage6-newyear-letters.cjs`) gagal saat dijalankan lewat `file://`, namun surat terjadwal lulus verifikasi lewat HTTP loopback.
  - Uji layar sentuh memakai emulasi Playwright; **pengujian perangkat HP fisik** (Android Chrome / iPhone Safari) dan **deploy live Jalur B `v6.7.0`** masih terbuka.
  - Perubahan pada GitHub Pages (`YourKhun/happy-pixel`) dan unggahan HTML5 di itch.io (`YourKhun/happy-pixel-public`) memiliki siklus rilis terpisah.

## Riwayat sebelum v6.7.0

**Status pada v6.6** **Happy Pixel v6.6** sudah **live dan bisa dimainkan** di GitHub Pages **`YourKhun/happy-pixel`**. File `loading.js` asli tetap utuh tidak tersentuh.

| Versi | Lokasi | Status |
| --- | --- | --- |
| **v6.6** | [https://yourkhun.github.io/happy-pixel/](https://yourkhun.github.io/happy-pixel/) · `index.html` & `Happy Pixel.html` | **Live di GitHub Pages** (`main`). Pohon Natal limited kini memakai tombol **Simpan** (kebal *bulldozer*, tidak bisa hilang, bisa dipasang lagi kapan saja walau di luar musim dingin). |
| v6.5 | Riwayat Git `fd3c3fe` | Radius jangkauan & pulsa aliran listrik, air, dan utilitas di peta + info keterjangkauan di `inspect()` & `manage()`. |
| v6.4 | Riwayat Git `20cbb2e` | Surat terjadwal otomatis (`mulai` + `isi64` anti-spoiler) dan **Event Kembang Api Tahun Baru**. |
| v6.3 | Riwayat Git `27e048e` | Perbaikan tap iOS Safari, 3-way drag-to-build, pratinjau merah saat koin kurang, plus seluruh fitur `v6.2`. |
| v6.2 | Riwayat Git `1684a31` | Pohon Natal tahunan + plakat, seberang sungai terkunci, lagu & SFX, Mode Pindah, multi-petak, Bundaran HI, Pajak RI, Salju & Natal. |
| v5 | `arsip/versi-5.html` · tag `backup-v5-pre-a` | Arsip cadangan sebelum perbaikan anti-exploit. |
| v3 · tahap 2 | `arsip/versi-3.html` | Arsip kontrol sentuh tahap 2. |
| v2 · tahap 1 | `arsip/versi-2.html` | Arsip lahan kosong & IndexedDB. |
| v1 | `Kota Amora.html` | Arsip kota awal (dipakai tes migrasi). |

---

## Ringkasan Fitur yang Sudah Live (`v6.2`)

- **Dasar & Penyimpanan:** kota baru dimulai dari lahan kosong + sungai (`5.000` koin, `0` warga), 1 akun permanen (`slot = 'original'`), autosave IndexedDB (`DB_NAME='HappyPixel'`, `DB_SCHEMA=1`, `SAVE_VERSION=2`), kompatibel migrasi save `v1`, `v2`, `v3`, `v5`, dan `v6` tanpa menghapus bangunan lama.
- **PWA Android & iPhone:** `manifest.webmanifest`, `sw.js` auto-update & main offline, ikon `192`/`512`/`maskable`/`apple-touch-icon.png` (`180×180`), safe-area notch iOS, anti-zoom gestur iOS, `loading.js` terpasang utuh.
- **Surat Otomatis & Terjadwal (`src/pwa.js`, `surat.json`):** disinkron otomatis saat online, mendukung `mulai` (`"YYYY-MM-DD"`) untuk jadwal buka otomatis dan `isi64` (Base64 UTF-8) agar pesan pribadi Natal (25 Des 2026) & Tahun Baru (1 Jan 2027) tidak *spoiler* di GitHub publik. Validasi waktu server saat online mencegah *spoiler* dini lewat ubah jam HP.
- **Event Kembang Api Tahun Baru (`v6.4`, 1–3 Januari):** kembang api pixel (**hati**, *double peony*, & *starburst*, hormat hemat baterai) otomatis menyala tepat **1 Jan `00.00`** jika game sedang terbuka (walau paused) atau saat dibuka pada tanggal 1 Jan (`newyear-show-YYYY`), langit siang meredup jadi senja romantis, SFX `firework` & `newyear`, hadiah `+500 koin` (1×/tahun), dan tombol putar ulang sepanjang 1 Jan.
- **Tutorial Wajib 7 Langkah:** form nama wali kota & kota → Jalan (4 ruas) → **Kantor Wali Kota (`2×2`, gratis)** → 3 Rumah → Air & Listrik → Toko roti → Taman → Klinik (`2×2`) + bonus `+1.000` koin.
- **Multi-Petak (`1×1`–`4×4`) & Pratinjau Hijau/Merah:** bangunan lama tetap `1×1`, bangunan baru memakai ukuran baru. Termasuk **Kantor Wali Kota** (4 tingkat visual: Lv 1/3/6/10) dan **Bundaran HI (`3×3`, Lv 3, `+8%` bisnis, `+120` hijau)**.
- **Teaser Terkunci (🔒):** Pabrik (`2×2`), PLTN (`3×3`, Lv 8), Monas (`3×3`, Lv 8), dan Istana Presiden (`4×4`, Lv 10).
- **Mode Pindah + Undo 10 Detik:** tombol **Pindah** di sebelah **Bongkar** & di detail bangunan. Biaya 10% (Lv 1), 15% (Lv 2), 20% (Lv 3+), gratis untuk dekorasi & Kantor Wali Kota. Level, koin, & timer tetap utuh.
- **Perbaikan Koin Melayang:** tinggi atap & masker klik dihitung langsung saat menggambar (`spriteOf` di `src/world.js` & `src/pixel.js`) tanpa `getImageData()`, kebal *canvas farbling*.
- **Pajak Indonesia Terpisah & Kepuasan:** PPh 21, PPN & PPh Badan, PBB-P2 + *Catatan Pajak RI (Akuntansi)*, plus kepuasan 3 ekspresi dengan rincian alasan.
- **Anti-Abuse & Ekonomi Cozy:** koin per bangunan (tiap 1 jam game, maks 3 jam, *tap-swipe*), koin offline maks 8 jam/kunjungan (16 jam/24 jam), refund 50% dari `b.paid`, anti build-demolish farming (`peak` / `peakUpgrades`), ledger `claimed`, validasi `Date` server hanya saat online (tanpa hukuman saat offline).
- **Musim Salju, Event Natal & Pohon Natal Tahunan:** musim salju otomatis di Desember (toggle hemat baterai), Presiden Bima bertopi Santa, Pohon Natal **dihapus dari menu Level 1**, diklaim 1×/tahun (`christmasTree[YYYY]`), berplakat tahun (`2026`/`2027`), gratis pindah, wajib centang konfirmasi sebelum dibongkar. Save lama dengan pohon Natal otomatis tercatat `2026`.
- **Lahan Seberang Sungai Terkunci:** `y <= -6` terkunci lewat `NORTH_BANK_LOCKED = true` di `src/model.js` dengan papan `Seberang Sungai · Terkunci / Tunggu update berikutnya` (save V1 lama tetap tidak terkunci).
- **Musik Latar & Efek Suara (`src/audio.js`):** BGM musiman prosedural (kotak musik Natal & kota cozy hangat, filter malam lebih lembut) + 12 efek suara interaktif (`tap`, `open`, `close`, `error`, `build`, `coin`, `pick`, `move`, `undo`, `demolish`, `upgrade`, `win`). Kontrol terpisah di **Pengaturan**.
- **Drag-to-Build iOS & Pratinjau Merah (`v6.3`):** perbaikan `lostpointercapture` Safari iOS & toleransi ketuk `14px`, drag langsung dari kartu menu `#build` (diagonal & horizontal scroll aman), tahan-geser di peta (`220ms`), geser pratinjau hidup (`pendingDrag`), serta pratinjau sprite bangunan transparan di atas petak merah saat koin kurang (`Bangun` terkunci otomatis).

---

## Pratinjau di GitHub

Seluruh tangkapan layar terbaru tersimpan di folder `pratinjau/` (`v64-*.png`, `v63-*.png`, `v62-*.png`) dan ditampilkan langsung di [README.md](README.md) agar perkembangan game mudah dilihat di halaman repo GitHub.

---

## Hasil Uji Terakhir (`v6.4`)

Seluruh **16/16 suite otomatis** lulus tanpa error:
- `tests/stage6-newyear-letters.cjs` — jadwal surat `mulai` & `isi64` verbatim (termasuk `</3`), proteksi jam server online, kembang api live `00.00` & saat dibuka 1 Jan, hadiah `+500` 1×, replay, tanpa spam di reload ke-2
- `tests/stage6-drag-build.cjs` — ketahanan `lostpointercapture` iOS Safari, drag dari kartu `#build`, tahan-geser peta, geser pratinjau hidup, dan pratinjau merah koin kurang
- `tests/stage6-xmas-northlock.cjs` — Pohon Natal tahunan, plakat tahun, proteksi bongkar, kunci seberang sungai, migrasi save lama
- `tests/stage6-audio.cjs` — unlock audio, BGM musiman, 12 SFX, toggle independen, persistensi & pause saat tab tersembunyi
- `tests/stage6-move-and-coins.cjs` — anti-farbling koin atap (pan/zoom/reload/ketuk/bongkar) & Mode Pindah + Undo 10 detik
- `tests/stage6-multitile.cjs` — multi-petak `1×1`–`4×4`, Kantor Wali Kota 4 tingkat, Bundaran HI `3×3`, teaser terkunci
- `tests/stage6-christmas-tax.cjs` — musim salju, event Natal, pajak RI terpisah & APBD
- `tests/step1-cozy.cjs`, `tests/exploit-and-save.cjs`, `tests/stage4.cjs`, `tests/stage3.cjs`, `tests/stage2.cjs`, `tests/stage1.cjs`, `tests/upgrade-v2.cjs`, `tests/campaign.cjs`, `tests/play.cjs`

---

## Roadmap lama sebelum Gelombang 1

1. **Audit daftar 24 bangunan baru** (menunggu daftar lengkap dari pemilik).
2. **Buka lahan seberang sungai** (`NORTH_BANK_LOCKED = false` di `src/model.js`).
3. **Industri/Pabrik, PLTN (Lv 8), Monas (Lv 8), & Istana Presiden (Lv 10).**
4. **3 musim tambahan** (Hujan, Kemarau, Semi) & **event tahunan lainnya** (Ulang Tahun 5 Jan, Anniversary 27 Jan, Imlek, Ramadan, Lebaran, 17 Agustus).
5. **Jaringan kabel/pipa fisik, bongkar massal, distrik baru, & taman hiburan/coaster.**

> **Aturan rilis:** setiap kali merilis update baru, naikkan `"version"` di `package.json`, jalankan `node build.cjs`, perbarui screenshot `pratinjau/`, dan perbarui bagian **Pratinjau Terbaru** & **Apa yang Baru** di `README.md` serta `PROGRESS.md`.
