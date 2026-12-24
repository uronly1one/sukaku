/* sukaku — tugas harian & bulanan + pengingat. Pondasi mengikuti Nawa App. */
(() => {
'use strict';

const VERSION = '1.3';
const CHANGELOG = [
  { v: '1.3', d: '24 Des 2026', t: 'Peningkatan fitur' },
  { v: '1.2', d: '20 Des 2026', t: 'Peningkatan fitur' },
  { v: '1.1', d: '8 Des 2026', t: 'Peningkatan fitur' },
  { v: '1.0', d: '8 Des 2026', t: 'Peluncuran perdana' }
];
const MIN_SPLASH = 1450;

/* ---------- util ---------- */
const $ = (s, r = document) => r.querySelector(s);
const pad = n => String(n).padStart(2, '0');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); }));
const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const DAYS_FULL = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const DAYS_SHORT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const WD = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
const ds = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const pd = s => new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10), 12);
const addDays = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return ds(d); };
const todayS = () => ds(new Date());
const shortDate = s => { const d = pd(s); return `${DAYS_SHORT[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`; };
const longDate = s => { const d = pd(s); return `${DAYS_FULL[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
const vib = n => { try { navigator.vibrate && navigator.vibrate(n); } catch (e) {} };

const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};

/* ---------- ikon ---------- */
const ic = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const I = {
  home: ic('<path d="M3 11l9-7.5L21 11"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5.5h4V20"/>'),
  list: ic('<path d="M9 6h11M9 12h11M9 18h11"/><path d="M3.5 6l1.2 1.2L6.8 5M3.5 12l1.2 1.2L6.8 11M3.5 18l1.2 1.2L6.8 17"/>'),
  plus: ic('<path d="M12 5v14M5 12h14"/>'),
  bell: ic('<path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15L6 16z"/><path d="M10 21h4"/>'),
  user: ic('<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1-3.6 4-5.2 7.5-5.2s6.5 1.6 7.5 5.2"/>'),
  info: ic('<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="7.7" r=".6" fill="currentColor"/>'),
  left: ic('<path d="M15 5l-7 7 7 7"/>'),
  right: ic('<path d="M9 5l7 7-7 7"/>'),
  close: ic('<path d="M6 6l12 12M18 6L6 18"/>'),
  check: ic('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  repeat: ic('<path d="M17 3l3 3-3 3"/><path d="M4 11V9.5A3.5 3.5 0 017.5 6H20"/><path d="M7 21l-3-3 3-3"/><path d="M20 13v1.5a3.5 3.5 0 01-3.5 3.5H4"/>'),
  clock: ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  edit: ic('<path d="M4 20h4L19 9a2.8 2.8 0 00-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>'),
  trash: ic('<path d="M4 7h16M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
  list2: ic('<path d="M5 6h14M5 12h14M5 18h9"/>'),
  moon: ic('<path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z"/>'),
  download: ic('<path d="M12 4v11M7.5 11L12 15.5 16.5 11M5 20h14"/>'),
  sync: ic('<path d="M20 11a8 8 0 00-14.5-3.5L4 9"/><path d="M4 4v5h5"/><path d="M4 13a8 8 0 0014.5 3.5L20 15"/><path d="M20 20v-5h-5"/>'),
  out: ic('<path d="M10 4H5v16h5"/><path d="M15 8l4 4-4 4M19 12H9"/>'),
  cal: ic('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
  alert: ic('<path d="M12 4l9 16H3L12 4z"/><path d="M12 10v4.5"/>'),
  empty: '<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="12" y="14" width="56" height="54" rx="12"/><path d="M12 30h56M28 8v12M52 8v12"/><path d="M30 50l7 7 14-15"/></svg>',
  logo: '<svg viewBox="0 0 64 64" width="26" height="26"><circle cx="32" cy="32" r="30" fill="#f9d9c4"/><path d="M19 33l9 9 17-19" fill="none" stroke="#141518" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};

/* ---------- state ---------- */
const COLORS = ['peach', 'mint', 'lilac', 'sun', 'rose', 'sky'];
const REPS = { none: 'Sekali', daily: 'Harian', weekly: 'Mingguan', monthly: 'Bulanan' };
const REMINDS = [[-1, 'Tanpa pengingat'], [0, 'Tepat waktu'], [10, '10 menit sebelum'], [60, '1 jam sebelum'], [1440, '1 hari sebelum']];
const remindLabel = r => (REMINDS.find(x => x[0] === r) || REMINDS[0])[1];

const prefs = Object.assign({ theme: 'auto', notif: false }, LS.get('sk_prefs', {}));
let tasks = LS.get('sk_tasks', []);
['sk_code', 'sk_lastpull', 'sk_lastsync'].forEach(k => LS.del(k)); // sisa versi sinkron lama
let fired = LS.get('sk_fired', {});
const now0 = new Date();
const S = {
  tab: 'home', chip: 'today',
  sel: todayS(), my: now0.getFullYear(), mm: now0.getMonth(), collapsed: false,
  tmy: now0.getFullYear(), tmm: now0.getMonth()
};

const saveTasks = () => LS.set('sk_tasks', tasks);
const savePrefs = () => LS.set('sk_prefs', prefs);
const getTask = id => tasks.find(t => t.id === id && !t.deleted);

/* ---------- tema ---------- */
const mq = matchMedia('(prefers-color-scheme: dark)');
function applyTheme() {
  const dark = prefs.theme === 'dark' || (prefs.theme === 'auto' && mq.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const m = document.querySelector('meta[name=theme-color]');
  if (m) m.content = dark ? '#0d0e10' : '#141518';
}
mq.addEventListener && mq.addEventListener('change', applyTheme);

/* ---------- logika tugas ---------- */
function occurs(t, d) {
  if (t.deleted || d < t.date) return false;
  switch (t.repeat) {
    case 'none': return d === t.date;
    case 'daily': return true;
    case 'weekly': return pd(d).getDay() === pd(t.date).getDay();
    case 'monthly': {
      const sd = +t.date.slice(8), y = +d.slice(0, 4), m = +d.slice(5, 7);
      return +d.slice(8) === Math.min(sd, new Date(y, m, 0).getDate());
    }
  }
  return false;
}
const byTime = (a, b) => {
  const x = a.t.start || '', y = b.t.start || '';
  return x < y ? -1 : x > y ? 1 : a.t.title.localeCompare(b.t.title);
};
const occList = d => tasks.filter(t => occurs(t, d)).map(t => ({ t, d, done: t.done_dates.includes(d) })).sort(byTime);
const daysOfMonth = (y, m) => Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => `${y}-${pad(m + 1)}-${pad(i + 1)}`);
const timeRange = t => t.start ? (t.end ? `${t.start} – ${t.end}` : t.start) : 'Seharian';
const touch = t => { t.updated = Date.now(); t.dirty = true; saveTasks(); };

function toggleDone(id, d) {
  const t = getTask(id); if (!t) return;
  const i = t.done_dates.indexOf(d);
  if (i < 0) { t.done_dates.push(d); vib(12); } else t.done_dates.splice(i, 1);
  touch(t); refresh();
}
function toggleCheck(id, d, itemId) {
  const t = getTask(id); if (!t) return;
  const arr = t.checks[d] || (t.checks[d] = []);
  const i = arr.indexOf(itemId);
  i < 0 ? arr.push(itemId) : arr.splice(i, 1);
  touch(t); refresh();
}

/* ---------- toast & overlay ---------- */
let toastT;
function toast(msg, icon) {
  const el = $('#toast');
  el.innerHTML = (icon || '') + `<span>${esc(msg)}</span>`;
  el.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => el.classList.remove('on'), 2600);
}

const ovs = [];
function mountOv(html, cls) {
  const el = document.createElement('div');
  el.className = 'ovl ' + cls;
  el.innerHTML = html;
  $('#ov').appendChild(el);
  ovs.push(el);
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
  return el;
}
function closeEl(el) {
  if (!el) return;
  const i = ovs.indexOf(el); if (i >= 0) ovs.splice(i, 1);
  el.classList.remove('on');
  setTimeout(() => el.remove(), 320);
}
const closeTop = () => { if (!ovs.length) return false; closeEl(ovs[ovs.length - 1]); return true; };
const panel = (html, cls = '') => mountOv(`<div class="scrim" data-act="closeov"></div><div class="panel">${html}</div>`, 'pnl ' + cls);
const popup = (html, lock) => mountOv(`<div class="scrim" ${lock ? '' : 'data-act="closeov"'}></div><div class="pop">${html}</div>`, 'pp');

function confirmBox(title, text, okLabel, onOk, danger = true) {
  const el = popup(`<h3>${esc(title)}</h3><p>${esc(text)}</p>
    <div class="bt2"><button class="btn ghost" data-act="closeov">Batal</button><button class="btn ${danger ? 'danger' : ''}" data-ok>${esc(okLabel)}</button></div>`);
  $('[data-ok]', el).onclick = () => { closeEl(el); onOk(); };
}

/* ---------- header & dock ---------- */
function renderHeader() {
  $('#hdr').innerHTML = `<div class="brand"><span class="logo">${I.logo}</span><b>sukaku</b></div>
    <button class="ibtn" data-act="info" aria-label="Info versi">${I.info}</button>`;
}
function renderDock() {
  const it = (k, ico, lb, dot) => `<button class="dk ${S.tab === k ? 'on' : ''}" data-act="tab" data-k="${k}" aria-label="${lb}"><span class="bd">${ico}${dot ? '<i></i>' : ''}</span>${lb}</button>`;
  $('#dock').innerHTML = it('home', I.home, 'Beranda') + it('tasks', I.list, 'Tugas') +
    `<button class="fabadd" data-act="add" aria-label="Tambah tugas">${I.plus}</button>` +
    it('remind', I.bell, 'Pengingat', !prefs.notif) + it('profile', I.user, 'Pengaturan');
}

/* ---------- kartu ---------- */
function card(o, timeline) {
  const { t, d, done } = o;
  const total = t.items.length, dn = (t.checks[d] || []).length;
  const meta = `<span>${I.clock}${esc(timeRange(t))}</span>` +
    (t.repeat !== 'none' ? `<span>${I.repeat}${REPS[t.repeat]}</span>` : '') +
    (total ? `<span>${I.check}${dn}/${total}</span>` : '');
  const c = `<div class="tc c-${t.color} ${done ? 'dn' : ''}" data-act="open" data-id="${t.id}" data-d="${d}">
    <div class="tcm"><b>${esc(t.title)}</b><div class="meta">${meta}</div></div>
    <button class="chk ${done ? 'on' : ''}" data-act="toggle" data-id="${t.id}" data-d="${d}" aria-label="Tandai selesai">${I.check}</button></div>`;
  return timeline ? `<div class="tl"><time>${t.start || 'Seharian'}</time>${c}</div>` : c;
}
const emptyBox = (m, s) => `<div class="empty">${I.empty}<div>${m}</div>${s ? `<small>${s}</small>` : ''}</div>`;

/* ---------- Kalender Hijriyah (acuan Kalender Hijriah Indonesia Kemenag RI) ---------- */
const HM = ['Muharram', 'Safar', 'Rabiul Awal', 'Rabiul Akhir', 'Jumadil Awal', 'Jumadil Akhir', 'Rajab', "Sya'ban", 'Ramadan', 'Syawal', "Dzulqa'dah", 'Dzulhijjah'];
const dnum = s => Math.floor(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 86400000);
const fromDn = n => { const d = new Date(n * 86400000); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`; };
/* awal bulan resmi: [tahun H, bulan (0 = Muharram), tanggal Masehi] — Kalender Hijriah Indonesia 2026, Kemenag RI */
const HK = [[1447, 6, '2025-12-21'], [1447, 7, '2026-01-20'], [1447, 8, '2026-02-19'], [1447, 9, '2026-03-21'], [1447, 10, '2026-04-19'],
  [1447, 11, '2026-05-18'], [1448, 0, '2026-06-16'], [1448, 1, '2026-07-16'], [1448, 2, '2026-08-14'], [1448, 3, '2026-09-13'],
  [1448, 4, '2026-10-12'], [1448, 5, '2026-11-11'], [1448, 6, '2026-12-10']];
