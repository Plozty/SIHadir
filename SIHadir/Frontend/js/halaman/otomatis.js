/* Hitung mundur dan pembaruan otomatis */
/* live updates */
setInterval(() => {
  const n = Date.now();
  let ch = 0;
  D.sessions.forEach((s) => {
    if (s.open && n >= s.exp) {
      s.open = false;
      ch = 1;
    } else if (s.open && s.rot && n - (s.cn || s.time) >= s.rot * 1000) {
      s.prev = s.code;
      s.code = newCode();
      s.cn = n;
      save();
    }
  });
  if (ch) {
    save();
    if (!$('mo').innerHTML) render();
    return;
  }
  document.querySelectorAll('[data-code]').forEach((e) => {
    const s = D.sessions.find((x) => x.id === e.dataset.code);
    if (s) e.textContent = s.code;
  });
  document.querySelectorAll('[data-exp]').forEach((e) => (e.textContent = mmss(e.dataset.exp - n)));
  document
    .querySelectorAll('[data-live]')
    .forEach(
      (e) => (e.textContent = D.att.filter((a) => a.session === e.dataset.live && a.st === 'H').length),
    );
}, 1000);
window.addEventListener('storage', (e) => {
  if (e.key === KEY && e.newValue) {
    try {
      D = JSON.parse(e.newValue);
    } catch (x) {
      return;
    }
    if (me) me = D.users.find((u) => u.id === me.id) || null;
    if (!$('mo').innerHTML) render();
  }
});
