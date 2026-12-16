// Server SIHadir (versi awal): menampilkan frontend, login, dan daftar mata kuliah.
const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');
const express = require('express');

const fileDb = path.join(__dirname, '..', 'database', 'sihadir.db');
if (!fs.existsSync(fileDb)) {
  console.log('Database belum ada. Jalankan dulu: npm run buat-db');
  process.exit(1);
}
const db = new DatabaseSync(fileDb);

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// Daftar orang yang sedang login (hilang kalau server dimatikan)
const sesi = new Map();

function sandiCocok(sandi, tersimpan) {
  const [garam, hash] = tersimpan.split(':');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), crypto.scryptSync(sandi, garam, 32));
}

app.post('/api/login', (req, res) => {
  const { username, sandi } = req.body || {};
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(String(username));
  if (!user || !sandiCocok(String(sandi), user.sandi)) {
    return res.status(401).json({ pesan: 'Nama pengguna atau kata sandi salah.' });
  }
  const token = crypto.randomUUID();
  sesi.set(token, { id: user.id, peran: user.peran });
  res.json({ token, nama: user.nama, peran: user.peran });
});

app.get('/api/mata-kuliah', (req, res) => {
  const user = sesi.get(req.get('Authorization'));
  if (!user) return res.status(401).json({ pesan: 'Silakan login dulu.' });

  // Setiap peran hanya melihat mata kuliah yang menjadi haknya
  const query = {
    admin: 'SELECT * FROM mata_kuliah',
    dosen: 'SELECT * FROM mata_kuliah WHERE dosen_id = ?',
    mahasiswa: 'SELECT m.* FROM mata_kuliah m JOIN peserta p ON p.mk_id = m.id WHERE p.mahasiswa_id = ?',
  }[user.peran];
  const data = user.peran === 'admin' ? db.prepare(query).all() : db.prepare(query).all(user.id);
  res.json(data);
});

app.listen(3000, () => console.log('SIHadir jalan di http://localhost:3000'));
