# TASK.md: Pekerjaan SaumaBox

Disusun 23 Desember 2026 dari pembacaan kode v0.6.1 ditambah perubahan sampai tanggal itu. Yang sudah selesai dicatat di [PROGRESS.md](PROGRESS.md).

**Aturan:** kerjakan berurutan, satu tugas sampai selesai. Setelah diuji, ubah `[ ]` menjadi `[x]` dan tulis berkas yang berubah. Cara menguji ada di [AGENT.md](AGENT.md).

**Dasar temuan:** *diuji* = dibuktikan dengan menjalankan aplikasi pada database sementara. *dari kode* = terbaca di kode, belum dicoba.

## P0: Keamanan dan kehilangan data

- [x] **0.1 Hapus akun contoh** (23 Desember 2026)
  - Akun contoh tidak dibuat lagi. Yang sudah ada dinonaktifkan dan sesinya dihapus saat server menyala, kecuali sandinya sudah diganti. Akun nonaktif ditolak saat login dan saat memakai sesi.
  - Berkas: `server/db_schema.js`, `server/auth.js`, `server/routes/auth.js`
- [x] **0.2 Perbaiki penyiapan pertama** (23 Desember 2026)
  - Formulir muncul bila tidak ada akun aktif, galatnya tampil di formulir, dan bisa dibuka lagi setelah ditutup.
  - Berkas: `server/routes/auth.js`, `public/js/app.js`, `public/js/modules/modal.js`, `README.md`
- [x] **0.3 Keluarkan database dari git dan paket rilis** (23 Desember 2026)
  - Database dan berkas Excel hasil impor tidak dilacak lagi; berkas di komputer tetap ada. Paket dari isi kerja sekarang tidak memuat keduanya dan menampilkan formulir admin.
  - `server/reset-admin.js` memulihkan akses pada instalasi yang terlanjur membawa akun lain.
  - Berkas: `.gitignore`, `data/`, `server/reset-admin.js`, `README.md`
- [ ] **0.3b Bersihkan yang sudah terbit** (menunggu pemilik)
  - Riwayat git dan aset rilis lama masih memuat database serta berkas Excel itu. `docker-compose.yml` juga masih mengunduh paket v0.6.1.
  - Langkah: ganti sandi pemilik, terbitkan rilis baru, lalu putuskan soal riwayat git dan aset rilis lama.
- [x] **0.4 Tutup kunci API** (23 Desember 2026)
  - `GET /api/settings` sekarang perlu login. Beranda memakai `/public-config`, yang tidak memuat kunci.
  - Berkas: `server/routes/settings.js`
- [x] **0.5 Terapkan akses publik di server** (23 Desember 2026)
  - Katalog yang ditutup dijawab 403, termasuk detail, album, artis, dan kategori. `/recent` dan `/stats` hanya memuat katalog yang dibuka. Harga dihapus dari jawaban saat disembunyikan, dan tidak bisa dipakai untuk mengurutkan.
  - `/stats` untuk pengunjung tidak lagi memuat riwayat aktivitas. Seluruh `/api/taxonomy` perlu login.
  - Berkas: `server/publicAccess.js`, `server/routes/{games,cinema,music,web,settings,taxonomy}.js`, `public/js/modules/games.js`
  - Batasan: berkas gambar poster tetap bisa dibuka oleh orang yang tahu alamatnya.
- [ ] **0.6 Jangan menimpa status game** (*diuji*)
  - Masalah: status buatan sendiri dan status kosong berubah menjadi `Purchase` setiap server dinyalakan ulang.
  - Berkas: `server/db.js` (migrasi status)
  - Selesai bila: game berstatus "Hadiah" tetap "Hadiah" setelah dua kali dinyalakan ulang.

## P1: Fungsi yang keliru

