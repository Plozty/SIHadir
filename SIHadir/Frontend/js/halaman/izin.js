/* Izin dan sakit */
let FZ = 'p';
const pend = () =>
  (D.req || []).filter(
    (x) => x.status === 'p' && D.courses.some((c) => c.id === x.course && c.dosen === me.id),
  ).length;
const banIzin = (cs) => {
  const n = pend();
  return n
    ? `<div class="card act row sp"><div><b>${n} pengajuan izin menunggu keputusan</b><div class="mu">Mahasiswa menunggu persetujuan Anda.</div></div><button class="btn" onclick="go('pz')">Tinjau pengajuan</button></div>`
    : '';
};
const izinDosen = (cs) => {
  const all = (D.req || []).filter((x) => cs.some((c) => c.id === x.course)).sort((a, b) => b.time - a.time),
    cnt = (k) => all.filter((x) => x.status === k).length,
    list = FZ === '*' ? all : all.filter((x) => x.status === FZ),
    S = { p: ['Menunggu', 'in'], a: ['Disetujui', 'ok'], r: ['Ditolak', 'er'] };
  return (
    hero('Pengajuan izin dan sakit', 'Tinjau bukti, lalu setujui atau tolak pengajuan mahasiswa.') +
    `<div class="st">${stat('Menunggu', cnt('p'), 'warn')}${stat('Disetujui', cnt('a'), 'check')}${stat('Ditolak', cnt('r'), 'hist')}${stat('Total pengajuan', all.length, 'table')}</div><div class="zt">${[
      ['p', 'Menunggu'],
      ['a', 'Disetujui'],
      ['r', 'Ditolak'],
      ['*', 'Semua'],
    ]
      .map(
        ([k, t]) =>
          `<button class="btn ${FZ === k ? '' : 'o'} sm" onclick="FZ='${k}';render()">${t} · ${k === '*' ? all.length : cnt(k)}</button>`,
      )
      .join(
        '',
      )}</div>${list.length ? `<div class="grid">${list.map((x) => `<div class="card ${x.status === 'p' ? 'act' : ''}"><div class="row sp"><div><b>${esc(un(x.mhs))}</b><div class="mu">${esc((D.users.find((u) => u.id === x.mhs) || {}).nim || '')}</div></div><span class="bd b-${S[x.status][1]}">${S[x.status][0]}</span></div><div class="row" style="margin:10px 0">${bd(x.type)}<span>${esc((D.courses.find((c) => c.id === x.course) || {}).name || '-')}</span></div><div class="mu">${ket(x)}</div><div style="margin:10px 0">${esc(x.reason)}</div><div class="mu">Dikirim ${fmt(x.time)}${x.dt ? ' · Diputuskan ' + fmt(x.dt) : ''}</div><div class="row" style="margin-top:12px">${x.file ? tombolBukti(x) : '<span class="mu">Tanpa bukti</span>'}${x.status === 'p' ? `<button class="btn sm" onclick="decide('${x.id}',1)">Setujui</button><button class="btn d sm" onclick="decide('${x.id}',0)">Tolak</button>` : ''}</div></div>`).join('')}</div>` : empty('Tidak ada pengajuan pada kategori ini.')}`
  );
};
const reqs = (cs) => {
  const r = (D.req || []).filter((x) => x.status === 'p' && cs.some((c) => c.id === x.course));
  return r.length
    ? `<div class="card act"><h2>Pengajuan izin menunggu · ${r.length}</h2><div class="tw"><table><tbody>${r.map((x) => `<tr><td><b>${esc(un(x.mhs))}</b></td><td>${esc(D.courses.find((c) => c.id === x.course).name)}</td><td>${bd(x.type)}</td><td>${ket(x)}</td><td>${tombolBukti(x)}</td><td style="white-space:normal">${esc(x.reason)}</td><td><div class="row" style="flex-wrap:nowrap"><button class="btn sm" onclick="decide('${x.id}',1)">Setujui</button><button class="btn d sm" onclick="decide('${x.id}',0)">Tolak</button></div></td></tr>`).join('')}</tbody></table></div></div>`
    : '';
};
const hariTgl = (d) =>
  new Date(d + 'T00:00').toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
