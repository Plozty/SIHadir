/* Halaman admin, daftar akun, dan lupa sandi */
/* admin */
function admin() {
  const c = (r) => D.users.filter((u) => u.role === r).length,
    head =
      '<!--H-->' +
      hero('Pusat kendali akademik', 'Kelola mata kuliah, pengguna, dan rekap kehadiran dalam satu tempat.') +
      `<div class="st">${stat('Mahasiswa', c('mahasiswa'), 'users')}${stat('Dosen', c('dosen'), 'user')}${stat('Mata kuliah', D.courses.length, 'book')}${stat('Sesi absensi', D.sessions.length, 'check')}</div>` +
      '<!--/H-->';
  return (
    head +
    (view === 'lg'
      ? logHTML()
      : view === 'rk'
        ? daftarRekap(D.courses)
        : view === 'ds'
          ? adminU('dosen')
          : view === 'mh'
            ? adminU('mahasiswa')
            : adminMK())
  );
}
const sandi = () => {
  const c = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  let s = '';
  for (let i = 0; i < 10; i++) s += c[Math.floor(Math.random() * c.length)];
  return s;
};
const okEmail = (e) => /^\S+@\S+\.\S+$/.test(e);
const sem = (a) => {
  const d = new Date(),
    m = d.getMonth() + 1;
  return Math.max(1, (d.getFullYear() - a) * 2 + (m >= 8 ? 1 : m === 1 ? -1 : 0));
};
function eye(id, b) {
  const i = $(id);
  i.type = i.type === 'password' ? 'text' : 'password';
  b.style.opacity = i.type === 'text' ? 1 : 0.6;
}
const pwf = (id, l, ph) =>
  `<div class="f"><label for="${id}">${l}</label><div class="pw"><input id="${id}" type="password" placeholder="${ph}"><button type="button" class="eye" onclick="eye('${id}',this)" aria-label="Tampilkan atau sembunyikan kata sandi">${ic('eye')}</button></div></div>`;
const gbtn = () =>
  $('xp').insertAdjacentHTML(
    'afterend',
    '<button type="button" class="btn o sm" style="margin-top:8px" onclick="$(\'xp\').value=sandi();$(\'xp\').type=\'text\';cek($(\'xp\'))">Buat kata sandi acak</button>',
  );
let lv = 'in',
  fg = {};
