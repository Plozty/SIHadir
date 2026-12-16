/* Fungsi kecil yang dipakai di banyak tempat */
const $ = (id) => document.getElementById(id),
  v = (id) => $(id).value.trim();
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const uid = () => Math.random().toString(36).slice(2, 9);
const un = (id) => (D.users.find((u) => u.id === id) || { name: '(dihapus)' }).name;
const nimOf = (id) => (D.users.find((u) => u.id === id) || {}).nim || '-';
const fmt = (t) => new Date(t).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
const ini = (n) =>
  n
    .replace(/^(Dr\.|Ibu|Bapak)\s+/, '')
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
const ST = {
    H: ['Hadir', 'ok'],
    T: ['Terlambat', 'wr'],
    I: ['Izin', 'in'],
    S: ['Sakit', 'wr'],
    A: ['Alfa', 'er'],
  },
  ORD = ['H', 'T', 'I', 'S', 'A'];
const bd = (s) => `<span class="bd b-${ST[s][1]}">${ST[s][0]}</span>`;
const stOf = (sid, m) => {
  const a = D.att.find((x) => x.session === sid && x.mhs === m);
  return a ? a.st : 'A';
};
const sess = (c) => D.sessions.filter((s) => s.course === c).sort((a, b) => a.n - b.n);
const hdr = (c, m) => sess(c).filter((s) => 'HT'.includes(stOf(s.id, m))).length;
const pc = (c, m) => {
  const n = sess(c).length;
  return n ? Math.round((hdr(c, m) / n) * 100) : 0;
};
const cl = (p) => (p >= 75 ? 'ok' : p >= 50 ? 'wr' : 'er');
const pbar = (p) => `<div class="pb"><i class="${cl(p)}" style="width:${p}%"></i></div>`;
const pbd = (p) => `<span class="bd b-${cl(p)}">${p}%</span>`;
const live = (s) => s.open && Date.now() < s.exp;
const mmss = (ms) => {
  ms = Math.max(0, Math.floor(ms / 1000));
  return String(Math.floor(ms / 60)).padStart(2, '0') + ':' + String(ms % 60).padStart(2, '0');
};
const toast = (m, e) => {
  const d = document.createElement('div');
  d.className = 't' + (e ? ' e' : '');
  d.textContent = m;
  $('ts').appendChild(d);
  setTimeout(() => d.remove(), 3200);
};
