// Membuat file sihadir.db berisi data contoh. Jalankan sekali saja.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const file = path.join(__dirname, 'sihadir.db');
if (fs.existsSync(file)) {
  console.log('Database sudah ada. Hapus sihadir.db kalau ingin membuat ulang.');
  process.exit();
}

const db = new DatabaseSync(file);
db.exec(fs.readFileSync(path.join(__dirname, 'skema.sql'), 'utf8'));

function acak(sandi) {
  const garam = crypto.randomBytes(16).toString('hex');
  return garam + ':' + crypto.scryptSync(sandi, garam, 32).toString('hex');
}

const tambahUser = db.prepare(
  'INSERT INTO users (id, nama, peran, username, sandi, email, nim, nip, angkatan) VALUES (?,?,?,?,?,?,?,?,?)'
);
[
  ['u1', 'Administrator', 'admin', 'admin', 'admin123', null, null, null],
  ['u2', 'Dr. Budi Santoso', 'dosen', 'dosen1', 'dosen123', null, '198001012005011001', null],
  ['u3', 'Ibu Sari Wulandari', 'dosen', 'dosen2', 'dosen123', null, '198503152010012002', null],
  ['u4', 'Ariel Jonathan Tangkere', 'mahasiswa', '25208030', 'Ariel8030', '25208030', null, 2025],
  ['u5', 'Nefta Yefta Umboh', 'mahasiswa', '25208051', 'Nefta8051', '25208051', null, 2025],
].forEach(([id, nama, peran, username, sandi, nim, nip, angkatan]) =>
  tambahUser.run(id, nama, peran, username, acak(sandi), username + '@unima.ac.id', nim, nip, angkatan)
);

const tambahMk = db.prepare('INSERT INTO mata_kuliah VALUES (?,?,?,?,?,?,?)');
const tambahPeserta = db.prepare('INSERT INTO peserta VALUES (?,?)');
[
  ['c1', 'Pemrograman Web', 'IF201', 3, 3, 'Senin 08.00-10.30', 'u2'],
  ['c2', 'Basis Data', 'IF202', 3, 3, 'Selasa 10.00-12.30', 'u3'],
  ['c3', 'Struktur Data', 'IF203', 2, 2, 'Rabu 13.00-14.40', 'u2'],
  ['c4', 'Jaringan Komputer', 'IF204', 3, 4, 'Kamis 08.00-10.30', 'u3'],
  ['c5', 'Pemrograman Mobile', 'IF301', 3, 5, 'Jumat 09.00-11.30', 'u2'],
  ['c6', 'Kecerdasan Buatan', 'IF302', 3, 6, 'Sabtu 08.00-10.30', 'u3'],
].forEach((mk) => {
  tambahMk.run(...mk);
  tambahPeserta.run(mk[0], 'u4');
  tambahPeserta.run(mk[0], 'u5');
});

console.log('Database berhasil dibuat.');
