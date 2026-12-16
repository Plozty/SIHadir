/* Halaman mahasiswa: beranda, absen, riwayat, foto, GPS */
/* mahasiswa */
function mhs() {
  const cs = D.courses.filter((c) => c.mhs.includes(me.id)),
    tot = cs.reduce((a, c) => a + sess(c.id).length, 0),
    h = cs.reduce((a, c) => a + hdr(c.id, me.id), 0),
    low = cs.filter((c) => sess(c.id).length && pc(c.id, me.id) < 75).length;
  const head =
    '<!--H-->' +
    hero('Semangat kuliah hari ini', 'Isi absensi tepat waktu dan jaga kehadiran di atas 75%.') +
    `<div class="st">${stat('Kehadiran', (tot ? Math.round((h / tot) * 100) : 0) + '%', 'chart')}${stat('Mata kuliah', cs.length, 'book')}${stat('Total hadir', h + ' dari ' + tot, 'check')}${stat('Perlu perhatian', low, 'warn')}</div>` +
    '<!--/H-->';
  const act = D.sessions.filter((s) => live(s) && cs.some((c) => c.id === s.course));
  if (view === 'rw') return head + riwayat(cs);
  if (view === 'iz') return head + izin(cs);
  if (view === 'abs') return head + isiAbsen(cs);
  return (
    head +
    (act.length
      ? act
          .map(
            (s) =>
              `<div class="card act row sp"><div><b>Sesi absensi dibuka: ${esc(D.courses.find((c) => c.id === s.course).name)}</b><div class="mu">Pertemuan ${s.n} · ditutup dalam <b data-exp="${s.exp}">${mmss(s.exp - Date.now())}</b></div></div><button class="btn" onclick="go('abs')">Isi absensi</button></div>`,
          )
          .join('')
      : '') +
    (low ? `<div class="warn">${low} mata kuliah berada di bawah batas kehadiran 75%.</div>` : '') +
    `<div class="grid">${
      cs
        .map((c) => {
          const n = sess(c.id).length,
            p = pc(c.id, me.id);
          return `<div class="card"><div class="row sp"><b style="font-size:16px">${esc(c.name)}</b>${pbd(p)}</div><div class="mu">${esc(c.kode)} · ${esc(un(c.dosen))}</div>${pbar(p)}<div class="mu">${hdr(c.id, me.id)} hadir dari ${n} pertemuan</div></div>`;
        })
        .join('') || empty('Belum ada mata kuliah.')
    }</div>`
  );
}
let FOTO = '',
  CAM = null,
  kirim = false;
const stopKamera = () => {
  if (CAM) {
    CAM.getTracks().forEach((t) => t.stop());
    CAM = null;
  }
};
const kecil = (src, w, h) => {
  const k = Math.min(1, 480 / Math.max(w, h)),
    c = document.createElement('canvas');
  c.width = w * k;
  c.height = h * k;
  c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.65);
};
function kotakFoto(d) {
  const k =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
  return `<button type="button" class="fp foto ${d ? 'ok' : ''}" onclick="bukaKamera()">${d ? `<img src="${d}" alt="Foto kehadiran">` : ''}${k}<span class="fpt"><b>${d ? 'Foto siap dikirim' : 'Ambil foto kehadiran'}</b><small>${d ? 'Ketuk untuk mengambil ulang' : 'Ketuk untuk membuka kamera'}</small></span><span class="fpb">${d ? 'Ambil ulang' : 'Buka kamera'}</span></button>`;
}
function pakaiFoto(d) {
  stopKamera();
  FOTO = d;
  $('cam').innerHTML = kotakFoto(d);
}
async function bukaKamera() {
  stopKamera();
  FOTO = '';
  try {
    CAM = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
    if (!$('cam')) return stopKamera();
    $('cam').innerHTML =
      '<video autoplay playsinline muted></video><button class="btn sm" onclick="jepret()">Jepret foto</button>';
    $('cam').querySelector('video').srcObject = CAM;
  } catch (e) {
    if ($('cam')) $('cam').innerHTML = kotakFoto();
    $('fk').click();
  }
}
function jepret() {
  const x = $('cam').querySelector('video');
  if (!x.videoWidth) return toast('Kamera belum siap.', 1);
  pakaiFoto(kecil(x, x.videoWidth, x.videoHeight));
}
function fotoFile(el) {
  const f = el.files[0];
  if (!f) return;
  const g = new Image(),
    u = URL.createObjectURL(f);
  g.onload = () => {
    pakaiFoto(kecil(g, g.width, g.height));
    URL.revokeObjectURL(u);
  };
  g.onerror = () => toast('File foto tidak bisa dibaca.', 1);
  g.src = u;
}
/* titik tetap gedung PTIK Unima (ubah di sini bila kurang tepat) */
const GEDUNG = { lat: 1.2656252, lng: 124.8873668 },
  AKURASI = 100;