const MON = 29.530588853, hIdx = (y, m) => y * 12 + m, HS = {};
HK.forEach(([y, m, s]) => { HS[hIdx(y, m)] = dnum(s); });
const HFIRST = hIdx(1447, 6), HLAST = hIdx(1448, 6);
const hKnown = n => n >= HFIRST && n <= HLAST;
function hStart(n) {
  if (HS[n] !== undefined) return HS[n];
  if (n > HLAST) return HS[HLAST] + Math.ceil((n - HLAST) * MON - 0.3);   // perkiraan di luar data Kemenag
  return HS[HFIRST] - Math.ceil((HFIRST - n) * MON - 0.3);
}
function hijriOf(s) {
  const dn = dnum(s);
  let n = HFIRST + Math.floor((dn - HS[HFIRST]) / MON);
  while (hStart(n) > dn) n--;
  while (hStart(n + 1) <= dn) n++;
  return { n, y: Math.floor(n / 12), m: n % 12, d: dn - hStart(n) + 1 };
}
function hCells(n) {
  const fs = fromDn(hStart(n)), lead = (pd(fs).getDay() + 6) % 7, st = hStart(n) - lead;
  return Array.from({ length: 42 }, (_, i) => fromDn(st + i));
}
const inHMonth = (d, n) => { const x = dnum(d); return x >= hStart(n) && x < hStart(n + 1); };
const mY = d => `${MONTHS[pd(d).getMonth()].slice(0, 3)} ${pd(d).getFullYear()}`;

