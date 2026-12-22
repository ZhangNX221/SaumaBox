// Pemulihan akses admin untuk pemilik server: node server/reset-admin.js <username>
// Akun itu mendapat sandi acak baru dan menjadi satu-satunya akun aktif.
const crypto = require('node:crypto');
const { getDb, closeDb, logActivity, DB_PATH } = require('./db');
const { hashPassword } = require('./auth');

const username = (process.argv[2] || '').trim();
if (!username) {
  console.error('Pemakaian: node server/reset-admin.js <username>');
  process.exit(1);
}

const db = getDb();
const password = crypto.randomBytes(12).toString('base64url');
const hash = hashPassword(password);

db.exec('BEGIN IMMEDIATE');
try {
  const existing = db.prepare('SELECT id FROM users WHERE LOWER(username) = LOWER(?)').get(username);
  const id = existing
    ? existing.id
    : Number(db.prepare('INSERT INTO users (username, password_hash, display_name) VALUES (?, ?, ?)').run(username, hash, username).lastInsertRowid);
  db.prepare("UPDATE users SET password_hash = ?, status = 'active' WHERE id = ?").run(hash, id);
  db.prepare("UPDATE users SET status = 'disabled' WHERE id != ?").run(id);
  db.exec('DELETE FROM sessions');
  db.exec('COMMIT');
  const saved = db.prepare('SELECT username FROM users WHERE id = ?').get(id).username;
  logActivity(db, 'RESET_ADMIN', 'auth', id, saved, 'Akses admin dipulihkan lewat server');
  console.log(`Database : ${DB_PATH}\nUsername : ${saved}\nSandi    : ${password}\nAkun lain dinonaktifkan. Segera ganti sandi ini di Pengaturan > Profil.`);
} catch (err) {
  db.exec('ROLLBACK');
  console.error('Gagal memulihkan akses admin:', err.message);
  process.exitCode = 1;
}
closeDb();