const ket = (x) => (x.n ? `Ke-${x.n}<div class="mu">${hariTgl(x.date)}</div>` : '-');
const tombolBukti = (x) =>
  x.file ? `<button class="btn o sm" onclick="lihatBukti('${x.id}')">Lihat bukti</button>` : '-';
function lihatBukti(id) {
  const x = D.req.find((q) => q.id === id);
  modal(
    'Bukti pendukung',
    `${x.file.startsWith('data:image/') ? `<img src="${esc(x.file)}" alt="Bukti pendukung" style="max-width:100%">` : ''}<p>${esc(x.fname)}</p><a href="${esc(x.file)}" download="${esc(x.fname)}">Unduh file</a>`,
  );
}
function opsiTemu(cid) {
  const c = D.courses.find((x) => x.id === cid),
    next = temu({ ...c }).n,
    ns = sess(cid)
      .filter((q) => stOf(q.id, me.id) !== 'H')
      .map((q) => q.n);
  if (!ns.includes(next) && !sess(cid).some((q) => q.n === next)) ns.push(next);
  return (
    '<option value="">Pilih pertemuan</option>' +
    ns.map((n) => `<option value="${n}">Pertemuan ke-${n}</option>`).join('')
  );
}
function isiTgl() {
  const c = D.courses.find((x) => x.id === v('rc')),
    n = +v('ip'),
    q = sess(c.id).find((k) => k.n === n),
    t = q ? q.time : temu(c).t;
  if (n && t) {
    const d = new Date(t);
    $('itg').value = [d.getFullYear(), d.getMonth() + 1, d.getDate()]
      .map((k) => String(k).padStart(2, '0'))
      .join('-');
    cek($('itg'));
  } else $('itg').value = '';
  isiHari();
}
function isiHari() {
  $('ih').value = v('itg')
    ? new Date(v('itg') + 'T00:00').toLocaleDateString('id-ID', { weekday: 'long' })
    : '';
}
const fpick = (id, acc, h, on = '') =>
  `<label class="fp" for="${id}" id="${id}-l" ondragover="event.preventDefault();this.classList.add('dg')" ondragleave="this.classList.remove('dg')" ondrop="event.preventDefault();this.classList.remove('dg');const i=$('${id}');i.files=event.dataTransfer.files;i.dispatchEvent(new Event('change'))"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4m0 0L7 9m5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg><span class="fpt"><b id="${id}-n">Pilih file bukti</b><small>${h}</small></span><span class="fpb">Telusuri</span></label><input id="${id}" class="fx" type="file" accept="${acc}" data-opt="1" onchange="fpUpd('${id}');${on}">`;
function fpUpd(id) {
  const f = $(id).files[0],
    l = $(id + '-l');
  l.classList.toggle('ok', !!f);
  $(id).classList.remove('inv');
  $(id + '-n').textContent = f
    ? f.name +
      ' · ' +
      (f.size < 1048576
        ? Math.max(1, Math.round(f.size / 1024)) + ' KB'
        : (f.size / 1048576).toFixed(1) + ' MB')
    : 'Pilih file bukti';
}
function jenis() {
  const sakit = v('rt') === 'S',
    f = $('ib');
  $('lb').textContent = sakit ? 'Bukti surat dokter (wajib)' : 'Bukti pendukung (opsional untuk izin)';
  if (sakit) delete f.dataset.opt;
  else {
    f.dataset.opt = '1';
    f.classList.remove('inv');
    const m = f.nextElementSibling;
    if (m && m.classList.contains('er')) m.remove();
  }
}
const bacaFile = (f) =>
  new Promise((ok, no) => {
    const img = f.type.startsWith('image/');
    if (!img && (f.type !== 'application/pdf' || f.size > 1048576)) return no();
    const rd = new FileReader();
    rd.onerror = no;
    rd.onload = () => {
      if (!img) return ok(rd.result);
      const g = new Image();
      g.onerror = no;
      g.onload = () => {
        const k = Math.min(1, 1280 / Math.max(g.width, g.height)),
          c = document.createElement('canvas');
        c.width = g.width * k;
        c.height = g.height * k;
        const x = c.getContext('2d');
        x.fillStyle = '#fff';
        x.fillRect(0, 0, c.width, c.height);
        x.drawImage(g, 0, 0, c.width, c.height);
        ok(c.toDataURL('image/jpeg', 0.75));
      };
      g.src = rd.result;
    };
    rd.readAsDataURL(f);
  });