/* ---------- Beranda ---------- */
function gridCells(y, m) {
  const first = new Date(y, m, 1, 12);
  const lead = (first.getDay() + 6) % 7;
  const start = new Date(y, m, 1 - lead, 12);
  return Array.from({ length: 42 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return ds(d); });
}
const curCells = () => S.cal === 'H' ? hCells(S.hn) : gridCells(S.my, S.mm);
const isOther = d => S.cal === 'H' ? !inHMonth(d, S.hn) : (+d.slice(5, 7) - 1 !== S.mm || +d.slice(0, 4) !== S.my);
const cellNum = d => S.cal === 'H' ? hijriOf(d).d : +d.slice(8);
function setMonthFor(d) { const dt = pd(d); S.my = dt.getFullYear(); S.mm = dt.getMonth(); S.hn = hijriOf(d).n; }
S.cal = prefs.cal === 'H' ? 'H' : 'M';
setMonthFor(S.sel);
function selRow(cells) { const i = cells.indexOf(S.sel); return i < 0 ? 0 : Math.floor(i / 7); }

function viewHome() {
  $('#view').innerHTML = `<div class="page"><section class="top" id="cal"></section><section class="sheet" id="sheet"></section></div>`;
  renderCal(); renderSheet();
}
function renderCal() {
  const cells = curCells(), td = todayS(), sr = selRow(cells), H = S.cal === 'H';
  let rows = '';
  for (let r = 0; r < 6; r++) {
    let c = '';
    for (let k = 0; k < 7; k++) {
      const d = cells[r * 7 + k], has = tasks.some(t => occurs(t, d));
      c += `<button class="dy ${isOther(d) ? 'oth' : ''} ${d === td ? 'td' : ''} ${d === S.sel ? 'sl' : ''}" data-act="sel" data-d="${d}"><b>${cellNum(d)}</b>${has ? '<i class="dot"></i>' : ''}</button>`;
    }
    rows += `<div class="wk ${S.collapsed && r !== sr ? 'off' : ''}" data-r="${r}">${c}</div>`;
  }
  let title, sub;
  if (H) {
    const y = Math.floor(S.hn / 12), m = S.hn % 12, a = fromDn(hStart(S.hn)), z = fromDn(hStart(S.hn + 1) - 1);
    title = `${HM[m]}<small>${y} H</small>`;
    sub = (mY(a) === mY(z) ? mY(a) : `${mY(a)} – ${mY(z)}`) + (hKnown(S.hn) ? '' : ' · perkiraan');
  } else {
    const a = hijriOf(`${S.my}-${pad(S.mm + 1)}-01`), z = hijriOf(ds(new Date(S.my, S.mm + 1, 0, 12)));
    title = `${MONTHS[S.mm]}<small>${S.my}</small>`;
    sub = (a.n === z.n ? `${HM[a.m]} ${a.y} H` : a.y === z.y ? `${HM[a.m]} – ${HM[z.m]} ${z.y} H` : `${HM[a.m]} ${a.y} – ${HM[z.m]} ${z.y} H`)
      + ((hKnown(a.n) && hKnown(z.n)) ? '' : ' · perkiraan');
  }
  $('#cal').innerHTML = `<div class="mrow"><div><h1>${title}</h1><div class="msub">${sub}</div></div>
    <div class="mnav"><button class="ibtn" data-act="cprev" aria-label="Sebelumnya">${I.left}</button><button class="ibtn" data-act="cnext" aria-label="Berikutnya">${I.right}</button></div></div>
    <div class="cs" role="group" aria-label="Jenis kalender"><button class="${H ? '' : 'on'}" data-act="calmode" data-k="M">Masehi</button><button class="${H ? 'on' : ''}" data-act="calmode" data-k="H">Hijriyah</button></div>
    <div class="wd">${WD.map(w => `<span>${w}</span>`).join('')}</div>${rows}`;
}
function renderSheet() {
  const sh = $('#sheet'); if (!sh) return;
  const list = occList(S.sel), td = todayS(), h = hijriOf(S.sel), dt = pd(S.sel), H = S.cal === 'H';
  const label = S.sel === td ? 'Hari ini' : H ? `${DAYS_SHORT[dt.getDay()]}, ${h.d} ${HM[h.m]}` : shortDate(S.sel);
  const alt = H ? `${dt.getDate()} ${MONTHS[dt.getMonth()].slice(0, 3)} ${dt.getFullYear()}` : `${h.d} ${HM[h.m]} ${h.y} H`;
  const tl = S.collapsed;
  sh.innerHTML = `<div class="grip" data-act="grip"></div>
    <div class="shead"><h2>${tl ? 'Terjadwal · ' : ''}${label}</h2><span>${alt}${list.length ? ' · ' + list.length + ' tugas' : ''}</span></div>
    ${list.length ? list.map(o => card(o, tl)).join('') : emptyBox('Tidak ada tugas', 'Ketuk + untuk menambah')}`;
}
function setCollapsed(v) {
  if (S.collapsed === v || S.tab !== 'home') return;
  S.collapsed = v;
  const sr = selRow(curCells());
  document.querySelectorAll('#cal .wk').forEach(w => w.classList.toggle('off', v && +w.dataset.r !== sr));
  renderSheet();
}
function selectDay(d) {
  S.sel = d;
  if (isOther(d)) { setMonthFor(d); renderCal(); }
  else {
    document.querySelectorAll('#cal .dy').forEach(b => b.classList.toggle('sl', b.dataset.d === d));
    if (S.collapsed) { const sr = selRow(curCells()); document.querySelectorAll('#cal .wk').forEach(w => w.classList.toggle('off', +w.dataset.r !== sr)); }
  }
  renderSheet();
}
function shift(dir) {
  if (S.collapsed) { selectDay(addDays(S.sel, 7 * dir)); return; }
  const td = todayS();
  if (S.cal === 'H') {
    S.hn += dir;
    S.sel = inHMonth(td, S.hn) ? td : fromDn(hStart(S.hn));
    const dt = pd(S.sel); S.my = dt.getFullYear(); S.mm = dt.getMonth();
  } else {
    let y = S.my, m = S.mm + dir;
    if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; }
    S.my = y; S.mm = m;
    const tdd = pd(td);
    S.sel = (tdd.getFullYear() === y && tdd.getMonth() === m) ? td : `${y}-${pad(m + 1)}-01`;
    S.hn = hijriOf(S.sel).n;
  }
  renderCal(); renderSheet();
}
function setCalMode(k) {
  if (S.cal === k) return;
  S.cal = k; prefs.cal = k; savePrefs();
  setMonthFor(S.sel);
  renderCal(); renderSheet();
}

