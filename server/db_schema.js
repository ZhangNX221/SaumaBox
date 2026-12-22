// ============================================================
// SaumaBox — Database Schema Extension & Seed Data
// ============================================================

function setupExtendedSchema(database) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS genres (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      name        TEXT NOT NULL UNIQUE,
      media_type  TEXT NOT NULL DEFAULT 'all',
      description TEXT DEFAULT '',
      created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS creators (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT NOT NULL,
      role       TEXT NOT NULL,
      bio        TEXT DEFAULT '',
      photo_url  TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS platforms (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT NOT NULL UNIQUE,
      category   TEXT NOT NULL DEFAULT 'Game Platform',
      icon_url   TEXT DEFAULT '',
      notes      TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS ownership_statuses (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      name        TEXT NOT NULL UNIQUE,
      badge_color TEXT DEFAULT 'badge-neutral',
      description TEXT DEFAULT '',
      created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      media_type TEXT NOT NULL CHECK(media_type IN ('games', 'cinema', 'music')),
      media_id   INTEGER NOT NULL,
      user_name  TEXT NOT NULL DEFAULT 'Pengunjung',
      rating     REAL NOT NULL DEFAULT 5.0,
      comment    TEXT NOT NULL,
      status     TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS reports (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      media_type TEXT NOT NULL,
      media_id   INTEGER,
      user_name  TEXT NOT NULL DEFAULT 'Pengguna',
      reason     TEXT NOT NULL,
      details    TEXT DEFAULT '',
      status     TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open', 'resolved', 'dismissed')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS web_bookmarks (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      title       TEXT NOT NULL,
      url         TEXT NOT NULL,
      category    TEXT NOT NULL DEFAULT 'Umum',
      icon_url    TEXT DEFAULT '',
      description TEXT DEFAULT '',
      bg_color    TEXT DEFAULT '#272830',
      is_pinned   INTEGER NOT NULL DEFAULT 0,
      sort_order  INTEGER NOT NULL DEFAULT 0,
      created_at  TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_web_bookmarks_category ON web_bookmarks(category);
    CREATE INDEX IF NOT EXISTS idx_web_bookmarks_title ON web_bookmarks(title);
    CREATE INDEX IF NOT EXISTS idx_web_bookmarks_pinned ON web_bookmarks(is_pinned DESC, sort_order ASC);
  `);

  // Migrasi kolom tambahan tabel games
  const gameCols = database.prepare('PRAGMA table_info(games)').all().map(c => c.name);
  if (!gameCols.includes('system_requirements')) database.exec("ALTER TABLE games ADD COLUMN system_requirements TEXT DEFAULT ''");
  if (!gameCols.includes('trailer_url')) database.exec("ALTER TABLE games ADD COLUMN trailer_url TEXT DEFAULT ''");
  if (!gameCols.includes('screenshot_url')) database.exec("ALTER TABLE games ADD COLUMN screenshot_url TEXT DEFAULT ''");
  if (!gameCols.includes('completed')) database.exec("ALTER TABLE games ADD COLUMN completed INTEGER NOT NULL DEFAULT 0");
  if (!gameCols.includes('download_url')) database.exec("ALTER TABLE games ADD COLUMN download_url TEXT DEFAULT ''");

  if (!gameCols.includes('play_status')) {
    // Hanya sekali, saat kolomnya dibuat: ambil dari tanda tamat dan catatan versi lama
    database.exec(`
      ALTER TABLE games ADD COLUMN play_status TEXT NOT NULL DEFAULT '';
      UPDATE games SET play_status = 'Completed' WHERE completed = 1;
      UPDATE games SET play_status = 'Playable (60 FPS)'
        WHERE completed = 0 AND type IN ('EMULATOR', 'RECOMP') AND enhancements = 'Playable (60 FPS)';
    `);
  }

  migrateLegacyGameStatuses(database);

  // Migrasi kolom tambahan tabel cinema
  const cinemaCols = database.prepare('PRAGMA table_info(cinema)').all().map(c => c.name);
  if (!cinemaCols.includes('duration_mins')) database.exec("ALTER TABLE cinema ADD COLUMN duration_mins INTEGER DEFAULT NULL");
  if (!cinemaCols.includes('director')) database.exec("ALTER TABLE cinema ADD COLUMN director TEXT DEFAULT ''");
  if (!cinemaCols.includes('cast')) database.exec("ALTER TABLE cinema ADD COLUMN cast TEXT DEFAULT ''");
  if (!cinemaCols.includes('synopsis')) database.exec("ALTER TABLE cinema ADD COLUMN synopsis TEXT DEFAULT ''");
  if (!cinemaCols.includes('trailer_url')) database.exec("ALTER TABLE cinema ADD COLUMN trailer_url TEXT DEFAULT ''");
  if (!cinemaCols.includes('download_url')) database.exec("ALTER TABLE cinema ADD COLUMN download_url TEXT DEFAULT ''");

  // Migrasi kolom tambahan tabel music
  const musicCols = database.prepare('PRAGMA table_info(music)').all().map(c => c.name);
  if (!musicCols.includes('duration_secs')) database.exec("ALTER TABLE music ADD COLUMN duration_secs INTEGER DEFAULT NULL");
  if (!musicCols.includes('lyrics')) database.exec("ALTER TABLE music ADD COLUMN lyrics TEXT DEFAULT ''");
  if (!musicCols.includes('stream_url')) database.exec("ALTER TABLE music ADD COLUMN stream_url TEXT DEFAULT ''");
  if (!musicCols.includes('download_url')) database.exec("ALTER TABLE music ADD COLUMN download_url TEXT DEFAULT ''");

  // Migrasi kolom tambahan tabel users
  const userCols = database.prepare('PRAGMA table_info(users)').all().map(c => c.name);
  if (!userCols.includes('role')) database.exec("ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'super_admin'");
  if (!userCols.includes('status')) database.exec("ALTER TABLE users ADD COLUMN status TEXT DEFAULT 'active'");
  if (!userCols.includes('email')) database.exec("ALTER TABLE users ADD COLUMN email TEXT DEFAULT ''");
  if (!userCols.includes('avatar_url')) database.exec("ALTER TABLE users ADD COLUMN avatar_url TEXT DEFAULT ''");

  // App settings untuk Integrasi API & Layout
  const extraSettings = [
    ['tmdb_api_key', ''],
    ['igdb_client_id', ''],
    ['igdb_client_secret', ''],
    ['spotify_client_id', ''],
    ['spotify_client_secret', ''],
    ['app_logo_url', '/images/logo.svg'],
    ['banner_title', 'Katalog Multi-Media Modern & Eksklusif'],
    ['banner_subtitle', 'Satu tempat terpadu mengelola koleksi game PC & konsol, film layar lebar, serial anime, dan trek musik lossless kesayangan Anda.']
  ];
  const insertSetting = database.prepare('INSERT OR IGNORE INTO app_settings (key, value) VALUES (?, ?)');
  for (const [key, val] of extraSettings) {
    insertSetting.run(key, val);
  }

  seedExtendedData(database);
}

// Dijalankan setiap server menyala, jadi hanya menyentuh empat status bawaan versi awal.
// Kalau pemilik mendaftarkan sendiri salah satu nama itu, statusnya adalah pilihannya dan dibiarkan.
function migrateLegacyGameStatuses(database) {
  const isRegistered = database.prepare('SELECT 1 FROM ownership_statuses WHERE name = ?');
  const legacy = [
    { old: 'Completed', status: 'Purchase', play: 'Completed' },
    { old: 'Playable (60 FPS)', status: 'Purchase', play: 'Playable (60 FPS)' },
    { old: 'Playable', status: 'Free', play: '' },
    { old: 'Installed', status: 'Free', play: 'Playing' }
  ];
  for (const { old, status, play } of legacy) {
    if (isRegistered.get(old)) continue;
    if (play) database.prepare("UPDATE games SET play_status = ? WHERE status = ? AND play_status = ''").run(play, old);
    if (play === 'Completed') database.prepare('UPDATE games SET completed = 1 WHERE status = ?').run(old);
    database.prepare('UPDATE games SET status = ? WHERE status = ?').run(status, old);
  }
}

// Sampai v0.6.1 aplikasi membuat empat akun contoh dengan sandi yang tertulis di kode publik.
// Akun yang sandinya sudah diganti berarti dipakai pemiliknya, jadi dibiarkan.
function disableLegacySampleUsers(database) {
  const { verifyPassword } = require('./auth');
  const samples = database.prepare(`
    SELECT id, password_hash FROM users
    WHERE status = 'active' AND username IN ('editor_game', 'editor_cinema', 'moderator1', 'member_rizki')
  `).all();
  for (const user of samples) {
    if (!verifyPassword('editor123', user.password_hash)) continue;
    database.prepare("UPDATE users SET status = 'disabled' WHERE id = ?").run(user.id);
    database.prepare('DELETE FROM sessions WHERE user_id = ?').run(user.id);
  }
}

function seedExtendedData(database) {
  // 1. Seed Genres
  const genreCount = database.prepare('SELECT COUNT(*) as c FROM genres').get().c;
  if (genreCount === 0) {
    const insertGenre = database.prepare('INSERT INTO genres (name, media_type, description) VALUES (?, ?, ?)');
    insertGenre.run('Action RPG', 'game', 'Game bermain peran berfokus pertarungan dinamis');
    insertGenre.run('Souls-like', 'game', 'Sub-genre RPG aksi tingkat kesulitan tinggi dan eksplorasi mendalam');
    insertGenre.run('Open World', 'game', 'Dunia terbuka luas dengan kebebasan eksplorasi penuh');
    insertGenre.run('JRPG / Turn-Based', 'game', 'Game RPG khas Jepang dengan sistem pertarungan giliran');
    insertGenre.run('Sci-Fi / Cyberpunk', 'cinema', 'Fiksi ilmiah masa depan dengan teknologi mutakhir dan distopia');
    insertGenre.run('Drama / Romance', 'cinema', 'Kisah emosional, relasi antar tokoh, dan drama mendalam');
    insertGenre.run('Shounen Anime', 'cinema', 'Animasi aksi petualangan dan kepahlawanan penuh semangat');
    insertGenre.run('Rock / Hard Rock', 'music', 'Musik rock klasik, distorsi gitar, dan vokal bertenaga');
    insertGenre.run('J-Pop / Anime OST', 'music', 'Musik pop Jepang dan lagu pembuka/penutup anime populer');
    insertGenre.run('Orchestral / Film Score', 'music', 'Komposisi orkestra megah pengiring film layar lebar');
  }

  // 2. Seed Creators & Tokoh
  const creatorCount = database.prepare('SELECT COUNT(*) as c FROM creators').get().c;
  if (creatorCount === 0) {
    const insertCreator = database.prepare('INSERT INTO creators (name, role, bio, photo_url) VALUES (?, ?, ?, ?)');
    insertCreator.run('Hidetaka Miyazaki', 'Developer / Game Director', 'Presiden FromSoftware, kreator seri Dark Souls, Bloodborne, dan Elden Ring.', '');
    insertCreator.run('Keanu Reeves', 'Aktor', 'Aktor legendaris membintangi film The Matrix, John Wick, dan pemeran Johnny Silverhand di Cyberpunk 2077.', '');
    insertCreator.run('Christopher Nolan', 'Sutradara', 'Sutradara visioner di balik film Inception, The Dark Knight Trilogy, Interstellar, dan Oppenheimer.', '');
    insertCreator.run('Hans Zimmer', 'Komposer', 'Komposer pemenang Academy Award pencipta skor legendaris Inception, Interstellar, Gladiator, dan Dune.', '');
    insertCreator.run('Freddie Mercury & Queen', 'Musisi / Band', 'Band rock legendaris asal Inggris yang mempopulerkan Bohemian Rhapsody dan We Will Rock You.', '');
    insertCreator.run('MAPPA Studio', 'Studio Animasi', 'Studio animasi terkemuka asal Jepang penggarap Attack on Titan Final Season, Jujutsu Kaisen, dan Chainsaw Man.', '');
  }

  // 3. Seed Platform & Media
  const insertPlat = database.prepare('INSERT OR IGNORE INTO platforms (name, category, icon_url, notes) VALUES (?, ?, ?, ?)');
  insertPlat.run('Steam', 'Game Platform', '', 'Etalase digital game PC terbesar dari Valve');
  insertPlat.run('GOG', 'Game Platform', '', 'Platform digital DRM-Free oleh CD Projekt');
  insertPlat.run('EGS', 'Game Platform', '', 'Epic Games Store - Etalase digital dan launcher game PC');
  insertPlat.run('Ubisoft', 'Game Platform', '', 'Ubisoft Connect - Platform resmi game Ubisoft');
  insertPlat.run('EA Origin', 'Game Platform', '', 'EA App / Origin - Platform resmi game Electronic Arts');
  insertPlat.run('PlayStation 5', 'Game Platform', '', 'Konsol generasi terkini Sony Interactive Entertainment');
  insertPlat.run('Nintendo Switch', 'Game Platform', '', 'Konsol hibrida genggam dan rumahan Nintendo');
  insertPlat.run('Android / iOS', 'Game Platform', '', 'Platform sistem operasi mobile smartphone & tablet');
  insertPlat.run('4K Ultra HD BluRay', 'Audio/Video Format', '', 'Format video fisik resolusi 3840x2160 HDR');
  insertPlat.run('FLAC (24-bit Lossless)', 'Audio/Video Format', '', 'Format audio digital kompresi tanpa kehilangan detail frekuensi');
  insertPlat.run('Spotify', 'Distributor / Lisensi', '', 'Layanan streaming musik on-demand global');

  // 4. Seed Status Kepemilikan (Ownership Statuses)
  const insertStatus = database.prepare('INSERT OR IGNORE INTO ownership_statuses (name, badge_color, description) VALUES (?, ?, ?)');
  insertStatus.run('Purchase', 'badge-success', 'Game dibeli secara resmi dan menjadi milik akun');
  insertStatus.run('Free', 'badge-purple', 'Game gratis permanen (F2P / Free-to-Play)');
  insertStatus.run('Free Ubisoft', 'badge-ubisoft', 'Game klaim gratis giveaway resmi dari Ubisoft Connect');
  insertStatus.run('Free EGS', 'badge-epic', 'Game klaim gratis mingguan dari Epic Games Store');
  insertStatus.run('Crack', 'badge-repack', 'Game bajakan / repack / non-original');
  insertStatus.run('Link Ubisoft', 'badge-ubisoft', 'Tautan aktivasi atau integrasi akun Ubisoft');
  insertStatus.run('Link EGS', 'badge-epic', 'Tautan aktivasi atau integrasi akun Epic Games Store');
  insertStatus.run('Link Steam', 'badge-steam', 'Tautan aktivasi atau integrasi akun Steam');
  insertStatus.run('Wishlist', 'badge-info', 'Daftar keinginan game yang ingin dibeli atau dimainkan nanti');

  // 4. Seed Reviews (Moderasi)
  const reviewCount = database.prepare('SELECT COUNT(*) as c FROM reviews').get().c;
  if (reviewCount === 0) {
    const insertReview = database.prepare('INSERT INTO reviews (media_type, media_id, user_name, rating, comment, status) VALUES (?, ?, ?, ?, ?, ?)');
    insertReview.run('games', 5, 'Rian_Gamer', 10.0, 'Elden Ring adalah mahakarya soulslike terbaik yang pernah dibuat FromSoftware. Dunia The Lands Between begitu magis dan penuh rahasia.', 'approved');
    insertReview.run('games', 3, 'Neo2077', 9.0, 'Night City terasa sangat hidup setelah update 2.0 dan Phantom Liberty. Cerita Johnny Silverhand luar biasa mendalam.', 'approved');
    insertReview.run('cinema', 6, 'Cinemania', 9.8, 'Breaking Bad adalah standar emas serial televisi. Perkembangan karakter Walter White sungguh tidak ada tandingannya.', 'approved');
    insertReview.run('music', 1, 'RockFan', 10.0, 'Bohemian Rhapsody tidak akan pernah lekang oleh waktu. Vokal Freddie Mercury di bridge opera sangat ikonik.', 'approved');
    insertReview.run('games', 2, 'SpamBot99', 1.0, 'Kunjungi situs xyz-gratis-voucher.com sekarang juga untuk free gift card!', 'pending');
    insertReview.run('cinema', 4, 'BudiAnime', 8.5, 'Animasi MAPPA di Shingeki no Kyojin episode klimaks sangat memukau, tapi alur di babak pertengahan terasa agak cepat.', 'pending');
  }

  // 5. Seed Reports (Aduan Masuk)
  const reportCount = database.prepare('SELECT COUNT(*) as c FROM reports').get().c;
  if (reportCount === 0) {
    const insertReport = database.prepare('INSERT INTO reports (media_type, media_id, user_name, reason, details, status) VALUES (?, ?, ?, ?, ?, ?)');
    insertReport.run('games', 1, 'GamerSejati', 'Spesifikasi Sistem Kurang Lengkap', 'RAM rekomendasi belum tercantum pada tab PC Game Far Cry New Dawn.', 'open');
    insertReport.run('reviews', 5, 'ModeratorBot', 'Komentar Terindikasi Spam Komersial', 'Ulasan mengandung tautan eksternal promosi yang mencurigakan.', 'open');
    insertReport.run('cinema', 1, 'Andi_Film', 'Tahun Rilis Keliru', 'Film 22 Menit tayang perdana tahun 2018 sudah diperbaiki.', 'resolved');
  }

  // 6. Nonaktifkan akun contoh dari versi lama
  disableLegacySampleUsers(database);

  // 7. Seed Web Bookmarks (Katalog Web & Bookmark Aplikasi)
  const bookmarkCount = database.prepare('SELECT COUNT(*) as c FROM web_bookmarks').get().c;
  if (bookmarkCount === 0) {
    const insertBookmark = database.prepare(`
      INSERT INTO web_bookmarks (title, url, category, icon_url, description, bg_color, is_pinned, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const seedBookmarks = [
      ['CasaOS', 'http://192.168.10.8:80', 'Homelab', 'https://cdn.jsdelivr.net/gh/walkxcode/dashboard-icons/png/casaos.png', 'Personal Cloud OS untuk home server', '#1d4ed8', 1, 1],
      ['ZimaOS', 'http://192.168.10.8:81', 'Homelab', 'https://cdn.jsdelivr.net/gh/walkxcode/dashboard-icons/png/zimaos.png', 'Next-gen OS untuk home server dan AI edge', '#0284c7', 1, 2],
      ['AdGuard Home', 'http://192.168.10.8:3000', 'Homelab', 'https://cdn.jsdelivr.net/gh/walkxcode/dashboard-icons/png/adguard-home.png', 'DNS sinkhole & adblocker jaringan lokal', '#10b981', 1, 3],
      ['Portainer', 'http://192.168.10.8:9000', 'Homelab', 'https://cdn.jsdelivr.net/gh/walkxcode/dashboard-icons/png/portainer.png', 'Container & stack management GUI', '#0ea5e9', 1, 4],
      ['GitHub', 'https://github.com', 'Pengembangan', 'https://cdn.jsdelivr.net/gh/walkxcode/dashboard-icons/png/github.png', 'Platform kolaborasi kode & repositori git', '#181717', 1, 5],
      ['ChatGPT', 'https://chatgpt.com', 'Produktivitas', 'https://cdn.jsdelivr.net/gh/walkxcode/dashboard-icons/png/chatgpt.png', 'Asisten kecerdasan buatan percakapan', '#10a37f', 1, 6],
      ['YouTube', 'https://www.youtube.com', 'Media', 'https://cdn.jsdelivr.net/gh/walkxcode/dashboard-icons/png/youtube.png', 'Platform streaming video global', '#dc2626', 0, 7],
      ['Spotify', 'https://open.spotify.com', 'Media', 'https://cdn.jsdelivr.net/gh/walkxcode/dashboard-icons/png/spotify.png', 'Streaming musik & podcast digital', '#16a34a', 0, 8],
      ['Netflix', 'https://www.netflix.com', 'Media', 'https://cdn.jsdelivr.net/gh/walkxcode/dashboard-icons/png/netflix.png', 'Layanan sinema film & serial dunia', '#b91c1c', 0, 9],
      ['Google Drive', 'https://drive.google.com', 'Produktivitas', 'https://cdn.jsdelivr.net/gh/walkxcode/dashboard-icons/png/google-drive.png', 'Penyimpanan berkas dan dokumen cloud', '#2563eb', 0, 10],
      ['Jellyfin', 'http://192.168.10.8:8096', 'Media', 'https://cdn.jsdelivr.net/gh/walkxcode/dashboard-icons/png/jellyfin.png', 'Server streaming film, musik, dan serial open source', '#aa5cc3', 1, 11],
      ['Plex', 'https://app.plex.tv', 'Media', 'https://cdn.jsdelivr.net/gh/walkxcode/dashboard-icons/png/plex.png', 'Pusat media hiburan digital streaming', '#e5a00d', 0, 12],
      ['Immich', 'http://192.168.10.8:2283', 'Media', 'https://cdn.jsdelivr.net/gh/walkxcode/dashboard-icons/png/immich.png', 'Penyimpanan & backup foto/video self-hosted mandiri', '#4255ff', 0, 13],
      ['Proxmox VE', 'https://192.168.10.2:8006', 'Homelab', 'https://cdn.jsdelivr.net/gh/walkxcode/dashboard-icons/png/proxmox.png', 'Platform virtualisasi server, VM, dan container LXC', '#e57000', 1, 14],
      ['Pi-hole', 'http://192.168.10.8:8080/admin', 'Homelab', 'https://cdn.jsdelivr.net/gh/walkxcode/dashboard-icons/png/pi-hole.png', 'DNS sinkhole pemblokir iklan jaringan privat', '#dc2626', 0, 15],
      ['Nginx Proxy Manager', 'http://192.168.10.8:81', 'Homelab', 'https://cdn.jsdelivr.net/gh/walkxcode/dashboard-icons/png/nginx-proxy-manager.png', 'Reverse proxy GUI & sertifikat SSL otomatis', '#f97316', 0, 16],
      ['Home Assistant', 'http://192.168.10.8:8123', 'Homelab', 'https://cdn.jsdelivr.net/gh/walkxcode/dashboard-icons/png/home-assistant.png', 'Sistem otomasi rumah pintar lokal & IoT', '#0284c7', 0, 17],
      ['Uptime Kuma', 'http://192.168.10.8:3001', 'Homelab', 'https://cdn.jsdelivr.net/gh/walkxcode/dashboard-icons/png/uptime-kuma.png', 'Monitoring status ketersediaan dan latensi layanan', '#10b981', 0, 18],
      ['TrueNAS', 'http://192.168.10.5', 'Homelab', 'https://cdn.jsdelivr.net/gh/walkxcode/dashboard-icons/png/truenas.png', 'Penyimpanan jaringan NAS ZFS berkemampuan tinggi', '#0095d5', 0, 19],
      ['Tailscale', 'https://login.tailscale.com', 'Utilitas', 'https://cdn.jsdelivr.net/gh/walkxcode/dashboard-icons/png/tailscale.png', 'Jaringan VPN mesh aman berbasis protokol WireGuard', '#4b5563', 0, 20],
      ['qBittorrent', 'http://192.168.10.8:8085', 'Utilitas', 'https://cdn.jsdelivr.net/gh/walkxcode/dashboard-icons/png/qbittorrent.png', 'Klien torrent web remote untuk unduhan file besar', '#2563eb', 0, 21],
      ['Syncthing', 'http://192.168.10.8:8384', 'Utilitas', 'https://cdn.jsdelivr.net/gh/walkxcode/dashboard-icons/png/syncthing.png', 'Sinkronisasi data multi-perangkat peer-to-peer', '#0891b2', 0, 22],
      ['Vaultwarden', 'http://192.168.10.8:8088', 'Utilitas', 'https://cdn.jsdelivr.net/gh/walkxcode/dashboard-icons/png/vaultwarden.png', 'Penyimpan kata sandi pribadi terenkripsi zero-knowledge', '#175ddc', 0, 23],
      ['Nextcloud', 'http://192.168.10.8:8082', 'Produktivitas', 'https://cdn.jsdelivr.net/gh/walkxcode/dashboard-icons/png/nextcloud.png', 'Cloud produktivitas pribadi: berkas, kalender, kontak', '#0082c9', 0, 24],
      ['Claude', 'https://claude.ai', 'Produktivitas', 'https://cdn.jsdelivr.net/gh/walkxcode/dashboard-icons/png/anthropic.png', 'Asisten AI cerdas berpemikiran mendalam dari Anthropic', '#d97706', 0, 25],
      ['Notion', 'https://www.notion.so', 'Produktivitas', 'https://cdn.jsdelivr.net/gh/walkxcode/dashboard-icons/png/notion.png', 'Ruang kerja catatan, basis pengetahuan, dan rencana', '#000000', 0, 26],
      ['GitLab', 'https://gitlab.com', 'Pengembangan', 'https://cdn.jsdelivr.net/gh/walkxcode/dashboard-icons/png/gitlab.png', 'Platform CI/CD DevOps & manajemen proyek kode', '#fc6d26', 0, 27],
      ['VS Code', 'https://vscode.dev', 'Pengembangan', 'https://cdn.jsdelivr.net/gh/walkxcode/dashboard-icons/png/visual-studio-code.png', 'Editor kode ringan langsung pada browser web', '#007acc', 0, 28],
      ['Cloudflare', 'https://dash.cloudflare.com', 'Pengembangan', 'https://cdn.jsdelivr.net/gh/walkxcode/dashboard-icons/png/cloudflare.png', 'Pengaturan DNS, tunnel aman, dan perlindungan web', '#f38020', 0, 29],
      ['Steam', 'https://store.steampowered.com', 'Gaming', 'https://cdn.jsdelivr.net/gh/walkxcode/dashboard-icons/png/steam.png', 'Katalog etalase game PC & komunitas pemain global', '#171a21', 0, 30]
    ];
    for (const b of seedBookmarks) {
      insertBookmark.run(...b);
    }
  }
}

module.exports = {
  setupExtendedSchema
};
