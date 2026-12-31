# Handoff — Happy Pixel Jalur B

## v6.9.0 · 31 Desember 2026

Kandidat lokal pada `main` di `YourKhun/happy-pixel` melanjutkan patch save `95542ef`. Rilis daring terakhir yang dicatat adalah v6.8.0 (`f9b4cc7`). Bahasa Indonesia, kanal B dan basis data `HappyPixel`. Belum ada push atau deploy untuk kandidat ini.

Prioritas 3 selesai dan diuji secara lokal. Lihat [PROGRESS.md](PROGRESS.md) untuk tabel radius, formula, hasil simulasi dan daftar suite. Semua angka dihitung saat `calculate()` berjalan. Pertahankan `SAVE_VERSION=3`, `DB_SCHEMA=1`, slot `original`, migrasi v1/v2 serta kode `HP3:`. Jangan memakai profil browser atau save pemain asli.

- `src/model.js` menghitung cakupan, penerima unik, kapasitas pendidikan, pekerjaan dan pendapatan. Perpustakaan aktif menambah paling banyak 1 XP per hari saat pergantian hari.
- `src/world.js` menggambar radius saat pasang, pindah dan inspeksi. Kamera kembali ke posisi semula saat dialog ditutup. `src/game.js` serta `src/style.css` menampilkan rincian dan ringkasan di Kepuasan serta Kelola.
- Ulangi `node build.cjs` lalu jalankan suite yang dicatat di progres dari root repo. `tests/release.cjs` menguji simpanan lama, layanan, simulasi 60 hari dan UI. Gunakan HTTP loopback dengan profil OS sementara. Uji HP fisik dan verifikasi daring setelah rilis masih tertunda.
- Pertahankan `loading.js` dan `surat.json`. Jangan menyisipkan surat ke HTML atau mencetak konten pribadi. Perlakukan semua file yang dilacak sebagai materi yang dapat diakses publik.
- Tunggu izin eksplisit Rafi untuk push ke GitHub Pages. Jalur B tidak boleh dihubungkan ke itch.io. Jangan menyalin konfigurasi deploy Public ke sini. Setelah rilis, cek versi, pembaruan cache dan pemuatan kota uji di Pages.
