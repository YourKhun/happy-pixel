# Panduan Deploy PWA Happy Pixel (Android)

Game ini siap dipasang sebagai PWA (Progressive Web App) di layar utama HP Android melalui hosting HTTPS gratis (**GitHub Pages** atau **Netlify**).

## Berkas yang perlu diunggah ke hosting

Pastikan seluruh berkas berikut ikut diunggah dalam satu folder root situs:

- `index.html`
- `sw.js`
- `manifest.webmanifest`
- `surat.json`
- `icons/icon-192.png`
- `icons/icon-512.png`
- `icons/icon-maskable-512.png`

## Setiap kali melakukan pembaruan (wajib naikkan versi)

1. Ubah `"version"` di `package.json` (misalnya `5.0.0` → `5.1.0`).
2. Jalankan `node build.cjs`.
   - Ini otomatis memperbarui `index.html`, `Happy Pixel.html`, dan nama cache di `sw.js`.
   - Nomor versi save IndexedDB tidak diubah, jadi **save pemain tidak akan terhapus**.
3. Unggah ulang hasil build ke hosting. Saat HP online, Service Worker akan mengambil versi baru secara otomatis.

## Cara mengirim surat baru (`surat.json`)

Buka `surat.json`, tambahkan objek baru di akhir array dengan `id` baru yang unik, lalu unggah `surat.json`:

```json
[
  {
    "id": "surat-1",
    "judul": "Untuk kamu",
    "tanggal": "Hari pertama",
    "isi": "Isi surat pertama..."
  },
  {
    "id": "surat-2",
    "judul": "Kangen kamu",
    "tanggal": "25 Desember",
    "isi": "Halo Wali Kota, semangat ya hari ini ♡"
  }
]
```

Saat game dibuka dalam keadaan online, surat baru otomatis masuk ke menu **Surat** dengan tanda belum dibaca.

## Opsi A · Deploy ke Netlify (paling cepat)

1. Jalankan `node build.cjs`.
2. Kumpulkan file di atas (`index.html`, `sw.js`, `manifest.webmanifest`, `surat.json`, dan folder `icons/`) ke satu folder deploy.
3. Buka [app.netlify.com/drop](https://app.netlify.com/drop) lalu drag-and-drop folder tersebut (atau hubungkan ke repo GitHub).
4. Buka URL HTTPS yang diberikan Netlify di **Chrome Android**.

## Opsi B · Deploy ke GitHub Pages

1. Push isi folder proyek ini ke repository GitHub (branch `main`).
2. Buka **Settings → Pages → Build and deployment**.
3. Pilih **Deploy from a branch**, pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
4. Tunggu ±1 menit lalu buka `https://<username>.github.io/<nama-repo>/` di **Chrome Android**.

## Cara pasang & tes di HP Android asli

1. Buka link HTTPS di **Chrome Android**.
2. Ketuk menu **⋮ → Tambahkan ke layar utama** (atau tombol **Pengaturan → Pasang di layar utama** di dalam game).
3. Buka **Happy Pixel** dari ikon di layar utama (otomatis layar penuh mendatar).
4. **Tes tutup paksa:** bangun 1 jalan/rumah, tutup paksa aplikasi dari daftar Recent Apps, buka lagi → progres utuh.
5. **Tes offline:** aktifkan Mode Pesawat, buka ikon Happy Pixel → tetap terbuka dan bisa dimainkan.
6. **Tes koin offline (10 menit):** pastikan kota punya pemasukan bersih positif (cek di **Kelola → Koin offline / menit**), tutup aplikasi selama 10 menit, lalu buka lagi → popup *"Selama kamu pergi, kota menghasilkan X koin"* muncul dan hanya bisa diklaim sekali.
