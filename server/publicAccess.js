const { getDb } = require('./db');

// Yang boleh dilihat peminta: admin melihat semuanya, pengunjung mengikuti Pengaturan > Tampilan
function getAccess(req) {
  if (req.user) return { games: true, cinema: true, music: true, web: true, prices: true };

  const rows = getDb().prepare("SELECT key, value FROM app_settings WHERE key LIKE 'public_%'").all();
  const settings = Object.fromEntries(rows.map(r => [r.key, r.value]));
  const isOn = (key) => settings.public_sharing_enabled !== 'false' && settings[key] !== 'false';

  return {
    games: isOn('public_games_enabled'),
    cinema: isOn('public_cinema_enabled'),
    music: isOn('public_music_enabled'),
    web: isOn('public_web_enabled'),
    prices: isOn('public_show_prices')
  };
}

// Dipasang di awal router katalog, jadi rute baru di dalamnya ikut terlindungi
function requireCatalogAccess(category) {
  return (req, res, next) => {
    if (getAccess(req)[category]) return next();
    // Membawa token berarti sesi admin yang sudah habis. 401 membuat aplikasi meminta login lagi
    const hadSession = req.cookies?.saumabox_token || req.headers.authorization;
    if (hadSession) return res.status(401).json({ error: 'Sesi login telah berakhir. Silakan masuk kembali.' });
    res.status(403).json({ error: 'Katalog ini tidak dibuka untuk publik.' });
  };
}

module.exports = { getAccess, requireCatalogAccess };
