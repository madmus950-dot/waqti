/* وقتي — تطبيق إدارة الوقت (يعمل بلا إنترنت)
   طبقة الواجهة: HTML/JS داخل WebView، والمنبهات والتخزين عبر جسر أندرويد الأصلي. */
(function () {
  'use strict';

  /* ================= أيقونات ================= */
  const ICONS = {
    home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
    tasks: 'M10 6h10M10 12h10M10 18h10M3.5 6l1.5 1.5L7.5 5M3.5 12l1.5 1.5 2.5-2.5M3.5 18l1.5 1.5 2.5-2.5',
    list: 'M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01',
    grid: 'M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z',
    book: 'M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5zM4 21.5A2.5 2.5 0 0 0 6.5 22H20v-3',
    menu: 'M4 6h16M4 12h16M4 18h10',
    plus: 'M12 5v14M5 12h14',
    check: 'M5 12.5l4.5 4.5L19 7.5',
    alarm: 'M12 9v4l2.5 1.5M5 3 2 6M19 3l3 3M20 13a8 8 0 1 1-16 0 8 8 0 0 1 16 0z',
    bell: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0',
    clock: 'M12 7v5l3 3M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
    hourglass: 'M6 2h12M6 22h12M7 2v3.5c0 2 2 3.5 5 6.5 3-3 5-4.5 5-6.5V2M7 22v-3.5c0-2 2-3.5 5-6.5 3 3 5 4.5 5 6.5V22',
    target: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM18 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0zM14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0z',
    flag: 'M4 22V4M4 4h13l-2 4 2 4H4',
    calendar: 'M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18M8 2v4M16 2v4',
    chart: 'M3 3v18h18M7 16v-4M12 16V8M17 16v-7',
    timer: 'M10 2h4M12 14l3-3M20 14a8 8 0 1 1-16 0 8 8 0 0 1 16 0z',
    trash: 'M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 11v6M14 11v6',
    edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
    chevL: 'M15 6l-6 6 6 6',
    arrowR: 'M5 12h14M13 6l6 6-6 6',
    search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
    sparkles: 'M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8zM19 15l.9 2.1 2.1.9-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z',
    repeat: 'M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3',
    note: 'M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h5',
    moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
    sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
    download: 'M12 3v12M7 10l5 5 5-5M5 21h14',
    upload: 'M12 21V9M7 14l5-5 5 5M5 3h14',
    x: 'M6 6l12 12M18 6 6 18',
    play: 'M7 4v16l13-8z',
    pause: 'M7 4h3v16H7zM14 4h3v16h-3z',
    stop: 'M6 6h12v12H6z',
    user: 'M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10z',
    users: 'M17 21a6 6 0 0 0-12 0M11 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21a5 5 0 0 0-4-4.9M16 3.1a4 4 0 0 1 0 7.8',
    briefcase: 'M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 6V4h6v2M3 13h18',
    heart: 'M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z',
    alert: 'M12 3 2 21h20zM12 10v5M12 18h.01',
    snooze: 'M4 5h6l-6 7h6M13 11h7l-7 8h7',
    hand: 'M7 11V5.5a1.5 1.5 0 0 1 3 0V10M10 9.5v-6a1.5 1.5 0 0 1 3 0V10M13 5.5a1.5 1.5 0 0 1 3 0V11M16 8.5a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-2.7L3.5 15a1.5 1.5 0 0 1 2.4-1.8L7 14.5',
    phone: 'M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z',
    folder: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
    bolt: 'M13 2 4 14h7l-1 8 9-12h-7z',
    balance: 'M12 3v18M7 21h10M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z',
    mindmap: 'M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM5 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM19 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM5 22a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM19 22a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM6.3 5.5l4.4 5M17.7 5.5l-4.4 5M6.3 18.5l4.4-5M17.7 18.5l-4.4-5',
    sliders: 'M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M15 4v4M9 10v4M17 16v4',
    shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4',
    info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-5M12 8h.01',
    inbox: 'M3 13h5l2 3h4l2-3h5M5 5h14l2 8v6H3v-6z',
    leaf: 'M5 21c0-9 5-15 15-16-1 10-7 15-15 16zM5 21l7-7',
    star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z'
  };
  const ic = (n, c) => `<svg class="i ${c || ''}" viewBox="0 0 24 24"><path d="${ICONS[n] || ICONS.info}"/></svg>`;

  /* ================= أدوات مساعدة ================= */
  const $ = (s, r) => (r || document).querySelector(s);
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseYmd = s => { const p = String(s).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
  const today = () => ymd(new Date());
  const addDays = (s, n) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
  const hm2m = hm => { if (!hm) return null; const p = hm.split(':').map(Number); return p[0] * 60 + p[1]; };
  const m2hm = m => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
  const atMs = (ds, hm) => { const d = parseYmd(ds); const m = hm2m(hm) || 0; d.setHours(Math.floor(m / 60), m % 60, 0, 0); return d.getTime(); };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clone = o => JSON.parse(JSON.stringify(o));
  const nowMin = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };

  const DAYS = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const DAYS1 = ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'];
  const WEEK_ORDER = [6, 0, 1, 2, 3, 4, 5]; // يبدأ الأسبوع بالسبت
  const WORK_DAYS = 31; // الأحد - الخميس

  const PR = {
    A: { l: 'أ', n: 'مهم وعاجل', d: 'أنجزه أولاً' },
    B: { l: 'ب', n: 'مهم غير عاجل', d: 'منطقة الإنجاز: احجز له وقتاً' },
    C: { l: 'ج', n: 'عاجل غير مهم', d: 'فوّضه أو اختصره' },
    D: { l: 'د', n: 'غير مهم ولا عاجل', d: 'احذفه أو أجّله' }
  };
  const PR_ORDER = { A: 0, B: 1, C: 2, D: 3 };
  const CATS = {
    work: { n: 'عمل رسمي', c: '#4C8DF6', i: 'briefcase' },
    personal: { n: 'شؤون شخصية', c: '#A371F7', i: 'user' },
    social: { n: 'علاقات اجتماعية', c: '#3FB68B', i: 'users' },
    family: { n: 'أسرة', c: '#F778BA', i: 'home' },
    health: { n: 'صحة ورياضة', c: '#2DBBCB', i: 'heart' },
    spirit: { n: 'روحي وعبادة', c: '#E3AA3E', i: 'moon' },
    learn: { n: 'تعلّم وقراءة', c: '#F0883E', i: 'book' }
  };
  const LOGCATS = Object.assign({}, CATS, {
    rest: { n: 'راحة ونوم', c: '#8B949E', i: 'leaf' },
    waste: { n: 'وقت ضائع', c: '#E5534B', i: 'alert' }
  });
  const HORIZONS = { life: 'رسالة الحياة', year: 'هذا العام', month: 'هذا الشهر', week: 'هذا الأسبوع' };

  const fmtTime = hm => {
    if (!hm) return '';
    if (S.settings.h24) return hm;
    const m = hm2m(hm), h = Math.floor(m / 60) % 24, mi = m % 60;
    return `${h % 12 || 12}:${pad(mi)} ${h < 12 ? 'ص' : 'م'}`;
  };
  const fmtMs = ms => { const d = new Date(ms); return fmtTime(`${pad(d.getHours())}:${pad(d.getMinutes())}`); };
  const fmtDur = m => { m = Math.round(m || 0); if (m < 60) return `${m} د`; const h = Math.floor(m / 60), r = m % 60; return r ? `${h}س ${r}د` : `${h} س`; };
  const fmtHours = m => { const h = m / 60; return h >= 10 ? Math.round(h) + ' س' : (Math.round(h * 10) / 10) + ' س'; };
  let _df = {};
  const fmtDay = (ds, o) => {
    const k = JSON.stringify(o || 0);
    try { _df[k] = _df[k] || new Intl.DateTimeFormat('ar-u-nu-latn', o || { weekday: 'long', day: 'numeric', month: 'long' }); return _df[k].format(parseYmd(ds)); }
    catch (e) { return ds; }
  };
  const hijri = d => { try { return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }).format(d); } catch (e) { return ''; } };
  const relDay = ds => {
    const t = today();
    if (ds === t) return 'اليوم';
    if (ds === addDays(t, 1)) return 'غداً';
    if (ds === addDays(t, -1)) return 'أمس';
    return fmtDay(ds, { weekday: 'short', day: 'numeric', month: 'short' });
  };
  const mmss = ms => { ms = Math.max(0, ms); const s = Math.ceil(ms / 1000); return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`; };
  const hms = ms => { const s = Math.floor(Math.max(0, ms) / 1000); const h = Math.floor(s / 3600); return (h ? h + ':' : '') + pad(Math.floor(s % 3600 / 60)) + ':' + pad(s % 60); };
  const daysLabel = mask => {
    if (mask === 127) return 'يومياً';
    if (mask === WORK_DAYS) return 'أيام العمل';
    const on = WEEK_ORDER.filter(i => mask & (1 << i));
    if (on.length === 1) return 'كل ' + DAYS[on[0]];
    return on.map(i => DAYS[i].replace('ال', '')).join('، ');
  };

  /* ================= الجسر مع أندرويد ================= */
  const N = window.AndroidBridge || null;
  const webTimers = [];
  const Bridge = {
    native: !!N,
    load() { try { if (N) return N.getData(); } catch (e) { } try { return localStorage.getItem('waqti') || ''; } catch (e) { return ''; } },
    save(s) { if (N) { try { N.setData(s); return; } catch (e) { } } try { localStorage.setItem('waqti', s); } catch (e) { } },
    sync(p) {
      if (N) { try { return JSON.parse(N.syncAlarms(JSON.stringify(p))); } catch (e) { return null; } }
      webTimers.splice(0).forEach(clearTimeout);
      p.alarms.forEach(a => { const d = a.at - Date.now(); if (d > 0 && d < 864e5) webTimers.push(setTimeout(() => webAlarm(a), d)); });
      return { ok: true, exact: true };
    },
    actions() { if (N) { try { return JSON.parse(N.consumeActions() || '[]'); } catch (e) { } } return []; },
    perms() {
      if (N) { try { return JSON.parse(N.getPermissions()); } catch (e) { } }
      return { web: true, notif: ('Notification' in window) && Notification.permission === 'granted', exact: true, fullscreen: true, battery: true };
    },
    ask(w) { if (N) { try { N.requestPermission(w); } catch (e) { } } else if (w === 'notif' && 'Notification' in window) Notification.requestPermission().then(render); },
    vibrate(ms) { if (N) { try { N.vibrate(ms); } catch (e) { } } else if (navigator.vibrate) navigator.vibrate(ms); },
    exportData(json, name) {
      if (N) { N.exportData(json, name); return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' })); a.download = name; a.click();
    },
    importData() {
      if (N) { N.importData(); return; }
      const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json';
      i.onchange = () => { const f = i.files[0]; if (!f) return; f.text().then(t => window.onNativeEvent({ type: 'import', data: t })); };
      i.click();
    },
    statusBar(c, light) { if (N) { try { N.setStatusBar(c, light); } catch (e) { } } },
    testAlarm() { if (N) { N.testAlarm(); } else setTimeout(() => webAlarm({ key: 'test', title: 'تجربة المنبه', body: 'المنبه يعمل', mode: 'alarm' }), 5000); },
    exit() { if (N) { try { N.exitApp(); } catch (e) { } } },
    version() { if (N) { try { return N.appVersion(); } catch (e) { } } return 'web'; }
  };
  function webAlarm(a) {
    if ('Notification' in window && Notification.permission === 'granted') { try { new Notification(a.title, { body: a.body }); } catch (e) { } }
    Bridge.vibrate([400, 200, 400]);
    confirmSheet(a.title, esc(a.body || ''), 'تم', () => { if (a.key && a.key.startsWith('t:')) completeByKey(a.key, a.at); }, false, 'إغلاق');
  }

  /* ================= الحالة والتخزين ================= */
  const DEF_SETTINGS = {
    theme: 'dark', h24: false, dayStart: '08:00', dayEnd: '22:00', buffer: 10, lead: 0, mode: 'alarm', snooze: 10, dur: 30,
    plan: { on: true, time: '21:00' }, morning: { on: true, time: '07:30' }, weekly: { on: true, day: 4, time: '20:00' },
    blocks: [], focus: 25, brk: 5
  };
  const fresh = () => ({ v: 1, tasks: [], goals: [], log: [], tracking: null, focus: null, lessons: {}, wasters: [], quiz: [], arranged: {}, settings: clone(DEF_SETTINGS), onboarded: false, created: Date.now() });
  function load() {
    let s = null; const raw = Bridge.load();
    try { s = raw ? JSON.parse(raw) : null; } catch (e) { s = null; }
    if (!s || typeof s !== 'object') s = fresh();
    const f = fresh(); for (const k in f) if (s[k] === undefined) s[k] = f[k];
    s.settings = Object.assign(clone(DEF_SETTINGS), s.settings || {});
    return s;
  }
  let S = load();
  const U = { tab: 'home', stack: [], tf: 'today', seg: 'matrix', q: '', logRange: 7, fdur: null, ftask: '', inclUndated: true, quiz: {}, lastPage: '' };

  function persist() { Bridge.save(JSON.stringify(S)); }
  let syncT = null;
  function commit(noRender) { persist(); clearTimeout(syncT); syncT = setTimeout(syncAlarms, 250); if (!noRender) render(); }
  let persistT = null;
  function persistSoon() { clearTimeout(persistT); persistT = setTimeout(persist, 500); }

  /* ================= منطق المهام ================= */
  const goalById = id => S.goals.find(g => g.id === id);
  const taskById = id => S.tasks.find(t => t.id === id);
  const occursOn = (t, ds) => t.days ? !!(t.days & (1 << parseYmd(ds).getDay())) : t.date === ds;
  const isDone = (t, ds) => t.days ? !!(t.doneDates && t.doneDates[ds || today()]) : !!t.done;
  const dayItems = ds => S.tasks.filter(t => occursOn(t, ds));
  const sortTasks = arr => arr.sort((a, b) => {
    const ta = a.time ? hm2m(a.time) : 9999, tb = b.time ? hm2m(b.time) : 9999;
    return PR_ORDER[a.pr] - PR_ORDER[b.pr] || ta - tb || a.created - b.created;
  });
  const byTime = arr => arr.sort((a, b) => hm2m(a.time) - hm2m(b.time) || PR_ORDER[a.pr] - PR_ORDER[b.pr]);

  function completions() { // خريطة: تاريخ -> عدد المنجز
    const m = {};
    for (const t of S.tasks) {
      if (t.days) { for (const d in (t.doneDates || {})) m[d] = (m[d] || 0) + 1; }
      else if (t.done && t.doneAt) { const d = ymd(new Date(t.doneAt)); m[d] = (m[d] || 0) + 1; }
    }
    return m;
  }
  function streak() {
    const c = completions(); let d = today(), n = 0;
    if (!c[d]) d = addDays(d, -1);
    while (c[d]) { n++; d = addDays(d, -1); }
    return n;
  }

  function toggleTask(id, ds) {
    const t = taskById(id); if (!t) return;
    ds = ds || today();
    let nowDone;
    if (t.days) { t.doneDates = t.doneDates || {}; if (t.doneDates[ds]) delete t.doneDates[ds]; else t.doneDates[ds] = Date.now(); nowDone = !!t.doneDates[ds]; }
    else { t.done = !t.done; t.doneAt = t.done ? Date.now() : null; nowDone = t.done; }
    if (nowDone) { Bridge.vibrate(25); toast(pick(['أحسنت! ✓', 'إنجاز جديد ✓', 'خطوة للأمام ✓', 'بارك الله في وقتك ✓'])); }
    commit();
  }
  function completeByKey(key, at) {
    const t = taskById(key.slice(2)); if (!t) return false;
    if (t.days) { const occ = new Date((at || Date.now()) + (t.remind || 0) * 60000); t.doneDates = t.doneDates || {}; t.doneDates[ymd(occ)] = Date.now(); }
    else { t.done = true; t.doneAt = Date.now(); }
    commit(); return true;
  }
  const pick = a => a[Math.floor(Math.random() * a.length)];

  /* ================= بناء المنبهات ================= */
  function nextOcc(t, from) {
    const lead = (t.remind || 0) * 60000, base = today();
    for (let i = 0; i < 9; i++) {
      const d = addDays(base, i);
      if (!(t.days & (1 << parseYmd(d).getDay()))) continue;
      if (t.doneDates && t.doneDates[d]) continue;
      const at = atMs(d, t.time) - lead;
      if (at > from) return { ds: d, at };
    }
    return null;
  }
  function alarmBody(t) {
    const p = [t.remind > 0 ? `بعد ${t.remind} دقيقة (${fmtTime(t.time)})` : `الآن · ${fmtTime(t.time)}`];
    p.push('أولوية ' + PR[t.pr].l + ' — ' + PR[t.pr].n);
    if (t.dur) p.push(fmtDur(t.dur));
    return p.join(' · ');
  }
  function buildAlarms() {
    const now = Date.now(), st = S.settings, out = [];
    for (const t of S.tasks) {
      if (!t.time || t.remind == null || t.remind < 0) continue;
      const mode = t.mode || st.mode;
      if (t.days) {
        const n = nextOcc(t, now);
        if (n) out.push({ key: 't:' + t.id, at: n.at, title: t.title, body: alarmBody(t), mode, days: t.days, hm: t.time, lead: t.remind || 0, route: 'home' });
      } else if (!t.done && t.date) {
        const at = atMs(t.date, t.time) - (t.remind || 0) * 60000;
        if (at > now) out.push({ key: 't:' + t.id, at, title: t.title, body: alarmBody(t), mode, days: 0, hm: t.time, lead: t.remind || 0, route: 'home' });
      }
    }
    const sys = (key, cfg, mask, title, body, route) => {
      if (!cfg || !cfg.on || !cfg.time) return;
      const n = nextOcc({ days: mask, time: cfg.time, remind: 0 }, now);
      if (n) out.push({ key, at: n.at, title, body, mode: 'notify', days: mask, hm: cfg.time, lead: 0, route });
    };
    sys('sys:plan', st.plan, 127, 'خطّط ليوم الغد', 'دقائق من التخطيط الآن توفّر عليك ساعات غداً. اضغط لترتيب مهام الغد.', 'plan-tomorrow');
    sys('sys:morning', st.morning, 127, 'ابدأ يومك بخطة', 'افتح «رتّب يومي» ليوزّع مهامك على ساعات اليوم ويضبط المنبهات.', 'arrange');
    sys('sys:weekly', st.weekly, 1 << (st.weekly.day || 0), 'المراجعة الأسبوعية', 'ماذا أنجزت؟ ماذا تعلمت؟ خطّط لأسبوعك القادم.', 'stats');
    if (S.focus && !S.focus.paused && S.focus.end > now) {
      const ft = S.focus.taskId && taskById(S.focus.taskId);
      out.push({ key: 'focus', at: S.focus.end, title: S.focus.brk ? 'انتهت الاستراحة' : 'انتهت جلسة التركيز', body: S.focus.brk ? 'حان وقت العودة للعمل.' : ('أحسنت! ' + (ft ? 'المهمة: ' + ft.title : 'خذ استراحة قصيرة.')), mode: 'alarm', days: 0, hm: '', lead: 0, route: 'focus' });
    }
    return out.sort((a, b) => a.at - b.at);
  }
  let lastSync = null;
  function syncAlarms() { lastSync = Bridge.sync({ snooze: S.settings.snooze, alarms: buildAlarms() }); }

  /* ================= الترتيب الذكي ================= */
  function computeArrange(ds, inclUndated) {
    const st = S.settings, dow = parseYmd(ds).getDay(), buf = +st.buffer || 0;
    let startM = hm2m(st.dayStart), endM = hm2m(st.dayEnd);
    if (endM <= startM) endM = 24 * 60 - 1;
    const isToday = ds === today();
    if (isToday) startM = Math.max(startM, Math.ceil((nowMin() + 5) / 5) * 5);
    const busy = [];
    for (const b of st.blocks || []) if (b.days & (1 << dow)) busy.push({ s: hm2m(b.start), e: Math.max(hm2m(b.end), hm2m(b.start)), label: b.name, kind: 'block' });
    const flex = [];
    for (const t of S.tasks) {
      if (t.days) { if ((t.days & (1 << dow)) && t.time && !isDone(t, ds)) busy.push({ s: hm2m(t.time), e: hm2m(t.time) + (+t.dur || 0), label: t.title, kind: 'habit', t }); continue; }
      if (t.done) continue;
      const overdue = t.date && t.date < ds && ds >= today();
      const ok = t.date === ds || overdue || (!t.date && inclUndated);
      if (!ok) continue;
      if (t.fixed && t.time && t.date === ds) { busy.push({ s: hm2m(t.time), e: hm2m(t.time) + (+t.dur || 0), label: t.title, kind: 'fixed', t }); continue; }
      flex.push(t);
    }
    const dropped = flex.filter(t => t.pr === 'D');
    const cand = flex.filter(t => t.pr !== 'D').sort((a, b) =>
      PR_ORDER[a.pr] - PR_ORDER[b.pr] ||
      ((a.date && a.date < ds) ? 0 : 1) - ((b.date && b.date < ds) ? 0 : 1) ||
      (b.goalId ? 1 : 0) - (a.goalId ? 1 : 0) ||
      String(a.cat).localeCompare(String(b.cat)) ||
      (a.created || 0) - (b.created || 0));
    const occ = busy.map(b => [b.s, b.e]);
    const placed = [], over = [];
    for (const t of cand) {
      const dur = +t.dur || +st.dur || 30;
      let s = startM, ok = false;
      const iv = occ.slice().sort((a, b) => a[0] - b[0]);
      for (const [bs, be] of iv) {
        if (be <= s - buf) continue;
        if (s + dur + buf <= bs) { ok = true; break; }
        s = Math.max(s, be + buf);
      }
      if (!ok && s + dur <= endM) ok = true;
      if (ok && s + dur <= endM) { placed.push({ t, s, e: s + dur }); occ.push([s, s + dur]); }
      else over.push(t);
    }
    const windowMin = Math.max(0, endM - startM);
    const busyIn = busy.reduce((a, b) => a + Math.max(0, Math.min(b.e, endM) - Math.max(b.s, startM)), 0);
    const plannedMin = placed.reduce((a, p) => a + (p.e - p.s), 0);
    const freeMin = Math.max(0, windowMin - busyIn);
    return { ds, startM, endM, busy, placed, over, dropped, freeMin, plannedMin, load: freeMin ? plannedMin / freeMin : 0 };
  }
  function applyArrange(r) {
    const st = S.settings;
    for (const p of r.placed) {
      const t = p.t; t.date = r.ds; t.time = m2hm(p.s); t.fixed = false;
      if (t.remind == null || t.remind < 0) t.remind = +st.lead || 0;
      if (!t.mode) t.mode = st.mode;
    }
    S.arranged[r.ds] = Date.now();
    commit(true);
    toast(`${r.ds === today() ? 'رُتّب يومك' : 'رُتّب الغد'} وضُبط ${r.placed.length} منبّه`);
    U.stack = []; U.tab = 'home'; render();
  }

  /* ================= الواجهة: الهيكل ================= */
  const TABS = [['home', 'home', 'اليوم'], ['tasks', 'tasks', 'المهام'], ['plan', 'grid', 'الخطة'], ['library', 'book', 'الكتاب'], ['more', 'menu', 'المزيد']];
  const curPage = () => U.stack[U.stack.length - 1] || U.tab;

  function render() {
    applyTheme();
    const page = curPage();
    const i = page.indexOf(':');
    const name = i < 0 ? page : page.slice(0, i), arg = i < 0 ? '' : page.slice(i + 1);
    let v;
    try { v = (VIEWS[name] || VIEWS.home)(arg); }
    catch (err) { v = { title: 'خطأ', body: `<div class="card">${esc(err && err.stack || err)}</div>` }; }
    const anim = U.lastPage !== page ? ' fade-in' : '';
    const nav = U.lastPage !== page; U.lastPage = page;
    $('#app').innerHTML =
      `<header class="top">${U.stack.length ? `<button class="back" data-a="back" aria-label="رجوع">${ic('arrowR', 'sm')}</button>` : ''}<h1>${v.title}</h1>${v.actions || ''}</header>` +
      `<main class="${anim}">${v.body}</main>` +
      `<div class="tabbar"><nav>${TABS.map(t => `<button class="${U.tab === t[0] && !U.stack.length ? 'on' : (U.tab === t[0] ? 'on' : '')}" data-a="tab" data-to="${t[0]}">${ic(t[1])}<span>${t[2]}</span></button>`).join('')}</nav></div>` +
      (v.fab === false ? '' : `<button class="fab" data-a="newTask" aria-label="مهمة جديدة">${ic('plus')}</button>`);
    if (nav) window.scrollTo(0, 0);
    if (v.mount) v.mount();
  }
  function applyTheme() {
    let th = S.settings.theme;
    if (th === 'auto') th = (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches) ? 'light' : 'dark';
    if (document.documentElement.dataset.theme !== th) {
      document.documentElement.dataset.theme = th;
      Bridge.statusBar(th === 'light' ? '#F4F1EA' : '#0B0F14', th === 'light');
    }
  }
  function go(to) {
    if (to === 'arrange') to = 'arrange:' + today();
    if (to === 'matrix') { U.tab = 'plan'; U.seg = 'matrix'; U.stack = []; render(); return; }
    if (TABS.some(t => t[0] === to)) { U.tab = to; U.stack = []; render(); return; }
    U.stack.push(to); render();
  }
  function back() {
    if (closeSheet()) return true;
    if (U.stack.length) { U.stack.pop(); render(); return true; }
    if (U.tab !== 'home') { U.tab = 'home'; render(); return true; }
    return false;
  }
  window.handleBack = () => back();

  /* ---------- النافذة السفلية ---------- */
  let SH = null;
  function openSheet(def) {
    const root = $('#sheets');
    SH = def;
    root.innerHTML = `<div class="scrim" data-a="closeSheet"></div><div class="sheet" role="dialog"><div class="grab"></div><div class="sh"></div><div class="sb"></div><div class="sf"></div></div>`;
    paintSheet();
    requestAnimationFrame(() => requestAnimationFrame(() => { root.querySelector('.scrim').classList.add('show'); root.querySelector('.sheet').classList.add('show'); }));
    if (def.mount) def.mount(root);
  }
  function paintSheet() {
    if (!SH) return;
    const r = SH.render(), root = $('#sheets'), sb = root.querySelector('.sb'), st = sb.scrollTop;
    root.querySelector('.sh').innerHTML = `<h2>${r.title}</h2><button class="act" data-a="closeSheet" aria-label="إغلاق">${ic('x')}</button>`;
    sb.innerHTML = r.body;
    const sf = root.querySelector('.sf'); sf.innerHTML = r.foot || ''; sf.style.display = r.foot ? '' : 'none';
    sb.scrollTop = st;
  }
  function closeSheet() {
    if (!SH) return false;
    const root = $('#sheets'), s = SH; SH = null;
    const sc = root.querySelector('.scrim'), sh = root.querySelector('.sheet');
    if (sc) sc.classList.remove('show'); if (sh) sh.classList.remove('show');
    setTimeout(() => { if (!SH) root.innerHTML = ''; }, 260);
    if (s.onClose) s.onClose();
    return true;
  }
  function confirmSheet(title, html, okLabel, onOk, danger, cancelLabel) {
    openSheet({
      render: () => ({ title, body: `<p class="muted" style="margin:4px 0 8px;line-height:1.9">${html}</p>`, foot: `<button class="btn" data-a="closeSheet">${cancelLabel || 'إلغاء'}</button><button class="btn ${danger ? 'danger' : 'pri'}" data-a="sheetOk">${okLabel}</button>` }),
      ok: () => { closeSheet(); onOk && onOk(); }
    });
  }
  let toastT = null, toastUndo = null;
  function toast(msg, undoFn) {
    const el = $('#toast'); toastUndo = undoFn || null;
    el.innerHTML = `<span>${esc(msg)}</span>${undoFn ? '<button data-a="undo">تراجع</button>' : ''}`;
    el.classList.add('show'); clearTimeout(toastT);
    toastT = setTimeout(() => { el.classList.remove('show'); toastUndo = null; }, undoFn ? 4500 : 2600);
  }

  /* ================= مكونات ================= */
  const prBadge = p => `<span class="pr ${p}">${PR[p].l}</span>`;
  function taskRow(t, ds, o) {
    o = o || {};
    const done = isDone(t, ds), td = today();
    const late = !t.days && !t.done && t.date && t.date < td;
    const meta = [];
    if (o.showDate && t.date && !t.days && t.date !== td) meta.push(`<span class="${late ? 'late' : ''}">${ic('calendar', 'xs')}${relDay(t.date)}</span>`);
    if (t.days) meta.push(`<span>${ic('repeat', 'xs')}${daysLabel(t.days)}</span>`);
    if (t.time && !o.timeCol) meta.push(`<span>${ic('clock', 'xs')}${fmtTime(t.time)}</span>`);
    if (t.dur) meta.push(`<span>${ic('hourglass', 'xs')}${fmtDur(t.dur)}</span>`);
    if (t.time && t.remind >= 0) meta.push(`<span title="تذكير">${ic(t.mode === 'notify' ? 'bell' : 'alarm', 'xs')}${t.remind ? t.remind + 'د' : ''}</span>`);
    const c = CATS[t.cat]; if (c) meta.push(`<span style="color:${c.c}">● ${c.n}</span>`);
    if (t.steps && t.steps.length) meta.push(`<span>${ic('list', 'xs')}${t.steps.filter(s => s.ok).length}/${t.steps.length}</span>`);
    if (t.goalId) { const g = goalById(t.goalId); if (g) meta.push(`<span>${ic('flag', 'xs')}${esc(g.title)}</span>`); }
    const tm = o.timeCol ? `<div class="tm">${t.time ? fmtTime(t.time) : '—'}${t.time && t.dur ? `<small>${fmtTime(m2hm(hm2m(t.time) + (+t.dur)))}</small>` : ''}</div>` : '';
    return `<div class="task ${t.pr} ${done ? 'done' : ''}" data-a="editTask" data-id="${t.id}">
      <button class="cb" data-a="toggle" data-id="${t.id}" data-date="${ds || ''}" aria-label="إنجاز">${ic('check', 'sm')}</button>
      <div class="grow"><div class="tt">${esc(t.title)}</div><div class="meta">${meta.join('')}</div></div>${tm}</div>`;
  }
  const empty = (icon, title, text, btn) => `<div class="empty"><div class="ic">${ic(icon, 'lg')}</div><b>${title}</b><div class="small">${text}</div>${btn || ''}</div>`;
  const ring = (pct, size, stroke, color) => {
    const r = (size - stroke) / 2, c = 2 * Math.PI * r;
    return `<svg viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="var(--card2)" stroke-width="${stroke}" fill="none"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="${color || 'var(--acc)'}" stroke-width="${stroke}" fill="none" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - Math.max(0, Math.min(1, pct)))}" data-ring="${c}"/></svg>`;
  };
  const sw = (on, a, k, title, sub) => `<div class="sw"><div class="grow"><b>${title}</b>${sub ? `<span>${sub}</span>` : ''}</div><button class="tg ${on ? 'on' : ''}" data-a="${a}" data-k="${k}" aria-label="${title}"></button></div>`;
  const daysPicker = (mask, a) => `<div class="days">${WEEK_ORDER.map(i => `<button class="${mask & (1 << i) ? 'on' : ''}" data-a="${a}" data-b="${i}" title="${DAYS[i]}">${DAYS1[i]}</button>`).join('')}</div>`;
  const opt = (v, cur, label) => `<option value="${v}" ${String(v) === String(cur) ? 'selected' : ''}>${label}</option>`;

  /* ================= الشاشات ================= */
  const VIEWS = {};

  VIEWS.home = () => {
    const d = today(), now = new Date(), h = now.getHours();
    const items = dayItems(d);
    const overdue = sortTasks(S.tasks.filter(t => !t.days && !t.done && t.date && t.date < d));
    const total = items.length, done = items.filter(t => isDone(t, d)).length;
    const left = items.filter(t => !isDone(t, d));
    const plannedLeft = left.reduce((a, t) => a + (+t.dur || 0), 0);
    const aLeft = left.filter(t => t.pr === 'A').length;
    const next = buildAlarms().find(a => a.key !== 'focus' && a.at > Date.now());
    const greet = h < 4 ? 'ليلة هادئة' : h < 12 ? 'صباح الخير' : h < 18 ? 'نهارك سعيد' : 'مساء الخير';
    const perms = Bridge.native ? Bridge.perms() : null;
    const permBad = perms && (!perms.notif || !perms.exact);

    const scheduled = byTime(items.filter(t => t.time));
    const unscheduled = sortTasks(items.filter(t => !t.time));
    const nm = nowMin();
    const blocks = (S.settings.blocks || []).filter(b => b.days & (1 << now.getDay()));
    const tl = [];
    scheduled.forEach(t => tl.push({ m: hm2m(t.time), html: `<div class="it ${t.pr}">${taskRow(t, d, { timeCol: true })}</div>` }));
    blocks.forEach(b => tl.push({ m: hm2m(b.start), html: `<div class="it"><div class="block">${ic('clock', 'sm')}<span class="grow">${esc(b.name)}</span><span>${fmtTime(b.start)} – ${fmtTime(b.end)}</span></div></div>` }));
    tl.sort((a, b) => a.m - b.m);
    let tlHtml = '', nowPut = false;
    for (const x of tl) { if (!nowPut && x.m > nm) { tlHtml += `<div class="now">الآن ${fmtTime(m2hm(nm))}</div>`; nowPut = true; } tlHtml += x.html; }
    if (tl.length && !nowPut) tlHtml += `<div class="now">الآن ${fmtTime(m2hm(nm))}</div>`;

    const tipI = Math.floor((Date.now() - new Date(2026, 0, 1)) / 864e5) % BOOK.tips.length;
    const f = S.focus, tr = S.tracking;
    let live = '';
    if (f) live += `<div class="card flat row" data-a="go" data-to="focus">${ic('timer')}<div class="grow"><b>${f.brk ? 'استراحة' : 'جلسة تركيز'}${f.paused ? ' (متوقفة)' : ''}</b><div class="small muted">${f.taskId && taskById(f.taskId) ? esc(taskById(f.taskId).title) : 'تركيز حر'}</div></div><b class="big-n" style="font-size:22px;direction:ltr" data-tick="focus">${mmss(f.paused ? f.remain : f.end - Date.now())}</b></div>`;
    if (tr) live += `<div class="card flat row" data-a="go" data-to="timelog"><span class="dot" style="width:10px;height:10px;border-radius:50%;background:${LOGCATS[tr.cat].c}"></span><div class="grow"><b>تتبّع: ${LOGCATS[tr.cat].n}</b><div class="small muted">منذ ${fmtMs(tr.start)}</div></div><b style="direction:ltr" data-tick="track">${hms(Date.now() - tr.start)}</b></div>`;

    const body = `
      <section class="hero">
        <div class="greet">${greet}</div>
        <div class="date">${fmtDay(d)}</div>
        <div class="hijri">${hijri(now)}</div>
        <div class="stats">
          <div class="ring">${ring(total ? done / total : 0, 86, 9, 'var(--acc)')}<div class="v"><div><b>${total ? Math.round(done / total * 100) : 0}%</b><br><span>${done}/${total} منجزة</span></div></div></div>
          <div class="kpis">
            <div class="kpi"><b>${left.length}</b><span>متبقية اليوم</span></div>
            <div class="kpi"><b style="color:var(--pA)">${aLeft}</b><span>أولوية (أ)</span></div>
            <div class="kpi"><b>${fmtDur(plannedLeft)}</b><span>عمل مقدّر</span></div>
            <div class="kpi"><b>${next ? fmtMs(next.at) : '—'}</b><span>${next ? 'المنبه القادم' : 'لا منبهات'}</span></div>
          </div>
        </div>
        <div class="btns">
          <button class="btn pri" data-a="go" data-to="arrange">${ic('sparkles', 'sm')} رتّب يومي</button>
          ${h >= 16 ? `<button class="btn" data-a="go" data-to="arrange:${addDays(d, 1)}">${ic('calendar', 'sm')} خطّط للغد</button>` : `<button class="btn" data-a="go" data-to="focus">${ic('timer', 'sm')} جلسة تركيز</button>`}
        </div>
      </section>
      ${permBad ? `<div class="banner" data-a="go" data-to="settings">${ic('alert')}<div class="grow"><b>المنبهات تحتاج إذناً</b><span>بدون إذن الإشعارات والمنبهات الدقيقة قد لا يرن المنبه في وقته. اضغط للتفعيل.</span></div></div>` : ''}
      ${live}
      ${overdue.length ? `<div class="sec-t">${ic('alert', 'xs')} متأخرة <span class="n">${overdue.length}</span><span class="grow"></span><button class="link" data-a="moveOverdue">انقلها لليوم</button></div><div class="list">${overdue.map(t => taskRow(t, null, { showDate: true })).join('')}</div>` : ''}
      ${tl.length ? `<div class="sec-t">${ic('clock', 'xs')} الجدول الزمني <span class="n">${scheduled.length}</span></div><div class="tl">${tlHtml}</div>` : ''}
      ${unscheduled.length ? `<div class="sec-t">${ic('inbox', 'xs')} بلا وقت محدد <span class="n">${unscheduled.length}</span><span class="grow"></span><button class="link" data-a="go" data-to="arrange">${ic('sparkles', 'xs')} وزّعها</button></div><div class="list">${unscheduled.map(t => taskRow(t, d)).join('')}</div>` : ''}
      ${!total && !overdue.length ? empty('sparkles', 'يومك صفحة بيضاء', 'ابدأ بكتابة مهامك (جدول الأعمال)، ثم اضغط «رتّب يومي» ليضعها في الجدول الزمني ويضبط المنبهات.', `<div class="btns"><button class="btn pri" data-a="newTask">${ic('plus', 'sm')} أضف مهمة</button></div>`) : ''}
      <div class="card tip" data-a="tab" data-to="library"><div class="q1">”</div><div class="grow"><p>${esc(BOOK.tips[tipI])}</p><div class="small dim" style="margin-top:6px">من مبادئ ${BOOK.title} · ${BOOK.author}</div></div></div>`;
    return { title: 'وقتي', actions: `<button class="act" data-a="go" data-to="stats" aria-label="الإحصاءات">${ic('chart')}</button>`, body };
  };

  VIEWS.tasks = () => {
    const d = today(), q = U.q.trim();
    const segs = [['today', 'اليوم'], ['upcoming', 'القادمة'], ['inbox', 'بلا موعد'], ['habits', 'العادات'], ['done', 'المنجزة']];
    let html = '';
    const groupByPr = (arr, ds) => ['A', 'B', 'C', 'D'].map(p => { const g = arr.filter(t => t.pr === p); return g.length ? `<div class="sec-t">${prBadge(p)} ${PR[p].n} <span class="n">${g.length}</span></div><div class="list">${g.map(t => taskRow(t, ds, { showDate: true })).join('')}</div>` : ''; }).join('');
    if (q) {
      const res = S.tasks.filter(t => (t.title + ' ' + (t.notes || '')).toLowerCase().includes(q.toLowerCase()));
      html = res.length ? `<div class="list" style="margin-top:10px">${sortTasks(res).map(t => taskRow(t, t.days ? d : null, { showDate: true })).join('')}</div>` : empty('search', 'لا نتائج', 'جرّب كلمة أخرى.');
    } else if (U.tf === 'today') {
      const arr = S.tasks.filter(t => (!t.days && !t.done && t.date && t.date <= d) || (t.days && occursOn(t, d)) || (!t.days && t.done && t.date === d));
      html = arr.length ? groupByPr(sortTasks(arr), d) : empty('check', 'لا مهام لليوم', 'أضف مهمة بزر (+) أو انقل من «بلا موعد».');
    } else if (U.tf === 'upcoming') {
      const arr = S.tasks.filter(t => !t.days && !t.done && t.date && t.date > d).sort((a, b) => a.date.localeCompare(b.date) || PR_ORDER[a.pr] - PR_ORDER[b.pr]);
      const by = {}; arr.forEach(t => (by[t.date] = by[t.date] || []).push(t));
      html = arr.length ? Object.keys(by).map(ds => `<div class="sec-t">${ic('calendar', 'xs')} ${relDay(ds)} <span class="n">${by[ds].length}</span></div><div class="list">${by[ds].map(t => taskRow(t, ds)).join('')}</div>`).join('') : empty('calendar', 'لا مهام قادمة', 'المهام ذات التاريخ المستقبلي تظهر هنا.');
    } else if (U.tf === 'inbox') {
      const arr = sortTasks(S.tasks.filter(t => !t.days && !t.done && !t.date));
      html = arr.length ? `<div class="banner info">${ic('inbox')}<div class="grow"><b>صندوق الأفكار</b><span>اكتب كل ما يخطر لك فور وروده، ثم صنّفه. زر «رتّب يومي» يمكنه توزيع هذه المهام على يومك.</span></div></div>` + groupByPr(arr, null) : empty('inbox', 'صندوق فارغ', 'المهام بلا تاريخ تظهر هنا حتى تجدولها.');
    } else if (U.tf === 'habits') {
      const arr = S.tasks.filter(t => t.days).sort((a, b) => (hm2m(a.time) || 0) - (hm2m(b.time) || 0));
      html = arr.length ? `<div class="list" style="margin-top:10px">${arr.map(t => taskRow(t, occursOn(t, d) ? d : null)).join('')}</div>` : empty('repeat', 'لا عادات بعد', 'العادات مهام متكررة لها منبّه ثابت، مثل التخطيط المسائي. أضفها من الدروس أو بزر (+) مع اختيار التكرار.');
    } else {
      const arr = S.tasks.filter(t => !t.days && t.done).sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0)).slice(0, 150);
      html = arr.length ? `<div class="row" style="margin:8px 0"><span class="small muted grow">${arr.length} مهمة منجزة</span><button class="link" data-a="clearDone">${ic('trash', 'xs')} حذف المنجز الأقدم من 30 يوماً</button></div><div class="list">${arr.map(t => taskRow(t, null, { showDate: true })).join('')}</div>` : empty('check', 'لا شيء بعد', 'ما تنجزه يظهر هنا.');
    }
    const body = `
      <div class="row" style="position:relative;margin-top:2px"><input class="inp" type="search" placeholder="ابحث في المهام" value="${esc(U.q)}" data-in="q" style="padding-right:42px"><span style="position:absolute;right:13px;top:13px;color:var(--tx3)">${ic('search', 'sm')}</span></div>
      ${q ? '' : `<div class="chips scroll" style="margin-top:10px">${segs.map(s => `<button class="chip ${U.tf === s[0] ? 'on' : ''}" data-a="tf" data-v="${s[0]}">${s[1]}</button>`).join('')}</div>`}
      <div id="tasklist">${html}</div>`;
    return { title: 'جدول الأعمال', actions: `<button class="act" data-a="go" data-to="arrange" aria-label="ترتيب">${ic('sparkles')}</button>`, body };
  };

  VIEWS.plan = () => {
    const segs = [['matrix', 'الأولويات'], ['goals', 'الأهداف'], ['week', 'الأسبوع']];
    let html = '';
    if (U.seg === 'matrix') {
      const pool = S.tasks.filter(t => !t.days && !t.done);
      const q = p => { const arr = sortTasks(pool.filter(t => t.pr === p)); return `<div class="q ${p}"><div class="qh">${prBadge(p)}<b>${PR[p].n}</b><span class="small dim">${arr.length}</span></div><div class="qd">${PR[p].d}</div>${arr.slice(0, 5).map(t => `<div class="qi" data-a="editTask" data-id="${t.id}">${esc(t.title)}</div>`).join('')}${arr.length > 5 ? `<div class="tiny dim">+${arr.length - 5} أخرى</div>` : ''}<button class="qadd" data-a="newTask" data-pr="${p}">${ic('plus', 'xs')} إضافة</button></div>`; };
      const cnt = { A: 0, B: 0, C: 0, D: 0 }; pool.forEach(t => cnt[t.pr]++);
      const tot = pool.length || 1;
      const doneRecent = S.tasks.filter(t => !t.days && t.done && t.doneAt > Date.now() - 30 * 864e5);
      const bDone = doneRecent.filter(t => t.pr === 'B').length;
      const bPct = doneRecent.length ? Math.round(bDone / doneRecent.length * 100) : 0;
      let advice = 'أضف مهامك وصنّفها لتظهر صورة أولوياتك.';
      if (pool.length) {
        if (cnt.A / tot > .5) advice = 'أكثر مهامك في (أ): أنت تعيش في الأزمات. خصّص وقتاً يومياً لمهام (ب) الوقائية لتقل أزمات الغد.';
        else if (cnt.C / tot > .35) advice = 'نسبة (ج) مرتفعة: هذه أولويات الآخرين. جرّب التفويض وفن الاعتذار.';
        else if (cnt.D > 0) advice = `لديك ${cnt.D} مهام في (د). احذفها بشجاعة؛ فهي تسرق انتباهك.`;
        else advice = 'توزيع جيد. استمر في حماية وقت مهام (ب)؛ فهي منطقة الإنجاز الحقيقي.';
      }
      html = `<div class="mx">${q('A')}${q('B')}${q('C')}${q('D')}</div>
        <div class="card"><div class="h">${ic('bolt', 'sm')}<h3>قراءة المصفوفة</h3></div><p class="small muted" style="margin:0 0 10px">${advice}</p>
        <div class="hbar"><div class="l"><b>نسبة مهام (ب) من إنجازك آخر 30 يوماً</b><span>${bPct}%</span></div><div class="bar"><i style="width:${bPct}%;background:var(--pB)"></i></div></div>
        <button class="link" data-a="go" data-to="lesson:l8">اقرأ درس الأولويات ${ic('chevL', 'xs')}</button></div>`;
    } else if (U.seg === 'goals') {
      const gs = S.goals.slice().sort((a, b) => (a.done ? 1 : 0) - (b.done ? 1 : 0) || Object.keys(HORIZONS).indexOf(a.horizon) - Object.keys(HORIZONS).indexOf(b.horizon));
      html = `<button class="btn pri block" data-a="newGoal" style="margin:8px 0">${ic('flag', 'sm')} هدف جديد</button>` +
        (gs.length ? Object.keys(HORIZONS).map(hz => { const g = gs.filter(x => x.horizon === hz); return g.length ? `<div class="sec-t">${HORIZONS[hz]} <span class="n">${g.length}</span></div>` + g.map(goalCard).join('') : ''; }).join('')
          : empty('flag', 'ابدأ بالهدف', 'الأهداف تحدد ما المهم، والمهم يحدد كيف توزّع وقتك. أضف هدفاً ثم اربط به المهام.', `<div class="btns"><button class="btn" data-a="go" data-to="lesson:l6">${ic('book', 'sm')} درس الأهداف</button></div>`));
    } else {
      const d0 = today(); let days = '';
      for (let i = 0; i < 7; i++) {
        const ds = addDays(d0, i), items = sortTasks(dayItems(ds).concat(i === 0 ? [] : []));
        const r = computeArrange(ds, false);
        const planned = items.filter(t => !isDone(t, ds)).reduce((a, t) => a + (+t.dur || 0), 0);
        const cap = Math.max(1, r.freeMin + r.busy.filter(b => b.kind !== 'block').reduce((a, b) => a + (b.e - b.s), 0));
        const pct = Math.min(100, Math.round(planned / cap * 100));
        days += `<div class="card"><div class="h"><h3>${relDay(ds)}${i > 1 ? '' : ` <span class="small dim">${fmtDay(ds, { day: 'numeric', month: 'long' })}</span>`}</h3><button class="act" data-a="newTask" data-date="${ds}" aria-label="إضافة">${ic('plus', 'sm')}</button></div>
          <div class="load"><div class="bar"><i style="width:${pct}%;background:${pct > 85 ? 'var(--bad)' : pct > 60 ? 'var(--acc)' : 'var(--good)'}"></i></div><span class="tiny muted">${fmtDur(planned)} / ${fmtDur(cap)}</span></div>
          ${items.length ? `<div class="list">${items.map(t => taskRow(t, ds)).join('')}</div>` : '<div class="small dim">لا مهام</div>'}
          ${items.some(t => !t.time && !t.days) ? `<button class="link" style="margin-top:8px" data-a="go" data-to="arrange:${ds}">${ic('sparkles', 'xs')} رتّب هذا اليوم</button>` : ''}</div>`;
      }
      html = `<div class="banner info">${ic('calendar')}<div class="grow"><b>خطة الأسبوع أولاً</b><span>وزّع مهامك على الأسبوع، ثم رتّب كل يوم في مساء اليوم الذي قبله. الشريط يوضح امتلاء اليوم؛ اترك مساحة للطوارئ.</span></div></div>` + days;
    }
    return { title: 'الخطة', body: `<div class="seg">${segs.map(s => `<button class="${U.seg === s[0] ? 'on' : ''}" data-a="seg" data-v="${s[0]}">${s[1]}</button>`).join('')}</div>${html}` };
  };
  function goalStats(g) { const ts = S.tasks.filter(t => t.goalId === g.id && !t.days); const d = ts.filter(t => t.done).length; return { n: ts.length, d, pct: ts.length ? d / ts.length : 0 }; }
  function goalCard(g) {
    const st = goalStats(g), c = CATS[g.cat];
    return `<button class="goal" data-a="go" data-to="goal:${g.id}"><div class="row"><b class="grow">${g.done ? '✓ ' : ''}${esc(g.title)}</b>${g.due ? `<span class="tag">${ic('calendar', 'xs')}${relDay(g.due)}</span>` : ''}</div>
      <div class="load"><div class="bar"><i style="width:${Math.round(st.pct * 100)}%;background:${c ? c.c : 'var(--acc)'}"></i></div><span class="tiny muted">${st.d}/${st.n}</span></div>
      ${g.why ? `<div class="small muted">${esc(g.why)}</div>` : ''}</button>`;
  }

  VIEWS.goal = id => {
    const g = goalById(id); if (!g) return { title: 'الهدف', body: empty('flag', 'غير موجود', '') };
    const st = goalStats(g), ts = sortTasks(S.tasks.filter(t => t.goalId === g.id));
    const c = CATS[g.cat];
    return {
      title: 'الهدف', actions: `<button class="act" data-a="editGoal" data-id="${g.id}" aria-label="تعديل">${ic('edit')}</button>`,
      body: `<div class="hero"><div class="greet">${HORIZONS[g.horizon] || ''}${c ? ' · ' + c.n : ''}</div><div class="date">${esc(g.title)}</div>${g.due ? `<div class="hijri">الموعد: ${fmtDay(g.due, { day: 'numeric', month: 'long', year: 'numeric' })}</div>` : ''}
        <div class="stats"><div class="ring">${ring(st.pct, 86, 9, c ? c.c : 'var(--acc)')}<div class="v"><div><b>${Math.round(st.pct * 100)}%</b><br><span>${st.d}/${st.n}</span></div></div></div><div class="grow small muted">${g.why ? `<b style="color:var(--tx)">لماذا؟</b><br>${esc(g.why)}` : 'الهدف = مركز الخريطة الذهنية، والمهام المرتبطة = فروعها. أضف المهام التي توصلك إليه.'}</div></div>
        <div class="btns"><button class="btn pri" data-a="newTask" data-goal="${g.id}" data-cat="${g.cat || ''}">${ic('plus', 'sm')} مهمة لهذا الهدف</button><button class="btn" data-a="goalDone" data-id="${g.id}">${ic('check', 'sm')} ${g.done ? 'إعادة فتح' : 'تحقق'}</button></div></div>
        ${ts.length ? `<div class="list">${ts.map(t => taskRow(t, t.days ? today() : null, { showDate: true })).join('')}</div>` : empty('mindmap', 'لا مهام مرتبطة', 'قسّم الهدف إلى خطوات عملية تبدأ بفعل: اتصل، اكتب، اشترِ...')}`
    };
  };

  VIEWS.arrange = ds => {
    ds = ds || today();
    const r = computeArrange(ds, U.inclUndated);
    const loadPct = Math.round(r.load * 100);
    const rows = [];
    r.busy.forEach(b => rows.push({ s: b.s, html: `<div class="it"><div class="block">${ic(b.kind === 'block' ? 'clock' : b.kind === 'habit' ? 'repeat' : 'flag', 'sm')}<span class="grow">${esc(b.label)}</span><span>${fmtTime(m2hm(b.s))}${b.e > b.s ? ' – ' + fmtTime(m2hm(b.e)) : ''}</span></div></div>` }));
    r.placed.forEach(p => rows.push({ s: p.s, html: `<div class="it ${p.t.pr}"><div class="task ${p.t.pr}"><div class="tm">${fmtTime(m2hm(p.s))}<small>${fmtTime(m2hm(p.e))}</small></div><div class="grow"><div class="tt">${esc(p.t.title)}</div><div class="meta"><span>${prBadge(p.t.pr)}</span><span>${fmtDur(p.e - p.s)}</span>${p.t.date && p.t.date < ds ? '<span class="late">متأخرة</span>' : ''}${!p.t.date ? '<span>من صندوق الأفكار</span>' : ''}</div></div></div></div>` }));
    rows.sort((a, b) => a.s - b.s);
    const body = `
      <div class="seg">${[today(), addDays(today(), 1)].map((x, i) => `<button class="${ds === x ? 'on' : ''}" data-a="go" data-to="arrange:${x}" data-replace="1">${i ? 'الغد' : 'اليوم'}</button>`).join('')}</div>
      <div class="card"><div class="h">${ic('sparkles', 'sm')}<h3>${fmtDay(ds)}</h3></div>
        <div class="small muted">النافذة: ${fmtTime(m2hm(r.startM))} – ${fmtTime(m2hm(r.endM))} · فاصل ${S.settings.buffer} د بين المهام</div>
        <div class="load"><div class="bar"><i style="width:${Math.min(100, loadPct)}%;background:${loadPct > 85 ? 'var(--bad)' : loadPct > 65 ? 'var(--acc)' : 'var(--good)'}"></i></div><span class="tiny muted">${fmtDur(r.plannedMin)} من ${fmtDur(r.freeMin)} متاحة</span></div>
        ${loadPct > 85 ? '<div class="small" style="color:var(--bad)">اليوم مزدحم جداً: اترك وقتاً مرناً للطوارئ، وانقل بعض مهام (ج) أو فوّضها.</div>' : ''}
        ${sw(U.inclUndated, 'arrUnd', '', 'تضمين مهام «بلا موعد»', 'توزيع مهام صندوق الأفكار على الفراغات')}</div>
      ${rows.length ? `<div class="sec-t">المعاينة <span class="n">${r.placed.length} مهمة</span></div><div class="tl">${rows.map(x => x.html).join('')}</div>` : empty('inbox', 'لا شيء للترتيب', 'أضف مهام لهذا اليوم أو فعّل تضمين «بلا موعد».', `<div class="btns"><button class="btn" data-a="newTask" data-date="${ds}">${ic('plus', 'sm')} مهمة لهذا اليوم</button></div>`)}
      ${r.over.length ? `<div class="card" style="border-color:rgba(229,83,75,.4)"><div class="h">${ic('alert', 'sm')}<h3>لا تتسع (${r.over.length})</h3></div>${r.over.map(t => `<div class="small" style="padding:3px 0">${prBadge(t.pr)} ${esc(t.title)} · ${fmtDur(t.dur)}</div>`).join('')}<button class="btn sm" style="margin-top:8px" data-a="overToTomorrow" data-ds="${ds}">انقلها إلى اليوم التالي</button></div>` : ''}
      ${r.dropped.length ? `<div class="card"><div class="h">${prBadge('D')}<h3>مقترحة للحذف (${r.dropped.length})</h3></div><div class="small muted" style="margin-bottom:6px">مهام (د) لا تُجدول؛ احذفها أو أعد تصنيفها.</div>${r.dropped.map(t => `<div class="row small" style="padding:4px 0"><span class="grow">${esc(t.title)}</span><button class="link" data-a="editTask" data-id="${t.id}">تعديل</button><button class="link" style="color:var(--bad)" data-a="delTaskQuick" data-id="${t.id}">حذف</button></div>`).join('')}</div>` : ''}
      <details class="card"><summary class="small" style="font-weight:800">كيف رتّبتُ يومك؟</summary><ul class="small muted" style="padding-right:18px;margin:8px 0 0;line-height:1.9">
        <li>الفترات الثابتة والعادات والمواعيد الثابتة لا تتحرك.</li><li>الأولوية (أ) أولاً ثم (ب) ثم (ج)، والمتأخرة قبل غيرها.</li><li>المرتبطة بهدف تتقدم على غيرها في نفس الأولوية.</li><li>تجميع المهام المتشابهة (نفس المجال) متجاورة.</li><li>فاصل مرن بين المهام للطوارئ والمقاطعات.</li><li>مهام (د) لا تُجدول.</li></ul></details>`;
    return {
      title: 'رتّب يومي', fab: false, body: body + (r.placed.length ? `<div style="position:sticky;bottom:90px;margin-top:12px"><button class="btn pri block" style="height:54px;box-shadow:var(--shadow)" data-a="applyArr" data-ds="${ds}">${ic('alarm', 'sm')} اعتماد وضبط ${r.placed.length} منبّه</button></div>` : '')
    };
  };

  VIEWS.library = () => {
    const read = Object.keys(BOOK.lessons).filter(k => S.lessons[k] && S.lessons[k].read).length, tot = Object.keys(BOOK.lessons).length;
    const body = `<div class="hero"><div class="row"><div class="grow"><div class="greet">${BOOK.author}</div><div class="date">${BOOK.title}</div></div><div class="ring" style="width:70px;height:70px">${ring(read / tot, 70, 7)}<div class="v"><b style="font-size:15px">${read}/${tot}</b></div></div></div><p class="small muted" style="margin:10px 0 0">${BOOK.intro}</p></div>` +
      BOOK.parts.map((p, i) => `<div class="sec-t">الباب ${['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس'][i]}: ${p.title}</div>` + p.lessons.map(id => { const l = BOOK.lessons[id], rd = S.lessons[id] && S.lessons[id].read; return `<button class="lesson" style="width:100%;text-align:right" data-a="go" data-to="lesson:${id}"><div class="ic ${rd ? 'read' : ''}">${ic(rd ? 'check' : l.icon)}</div><div class="grow"><b>${l.title}</b><span>${l.sub}</span></div>${ic('chevL', 'sm')}</button>`; }).join('')).join('');
    return { title: 'المكتبة', body };
  };

  VIEWS.lesson = id => {
    const l = BOOK.lessons[id]; if (!l) return { title: '', body: '' };
    const st = S.lessons[id] || {};
    const ids = BOOK.parts.reduce((a, p) => a.concat(p.lessons), []), i = ids.indexOf(id), nx = ids[i + 1];
    const body = `<article class="art"><div class="ic">${ic(l.icon, 'lg')}</div><h2>${l.title}</h2><div class="sub">${l.sub}</div>
      ${l.body.map(p => `<p>${esc(p)}</p>`).join('')}
      ${l.quads ? `<div class="quads">${l.quads.map((q, k) => { const p = 'ABCD'[k]; return `<div style="border-color:var(--p${p})"><b>${prBadge(p)} ${PR[p].n}</b><span>${esc(q)}</span></div>`; }).join('')}</div>` : ''}
      ${l.body2 ? `<p>${esc(l.body2)}</p>` : ''}
      ${l.points.length ? `<div class="card flat"><h3>${ic('star', 'xs')} الخلاصة العملية</h3><ul>${l.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div>` : ''}
      ${l.apply.length ? `<div class="sec-t">${ic('bolt', 'xs')} طبّق الآن</div>${l.apply.map((a, j) => `<button class="applyb" data-a="apply" data-l="${id}" data-j="${j}">${ic(a.act.t === 'routine' || a.act.t === 'setting' ? 'alarm' : a.act.t === 'goal' ? 'flag' : a.act.t === 'task' ? 'plus' : 'chevL', 'sm')}<span class="grow">${a.label}</span></button>`).join('')}` : ''}
      <div class="fld" style="margin-top:20px"><label>${ic('note', 'xs')} ملاحظاتي واقتباساتي من الكتاب</label><textarea class="inp" rows="4" data-in="lnote" data-id="${id}" placeholder="اكتب ما استفدته أو انقل اقتباساً من نسختك...">${esc(st.notes || '')}</textarea></div>
      <div class="btns"><button class="btn ${st.read ? '' : 'pri'}" data-a="lread" data-id="${id}">${ic('check', 'sm')} ${st.read ? 'مقروء ✓' : 'أتممت الدرس'}</button>${nx ? `<button class="btn" data-a="go" data-to="lesson:${nx}" data-replace="1">التالي ${ic('chevL', 'sm')}</button>` : ''}</div></article>`;
    return { title: `الدرس ${i + 1}`, fab: false, body };
  };

  VIEWS.more = () => {
    const tools = [
      ['timelog', 'chart', '#4C8DF6', 'سجل الوقت', 'أين يذهب وقتك؟ تتبّع وتحليل أسبوعي'],
      ['focus', 'timer', '#E5534B', 'جلسة تركيز', 'عمل عميق بلا مقاطعات مع منبّه'],
      ['stats', 'bolt', '#3FB68B', 'الإحصاءات', 'الإنجاز والالتزام وسلسلة الأيام'],
      ['wasters', 'alert', '#F0883E', 'مضيعات الوقت', 'شخّص مضيعاتك واحصل على العلاج'],
      ['quiz', 'check', '#A371F7', 'اختبر نفسك', 'تقييم ذاتي لإدارتك لوقتك'],
      ['plan:goals', 'flag', '#E3AA3E', 'الأهداف', 'من رسالة الحياة إلى مهام الأسبوع'],
      ['settings', 'sliders', '#2DBBCB', 'الإعدادات', 'المنبهات، اليوم، الفترات، النسخ'],
      ['about', 'info', '#8B949E', 'حول التطبيق', 'المنهج والخصوصية والتقنية']
    ];
    return { title: 'المزيد', body: `<div class="tools">${tools.map(t => `<button class="tool" data-a="go" data-to="${t[0]}"><div class="ic" style="background:${t[2]}">${ic(t[1])}</div><b>${t[3]}</b><span>${t[4]}</span></button>`).join('')}</div>` };
  };

  VIEWS.timelog = () => {
    const tr = S.tracking, range = U.logRange;
    const from = range === 1 ? parseYmd(today()).getTime() : Date.now() - range * 864e5;
    const entries = S.log.filter(e => e.e > from).sort((a, b) => b.s - a.s);
    const sums = {}; let total = 0;
    entries.forEach(e => { const m = (Math.min(e.e, Date.now()) - Math.max(e.s, from)) / 60000; if (m > 0) { sums[e.cat] = (sums[e.cat] || 0) + m; total += m; } });
    const cats = Object.keys(sums).sort((a, b) => sums[b] - sums[a]);
    const waste = sums.waste || 0;
    let insight = 'ابدأ التسجيل لتظهر صورة وقتك.';
    if (total > 0) {
      const top = cats[0];
      insight = `أكثر وقتك في «${LOGCATS[top].n}» (${Math.round(sums[top] / total * 100)}%).` + (waste ? ` الوقت الضائع المسجل ${fmtHours(waste)}؛ راجع «مضيعات الوقت».` : '');
    }
    const body = `
      <div class="card">${tr ? `<div class="row"><span style="width:12px;height:12px;border-radius:50%;background:${LOGCATS[tr.cat].c}" class="pulse"></span><div class="grow"><b>الآن: ${LOGCATS[tr.cat].n}</b><div class="small muted">منذ ${fmtMs(tr.start)}</div></div><b class="big-n" style="font-size:24px;direction:ltr" data-tick="track">${hms(Date.now() - tr.start)}</b></div><div class="btns"><button class="btn pri" data-a="trackStop">${ic('stop', 'sm')} إيقاف وتسجيل</button><button class="btn" data-a="trackCancel">إلغاء</button></div>`
        : `<h3>ماذا تفعل الآن؟</h3><div class="small muted" style="margin-bottom:10px">اضغط على النشاط لبدء التتبّع؛ عند التبديل يُسجَّل السابق تلقائياً.</div><div class="chips">${Object.keys(LOGCATS).map(k => `<button class="chip" data-a="trackStart" data-c="${k}"><span class="dot" style="background:${LOGCATS[k].c}"></span>${LOGCATS[k].n}</button>`).join('')}</div>`}
        ${tr ? `<div class="sep"></div><div class="small muted" style="margin-bottom:8px">تبديل إلى:</div><div class="chips">${Object.keys(LOGCATS).filter(k => k !== tr.cat).map(k => `<button class="chip" data-a="trackStart" data-c="${k}"><span class="dot" style="background:${LOGCATS[k].c}"></span>${LOGCATS[k].n}</button>`).join('')}</div>` : ''}
        <button class="link" style="margin-top:12px" data-a="logAdd">${ic('plus', 'xs')} إضافة فترة يدوياً</button></div>
      <div class="seg">${[[1, 'اليوم'], [7, '7 أيام'], [30, '30 يوماً']].map(x => `<button class="${range === x[0] ? 'on' : ''}" data-a="logRange" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>
      <div class="card"><div class="h">${ic('chart', 'sm')}<h3>التحليل</h3><span class="small muted">${fmtHours(total)} مسجلة</span></div>
        ${range === 7 ? `<div class="small muted" style="margin-bottom:8px">من أصل 168 ساعة في الأسبوع سجّلت ${Math.round(total / 60)} ساعة (${Math.round(total / 60 / 168 * 100)}%).</div>` : ''}
        ${cats.map(k => `<div class="hbar"><div class="l"><b><span style="color:${LOGCATS[k].c}">●</span> ${LOGCATS[k].n}</b><span>${fmtHours(sums[k])} · ${Math.round(sums[k] / total * 100)}%</span></div><div class="bar"><i style="width:${sums[k] / total * 100}%;background:${LOGCATS[k].c}"></i></div></div>`).join('') || '<div class="small dim">لا بيانات في هذه الفترة.</div>'}
        <div class="sep"></div><div class="small">${ic('bolt', 'xs')} ${insight}</div></div>
      <div class="sec-t">السجلات <span class="n">${entries.length}</span></div>
      <div class="list">${entries.slice(0, 60).map(e => `<div class="task" style="--pc:${LOGCATS[e.cat] ? LOGCATS[e.cat].c : '#888'}" data-a="logEdit" data-id="${e.id}"><div class="grow"><div class="tt">${LOGCATS[e.cat] ? LOGCATS[e.cat].n : e.cat}${e.note ? ' · ' + esc(e.note) : ''}</div><div class="meta"><span>${relDay(ymd(new Date(e.s)))}</span><span>${fmtMs(e.s)} – ${fmtMs(e.e)}</span>${e.focus ? `<span>${ic('timer', 'xs')}تركيز</span>` : ''}</div></div><div class="tm">${fmtDur((e.e - e.s) / 60000)}</div></div>`).join('')}</div>`;
    return { title: 'سجل الوقت', fab: false, actions: `<button class="act" data-a="go" data-to="lesson:l4">${ic('book')}</button>`, body };
  };

  VIEWS.focus = () => {
    const f = S.focus, st = S.settings;
    const dur = U.fdur || st.focus;
    const todayFocus = S.log.filter(e => e.focus && ymd(new Date(e.s)) === today());
    const fm = todayFocus.reduce((a, e) => a + (e.e - e.s) / 60000, 0);
    let body;
    if (f) {
      const tot = f.dur * 60000, rem = f.paused ? f.remain : f.end - Date.now();
      const t = f.taskId && taskById(f.taskId);
      body = `<div class="focus-ring">${ring(1 - rem / tot, 250, 14, f.brk ? 'var(--good)' : 'var(--acc)')}<div class="v"><div><span>${f.brk ? 'استراحة' : 'تركيز'}${f.paused ? ' · متوقف' : ''}</span><b data-tick="focus">${mmss(rem)}</b><span>${t ? esc(t.title) : (f.brk ? 'تنفّس، تحرّك، اشرب ماء' : 'تركيز حر')}</span></div></div></div>
        <div class="small muted" style="text-align:center">${f.paused ? 'الجلسة متوقفة مؤقتاً' : 'سيرنّ المنبه عند الانتهاء ولو أغلقت التطبيق'}</div>
        <div class="btns"><button class="btn pri" data-a="${f.paused ? 'fResume' : 'fPause'}">${ic(f.paused ? 'play' : 'pause', 'sm')} ${f.paused ? 'استئناف' : 'إيقاف'}</button><button class="btn" data-a="fPlus">+5 د</button><button class="btn danger" data-a="fStop">${ic('stop', 'sm')} إنهاء</button></div>`;
    } else {
      const ts = sortTasks(S.tasks.filter(t => !isDone(t, today()) && (occursOn(t, today()) || (!t.days && !t.date) || (!t.days && t.date && t.date < today()))));
      body = `<div class="focus-ring">${ring(0, 250, 14)}<div class="v"><div><span>جاهز</span><b>${pad(dur)}:00</b><span>دقيقة تركيز</span></div></div></div>
        <div class="chips" style="justify-content:center">${[15, 25, 45, 60, 90].map(m => `<button class="chip ${dur === m ? 'on' : ''}" data-a="fdur" data-v="${m}">${m} د</button>`).join('')}</div>
        <div class="fld"><label>على أي مهمة ستركز؟</label><select class="inp" data-in="ftask">${opt('', U.ftask, 'تركيز حر')}${ts.map(t => opt(t.id, U.ftask, PR[t.pr].l + ' · ' + esc(t.title))).join('')}</select></div>
        <div class="btns"><button class="btn pri" data-a="fStart">${ic('play', 'sm')} ابدأ ${dur} دقيقة</button><button class="btn" data-a="fBreak">${ic('leaf', 'sm')} استراحة ${st.brk} د</button></div>`;
    }
    body += `<div class="card"><div class="row"><div class="grow"><b>تركيز اليوم</b><div class="small muted">${todayFocus.length} جلسة</div></div><b class="big-n">${fmtDur(fm)}</b></div><div class="sep"></div><div class="small muted">${ic('phone', 'xs')} أثناء الجلسة: أغلق التنبيهات، وأبعد الهاتف عن متناولك، ودوّن أي فكرة طارئة في «بلا موعد» وعد للعمل.</div></div>`;
    return { title: 'جلسة تركيز', fab: false, body };
  };

  VIEWS.stats = () => {
    const c = completions(), d0 = today();
    const days = []; for (let i = 6; i >= 0; i--) days.push(addDays(d0, -i));
    const mx = Math.max(1, ...days.map(d => c[d] || 0));
    let sched = 0, doneN = 0;
    days.forEach(d => { const it = dayItems(d); sched += it.length; doneN += it.filter(t => isDone(t, d)).length; });
    const rate = sched ? Math.round(doneN / sched * 100) : 0;
    const recent = S.tasks.filter(t => !t.days && t.done && t.doneAt > Date.now() - 30 * 864e5);
    const pc = { A: 0, B: 0, C: 0, D: 0 }; recent.forEach(t => pc[t.pr]++);
    const rt = recent.length || 1;
    const fMin = S.log.filter(e => e.focus && e.s > Date.now() - 7 * 864e5).reduce((a, e) => a + (e.e - e.s) / 60000, 0);
    let planDays = 0; for (let i = 0; i < 14; i++) if (S.arranged[addDays(d0, -i)]) planDays++;
    const lq = S.quiz[S.quiz.length - 1];
    const body = `
      <div class="two">
        <div class="card" style="margin:0"><div class="small muted">سلسلة الإنجاز</div><div class="big-n">${streak()} <span class="small">يوم</span></div><div class="tiny dim">أيام متتالية بإنجاز واحد على الأقل</div></div>
        <div class="card" style="margin:0"><div class="small muted">معدل الإنجاز (7 أيام)</div><div class="big-n">${rate}%</div><div class="tiny dim">${doneN} من ${sched} مجدولة</div></div>
        <div class="card" style="margin:0"><div class="small muted">التركيز العميق (7 أيام)</div><div class="big-n">${fmtHours(fMin)}</div><div class="tiny dim">من جلسات التركيز</div></div>
        <div class="card" style="margin:0"><div class="small muted">أيام التخطيط (14 يوماً)</div><div class="big-n">${planDays}<span class="small">/14</span></div><div class="tiny dim">مرات استخدام «رتّب يومي»</div></div>
      </div>
      <div class="card"><div class="h">${ic('chart', 'sm')}<h3>الإنجاز اليومي</h3></div><div class="vbars">${days.map(d => `<div class="c"><em>${c[d] || ''}</em><i class="${d === d0 ? 'today' : ''}" style="height:${(c[d] || 0) / mx * 100}%"></i><small>${DAYS1[parseYmd(d).getDay()]}</small></div>`).join('')}</div></div>
      <div class="card"><div class="h">${ic('grid', 'sm')}<h3>أين أنفقت إنجازك؟ (30 يوماً)</h3></div>
        ${['A', 'B', 'C', 'D'].map(p => `<div class="hbar"><div class="l"><b>${prBadge(p)} ${PR[p].n}</b><span>${pc[p]} · ${Math.round(pc[p] / rt * 100)}%</span></div><div class="bar"><i style="width:${pc[p] / rt * 100}%;background:var(--p${p})"></i></div></div>`).join('')}
        <div class="small muted" style="margin-top:8px">${recent.length ? (pc.B / rt >= .4 ? 'ممتاز: نسبة كبيرة من إنجازك في (ب)، وهي منطقة البناء والوقاية.' : 'حاول رفع نسبة (ب): خطط، تعلّم، ابنِ العلاقات، اعتنِ بصحتك قبل أن تصبح أزمات.') : 'أنجز بعض المهام لتظهر الصورة.'}</div></div>
      ${lq ? `<div class="card row" data-a="go" data-to="quiz"><div class="grow"><b>آخر تقييم ذاتي</b><div class="small muted">${relDay(lq.date)}</div></div><b class="big-n">${lq.score}%</b></div>` : ''}`;
    return { title: 'الإحصاءات', fab: false, body };
  };

  VIEWS.wasters = () => {
    const sel = new Set(S.wasters);
    const grp = type => BOOK.wasters.filter(w => w.type === type).map(w => `<button class="waster ${sel.has(w.id) ? 'on' : ''}" data-a="waster" data-id="${w.id}"><span class="cb">${ic('check', 'xs')}</span><span class="grow" style="font-weight:700;font-size:14px">${w.name}</span></button>`).join('');
    const chosen = BOOK.wasters.filter(w => sel.has(w.id));
    const body = `<div class="banner info">${ic('alert')}<div class="grow"><b>اعرف مضيعات وقتك</b><span>اختر ما ينطبق عليك بصدق، وستظهر خطة العلاج. ابدأ بأكبر ثلاثة.</span></div></div>
      <div class="sec-t">مضيعات داخلية (منك)</div>${grp('in')}
      <div class="sec-t">مضيعات خارجية (من المحيط)</div>${grp('out')}
      ${chosen.length ? `<div class="sec-t">${ic('bolt', 'xs')} خطة العلاج <span class="n">${chosen.length}</span></div>` + chosen.map(w => `<div class="card"><div class="h"><h3>${w.name}</h3><button class="link" data-a="go" data-to="lesson:${w.lesson}">الدرس ${ic('chevL', 'xs')}</button></div><ul class="small" style="padding-right:18px;margin:0;line-height:1.9">${w.fix.map(x => `<li>${x}</li>`).join('')}</ul><button class="btn sm" style="margin-top:8px" data-a="wasterTask" data-id="${w.id}">${ic('plus', 'xs')} حوّل العلاج إلى مهمة (ب)</button></div>`).join('') : ''}`;
    return { title: 'مضيعات الوقت', fab: false, body };
  };

  VIEWS.quiz = () => {
    const A = U.quiz, qs = BOOK.quiz, answered = Object.keys(A).length;
    const opts = [[2, 'دائماً'], [1, 'أحياناً'], [0, 'نادراً']];
    let res = '';
    if (answered === qs.length) {
      const sc = Math.round(Object.values(A).reduce((a, b) => a + b, 0) / (qs.length * 2) * 100);
      const lvl = sc >= 80 ? ['متميز', 'إدارتك لوقتك قوية؛ حافظ عليها بالمراجعة الأسبوعية.'] : sc >= 55 ? ['جيد', 'أساس جيد مع فرص واضحة للتحسين في النقاط أدناه.'] : sc >= 35 ? ['متوسط', 'وقتك يتسرب من عدة منافذ؛ ابدأ بعادة واحدة: التخطيط المسائي.'] : ['يحتاج إلى عمل', 'لا بأس، هذه نقطة البداية. طبّق الدروس المقترحة واحداً بعد الآخر.'];
      const weak = [...new Set(qs.map((q, i) => A[i] === 0 ? q.lesson : null).filter(Boolean))];
      res = `<div class="card" style="text-align:center"><div class="score">${sc}%</div><h3>${lvl[0]}</h3><p class="small muted" style="margin:0">${lvl[1]}</p>${weak.length ? `<div class="sep"></div><div class="small" style="text-align:right;font-weight:800;margin-bottom:6px">دروس مقترحة لك:</div>${weak.map(l => `<button class="applyb" data-a="go" data-to="lesson:${l}">${ic('book', 'sm')}<span class="grow">${BOOK.lessons[l].title}</span></button>`).join('')}` : ''}<div class="btns"><button class="btn pri" data-a="quizSave" data-s="${sc}">حفظ النتيجة</button><button class="btn" data-a="quizReset">إعادة</button></div></div>`;
    }
    const body = `<div class="small muted" style="margin:4px 0 8px">أجب بصدق عن كل عبارة (${answered}/${qs.length}). أعد الاختبار بعد شهر لترى تقدمك.</div>
      ${res}
      <div class="card">${qs.map((q, i) => `<div class="quiz-q"><p>${i + 1}. ${q.q}</p><div class="chips">${opts.map(o => `<button class="chip ${A[i] === o[0] ? 'on' : ''}" data-a="qa" data-i="${i}" data-v="${o[0]}">${o[1]}</button>`).join('')}</div></div>`).join('')}</div>
      ${S.quiz.length ? `<div class="sec-t">السجل</div><div class="card">${S.quiz.slice(-6).reverse().map(x => `<div class="row small" style="padding:4px 0"><span class="grow">${relDay(x.date)}</span><b>${x.score}%</b></div>`).join('')}</div>` : ''}`;
    return { title: 'اختبر نفسك', fab: false, body };
  };

  VIEWS.settings = () => {
    const st = S.settings, p = Bridge.perms();
    const permRow = (k, title, sub) => `<div class="perm"><div class="grow"><b style="font-size:14px">${title}</b><div class="small muted">${sub}</div></div>${p[k] ? '<span class="st ok">مفعّل ✓</span>' : `<button class="btn sm pri" data-a="perm" data-w="${k}">تفعيل</button>`}</div>`;
    const body = `
      ${Bridge.native ? `<div class="card"><div class="h">${ic('shield', 'sm')}<h3>أذونات المنبه</h3><button class="link" data-a="refresh">تحديث</button></div>
        ${permRow('notif', 'الإشعارات', 'لعرض التنبيهات والمنبهات')}
        ${permRow('exact', 'المنبهات الدقيقة', 'ليرن المنبه في الدقيقة نفسها')}
        ${permRow('fullscreen', 'شاشة المنبه الكاملة', 'لإظهار المنبه فوق شاشة القفل')}
        ${permRow('battery', 'استثناء توفير البطارية', 'يمنع النظام من تأخير المنبهات')}
        <div class="small dim" style="margin-top:8px">في بعض الهواتف (شاومي، هواوي، أوبو...) فعّل أيضاً «التشغيل التلقائي» للتطبيق من إعدادات الهاتف.</div>
        <button class="btn block" style="margin-top:10px" data-a="testAlarm">${ic('alarm', 'sm')} جرّب المنبه (بعد 5 ثوانٍ)</button></div>` : `<div class="banner info">${ic('info')}<div class="grow"><b>وضع المعاينة</b><span>أنت تشغّل الواجهة في متصفح؛ المنبهات الحقيقية تعمل في نسخة APK.</span></div></div>`}

      <div class="card"><div class="h">${ic('bell', 'sm')}<h3>التذكيرات الذكية</h3></div>
        ${sw(st.plan.on, 'sTog', 'plan', 'التخطيط المسائي', 'تذكير يومي لتخطيط الغد (مبدأ: ساعة تخطيط توفر ساعات)')}
        ${st.plan.on ? `<input class="inp" type="time" value="${st.plan.time}" data-in="sset" data-k="plan.time">` : ''}
        ${sw(st.morning.on, 'sTog', 'morning', 'انطلاقة الصباح', 'تذكير لترتيب اليوم وضبط المنبهات')}
        ${st.morning.on ? `<input class="inp" type="time" value="${st.morning.time}" data-in="sset" data-k="morning.time">` : ''}
        ${sw(st.weekly.on, 'sTog', 'weekly', 'المراجعة الأسبوعية', 'جلسة مراجعة وتخطيط للأسبوع القادم')}
        ${st.weekly.on ? `<div class="two"><select class="inp" data-in="sset" data-k="weekly.day" data-num>${WEEK_ORDER.map(i => opt(i, st.weekly.day, DAYS[i])).join('')}</select><input class="inp" type="time" value="${st.weekly.time}" data-in="sset" data-k="weekly.time"></div>` : ''}</div>

      <div class="card"><div class="h">${ic('alarm', 'sm')}<h3>المنبهات</h3></div>
        <div class="fld"><label>نوع التنبيه الافتراضي للمهام</label><div class="seg" style="margin:0">${[['alarm', 'منبّه برنين'], ['notify', 'إشعار هادئ']].map(x => `<button class="${st.mode === x[0] ? 'on' : ''}" data-a="sval" data-k="mode" data-v="${x[0]}">${x[1]}</button>`).join('')}</div></div>
        <div class="two"><div class="fld"><label>التذكير قبل الموعد</label><select class="inp" data-in="sset" data-k="lead" data-num>${[[0, 'عند الموعد'], [5, '5 دقائق'], [10, '10 دقائق'], [15, '15 دقيقة'], [30, '30 دقيقة']].map(x => opt(x[0], st.lead, x[1])).join('')}</select></div>
        <div class="fld"><label>مدة الغفوة</label><select class="inp" data-in="sset" data-k="snooze" data-num>${[5, 10, 15, 20, 30].map(x => opt(x, st.snooze, x + ' دقائق')).join('')}</select></div></div></div>

      <div class="card"><div class="h">${ic('clock', 'sm')}<h3>يومك</h3></div>
        <div class="two"><div class="fld"><label>بداية اليوم</label><input class="inp" type="time" value="${st.dayStart}" data-in="sset" data-k="dayStart"></div><div class="fld"><label>نهاية اليوم</label><input class="inp" type="time" value="${st.dayEnd}" data-in="sset" data-k="dayEnd"></div></div>
        <div class="two"><div class="fld"><label>فاصل مرن بين المهام</label><select class="inp" data-in="sset" data-k="buffer" data-num>${[0, 5, 10, 15, 20].map(x => opt(x, st.buffer, x + ' د')).join('')}</select></div>
        <div class="fld"><label>المدة الافتراضية</label><select class="inp" data-in="sset" data-k="dur" data-num>${[15, 20, 30, 45, 60].map(x => opt(x, st.dur, x + ' د')).join('')}</select></div></div>
        <div class="two"><div class="fld"><label>جلسة التركيز</label><select class="inp" data-in="sset" data-k="focus" data-num>${[15, 25, 30, 45, 50, 60, 90].map(x => opt(x, st.focus, x + ' د')).join('')}</select></div>
        <div class="fld"><label>الاستراحة</label><select class="inp" data-in="sset" data-k="brk" data-num>${[3, 5, 10, 15].map(x => opt(x, st.brk, x + ' د')).join('')}</select></div></div>
        ${sw(st.h24, 'sTogB', 'h24', 'نظام 24 ساعة', 'بدلاً من ص / م')}</div>

      <div class="card"><div class="h">${ic('calendar', 'sm')}<h3>الفترات الثابتة</h3><button class="link" data-a="blockAdd">${ic('plus', 'xs')} إضافة</button></div>
        <div class="small muted" style="margin-bottom:8px">أوقات محجوزة لا يضع فيها «رتّب يومي» مهاماً: الدوام، الصلوات، الغداء، وقت الأسرة...</div>
        ${(st.blocks || []).map(b => `<button class="perm" style="width:100%;text-align:right" data-a="blockEdit" data-id="${b.id}"><div class="grow"><b style="font-size:14px">${esc(b.name)}</b><div class="small muted">${fmtTime(b.start)} – ${fmtTime(b.end)} · ${daysLabel(b.days)}</div></div>${ic('edit', 'sm')}</button>`).join('') || '<div class="small dim">لا فترات بعد.</div>'}
        ${(st.blocks || []).length ? '' : `<button class="btn sm" style="margin-top:8px" data-a="blockPreset">${ic('moon', 'xs')} أضف أوقات الصلاة تقريبياً (قابلة للتعديل)</button>`}</div>

      <div class="card"><div class="h">${ic('sun', 'sm')}<h3>المظهر</h3></div><div class="seg" style="margin:0">${[['dark', 'داكن'], ['light', 'فاتح'], ['auto', 'تلقائي']].map(x => `<button class="${st.theme === x[0] ? 'on' : ''}" data-a="sval" data-k="theme" data-v="${x[0]}">${x[1]}</button>`).join('')}</div></div>

      <div class="card"><div class="h">${ic('folder', 'sm')}<h3>البيانات</h3></div>
        <div class="small muted" style="margin-bottom:8px">كل بياناتك محفوظة على هاتفك فقط، مع نسخة احتياطية يومية داخلية تلقائية. صدّر نسخة إلى ملف لنقلها لهاتف آخر.</div>
        <div class="btns" style="margin-top:0"><button class="btn" data-a="export">${ic('download', 'sm')} تصدير</button><button class="btn" data-a="import">${ic('upload', 'sm')} استيراد</button></div>
        <button class="btn danger block" style="margin-top:8px" data-a="reset">${ic('trash', 'sm')} مسح كل البيانات</button></div>`;
    return { title: 'الإعدادات', fab: false, body };
  };

  VIEWS.about = () => ({
    title: 'حول التطبيق', fab: false, body: `<div class="hero" style="text-align:center"><div class="art"><div class="ic" style="margin:6px auto 10px">${ic('hourglass', 'lg')}</div></div><div class="date">وقتي</div><div class="greet">إدارة الوقت على منهج كتاب «${BOOK.title}» — ${BOOK.author}</div><div class="tiny dim" style="margin-top:6px">الإصدار ${esc(Bridge.version())}</div></div>
      <div class="card"><h3>المنهج داخل التطبيق</h3><ul class="small" style="padding-right:18px;margin:0;line-height:2">
        <li><b>التشخيص:</b> سجل الوقت والتحليل الأسبوعي والاختبار الذاتي ومضيعات الوقت.</li>
        <li><b>الأهداف:</b> من رسالة الحياة إلى مهام الأسبوع، مع ربط المهام بالأهداف.</li>
        <li><b>الأولويات:</b> نظام أ ب ج د ومصفوفة المهم والعاجل.</li>
        <li><b>برمجة الوقت:</b> جدول الأعمال + الجدول الزمني + «رتّب يومي».</li>
        <li><b>التذكير:</b> منبهات دقيقة لكل مهمة، وتذكير التخطيط المسائي والمراجعة الأسبوعية.</li></ul></div>
      <div class="card"><h3>الخصوصية والتقنية</h3><ul class="small muted" style="padding-right:18px;margin:0;line-height:2">
        <li>لا يطلب التطبيق إذن الإنترنت أصلاً؛ يعمل دون اتصال بالكامل.</li>
        <li>البيانات في ذاكرة الهاتف الداخلية مع كتابة ذرّية ونسخ احتياطية يومية (آخر 7 أيام).</li>
        <li>المنبهات عبر AlarmManager الدقيق مع شاشة منبه كاملة وغفوة، وتُستعاد تلقائياً بعد إعادة تشغيل الهاتف أو تغيير الوقت.</li>
        <li>زرا «تم» و«غفوة» يعملان من الإشعار مباشرة دون فتح التطبيق.</li></ul></div>
      <div class="card small muted">الملخصات مكتوبة بصياغة مختصرة لأهم مبادئ الكتاب وسلسلته، وليست نص الكتاب، ولا تغني عن قراءته.</div>`
  });

  /* ================= المحرّرات ================= */
  function taskEditor(t, preset) {
    const isNew = !t, st = S.settings;
    const D = t ? clone(t) : Object.assign({ id: uid(), title: '', notes: '', pr: 'B', cat: 'personal', goalId: '', date: today(), time: '', dur: st.dur, fixed: false, remind: st.lead, mode: st.mode, days: 0, done: false, steps: [], created: Date.now() }, preset || {});
    D.steps = D.steps || [];
    openSheet({
      draft: D, kind: 'task',
      render: () => ({ title: isNew ? 'مهمة جديدة' : 'تعديل المهمة', body: taskForm(D), foot: `${isNew ? '' : `<button class="btn danger" style="flex:0 0 56px" data-a="delTask" data-id="${D.id}">${ic('trash', 'sm')}</button>`}<button class="btn pri" data-a="saveTask">${ic('check', 'sm')} حفظ</button>` }),
      onInput: k => { if (k === 'time') { if (!D._ft) { D.fixed = !!D.time; } paintSheet(); } },
      mount: root => { if (isNew && !D.title) setTimeout(() => { const el = root.querySelector('[data-f=title]'); if (el) el.focus(); }, 320); }
    });
  }
  function taskForm(D) {
    const imp = D.pr === 'A' || D.pr === 'B', urg = D.pr === 'A' || D.pr === 'C';
    const td = today();
    const rep = D.days === 0 ? 'none' : D.days === 127 ? 'daily' : D.days === WORK_DAYS ? 'work' : 'custom';
    return `
      <div class="fld" style="margin-top:4px"><input class="inp big" data-f="title" placeholder="ما المهمة؟ ابدأ بفعل: اتصل، اكتب..." value="${esc(D.title)}"></div>
      <div class="fld"><label>الأولوية</label>
        <div class="row small muted" style="margin-bottom:8px;gap:6px">صنّفها بسؤالين: <button class="chip ${imp ? 'on' : ''}" data-a="dq" data-k="imp">مهمة؟</button><button class="chip ${urg ? 'on' : ''}" data-a="dq" data-k="urg">عاجلة؟</button></div>
        <div class="prpick">${['A', 'B', 'C', 'D'].map(p => `<button class="${p} ${D.pr === p ? 'on' : ''}" data-a="dset" data-k="pr" data-v="${p}"><b>${prBadge(p)}${PR[p].n}</b><span>${PR[p].d}</span></button>`).join('')}</div></div>
      <div class="fld"><label>المجال</label><div class="chips">${Object.keys(CATS).map(k => `<button class="chip ${D.cat === k ? 'on' : ''}" data-a="dset" data-k="cat" data-v="${k}"><span class="dot" style="background:${CATS[k].c}"></span>${CATS[k].n}</button>`).join('')}</div></div>
      <div class="fld"><label>التكرار</label><div class="chips">${[['none', 'مرة واحدة'], ['daily', 'يومياً'], ['work', 'أيام العمل'], ['custom', 'أيام محددة']].map(x => `<button class="chip ${rep === x[0] ? 'on' : ''}" data-a="drep" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>
        ${D.days ? `<div style="margin-top:8px">${daysPicker(D.days, 'dday')}</div>` : ''}</div>
      ${D.days ? '' : `<div class="fld"><label>التاريخ</label><div class="chips" style="margin-bottom:8px">${[[td, 'اليوم'], [addDays(td, 1), 'غداً'], [addDays(td, 2), 'بعد غد'], ['', 'بلا موعد']].map(x => `<button class="chip ${D.date === x[0] || (!D.date && !x[0]) ? 'on' : ''}" data-a="dset" data-k="date" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>${D.date ? `<input class="inp" type="date" value="${D.date}" data-f="date">` : ''}</div>`}
      <div class="two"><div class="fld"><label>الوقت ${D.days ? '' : '(اختياري)'}</label><input class="inp" type="time" value="${D.time || ''}" data-f="time"></div>
        <div class="fld"><label>المدة المقدرة</label><select class="inp" data-f="dur" data-num>${[5, 10, 15, 20, 30, 45, 60, 90, 120, 180, 240].map(m => opt(m, D.dur, fmtDur(m))).join('')}</select></div></div>
      ${D.time ? `${D.days ? '' : sw(D.fixed, 'dtog', 'fixed', 'موعد ثابت', 'لا يحرّكه «رتّب يومي» (اجتماع، موعد طبيب...)')}
        <div class="two"><div class="fld"><label>التذكير</label><select class="inp" data-f="remind" data-num>${[[-1, 'بدون'], [0, 'عند الموعد'], [5, 'قبل 5 د'], [10, 'قبل 10 د'], [15, 'قبل 15 د'], [30, 'قبل 30 د'], [60, 'قبل ساعة'], [120, 'قبل ساعتين']].map(x => opt(x[0], D.remind, x[1])).join('')}</select></div>
        <div class="fld"><label>النوع</label><div class="seg" style="margin:0">${[['alarm', 'منبّه'], ['notify', 'إشعار']].map(x => `<button class="${D.mode === x[0] ? 'on' : ''}" data-a="dset" data-k="mode" data-v="${x[0]}">${x[1]}</button>`).join('')}</div></div></div>`
        : `<div class="small dim" style="margin-top:-4px">${ic('info', 'xs')} اترك الوقت فارغاً ليحدده «رتّب يومي» تلقائياً مع منبّه.</div>`}
      ${S.goals.length ? `<div class="fld"><label>يخدم هدف</label><select class="inp" data-f="goalId">${opt('', D.goalId, '— بلا هدف —')}${S.goals.filter(g => !g.done || g.id === D.goalId).map(g => opt(g.id, D.goalId, esc(g.title))).join('')}</select></div>` : ''}
      <div class="fld"><label>خطوات صغيرة (علاج التسويف)</label><div class="steps">${D.steps.map((s, i) => `<div class="st ${s.ok ? 'ok' : ''}"><button class="cb2" data-a="dstep" data-i="${i}">${ic('check', 'xs')}</button><span class="grow small">${esc(s.t)}</span><button class="act" style="width:30px;height:30px" data-a="dstepDel" data-i="${i}">${ic('x', 'xs')}</button></div>`).join('')}</div>
        <div class="row" style="margin-top:6px"><input class="inp" style="height:42px" data-f="_step" placeholder="أضف خطوة..." value="${esc(D._step || '')}"><button class="btn sm" data-a="dstepAdd">${ic('plus', 'xs')}</button></div></div>
      <div class="fld"><label>ملاحظات</label><textarea class="inp" rows="2" data-f="notes" placeholder="تفاصيل، أرقام، روابط...">${esc(D.notes || '')}</textarea></div>
      ${D.id && !D.days && taskById(D.id) ? `<div class="row" style="gap:8px">${D.pr === 'C' ? `<button class="btn sm" data-a="delegate">${ic('users', 'xs')} فوّضها (مهمة متابعة)</button>` : ''}<button class="btn sm" data-a="dfocus">${ic('timer', 'xs')} ركّز عليها الآن</button></div>` : ''}`;
  }

  function goalEditor(g) {
    const isNew = !g;
    const D = g ? clone(g) : { id: uid(), title: '', horizon: 'year', cat: 'personal', due: '', why: '', done: false, created: Date.now() };
    openSheet({
      draft: D, kind: 'goal',
      render: () => ({
        title: isNew ? 'هدف جديد' : 'تعديل الهدف',
        body: `<div class="fld" style="margin-top:4px"><input class="inp big" data-f="title" placeholder="ما الذي تريد تحقيقه؟" value="${esc(D.title)}"></div>
          <div class="fld"><label>المدى</label><div class="chips">${Object.keys(HORIZONS).map(k => `<button class="chip ${D.horizon === k ? 'on' : ''}" data-a="dset" data-k="horizon" data-v="${k}">${HORIZONS[k]}</button>`).join('')}</div></div>
          <div class="fld"><label>الدور / المجال</label><div class="chips">${Object.keys(CATS).map(k => `<button class="chip ${D.cat === k ? 'on' : ''}" data-a="dset" data-k="cat" data-v="${k}"><span class="dot" style="background:${CATS[k].c}"></span>${CATS[k].n}</button>`).join('')}</div></div>
          <div class="fld"><label>الموعد المستهدف</label><input class="inp" type="date" value="${D.due || ''}" data-f="due"></div>
          <div class="fld"><label>لماذا هذا الهدف؟ (الدافع)</label><textarea class="inp" rows="2" data-f="why" placeholder="الهدف بلا دافع ينطفئ سريعاً...">${esc(D.why || '')}</textarea></div>
          <div class="small dim">${ic('info', 'xs')} اجعل الهدف واضحاً وقابلاً للقياس ومحدداً بموعد، ثم قسّمه إلى مهام.</div>`,
        foot: `${isNew ? '' : `<button class="btn danger" style="flex:0 0 56px" data-a="delGoal" data-id="${D.id}">${ic('trash', 'sm')}</button>`}<button class="btn pri" data-a="saveGoal">${ic('check', 'sm')} حفظ</button>`
      }),
      mount: root => { if (isNew) setTimeout(() => { const el = root.querySelector('[data-f=title]'); if (el) el.focus(); }, 320); }
    });
  }

  function logEditor(e) {
    const isNew = !e, d = today();
    const D = e ? { id: e.id, cat: e.cat, date: ymd(new Date(e.s)), start: `${pad(new Date(e.s).getHours())}:${pad(new Date(e.s).getMinutes())}`, end: `${pad(new Date(e.e).getHours())}:${pad(new Date(e.e).getMinutes())}`, note: e.note || '', focus: e.focus }
      : { id: uid(), cat: 'work', date: d, start: m2hm(Math.max(0, nowMin() - 60)), end: m2hm(nowMin()), note: '' };
    openSheet({
      draft: D, kind: 'log',
      render: () => ({
        title: isNew ? 'إضافة فترة' : 'تعديل الفترة',
        body: `<div class="fld"><label>النشاط</label><div class="chips">${Object.keys(LOGCATS).map(k => `<button class="chip ${D.cat === k ? 'on' : ''}" data-a="dset" data-k="cat" data-v="${k}"><span class="dot" style="background:${LOGCATS[k].c}"></span>${LOGCATS[k].n}</button>`).join('')}</div></div>
          <div class="fld"><label>اليوم</label><input class="inp" type="date" value="${D.date}" data-f="date"></div>
          <div class="two"><div class="fld"><label>من</label><input class="inp" type="time" value="${D.start}" data-f="start"></div><div class="fld"><label>إلى</label><input class="inp" type="time" value="${D.end}" data-f="end"></div></div>
          <div class="fld"><label>ملاحظة</label><input class="inp" data-f="note" value="${esc(D.note)}" placeholder="اختياري"></div>`,
        foot: `${isNew ? '' : `<button class="btn danger" style="flex:0 0 56px" data-a="delLog" data-id="${D.id}">${ic('trash', 'sm')}</button>`}<button class="btn pri" data-a="saveLog">${ic('check', 'sm')} حفظ</button>`
      })
    });
  }

  function blockEditor(b) {
    const isNew = !b;
    const D = b ? clone(b) : { id: uid(), name: '', start: '08:00', end: '14:00', days: WORK_DAYS };
    openSheet({
      draft: D, kind: 'block',
      render: () => ({
        title: isNew ? 'فترة ثابتة' : 'تعديل الفترة',
        body: `<div class="fld"><label>الاسم</label><input class="inp" data-f="name" value="${esc(D.name)}" placeholder="الدوام، صلاة الظهر، الغداء..."></div>
          <div class="chips">${['الدوام', 'صلاة الفجر', 'صلاة الظهر', 'صلاة العصر', 'صلاة المغرب', 'صلاة العشاء', 'الغداء', 'وقت الأسرة', 'النوم'].map(n => `<button class="chip ${D.name === n ? 'on' : ''}" data-a="dset" data-k="name" data-v="${n}">${n}</button>`).join('')}</div>
          <div class="two" style="margin-top:8px"><div class="fld"><label>من</label><input class="inp" type="time" value="${D.start}" data-f="start"></div><div class="fld"><label>إلى</label><input class="inp" type="time" value="${D.end}" data-f="end"></div></div>
          <div class="fld"><label>الأيام</label>${daysPicker(D.days, 'dday')}</div>`,
        foot: `${isNew ? '' : `<button class="btn danger" style="flex:0 0 56px" data-a="delBlock" data-id="${D.id}">${ic('trash', 'sm')}</button>`}<button class="btn pri" data-a="saveBlock">${ic('check', 'sm')} حفظ</button>`
      })
    });
  }

  /* ================= التركيز والتتبع ================= */
  function startFocus(min, taskId, brk) {
    const now = Date.now();
    S.focus = { start: now, end: now + min * 60000, dur: min, taskId: taskId || '', brk: !!brk, paused: false, remain: 0 };
    commit();
    toast(brk ? `استراحة ${min} دقائق` : `بدأت جلسة ${min} دقيقة · سيرن المنبه عند الانتهاء`);
  }
  function finishFocus() {
    const f = S.focus; if (!f) return;
    S.focus = null;
    if (!f.brk) {
      const t = f.taskId && taskById(f.taskId);
      S.log.push({ id: uid(), cat: t ? t.cat : 'work', s: f.start, e: f.end, note: 'جلسة تركيز' + (t ? ': ' + t.title : ''), focus: true });
    }
    commit();
    Bridge.vibrate(300);
    if (f.brk) { toast('انتهت الاستراحة. عُد للعمل بنشاط!'); return; }
    const t = f.taskId && taskById(f.taskId);
    openSheet({
      render: () => ({
        title: 'أحسنت! انتهت الجلسة', body: `<div class="empty"><div class="ic">${ic('check', 'lg')}</div><b>${f.dur} دقيقة من التركيز العميق</b><div class="small">${t ? esc(t.title) : 'سُجّلت في سجل الوقت.'}</div></div>`,
        foot: `${t && !isDone(t, today()) ? `<button class="btn" data-a="fTaskDone" data-id="${t.id}">${ic('check', 'sm')} أنجزتها</button>` : ''}<button class="btn pri" data-a="fBreak">${ic('leaf', 'sm')} استراحة ${S.settings.brk} د</button>`
      })
    });
  }
  function trackStop(cancel) {
    const tr = S.tracking; if (!tr) return;
    S.tracking = null;
    if (!cancel && Date.now() - tr.start > 60000) S.log.push({ id: uid(), cat: tr.cat, s: tr.start, e: Date.now(), note: '' });
  }

  /* ================= الأحداث ================= */
  const ACT = {
    back: () => back(),
    tab: d => { U.tab = d.to; U.stack = []; render(); },
    go: d => { if (d.replace && U.stack.length) U.stack.pop(); if (d.to.indexOf('plan:') === 0) { U.seg = d.to.slice(5); go('plan'); return; } go(d.to); },
    closeSheet: () => closeSheet(),
    sheetOk: () => { if (SH && SH.ok) SH.ok(); },
    undo: () => { if (toastUndo) { const f = toastUndo; toastUndo = null; $('#toast').classList.remove('show'); f(); } },
    newTask: d => { const p = {}; if (d.pr) p.pr = d.pr; if (d.date) p.date = d.date; if (d.goal) p.goalId = d.goal; if (d.cat) p.cat = d.cat; if (U.tab === 'tasks' && !U.stack.length && U.tf === 'inbox' && !d.date) p.date = ''; taskEditor(null, p); },
    editTask: d => { const t = taskById(d.id); if (t) taskEditor(t); },
    toggle: d => toggleTask(d.id, d.date || today()),
    tf: d => { U.tf = d.v; render(); },
    seg: d => { U.seg = d.v; render(); },
    moveOverdue: () => { const td = today(); S.tasks.forEach(t => { if (!t.days && !t.done && t.date && t.date < td) { t.date = td; if (!t.fixed) t.time = ''; } }); commit(); toast('نُقلت المتأخرة إلى اليوم؛ رتّب يومك الآن'); },
    clearDone: () => confirmSheet('حذف المنجز القديم', 'سيُحذف ما أنجزته قبل أكثر من 30 يوماً (تبقى إحصاءاتك الحديثة).', 'حذف', () => { const lim = Date.now() - 30 * 864e5; S.tasks = S.tasks.filter(t => t.days || !t.done || (t.doneAt || 0) > lim); commit(); }, true),
    // محرر المهمة
    dset: d => { if (!SH) return; let v = d.v; if ('num' in d) v = Number(v); SH.draft[d.k] = v; paintSheet(); },
    dtog: d => { if (!SH) return; SH.draft[d.k] = !SH.draft[d.k]; if (d.k === 'fixed') SH.draft._ft = true; paintSheet(); },
    dq: d => { const D = SH.draft; let imp = D.pr === 'A' || D.pr === 'B', urg = D.pr === 'A' || D.pr === 'C'; if (d.k === 'imp') imp = !imp; else urg = !urg; D.pr = imp ? (urg ? 'A' : 'B') : (urg ? 'C' : 'D'); paintSheet(); },
    drep: d => { const D = SH.draft; const dow = parseYmd(D.date || today()).getDay(); D.days = d.v === 'none' ? 0 : d.v === 'daily' ? 127 : d.v === 'work' ? WORK_DAYS : (D.days && D.days !== 127 && D.days !== WORK_DAYS ? D.days : (1 << dow)); if (D.days && !D.time) D.time = m2hm(Math.min(23 * 60, Math.ceil((nowMin() + 30) / 15) * 15)); paintSheet(); },
    dday: d => { const D = SH.draft; const b = 1 << Number(d.b); const nv = D.days ^ b; if (nv) D.days = nv; paintSheet(); },
    dstep: d => { const s = SH.draft.steps[+d.i]; s.ok = !s.ok; paintSheet(); },
    dstepDel: d => { SH.draft.steps.splice(+d.i, 1); paintSheet(); },
    dstepAdd: () => { const D = SH.draft; const v = (D._step || '').trim(); if (!v) return; D.steps.push({ t: v, ok: false }); D._step = ''; paintSheet(); const el = $('#sheets [data-f=_step]'); if (el) el.focus(); },
    saveTask: () => {
      const D = SH.draft; D.title = (D.title || '').trim();
      if (!D.title) { toast('اكتب عنوان المهمة'); return; }
      if ((D._step || '').trim()) D.steps.push({ t: D._step.trim(), ok: false });
      delete D._step; delete D._ft;
      if (D.days) { D.date = null; if (!D.time) { toast('العادة المتكررة تحتاج وقتاً'); return; } }
      if (!D.date) D.date = null;
      if (!D.time) D.time = '';
      const i = S.tasks.findIndex(t => t.id === D.id);
      if (i >= 0) S.tasks[i] = D; else S.tasks.push(D);
      closeSheet(); commit();
      toast(D.time && D.remind >= 0 && (D.days || D.date) ? 'حُفظت وضُبط التذكير ' + fmtTime(D.time) : 'حُفظت المهمة');
    },
    delTask: d => { const i = S.tasks.findIndex(t => t.id === d.id); if (i < 0) return; const [t] = S.tasks.splice(i, 1); closeSheet(); commit(); toast('حُذفت المهمة', () => { S.tasks.splice(i, 0, t); commit(); }); },
    delTaskQuick: d => ACT.delTask(d),
    delegate: () => { const D = SH.draft; closeSheet(); taskEditor(null, { title: 'متابعة: ' + D.title, pr: 'C', cat: D.cat, date: addDays(today(), 2), dur: 10 }); toast('حدد من فوّضت إليه في الملاحظات'); },
    dfocus: () => { const D = SH.draft; closeSheet(); U.ftask = D.id; go('focus'); },
    // الأهداف
    newGoal: () => goalEditor(null),
    editGoal: d => goalEditor(goalById(d.id)),
    saveGoal: () => { const D = SH.draft; D.title = (D.title || '').trim(); if (!D.title) { toast('اكتب الهدف'); return; } const i = S.goals.findIndex(g => g.id === D.id); if (i >= 0) S.goals[i] = D; else S.goals.push(D); closeSheet(); commit(); toast('حُفظ الهدف'); },
    delGoal: d => { closeSheet(); confirmSheet('حذف الهدف', 'سيُحذف الهدف وتبقى مهامه بلا ارتباط.', 'حذف', () => { S.goals = S.goals.filter(g => g.id !== d.id); S.tasks.forEach(t => { if (t.goalId === d.id) t.goalId = ''; }); if (U.stack.length && curPage().indexOf('goal:') === 0) U.stack.pop(); commit(); }, true); },
    goalDone: d => { const g = goalById(d.id); if (!g) return; g.done = !g.done; if (g.done) { Bridge.vibrate(60); toast('مبارك! تحقق الهدف 🎉'); } commit(); },
    // الترتيب
    arrUnd: () => { U.inclUndated = !U.inclUndated; render(); },
    applyArr: d => applyArrange(computeArrange(d.ds, U.inclUndated)),
    overToTomorrow: d => { const r = computeArrange(d.ds, U.inclUndated); const nd = addDays(d.ds, 1); r.over.forEach(t => { t.date = nd; t.time = ''; }); commit(); toast(`نُقلت ${r.over.length} مهام إلى ${relDay(nd)}`); },
    // المكتبة
    lread: d => { S.lessons[d.id] = S.lessons[d.id] || {}; S.lessons[d.id].read = !S.lessons[d.id].read; commit(); },
    apply: d => {
      const a = BOOK.lessons[d.l].apply[+d.j].act;
      if (a.t === 'go') go(a.to);
      else if (a.t === 'goal') goalEditor(null);
      else if (a.t === 'task') taskEditor(null, { title: a.title || '', pr: a.pr || 'B', cat: a.cat || 'personal' });
      else if (a.t === 'setting') {
        const cfg = S.settings[a.k]; cfg.on = true; commit(true);
        toast(`فُعّل التذكير: ${a.k === 'plan' ? 'التخطيط المسائي' : 'المراجعة الأسبوعية'} ${fmtTime(cfg.time)} (عدّله من الإعدادات)`);
      }
      else if (a.t === 'routine') {
        if (S.tasks.some(t => t.days && t.title === a.title)) { toast('هذه العادة مضافة مسبقاً'); return; }
        S.tasks.push({ id: uid(), title: a.title, notes: '', pr: 'B', cat: a.cat || 'personal', goalId: '', date: null, time: a.time, dur: 15, fixed: true, remind: 0, mode: a.mode || 'notify', days: a.days, done: false, doneDates: {}, steps: [], created: Date.now() });
        commit(true); toast(`أُضيفت «${a.title}» إلى عاداتك مع منبّه ${fmtTime(a.time)}`);
      }
    },
    // سجل الوقت
    trackStart: d => { trackStop(); S.tracking = { cat: d.c, start: Date.now() }; commit(); },
    trackStop: () => { trackStop(); commit(); toast('سُجّلت الفترة'); },
    trackCancel: () => { trackStop(true); commit(); },
    logRange: d => { U.logRange = +d.v; render(); },
    logAdd: () => logEditor(null),
    logEdit: d => { const e = S.log.find(x => x.id === d.id); if (e) logEditor(e); },
    saveLog: () => {
      const D = SH.draft; const s = atMs(D.date, D.start); let e = atMs(D.date, D.end); if (e <= s) e += 864e5;
      const entry = { id: D.id, cat: D.cat, s, e, note: (D.note || '').trim() }; if (D.focus) entry.focus = true;
      const i = S.log.findIndex(x => x.id === D.id); if (i >= 0) S.log[i] = entry; else S.log.push(entry);
      closeSheet(); commit();
    },
    delLog: d => { S.log = S.log.filter(x => x.id !== d.id); closeSheet(); commit(); },
    // التركيز
    fdur: d => { U.fdur = +d.v; render(); },
    fStart: () => startFocus(U.fdur || S.settings.focus, U.ftask, false),
    fBreak: () => { closeSheet(); startFocus(S.settings.brk, '', true); if (curPage() !== 'focus') go('focus'); },
    fPause: () => { const f = S.focus; f.remain = f.end - Date.now(); f.paused = true; commit(); },
    fResume: () => { const f = S.focus; f.end = Date.now() + f.remain; f.paused = false; commit(); },
    fPlus: () => { const f = S.focus; if (f.paused) f.remain += 300000; else f.end += 300000; f.dur += 5; commit(); },
    fStop: () => confirmSheet('إنهاء الجلسة؟', 'سيُسجَّل الوقت الذي قضيته حتى الآن.', 'إنهاء', () => { const f = S.focus; if (!f) return; const spent = f.paused ? (f.dur * 60000 - f.remain) : (Date.now() - f.start); if (!f.brk && spent > 60000) { const t = f.taskId && taskById(f.taskId); S.log.push({ id: uid(), cat: t ? t.cat : 'work', s: f.start, e: f.start + spent, note: 'جلسة تركيز' + (t ? ': ' + t.title : ''), focus: true }); } S.focus = null; commit(); }),
    fTaskDone: d => { closeSheet(); toggleTask(d.id, today()); },
    // المضيعات والاختبار
    waster: d => { const i = S.wasters.indexOf(d.id); if (i >= 0) S.wasters.splice(i, 1); else S.wasters.push(d.id); commit(); },
    wasterTask: d => { const w = BOOK.wasters.find(x => x.id === d.id); taskEditor(null, { title: 'علاج: ' + w.name, pr: 'B', cat: 'personal', notes: w.fix.join('\n'), date: '', steps: w.fix.map(t => ({ t, ok: false })) }); },
    qa: d => { U.quiz[+d.i] = +d.v; render(); },
    quizSave: d => { S.quiz.push({ date: today(), score: +d.s }); U.quiz = {}; commit(); toast('حُفظت النتيجة'); window.scrollTo(0, 0); },
    quizReset: () => { U.quiz = {}; render(); window.scrollTo(0, 0); },
    // الإعدادات
    sTog: d => { S.settings[d.k].on = !S.settings[d.k].on; commit(); },
    sTogB: d => { S.settings[d.k] = !S.settings[d.k]; commit(); },
    sval: d => { S.settings[d.k] = d.v; commit(); },
    perm: d => Bridge.ask(d.w),
    refresh: () => render(),
    testAlarm: () => { Bridge.testAlarm(); toast('سيرن المنبه بعد 5 ثوانٍ؛ أغلق الشاشة للتجربة'); },
    blockAdd: () => blockEditor(null),
    blockEdit: d => blockEditor((S.settings.blocks || []).find(b => b.id === d.id)),
    saveBlock: () => { const D = SH.draft; D.name = (D.name || '').trim(); if (!D.name) { toast('اكتب اسم الفترة'); return; } const bl = S.settings.blocks = S.settings.blocks || []; const i = bl.findIndex(b => b.id === D.id); if (i >= 0) bl[i] = D; else bl.push(D); closeSheet(); commit(); },
    delBlock: d => { S.settings.blocks = S.settings.blocks.filter(b => b.id !== d.id); closeSheet(); commit(); },
    blockPreset: () => {
      const P = [['صلاة الفجر', '04:30', '05:00'], ['صلاة الظهر', '12:00', '12:30'], ['صلاة العصر', '15:20', '15:45'], ['صلاة المغرب', '17:45', '18:10'], ['صلاة العشاء', '19:00', '19:25']];
      S.settings.blocks = (S.settings.blocks || []).concat(P.map(p => ({ id: uid(), name: p[0], start: p[1], end: p[2], days: 127 })));
      commit(); toast('أضيفت أوقات تقريبية؛ عدّلها حسب مدينتك');
    },
    export: () => Bridge.exportData(JSON.stringify(S, null, 1), `waqti-backup-${today()}.json`),
    import: () => Bridge.importData(),
    reset: () => confirmSheet('مسح كل البيانات؟', 'ستُحذف المهام والأهداف والسجلات والإعدادات نهائياً. يُنصح بالتصدير أولاً.', 'مسح نهائي', () => { S = fresh(); S.onboarded = true; commit(); toast('تم المسح'); }, true),
    // البداية
    onbStart: () => { S.onboarded = true; commit(true); closeSheet(); Bridge.ask('notif'); setTimeout(() => { const p = Bridge.perms(); if (Bridge.native && !p.exact) Bridge.ask('exact'); }, 1500); render(); }
  };

  document.addEventListener('click', e => {
    const el = e.target.closest('[data-a]'); if (!el) return;
    const fn = ACT[el.dataset.a]; if (!fn) return;
    e.preventDefault(); e.stopPropagation();
    fn(el.dataset, el, e);
  });
  const INPUT = {
    q: v => { U.q = v; const pos = document.activeElement && document.activeElement.selectionStart; render(); const el = $('[data-in=q]'); if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch (e) { } } },
    lnote: (v, el) => { const id = el.dataset.id; S.lessons[id] = S.lessons[id] || {}; S.lessons[id].notes = v; persistSoon(); },
    ftask: v => { U.ftask = v; },
    sset: (v, el) => {
      const path = el.dataset.k.split('.'); let o = S.settings; for (let i = 0; i < path.length - 1; i++) o = o[path[i]];
      o[path[path.length - 1]] = 'num' in el.dataset ? Number(v) : v; commit(true);
    }
  };
  function onField(e) {
    const el = e.target;
    if (el.dataset.f && SH && SH.draft) {
      SH.draft[el.dataset.f] = ('num' in el.dataset) ? Number(el.value) : el.value;
      if (SH.onInput && e.type === 'change') SH.onInput(el.dataset.f);
    } else if (el.dataset.in && INPUT[el.dataset.in]) {
      if (el.dataset.in === 'q' && e.type === 'change') return;
      if (el.dataset.in === 'sset' && e.type === 'input' && el.tagName !== 'SELECT' && el.type !== 'time') return;
      INPUT[el.dataset.in](el.value, el);
    }
  }
  document.addEventListener('input', onField);
  document.addEventListener('change', onField);
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset && e.target.dataset.f === '_step') { e.preventDefault(); ACT.dstepAdd(); } });

  /* ================= أحداث أندرويد ================= */
  function consumeNative() {
    const acts = Bridge.actions(); let n = 0;
    for (const a of acts) {
      if (a.type === 'done' && a.key && a.key.indexOf('t:') === 0) {
        const t = taskById(a.key.slice(2)); if (!t) continue;
        if (t.days) { const occ = new Date((a.at || Date.now()) + (t.remind || 0) * 60000); t.doneDates = t.doneDates || {}; t.doneDates[ymd(occ)] = a.time || Date.now(); }
        else { t.done = true; t.doneAt = a.time || Date.now(); }
        n++;
      }
    }
    if (n) { persist(); toast(`سُجّل ${n} إنجاز من التنبيه ✓`); }
    return n;
  }
  function routeTo(r) {
    closeSheet();
    U.tab = 'home'; U.stack = [];
    if (r === 'arrange') U.stack = ['arrange:' + today()];
    else if (r === 'plan-tomorrow') U.stack = ['arrange:' + addDays(today(), 1)];
    else if (r === 'focus') U.stack = ['focus'];
    else if (r && r !== 'home' && VIEWS[r]) U.stack = [r];
    render();
  }
  window.onNativeEvent = function (ev) {
    if (typeof ev === 'string') { try { ev = JSON.parse(ev); } catch (e) { return; } }
    if (!ev) return;
    switch (ev.type) {
      case 'resume': consumeNative(); if (S.focus && !S.focus.paused && Date.now() >= S.focus.end) finishFocus(); syncAlarms(); if (!SH) render(); break;
      case 'route': routeTo(ev.route); break;
      case 'export': toast(ev.ok ? 'حُفظت النسخة الاحتياطية' : 'لم يتم الحفظ'); break;
      case 'perm': render(); break;
      case 'import': {
        let data = null; try { data = JSON.parse(ev.data); } catch (e) { }
        if (!data || !Array.isArray(data.tasks) || !data.settings) { toast('الملف غير صالح'); return; }
        confirmSheet('استيراد النسخة؟', `تحتوي على ${data.tasks.length} مهمة و${(data.goals || []).length} هدف. ستحل محل بياناتك الحالية.`, 'استيراد', () => { const f = fresh(); for (const k in f) if (data[k] === undefined) data[k] = f[k]; data.settings = Object.assign(clone(DEF_SETTINGS), data.settings); S = data; commit(); toast('تم الاستيراد'); });
        break;
      }
    }
  };

  /* ================= المؤقت ================= */
  let tickN = 0;
  setInterval(() => {
    tickN++;
    const now = Date.now();
    if (S.focus && !S.focus.paused && now >= S.focus.end) { finishFocus(); return; }
    document.querySelectorAll('[data-tick]').forEach(el => {
      const k = el.dataset.tick;
      if (k === 'focus' && S.focus) el.textContent = mmss(S.focus.paused ? S.focus.remain : S.focus.end - now);
      else if (k === 'track' && S.tracking) el.textContent = hms(now - S.tracking.start);
    });
    if (S.focus && !S.focus.paused && curPage() === 'focus') {
      const r = document.querySelector('.focus-ring [data-ring]');
      if (r) { const c = +r.dataset.ring, tot = S.focus.dur * 60000; r.style.strokeDashoffset = c * ((S.focus.end - now) / tot); }
    }
    if (tickN % 60 === 0 && !SH && !document.activeElement.matches('input,textarea,select') && (curPage() === 'home' || curPage().indexOf('arrange') === 0)) render();
  }, 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !Bridge.native) { syncAlarms(); if (!SH) render(); } });

  /* ================= البدء ================= */
  render();
  syncAlarms();
  if (Bridge.native) consumeNative() && render();
  if (!S.onboarded) {
    openSheet({
      render: () => ({
        title: 'مرحباً بك في «وقتي»',
        body: `<div class="art"><div class="ic">${ic('hourglass', 'lg')}</div></div><p class="muted" style="margin:0 0 10px;line-height:1.9">تطبيق يحوّل مبادئ كتاب «${BOOK.title}» لـ${BOOK.author} إلى نظام يومي عملي، ويعمل بالكامل دون إنترنت.</p>
          <div class="list small">
            <div class="row">${ic('book', 'sm')}<span class="grow"><b>19 درساً</b> مختصراً مع تطبيق عملي لكل درس</span></div>
            <div class="row">${ic('grid', 'sm')}<span class="grow"><b>أولويات أ ب ج د</b> ومصفوفة المهم والعاجل</span></div>
            <div class="row">${ic('sparkles', 'sm')}<span class="grow"><b>رتّب يومي:</b> يوزّع مهامك على الساعات تلقائياً</span></div>
            <div class="row">${ic('alarm', 'sm')}<span class="grow"><b>منبّه لكل مهمة</b> يرن ولو كان التطبيق مغلقاً</span></div>
            <div class="row">${ic('chart', 'sm')}<span class="grow"><b>سجل الوقت</b> لتعرف أين يذهب وقتك</span></div>
          </div><div class="small dim" style="margin-top:12px">سنطلب إذن الإشعارات والمنبهات الدقيقة لتعمل التذكيرات في وقتها.</div>`,
        foot: `<button class="btn pri" data-a="onbStart">ابدأ الآن</button>`
      })
    });
  }
})();