async function sendReq() {
  if (!isi(...($('ib').dataset.opt ? ['ip', 'itg', 'rr'] : ['ip', 'itg', 'ib', 'rr']))) return;
  const o = {
      id: uid(),
      course: v('rc'),
      mhs: me.id,
      type: v('rt'),
      n: +v('ip'),
      date: v('itg'),
      reason: v('rr'),
      time: Date.now(),
      status: 'p',
    },
    f = $('ib').files[0];
  D.req = D.req || [];
  if (D.req.some((x) => x.mhs === o.mhs && x.course === o.course && x.n === o.n && x.status !== 'r'))
    return toast('Pertemuan ini sudah pernah kamu ajukan.', 1);
  if (f) {
    try {
      o.file = await bacaFile(f);
      o.fname = f.name;
    } catch (e) {
      return toast('File tidak bisa dipakai. Gunakan foto atau PDF maksimal 1 MB.', 1);
    }
  }
  D.req.push(o);
  try {
    localStorage.setItem(KEY, JSON.stringify(D));
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      D.req.pop();
      return toast('Penyimpanan penuh. Gunakan file yang lebih kecil.', 1);
    }
  }
  toast('Pengajuan terkirim ke dosen.');
  render();
}
const terapkan = (q, x) => {
  D.att = D.att.filter((a) => !(a.session === q.id && a.mhs === x.mhs));
  D.att.push({ session: q.id, mhs: x.mhs, time: Date.now(), st: x.type });
};
function decide(id, ok) {
  const x = D.req.find((q) => q.id === id);
  x.status = ok ? 'a' : 'r';
  x.dt = Date.now();
  x.by = me.name;
  let m = 'Pengajuan ditolak.';
  if (ok) {
    const ss = sess(x.course),
      q = x.n ? ss.find((k) => k.n === x.n) : ss.filter((k) => !live(k) && stOf(k.id, x.mhs) === 'A').pop();
    if (q) {
      terapkan(q, x);
      m = 'Disetujui. Pertemuan ' + q.n + ' diubah menjadi ' + ST[x.type][0] + '.';
    } else m = 'Disetujui. Status diterapkan saat pertemuan dibuka.';
  }
  save();
  toast(m);
  render();
}
const tgl2 = (t) =>
  new Date(t).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
function temu(c) {
  const ss = sess(c.id),
    op = ss.find(live);
  if (op)
    return {
      n: op.n,
      t: op.time,
      topik: op.topic,
      op,
      sudah: D.att.some((a) => a.session === op.id && a.mhs === me.id),
    };
  const d = new Date(),
    h = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'].indexOf(
      (c.jadwal || '').split(' ')[0],
    ),
    akhir = ss[ss.length - 1];
  let t = null;
  if (h >= 0) {
    let beda = (h - d.getDay() + 7) % 7;
    if (!beda && akhir && new Date(akhir.time).toDateString() === d.toDateString()) beda = 7;
    d.setDate(d.getDate() + beda);
    t = d;
  }
  return { n: (akhir ? akhir.n : 0) + 1, t };
}
const stat2 = (x) =>
  x.op
    ? x.sudah
      ? '<span class="bd b-ok">Sudah absen</span>'
      : '<span class="bd b-in">Dibuka</span>'
    : '<span class="bd b-wr">Belum dibuka</span>';
