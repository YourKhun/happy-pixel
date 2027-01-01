# Handoff — Happy Pixel Jalur B

## v6.10.0 · 1 Januari 2027

Kandidat lokal v6.10.0 di atas v6.9.0 (`edcf204`), rilis sebelumnya yang sudah berhasil dipublikasikan. Kandidat ini belum di-push, diberi tag atau di-deploy. Tunggu persetujuan Rafi sebelum publikasi.

- Bahasa Indonesia, kanal B, database `HappyPixel`. Prioritas 4 dan 5 mencakup konflik save antartab, pemulihan setelah keluar, optimasi kota besar, kurva harga, pajak dan XP. Lihat [PROGRESS.md](PROGRESS.md) untuk angka dan daftar suite.
- Jalankan `node build.cjs` sebelum pengujian. 8 suite lulus dari folder `tests/` dengan perintah `node tests/<nama>.cjs` untuk setiap berkas. Daftarnya meliputi `release.cjs`, `stage6-drag-build.cjs`, `stage6-audio.cjs`, `utility-range.cjs`, `stage6-move-and-coins.cjs`, `city-stress.cjs`, `economy.cjs`, `upgrade-city.cjs`.
- `tests/city-stress.cjs` menguji peta padat, gerakan kamera 3×, sprite, pemulihan dan konflik antartab. `tests/economy.cjs` mencakup 60 hari ekonomi serta rute semua misi. `tests/upgrade-city.cjs` menjalankan HTML dan service worker dari commit rilis sebelumnya di loopback, lalu menguji pembaruan nyata di origin uji yang sama. Commit lama harus tersedia di Git lokal.
- Pengujian memakai Windows PowerShell 5.1, Node, Brave headless dan profil OS sementara. Layar emulasi mencakup 320×568, 360×740, 390×844, 568×320 dan 844×390. Salinan layar HP lokal ada di `work/priority45/`. Tidak ada perangkat Android/iOS yang terdeteksi, ADB tidak tersedia. Uji HP fisik, Safari/iOS asli, dan verifikasi kandidat di server rilis masih tertunda.
- Uji fisik yang disarankan memakai kota uji terpisah. Coba zoom dan geser pada 3×, pindah aplikasi saat menyimpan, buka lagi dalam orientasi berbeda, dan pastikan dialog konflik dapat mengunduh salinan lalu memuat versi terbaru. Pertahankan semua save pemain.
- Jalur B tetap khusus GitHub Pages. Pertahankan `loading.js` dan `surat.json`. Jangan menyisipkan surat ke HTML atau menghubungkan jalur ini ke itch.io.

Bagian berikut merekam status saat kandidat lama disiapkan.

## v6.9.0 · 31 Desember 2026

Kandidat lokal pada `main` di `YourKhun/happy-pixel` melanjutkan patch save `95542ef`. Rilis daring terakhir yang dicatat adalah v6.8.0 (`f9b4cc7`). Bahasa Indonesia, kanal B dan basis data `HappyPixel`. Belum ada push atau deploy untuk kandidat ini.

Prioritas 3 selesai dan diuji secara lokal. Lihat [PROGRESS.md](PROGRESS.md) untuk tabel radius, formula, hasil simulasi dan daftar suite. Semua angka dihitung saat `calculate()` berjalan. Pertahankan `SAVE_VERSION=3`, `DB_SCHEMA=1`, slot `original`, migrasi v1/v2 serta kode `HP3:`. Jangan memakai profil browser atau save pemain asli.

- `src/model.js` menghitung cakupan, penerima unik, kapasitas pendidikan, pekerjaan dan pendapatan. Perpustakaan aktif menambah paling banyak 1 XP per hari saat pergantian hari.
- `src/world.js` menggambar radius saat pasang, pindah dan inspeksi. Kamera kembali ke posisi semula saat dialog ditutup. `src/game.js` serta `src/style.css` menampilkan rincian dan ringkasan di Kepuasan serta Kelola.
- Ulangi `node build.cjs` lalu jalankan suite yang dicatat di progres dari root repo. `tests/release.cjs` menguji simpanan lama, layanan, simulasi 60 hari dan UI. Gunakan HTTP loopback dengan profil OS sementara. Uji HP fisik dan verifikasi daring setelah rilis masih tertunda.
- Pertahankan `loading.js` dan `surat.json`. Jangan menyisipkan surat ke HTML atau mencetak konten pribadi. Perlakukan semua file yang dilacak sebagai materi yang dapat diakses publik.
- Tunggu izin eksplisit Rafi untuk push ke GitHub Pages. Jalur B tidak boleh dihubungkan ke itch.io. Jangan menyalin konfigurasi deploy Public ke sini. Setelah rilis, cek versi, pembaruan cache dan pemuatan kota uji di Pages.