const sw = (x) => {
  lv = x;
  fg = {};
  render();
};
function loginHTML() {
  const yr = new Date().getFullYear();
  let f;
  if (lv === 'reg')
    f = `<h1>Buat akun mahasiswa</h1><p class="mu" style="margin:4px 0 20px">Email dipakai untuk memulihkan kata sandi jika lupa.</p><div class="f"><label for="rn">Nama lengkap</label><input id="rn" placeholder="Nama lengkap sesuai KTM"></div><div class="fg"><div class="f"><label for="ri">NIM</label><input id="ri" inputmode="numeric" placeholder="Contoh: 25208001"></div><div class="f"><label for="ra">Angkatan</label><select id="ra">${Array.from({ length: 8 }, (_, i) => `<option>${yr - i}</option>`).join('')}</select></div></div><div class="f"><label for="re">Email</label><input id="re" type="email" placeholder="nama@unima.ac.id"></div>${pwf('rp', 'Kata sandi', 'Minimal 6 karakter')}${pwf('rq', 'Ulangi kata sandi', 'Ketik ulang kata sandi')}<p id="le" class="le"></p><button class="btn bg" onclick="doReg()">Daftar sekarang</button><p class="mu ctr">Sudah punya akun? <a href="#" onclick="sw('in');return false">Masuk</a></p>`;
  else if (lv === 'fg')
    f = fg.id
      ? `<h1>Masukkan kode</h1><p class="mu" style="margin:4px 0 20px">Kode 6 digit dikirim ke <b>${fg.mask}</b>.</p><div class="f"><label for="fc">Kode verifikasi</label><input id="fc" inputmode="numeric" maxlength="6" placeholder="6 digit kode"></div>${pwf('fp', 'Kata sandi baru', 'Minimal 6 karakter')}<p id="le" class="le"></p><button class="btn bg" onclick="fgDone()">Simpan kata sandi baru</button><p class="mu ctr"><a href="#" onclick="sw('in');return false">Kembali ke halaman masuk</a></p>`
      : `<h1>Lupa kata sandi</h1><p class="mu" style="margin:4px 0 20px">Masukkan nama pengguna atau email. Kode verifikasi dikirim ke email yang terdaftar di akun.</p><div class="f"><label for="fu">Nama pengguna atau email</label><input id="fu" placeholder="NIM, NIP, atau email"></div><p id="le" class="le"></p><button class="btn bg" onclick="fgNext()">Kirim kode verifikasi</button><p class="mu ctr"><a href="#" onclick="sw('in');return false">Kembali ke halaman masuk</a></p>`;
  else
    f = `<h1>Selamat datang kembali</h1><p class="mu" style="margin:4px 0 20px">Masuk untuk mengisi atau mengelola absensi.</p><div class="f"><label for="lu">Nama pengguna</label><input id="lu" autocomplete="username" placeholder="NIM, NIP, atau nama pengguna"></div>${pwf('lp', 'Kata sandi', 'Masukkan kata sandi')}<p id="le" class="le"></p><button class="btn bg" onclick="doLogin()">Masuk</button><p class="mu ctr"><a href="#" onclick="sw('fg');return false">Lupa kata sandi?</a></p><p class="mu ctr" style="margin-top:10px">Belum punya akun? <a href="#" onclick="sw('reg');return false">Daftar sekarang</a></p>`;
  return `<div class="lo"><div class="lh"><div class="lg" style="padding:0;font-size:20px"><img class="logo" src="${LOGO}" alt="Logo PTIK Universitas Negeri Manado"><span><b>SIHadir</b></span></div><div><h1>Hadir tepat waktu, cukup beberapa ketukan.</h1><p style="font-size:17px;color:#DCE8FF;max-width:460px;margin:0 0 24px">Masukkan kode, ambil foto, selesai. Untuk kuliah daring maupun luring.</p><div class="pra" aria-hidden="true"><div class="rad"><i></i><i></i><span>${ic('user')}</span></div><div><small>Contoh tampilan</small><b>Kamu di dalam radius kelas</b><small>Pemrograman Web, luring</small><em>${ic('check')}Hadir tercatat</em></div></div>${[
    ['check', 'Kode dan foto', 'Bukti hadir lengkap, kode bisa berganti otomatis.'],
    ['chart', 'Rekap otomatis', 'Persentase kehadiran, grafik, dan peringatan di bawah 75%.'],
    ['users', 'Daring atau luring', 'Kelas luring dibatasi radius 150 meter.'],
  ]
    .map(
      (x) =>
        `<div class="fc">${ic(x[0])}<div><b>${x[1]}</b><div style="font-size:13.5px;color:#DCE8FF">${x[2]}</div></div></div>`,
    )
    .join(
      '',
    )}</div><div style="color:#B9CCF5;font-size:13px">Sistem <b>SIHadir</b></div></div><div class="lr"><div class="lc"><div class="mh"><img class="logo" src="${LOGO}" alt=""><div><b>SIHadir</b><small>Kode, foto, lalu hadir.</small></div></div>${f}</div></div></div>`;
}
function doReg() {
  const n = v('rn'),
    nim = v('ri'),
    e = v('re'),
    p = $('rp').value,
    er = (m) => {
      $('le').textContent = m;
    };
  er('');
  if (!isi('rn', 'ri', 're', 'rp', 'rq')) return;
  if (!okEmail(e)) return er('Format email belum benar.');
  if (p.length < 6) return er('Kata sandi minimal 6 karakter.');
  if (p !== $('rq').value) return er('Ulangi kata sandi dengan sama persis.');
  if (D.users.some((x) => x.user === nim || x.nim === nim)) return er('NIM sudah terdaftar.');
  if (D.users.some((x) => x.email === e)) return er('Email sudah dipakai akun lain.');
  D.users.push({
    id: uid(),
    name: n,
    role: 'mahasiswa',
    nim,
    user: nim,
    email: e,
    angkatan: +$('ra').value,
    pass: p,
  });
  save();
  lv = 'in';
  render();
  $('lu').value = nim;
  toast('Akun dibuat. Masuk dengan NIM, lalu minta admin mendaftarkanmu ke mata kuliah.');
}
function fgNext() {
  $('le').textContent = '';
  if (!isi('fu')) return;
  const q = v('fu').toLowerCase(),
    u = D.users.find((x) => x.user.toLowerCase() === q || (x.email || '').toLowerCase() === q);
  if (!u) return ($('le').textContent = 'Akun tidak ditemukan.');
  if (!u.email) return ($('le').textContent = 'Akun ini belum punya email. Hubungi admin.');
  const code = String(Math.floor(1e5 + Math.random() * 9e5));
  fg = { id: u.id, code, mask: u.email.replace(/^(.).*(@.*)$/, '$1***$2') };
  render();
  toast('Kode dikirim ke ' + fg.mask + '. Simulasi: kodenya ' + code);
}
function fgDone() {
  $('le').textContent = '';
  if (!isi('fc', 'fp')) return;
  const p = $('fp').value;
  if (v('fc') !== fg.code) return ($('le').textContent = 'Kode verifikasi salah.');
  if (p.length < 6) return ($('le').textContent = 'Kata sandi baru minimal 6 karakter.');
  D.users.find((x) => x.id === fg.id).pass = p;
  save();
  lv = 'in';
  fg = {};
  render();
  toast('Kata sandi diganti. Silakan masuk.');
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !me && !$('mo').innerHTML && e.target.tagName === 'INPUT')
    ({ in: doLogin, reg: doReg, fg: () => (fg.id ? fgDone() : fgNext()) })[lv]();
});
/* admin */
const logHTML = () => {
  const L = D.log || [],
    sn = (id) => {
      const x = D.sessions.find((q) => q.id === id);
      return x ? ((D.courses.find((c) => c.id === x.course) || {}).name || '-') + ' P' + x.n : '-';
    };
  return `<div class="card"><h2>Log koreksi kehadiran</h2><div class="mu">300 perubahan terakhir pada status kehadiran.</div>${L.length ? `<div class="tw"><table><thead><tr><th>Waktu</th><th>Oleh</th><th>Mahasiswa</th><th>Pertemuan</th><th>Perubahan</th></tr></thead><tbody>${L.map((x) => `<tr><td>${fmt(x.t)}</td><td>${esc(x.by)}</td><td>${esc(un(x.mhs))}</td><td>${esc(sn(x.sid))}</td><td>${bd(x.a)} → ${bd(x.b)}</td></tr>`).join('')}</tbody></table></div>` : empty('Belum ada koreksi.')}</div>`;
};
const Q = { ds: '', mh: '' },
  PG = { ds: 1, mh: 1 },
  SZ = 8;
