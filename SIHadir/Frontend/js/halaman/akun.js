/* Masuk, keluar, dan ubah profil */
/* auth */
let gagal = 0,
  kunci = 0;
let cdT = null;
function hitungMundur() {
  clearInterval(cdT);
  const tik = () => {
    const n = Math.ceil((kunci - Date.now()) / 1000),
      el = lv === 'in' && !me ? $('le') : null,
      b = el && document.querySelector('.lc .bg');
    if (n <= 0) {
      clearInterval(cdT);
      if (el) {
        el.textContent = '';
        b.disabled = false;
      }
      return;
    }
    if (el) {
      el.textContent = 'Terlalu banyak percobaan. Coba lagi dalam ' + n + ' detik.';
      b.disabled = true;
    }
  };
  tik();
  cdT = setInterval(tik, 200);
}
function doLogin() {
  if (Date.now() < kunci) return;
  $('le').textContent = '';
  if (!isi('lu', 'lp')) return;
  const u = D.users.find((x) => x.user === v('lu') && x.pass === $('lp').value);
  if (!u) {
    if (++gagal >= 5) {
      gagal = 0;
      kunci = Date.now() + 3e4;
      return hitungMundur();
    }
    $('le').textContent = 'Nama pengguna atau kata sandi salah. Periksa lagi lalu coba masuk.';
    return;
  }
  gagal = 0;
  me = u;
  view = NAV[u.role][0][0];
  try {
    localStorage.setItem(ME, u.id);
  } catch (e) {}
  render();
}
function logout() {
  me = null;
  resetRekap();
  try {
    localStorage.removeItem(ME);
  } catch (e) {}
  render();
}
function profil() {
  const r = (t, val, fn, b) =>
    `<div class="row sp" style="padding:12px 0;border-bottom:1px solid var(--ln)"><div><b>${t}</b><div class="mu">${val}</div></div><button class="btn o sm" onclick="xm();${fn}()">${b}</button></div>`;
  modal(
    'Edit profil',
    r('Nama', esc(me.name), 'eNama', 'Ubah nama') +
      r('Email', esc(me.email || 'Belum diisi'), 'eEmail', 'Ubah email') +
      r('Kata sandi', '••••••••', 'eSandi', 'Ubah kata sandi'),
  );
}
function eNama() {
  form(
    'Ubah nama',
    [{ id: 'pn', label: 'Nama lengkap', ph: 'Masukkan nama lengkap', val: me.name }],
    'Simpan nama',
    () => {
      if (!v('pn')) {
        toast('Nama tidak boleh kosong.', 1);
        return false;
      }
      me.name = v('pn');
      save();
      toast('Nama berhasil diperbarui.');
      render();
    },
  );
}
function eEmail() {
  form(
    'Ubah email',
    [{ id: 'pe', label: 'Email', ph: 'nama@unima.ac.id', type: 'email', val: me.email }],
    'Simpan email',
    () => {
      if (!okEmail(v('pe'))) {
        toast('Format email belum benar.', 1);
        return false;
      }
      if (D.users.some((x) => x.id !== me.id && x.email === v('pe'))) {
        toast('Email sudah dipakai akun lain.', 1);
        return false;
      }
      me.email = v('pe');
      save();
      toast('Email berhasil diperbarui.');
      render();
    },
  );
}
function eSandi() {
  form(
    'Ubah kata sandi',
    [
      { id: 'po', label: 'Kata sandi lama', ph: 'Masukkan kata sandi lama', type: 'password' },
      { id: 'pk', label: 'Kata sandi baru (minimal 6 karakter)', ph: 'Minimal 6 karakter', type: 'password' },
      { id: 'pq', label: 'Ulangi kata sandi baru', ph: 'Ketik ulang kata sandi baru', type: 'password' },
    ],
    'Simpan kata sandi',
    () => {
      if ($('po').value !== me.pass) {
        toast('Kata sandi lama salah.', 1);
        return false;
      }
      if ($('pk').value.length < 6) {
        toast('Kata sandi baru minimal 6 karakter.', 1);
        return false;
      }
      if ($('pk').value !== $('pq').value) {
        toast('Ulangi kata sandi baru dengan sama persis.', 1);
        return false;
      }
      me.pass = $('pk').value;
      save();
      toast('Kata sandi berhasil diganti.');
    },
  );
}
