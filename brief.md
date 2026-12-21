# Brief Happy Pixel untuk GPT Astra

## Tujuan

Lanjutkan game pixel Happy Pixel (index.html). Ganti nama Kota Amora di judul dan UI game menjadi Happy Pixel. Pertahankan gaya pixel art dan UI yang sudah ada. Game harus bisa dimainkan di Android, dimulai dari lahan kosong, dipandu Presiden, dan punya zona taman hiburan.

## Aturan wajib

- New game: hanya rumput dan sungai, tanpa jalan, bangunan, atau jembatan. 0 warga, 5.000 koin. Save lama jangan dihapus tanpa konfirmasi.
- Tutorial dengan dialog Presiden (potret dan teks, bisa di-skip): jalan, 3 rumah, air dan listrik, toko, taman, klinik.
- Kontrol sentuh: geser, cubit untuk zoom, konfirmasi sebelum membangun atau membongkar. Mode landscape.
- Autosave setiap habis membangun atau membongkar, tiap 30 detik, dan saat aplikasi diminimize. Progres dimuat otomatis saat dibuka lagi. Simpan di IndexedDB dengan nomor versi save, supaya update tidak merusak progres.
- Lancar di HP kelas menengah. Jadikan PWA yang bisa dipasang di layar utama HP.
- Taman hiburan terbuka di level 5: gerbang, jalur, wahana jadi, kios, harga tiket. Editor coaster menyusul, dengan nilai seru, ekstrem, dan mual.

## Jaringan listrik dan air

Dikerjakan di tahap 2 bersama kontrol sentuh, sebelum tutorial.

- Listrik dari PLTB (kincir angin), air dari pompa di tepi sungai. Kabel dan pipa ditarik dengan drag, bebas lewat petak mana saja, termasuk di bawah jalan.
- Bangunan aktif jika listrik dan air yang tersambung ke sumbernya berada paling jauh 1 petak. Berlaku untuk rumah, sekolah, kantor, toko, dan lainnya.
- Tiap sumber punya kapasitas. Jika kurang, pemain harus menambah PLTB atau pompa.
- Bangunan yang tidak tersambung tidak aktif: tanpa penghuni baru dan pemasukan, ada ikon petir atau tetesan air, warga mengeluh, kepuasan turun.
- Mode jaringan menampilkan jalur dan area yang belum terlayani.

## Bongkar dengan drag

- Mode Bongkar: drag untuk memilih banyak petak jalan, kabel, atau pipa sekaligus. Petak terpilih berwarna merah.
- Tampilkan jumlah petak dan koin yang kembali, lalu konfirmasi. Sediakan tombol Undo.
- Pilihan filter (jalan, kabel, pipa, bangunan) supaya tidak salah hapus. Dua jari tetap untuk geser dan zoom.

## Misi dan level

Naik level setelah 3 misi di level itu selesai dan target warga tercapai. Angka di bawah adalah angka awal, disetel setelah dites.

| Level | Syarat naik ke level ini | Terbuka |
| --- | --- | --- |
| 1 | Mulai | Jalan, rumah, PLTB, pompa, kabel, pipa, warung, taman kecil, klinik |
| 2 | 50 warga | TK, minimarket, pohon sakura |
| 3 | 150 warga | Sekolah, pasar, pos polisi, pemadam |
| 4 | 300 warga | Kantor, apartemen, kafe |
| 5 | 500 warga | Taman hiburan dan wahana dasar |
| 7 | 1.000 warga | Mall, stasiun, coaster |
| 10 | 3.000 warga | Bandara dan landmark |

Contoh misi: sambungkan 10 rumah ke listrik dan air, capai kepuasan 80%, kumpulkan 2.000 koin dari toko. Bangunan terkunci tetap terlihat di menu, dengan gembok dan syaratnya.

## Koin tetap jalan saat game ditutup

- Game tidak perlu berjalan di latar belakang. Simpan waktu terakhir bermain, lalu hitung koin dari selisih waktunya saat game dibuka lagi.
- Koin offline = pemasukan bersih per menit × menit pergi, maksimal 8 jam. Tidak boleh bernilai negatif.
- Tampilkan popup “Selama kamu pergi, kota menghasilkan X koin”. Hadiah hanya bisa diklaim sekali.
- Simpan waktu terakhir bersama save, termasuk saat aplikasi diminimize atau dimatikan paksa.

