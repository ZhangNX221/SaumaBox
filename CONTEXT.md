# CONTEXT.md: Memahami SaumaBox

Latar yang perlu diketahui sebelum membaca kodenya: istilah, susunan, model data, dan jebakannya. Aturan mengubah kode ada di [AGENT.md](AGENT.md). Status pekerjaan ada di [TASK.md](TASK.md) dan [PROGRESS.md](PROGRESS.md).

## Produknya

Katalog pribadi untuk game, sinema, musik, dan bookmark web, dipasang di server milik sendiri. Satu pemilik mengisi, pengunjung hanya melihat. Banyak dipakai di server rumahan seperti CasaOS dan ZimaOS.

## Istilah

| Istilah | Arti | Di kode |
|---|---|---|
| Cinema | Film, serial, dan anime | tabel `cinema`, `type` `MOVIE`, `SERIES`, `ANIME` |
| Recomp | Port tidak resmi agar game konsol berjalan langsung di PC | `games.type = 'RECOMP'` |
| Emulator | Game konsol yang dimainkan lewat emulator | `games.type = 'EMULATOR'` |
| Status | Cara memiliki game: `Purchase`, `Free`, `Wishlist`, dan lainnya | `games.status`, `ownership_statuses` |
| Status Main | Sejauh mana game dimainkan: `Playing`, `Playable (60 FPS)` (khusus emulator dan recomp), `Completed`, atau kosong. Terpisah dari Status | `games.play_status` |
| Tamat | Sama dengan Status Main `Completed`. `completed` selalu dihitung dari `play_status` | `games.completed` |
| Taksonomi | Menu Genre, Poster, Platform, dan Status | `taxonomy.js`, `routes/taxonomy.js` |
| Poster, cover | Berkas gambar di `public/images/covers/` | kolom `cover_url` |
| ID item | Kode tampilan seperti `G-001`, dihitung dari `id` | `formatItemCode`, `parseItemCode` |
| Akses publik | Sakelar yang mengatur katalog mana yang terlihat pengunjung | `app_settings`, kunci `public_*` |
| Investasi koleksi | Jumlah harga semua game | `stats.totals.spending` |

## Susunan

```
Browser: index.html → utils.js, api.js, app.js, lalu modules/*.js
   │  /api/*
Express: server/index.js → authMiddleware → server/routes/*.js
   │
node:sqlite: data/saumabox.sqlite        gambar: public/images/{covers,avatars}/
```

| Berkas server | Isi |
|---|---|
| `index.js` | Rute, health check, berkas statis, penutupan aman |
| `db.js` | Koneksi, tabel inti, migrasi, pengaturan bawaan |
| `db_schema.js` | Tabel dan kolom tambahan, serta data contoh |
| `auth.js` | Hash scrypt, sesi, `requireAuth` |
| `publicAccess.js` | Menentukan katalog dan harga yang boleh dilihat pengunjung |
| `parser.js`, `excel.js` | Pembersihan data, CSV, Excel, pencocokan kolom |
| `reset-admin.js` | Alat baris perintah untuk memulihkan akses admin |
| `imageOptimizer.js` | Kompresi dengan sharp |

| Rute | Membaca | Mengubah |
|---|---|---|
| `/api/games`, `/api/cinema`, `/api/music`, `/api/web` | Mengikuti akses publik | Login |
| `/api/settings` | Login | Login |
| `/api/settings/stats`, `/recent` | Terbuka, isinya mengikuti akses publik | – |
| `/api/settings/public-config`, `/version` | Terbuka | – |
| `/api/taxonomy` | Login | Login |
| `/api/data` | Login | Login |
| `/api/metadata` | Login | – |
| `/api/auth` | Status sesi terbuka | Login, kecuali masuk dan penyiapan |
| `/api/health`, `/healthz` | Terbuka | – |

### Frontend

- Satu objek global `app`. Keadaan ada di `app.state`, dan `app.navigate(tab)` menggambar ulang `#view-container`.
- Tidak ada alamat per menu. Memuat ulang halaman mengembalikan ke Dashboard atau Beranda.
- Tombol login sengaja tidak ditampilkan ke pengunjung. Cara membukanya: `Ctrl/Cmd+Shift+L`, `#login` atau `#admin` di alamat, atau klik logo tiga kali.
- Katalog web menyimpan keadaannya di `app.stateWeb`, bukan `app.state.web`.
- Notifikasi hanya tersimpan di browser (`localStorage`).

### Sesi

Login membuat token di tabel `sessions`. Token dikirim lewat cookie `saumabox_token` **dan** disimpan di `localStorage` untuk header `Authorization`. Cookie dibutuhkan karena unduhan cadangan membuka alamat langsung.

