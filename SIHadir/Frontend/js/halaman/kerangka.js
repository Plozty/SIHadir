/* Menggambar menu samping dan isi halaman */
/* render */
function render() {
  if (!me) {
    $('app').innerHTML = loginHTML();
    if (Date.now() < kunci) hitungMundur();
    return;
  }
  stopKamera();
  FOTO = '';
  const r = me.role,
    N = NAV[r],
    cur = N.find((n) => n[0] === view) || N[0],
    raw = { mahasiswa: mhs, dosen: dosen, admin: admin }[r](),
    body = cur === N[0] ? raw.replace(/<!--\/?H-->/g, '') : raw.replace(/<!--H-->[\s\S]*?<!--\/H-->/, '');
  $('app').innerHTML =
    `<div class="app"><nav class="sb"><div class="lg"><img class="logo" src="${LOGO}" alt="Logo PTIK Universitas Negeri Manado"><span><b>SIHadir</b></span></div>${N.map((n) => `<button class="nv ${view === n[0] ? 'on' : ''}" onclick="go('${n[0]}')">${ic(n[2])}<span class="t2">${n[1]}</span>${n[0] === 'pz' && pend() ? `<i class="nb" aria-label="${pend()} pengajuan menunggu">${pend()}</i>` : ''}</button>`).join('')}
<div class="us"><div class="ur"><div class="av">${esc(ini(me.name))}</div><div>${esc(me.name)}<small>${r}</small></div></div><button class="btn sm" onclick="profil()">Edit profil</button><button class="btn sm" onclick="logout()">Keluar</button></div></nav>
<main class="mn"><div class="wrap"><div class="top"><div><h1>${cur[1]}</h1><div class="mu">Halo, ${esc(me.name.split(' ').filter((w) => !/^(Dr\.|Ibu)$/.test(w))[0])} · ${new Date().toLocaleDateString('id-ID', { dateStyle: 'full' })}</div></div><button class="btn o sm" onclick="tgl()" aria-label="Ganti tema">${ic('moon')}</button></div>${body}</div></main></div>`;
  cariRekap();
  if ($('rwn')) cariRw();
  cariMK();
}
