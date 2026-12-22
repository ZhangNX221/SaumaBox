# PRD.md: SaumaBox

Apa yang dibangun, untuk siapa, dan sampai mana. Disusun 23 Desember 2026 dari kode v0.6.1 ditambah perubahan sampai tanggal itu.

Rencana awal (20 Oktober 2026) tetap disimpan di [docs/prd/](docs/prd/00-daftar-isi.md). Kalau isinya berbeda dengan berkas ini, **berkas ini yang berlaku**. Perbedaan utamanya ada di bagian [Beda dengan rencana awal](#beda-dengan-rencana-awal).

## Ringkasan

SaumaBox adalah katalog pribadi untuk game, sinema, musik, dan bookmark web. Pemilik memasangnya di server sendiri, mengisi koleksinya, lalu boleh membukanya untuk dilihat orang lain.

**Masalah yang diselesaikan:** catatan koleksi tersebar di banyak spreadsheet, sulit dicari dari HP, dan tidak punya cadangan.

**Prinsip:**

1. Data milik pemilik: satu berkas SQLite, bisa diunduh dan dipulihkan kapan saja.
2. Ringan dipasang: satu proses Node.js, tanpa server database dan tanpa langkah build.
3. Mudah masuk dan keluar: impor dan ekspor Excel, CSV, serta JSON.

## Pengguna

| Pengguna | Yang dilakukan | Masuk lewat |
|---|---|---|
| Pemilik (admin) | Mengelola semua koleksi, tampilan, data, dan pembaruan | Akun |
| Pengunjung | Melihat koleksi yang dibuka pemilik, tanpa mengubah apa pun | Tanpa akun |

Kolom `role` memang ada di tabel `users`, tetapi belum dipakai: setiap akun aktif punya hak penuh. Peran editor, moderator, dan member **bukan fitur yang berjalan**.

## Fitur dan statusnya

Status: **Ada** = berjalan di kode. **Sebagian** = ada batasan yang ditulis di sebelahnya. Tugas perbaikannya ada di [TASK.md](TASK.md).

### Katalog

| Fitur | Status | Catatan |
|---|---|---|
| Game: PC, Emulator, Recomp, Mobile | Ada | Isian berbeda per jenis; tanda tamat bisa diubah langsung dari daftar |
| Status Main game | Ada | `Playing`, `Playable (60 FPS)` khusus emulator dan recomp, dan `Completed`. Satu pilihan per game, terpisah dari status kepemilikan |
| Sinema: Film, Serial, Anime | Ada | Tanda sudah ditonton bisa diubah langsung dari daftar |
| Musik: semua, per album, per artis | Ada | Tanda favorit bisa diubah langsung dari daftar |
| Katalog web | Ada | Kisi peluncur aplikasi, kategori, sematan, dan favicon otomatis |
| Tampilan poster dan tabel | Ada | Pilihan tersimpan di browser masing-masing |
| Pencarian, filter, urutan, halaman | Ada | Diproses di server, maksimal 100 baris per halaman; katalog web tampil sekaligus |
| Total harga game | Ada | Menjumlahkan **semua** game, sesuai keputusan pemilik. Di Katalog Game mengikuti filter |
| Harga pada kartu dan tabel | Sebagian | Hanya tampil untuk game PC, padahal harga jenis lain ikut dijumlahkan |
| ID item (`G-001`, `C-001`, `M-001`, `W-001`) | Ada | Berasal dari `id` database |
| Hapus banyak sekaligus | Sebagian | Tersedia untuk poster. Untuk game baru ada API-nya |

### Data dan gambar

| Fitur | Status | Catatan |
|---|---|---|
| Impor Excel, CSV, JSON | Ada | Pratinjau, lalu mencocokkan kolom |
| Ekspor Excel, CSV, JSON | Ada | Per modul |
| Cadangkan dan pulihkan database | Ada | Diperiksa integritasnya; database lama disimpan sebelum ditimpa |
| Gambar ikut dalam cadangan | Belum | Cadangan `.sqlite` tidak memuat poster dan avatar |
| Galeri poster | Ada | Unggah, tautkan lewat ID, kompres, hapus, dan unduh ZIP |
| Kompresi gambar sampai 200 KB | Ada | Format berkas asli dipertahankan, tidak diubah menjadi WebP |
| Isi otomatis dari Steam, Wikipedia, TVMaze, iTunes | Sebagian | Harga Steam masih dalam dolar tetapi masuk ke kolom rupiah |
| Integrasi TMDB, IGDB, Spotify | Belum | Kunci bisa disimpan, tetapi belum pernah dipakai. Tombol "Uji" selalu menjawab berhasil |

### Akun, akses, dan sistem

| Fitur | Status | Catatan |
|---|---|---|
| Login, sesi 7 atau 30 hari, ganti sandi, foto profil | Ada | Sandi di-hash dengan scrypt |
| Penyiapan admin pertama | Ada | Muncul bila tidak ada akun aktif. Akses bisa dipulihkan lewat `server/reset-admin.js` |
| Sakelar akses publik | Ada | Ditegakkan di server. Berkas gambar poster tetap terbuka bagi yang tahu alamatnya |
| Nama aplikasi, logo, dan banner | Ada | Pengaturan › Tampilan |
| Kelola genre, platform, status | Sebagian | Platform dan status bawaan yang dihapus muncul lagi saat server dinyalakan ulang |
| Pembaruan dari dalam aplikasi | Ada | Mengambil kode dari branch `main` |
| Dipasang sebagai PWA | Sebagian | Berkas statis yang pernah dibuka tersimpan; data tetap perlu server |

## Kebutuhan nonfungsional

| Aspek | Ketentuan |
|---|---|
| Runtime | Node.js 22 ke atas |
| Perangkat | HP mulai lebar 375px sampai desktop, tanpa gulir horizontal pada halaman |
| Bahasa | Indonesia |
| Tema | Gelap saja |
| Aksesibilitas | Bisa dipakai dengan keyboard, fokus terlihat, menghormati `prefers-reduced-motion` |
| Kapasitas | Dipakai pribadi, satu proses. Belum ada uji beban, jadi tidak ada angka yang dijanjikan |
| Pemasangan | Docker Compose (termasuk CasaOS dan ZimaOS), PM2, atau `npm start` |

## Di luar cakupan

- Memutar, mengunduh, atau menyimpan berkas game, film, dan musik. SaumaBox hanya mencatat.
- Banyak pemilik katalog dalam satu instalasi.
- Layanan cloud bersama.
- Ulasan pengunjung dan moderasi. Tabel `reviews` dan `reports` hanya sisa rencana lama tanpa halaman.

## Kriteria rilis berikutnya

1. Semua tugas **P0** di [TASK.md](TASK.md) selesai.
2. Instalasi Docker baru dari paket rilis sudah dicoba sampai pemilik bisa login.
3. Instalasi baru tidak memuat akun, sesi, atau koleksi milik orang lain.

## Beda dengan rencana awal

| Rencana di `docs/prd/` | Kenyataan sekarang |
|---|---|
| Endpoint `/api/admin/*` dan `/api/public/*` | `/api/games`, `/api/cinema`, dan seterusnya. Membaca terbuka, menulis perlu login |
| Halaman `/admin/*`, `/catalog/*` | Satu halaman tanpa alamat per menu |
| Tiga katalog, tiga jenis game | Ditambah katalog web dan game Mobile |
| Total harga hanya game yang dibeli | Semua game |
| Urutan banyak kolom, `Ctrl+K`, dan pintasan `?` | Tidak ada. Pengurutan satu kolom |
| Pembatasan 100 permintaan per menit | Tidak ada |
| Catatan perubahan sebelum dan sesudah | `activity_log` hanya mencatat aksi dan judul |
| Mode luring dengan antrean penulisan, notifikasi push | Tidak ada |
