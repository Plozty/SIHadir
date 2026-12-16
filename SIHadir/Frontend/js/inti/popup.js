/* Pop up dan ganti tema */
/* modal */
const ikon = (t) =>
  /Konfirmasi/.test(t)
    ? 'warn'
    : /profil|nama|dosen|mahasiswa/i.test(t)
      ? 'user'
      : /Ekspor/.test(t)
        ? 'table'
        : /email|sandi/i.test(t)
          ? 'eye'
          : 'book';
let mcb = null;
function modal(t, body, ok, cb) {
  $('mo').innerHTML =
    `<div class="mo"><div class="md cf" style="max-width:480px" role="dialog" aria-modal="true" aria-label="${t}"><div class="ch1"><div class="mi">${ic(ikon(t))}</div><div><h2>${t}</h2></div><button class="cx" onclick="xm()" aria-label="Tutup">×</button></div><div class="cb">${body}</div><div class="cft"><button class="btn o" onclick="xm()">${ok ? 'Batal' : 'Tutup'}</button>${ok ? `<button class="btn${ok === 'Hapus' ? ' dg' : ''}" onclick="mok()">${ok}</button>` : ''}</div></div></div>`;
  mcb = cb;
  $('app').inert = true;
  const i = $('mo').querySelector('input,select,button');
  if (i) i.focus();
}
const xm = () => {
  $('mo').innerHTML = '';
  mcb = null;
  $('app').inert = false;
};
const mok = () => {
  if (!cekSemua([...$('mo').querySelectorAll('input,select')].filter(wajib))) return;
  if (mcb && mcb() === false) return;
  xm();
};
const ask = (t, fn, l) => {
  modal('Konfirmasi', `<p style="margin:0">${t}</p>`, l || 'Hapus', () => {
    fn();
  });
  if ((l || 'Hapus') === 'Hapus') $('mo').querySelector('.md').classList.add('bhy');
};
const form = (t, fs, ok, cb) =>
  modal(
    t,
    fs
      .map(
        (f) =>
          `<div class="f"><label for="${f.id}">${f.label}</label>${f.opts ? `<select id="${f.id}">${f.opts.map((o) => `<option value="${o[0]}"${o[0] === f.val ? ' selected' : ''}>${esc(o[1])}</option>`).join('')}</select>` : `<input id="${f.id}" type="${f.type || 'text'}" value="${esc(f.val || '')}" placeholder="${f.ph || ''}"${f.opt ? ' data-opt="1"' : ''}>`}</div>`,
      )
      .join(''),
    ok,
    cb,
  );
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && mcb && e.target.tagName === 'INPUT') mok();
});
function tgl() {
  const d = document.documentElement,
    cur = d.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
    n = cur === 'dark' ? 'light' : 'dark';
  d.dataset.theme = n;
  try {
    localStorage.setItem(TH, n);
  } catch (e) {}
}
