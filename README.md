# SIHadir

Sistem informasi absensi mahasiswa berbasis web. Mahasiswa memasukkan kode dari dosen dan mengambil foto; kelas luring juga memeriksa lokasi.

## Status proyek

Proyek ini berawal dari figma, lalu dipindahkan ke struktur frontend, backend, dan database.

| Bagian | Keterangan |
|---|---|
| figma | Memuat seluruh fitur di bagian **Fitur** |
| Backend (versi awal) | Menyajikan frontend, login, dan daftar mata kuliah sesuai peran |
| Belum ada di backend | Absensi, izin, rekap, pendaftaran, dan pengelolaan data |

## Fitur 

### Mahasiswa
- Daftar akun, masuk, ubah profil, dan pemulihan kata sandi.
- Beranda berisi persentase kehadiran dan peringatan jika di bawah 75%.
- Isi absensi dengan kode 6 karakter dan foto.
- Riwayat kehadiran dengan pencarian.
- Pengajuan izin atau sakit. Surat dokter wajib untuk sakit.

### Dosen
- Membuka absensi (maksimal 16 pertemuan per mata kuliah), mode daring atau luring.
- Durasi kode 5, 10, 15, atau 30 menit, dengan opsi ganti kode tiap 30 atau 60 detik.
- Layar proyektor, perpanjang 5 menit, tutup sesi, dan tandai hadir manual.
- Melihat foto kehadiran.
- Menyetujui atau menolak izin.
- Rekap, koreksi status, ekspor CSV, dan cetak/PDF.

### Admin
- Mengelola mata kuliah, dengan peringatan jadwal dosen bentrok.
- Mengelola akun dosen dan mahasiswa serta mengatur ulang kata sandi.
- Impor mahasiswa dari CSV (`nama,nim,email`).
- Rekap seluruh mata kuliah dan log koreksi absensi terakhir.

### Umum
- Mode terang dan gelap.
- Login dikunci 30 detik setelah 5 kali gagal.

## Aturan absensi

| Aturan | Nilai |
|---|---|
| Hadir | Absen pada paruh pertama durasi sesi |
| Terlambat | Absen setelah paruh pertama |
| Alfa | Tidak ada catatan absensi |
| Persentase kehadiran | (Hadir + Terlambat) ÷ jumlah pertemuan |
| Batas minimal | 75% |
| Radius kelas luring | 150 meter dari gedung PTIK |
| Akurasi GPS | Maksimal 100 meter |
| Bukti izin | Gambar, atau PDF maksimal 1 MB |

Titik gedung: `1.2656252, 124.8873668` (konstanta `GEDUNG`).

## Teknologi
- Frontend: HTML, CSS, JavaScript
- Backend: Node.js dan Express
- Database: SQLite (`node:sqlite`)

## Struktur folder

```
SIHadir/
├── backend/
│   ├── package.json
│   └── server.js
├── database/
│   ├── buat-database.js
│   ├── skema.sql
│   └── sihadir.db
└── Frontend/
    ├── index.html
    ├── assets/
    ├── css/
    └── js/
```

## Cara menjalankan

Gunakan Node.js versi 22.13 atau lebih baru.

```bash
cd backend
npm install
npm run buat-db    # cukup saat pertama kali menyiapkan database
npm start
```

Buka `http://localhost:3000`. Jangan memakai Live Server, karena API tidak akan berjalan. Untuk mematikan server, tekan `Ctrl + C`.

## API yang tersedia

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/api/login` | Body: `{ "username", "sandi" }`. Mengembalikan `token`, `nama`, `peran` |
| GET | `/api/mata-kuliah` | Header `Authorization: <token>` |

Sesi login disimpan di memori, sehingga hilang saat server dimatikan.

## Keterbatasan prototipe
- Data hanya tersimpan di satu browser.
- Kata sandi tersimpan tanpa enkripsi dan semua pemeriksaan dilakukan di browser.
- Pengiriman kode lupa kata sandi masih simulasi.
- Kamera dan lokasi memerlukan izin pengguna, serta `localhost` atau HTTPS.

## Rencana pengembangan
- [ ] API sesi absensi dan pengiriman kehadiran
- [ ] Validasi kode, waktu, dan lokasi di server
- [ ] Penyimpanan foto dan bukti izin
- [ ] API izin, rekap, dan pengelolaan data
- [ ] Sesi login dengan masa berlaku
#