/* kumpulkan beberapa bacaan GPS, pakai yang paling akurat */
const lokasi = () =>
  new Promise((ok, no) => {
    if (!navigator.geolocation) return no();
    let best = null,
      id = null,
      done = false;
    const selesai = () => {
        if (done) return;
        done = true;
        clearTimeout(t);
        navigator.geolocation.clearWatch(id);
        best ? ok(best) : no();
      },
      t = setTimeout(selesai, 20000);
    id = navigator.geolocation.watchPosition(
      (p) => {
        const c = p.coords;
        if (!best || c.accuracy < best.acc) best = { lat: c.latitude, lng: c.longitude, acc: c.accuracy };
        if (best.acc <= 25) selesai();
      },
      (e) => {
        if (e.code === 1) selesai();
      },
      { enableHighAccuracy: true, maximumAge: 0 },
    );
  });
const jarak = (a, b) => {
  const q = Math.PI / 180,
    h =
      Math.sin(((b.lat - a.lat) * q) / 2) ** 2 +
      Math.cos(a.lat * q) * Math.cos(b.lat * q) * Math.sin(((b.lng - a.lng) * q) / 2) ** 2;
  return 12742000 * Math.asin(Math.sqrt(h));
};
const RADIUS = 150;
async function submitAbsen() {
  if (kirim || !isi('mc', 'mk')) return;
  const c = v('mc'),
    k = v('mk').toUpperCase(),
    cari = () => D.sessions.find((x) => x.course === c && live(x) && (x.code === k || x.prev === k));
  let s = cari();
  const salah = 'Kode salah atau sesi sudah ditutup. Minta kode terbaru ke dosen.';
  if (!s) return toast(salah, 1);
  const sid = s.id;
  if (D.att.some((a) => a.session === sid && a.mhs === me.id))
    return toast('Kamu sudah absen di pertemuan ini.', 1);
  if (!FOTO) return toast('Ambil foto dulu sebelum mengirim.', 1);
  const foto = FOTO,
    aku = me.id;
  if (s.mode === 'luring') {
    kirim = true;
    toast('Memeriksa lokasimu…');
    let pos;
    try {
      pos = await lokasi();
    } catch (e) {
      return toast('Lokasi tidak terbaca. Aktifkan GPS dan izinkan akses lokasi.', 1);
    } finally {
      kirim = false;
    }
    if (pos.acc > AKURASI)
      return toast(
        `Sinyal GPS lemah (akurasi ${Math.round(pos.acc)} m). Dekati jendela atau pintu, lalu kirim lagi.`,
        1,
      );
    const m = Math.round(jarak(GEDUNG, pos));
    if (m > RADIUS) return toast(`Kamu berjarak ${m} m dari gedung PTIK. Batasnya ${RADIUS} m.`, 1);
    s = D.sessions.find((x) => x.id === sid);
    if (!me || me.id !== aku || !s || !live(s)) return toast(salah, 1);
  }
  D.foto = D.foto || {};
  const key = sid + '_' + aku;
  D.foto[key] = foto;
  D.att.push({
    session: sid,
    mhs: aku,
    time: Date.now(),
    st: Date.now() - s.time > (s.exp - s.time) / 2 ? 'T' : 'H',
  });
  try {
    localStorage.setItem(KEY, JSON.stringify(D));
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      D.att.pop();
      delete D.foto[key];
      return toast('Penyimpanan penuh. Hubungi admin.', 1);
    }
  }
  render();
  sukses(s);
}
function lihatFoto(sid) {
  const s = D.sessions.find((x) => x.id === sid),
    c = D.courses.find((x) => x.id === s.course),
    ada = c.mhs.filter((m) => (D.foto || {})[sid + '_' + m]);
  modal(
    `Foto pertemuan ${s.n}`,
    ada.length
      ? `<div class="gal">${ada.map((m) => `<figure><img src="${esc(D.foto[sid + '_' + m])}" alt="Foto ${esc(un(m))}" onclick="this.classList.toggle('z')">${esc(un(m))}</figure>`).join('')}</div>`
      : empty('Belum ada foto di pertemuan ini.'),
  );
}
function pilihFoto(cid) {
  const ss = sess(cid).slice().reverse();
  modal(
    'Pilih pertemuan',
    ss
      .map(
        (x) =>
          `<button class="btn o sm" style="margin:0 6px 8px 0" onclick="lihatFoto('${x.id}')">Pertemuan ${x.n}</button>`,
      )
      .join('') || empty('Belum ada pertemuan.'),
  );
}
function sukses(s) {
  const c = D.courses.find((x) => x.id === s.course);
  $('mo').innerHTML =
    `<div class="mo"><div class="md ok-md" role="dialog" aria-modal="true" aria-label="Absensi tercatat"><svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="23" opacity=".25"/><path d="M15 27l8 8 15-17"/></svg><h2>Absensi tercatat</h2><div><b>${esc(c.name)}</b></div><div class="mu">Pertemuan ke-${s.n}, ${fmt(Date.now())}</div><button class="btn" onclick="xm()">Selesai</button></div></div>`;
  $('app').inert = true;
  $('mo').querySelector('button').focus();
}
function riwayat(cs) {
  if (!cs.length) return `<div class="card">${empty('Kamu belum terdaftar di mata kuliah apa pun.')}</div>`;
  return `<div><div class="card"><label for="crw">Cari riwayat kehadiran</label><input id="crw" type="search" value="${esc(RQ)}" placeholder="Mata kuliah, dosen, topik, status, atau pertemuan 3" oninput="RQ=this.value;cariRw()"></div>${cs
    .map((c) => {
      const ss = sess(c.id),
        p = pc(c.id, me.id);
      return `<div class="card rwc" data-k="${esc(c.name + ' ' + (c.kode || '') + ' ' + un(c.dosen))}"><div class="row sp"><div><h2>${esc(c.name)}</h2><div class="mu">${esc(c.kode || '')}, ${esc(un(c.dosen))}. Hadir ${hdr(c.id, me.id)} dari ${ss.length} pertemuan</div></div>${ss.length ? pbd(p) : ''}</div>${
        ss.length
          ? pbar(p) +
            `<div class="tw"><table><thead><tr><th>Pertemuan</th><th>Topik</th><th>Tanggal</th><th>Status</th></tr></thead><tbody>${ss
              .map((x) => {
                const st = stOf(x.id, me.id),
                  belum = live(x) && st === 'A';
                return `<tr data-n="${x.n}" data-s="${esc((x.topic || '') + ' ' + fmt(x.time) + ' ' + (belum ? 'Belum absen' : ST[st][0]))}"><td><b>Ke-${x.n}</b></td><td>${esc(x.topic || '-')}</td><td>${fmt(x.time)}</td><td>${belum ? '<span class="bd b-in">Belum absen</span>' : bd(st)}</td></tr>`;
              })
              .join('')}</tbody></table></div>`
          : empty('Belum ada pertemuan.')
      }</div>`;
    })
    .join(
      '',
    )}<div id="rwn" class="card" style="display:none">${empty('Tidak ada yang cocok. Coba kata kunci lain.')}</div></div>`;
}
function cariRw() {
  let q = RQ.toLowerCase(),
    no = null;
  q = q.replace(/(?:pertemuan(?:\s+ke)?|\bke)[\s-]*(\d+)/, (_, d) => {
    no = +d;
    return '';
  });
  const w = q.split(/\s+/).filter(Boolean),
    cocok = (t) => w.every((k) => t.toLowerCase().includes(k));
  let n = 0;
  document.querySelectorAll('.rwc').forEach((c) => {
    const rows = [...c.querySelectorAll('tr[data-s]')];
    let h = 0;
    rows.forEach((r) => {
      const ok = (no === null || +r.dataset.n === no) && cocok(c.dataset.k + ' ' + r.dataset.s);
      r.style.display = ok ? '' : 'none';
      if (ok) h++;
    });
    const tampil = rows.length ? h > 0 : no === null && cocok(c.dataset.k);
    c.style.display = tampil ? '' : 'none';
    if (tampil) n++;
  });
  $('rwn').style.display = n ? 'none' : '';
}
