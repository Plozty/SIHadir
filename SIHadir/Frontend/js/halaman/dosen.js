/* Halaman dosen: buka absensi dan rekap */
/* dosen */
function dosen() {
  const cs = D.courses.filter((c) => c.dosen === me.id),
    act = D.sessions.filter((s) => live(s) && cs.some((c) => c.id === s.course)).length,
    pr = cs.flatMap((c) => c.mhs.map((m) => pc(c.id, m))),
    avg = pr.length ? Math.round(pr.reduce((a, b) => a + b, 0) / pr.length) : 0;
  const head =
    '<!--H-->' +
    hero(
      'Kelas hari ini',
      'Buka absensi, tampilkan kode di layar proyektor, dan pantau kehadiran langsung.',
    ) +
    `<div class="st">${stat('Mata kuliah', cs.length, 'book')}${stat('Sesi aktif', act, 'check')}${stat('Mahasiswa', new Set(cs.flatMap((c) => c.mhs)).size, 'users')}${stat('Rata-rata hadir', avg + '%', 'chart')}</div>` +
    '<!--/H-->';
  if (view === 'rk') return head + daftarRekap(cs);
  if (view === 'pz') return izinDosen(cs);
  if (view !== 'ba')
    return (
      head +
      risk(cs) +
      banIzin(cs) +
      `<div class="grid">${
        cs
          .map((c) => {
            const op = D.sessions.find((s) => s.course === c.id && live(s));
            return `<div class="card"><div class="row sp"><b style="font-size:17px">${esc(c.name)}</b>${op ? '<span class="bd b-ok">Absensi aktif</span>' : ''}</div><div class="mu">${esc(c.kode || '')} · ${c.mhs.length} mahasiswa · ${sess(c.id).length} pertemuan</div><div class="mu">${esc(c.jadwal || 'Jadwal belum diatur')}</div></div>`;
          })
          .join('') || empty('Belum ada mata kuliah. Hubungi admin untuk menambahkan.')
      }</div>`
    );
  return (
    hero('Buka absensi kelas', 'Pilih kelas, bagikan kode, lalu pantau mahasiswa yang hadir.') +
    `<div class="grid">${
      cs
        .map((c) => {
          const op = D.sessions.find((s) => s.course === c.id && live(s));
          return `<div class="card ${op ? 'act' : ''}"><div class="row sp"><div><b style="font-size:17px">${esc(c.name)}</b><div class="mu">${esc(c.kode || '')} · ${c.mhs.length} mahasiswa · ${sess(c.id).length} pertemuan</div></div>${op ? '<span class="bd b-ok">Aktif</span>' : ''}</div>${
            op
              ? `<div class="mu" style="margin-top:12px">Pertemuan ${op.n} · ${op.mode === 'luring' ? 'Luring' : 'Daring'} · ${esc(op.topic)} · berakhir dalam <b data-exp="${op.exp}">${mmss(op.exp - Date.now())}</b></div><div class="cd" data-code="${op.id}">${op.code}</div><div class="ro">${c.mhs
                  .map((m) => {
                    const h = stOf(op.id, m) === 'H';
                    return `<button class="${h ? 'h' : ''}" onclick="mark('${op.id}','${m}')" title="Klik untuk tandai hadir atau batal"><span>${esc(un(m).split(' ')[0])}</span>${h ? '✓' : '○'}</button>`;
                  })
                  .join(
                    '',
                  )}</div><div class="row sp"><span><b data-live="${op.id}">${D.att.filter((a) => a.session === op.id && a.st === 'H').length}</b> dari ${c.mhs.length} hadir</span><div class="row"><button class="btn o sm" onclick="proj('${op.id}')">Layar proyektor</button><button class="btn o sm" onclick="lihatFoto('${op.id}')">Lihat foto</button><button class="btn o sm" onclick="ext('${op.id}')">+5 menit</button><button class="btn d sm" onclick="closeS('${op.id}')">Tutup</button></div></div>`
              : `<div style="margin-top:14px">${berikut(c.id) > MAKS ? '<span class="bd b-ok">Semua 16 pertemuan selesai</span>' : `<button class="btn" onclick="openS('${c.id}')">Buka pertemuan ke-${berikut(c.id)}</button>`}</div>`
          }</div>`;
        })
        .join('') || empty('Belum ada mata kuliah. Hubungi admin untuk menambahkan.')
    }</div>`
  );
}
function rekap(c) {
  const ss = sess(c.id),
    ed = me.role === 'dosen';
  return `<div class="card rkc" data-id="${c.id}" data-k="${esc(c.name + ' ' + (c.kode || '') + ' ' + un(c.dosen))}"><div class="row sp"><div><h2>${esc(c.name)}</h2><div class="mu">${esc(un(c.dosen))} · ${ss.length} pertemuan${ed ? ' · <b style="color:var(--ink)">klik status untuk koreksi (Hadir, Terlambat, Izin, Sakit, Alfa)</b>' : ''}</div></div><div class="row">${ed ? `<button class="btn o sm" onclick="pilihFoto('${c.id}')">Lihat foto</button>` : ''}<button class="btn o sm" onclick="exportCsv('${c.id}')">Ekspor CSV</button></div></div>${bars(c)}
${c.mhs.length ? `<div style="margin-top:16px"><label for="cm-${c.id}">Cari mahasiswa di ${esc(c.name)}</label><input id="cm-${c.id}" type="search" value="${esc(RM[c.id] || '')}" placeholder="Nama atau NIM" oninput="cariMhs(this)"></div>` : ''}
<div class="tw"><table class="rk"><thead><tr><th>Mahasiswa</th><th>NIM</th>${ss.map((s) => `<th>P${s.n}</th>`).join('')}<th>Hadir</th><th>Persen</th></tr></thead><tbody>${
    c.mhs
      .map(
        (m) =>
          `<tr data-s="${esc(un(m) + ' ' + nimOf(m))}"><td>${orang(un(m))}</td><td>${esc(nimOf(m))}</td>${ss
            .map((s) => {
              const st = stOf(s.id, m);
              return `<td>${ed ? `<button class="cell" onclick="cyc('${s.id}','${m}')" aria-label="Ubah status">${bd(st)}</button>` : bd(st)}</td>`;
            })
            .join('')}<td>${hdr(c.id, m)}/${ss.length}</td><td>${pbd(pc(c.id, m))}</td></tr>`,
      )
      .join('') || `<tr><td colspan="${ss.length + 4}">${empty('Belum ada mahasiswa terdaftar.')}</td></tr>`
  }</tbody></table></div>${c.mhs.length ? `<div class="rkx" style="display:none">${empty('Mahasiswa tidak ditemukan di mata kuliah ini.')}</div><div class="row sp pgn" style="margin-top:12px"></div>` : ''}</div>`;
}
const logA = (sid, m, a, b) => {
  D.log = D.log || [];
  D.log.unshift({ t: Date.now(), by: me.name, mhs: m, sid, a, b });
  D.log.length = Math.min(D.log.length, 300);
};
function setSt(sid, m, n) {
  D.att = D.att.filter((a) => !(a.session === sid && a.mhs === m));
  if (n !== 'A') D.att.push({ session: sid, mhs: m, time: Date.now(), st: n });
}
function cyc(sid, m) {
  const o = stOf(sid, m),
    n = ORD[(ORD.indexOf(o) + 1) % ORD.length];
  setSt(sid, m, n);
  logA(sid, m, o, n);
  save();
  render();
  undo(sid, m, o, n);
}
function undo(sid, m, o, n) {
  const d = document.createElement('div');
  d.className = 't';
  d.innerHTML =
    '<span>' +
    esc(un(m)) +
    ': ' +
    ST[o][0] +
    ' → ' +
    ST[n][0] +
    '</span> <button class="btn sm o" style="margin-left:10px">Urungkan</button>';
  d.querySelector('button').onclick = () => {
    setSt(sid, m, o);
    logA(sid, m, n, o);
    save();
    render();
    d.remove();
  };
  $('ts').appendChild(d);
  setTimeout(() => d.remove(), 5000);
}
let csv = '',
  csvName = '';