/* ---------- Tugas ---------- */
function ringSvg(done, total) {
  const r = 44, c = 2 * Math.PI * r, p = total ? done / total : 0;
  return `<svg viewBox="0 0 104 104"><circle cx="52" cy="52" r="${r}" fill="none" stroke="#2a2b30" stroke-width="9"/>
    <circle cx="52" cy="52" r="${r}" fill="none" stroke="var(--peach)" stroke-width="9" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p)}" style="transition:stroke-dashoffset .6s var(--ease)"/></svg>`;
}
function greet() {
  const h = new Date().getHours();
  return h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam';
}
function overdueList() {
  const td = todayS();
  return tasks.filter(t => !t.deleted && t.repeat === 'none' && t.date < td && !t.done_dates.includes(t.date))
    .sort((a, b) => b.date.localeCompare(a.date)).slice(0, 30).map(t => ({ t, d: t.date, done: false }));
}
function viewTasks() {
  const td = todayS();
  const scopeDays = S.chip === 'today' ? [td] : daysOfMonth(S.tmy, S.tmm);
  let total = 0, done = 0, late = 0;
  scopeDays.forEach(d => occList(d).forEach(o => { total++; if (o.done) done++; else if (d < td) late++; }));
  const ongoing = total - done - late;
  const name = '';
  let body = '';
  if (S.chip === 'today') {
    const od = overdueList(), tl = occList(td);
    if (od.length) body += `<div class="dh late">Terlewat · ${od.length}</div>` + od.map(o => card(o)).join('');
    body += `<div class="dh">Hari ini<em>${shortDate(td)}</em></div>` + (tl.length ? tl.map(o => card(o)).join('') : emptyBox('Hari ini kosong', 'Nikmati harimu atau tambah tugas baru'));
  } else if (S.chip === 'month') {
    let any = false;
    daysOfMonth(S.tmy, S.tmm).forEach(d => {
      const l = occList(d); if (!l.length) return; any = true;
      body += `<div class="dh">${shortDate(d)}${d === td ? '<em>Hari ini</em>' : ''}</div>` + l.map(o => card(o)).join('');
    });
    if (!any) body = emptyBox('Belum ada tugas bulan ini', 'Ketuk + untuk menambah');
  } else {
    const out = [];
    for (let i = 0; i < 45; i++) { const d = addDays(td, -i); occList(d).forEach(o => o.done && out.push(o)); }
    let last = '';
    out.forEach(o => { if (o.d !== last) { last = o.d; body += `<div class="dh">${shortDate(o.d)}</div>`; } body += card(o); });
    if (!out.length) body = emptyBox('Belum ada tugas selesai', '45 hari terakhir');
  }
  const mbar = S.chip !== 'today' ? `<div class="mbar"><button class="ibtn" data-act="tmprev">${I.left}</button><b>${MONTHS[S.tmm]} ${S.tmy}</b><button class="ibtn" data-act="tmnext">${I.right}</button></div>` : '';
  const sc = $('#view .sheet'), keep = sc && S.tab === 'tasks' ? sc.scrollTop : 0;
  $('#view').innerHTML = `<div class="page"><section class="top">
    <div class="hello"><small>${greet()}${name ? ',' : ''}</small><b>${name ? esc(name) : 'Tugasku'}</b></div>
    <div class="dash"><div class="ring">${ringSvg(done, total)}<div class="rc"><b>${total}</b><small>${S.chip === 'today' ? 'Hari ini' : 'Bulan ini'}</small></div></div>
    <div class="stats">
      <div class="st"><i>${I.check}</i><div><b>${done}</b><small>Selesai</small></div></div>
      <div class="st"><i>${I.clock}</i><div><b>${ongoing}</b><small>Berjalan</small></div></div>
      <div class="st"><i>${I.alert}</i><div><b>${late}</b><small>Terlewat</small></div></div>
    </div></div></section>
    <section class="sheet"><div class="chips">
      ${[['today', 'Hari Ini'], ['month', 'Bulanan'], ['done', 'Selesai']].map(c => `<button class="chip ${S.chip === c[0] ? 'on' : ''}" data-act="chip" data-k="${c[0]}">${c[1]}</button>`).join('')}
    </div>${mbar}${body}</section></div>`;
  if (keep) $('#view .sheet').scrollTop = keep;
}

