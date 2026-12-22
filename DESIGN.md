# DESIGN.md: SaumaBox

Sistem desain yang dipakai aplikasi sejak v0.6.0. Sumber kebenarannya adalah [public/css/modules/variables.css](public/css/modules/variables.css). Kalau nilai di sini berbeda, ikuti CSS lalu perbaiki berkas ini.

## Arah

**Lemari koleksi pribadi**: permukaan obsidian yang tenang dengan satu aksen emas royal dari logo kubus. Warna lain datang dari cover koleksi, bukan dari ornamen.

Layout, tema gelap, dan warna sudah ditetapkan pemilik. Jangan diubah tanpa diminta.

## Aturan emas

| Pemakaian | Gaya |
|---|---|
| Aksi utama | Emas solid, teks `--accent-inverse`. Idealnya satu per layar |
| Posisi aktif: menu, tab, halaman, filter, toggle | `--accent-tint` dengan teks emas |
| Fokus keyboard | Garis 2px `--focus-ring`, jarak 2px |
| Hiasan | Tidak dipakai |

## Token

### Warna

| Token | Nilai | Untuk |
|---|---|---|
| `--bg-primary` | `#09090b` | Latar halaman |
| `--bg-surface` | `#121316` | Kartu, modal, navigasi bawah |
| `--bg-surface-elevated` | `#1a1b20` | Isian, tombol sekunder |
| `--bg-surface-hover` | `#22242b` | Hover |
| `--border-color` / `--border-subtle` | `#272830` / `#1e1f26` | Garis tepi / pemisah di dalam kartu |
| `--text-primary` | `#f8fafc` | Judul dan isi |
| `--text-secondary` | `#cbd5e1` | Teks pendukung |
| `--text-muted` | `#94a3b8` | Keterangan dan placeholder |
| `--accent-color` / `--accent-hover` | `#d4af37` / `#e2c158` | Emas / hover emas |
| `--accent-tint` / `--accent-tint-strong` | emas 12% / 20% | Posisi aktif |
| `--accent-inverse` | `#090a0f` | Teks di atas emas |

Warna badge memakai pasangan `--badge-*-bg` dan `--badge-*-text`. Pemilihannya lewat `getPlatformBadgeClass`, `getStatusBadgeClass`, `getPlayStatusBadge`, dan `getCinemaTypeBadgeClass` di [utils.js](public/js/utils.js), jadi jangan menulis warna badge langsung di modul.

### Bentuk, jarak, dan lapisan

| Kelompok | Nilai |
|---|---|
| Radius | kartu 12px, kontrol 8px, badge 6px, pil 9999px |
| Jarak | 4, 8, 16, 24, 32, 48px (`--space-xs` sampai `--space-2xl`) |
| Bayangan | `--shadow-float` hanya untuk yang melayang, misalnya menu dan dialog |
| Lapisan (`z-index`) | navigasi bawah 900, latar sidebar 998, modal 1200 |

## Tipografi

- **Outfit** (400–800) untuk semua teks, termasuk angka. Ukuran dasar 14px.
- **JetBrains Mono** (`.font-mono`) hanya untuk ID item, nama berkas, format berkas, versi, dan username.
- Tanggal, harga, ukuran, rating, dan jumlah memakai `.num`, supaya angkanya sejajar tanpa mengganti font.
- Judul memakai huruf biasa, bukan kapital semua. Jangan menambah label kecil huruf kapital di atas judul.
- Teks di ponsel minimal sekitar 9,5px.

Kedua font dimuat dari Google Fonts. Tanpa internet, aplikasi memakai font sistem.

## Kerangka

| Bagian | Desktop | Ponsel (≤ 768px) |
|---|---|---|
| Admin | Sidebar 260px, bisa diperkecil menjadi 68px | Navigasi bawah: Dashboard, Menu, Pengaturan. "Menu" membuka sheet |
| Pengunjung | Menu di header | Navigasi bawah: Beranda dan katalog yang dibuka |
| Isi | Lebar maksimal 1440px, padding 24px | Satu kolom, tabel menyesuaikan lewat `tables-mobile.css` |

Batas utama adalah **768px**. Batas lain di CSS adalah penyesuaian komponen. Jangan menambah batas baru kalau `auto-fill` atau `flex-wrap` sudah cukup.

`scroll-padding-top: 84px` di `sidebar.css` menjaga judul tidak tertutup header saat halaman digulir ke suatu bagian.

## Komponen

| Komponen | Kelas atau fungsi | Ketentuan |
|---|---|---|
| Tombol | `.btn` dengan `-primary`, `-secondary`, `-danger` | Tinggi 44px; `.btn-sm` 36px |
| Tombol ikon | `.btn-icon` | 38px. Wajib punya `aria-label` |
| Badge | `.badge` | Hanya untuk status, jenis, atau platform |
| Kartu media | `.media-card` | Poster 2:3, musik 1:1. Hover hanya mengubah garis tepi dan memperbesar poster 3% |
| Kisi kartu | `.media-grid` | `auto-fill`, minimal 230px |
| Panel | `.module-card`, `.data-panel` | Satu tingkat, jangan kartu di dalam kartu |
| Tab | `.sub-tabs`, `.sub-tab-btn` | Tab aktif memakai tint |
| Modal | `app.createModal()` | Lebar maksimal 640px, tinggi 90vh, tertutup dengan Escape |
| Konfirmasi hapus | `showConfirmModal()` | Sebutkan nama itemnya. Jangan memakai `confirm()` bawaan browser |
| Pemberitahuan | `showToast()` | Berisi hasil aksi, bukan basa-basi |
| Memuat | `getLoadingHtml()` | Satu gaya spinner untuk seluruh aplikasi |
| Ikon | `getIcon()` | SVG garis. Jangan memakai emoji atau karakter ◀ ▶ |
| ID item | `.badge-item-id` | Klik untuk menyalin |

Setiap daftar perlu punya keadaan memuat, kosong, dan gagal.

## Gerak

- Transisi 0,12–0,28 detik untuk perubahan keadaan. Tidak ada animasi yang berputar terus selain spinner.
- `prefers-reduced-motion` mematikan animasi. Spinner tetap berputar pelan supaya tidak terlihat macet.

## Aksesibilitas

- Pakai `<button>` atau `<a>`. Kalau terpaksa `role="button"`, tambahkan `tabindex="0"`; Enter dan Spasi sudah ditangani di `app.js`.
- Jangan menghapus garis fokus tanpa pengganti yang jelas terlihat.
- Warna tidak boleh menjadi satu-satunya penanda. Badge selalu berisi teks.
- Gambar poster memakai judul sebagai `alt`. Gambar hiasan memakai `alt=""`.

## Yang sudah dihapus dan jangan kembali

Glow, tombol bergradien, kartu terangkat saat hover, blur di luar latar modal, pola titik dan sirkuit, bola cahaya, penomoran bagian, serta label huruf kapital.

## Teks antarmuka

- Bahasa Indonesia yang singkat. Tombol memakai kata kerja: "Simpan", "Impor Data", "Hapus".
- Pesan galat menjelaskan apa yang salah dan apa yang bisa dilakukan.
- Jangan menampilkan status yang tidak benar-benar diperiksa. Contoh yang masih tersisa: "Tervalidasi & Sinkron" di Profil.

## Cek sebelum selesai

1. Lebar 375px, 768px, dan 1366px tanpa gulir horizontal.
2. Mode pengunjung dan mode admin.
3. Tab, Enter, Spasi, dan Escape.
4. Judul panjang, data kosong, dan gambar yang gagal dimuat.