function infoTemu(id) {
  const c = D.courses.find((x) => x.id === id);
  if (!c)
    return '<b>Pilih mata kuliah</b><span class="mu">Pertemuan, hari, dan tanggal akan tampil di sini.</span>';
  const x = temu(c);
  return `<div class="row sp"><span class="mu">${x.op ? 'Pertemuan sekarang' : 'Pertemuan berikutnya'}</span>${stat2(x)}</div><b>Pertemuan ke-${x.n}</b><div>${x.t ? tgl2(x.t) : 'Jadwal belum diatur'}</div>${x.op ? `<b style="font-size:13px">${x.op.mode === 'luring' ? 'Luring: wajib dalam 150 m dari gedung PTIK' : 'Daring'}</b>` : ''}<div class="mu">${esc(c.jadwal || '')}${x.op ? ' · ' + esc(x.topik) + ' · ditutup dalam <span data-exp="' + x.op.exp + '">' + mmss(x.op.exp - Date.now()) + '</span>' : ''}</div>`;
}
function isiAbsen(cs) {
  if (!cs.length)
    return `<div class="card">${empty('Kamu belum terdaftar di mata kuliah apa pun. Hubungi admin.')}</div>`;
  const pilih = (
    cs.find((c) => {
      const x = temu(c);
      return x.op && !x.sudah;
    }) || {}
  ).id;
  return `<div class="dua"><div class="card"><h2>Isi absensi</h2><div class="mu" style="margin-bottom:16px">Masukkan kode yang ditampilkan dosen di kelas.</div><div class="f"><label for="mc">Mata kuliah</label><select id="mc" onchange="$('it').innerHTML=infoTemu(this.value)"><option value="">Pilih mata kuliah</option>${cs.map((c) => `<option value="${c.id}"${c.id === pilih ? ' selected' : ''}>${esc(c.name)} · ${esc(un(c.dosen))}</option>`).join('')}</select></div><div class="info" id="it" aria-live="polite">${infoTemu(pilih)}</div><div class="f"><label for="mk">Kode dari dosen</label><input id="mk" maxlength="6" placeholder="ABC123" style="text-transform:uppercase;letter-spacing:8px;font:700 28px ui-monospace,monospace;text-align:center" onkeydown="if(event.key==='Enter')submitAbsen()"></div><div class="f cam"><label>Foto kehadiran (wajib)</label><div id="cam">${kotakFoto()}</div><input id="fk" class="fx" type="file" accept="image/*" capture="user" data-opt="1" onchange="fotoFile(this)"></div><button class="btn bg" onclick="submitAbsen()">Kirim kehadiran</button></div>
<div class="card"><h2>Pertemuan mata kuliahmu</h2>${cs
    .map((c) => {
      const x = temu(c);
      return `<div class="brs"><div><b>${esc(c.name)}</b><div class="mu">Pertemuan ke-${x.n} · ${x.t ? tgl2(x.t) : 'Jadwal belum diatur'}</div></div>${stat2(x)}</div>`;
    })
    .join(
      '',
    )}</div></div><div class="card"><h2>Kehadiran terakhir</h2><div class="tw"><table><thead><tr><th>Mata kuliah</th><th>Pertemuan</th><th>Hari dan tanggal</th><th>Status</th></tr></thead><tbody>${
    D.sessions
      .filter((q) => !live(q) && cs.some((c) => c.id === q.course))
      .sort((a, b) => b.time - a.time)
      .slice(0, 6)
      .map(
        (q) =>
          `<tr><td>${esc(cs.find((c) => c.id === q.course).name)}</td><td>Ke-${q.n}</td><td>${tgl2(q.time)}</td><td>${bd(stOf(q.id, me.id))}</td></tr>`,
      )
      .join('') || `<tr><td colspan="4">${empty('Belum ada pertemuan.')}</td></tr>`
  }</tbody></table></div></div>`;
}
const izin = (cs) => {
  const my = (D.req || []).filter((x) => x.mhs === me.id).sort((a, b) => b.time - a.time),
    S = { p: ['Menunggu', 'in'], a: ['Disetujui', 'ok'], r: ['Ditolak', 'er'] };
  return `<div class="dua"><div class="card"><h2>Ajukan izin atau sakit</h2><div class="mu" style="margin-bottom:16px">Dosen akan menyetujui atau menolak. Jika disetujui, status pada pertemuan yang kamu pilih akan diubah.</div>${cs.length ? `<div class="fg"><div class="f"><label for="rc">Mata kuliah</label><select id="rc" onchange="$('ip').innerHTML=opsiTemu(this.value);$('itg').value=$('ih').value=''">${cs.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></div><div class="f"><label for="rt">Jenis</label><select id="rt" onchange="jenis()"><option value="I">Izin</option><option value="S">Sakit</option></select></div></div><div class="f"><label for="ip">Pertemuan ke</label><select id="ip" onchange="isiTgl()">${opsiTemu(cs[0].id)}</select></div><div class="fg"><div class="f"><label for="itg">Tanggal</label><input id="itg" type="date" onchange="isiHari()"></div><div class="f"><label for="ih">Hari</label><input id="ih" readonly placeholder="Terisi otomatis dari tanggal"></div></div><div class="f"><label for="ib" id="lb">Bukti pendukung (opsional untuk izin)</label>${fpick('ib', 'image/*,application/pdf', 'Foto atau PDF, maksimal 1 MB. Bisa juga seret dan lepas ke sini.')}</div><div class="f"><label for="rr">Alasan</label><input id="rr" placeholder="Contoh: surat dokter terlampir"></div><button class="btn bg" onclick="sendReq()">Kirim pengajuan</button>` : empty('Kamu belum terdaftar di mata kuliah.')}</div><div class="card"><h2>Ringkasan pengajuan</h2>${Object.keys(
    S,
  )
    .map(
      (k) =>
        `<div class="brs"><span class="bd b-${S[k][1]}">${S[k][0]}</span><b>${my.filter((x) => x.status === k).length}</b></div>`,
    )
    .join(
      '',
    )}<div class="info" style="margin:16px 0 0"><b>Cara mengajukan</b><div class="mu">1. Pilih mata kuliah dan jenis pengajuan.<br>2. Tulis alasan dengan jelas.<br>3. Kirim, lalu tunggu keputusan dosen.<br>Untuk sakit, lampirkan surat dokter.</div></div><h2 style="margin-top:20px">Kehadiranmu</h2>${cs.map((c) => `<div style="margin-top:12px"><div class="row sp"><b>${esc(c.name)}</b>${pbd(pc(c.id, me.id))}</div>${pbar(pc(c.id, me.id))}</div>`).join('')}</div></div><div class="card"><h2>Pengajuan saya</h2><div class="tw"><table><thead><tr><th>Mata kuliah</th><th>Jenis</th><th>Pertemuan</th><th>Bukti</th><th>Alasan</th><th>Dikirim</th><th>Status</th></tr></thead><tbody>${my.map((x) => `<tr><td>${esc((D.courses.find((c) => c.id === x.course) || {}).name || '-')}</td><td>${bd(x.type)}</td><td>${ket(x)}</td><td>${tombolBukti(x)}</td><td style="white-space:normal">${esc(x.reason)}</td><td>${fmt(x.time)}</td><td><span class="bd b-${S[x.status][1]}">${S[x.status][0]}</span></td></tr>`).join('') || `<tr><td colspan="7">${empty('Belum ada pengajuan.')}</td></tr>`}</tbody></table></div></div>`;
};