const dOpts = () => D.users.filter((u) => u.role === 'dosen').map((d) => [d.id, d.name]);
let QMK = '';
function cariMK() {
  const cocok = kata(QMK);
  let n = 0;
  document.querySelectorAll('.mkc').forEach((c) => {
    const ok = cocok(c.dataset.k);
    c.style.display = ok ? '' : 'none';
    if (ok) n++;
  });
  if ($('mkn')) $('mkn').style.display = !n && D.courses.length ? '' : 'none';
}
function adminMK() {
  const ms = D.users.filter((u) => u.role === 'mahasiswa');
  return `<div class="row sp" style="margin-bottom:14px"><h2 style="margin:0">Daftar mata kuliah · ${D.courses.length}</h2><button class="btn" onclick="cform()">${ic('book')}Tambah mata kuliah</button></div>${D.courses.length ? `<div class="card"><label for="cmk">Cari mata kuliah</label><input id="cmk" type="search" value="${esc(QMK)}" placeholder="Nama, kode, dosen, atau hari" oninput="QMK=this.value;cariMK()"></div>` : ''}<div id="mkn" style="display:none">${empty('Mata kuliah tidak ditemukan. Coba kata kunci lain.')}</div><div class="grid">${
    D.courses
      .map(
        (c) =>
          `<div class="card mkc" data-k="${esc([c.name, c.kode, un(c.dosen), c.jadwal].join(' '))}"><div class="row sp"><div><b style="font-size:17px">${esc(c.name)}</b><div class="mu">${esc(c.kode || '-')} · ${c.sks || '-'} SKS · Semester ${c.sem || '-'}</div></div><div class="row"><button class="btn o sm" onclick="cform('${c.id}')">Ubah</button><button class="btn d sm" onclick="delC('${c.id}')">Hapus</button></div></div><div class="mu" style="margin-top:8px">${esc(c.jadwal || 'Jadwal belum diatur')} · ${esc(un(c.dosen))}</div><div class="row" style="margin:14px 0">${c.mhs.map((m) => `<span class="chip">${esc(un(m))}<button onclick="unenroll('${c.id}','${m}')" aria-label="Keluarkan ${esc(un(m))}">×</button></span>`).join('') || '<span class="mu">Belum ada mahasiswa.</span>'}</div><div class="row"><div style="flex:1"><select id="e${c.id}"><option value="">Daftarkan mahasiswa</option>${ms
            .filter((m) => !c.mhs.includes(m.id))
            .map((m) => `<option value="${m.id}">${esc(m.name)}</option>`)
            .join(
              '',
            )}</select></div><button class="btn" onclick="enroll('${c.id}')">Tambah</button></div></div>`,
      )
      .join('') || empty('Belum ada mata kuliah. Klik tombol Tambah mata kuliah.')
  }</div>`;
}
function cform(id) {
  const c = D.courses.find((x) => x.id === id) || {},
    [hr, jm = ''] = (c.jadwal || 'Senin').split(/ (.+)/),
    [m1 = '', m2 = ''] = jm.split('-').map((t) => t.trim().replace('.', ':'));
  const pil = (n, l, arr, val) =>
    `<fieldset><legend>${l}</legend><div class="pl">${arr.map((x) => `<label><input type="radio" name="${n}" value="${x}"${String(x) === String(val) ? ' checked' : ''}><span>${x}</span></label>`).join('')}</div></fieldset>`;
  const txt = (i, l, val, extra) =>
    `<div class="f"><label for="${i}">${l}</label><input id="${i}" value="${esc(val || '')}" ${extra}></div>`;
  const judul = id ? 'Ubah mata kuliah' : 'Tambah mata kuliah';
  $('mo').innerHTML =
    `<div class="mo"><div class="md cf" role="dialog" aria-modal="true" aria-labelledby="cj"><div class="ch1"><div class="mi">${ic('book')}</div><div><h2 id="cj">${judul}</h2><p>Semua bagian wajib diisi.</p></div><button class="cx" onclick="tutupC()" aria-label="Tutup">×</button></div>
<div class="cb" id="cbd"><div class="g2">${txt('xn', 'Nama mata kuliah', c.name, 'placeholder="Contoh: Pemrograman Web" maxlength="60" autocomplete="off"')}${txt('xk', 'Kode mata kuliah', c.kode, 'placeholder="Contoh: IF201" maxlength="10" autocomplete="off" style="text-transform:uppercase"')}</div>
${pil('xs', 'Jumlah SKS', [1, 2, 3, 4, 5, 6], c.sks || 3)}${pil('xm', 'Semester', [1, 2, 3, 4, 5, 6, 7, 8], c.sem || 1)}
<h3>Jadwal kuliah</h3>${pil('xh', 'Hari', ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'], hr)}<div class="g2 eq">${txt('x1', 'Jam mulai', m1, 'type="time"')}${txt('x2', 'Jam selesai', m2, 'type="time"')}</div>
<h3>Pengampu</h3><div class="f"><label for="xd">Dosen pengampu</label><select id="xd"><option value="">Pilih dosen pengampu</option>${dOpts()
      .map((o) => `<option value="${o[0]}"${o[0] === c.dosen ? ' selected' : ''}>${esc(o[1])}</option>`)
      .join('')}</select></div>
<div class="pv" id="pv" aria-live="polite"></div></div>
<div class="cft" id="cft"><button class="btn o" onclick="tutupC()">Batal</button><button class="btn" onclick="mok()">${id ? 'Simpan perubahan' : 'Tambah mata kuliah'}</button></div></div></div>`;
  $('app').inert = true;
  const pick = (n) => document.querySelector(`input[name="${n}"]:checked`)?.value || '';
  const data = () => ({
    name: v('xn'),
    kode: v('xk').toUpperCase(),
    sks: +pick('xs'),
    sem: +pick('xm'),
    jadwal: pick('xh') + ' ' + v('x1').replace(':', '.') + '-' + v('x2').replace(':', '.'),
    dosen: $('xd').value,
  });
  const bentrok = (o) =>
    v('x1') &&
    v('x2') &&
    D.courses.find((x) => {
      if (x.id === id || x.dosen !== o.dosen || !x.jadwal) return false;
      const [h, j = ''] = x.jadwal.split(' '),
        [a, b] = j.split('-');
      return h === pick('xh') && v('x1').replace(':', '.') < b && v('x2').replace(':', '.') > a;
    });
  const pratinjau = () => {
    const o = data(),
      b = bentrok(o);
    $('pv').innerHTML =
      `<div class="mu">Pratinjau</div><b>${esc(o.name || 'Nama mata kuliah')}</b><div class="mu">${esc(o.kode || 'Kode')} · ${o.sks} SKS · Semester ${o.sem}</div><div class="mu">${v('x1') && v('x2') ? esc(o.jadwal) : pick('xh') + ', jam belum diisi'} · ${o.dosen ? esc(un(o.dosen)) : 'Dosen belum dipilih'}</div>${b ? `<div class="warn">Jadwal dosen ini bentrok dengan ${esc(b.name)} (${esc(b.jadwal)}).</div>` : ''}`;
  };
  const awal = JSON.stringify(data());
  window.tutupC = () => {
    if (JSON.stringify(data()) === awal) return xm();
    $('cft').innerHTML =
      `<b style="margin-right:auto">Buang perubahan yang belum disimpan?</b><button class="btn o" id="lanjut">Lanjut mengisi</button><button class="btn d" onclick="xm()">Buang</button>`;
    const f = $('cft'),
      b = $('lanjut');
    b.onclick = () => {
      f.innerHTML = kaki;
    };
    b.focus();
  };
  const kaki = $('cft').innerHTML;
  const salah = (i, t) => {
    const el = $(i);
    cek(el);
    let m = el.nextElementSibling;
    if (!m) {
      el.insertAdjacentHTML('afterend', '<div class="er" role="alert"></div>');
      m = el.nextElementSibling;
    }
    m.textContent = t;
    el.classList.add('inv');
    el.focus();
    return false;
  };
  mcb = () => {
    const o = data();
    if (D.courses.some((x) => x.id !== id && (x.kode || '').toUpperCase() === o.kode))
      return salah('xk', 'Kode ini sudah dipakai.');
    if (v('x2') <= v('x1')) return salah('x2', 'Harus lebih lambat dari jam mulai.');
    if (id) Object.assign(c, o);
    else D.courses.push({ id: uid(), mhs: [], ...o });
    save();
    toast(id ? 'Mata kuliah diperbarui.' : 'Mata kuliah ditambahkan.');
    render();
  };
  ['input', 'change'].forEach((t) => $('cbd').addEventListener(t, pratinjau));
  pratinjau();
  $('xn').focus();
}
function adminU(r) {
  const k = r === 'dosen' ? 'ds' : 'mh';
  return `<div class="card"><div class="row sp"><h2 style="margin:0">Daftar ${r} · ${D.users.filter((u) => u.role === r).length}</h2><div class="row"><input type="search" placeholder="Cari nama, ${r === 'dosen' ? 'NIP' : 'NIM'}, atau email" value="${esc(Q[k])}" oninput="Q['${k}']=this.value;PG['${k}']=1;$('tbw').innerHTML=utab('${r}')" style="width:290px">${r === 'mahasiswa' ? '<button class="btn o" onclick="impor()">Impor CSV</button>' : ''}<button class="btn" onclick="ufrm('${r}')">${ic('user')}Tambah ${r}</button></div></div><div id="tbw">${utab(r)}</div></div>`;
}
function utab(r) {
  const d = r === 'dosen',
    k = d ? 'ds' : 'mh',
    q = Q[k].toLowerCase(),
    all = D.users.filter(
      (u) => u.role === r && [u.name, u.user, u.nim, u.nip, u.email].join(' ').toLowerCase().includes(q),
    ),
    pn = Math.max(1, Math.ceil(all.length / SZ));
  PG[k] = Math.min(PG[k], pn);
  const a = (PG[k] - 1) * SZ,
    us = all.slice(a, a + SZ);
  return `<div class="tw"><table><thead><tr><th>Nama</th>${d ? '<th>NIP</th><th>Nama pengguna</th>' : '<th>NIM</th><th>Angkatan</th><th>Semester</th>'}<th>Email</th><th>Mata kuliah</th><th></th></tr></thead><tbody>${
    us
      .map((u) => {
        const n = D.courses.filter((c) => (d ? c.dosen === u.id : c.mhs.includes(u.id))).length;
        return `<tr><td>${orang(u.name)}</td>${d ? `<td>${esc(u.nip || '-')}</td><td>${esc(u.user)}</td>` : `<td>${esc(u.nim || '-')}</td><td>${u.angkatan || '-'}</td><td>${u.angkatan ? sem(u.angkatan) : '-'}</td>`}<td>${esc(u.email || '-')}</td><td><span class="bd b-in">${n} mata kuliah</span></td><td><div class="row" style="flex-wrap:nowrap"><button class="btn o sm" onclick="ufrm('${r}','${u.id}')">Ubah</button><button class="btn o sm" onclick="resetPw('${u.id}')">Atur ulang sandi</button><button class="btn d sm" onclick="delU('${u.id}')">Hapus</button></div></td></tr>`;
      })
      .join('') || `<tr><td colspan="8">${empty('Tidak ada data yang cocok.')}</td></tr>`
  }</tbody></table></div><div class="row sp" style="margin-top:14px"><span class="mu">Menampilkan ${all.length ? a + 1 : 0}-${a + us.length} dari ${all.length}</span><div class="row"><button class="btn o sm" onclick="pgo('${r}',-1)"${PG[k] <= 1 ? ' disabled' : ''}>Sebelumnya</button><span class="mu">Halaman ${PG[k]} dari ${pn}</span><button class="btn o sm" onclick="pgo('${r}',1)"${PG[k] >= pn ? ' disabled' : ''}>Berikutnya</button></div></div>`;
}
function impor() {
  const ta =
    'width:100%;font:12px ui-monospace,monospace;border:1px solid var(--ln);border-radius:10px;padding:10px;background:var(--sf);color:var(--ink)';
  modal(
    'Impor mahasiswa',
    `<p class="mu" style="margin:0 0 10px">Satu mahasiswa per baris: <b>nama,nim,email</b>. Pilih file CSV atau tempel dari Excel. Kata sandi awal dibuat acak.</p>${fpick('if', '.csv,.txt', 'Berkas CSV atau TXT, atau tempel teks di bawah.', "this.files[0]&&this.files[0].text().then(t=>$('it2').value=t)")}<textarea id="it2" rows="7" placeholder="Nama Mahasiswa,25208001,25208001@unima.ac.id" style="${ta};margin-top:10px"></textarea>`,
    'Impor',
    () => {
      const yr = new Date().getFullYear(),
        ok = [],
        gl = [];
      $('it2')
        .value.split(/\r?\n/)
        .forEach((l, i) => {
          if (!l.trim()) return;
          const [n, nim, e] = l.split(/[;,\t]/).map((x) => x.trim().replace(/^"|"$/g, ''));
          if (/^nama$/i.test(n)) return;
          if (
            !n ||
            !nim ||
            !okEmail(e || '') ||
            D.users.some((x) => x.user === nim || x.nim === nim) ||
            ok.some((x) => x.nim === nim)
          ) {
            gl.push('Baris ' + (i + 1) + ': ' + l);
            return;
          }
          ok.push({
            id: uid(),
            role: 'mahasiswa',
            name: n,
            nim,
            user: nim,
            email: e,
            angkatan: yr,
            pass: sandi(),
          });
        });
      if (!ok.length) {
        toast('Tidak ada baris valid. Format: nama,nim,email.', 1);
        return false;
      }
      D.users.push(...ok);
      save();
      render();
      const t =
        ok.map((x) => x.nim + '\t' + x.name + '\t' + x.pass).join('\n') +
        (gl.length ? '\n\nDilewati:\n' + gl.join('\n') : '');
      setTimeout(
        () =>
          modal(
            'Hasil impor',
            `<p class="mu" style="margin:0 0 10px">${ok.length} akun dibuat${gl.length ? ', ' + gl.length + ' baris dilewati' : ''}. Simpan daftar ini, kata sandi tidak ditampilkan lagi.</p><textarea readonly rows="8" style="${ta}">${esc(t)}</textarea>`,
            'Selesai',
          ),
        0,
      );
    },
  );
}
function pgo(r, n) {
  PG[r === 'dosen' ? 'ds' : 'mh'] += n;
  $('tbw').innerHTML = utab(r);
}
function ufrm(r, id) {
  const u = D.users.find((x) => x.id === id) || {},
    d = r === 'dosen',
    yr = new Date().getFullYear(),
    fs = [
      { id: 'un', label: 'Nama lengkap', ph: 'Masukkan nama lengkap', val: u.name },
      {
        id: 'ui',
        label: d ? 'NIP' : 'NIM',
        ph: d ? 'Contoh: 198001012005011001' : 'Contoh: 25208001',
        val: d ? u.nip : u.nim,
      },
    ];
  if (d) fs.push({ id: 'uu', label: 'Nama pengguna (harus unik)', ph: 'Contoh: dosen3', val: u.user });
  else
    fs.push({
      id: 'ua',
      label: 'Angkatan',
      val: String(u.angkatan || yr),
      opts: Array.from({ length: 8 }, (_, i) => String(yr - i)).map((y) => [y, y]),
    });
  fs.push({ id: 'ue', label: 'Email', ph: 'nama@unima.ac.id', type: 'email', val: u.email });
  if (!id)
    fs.push({
      id: 'xp',
      label: 'Kata sandi awal (minimal 6 karakter)',
      ph: 'Minimal 6 karakter',
      type: 'password',
    });
  form((id ? 'Ubah ' : 'Tambah ') + r, fs, id ? 'Simpan' : 'Tambah', () => {
    const n = v('un'),
      i = v('ui'),
      us = d ? v('uu') : i,
      e = v('ue'),
      p = id ? '' : $('xp').value;
    if (!n || !i || !us || !okEmail(e)) {
      toast('Lengkapi semua data dengan benar, termasuk email.', 1);
      return false;
    }
    if (D.users.some((x) => x.id !== id && (x.user === us || (d ? x.nip === i : x.nim === i)))) {
      toast((d ? 'NIP atau nama pengguna' : 'NIM') + ' sudah terdaftar.', 1);
      return false;
    }
    if (!id && p.length < 6) {
      toast('Kata sandi minimal 6 karakter.', 1);
      return false;
    }
    const o = { name: n, email: e, user: us };
    if (d) o.nip = i;
    else {
      o.nim = i;
      o.angkatan = +$('ua').value;
    }
    if (id) Object.assign(u, o);
    else D.users.push({ id: uid(), role: r, pass: p, ...o });
    save();
    toast(id ? 'Data diperbarui.' : 'Akun dibuat. Nama pengguna: ' + us);
    render();
  });
  if (!id) gbtn();
}
function resetPw(id) {
  const u = D.users.find((x) => x.id === id);
  form(
    'Atur ulang kata sandi',
    [{ id: 'xp', label: 'Kata sandi baru untuk ' + esc(u.name), ph: 'Minimal 6 karakter', type: 'password' }],
    'Simpan kata sandi',
    () => {
      if ($('xp').value.length < 6) {
        toast('Kata sandi minimal 6 karakter.', 1);
        return false;
      }
      u.pass = $('xp').value;
      save();
      toast('Kata sandi diperbarui. Sampaikan ke pemilik akun.');
    },
  );
  gbtn();
}
function delU(id) {
  ask('Hapus pengguna ini? Jika dosen, mata kuliah dan riwayatnya ikut terhapus.', () => {
    D.users = D.users.filter((u) => u.id !== id);
    D.courses.filter((c) => c.dosen === id).forEach((c) => rmC(c.id));
    D.courses.forEach((c) => (c.mhs = c.mhs.filter((m) => m !== id)));
    D.att = D.att.filter((a) => a.mhs !== id);
    save();
    toast('Pengguna dihapus.');
    render();
  });
}
function rmC(id) {
  D.courses = D.courses.filter((c) => c.id !== id);
  const ss = D.sessions.filter((s) => s.course === id).map((s) => s.id);
  D.sessions = D.sessions.filter((s) => s.course !== id);
  D.att = D.att.filter((a) => !ss.includes(a.session));
}
function delC(id) {
  ask('Hapus mata kuliah ini beserta seluruh sesi dan data absensinya?', () => {
    rmC(id);
    save();
    toast('Mata kuliah dihapus.');
    render();
  });
}
function enroll(c) {
  if (!isi('e' + c)) return;
  const m = $('e' + c).value;
  D.courses.find((x) => x.id === c).mhs.push(m);
  save();
  render();
}
function unenroll(c, m) {
  const x = D.courses.find((k) => k.id === c);
  x.mhs = x.mhs.filter((i) => i !== m);
  save();
  render();
}