## Deploy Android (wajib sampai bisa dimainkan)

- Hasil akhir: PWA di hosting HTTPS (GitHub Pages atau Netlify), terpasang dan dites di HP Android asli, beserta langkah deploy-nya.
- Service worker menyimpan semua aset supaya bisa dimainkan tanpa internet, dan mengambil versi baru otomatis saat online.
- Lulus tes: bangun, tutup paksa, buka lagi (progres utuh); tunggu 10 menit (koin bertambah); sentuh dan zoom lancar.
- Tidak perlu Play Store atau APK. Game ini hadiah untuk pacarku. Setiap deploy menaikkan nomor versi, dan update tidak boleh menghapus save.

## Loading screen dan surat

- Pakai loading.js (sudah dibuat): animasi rumah pixel lucu sebelum game muncul.
- Surat dariku disimpan di surat.json terpisah, muncul di menu Surat. Surat baru masuk otomatis, dengan tanda belum dibaca.

## Urutan kerja

Berhenti setelah tiap tahap agar bisa dites.

1. Lahan kosong dan autosave.
2. Kontrol sentuh.
3. Tutorial dan Presiden.
4. PWA online, auto update, koin offline, dan tes di HP asli.
5. Bangunan kota, bertahap per kategori.
6. Taman hiburan, lalu editor coaster.

Buat semua bangunan berbasis data (nama, harga, ukuran, level buka, efek) supaya mudah ditambah. Daftar di bawah adalah target jangka panjang, jangan dikerjakan sekaligus.

## 100 hal yang bisa dibangun

### Jalan dan transportasi

1. Jalan tanah
2. Jalan aspal
3. Jalan raya
4. Trotoar
5. Jembatan
6. Lampu lalu lintas
7. Halte bus
8. Terminal bus
9. Stasiun kereta
10. Bandara mini
11. Pelabuhan
12. Parkiran

### Hunian

13. Rumah mungil
14. Rumah keluarga
15. Rumah dengan taman
16. Kos-kosan
17. Rumah susun
18. Apartemen
19. Menara apartemen
20. Vila tepi sungai
21. Rumah pohon
22. Istana wali kota

### Bisnis

23. Warung
24. Minimarket
25. Pasar tradisional
26. Toko roti
27. Kafe
28. Restoran
29. Kedai es krim
30. Toko bunga
31. Toko buku
32. Butik
33. Salon
34. Bengkel
35. Bioskop
36. Mall
37. Hotel
38. Gedung kantor

### Layanan dan utilitas

39. Klinik
40. Rumah sakit
41. Pos polisi
42. Pemadam kebakaran
43. TK
44. Sekolah
45. Universitas
46. Perpustakaan
47. Kantor pos
48. Menara air
49. Kincir angin
50. Panel surya
51. Pengolahan sampah
52. Pengolahan air limbah

### Taman dan dekorasi

53. Pohon sakura
54. Bangku taman
55. Lampu hias
56. Air mancur
57. Kolam ikan
58. Taman bunga
59. Taman bermain
60. Gazebo
61. Patung
62. Menara jam
63. Kebun binatang mini
64. Dermaga pemancingan

### Wahana taman hiburan

65. Gerbang taman hiburan
66. Komidi putar
67. Bianglala
68. Bom-bom car
69. Cangkir putar
70. Kora-kora
71. Ontang-anting
72. Rumah hantu
73. Istana boneka
74. Kereta mini
75. Coaster anak
76. Coaster kayu
77. Coaster baja
78. Coaster air
79. Arung jeram
80. Seluncuran air
81. Kolam ombak
82. Menara jatuh bebas
83. Flying fox
84. Go-kart
85. Bioskop 4D
86. Panggung pertunjukan

### Kios dan fasilitas taman

87. Loket tiket
88. Kios gulali
89. Kios popcorn
90. Kios minuman
91. Toko suvenir
92. Stan permainan lempar
93. Photo booth
94. Toilet
95. Pusat informasi

### Landmark spesial

96. Jembatan cinta
97. Mercusuar
98. Stadion
99. Observatorium
100. Monumen Happy Pixel
