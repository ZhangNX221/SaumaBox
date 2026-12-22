# Progres SaumaBox

Rangkuman pekerjaan redesain antarmuka dan rilis sesudahnya sampai **v0.6.3**. v0.6.0 dikerjakan 9 Desember 2026, v0.6.1 pada 22 Desember, serta v0.6.2 dan v0.6.3 pada 23 Desember 2026.

## Ringkasan status

| Bagian | Status |
|---|---|
| Redesain antarmuka (layout, tema, dan warna tetap) | Selesai, sudah di `main` (`b044753`) |
| Naik versi 0.5.3 ke 0.6.0 dan screenshot README | Selesai, sudah di `main` (`4f716e6`) |
| Rilis [v0.6.0](https://github.com/ZhangNX221/SaumaBox/releases/tag/v0.6.0) dengan aset `saumabox.tar.gz` | Selesai |
| Perbaikan [v0.6.1](https://github.com/ZhangNX221/SaumaBox/releases/tag/v0.6.1) (bagian 6) | Selesai, dirilis |
| Rilis [v0.6.2](https://github.com/ZhangNX221/SaumaBox/releases/tag/v0.6.2) (keamanan dan database keluar dari git) | Selesai, dirilis 23 Desember 2026 |
| Rilis [v0.6.3](https://github.com/ZhangNX221/SaumaBox/releases/tag/v0.6.3) (Status Main dan perbaikan status) | Selesai, dirilis 23 Desember 2026 |
| Instalasi Docker baru dari paket v0.6.2 | Dicoba: penyiapan admin, login, dan `reset-admin.js` berjalan. ZIP poster gagal (TASK 1.5) |

## 1. Permintaan dan pilihan

- **Permintaan:** redesain dengan layout, tema, dan warna yang sama. Yang dihilangkan hanya desain AI slop.
- **Skill yang diminta:** antislop, ponytail, modern-web-guidance, frontend-design, icons8-design, superdesign, immersive, impeccable.
- **Mode antislop:** DURING, yaitu aturan dipakai sambil mengerjakan.
- **Superdesign:** langsung edit kode, tanpa kanvas Superdesign.
- **Ikon:** ikon yang sudah ada tetap dipakai, karena MCP icons8 belum login.

## 2. Arah desain

Katalog media pribadi yang di-host sendiri, bernuansa "lemari koleksi" obsidian dan emas royal `#d4af37`. Tema tetap gelap saja.

- **Emas solid** hanya untuk tombol aksi utama.
- **Tint emas dengan teks emas** untuk posisi aktif: menu, tab, halaman, dan toggle tampilan.
- **Warna lain** datang dari cover koleksi, bukan dari ornamen.

## 3. Yang berubah

- **Token** (`variables.css`): token tint dan hover emas, warna seleksi teks dan scrollbar, latar titik-titik dihapus.
- **Komponen umum:** glow, gradien tombol, efek kartu terangkat, dan label huruf kapital dihapus. Blur tersisa di latar modal saja. Loader disatukan menjadi satu spinner.
- **Beranda:**
  - Hero memakai rak cover dari koleksi sendiri, menggantikan pola sirkuit dan bola cahaya.
  - Jumlah per kategori menjadi tombol.
  - Footer menjadi tiga kolom.
- **Sidebar dan dashboard:** penomoran bagian dihapus, kartu statistik diringkas, ikon dibuat netral.
- **Katalog:** panah ◀ ▶ diganti ikon chevron berlabel, dan tombol "+" di toolbar menjadi tombol sekunder.
- **Mobile:** teks 7–8px dinaikkan ke minimal sekitar 9,5px. Domain bookmark di grid 5 kolom disembunyikan karena selalu terpotong.
- **Aksesibilitas:** Enter dan Spasi untuk `role="button"`, cincin fokus, `prefers-reduced-motion` (spinner tetap berputar pelan), dan outline fokus untuk `forced-colors`.

## 4. Bug lama yang ikut diperbaiki

- **Password salah tidak memunculkan pesan.** Respons 401 dari endpoint login dianggap sesi kedaluwarsa, sehingga modal dibangun ulang. Diperbaiki di `public/js/api.js`, dan pesannya sekarang tampil di form.
- **Tautan GitHub di footer** mengarah ke repo yang tidak ada. Sekarang ke `ZhangNX221/SaumaBox`.
- **Klaim "PBKDF2"** di modal login dihapus.

## 5. Hasil cek

| Yang dicek | Hasil |
|---|---|
| Login kosong, password salah, tombol lihat sandi, login benar | Berfungsi |
| Dropdown Tambah Katalog, dropdown notifikasi, modal tambah game | Terbuka, dan tertutup dengan Escape |
| Tombol jumlah kategori | Di v0.6.0 judul baris tertutup header; sudah diperbaiki (bagian 6) |
| Enter dan Spasi di tile bookmark, Enter di kartu game | Berfungsi, cincin fokus emas 2px terlihat |
| Landing dan dashboard di 375px | Tidak ada scroll horizontal |
| Detector Impeccable pada `public/` | Tidak ada temuan |
| `node --check` semua JS dan `npm test` | Lolos (`npm test` hanya memastikan aplikasi bisa dimuat) |

Belum dicek: kontras warna, ukuran tablet, mode reduced-motion dan forced-colors yang benar-benar aktif, serta tampilan halaman admin di ponsel.

**Koreksi laporan sebelumnya.** Laporan 9 Desember menyebut dua hal yang tidak tepat:

- Tombol jumlah kategori ditulis sudah teruji, padahal baru diuji 22 Desember. Dari uji itulah masalah judul tertutup header ketahuan.
- Font mono ditulis hanya tersisa untuk ID, IP, nama file, dan versi. Kenyataannya masih dipakai juga untuk angka lain. Sudah dirapikan (bagian 6).

## 6. Perbaikan v0.6.1 (22 Desember 2026)

- **Judul baris tertutup header.** Diperbaiki sekali untuk seluruh halaman dengan `scroll-padding-top: 84px` di `sidebar.css`. Judul keempat kategori sekarang terlihat di desktop dan di 375px.
- **Font mono pada angka biasa** (tanggal, harga, ukuran, rating, nomor baris, jumlah) diganti kelas `num` atau `tabular-nums`. Mono tersisa untuk ID, nama file, format berkas, versi, dan username.
- **Badge kartu terpotong di ponsel** ("Androic", "Free EG"). Ini akibat kenaikan ukuran font di v0.6.0. Badge sekarang turun ke baris berikutnya, dan teks yang tetap terlalu panjang diakhiri "...".
- **Status kembar di kartu beranda** ("Free Free") dihapus. Sisi kanan kartu game hanya berisi harga bila ada.
- **Info enkripsi di Profil** dibetulkan dari "PBKDF2 / SHA-256" menjadi scrypt, sesuai `server/auth.js`.
- **Filter aktif di Katalog Web** memakai tint emas, bukan emas solid.

Sesudah v0.6.1: nilai koleksi di beranda dan dashboard menghitung semua game, sama dengan "Estimasi Aset" di Katalog Game (keputusan pengguna).

Cek: tabel dan kartu Game, Cinema, dan Musik tanpa login, serta modal detail game. Setelah login, 12 halaman admin dibuka di 1366px tanpa scroll horizontal; Katalog Web, Genre, Poster, Atur Data, dan Profil juga dilihat lewat screenshot. Halaman admin di ponsel belum dicek.

**Akun contoh dan penyiapan admin** (23 Desember 2026): akun contoh tidak dibuat lagi dan yang lama dinonaktifkan; formulir admin pertama muncul pada database kosong. Dicek lewat API pada database kosong, salinan database repo (dinyalakan dua kali), dan simulasi instalasi lama. Formulirnya dicoba di browser desktop, belum di ponsel dan belum di Docker.

**Database keluar dari git** (23 Desember 2026): database dan berkas Excel hasil impor tidak dilacak lagi, dan ada `server/reset-admin.js`. Simulasi `git pull` pada instalasi lama: ditolak bila database sudah berubah, dan **menghapus database** bila belum berubah. Karena itu langkah khusus ditulis di README dan wajib masuk catatan rilis.

**Akses publik dan kunci API** (23 Desember 2026): pembatasan pengunjung sekarang ditegakkan di server. Diuji lewat API untuk tiap katalog, harga, dan sakelar utama, sebagai pengunjung dan admin. Di browser desktop dicek tampilan pengunjung dengan Cinema dan harga ditutup, 10 halaman admin, dan sesi yang kedaluwarsa. Belum dicek di ponsel dan Docker.

**Status game** (23 Desember 2026, dirilis di v0.6.3): status buatan sendiri dan status kosong tidak lagi berubah menjadi `Purchase`, baik saat server menyala maupun saat game diedit. Diuji dengan dua kali nyala ulang pada salinan database dan database kosong, serta formulir edit di browser desktop.

**Status Main** (23 Desember 2026, dirilis di v0.6.3): game punya status kedua yang terpisah dari kepemilikan. Tanda tamat dan catatan "Playable (60 FPS)" lama dipindahkan otomatis. Tersedia di formulir, tabel, kartu, detail, filter, impor, dan ekspor. Sekalian diperbaiki: menyimpan game emulator atau recomp tidak lagi mengisi platformnya dengan "Steam". Diuji lewat API pada database kosong dan salinan database, serta di browser pada 1366px dan 375px. Belum dicek di Docker.

## 7. Yang tersisa

1. **"Tervalidasi & Sinkron" di Profil** adalah teks tetap, bukan hasil pemeriksaan (`profile.js`).
2. **Harga game non-PC tidak tampil** di kartu dan tabel, padahal ikut dihitung di total nilai koleksi.
3. **CSS `login-demo`** di `login-modal.css` sudah tidak terpakai dan bisa dihapus.
4. **Judul hero** "Katalog Multi-Media Modern & Eksklusif" berasal dari setting `banner_title`, jadi sengaja tidak diubah. Bisa diganti di Pengaturan › Tampilan.
5. **Tombol edit dan hapus** di tile bookmark mobile menutupi ikon. Ini masalah lama.
6. **`/impeccable doctor`** belum dijalankan. Impeccable melaporkan ada masalah setup di proyek ini.

## 8. Catatan rilis

- Tempat versi yang harus diganti: `package.json`, `package-lock.json`, badge README, `docker-compose.yml` (2 baris), footer di `landing.js`, serta `updater.js` (3 tempat dan daftar catatan pembaruan).
- `docker-compose.yml` mengunduh `saumabox.tar.gz` dari rilis, jadi **setiap rilis wajib menyertakan aset itu**. Buat dengan `git archive --format=tar.gz` dari commit rilis, tanpa folder awalan. Sebelum mengunggah, pastikan `tar -tzf saumabox.tar.gz | grep -E 'sqlite|xlsx'` tidak menampilkan apa pun.
- Updater di dalam aplikasi mengambil kode dari `main`, bukan dari rilis.
- `gh release create --target` menolak SHA pendek. Pakai SHA penuh atau nama branch.

## 9. Catatan preview lokal

- Config `saumabox-dev` (port 3088) ada di `.claude/launch.json` pada folder induk.
- **`DATA_DIR` wajib diarahkan ke salinan `data/`.** Server mengubah database setiap kali dijalankan, dan sejak 23 Desember 2026 tidak ada salinannya di git. Ini sempat terjadi di awal pekerjaan: hanya penghitung autoincrement yang bergeser, tidak ada data yang berubah, dan berkasnya sudah dikembalikan ke versi commit.
- Salinan data berada di folder sementara yang bisa terhapus. Kalau hilang, salin ulang isi `data/` ke lokasi `DATA_DIR` sebelum menjalankan preview.
- Akun uji hanya pernah dibuat di salinan itu, tidak di database repo.