/* ---------- Pengingat ---------- */
const trigTime = (t, d) => new Date(new Date(`${d}T${t.start || '08:00'}:00`).getTime() - t.remind * 60000);
function viewRemind() {
  const td = todayS(), nowT = Date.now(), groups = [];
  for (let i = 0; i < 7; i++) {
    const d = addDays(td, i);
    const l = occList(d).filter(o => !o.done && o.t.remind >= 0 && trigTime(o.t, d).getTime() > nowT - 3600000);
    if (l.length) groups.push([d, l]);
  }
  let body = '';
  groups.forEach(([d, l]) => {
    body += `<div class="dh">${d === td ? 'Hari ini' : shortDate(d)}</div>` + l.map(o => {
      const tt = trigTime(o.t, d);
      return `<div class="rm" data-act="open" data-id="${o.t.id}" data-d="${d}"><div class="rb c-${o.t.color}" style="background:var(--${o.t.color})">${I.bell}</div>
        <div><b>${esc(o.t.title)}</b><small>${remindLabel(o.t.remind)} · ${esc(timeRange(o.t))}</small></div>
        <span class="tm">${pad(tt.getHours())}:${pad(tt.getMinutes())}</span></div>`;
    }).join('');
  });
  if (!groups.length) body = emptyBox('Belum ada pengingat', '7 hari ke depan kosong');
  const on = prefs.notif && ('Notification' in window) && Notification.permission === 'granted';
  $('#view').innerHTML = `<div class="page"><section class="top">
    <div class="big">Pengingat</div><div class="sub">Dibunyikan sesuai waktu tiap tugas</div>
    <div class="pill-s ${on ? 'on' : ''}"><i></i>${on ? 'Notifikasi aktif' : prefs.notif ? 'Hanya saat app terbuka' : 'Notifikasi mati'}</div></section>
    <section class="sheet"><div class="box" style="margin-top:18px"><button class="row" data-act="notif"><div class="rt"><b>Notifikasi pengingat</b><small>Bunyi & getar saat waktunya tiba</small></div><span class="sw ${prefs.notif ? 'on' : ''}"></span></button></div>
    ${body}</section></div>`;
}

/* ---------- Profil ---------- */
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let deferredInstall = null;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const canInstall = () => !isStandalone() && (!!deferredInstall || isIOS);

function viewProfile() {
  $('#view').innerHTML = `<div class="page"><section class="top">
    <div class="big">Pengaturan</div><div class="sub">Semua tugas tersimpan di HP, bisa dipakai offline</div>
    <div class="pill-s on"><i></i>Offline penuh</div></section>
    <section class="sheet">
    <div class="box" style="margin-top:20px">
      <button class="row" data-act="export">${I.download}<div class="rt"><b>Cadangkan data</b><small>Unduh file cadangan tugas</small></div></button>
      <label class="row" style="cursor:pointer">${I.sync}<div class="rt"><b>Pulihkan dari cadangan</b><small>Pilih file cadangan sukaku</small></div><input type="file" id="impf" accept=".json,application/json" hidden></label>
    </div>
    <div class="box">
      <div class="row">${I.moon}<div class="rt"><b>Tampilan</b></div>
        <div class="seg">${[['auto', 'Otomatis'], ['light', 'Terang'], ['dark', 'Gelap']].map(x => `<button class="${prefs.theme === x[0] ? 'on' : ''}" data-act="theme" data-k="${x[0]}">${x[1]}</button>`).join('')}</div></div>
      <button class="row" data-act="notif">${I.bell}<div class="rt"><b>Notifikasi pengingat</b></div><span class="sw ${prefs.notif ? 'on' : ''}"></span></button>
      ${canInstall() ? `<button class="row" data-act="install">${I.download}<div class="rt"><b>Install Aplikasi</b><small>Pasang ke layar utama</small></div></button>` : ''}
    </div></section></div>`;
}

/* ---------- render utama ---------- */
function render() {
  renderDock();
  ({ home: viewHome, tasks: viewTasks, remind: viewRemind, profile: viewProfile })[S.tab]();
}
function refresh() {
  if (S.tab === 'home') { renderCal(); renderSheet(); } else render();
  document.querySelectorAll('.ovl.det').forEach(el => renderDetail(el));
}
function goTab(k) {
  if (S.tab === k) return;
  S.tab = k; render();
}

/* ---------- detail ---------- */
function openDetail(id, d) {
  const el = panel('', 'det'); el._id = id; el._d = d;
  renderDetail(el);
}
function renderDetail(el) {
  const t = getTask(el._id);
  if (!t) { closeEl(el); return; }
  const d = el._d, done = t.done_dates.includes(d), chk = t.checks[d] || [];
  $('.panel', el).innerHTML = `
    <div class="ptop"><button class="ibtn" data-act="closeov" aria-label="Kembali">${I.left}</button><h2>${esc(t.title)}</h2>
      <button class="ibtn" data-act="del" aria-label="Hapus">${I.trash}</button></div>
    <div class="pbody">
      <div class="g2">
        <div><b>${esc(shortDate(d))}</b><small>Tanggal</small></div>
        <div><b>${esc(timeRange(t))}</b><small>Waktu</small></div>
        <div><b>${REPS[t.repeat]}</b><small>Ulangi</small></div>
        <div><b>${remindLabel(t.remind)}</b><small>Pengingat</small></div>
        <div><b><span class="sw-c" style="background:var(--${t.color})"></span>${done ? 'Selesai' : 'Belum selesai'}</b><small>Status</small></div>
      </div>
      ${t.notes ? `<div class="sec"><h3>Catatan</h3><p>${esc(t.notes)}</p></div>` : ''}
      ${t.items.length ? `<div class="sec"><h3>Daftar</h3>${t.items.map(it => `<button class="ci ${chk.includes(it.id) ? 'on' : ''}" data-act="citem" data-iid="${it.id}"><i>${I.check}</i><span>${esc(it.t)}</span></button>`).join('')}</div>` : ''}
    </div>
    <div class="pfoot"><button class="btn" data-act="dtoggle">${I.check}${done ? 'Batalkan selesai' : 'Tandai selesai'}</button>
      <button class="rbtn" data-act="edit" aria-label="Ubah">${I.edit}</button></div>`;
}