function exportCsv(cid) {
  const c = D.courses.find((x) => x.id === cid),
    ss = sess(cid);
  csv = [
    ['Mahasiswa', 'NIM', ...ss.map((s) => 'P' + s.n), 'Hadir', 'Persen'],
    ...c.mhs.map((m) => [
      un(m),
      nimOf(m),
      ...ss.map((s) => ST[stOf(s.id, m)][0]),
      hdr(cid, m),
      pc(cid, m) + '%',
    ]),
  ]
    .map((r) => r.map((x) => '"' + String(x).replace(/"/g, '""') + '"').join(','))
    .join('\n');
  csvName = 'rekap-' + c.name.toLowerCase().replace(/\s+/g, '-') + '.csv';
  modal(
    'Ekspor rekap',
    `<p class="mu" style="margin:0 0 10px">Salin data ini ke Excel atau Google Sheets, atau unduh sebagai file CSV.</p><textarea id="cv" readonly rows="8" style="width:100%;font:12px ui-monospace,monospace;border:1px solid var(--ln);border-radius:10px;padding:10px;background:var(--sf);color:var(--ink)">${esc(csv)}</textarea><button class="btn o sm" style="margin-top:10px" onclick="dl()">Unduh .csv</button> <button class="btn o sm" style="margin-top:10px" onclick="cetak()">Cetak / PDF</button>`,
    'Salin data',
    () => {
      $('cv').select();
      try {
        document.execCommand('copy');
        toast('Data rekap disalin.');
      } catch (e) {
        toast('Salin manual dengan Ctrl+C.', 1);
      }
      return false;
    },
  );
}
function cetak() {
  const R = csv.split(/\r?\n/).map((l) =>
      l
        .slice(1, -1)
        .split('","')
        .map((x) => x.replace(/""/g, '"')),
    ),
    w = window.open('', '_blank');
  if (!w) return toast('Izinkan pop-up untuk mencetak.', 1);
  w.document.write(
    '<title>' +
      esc(csvName) +
      '</title><style>body{font:12px sans-serif}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:4px 6px}th{background:#eee}</style><table>' +
      R.map(
        (r, i) =>
          '<tr>' +
          r.map((x) => (i ? '<td>' + esc(x) + '</td>' : '<th>' + esc(x) + '</th>')).join('') +
          '</tr>',
      ).join('') +
      '</table>',
  );
  w.document.close();
  w.print();
}
function dl() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv' }));
  a.download = csvName;
  a.click();
}
const MAKS = 16;
const berikut = (c) => sess(c).reduce((m, x) => Math.max(m, x.n), 0) + 1;
function openS(c) {
  if (D.sessions.some((s) => s.course === c && live(s))) return;
  const n = berikut(c);
  if (n > MAKS) return;
  const mk = D.courses.find((x) => x.id === c),
    ada = new Set(sess(c).map((x) => x.n));
  const pil = (nm, l, arr, val) =>
    `<fieldset><legend>${l}</legend><div class="pl">${arr.map((o) => `<label><input type="radio" name="${nm}" value="${o[0]}"${o[0] === val ? ' checked' : ''}><span>${o[1]}</span></label>`).join('')}</div></fieldset>`;
  modal(
    'Buka absensi',
    `<div class="nx"><b>${n}</b><div><strong>Pertemuan ke-${n}</strong><div class="mu">dari ${MAKS} pertemuan, dibuka berurutan</div></div></div>
<div class="tm" aria-hidden="true">${Array.from({ length: MAKS }, (_, i) => `<span class="${ada.has(i + 1) ? 'sdh' : i + 1 === n ? 'skr' : ''}">${i + 1}</span>`).join('')}</div>
<div class="f"><label for="tp">Topik pertemuan (opsional)</label><input id="tp" data-opt="1" placeholder="Contoh: Pengenalan HTML"></div>
${pil(
  'md',
  'Mode perkuliahan',
  [
    ['daring', 'Daring'],
    ['luring', 'Luring'],
  ],
  'daring',
)}${pil(
      'du',
      'Kode berlaku selama',
      [
        ['5', '5 menit'],
        ['10', '10 menit'],
        ['15', '15 menit'],
        ['30', '30 menit'],
      ],
      '10',
    )}${pil(
      'ro',
      'Kode berganti otomatis (anti titip absen)',
      [
        ['0', 'Tidak'],
        ['30', '30 detik'],
        ['60', '1 menit'],
      ],
      '0',
    )}`,
    'Buka pertemuan ke-' + n,
    () => {
      if (D.sessions.some((s) => s.course === c && live(s))) return;
      const val = (k) => document.querySelector(`input[name="${k}"]:checked`).value,
        p = (k) => +val(k),
        mode = val('md'),
        topik = v('tp'),
        du = p('du'),
        rot = p('ro'),
        buat = (loc) => {
          if (D.sessions.some((s) => s.course === c && live(s))) return;
          const no = berikut(c);
          const baru = {
            id: uid(),
            course: c,
            n: no,
            code: newCode(),
            open: true,
            topic: topik || 'Pertemuan ' + no,
            time: Date.now(),
            exp: Date.now() + du * 6e4,
            rot,
            mode,
            loc,
          };
          D.sessions.push(baru);
          (D.req || [])
            .filter((x) => x.status === 'a' && x.course === c && x.n === no)
            .forEach((x) => terapkan(baru, x));
          save();
          toast('Pertemuan ke-' + no + ' dibuka. Bagikan kode ke mahasiswa.');
          render();
        };
      buat(mode === 'luring' ? GEDUNG : null);
    },
  );
  $('mo')
    .querySelector('.ch1 h2')
    .insertAdjacentHTML('afterend', `<p>${esc(mk.name)}</p>`);
}
function closeS(id) {
  D.sessions.find((s) => s.id === id).open = false;
  save();
  toast('Absensi ditutup.');
  render();
}
const newCode = () => {
  const ch = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let c = '';
  for (let i = 0; i < 6; i++) c += ch[Math.floor(Math.random() * ch.length)];
  return c;
};
function mark(sid, m) {
  const h = stOf(sid, m) === 'H';
  D.att = D.att.filter((a) => !(a.session === sid && a.mhs === m));
  if (!h) D.att.push({ session: sid, mhs: m, time: Date.now(), st: 'H' });
  save();
  render();
}
function ext(id) {
  D.sessions.find((s) => s.id === id).exp += 3e5;
  save();
  toast('Waktu absensi diperpanjang 5 menit.');
  render();
}
function proj(id) {
  const s = D.sessions.find((x) => x.id === id),
    c = D.courses.find((x) => x.id === s.course);
  $('mo').innerHTML =
    `<div class="pj"><button class="btn" onclick="xm()">Tutup layar</button><div><div style="font-size:28px;font-weight:700">${esc(c.name)} · Pertemuan ${s.n}</div><div style="opacity:.85;font-size:20px">Masukkan kode ini di menu Isi Absensi</div><div class="big" data-code="${id}">${s.code}</div><div style="font-size:30px">Sisa waktu <b data-exp="${s.exp}">${mmss(s.exp - Date.now())}</b> · <b data-live="${id}">${D.att.filter((a) => a.session === id && a.st === 'H').length}</b> dari ${c.mhs.length} hadir</div></div></div>`;
}
const risk = (cs) => {
  const r = cs
    .flatMap((c) => c.mhs.map((m) => ({ c, m, p: pc(c.id, m) })))
    .filter((x) => sess(x.c.id).length && x.p < 75)
    .sort((a, b) => a.p - b.p);
  return r.length
    ? `<div class="card"><h2>Perlu ditindaklanjuti</h2><div class="mu">Mahasiswa di bawah batas kehadiran 75%</div><div class="tw"><table><tbody>${r.map((x) => `<tr><td><b>${esc(un(x.m))}</b></td><td>${esc(x.c.name)}</td><td style="width:140px">${pbar(x.p)}</td><td>${pbd(x.p)}</td></tr>`).join('')}</tbody></table></div></div>`
    : '';
};
