# Happy Pixel · Catatan serah terima

**Pekerjaan dihentikan atas permintaan pemilik saat tahap 3 sedang diuji.** Versi lokal dan versi publik berbeda. Buka `index.html` di folder ini untuk melihat tutorial Presiden terbaru.

| Versi | Lokasi | Status |
| --- | --- | --- |
| v4 · tahap 3 | `index.html` dan `Happy Pixel.html` | Hasil lokal yang sama. Tutorial sudah bisa dicoba, masih ada satu kegagalan uji kompatibilitas. Belum diterbitkan. |
| v3 · tahap 2 | [Link game yang aktif](https://kota-amora.ratedpike5.chatgpt.site) dan `arsip/versi-3.html` | Versi publik terakhir saat pengerjaan dihentikan. Belum memuat tutorial. |
| v2 · tahap 1 | `arsip/versi-2.html` | Versi awal lahan kosong dan penyimpanan IndexedDB. |
| v1 | `Kota Amora.html` | Versi pertama dengan kota yang sudah terbangun. Dipakai dalam tes migrasi. |

## Yang sudah selesai

- **Dasar game.** Peta pixel isometrik, jalan, hunian, bisnis, layanan, taman, simulasi warga, pajak, misi, dan surat pribadi. Kota bisa dimainkan dengan membuka HTML hasil build. Versi web juga dapat membuat link hadiah.
- **Tahap 1.** Kota baru dimulai dari rumput dan sungai dengan 5.000 koin dan 0 warga. Progres disimpan di IndexedDB setelah perubahan, setiap 30 detik, dan ketika halaman disembunyikan. Salinan lama dari localStorage dipertahankan. Reset dan pemuatan kota pengganti memerlukan konfirmasi.
- **Tahap 2 sesuai brief awal.** Geser satu jari, zoom dua jari mengikuti titik sentuh, tahan lalu tarik untuk merancang jalan, pratinjau biaya dan saldo, konfirmasi bangun serta bongkar satu objek, urungkan, dan tampilan mendatar. Dukungan layar penuh dan penguncian orientasi mengikuti browser.
- **Tahap 3, implementasi lokal.** Presiden Bima memiliki potret pixel dan dialog enam langkah. Pemain dapat melewati tutorial dan membukanya kembali melalui **Pengaturan → Panduan Presiden**. Progres mengikuti bangunan yang terhubung ke jaringan jalan. Pilihan melewati atau menyelesaikan panduan ikut disimpan.

## Alur tutorial di versi lokal

| Langkah | Target |
| --- | --- |
| 1 | Jalan pertama. Rancangan awal menawarkan 4 ruas dengan konfirmasi. |
| 2 | 3 rumah terhubung ke jalan |
| 3 | Menara air dan PLTB |
| 4 | Toko roti |
| 5 | Taman |
| 6 | Klinik |

Ketuk petak kuning yang disarankan lalu pilih **Bangun**. Rancangan awal dan semua target menghabiskan 4.850 koin. Pada tes yang selesai sebelum pergantian hari, saldo akhir 150 koin tanpa klaim hadiah misi.

## Bug dan hasil uji terakhir

- **Terbuka — dialog menutupi Pengaturan pada alur migrasi v1.** Dalam `tests/stage1.cjs`, muat simpanan kota lama yang seluruh target tutorialnya sudah terpenuhi, tutup dialog migrasi, lalu muat ulang. Tes kehabisan waktu saat mengetuk Pengaturan. Indikasinya, dialog akhir tutorial masih tampil di depan tombol. Belum dipastikan apakah yang perlu disesuaikan adalah perilaku dialog, urutan tes, atau keduanya. Pemeriksaan data lama sebelum titik tersebut lulus. Belum ada bukti progres hilang.
- **Perbedaan target yang terlihat pemain.** Misi lama pertama memberi hadiah setelah 2 rumah. Tutorial Presiden meminta 3 rumah. Dua penghitung itu masih berjalan terpisah.
- **Sudah diperbaiki sebelum pekerjaan dihentikan.** Pada layar 640 × 360, menu sempat menutupi petak panduan. Posisi petak sekarang mengikuti ruang layar yang tersedia. Pengujian tutorial selesai sampai klinik.
- **Lulus pada profil browser uji.** `tests/stage3.cjs` menguji enam ukuran layar, lewati, lanjutkan, batal, urungkan, muat ulang, dan penyelesaian tutorial. Tes sentuh tahap 2 dan pemuatan kota v2 ke v4 juga lulus. Uji kampanye lama lulus.
- **Batas verifikasi.** Pengujian memakai Chromium dengan simulasi sentuh. Belum ada pengujian di HP Android fisik, pengujian tutup paksa Android, atau pengujian publik v4.

## Yang belum dikerjakan

`brief.md` adalah salinan persis dari **Brief Happy Pixel untuk GPT Astra (1).md**. Sejumlah persyaratan tambahan di versi ini belum diterapkan. Gunakan brief tersebut sebagai acuan kebutuhan dan catatan ini sebagai acuan kondisi kode. `README.md` memuat petunjuk yang ditulis saat tahap 2.

- **Jaringan fisik listrik dan air.** Versi ini masih memakai kapasitas kota, menara air, dan PLTB. Belum ada pompa di tepi sungai, kabel, pipa, jangkauan satu petak, indikator putus pasokan per bangunan, atau tampilan jaringan.
- **Bongkar massal.** Belum ada pilihan banyak petak dengan drag, filter jenis objek, dan ringkasan pembongkaran massal. Konfirmasi satu objek dan urungkan sudah tersedia.
- **Misi dan level baru.** Level masih berbasis XP. Syarat tiga misi per level, target warga per level, dan semua kunci bangunan dari brief terbaru belum diterapkan.
- **Loading dan surat.** `loading.js` asli disertakan tanpa perubahan dan belum dipasang pada template. `surat.json` terpisah dan pembaruan surat otomatis belum ada. Surat yang ada memakai profil dan link hadiah.
- **Tahap berikutnya.** PWA, service worker, pembaruan otomatis, koin offline maksimal 8 jam, klaim satu kali, dan tes Android asli belum dikerjakan. Katalog 100 objek belum lengkap. Zona taman hiburan dan editor coaster belum ada.
- **Publikasi.** Tahap 3 belum diterbitkan. Tidak ada perubahan pada link aktif setelah permintaan berhenti.

## Berkas dan cara melanjutkan

- `src/` memuat sumber utama. Logika tutorial dan potret Presiden ada di `src/tutorial.js`. Tata letaknya ada di `src/tutorial.css`. Simulasi ada di `src/model.js`, penyimpanan di `src/storage.js`, kontrol di `src/touch.js`, dan alur permainan di `src/play.js` serta `src/game.js`.
- `assets/` memuat font lokal Jersey 10 dan Nunito beserta lisensi OFL. Bangunan, tanaman, warga, ikon, potret, animasi, dan efek suara dibuat lewat kode. Tidak diperlukan unduhan sprite atau audio dari internet.
- `build.cjs` menyatukan template, gaya, font, dan JavaScript. Jalankan `node build.cjs` dari folder ini untuk membuat ulang `index.html` dan `Happy Pixel.html`. Keduanya merupakan hasil build, jadi lakukan perubahan di `src/`. Build lokal tidak menerbitkan game.
- `tests/` memuat tes. Tes model dapat dijalankan dengan `node tests/campaign.cjs`. Tes browser membutuhkan Playwright dan Chromium. Setelah tersedia, jalankan `node tests/stage3.cjs` untuk tutorial dan `node tests/stage2.cjs` untuk kontrol. `tests/upgrade-v2.cjs` asli mengambil versi lama dari riwayat Git lokal. Salinan HTML yang sama tersedia di `arsip/versi-2.html` jika riwayat Git tidak tersedia.
- `pratinjau/` berisi tangkapan layar pengujian. `work/` berisi alat pemeriksaan lama dan pratinjau awal. Gunakan `index.html` untuk memainkan versi terbaru.
- Database pemain, token, konfigurasi akun, riwayat Git, cache, dan paket npm terpasang tidak disertakan. Untuk memindahkan kota pribadi, gunakan **Pengaturan → Unduh progres** pada browser asal dan **Muat progres** di tujuan. Membuka file lokal tidak otomatis mengambil progres dari situs.