- [ ] **1.1 Batasi nama berkas impor** (*dari kode*): `temp_file_id` di `import-execute` digabung ke jalur tanpa `path.basename()`, padahal berkasnya dihapus setelah impor. Berkas: `server/routes/data.js`.
- [ ] **1.2 Harga dari Steam** (*dari kode*): harga dolar dimasukkan ke kolom rupiah, misalnya 59,99 dolar menjadi Rp 60. Berkas: `server/routes/metadata.js`.
- [ ] **1.3 Isian karangan pada metadata** (*dari kode*): rating 8.5, "Steam Creator", dan sejenisnya diisi saat sumber tidak punya datanya. Kosongkan saja. Berkas: `server/routes/metadata.js`.
- [ ] **1.4 Tombol "Uji" yang selalu berhasil** (*dari kode*): TMDB, IGDB, dan Spotify tidak pernah dihubungi. Berkas: `server/routes/{metadata,settings}.js`, `admin.js`. Keputusan pemilik: bangun integrasinya atau hapus isiannya.
- [ ] **1.5 ZIP poster di Docker** (*dari kode*): memakai perintah `zip`, yang tidak dipasang di `Dockerfile` maupun `docker-compose.yml`. Coba dulu di container.
- [ ] **1.6 Gambar tidak ikut dicadangkan** (*dari kode*): cadangan hanya memuat database, dan dengan `Dockerfile` gambarnya hilang saat container dibuat ulang. Pertimbangkan memindahkan unggahan ke `DATA_DIR`.
- [ ] **1.7 Batasi percobaan login** (*dari kode*): saat ini tidak ada batas.
- [ ] **1.8 Pustaka dengan celah yang diketahui** (`npm audit`, 23 Desember 2026: 3 tinggi, 1 sedang). `xlsx` dari npm tidak punya perbaikan, jadi perlu sumber atau pustaka lain. Uji ulang impor dan ekspor sesudahnya.
- [ ] **1.9 Harga game non-PC**: ikut dihitung di total tetapi tidak tampil di kartu dan tabel.
- [ ] **1.10 Teks "Tervalidasi & Sinkron"** di `profile.js` bukan hasil pemeriksaan. Hapus.

- [ ] **1.11 Platform dan status bawaan muncul lagi** (*dari kode*) setelah dihapus, setiap server dinyalakan ulang. Berkas: `server/db_schema.js`.

## P2: Kerapian

- [ ] **2.1 Tes otomatis**: mulai dari P0 (akun, akses publik, status) dengan `node --test` dan `DATA_DIR` sementara. `npm test` sekarang hanya memuat aplikasi.
- [ ] **2.2 Service worker**: hapus `moderation.js` dan `users.js` dari daftar, tambahkan modul yang belum ada, dan ikutkan versi aplikasi pada nama cache.
- [ ] **2.3 Samakan port**: README menulis 3000 untuk lokal, `.env.example` menulis 3088, dan `.env` tidak dibaca aplikasi.
- [ ] **2.4 Klaim di README**: gambar tidak diubah menjadi WebP; format aslinya dipertahankan.
- [ ] **2.5 Hapus sisa yang tidak dipakai**: CSS `login-demo`, tabel dan data contoh `creators`, `reviews`, `reports`, serta pengaturan yang tidak berpengaruh.
- [ ] **2.6 Tombol edit dan hapus** di tile bookmark ponsel menutupi ikon.
- [x] **2.7 Dokumen lama** (23 Desember 2026): `docs/prd/` ditandai sebagai arsip. `docs/design/`, `docs/docker/`, dan prompt pembuat PRD dihapus.

- [ ] **2.9 Avatar pribadi** di `public/images/avatars/` masih dilacak git. Pastikan mana yang bawaan aplikasi, lalu keluarkan sisanya.
- [ ] **2.8 Hapus bookmark** masih memakai `confirm()` bawaan browser. Ganti dengan `showConfirmModal()`. Berkas: `public/js/modules/web.js`.

## Belum dicek

- [ ] Instalasi Docker baru dari rilis v0.6.1
- [ ] Halaman admin di ponsel
- [ ] Kontras warna, ukuran tablet, `prefers-reduced-motion`, dan `forced-colors`

## Keputusan yang ditunggu dari pemilik

1. Apakah riwayat git dan aset rilis lama dibersihkan dari database (0.3b)?
2. Integrasi TMDB, IGDB, dan Spotify: dibangun atau dihapus (1.4)?
3. Apakah banyak akun dengan peran berbeda memang dibutuhkan? Kalau tidak, kolom `role` cukup diabaikan.
4. Apakah judul hero "Katalog Multi-Media Modern & Eksklusif" ingin diganti? Bisa langsung di Pengaturan › Tampilan.