## Model data

| Tabel | Isi | Catatan |
|---|---|---|
| `games`, `cinema`, `music` | Koleksi | Berdiri sendiri, tanpa relasi |
| `web_bookmarks` | Bookmark | Disematkan dulu, lalu `sort_order` |
| `genres`, `platforms`, `ownership_statuses` | Pilihan pada formulir | Disalin sebagai **teks** ke koleksi; mengganti nama tidak mengubah koleksi lama |
| `users`, `sessions` | Akun dan sesi | Hanya `status = 'active'` yang bisa masuk. `role` belum diperiksa |
| `app_settings` | Pengaturan kunci dan nilai | Semua nilai teks, termasuk `'true'` dan `'false'` |
| `activity_log` | Riwayat aksi | Tanpa isi sebelum dan sesudah |
| `creators`, `reviews`, `reports` | Sisa rencana lama | Hanya berisi data contoh, tanpa halaman |

- `price` berupa bilangan bulat rupiah. `size_gb` berupa **teks** karena boleh `TBA`, sehingga urutannya mengikuti abjad.
- `rating` 0–10, atau `NULL` bila belum ada.
- Tanggal bawaan SQLite memakai UTC.
- Pengaturan `language`, `currency`, `items_per_page`, dan `public_show_ratings` tersimpan tetapi belum berpengaruh.

## Yang terjadi setiap server menyala

1. Tabel dan kolom yang belum ada dibuat.
2. Empat status dari versi awal (`Completed`, `Playable (60 FPS)`, `Playable`, `Installed`) diganti ke status kepemilikan dan Status Main yang sesuai, kecuali namanya didaftarkan di menu Status.
3. Platform dan status bawaan yang tidak ada ditambahkan lagi, jadi yang sudah dihapus lewat menu akan muncul kembali.
4. Data contoh diisi: genre, kreator, ulasan, aduan, dan bookmark bila tabelnya kosong.
5. Akun contoh dari v0.6.1 ke bawah dinonaktifkan bila sandinya belum diganti.

Karena itu, sekadar memuat aplikasi bisa mengubah database.

## Pemasangan

| Cara | Kode | Data dan gambar |
|---|---|---|
| Docker Compose, CasaOS, ZimaOS | Paket rilis `saumabox.tar.gz`, diunduh saat pertama menyala | Seluruh `/app` tersimpan di host |
| `Dockerfile` | Disalin ke image | Hanya `/app/data` yang menjadi volume; gambar di `public/images/` hilang bila container dibuat ulang |
| PM2 | Folder git | Di folder itu. Tetap satu proses, sesuai `ecosystem.config.js` |

Port di dalam container 3000, di host 3088. Contoh di `.env.example` memakai 3088, sedangkan bawaan kode 3000.

**Pembaruan dari aplikasi:** dengan folder `.git`, server menjalankan `git pull origin main`. Tanpa `.git`, server mengunduh arsip `main`, menimpa kode tanpa menyentuh `data/`, lalu berhenti supaya dinyalakan ulang oleh Docker.

## Keputusan yang sudah diambil

| Keputusan | Alasan |
|---|---|
| SQLite bawaan Node, tanpa ORM | Satu berkas, mudah dicadangkan, tanpa modul database yang perlu dikompilasi |
| Tanpa framework dan build | Paket rilis langsung bisa dijalankan |
| Satu proses | Menghindari beberapa proses menulis ke SQLite |
| Tema gelap saja | Pilihan pemilik |
| Nilai koleksi menghitung semua game | Pilihan pemilik, supaya sama dengan Katalog Game |

## Jebakan

- **`data/saumabox.sqlite` pernah dilacak git** sampai v0.6.1. Membuka commit lama bisa menimpa database lokal, dan kembali ke `main` bisa menghapusnya. Pakai `git worktree` untuk melihat versi lama.
- **Tidak ada akun bawaan.** Formulir penyiapan muncul bila tidak ada akun aktif. Instalasi dari v0.6.1 ke bawah tidak menampilkannya, karena sudah membawa akun lain; pemulihannya lewat `server/reset-admin.js`.
- **Gambar poster selalu terbuka.** Menutup katalog menutup datanya, tetapi berkas di `public/images/` tetap bisa dibuka lewat alamatnya.
- **Service worker** memakai nama cache tetap `saumabox-v1.3.0`, dan daftarnya masih menyebut dua modul yang sudah dihapus.

Rencana perbaikannya ada di [TASK.md](TASK.md).
