-- Bentuk database SIHadir (SQLite)
PRAGMA foreign_keys = ON;

CREATE TABLE users (
  id       TEXT PRIMARY KEY,
  nama     TEXT NOT NULL,
  peran    TEXT NOT NULL CHECK (peran IN ('admin','dosen','mahasiswa')),
  username TEXT NOT NULL UNIQUE,
  sandi    TEXT NOT NULL,          -- disimpan teracak (hash), bukan teks asli
  email    TEXT UNIQUE,
  nim      TEXT UNIQUE,
  nip      TEXT UNIQUE,
  angkatan INTEGER
);

CREATE TABLE mata_kuliah (
  id       TEXT PRIMARY KEY,
  nama     TEXT NOT NULL,
  kode     TEXT NOT NULL UNIQUE,
  sks      INTEGER,
  semester INTEGER,
  jadwal   TEXT,
  dosen_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE peserta (
  mk_id        TEXT NOT NULL REFERENCES mata_kuliah(id) ON DELETE CASCADE,
  mahasiswa_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (mk_id, mahasiswa_id)
);

CREATE TABLE pertemuan (
  id         TEXT PRIMARY KEY,
  mk_id      TEXT NOT NULL REFERENCES mata_kuliah(id) ON DELETE CASCADE,
  nomor      INTEGER NOT NULL CHECK (nomor BETWEEN 1 AND 16),
  topik      TEXT,
  kode_absen TEXT NOT NULL,
  mode       TEXT NOT NULL CHECK (mode IN ('daring','luring')),
  mulai      INTEGER NOT NULL,
  berakhir   INTEGER NOT NULL,
  dibuka     INTEGER NOT NULL DEFAULT 1,
  UNIQUE (mk_id, nomor)
);

CREATE TABLE absensi (
  pertemuan_id TEXT NOT NULL REFERENCES pertemuan(id) ON DELETE CASCADE,
  mahasiswa_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status       TEXT NOT NULL CHECK (status IN ('H','T','I','S','A')),
  waktu        INTEGER NOT NULL,
  foto         TEXT,
  PRIMARY KEY (pertemuan_id, mahasiswa_id)
);

CREATE TABLE pengajuan_izin (
  id           TEXT PRIMARY KEY,
  mk_id        TEXT NOT NULL REFERENCES mata_kuliah(id) ON DELETE CASCADE,
  mahasiswa_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  jenis        TEXT NOT NULL CHECK (jenis IN ('I','S')),
  nomor        INTEGER NOT NULL,
  tanggal      TEXT NOT NULL,
  alasan       TEXT NOT NULL,
  bukti        TEXT,
  status       TEXT NOT NULL DEFAULT 'p' CHECK (status IN ('p','a','r'))
);

CREATE TABLE log_koreksi (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  waktu        INTEGER NOT NULL,
  oleh         TEXT NOT NULL,
  mahasiswa_id TEXT NOT NULL,
  pertemuan_id TEXT NOT NULL,
  dari         TEXT NOT NULL,
  menjadi      TEXT NOT NULL
);