/* ---------- editor ---------- */
function openEditor(t, dateHint) {
  const nw = !t;
  const v = t ? { ...t, items: t.items.map(i => ({ ...i })) } :
    { title: '', notes: '', date: dateHint || todayS(), start: '', end: '', color: 'peach', repeat: 'none', remind: 10, items: [] };
  const el = panel(`
    <div class="ptop"><button class="ibtn" data-act="closeov" aria-label="Tutup">${I.close}</button><h2>${nw ? 'Tugas Baru' : 'Ubah Tugas'}</h2></div>
    <div class="pbody">
      <div class="fld"><label>Judul</label><input class="in" id="f-title" maxlength="80" placeholder="Apa yang mau dikerjakan?" value="${esc(v.title)}"></div>
      <div class="fld two"><div><label>Tanggal</label><input class="in" id="f-date" type="date" value="${v.date}"></div>
        <div><label>Ulangi</label><select class="in" id="f-rep">${Object.entries(REPS).map(([k, l]) => `<option value="${k}" ${v.repeat === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div></div>
      <div class="fld two"><div><label>Mulai</label><input class="in" id="f-start" type="time" value="${v.start || ''}"></div>
        <div><label>Selesai</label><input class="in" id="f-end" type="time" value="${v.end || ''}"></div></div>
      <div class="fld"><label>Pengingat</label><select class="in" id="f-rem">${REMINDS.map(r => `<option value="${r[0]}" ${v.remind === r[0] ? 'selected' : ''}>${r[1]}</option>`).join('')}</select></div>
      <div class="fld"><label>Warna</label><div class="cols" id="f-cols">${COLORS.map(c => `<button class="cdot ${v.color === c ? 'on' : ''}" data-act="pcolor" data-c="${c}" style="background:var(--${c})" aria-label="${c}"></button>`).join('')}</div></div>
      <div class="fld"><label>Catatan</label><textarea class="in" id="f-notes" maxlength="500" placeholder="Opsional">${esc(v.notes)}</textarea></div>
      <div class="fld"><label>Daftar centang</label><div id="f-items"></div>
        <button class="addit" data-act="additem">${I.plus}Tambah poin</button></div>
    </div>
    <div class="pfoot"><button class="btn" data-act="save">${I.check}Simpan</button></div>`, 'edt');
  el._t = t; el._color = v.color; el._items = v.items;
  const box = $('#f-items', el);
  v.items.forEach(i => addItemRow(box, i));
  if (nw) setTimeout(() => { const f = $('#f-title', el); f && f.focus({ preventScroll: true }); }, 380);
  return el;
}
function addItemRow(box, it) {
  const r = document.createElement('div'); r.className = 'it';
  r.dataset.iid = it?.id || uid();
  r.innerHTML = `<input class="in" maxlength="80" placeholder="Poin" value="${esc(it?.t || '')}"><button data-act="rmitem" aria-label="Hapus poin">${I.close}</button>`;
  box.appendChild(r);
  const inp = $('input', r);
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addItemRow(box); } });
  if (!it) inp.focus();
}
function saveEditor(el) {
  const title = $('#f-title', el).value.trim(), date = $('#f-date', el).value;
  const start = $('#f-start', el).value, end = $('#f-end', el).value;
  if (!title) { toast('Judul tugas wajib diisi', I.alert); return; }
  if (!date) { toast('Tanggal wajib diisi', I.alert); return; }
  if (start && end && end < start) { toast('Jam selesai harus setelah jam mulai', I.alert); return; }
  const items = [...el.querySelectorAll('#f-items .it')].map(r => ({ id: r.dataset.iid, t: $('input', r).value.trim() })).filter(i => i.t);
  const data = { title, date, start, end: start ? end : '', repeat: $('#f-rep', el).value, remind: +$('#f-rem', el).value, color: el._color, notes: $('#f-notes', el).value.trim(), items };
  let t = el._t;
  if (t) {
    Object.assign(t, data);
    const ids = items.map(i => i.id);
    Object.keys(t.checks).forEach(k => { t.checks[k] = t.checks[k].filter(x => ids.includes(x)); });
  } else {
    t = { id: uid(), done_dates: [], checks: {}, deleted: false, ...data };
    tasks.push(t);
  }
  touch(t);
  S.sel = date; setMonthFor(date);
  closeEl(el);
  if (S.tab !== 'home') S.tab = 'home';
  render(); refresh();
  toast('Tugas disimpan', I.check);
  checkReminders();
}

/* ---------- info, install, auth ---------- */
function showInfo() {
  popup(`<div class="ico">${I.info}</div><h3>Info Versi</h3><p>sukaku v${VERSION}</p>
    <div class="vl">${CHANGELOG.map(c => `<div><b>v${esc(c.v)}</b><span>${esc(c.d)}</span><p>${esc(c.t)}</p></div>`).join('')}</div>
    <button class="btn" data-act="closeov">Tutup</button>`);
}
function installHelp() {
  const steps = isIOS
    ? '<li>Ketuk tombol <b>Bagikan</b> di Safari</li><li>Pilih <b>Tambah ke Layar Utama</b></li><li>Ketuk <b>Tambah</b></li>'
    : '<li>Buka menu <b>⋮</b> di Chrome</li><li>Pilih <b>Instal aplikasi</b> atau <b>Tambahkan ke Layar utama</b></li><li>Ketuk <b>Instal</b></li>';
  popup(`<div class="ico">${I.download}</div><h3>Cara Install</h3><p>Pasang sukaku supaya terbuka seperti aplikasi biasa.</p><ol class="help" style="margin-top:14px">${steps}</ol><button class="btn" data-act="closeov">Mengerti</button>`);
}
async function doInstall() {
  if (deferredInstall) {
    deferredInstall.prompt();
    try { await deferredInstall.userChoice; } catch (e) {}
    deferredInstall = null; refresh(); if (S.tab === 'profile') render();
  } else installHelp();
}
let installShown = false;
function maybeInstallPopup() {
  if (installShown || isStandalone() || !(deferredInstall || isIOS)) return;
  if (!/android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent) && !isIOS) return;
  installShown = true;
  const el = popup(`<div class="ico">${I.download}</div><h3>Pasang sukaku</h3><p>Install supaya terbuka cepat dari layar utama dan tetap jalan saat offline.</p>
    <button class="btn" data-act="install">Install Aplikasi</button>`, true);
}

/* ---------- cadangan data (file) ---------- */
function exportData() {
  const blob = new Blob([JSON.stringify({ app: 'sukaku', v: 1, tasks: tasks.filter(t => !t.deleted) })], { type: 'application/json' });
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = `sukaku-cadangan-${todayS()}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  toast('Cadangan diunduh', I.check);
}
function importData(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const j = JSON.parse(r.result);
      if (!j || j.app !== 'sukaku' || !Array.isArray(j.tasks)) throw 0;
      let n = 0;
      j.tasks.forEach(x => {
        if (!x || typeof x.id !== 'string' || typeof x.title !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(x.date)) return;
        const nt = {
          id: x.id, title: x.title.slice(0, 80), notes: String(x.notes || '').slice(0, 500), date: x.date,
          start: /^\d{2}:\d{2}$/.test(x.start) ? x.start : '', end: /^\d{2}:\d{2}$/.test(x.end) ? x.end : '',
          color: COLORS.includes(x.color) ? x.color : 'peach', repeat: REPS[x.repeat] ? x.repeat : 'none',
          remind: REMINDS.some(m => m[0] === x.remind) ? x.remind : -1,
          done_dates: Array.isArray(x.done_dates) ? x.done_dates.filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)) : [],
          items: Array.isArray(x.items) ? x.items.filter(i => i && i.id && i.t).map(i => ({ id: String(i.id), t: String(i.t).slice(0, 80) })) : [],
          checks: x.checks && typeof x.checks === 'object' ? x.checks : {}, deleted: false, updated: Date.now()
        };
        const i = tasks.findIndex(o => o.id === nt.id);
        if (i < 0) tasks.push(nt); else tasks[i] = nt;
        n++;
      });
      saveTasks(); refresh(); if (S.tab === 'profile') render();
      toast(`${n} tugas dipulihkan`, I.check);
    } catch (e) { toast('File cadangan tidak valid', I.alert); }
  };
  r.readAsText(file);
}
document.addEventListener('change', e => {
  if (e.target.id === 'impf' && e.target.files[0]) { importData(e.target.files[0]); e.target.value = ''; }
});

