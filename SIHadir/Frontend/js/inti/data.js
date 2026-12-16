/* Data contoh, penyimpanan, menu, dan ikon */
const KEY = 'sihadir_v5',
  ME = 'absenku_me',
  TH = 'absenku_th';
function enrich(d) {
  d.users.forEach((u) => {
    u.email = u.user + '@unima.ac.id';
    if (u.role === 'dosen') u.nip = u.id === 'u2' ? '198001012005011001' : '198503152010012002';
  });
  const JD = [
    'Senin 08.00-10.30',
    'Selasa 10.00-12.30',
    'Rabu 13.00-14.40',
    'Kamis 08.00-10.30',
    'Jumat 09.00-11.30',
    'Sabtu 08.00-10.30',
  ];
  d.courses.forEach((c, i) => {
    c.sks = [3, 3, 2, 3, 3, 3][i];
    c.sem = [3, 3, 2, 4, 5, 6][i];
    c.jadwal = JD[i];
  });
  return d;
}
const P = {
  home: 'M3 11l9-8 9 8v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z',
  book: 'M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 19a2 2 0 012-2h13',
  check: 'M5 13l4 4L19 7',
  hist: 'M12 7v5l3 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  table: 'M4 5h16v14H4zM4 10h16M10 5v14',
  user: 'M16 8a4 4 0 11-8 0 4 4 0 018 0zM4 21a8 8 0 0116 0',
  users: 'M9 8a3 3 0 106 0 3 3 0 00-6 0zM3 20a6 6 0 0112 0M17 11a3 3 0 100-6M21 20a6 6 0 00-4-5.6',
  chart: 'M5 20V10M12 20V4M19 20v-7',
  moon: 'M21 13A9 9 0 1111 3a7 7 0 0010 10z',
  warn: 'M12 9v4M12 17h.01M10.3 3.9L2.4 18a2 2 0 001.7 3h15.8a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z',
};
P.eye = 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z';
const ic = (n) =>
  `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><path d="${P[n]}"/></svg>`;
function seed() {
  const U = [
    { id: 'u1', name: 'Administrator', role: 'admin', user: 'admin', pass: 'admin123' },
    { id: 'u2', name: 'Dr. Budi Santoso', role: 'dosen', user: 'dosen1', pass: 'dosen123' },
    { id: 'u3', name: 'Ibu Sari Wulandari', role: 'dosen', user: 'dosen2', pass: 'dosen123' },
    {
      id: 'u4',
      name: 'Ariel Jonathan Tangkere',
      role: 'mahasiswa',
      nim: '25208030',
      angkatan: 2025,
      user: '25208030',
      pass: 'Ariel8030',
    },
    {
      id: 'u5',
      name: 'Nefta Yefta Umboh',
      role: 'mahasiswa',
      nim: '25208051',
      angkatan: 2025,
      user: '25208051',
      pass: 'Nefta8051',
    },
  ];
  const C = [
      { id: 'c1', name: 'Pemrograman Web', kode: 'IF201', dosen: 'u2', mhs: ['u4', 'u5'] },
      { id: 'c2', name: 'Basis Data', kode: 'IF202', dosen: 'u3', mhs: ['u4', 'u5'] },
      { id: 'c3', name: 'Struktur Data', kode: 'IF203', dosen: 'u2', mhs: ['u4', 'u5'] },
      { id: 'c4', name: 'Jaringan Komputer', kode: 'IF204', dosen: 'u3', mhs: ['u4', 'u5'] },
      { id: 'c5', name: 'Pemrograman Mobile', kode: 'IF301', dosen: 'u2', mhs: ['u4', 'u5'] },
      { id: 'c6', name: 'Kecerdasan Buatan', kode: 'IF302', dosen: 'u3', mhs: ['u4', 'u5'] },
    ],
    S = [],
    A = [];
  return enrich({ users: U, courses: C, sessions: S, att: A });
}
let D = (() => {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && d.users) return d;
  } catch (e) {}
  return seed();
})();
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(D));
  } catch (e) {}
};
const NAV = {
  mahasiswa: [
    ['db', 'Beranda', 'home'],
    ['abs', 'Isi Absensi', 'check'],
    ['rw', 'Riwayat', 'hist'],
    ['iz', 'Ajukan Izin', 'warn'],
  ],
  dosen: [
    ['mk', 'Kelas Saya', 'book'],
    ['ba', 'Buka Absensi', 'check'],
    ['pz', 'Pengajuan Izin', 'warn'],
    ['rk', 'Rekap Kehadiran', 'table'],
  ],
  admin: [
    ['mk', 'Mata Kuliah', 'book'],
    ['ds', 'Dosen', 'user'],
    ['mh', 'Mahasiswa', 'users'],
    ['rk', 'Rekap', 'chart'],
  ],
};
NAV.admin.push(['lg', 'Log Koreksi', 'hist']);
let me = null,
  view = '';
try {
  me = D.users.find((u) => u.id === localStorage.getItem(ME)) || null;
  const t = localStorage.getItem(TH);
  if (t) document.documentElement.dataset.theme = t;
} catch (e) {}
if (me) view = NAV[me.role][0][0];
