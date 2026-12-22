# AGENT.md: Aturan kerja di repo SaumaBox

Untuk siapa pun yang mengubah kode di sini, terutama agen AI. Berkas ini menjawab "bagaimana cara bekerja". Istilah, arsitektur, dan model data ada di [CONTEXT.md](CONTEXT.md).

## Baca dulu

| Sebelum | Baca |
|---|---|
| Mengubah apa pun | Berkas ini, lalu [CONTEXT.md](CONTEXT.md) |
| Mengubah tampilan | [DESIGN.md](DESIGN.md) |
| Menambah atau mengubah fitur | [PRD.md](PRD.md) |
| Memilih pekerjaan | [TASK.md](TASK.md) |
| Melanjutkan pekerjaan terakhir atau merilis | [PROGRESS.md](PROGRESS.md) |

`docs/prd/` adalah rencana awal dan banyak yang sudah tidak sesuai kode.

## Yang tidak boleh dilakukan

1. **Jangan menjalankan server atau `npm test` pada `data/` repo.** Isinya data asli pemilik, tidak ada salinannya di git, dan berubah hanya dengan memuat aplikasi. Selalu arahkan `DATA_DIR` ke salinan.
2. **Jangan commit isi `data/`, avatar, atau cover** hasil percobaan, dan jangan membuka commit lama di folder ini: database lokal bisa tertimpa. Pakai `git worktree`.
3. **Jangan commit, push, atau merilis** tanpa diminta pemilik. Push ke `main` langsung sampai ke pengguna, karena updater mengambil kode dari sana.
4. **Jangan mengubah layout, tema, atau warna** tanpa diminta.
5. **Jangan menambah** framework frontend, bundler, ORM, atau server database.
6. **Jangan menulis rahasia di repo**, termasuk sandi uji.

## Menjalankan dan memeriksa

Butuh Node.js 22 ke atas. Siapkan salinan data sekali:

```bash
cp -R data /tmp/saumabox-data
```

Lalu jalankan:

```bash
DATA_DIR=/tmp/saumabox-data PORT=3088 npm run dev
```

| Perintah | Yang dipastikan |
|---|---|
| `node --check <berkas>` | Sintaks JavaScript benar |
| `DATA_DIR=/tmp/saumabox-data npm test` | Aplikasi bisa dimuat. **Bukan** tes fitur |
| `git status --short` | Tidak ada berkas `data/` atau gambar yang ikut berubah |

- Tanpa `PORT`, server memakai 3000. Aplikasi tidak membaca `.env` sendiri, jadi variabel harus diberikan lewat shell atau Docker.
- `DATA_DIR` tidak memindahkan gambar. Unggah dan hapus poster tetap mengenai `public/images/` di repo, jadi hati-hati saat mengujinya.
- Proyek ini tidak punya linter, pemeriksa tipe, atau tes otomatis. Jangan melaporkan ketiganya lulus. Uji perubahan lewat browser atau permintaan API, lalu tulis apa yang benar-benar dicoba.

## Pola kode

### Server (`server/`)

- CommonJS, Express 5, dan `node:sqlite` yang sinkron. Satu berkas rute per domain di `server/routes/`.
- Nilai dari pengguna selalu menjadi parameter `?`. Nama kolom untuk pengurutan diambil dari daftar yang diizinkan, seperti `allowedSortCols`.
- Rute yang mengubah data wajib memakai `requireAuth`. Rute baca yang menampilkan koleksi atau harga wajib mengikuti `getAccess(req)` dari `publicAccess.js`.
- Rute tetap seperti `/categories` ditulis sebelum `/:id`.
- Data masuk dibersihkan dengan fungsi `clean*` di `parser.js`.
- Galat dijawab `{ error: 'kalimat Bahasa Indonesia' }` dengan kode HTTP yang tepat.
- Nama berkas dari pengguna dilewatkan `path.basename()` sebelum digabung ke jalur mana pun.
- Aksi penting dicatat dengan `logActivity(db, aksi, modul, itemId, judul, detail)`.
- Untuk menjalankan program lain, pakai `execFile` dengan daftar argumen, bukan menyusun teks perintah.

### Perubahan skema

Tidak ada berkas migrasi. Semua dijalankan setiap server menyala, jadi harus aman diulang:

1. Tambahkan kolom ke `CREATE TABLE`, supaya instalasi baru memilikinya.
2. Tambahkan pemeriksaan `PRAGMA table_info` dan `ALTER TABLE` di `db_schema.js`, untuk instalasi lama.
3. Jangan menulis `UPDATE` yang bisa menimpa pilihan pengguna saat dijalankan lagi.
4. Uji pada database kosong **dan** salinan database lama, masing-masing dinyalakan dua kali.

### Frontend (`public/`)

- JavaScript biasa tanpa build. Setiap modul menambahkan metode ke objek global dengan `Object.assign(app, { … })`, jadi nama metode harus unik di semua modul.
- Modul baru didaftarkan sebagai `<script>` di `index.html`. CSS baru didaftarkan di `style.css`.
- Semua data yang masuk ke `innerHTML` melewati `escapeHtml()`. Berhati-hatilah menaruh data di dalam `onclick="…"`, karena `escapeHtml()` saja tidak cukup di sana.
- Panggil server lewat `api.get/post/put/…`, bukan `fetch` langsung.
- Pakai fungsi yang sudah ada di `utils.js` dan `modal.js` sebelum membuat yang baru.

### Menambah kolom pada katalog

Kolom baru biasanya perlu disentuh di semua tempat ini:

1. `db.js` dan `db_schema.js`
2. `POST` dan `PUT` di rute domain
3. Impor, ekspor, dan `COLUMN_ALIASES` (`routes/data.js`, `parser.js`)
4. Formulir, tabel, dan kartu di modul domain
5. Detail media di `landing.js`

## Komentar dan bahasa

Teks untuk pengguna berbahasa Indonesia. Nama fungsi dan variabel berbahasa Inggris. Komentar menjelaskan alasan, bukan mengulang kodenya.

## Selesai artinya

1. Perubahan sudah dicoba, bukan hanya dibaca.
2. Tampilan dicek di 375px dan desktop, sebagai pengunjung dan admin.
3. `git status` hanya berisi berkas yang memang diubah.
4. Tugas dicentang di [TASK.md](TASK.md), dan [PROGRESS.md](PROGRESS.md) diperbarui beserta hal yang **belum** dicek.