/* ---------- pengingat (notifikasi) ---------- */
let audioCtx;
function beep() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    [0, .18].forEach(o => {
      const os = audioCtx.createOscillator(), g = audioCtx.createGain();
      os.frequency.value = 880; os.connect(g); g.connect(audioCtx.destination);
      const t = audioCtx.currentTime + o;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.18, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .15);
      os.start(t); os.stop(t + .16);
    });
  } catch (e) {}
}
async function notify(title, body, tag) {
  vib([200, 100, 200]);
  if (document.visibilityState === 'visible') { beep(); toast(title, I.bell); }
  if ('Notification' in window && Notification.permission === 'granted') {
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) reg.showNotification(title, { body, tag, icon: 'icon-192.png', badge: 'icon-192.png', vibrate: [200, 100, 200] });
      else new Notification(title, { body, tag });
    } catch (e) {}
  }
}
function checkReminders() {
  if (!prefs.notif) return;
  const nowT = Date.now(), td = todayS();
  [td, addDays(td, 1)].forEach(d => occList(d).forEach(o => {
    if (o.done || o.t.remind < 0) return;
    const tt = trigTime(o.t, d).getTime(), key = `${o.t.id}|${d}|${o.t.remind}`;
    if (tt <= nowT && nowT - tt < 6 * 3600000 && !fired[key]) {
      fired[key] = nowT;
      notify(o.t.title, `${o.t.start ? 'Pukul ' + o.t.start : 'Hari ini'}${o.t.remind > 0 ? ' · ' + remindLabel(o.t.remind) : ''}`, key);
    }
  }));
  Object.keys(fired).forEach(k => { if (nowT - fired[k] > 3 * 86400000) delete fired[k]; });
  LS.set('sk_fired', fired);
}
async function toggleNotif() {
  if (prefs.notif) { prefs.notif = false; savePrefs(); render(); toast('Notifikasi dimatikan'); return; }
  prefs.notif = true; savePrefs();
  if (!('Notification' in window)) toast('Browser ini belum mendukung notifikasi. Pengingat tampil saat app terbuka.', I.alert);
  else {
    let p = Notification.permission;
    if (p === 'default') { try { p = await Notification.requestPermission(); } catch (e) {} }
    if (p === 'granted') { toast('Notifikasi aktif', I.check); }
    else toast('Izin ditolak. Pengingat hanya tampil saat app terbuka.', I.alert);
  }
  render(); checkReminders();
}

