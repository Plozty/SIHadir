/* Potongan tampilan: kartu, label status, cek isian */
const orang = (n) =>
  `<span class="nm"><span class="av" aria-hidden="true">${esc(ini(n))}</span><b>${esc(n)}</b></span>`;
const go = (x) => {
  view = x;
  QMK = '';
  resetRekap();
  render();
};
let RQ = '';
const RM = {},
  RP = {},
  PR = 5;
const kata = (q) => (t) =>
  q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => t.toLowerCase().includes(w));
function cariRekap() {
  let n = 0;
  const cocok = kata(RQ);
  document.querySelectorAll('.rkc').forEach((c) => {
    const ok = cocok(c.dataset.k);
    c.style.display = ok ? '' : 'none';
    if (ok) n++;
    halRekap(c);
  });
  if ($('rkn')) $('rkn').style.display = n ? 'none' : '';
}
function halRekap(c) {
  const id = c.dataset.id,
    cocok = kata(RM[id] || ''),
    rows = [...c.querySelectorAll('tr[data-s]')],
    hasil = rows.filter((r) => cocok(r.dataset.s)),
    tot = Math.max(1, Math.ceil(hasil.length / PR)),
    p = (RP[id] = Math.min(Math.max(1, RP[id] || 1), tot)),
    a = (p - 1) * PR,
    tampil = hasil.slice(a, a + PR);
  rows.forEach((r) => (r.style.display = tampil.includes(r) ? '' : 'none'));
  const g = c.querySelector('.pgn');
  if (!g) return;
  c.querySelector('.rkx').style.display = hasil.length ? 'none' : '';
  const btn = (ke, l, off, on) =>
    `<button class="btn sm${on ? '' : ' o'}" data-p="${ke}" ${off ? 'disabled' : ''} ${on ? 'aria-current="page"' : ''} onclick="keHal('${id}',${ke})">${l}</button>`;
  g.innerHTML = hasil.length
    ? `<span class="mu">Menampilkan ${a + 1}–${a + tampil.length} dari ${hasil.length} mahasiswa</span><div class="row">${btn(p - 1, 'Sebelumnya', p === 1)}${Array.from({ length: tot }, (_, i) => btn(i + 1, i + 1, false, i + 1 === p)).join('')}${btn(p + 1, 'Berikutnya', p === tot)}</div>`
    : '';
}
function keHal(id, p) {
  RP[id] = p;
  halRekap(document.querySelector(`.rkc[data-id="${id}"]`));
}
function cariMhs(el) {
  const c = el.closest('.rkc');
  RM[c.dataset.id] = el.value;
  RP[c.dataset.id] = 1;
  halRekap(c);
}
const resetRekap = () => {
  RQ = '';
  [RM, RP].forEach((o) => Object.keys(o).forEach((k) => delete o[k]));
};
const daftarRekap = (cs) =>
  cs.length
    ? `<div class="card"><label for="cr">Cari mata kuliah</label><input id="cr" type="search" value="${esc(RQ)}" placeholder="Nama mata kuliah, kode, atau dosen" oninput="RQ=this.value;cariRekap()"></div>${cs.map(rekap).join('')}<div id="rkn" style="display:none">${empty('Mata kuliah tidak ditemukan. Coba kata kunci lain.')}</div>`
    : empty('Belum ada mata kuliah.');
const stat = (l, n, i) =>
  `<div class="card sc"><div class="ic">${ic(i)}</div><div><span class="mu">${l}</span><b>${n}</b></div></div>`;
const hero = (t, s) => `<div class="hero"><h2>${t}</h2><div class="mu">${s}</div></div>`;
const empty = (t) => `<div class="em">${t}</div>`;
const flt = (i, t) => {
  const q = i.value.toLowerCase();
  document
    .querySelectorAll('#' + t + ' tbody tr')
    .forEach((r) => (r.style.display = r.textContent.toLowerCase().includes(q) ? '' : 'none'));
};
const bars = (c) => {
  const ss = sess(c.id);
  if (!ss.length || !c.mhs.length) return empty('Belum ada data pertemuan.');
  return (
    '<div class="ch">' +
    ss
      .map((s) => {
        const p = Math.round((c.mhs.filter((m) => 'HT'.includes(stOf(s.id, m))).length / c.mhs.length) * 100);
        return `<div title="Pertemuan ${s.n}: ${p}%"><span>${p}%</span><i style="height:${p * 0.8}px"></i><span>P${s.n}</span></div>`;
      })
      .join('') +
    '</div>'
  );
};
const LOGO = '/assets/logo-ptik.png';
/* wajib diisi */
const wajib = (el) => el.matches('input,select') && el.type !== 'search' && !el.readOnly && !el.dataset.opt;
function cek(el) {
  const ok = !!el.value.trim(),
    h = el.closest('.pw') || el;
  let m = h.nextElementSibling;
  if (!m || !m.classList.contains('er')) m = null;
  el.classList.toggle('inv', !ok);
  el.setAttribute('aria-invalid', !ok);
  if (ok) {
    if (m) m.remove();
  } else if (!m)
    h.insertAdjacentHTML('afterend', '<div class="er" role="alert">Bagian ini wajib diisi.</div>');
  return ok;
}
const cekSemua = (els) => {
  const bad = els.filter((el) => !cek(el));
  if (bad.length) bad[0].focus();
  return !bad.length;
};
const isi = (...ids) => cekSemua(ids.map($));
/* pesan ditunda selama tombol sedang ditekan, supaya tata letak tidak bergeser */
let tekan = false,
  tunda = [];
const lepas = () => {
  tekan = false;
  setTimeout(() => {
    tunda.splice(0).forEach((el) => {
      if (el.isConnected) cek(el);
    });
  });
};
document.addEventListener('pointerdown', () => (tekan = true), true);
document.addEventListener('pointerup', lepas, true);
document.addEventListener('pointercancel', lepas, true);
document.addEventListener('focusout', (e) => {
  const el = e.target;
  if (!wajib(el)) return;
  if (tekan) tunda.push(el);
  else
    setTimeout(() => {
      if (el.isConnected && document.activeElement !== el) cek(el);
    });
});
['input', 'change'].forEach((t) =>
  document.addEventListener(t, (e) => {
    if (e.target.classList.contains('inv')) cek(e.target);
  }),
);
