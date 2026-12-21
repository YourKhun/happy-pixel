# Happy Pixel · Tahap 2

[Main langsung dari HP](https://kota-amora.ratedpike5.chatgpt.site)

Buka **Happy Pixel.html** atau **index.html** untuk tes lokal. **Kota Amora.html** tetap tersedia sebagai arsip versi pertama. Progres di situs dan file lokal terpisah.

## Menguji tahap 2

1. Buka link di HP. Putar ke samping atau ketuk **Mendatar**. Jika browser tidak mendukung penguncian orientasi, aktifkan rotasi otomatis di HP lalu putar perangkat.
2. Geser dengan satu jari. Cubit atau renggangkan dua jari di atas petak yang ingin kamu lihat. Gerakan ini tetap berfungsi selama menu bangun terbuka.
3. Pilih **Jalan**. Ketuk satu petak, atau tahan sejenak lalu tarik untuk menggambar beberapa ruas. Periksa jalur yang disorot, biaya, dan saldo akhir. Pilih **Batal** untuk membatalkan seluruh jalur, atau **Bangun** untuk menerapkannya.
4. Pilih **Hunian** dan ketuk petak di sisi jalan. Putar HP saat pratinjau terbuka. Pastikan lokasi dan biaya tetap sama sebelum menekan **Bangun**.
5. Pilih **Bongkar**, lalu ketuk rumah. Bandingkan jumlah pengembalian koin dengan saldo. Tekan **Batal** untuk mempertahankan rumah atau **Bongkar** untuk melepasnya.

## Memeriksa penyimpanan

1. Kota baru berisi rumput dan sungai, dengan 0 warga dan 5.000 koin. Jika kota lama terbuka, pilih **Pengaturan → Kota baru** dan konfirmasi. Kamu dapat mengunduh progres sebelum melanjutkan.
2. Bangun satu ruas jalan di mana saja di darat. Ketuk **Selesai**, lalu bangun rumah di samping jalan. Konfirmasikan setiap pembangunan. Saldo menjadi 4.600 koin.
3. Tutup tab, lalu buka kembali link yang sama di browser yang sama. Rumah, jalan, dan saldo harus kembali.
4. Bongkar rumah, konfirmasi, lalu muat ulang halaman. Jalan harus tetap ada dan saldo menjadi 4.775 koin, selama hari belum berganti.

Game menyimpan progres di IndexedDB sesudah perubahan, setiap 30 detik, dan saat halaman disembunyikan. Waktu terakhir tersimpan terlihat di **Pengaturan**. Progres versi pertama disalin tanpa menghapus sumbernya. Bila terdeteksi, salinan itu dapat dipulihkan melalui **Muat salinan kota lama**.

## Membuat hadiah

1. Ketuk potret di kiri atas.
2. Isi nama kota, nama wali kota, dan surat.
3. Di situs, pilih **Buat link hadiah**, lalu **Salin link** dan kirim lewat chat pribadi. Jika membuka file lokal, pilih **Unduh hadiah** untuk membuat salinan yang bisa dimainkan tanpa internet.

Kota hadiah mulai dari hari pertama. Surat bisa dibuka di menu **Surat**. Siapa pun yang memiliki link atau file hadiah bisa membacanya. Kirim link lengkap termasuk bagian setelah tanda pagar. Mengubah surat setelah membuat link tidak mengubah isi link yang sudah dikirim.

## Main sebagai wali kota

- Bangun jalan terlebih dahulu, lalu ketuk **Hunian**. Bangun dua rumah di petak bertanda +. Gunakan **Cari lahan** untuk menuju petak kosong.
- Tekan **Selesai** untuk kembali ke menu utama dan ambil hadiah di **Misi**. Ada 10 misi. Taman Cinta terbuka setelah misi kesembilan.
- Tahan lalu tarik jalan dari petak kosong. Jaringan utama dimulai dari ruas pertama yang masih ada. Kota lama tetap memakai Balai Kota. Ketuk bangunan untuk meningkatkan kapasitasnya atau membongkarnya.
- Di **Kelola**, atur pajak dan layanan. Lihat kebutuhan warga di bagian bawah panel. Pendapatan dan biaya masuk ke kas setiap tengah malam.
- Geser peta untuk menjelajah. Cubit layar atau putar roda tetikus untuk mengatur zoom. Tekan Spasi untuk jeda, angka 1–6 untuk menu bangun, dan Esc untuk menutup panel.

## Menyimpan kota

Progres tersimpan di browser yang digunakan. Sebelum memindahkan atau mengganti file, gunakan **Pengaturan → Unduh progres**. Gunakan **Muat progres** untuk memulihkannya.

## Mengembangkan game

Sunting `src/` lalu jalankan `node build.cjs` untuk membuat ulang kedua file HTML. Font Jersey 10 dan Nunito disertakan bersama lisensi OFL di `assets/`. Tidak ada layanan eksternal yang dibutuhkan saat bermain.

- `node tests/stage2.cjs` menguji gestur sentuh, rotasi, pratinjau, konfirmasi bangun dan bongkar, serta ukuran layar. Tambahkan URL untuk menguji situs.
- `node tests/upgrade-v2.cjs` memeriksa progres tahap 1 setelah memperbarui game.
- `node tests/stage1.cjs` menguji lahan kosong, simpan otomatis, buka ulang, dan pemulihan versi pertama. Gunakan `node tests/stage1.cjs URL --timer` untuk menyertakan pengujian 30 detik di situs.
- `node tests/campaign.cjs` menguji lahan kosong serta kompatibilitas misi dan layanan di kota lama.
- `node tests/play.cjs` menggunakan Playwright dengan Chromium untuk menguji antarmuka, salinan hadiah, dan penyimpanan. Atur variabel lingkungan `BROWSER_BIN` jika lokasi Chromium berbeda dari bawaan Playwright.