/* ---------- aksi (klik) ---------- */
function act(a, el) {
  const d = el.dataset;
  switch (a) {
    case 'tab': goTab(d.k); break;
    case 'info': showInfo(); break;
    case 'closeov': closeEl(el.closest('.ovl')); break;
    case 'sel': selectDay(d.d); break;
    case 'calmode': setCalMode(d.k); break;
    case 'cprev': shift(-1); break;
    case 'cnext': shift(1); break;
    case 'grip': setCollapsed(!S.collapsed); break;
    case 'chip': S.chip = d.k; viewTasks(); break;
    case 'tmprev': S.tmm--; if (S.tmm < 0) { S.tmm = 11; S.tmy--; } viewTasks(); break;
    case 'tmnext': S.tmm++; if (S.tmm > 11) { S.tmm = 0; S.tmy++; } viewTasks(); break;
    case 'toggle': toggleDone(d.id, d.d); break;
    case 'open': openDetail(d.id, d.d); break;
    case 'add': openEditor(null, S.tab === 'home' ? S.sel : todayS()); break;
    case 'edit': { const o = el.closest('.ovl'); const t = getTask(o._id); if (t) openEditor(t); break; }
    case 'dtoggle': { const o = el.closest('.ovl'); toggleDone(o._id, o._d); break; }
    case 'citem': { const o = el.closest('.ovl'); toggleCheck(o._id, o._d, d.iid); break; }
    case 'del': {
      const o = el.closest('.ovl'), t = getTask(o._id); if (!t) break;
      confirmBox('Hapus tugas?', t.repeat !== 'none' ? 'Tugas berulang ini dihapus beserta semua jadwal ulangnya.' : 'Tugas ini akan dihapus.', 'Hapus', () => {
        t.deleted = true; touch(t); closeEl(o); refresh(); toast('Tugas dihapus', I.trash);
      });
      break;
    }
    case 'pcolor': { const o = el.closest('.ovl'); o._color = d.c; o.querySelectorAll('.cdot').forEach(b => b.classList.toggle('on', b === el)); break; }
    case 'additem': addItemRow($('#f-items', el.closest('.ovl'))); break;
    case 'rmitem': el.closest('.it').remove(); break;
    case 'save': saveEditor(el.closest('.ovl')); break;
    case 'theme': prefs.theme = d.k; savePrefs(); applyTheme(); render(); break;
    case 'notif': toggleNotif(); break;
    case 'install': doInstall(); break;
    case 'export': exportData(); break;
  }
}
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (el) act(el.dataset.act, el);
});

/* ---------- tidak bisa diblok / disalin ---------- */
const isField = t => t && t.closest && t.closest('input,textarea');
document.addEventListener('contextmenu', e => { if (!isField(e.target)) e.preventDefault(); });
document.addEventListener('selectstart', e => { if (!isField(e.target)) e.preventDefault(); });
document.addEventListener('dragstart', e => e.preventDefault());
['gesturestart', 'gesturechange'].forEach(ev => document.addEventListener(ev, e => e.preventDefault()));
document.addEventListener('copy', e => { if (!isField(e.target)) e.preventDefault(); });

/* ---------- gestur kalender ---------- */
let tx = 0, ty = 0, tst = 0;
document.addEventListener('touchstart', e => {
  const t = e.touches[0]; tx = t.clientX; ty = t.clientY;
  const sh = e.target.closest && e.target.closest('#sheet'); tst = sh ? sh.scrollTop : 0;
}, { passive: true });
document.addEventListener('touchend', e => {
  if (S.tab !== 'home' || ovs.length) return;
  const t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty;
  const cal = e.target.closest('#cal'), sh = e.target.closest('#sheet');
  if (Math.abs(dy) > 40 && Math.abs(dy) > Math.abs(dx) * 1.3) {
    if (dy < 0 && !S.collapsed && (cal || (sh && tst <= 0))) setCollapsed(true);
    else if (dy > 0 && S.collapsed && (cal || (sh && tst <= 0))) setCollapsed(false);
  } else if (cal && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) shift(dx < 0 ? 1 : -1);
}, { passive: true });
document.addEventListener('wheel', e => {
  if (S.tab !== 'home' || ovs.length) return;
  const sh = e.target.closest && e.target.closest('#sheet');
  if (e.deltaY > 8 && !S.collapsed && (!sh || sh.scrollTop <= 0)) setCollapsed(true);
  else if (e.deltaY < -8 && S.collapsed && (!sh || sh.scrollTop <= 0)) setCollapsed(false);
}, { passive: true });

/* ---------- tombol kembali: tidak pernah keluar app ---------- */
history.replaceState({ sk: 'base' }, '');
history.pushState({ sk: 'guard' }, '');
window.addEventListener('popstate', () => {
  if (!closeTop()) {
    if (S.tab === 'tasks' && S.chip !== 'today') { S.chip = 'today'; viewTasks(); }
    else if (S.tab !== 'home') goTab('home');
    // di tab utama: tidak ke mana-mana
  }
  history.pushState({ sk: 'guard' }, '');
});

/* ---------- siklus hidup ---------- */
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); deferredInstall = e;
  if (splashGone) maybeInstallPopup();
  if (S.tab === 'profile') render();
});
window.addEventListener('appinstalled', () => {
  deferredInstall = null;
  document.querySelectorAll('.ovl.pp').forEach(closeEl);
  if (S.tab === 'profile') render();
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    const td = todayS(); if (S.sel < td && S.tab === 'home' && !ovs.length) { /* biarkan pilihan user */ }
    checkReminders();
    navigator.serviceWorker && navigator.serviceWorker.getRegistration().then(r => r && r.update());
    if (S.tab === 'remind' || S.tab === 'tasks') render();
  }
});
setInterval(() => { checkReminders(); }, 20000);

if ('serviceWorker' in navigator) {
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !reloaded) { reloaded = true; location.reload(); } });
}

/* ---------- mulai ---------- */
let splashGone = false;
applyTheme(); renderHeader(); render();
setTimeout(() => {
  const sp = $('#splash'); sp.classList.add('out');
  setTimeout(() => { sp.remove(); splashGone = true; maybeInstallPopup(); checkReminders(); }, 420);
}, Math.max(0, MIN_SPLASH - performance.now()));

})();
