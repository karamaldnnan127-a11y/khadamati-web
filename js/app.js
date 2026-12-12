/* النشمي للخدمات — تطبيق مكتب خدمات حكومية وغير حكومية */
(function () {
  'use strict';

  /* ========== أدوات ========== */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LOGO = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" aria-hidden="true"><defs><pattern id="lgbg" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(45 256 256)"><path d="M0 14h28M14 0v28" stroke="#fff" stroke-opacity="0.065" stroke-width="3"/><rect x="10" y="10" width="8" height="8" fill="#fff" fill-opacity="0.104"/></pattern></defs><rect width="512" height="512" rx="112" fill="#9E1B22"/><rect width="512" height="512" rx="112" fill="url(#lgbg)"/><circle cx="256" cy="256" r="186" fill="none" stroke="#FFFFFF" stroke-width="10.2"/><circle cx="256" cy="256" r="163.7" fill="none" stroke="#FFFFFF" stroke-width="3.3" stroke-opacity=".75"/><g transform="translate(164.14 307.52) scale(0.3994 -0.3994)" fill="#FFFFFF"><path d="M223 -204Q186 -204 150.5 -191.5Q115 -179 86.5 -153.5Q58 -128 41.5 -90.0Q25 -52 25 0Q25 44 43.5 84.0Q62 124 91.0 155.5Q120 187 151 207Q153 188 148.0 169.5Q143 151 131 135Q142 130 149.5 115.0Q157 100 160.0 84.0Q163 68 160 58Q150 66 140.0 70.0Q130 74 120 74Q98 74 82.0 52.5Q66 31 66 0Q66 -44 83.0 -73.5Q100 -103 127.0 -117.0Q154 -131 184 -131Q216 -131 245.0 -115.5Q274 -100 292.5 -69.5Q311 -39 311 6Q311 28 304.5 49.5Q298 71 288.5 91.0Q279 111 269 126L337 262Q375 216 405.0 154.5Q435 93 435 5Q435 -63 404.0 -110.0Q373 -157 324.5 -180.5Q276 -204 223 -204Z"/><path d="M230.0,450.0 L213.5,400.2 L164.3,418.4 L193.0,374.5 L148.1,347.3 L200.3,342.3 L193.6,290.3 L230.0,328.0 L266.4,290.3 L259.7,342.3 L311.9,347.3 L267.0,374.5 L295.7,418.4 L246.5,400.2Z"/></g></svg>';
  const logoSvg = () => { const k = Math.random().toString(36).slice(2, 7); return LOGO.replace(/lgbg/g, 'lgbg' + k).replace(/lggd/g, 'lggd' + k); };
  const ic = (n, cls) => '<svg class="i ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + ((window.ICONS || {})[n] || '') + '</svg>';
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const num = (v) => { const n = parseFloat(String(v == null ? '' : v).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(',', '.')); return isFinite(n) ? n : 0; };
  const r3 = (n) => Math.round((+n || 0) * 1000) / 1000;
  const money = (n) => r3(n).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 3 });
  const CUR = 'د.أ';
  const mny = (n) => '<span class="num">' + money(n) + '</span> ' + CUR;
  const pad2 = (n) => String(n).padStart(2, '0');
  function mkFmt(opts) { try { return new Intl.DateTimeFormat('ar-JO-u-nu-latn', opts); } catch (e) { return new Intl.DateTimeFormat('ar', opts); } }
  const F_DATE = mkFmt({ day: 'numeric', month: 'long', year: 'numeric' });
  const F_DAY = mkFmt({ weekday: 'long', day: 'numeric', month: 'long' });
  const F_TIME = mkFmt({ hour: 'numeric', minute: '2-digit' });
  const F_SHORT = mkFmt({ day: 'numeric', month: 'short' });
  const fDate = (d) => d ? F_DATE.format(new Date(d)) : '';
  const fDay = (d) => d ? F_DAY.format(new Date(d)) : '';
  const fTime = (d) => d ? F_TIME.format(new Date(d)) : '';
  const fShort = (d) => d ? F_SHORT.format(new Date(d)) : '';
  const sod = (d) => { const x = new Date(d || Date.now()); x.setHours(0, 0, 0, 0); return x.getTime(); };
  const localInput = (iso) => { if (!iso) return ''; const d = new Date(iso); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + 'T' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()); };
  const dateInput = (iso) => iso ? localInput(iso).slice(0, 10) : '';
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
  function waNumber(p) {
    let d = String(p || '').replace(/[٠-٩]/g, (x) => '٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/\D/g, '');
    if (d.startsWith('00')) d = d.slice(2);
    if (d.length === 10 && d.startsWith('07')) d = '962' + d.slice(1);
    else if (d.length === 9 && d.startsWith('7')) d = '962' + d;
    return d;
  }

  /* ========== التخزين ========== */
  const KEY = 'khadamati_v1';
  const DEF = {
    settings: { office: 'النشمي للخدمات', owner: '', phone: '', address: '', footer: 'شكراً لتعاملكم معنا', theme: 'light', pin: '', fees: {}, favs: [], links: {}, hidden: [], nextNo: 1, remindDefault: 1440, printSize: '80', capture: true },
    customers: [], orders: [], cases: [], custom: [], ops: [], closings: []
  };
  /* نسخة الموقع المحمية: تسجيل دخول + تشفير البيانات على الجهاز */
  const KEY_ENC = 'khadamati_v1_enc';
  const SITE = false; // تسجيل الدخول أُلغي — البيانات مفتوحة مباشرة
  const LEGACY_AUTH = { salt: 'K0nY9vzjFIpu9PplGBekyw==', iter: 600000 }; // لفك بيانات قديمة كانت مشفّرة فقط
  const LEGACY_PASS = 'pcc7-7zmu-rawe'; // كلمة السر القديمة — بتنستخدم تلقائياً لفك البيانات القديمة بدون ما نسأل
  let CK = null; // مفتاح التشفير، بالذاكرة فقط
  let memStore = null;
  function lsGet() { try { return localStorage.getItem(KEY); } catch (e) { return memStore; } }
  function lsSet(v) { try { localStorage.setItem(KEY, v); return true; } catch (e) { memStore = v; return false; } }
  function load() {
    const base = JSON.parse(JSON.stringify(DEF));
    if (SITE) return base; // البيانات تنفتح بعد تسجيل الدخول
    try {
      const raw = lsGet();
      if (raw) { const d = JSON.parse(raw); for (const k in base) if (d[k] !== undefined) base[k] = k === 'settings' ? Object.assign(base.settings, d.settings) : d[k]; if (d._savedAt) base._savedAt = d._savedAt; }
    } catch (e) { /* بيانات تالفة — نبدأ من جديد */ }
    return base;
  }
  let S = load();
  function normalize() {
    if (!Array.isArray(S.ops)) S.ops = [];
    if (!Array.isArray(S.closings)) S.closings = [];
    S.orders.forEach((o) => { if (!Array.isArray(o.payments)) o.payments = num(o.paid) > 0 ? [{ at: o.created, amount: r3(num(o.paid)), method: !o.method || o.method === 'آجل' ? 'نقداً' : o.method }] : []; });
  }
  normalize();
  if (S.settings.pin) S.settings.pin = ''; // قفل الرمز انشال
  function logOp(type, d) { if (!Array.isArray(S.ops)) S.ops = []; const op = Object.assign({ id: uid(), at: new Date().toISOString(), type: type }, d || {}); S.ops.unshift(op); return op; }
  if (S.settings.office === 'مكتب الخدمات') S.settings.office = 'النشمي للخدمات';
  /* الحفظ الدائم: IndexedDB (بدون حد زمني أو حد عدد)، و localStorage نسخة احتياطية طالما المساحة بتكفي */
  const STORE = (function () {
    let dbp = null;
    function open() {
      if (dbp) return dbp;
      dbp = new Promise((res) => {
        try {
          const rq = indexedDB.open('khadamati_state', 1);
          rq.onupgradeneeded = () => rq.result.createObjectStore('kv');
          rq.onsuccess = () => res(rq.result); rq.onerror = () => res(null); rq.onblocked = () => res(null);
        } catch (e) { res(null); }
      });
      return dbp;
    }
    const NB = window.AndroidBridge && window.AndroidBridge.saveState ? window.AndroidBridge : null; // أندرويد: ملف داخلي بدون حد
    function get() {
      if (NB) { try { return Promise.resolve(NB.loadState() || null); } catch (e) { return Promise.resolve(null); } }
      return open().then((db) => db ? new Promise((res) => { try { const q = db.transaction('kv').objectStore('kv').get('state'); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); } catch (e) { res(null); } }) : null);
    }
    function put(v) {
      if (NB) { try { return Promise.resolve(!!NB.saveState(v)); } catch (e) { return Promise.resolve(false); } }
      return open().then((db) => db ? new Promise((res) => { try { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, 'state'); t.oncomplete = () => res(true); t.onerror = t.onabort = () => res(false); } catch (e) { res(false); } }) : false);
    }
    return { get, put, open };
  })();
  let idbOk = null; let lsOk = true; let writing = false; let pendingJson = null;
  function flushIDB() {
    if (writing || pendingJson == null) return;
    const json = pendingJson; pendingJson = null; writing = true;
    STORE.put(json).then((ok) => { idbOk = ok; writing = false; if (!ok && !lsOk && !saveLocal.warned && !CLOUD.on) { saveLocal.warned = true; toast('التخزين الدائم غير متاح هنا — خذ نسخة احتياطية'); } flushIDB(); });
  }
  let saveT = 0;
  function saveLocal() { if (SITE) { encSave(); return; } clearTimeout(saveT); saveT = setTimeout(saveNow, 150); }
  function appFlush() { if (saveT) { clearTimeout(saveT); saveT = 0; saveNow(); } }
  window.appFlush = appFlush;
  window.addEventListener('pagehide', appFlush);
  function saveNow() {
    saveT = 0;
    S._savedAt = Date.now();
    const json = JSON.stringify(S);
    pendingJson = json; flushIDB();
    if (lsOk || json.length < 2500000) { lsOk = lsSet(json); if (!lsOk && idbOk) { try { localStorage.removeItem(KEY); } catch (e) {} } }
    if (!lsOk && idbOk === false && !saveLocal.warned && !CLOUD.on) { saveLocal.warned = true; toast('التخزين الدائم غير متاح هنا — خذ نسخة احتياطية'); }
  }
  function fromJson(json) {
    const base = JSON.parse(JSON.stringify(DEF));
    const d = typeof json === 'string' ? JSON.parse(json) : json;
    for (const k in base) if (d[k] !== undefined) base[k] = k === 'settings' ? Object.assign(base.settings, d.settings) : d[k];
    if (d._savedAt) base._savedAt = d._savedAt;
    return base;
  }
  /* عند التشغيل: ناخذ الأحدث بين IndexedDB و localStorage */
  async function loadStored() {
    let fromIdb = null; try { const v = await STORE.get(); if (v) fromIdb = fromJson(v); } catch (e) {}
    idbOk = fromIdb ? true : idbOk;
    if (fromIdb && (fromIdb._savedAt || 0) >= (S._savedAt || 0)) { S = fromIdb; normalize(); S.settings.pin = ''; }
    else if (S._savedAt || lsGet()) saveNow(); // نقل البيانات الموجودة لـ IndexedDB
  }
  function save() { saveLocal(); cloudSchedule(); }

  const b64e = (buf) => { const a = new Uint8Array(buf); let t = ''; for (let i = 0; i < a.length; i += 0x8000) t += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(t); };
  const b64d = (str) => { const t = atob(str); const a = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); return a; };
  const rnd = (n) => crypto.getRandomValues(new Uint8Array(n));
  async function kdf(pass, saltB64, iter) {
    const km = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits']);
    const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: b64d(saltB64), iterations: iter }, km, 512));
    const key = await crypto.subtle.importKey('raw', bits.slice(32), 'AES-GCM', false, ['encrypt', 'decrypt']);
    return { check: b64e(bits.slice(0, 32)), key };
  }
  async function encBytes(key, data) { const iv = rnd(12); const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data); return { iv: b64e(iv), ct }; }
  function decBytes(key, iv, ct) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64d(iv) }, key, ct); }
  function safeEq(a, b) { a = String(a); b = String(b); let r = a.length ^ b.length; for (let i = 0; i < Math.max(a.length, b.length); i++) r |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0); return r === 0; }
  function authCfg() { try { const o = JSON.parse(localStorage.getItem('khadamati_auth') || 'null'); if (o && o.salt && o.iter) return o; } catch (e) {} return LEGACY_AUTH; }
  let encChain = Promise.resolve();
  function encSave() {
    if (!CK) return;
    const key = CK; const json = JSON.stringify(S);
    encChain = encChain.then(async () => {
      const r = await encBytes(key, new TextEncoder().encode(json));
      try { localStorage.setItem(KEY_ENC, JSON.stringify({ v: 1, iv: r.iv, ct: b64e(r.ct) })); } catch (e) { toast('تعذر الحفظ — المساحة ممتلئة؟'); }
    }).catch(() => {});
  }
  async function encDoc(doc) {
    if (!SITE || !CK || !doc.blob) return doc;
    const r = await encBytes(CK, await doc.blob.arrayBuffer());
    const x = Object.assign({}, doc); delete x.blob; x.enc = { iv: r.iv, ct: r.ct }; return x;
  }
  async function decDocs(list) {
    if (!SITE) return (list || []).filter((d) => !d.enc);
    const out = [];
    for (const d of list || []) {
      if (!d.enc) { out.push(d); continue; }
      if (!CK) continue;
      try { const pt = await decBytes(CK, d.enc.iv, d.enc.ct); const x = Object.assign({}, d); delete x.enc; x.blob = new Blob([pt], { type: d.mime }); out.push(x); } catch (e) { /* مفتاح مختلف */ }
    }
    return out;
  }

  /* ========== المزامنة السحابية (نسخة الويب على Claude) ========== */
  const CLOUD = { on: false, state: 'off', col: null, synced: new Map(), timer: null, busy: false, again: false };
  function canon(v) {
    if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
    if (v && typeof v === 'object') return '{' + Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}';
    return JSON.stringify(v === undefined ? null : v);
  }
  function docsFromState() {
    const m = new Map();
    m.set('settings', canon({ kind: 'settings', v: S.settings }));
    S.customers.forEach((x) => m.set('cu-' + x.id, canon({ kind: 'cu', v: x })));
    S.orders.forEach((x) => m.set('or-' + x.id, canon({ kind: 'or', v: x })));
    S.cases.forEach((x) => m.set('ca-' + x.id, canon({ kind: 'ca', v: x })));
    S.custom.forEach((x) => m.set('sv-' + x.id, canon({ kind: 'sv', v: x })));
    return m;
  }
  function stateFromDocs(docs) {
    const base = JSON.parse(JSON.stringify(DEF));
    const lists = { cu: 'customers', or: 'orders', ca: 'cases', sv: 'custom' };
    docs.forEach((d) => {
      const b = d.data(); if (!b || !b.v) return;
      const x = JSON.parse(JSON.stringify(b.v));
      if (b.kind === 'settings') Object.assign(base.settings, x);
      else if (lists[b.kind]) base[lists[b.kind]].push(x);
    });
    base.orders.sort((a, b) => (a.no || 0) - (b.no || 0));
    const maxNo = base.orders.reduce((m, o) => Math.max(m, o.no || 0), 0);
    if ((base.settings.nextNo || 1) <= maxNo) base.settings.nextNo = maxNo + 1;
    return base;
  }
  function isPristine() { return !S.customers.length && !S.orders.length && !S.cases.length && !S.custom.length; }
  function cloudPull() {
    return new Promise((res) => {
      let done = false; let unsub = null; let t = null;
      const finish = (v) => { if (done) return; done = true; clearTimeout(t); setTimeout(() => { if (unsub) unsub(); }, 0); res(v); };
      t = setTimeout(() => finish(null), 15000);
      try {
        unsub = CLOUD.col.onSnapshot((snap) => { if (!snap.metadata.fromCache) finish(snap.docs); }, () => finish(null));
      } catch (e) { finish(null); }
    });
  }
  function cloudSchedule() {
    if (!CLOUD.on) return;
    clearTimeout(CLOUD.timer);
    CLOUD.timer = setTimeout(() => { CLOUD.timer = null; cloudPush(); }, 700);
  }
  async function cloudPush() {
    if (!CLOUD.on) return;
    if (CLOUD.busy) { CLOUD.again = true; return; }
    CLOUD.busy = true; setCloud('saving');
    let retry = false;
    try {
      const cur = docsFromState();
      for (const [id, js] of cur) {
        if (CLOUD.synced.get(id) === js) continue;
        await CLOUD.col.doc(id).set(JSON.parse(js));
        CLOUD.synced.set(id, js);
      }
      for (const id of Array.from(CLOUD.synced.keys())) {
        if (!cur.has(id)) { await CLOUD.col.doc(id).delete(); CLOUD.synced.delete(id); }
      }
      setCloud('ok');
    } catch (e) {
      const code = e && e.code;
      if (code === 'quota_exceeded') { setCloud('error'); toast('المساحة السحابية امتلأت — خذ نسخة احتياطية واحذف طلبات قديمة'); }
      else if (code === 'revoked' || code === 'not_granted' || code === 'invalid_argument') { CLOUD.on = false; setCloud('error'); }
      else { setCloud('error'); retry = true; }
    }
    CLOUD.busy = false;
    if (CLOUD.again) { CLOUD.again = false; cloudPush(); }
    else if (retry) setTimeout(cloudPush, 4000);
  }
  function setCloud(st) { CLOUD.state = st; const b = document.getElementById('cloudBadge'); if (b) b.outerHTML = cloudBadge(); }
  function cloudBadge() {
    if (CLOUD.state === 'off') return '<span id="cloudBadge" hidden></span>';
    const m = { ok: ['cloud-check', 'محفوظ بحسابك ومتزامن', 'var(--ok)'], saving: ['refresh-cw', 'جارٍ الحفظ…', 'var(--warn)'], loading: ['refresh-cw', 'جارٍ تحميل بياناتك…', 'var(--warn)'], error: ['cloud-off', 'غير متصل — محفوظ مؤقتاً على الجهاز', 'var(--bad)'] }[CLOUD.state] || ['cloud', '', 'var(--muted)'];
    return '<button id="cloudBadge" class="icon-btn" data-a="cloud-info" aria-label="' + m[1] + '" title="' + m[1] + '" style="color:' + m[2] + '">' + ic(m[0]) + '</button>';
  }
  async function cloudInit() {
    if (P.kind !== 'web' || !window.claude || !window.claude.use) return;
    try {
      const db = await window.claude.use('db'); if (!db) return;
      const user = await window.claude.use('user'); if (!user) return;
      const uid = await user.id(); if (!uid) return;
      CLOUD.col = db.collection('data/users/' + uid);
      setCloud('loading');
      const docs = await cloudPull();
      if (docs === null) { setCloud('error'); setTimeout(cloudRetryInit, 20000); return; }
      applyRemote(docs);
    } catch (e) { setCloud('error'); }
  }
  async function cloudRetryInit() { if (CLOUD.on || !CLOUD.col) return; const docs = await cloudPull(); if (docs) applyRemote(docs); else setTimeout(cloudRetryInit, 30000); }
  function applyRemote(docs) {
    CLOUD.on = true;
    const remote = new Map(docs.map((d) => [d.id, canon(d.data())]));
    const hasItems = docs.some((d) => d.id !== 'settings');
    if (hasItems) {
      S = stateFromDocs(docs); saveLocal(); CLOUD.synced = remote;
      applyTheme(); if (!topSheet()) render(); S.cases.forEach(scheduleCase);
      setCloud('ok');
    } else {
      // السحابة فاضية: إذا الجهاز فيه بيانات نرفعها، وإلا ما بنكتب إشي
      CLOUD.synced = remote; setCloud('ok');
      if (!isPristine()) cloudPush(); else if (!topSheet()) render();
    }
  }
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState !== 'visible' || !CLOUD.on || CLOUD.busy || CLOUD.timer || topSheet()) return;
    const docs = await cloudPull(); if (!docs || CLOUD.busy || CLOUD.timer || topSheet()) return;
    const remote = new Map(docs.map((d) => [d.id, canon(d.data())]));
    let diff = remote.size !== CLOUD.synced.size;
    if (!diff) for (const [k, v] of remote) if (CLOUD.synced.get(k) !== v) { diff = true; break; }
    if (diff && docs.some((d) => d.id !== 'settings')) { S = stateFromDocs(docs); saveLocal(); CLOUD.synced = remote; applyTheme(); render(); }
  });

  /* الوثائق (صور/PDF) في IndexedDB */
  const IDB = (function () {
    let dbp = null; const mem = new Map();
    function open() {
      if (dbp) return dbp;
      dbp = new Promise((res) => {
        try {
          const rq = indexedDB.open('khadamati_docs', 1);
          rq.onupgradeneeded = () => rq.result.createObjectStore('docs', { keyPath: 'id' });
          rq.onsuccess = () => res(rq.result); rq.onerror = () => res(null);
        } catch (e) { res(null); }
      });
      return dbp;
    }
    function tx(mode, fn) { return open().then((db) => new Promise((res, rej) => { if (!db) return res(fn(null)); const t = db.transaction('docs', mode); const st = t.objectStore('docs'); const out = fn(st); t.oncomplete = () => res(out && out.result !== undefined ? out.result : out); t.onerror = () => rej(t.error); })); }
    return {
      rawAll() { return open().then((db) => db ? tx('readonly', (st) => st.getAll()) : Array.from(mem.values())); },
      all() { return this.rawAll().then(decDocs); },
      put(doc) { return encDoc(doc).then((d) => open().then((db) => db ? tx('readwrite', (st) => st.put(d)) : mem.set(d.id, d))); },
      del(id) { return open().then((db) => db ? tx('readwrite', (st) => st.delete(id)) : mem.delete(id)); },
      clear() { return open().then((db) => db ? tx('readwrite', (st) => st.clear()) : mem.clear()); }
    };
  })();

  /* ========== المنصة (أندرويد / ويندوز / ويب) ========== */
  const A = window.AndroidBridge || null;
  let FRAMED = false; try { FRAMED = window.self !== window.top; } catch (e) { FRAMED = true; }
  let dlCap = null;
  try { if (window.claude && window.claude.use) window.claude.use('downloads').then((d) => { dlCap = d; }, () => {}); } catch (e) {}
  const D = window.desktop || null;
  const P = {
    kind: A ? 'android' : D ? 'desktop' : 'web',
    open(url, title, ctx) {
      if (!url) return;
      if (A) { if (A.openUrlCtx) A.openUrlCtx(url, title || '', JSON.stringify(ctx || {})); else A.openUrl(url, title || ''); }
      else if (D) D.openUrl(url, title || '', ctx || {});
      else if (!FRAMED) { const w = window.open(url, '_blank', 'noopener'); if (!w) linkSheet(url, title || 'فتح الرابط'); }
      else linkSheet(url, title || 'فتح الرابط');
    },
    external(url) {
      if (A) A.openExternal(url);
      else if (D) D.openExternal(url);
      else if (!FRAMED && /^(tel|mailto):/.test(url)) location.href = url;
      else if (!FRAMED && window.open(url, '_blank', 'noopener')) { /* فتح */ }
      else linkSheet(url, /^tel:/.test(url) ? 'اتصال' : /wa\.me/.test(url) ? 'واتساب' : 'فتح الرابط');
    },
    saveText(name, mime, text) {
      const b64 = btoa(unescape(encodeURIComponent(text)));
      return P.saveB64(name, mime, b64);
    },
    saveB64(name, mime, b64) {
      if (A) { const r = A.saveFile(name, mime, b64); toast(r ? 'تم الحفظ في التنزيلات: ' + name : 'تعذر الحفظ'); return; }
      if (D) { D.saveFile(name, b64).then((p) => p && toast('تم الحفظ')); return; }
      const bin = atob(b64); const arr = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      const blob = new Blob([arr], { type: mime });
      if (dlCap) { dlCap.save({ filename: name, data: blob }).then(() => toast('تم الحفظ'), () => toast('لم يتم الحفظ')); return; }
      if (FRAMED) { toast('التنزيل غير متاح بهذي النسخة — استخدم تطبيق الأندرويد أو الويندوز'); return; }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    },
    print(html, size) {
      size = size || 'A4';
      const pa = $('#print-area'); pa.className = 'ps-' + size; pa.innerHTML = html;
      let st = $('#page-css'); if (!st) { st = document.createElement('style'); st.id = 'page-css'; document.head.appendChild(st); }
      let hmm = 0;
      if (size === '58' || size === '80') {
        pa.style.cssText = 'display:block;position:fixed;left:-10000px;top:0;visibility:hidden';
        hmm = Math.ceil(pa.scrollHeight * 25.4 / 96) + 4; pa.style.cssText = '';
        st.textContent = '@page{size:' + size + 'mm ' + hmm + 'mm;margin:0}';
      } else st.textContent = '@page{size:' + size + ';margin:10mm}';
      setTimeout(() => {
        if (A) { if (A.printSized) A.printSized('فاتورة', size, hmm); else A.print('فاتورة'); }
        else if (D) D.print({ size: size, heightMm: hmm });
        else if (FRAMED) toast('الطباعة متاحة على الموقع والتطبيق — استخدم «صورة» أو «نص»');
        else window.print();
      }, 80);
    },
    share(text) {
      if (A) { A.share(text); return; }
      if (navigator.share && !FRAMED) { navigator.share({ text }).catch(() => copy(text)); return; }
      copy(text);
    },
    schedule(id, at, title, body) {
      if (at <= Date.now()) return;
      if (A) { try { A.scheduleReminder(id, at, title, body); } catch (e) {} return; }
      if (D) { D.schedule(id, at, title, body); return; }
      P._timers = P._timers || {}; clearTimeout(P._timers[id]);
      if (at - Date.now() < 864e5 && 'Notification' in window) {
        P._timers[id] = setTimeout(() => { try { if (Notification.permission === 'granted') new Notification(title, { body }); else toast(title + ' — ' + body); } catch (e) { toast(title); } }, at - Date.now());
      }
    },
    cancel(id) { if (A) { try { A.cancelReminder(id); } catch (e) {} } else if (D) D.cancel(id); else if (P._timers) clearTimeout(P._timers[id]); },
    askNotify() { if (A) { try { A.requestNotifications(); } catch (e) {} } else if (!D && 'Notification' in window && Notification.permission === 'default') { try { Notification.requestPermission(); } catch (e) {} } }
  };
  function copy(text) {
    const done = () => toast('تم النسخ');
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
    function fallback() { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) {} t.remove(); }
  }
  function linkSheet(url, title) {
    sheet({ title: title, body: '<p class="muted" style="margin:0 0 10px;direction:ltr;text-align:right;overflow-wrap:anywhere;font-size:13px">' + esc(url.length > 140 ? url.slice(0, 140) + '…' : url) + '</p><a class="btn pri block" href="' + esc(url) + '" target="_blank" rel="noopener" data-a="close-sheet">' + ic('external-link') + 'فتح</a><button class="btn block" style="margin-top:8px" data-a="copy" data-id="' + esc(url) + '">' + ic('copy') + 'نسخ الرابط</button>' });
  }
  function whatsapp(phone, text) {
    const n = waNumber(phone);
    P.external('https://wa.me/' + n + '?text=' + encodeURIComponent(text));
  }
  const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
  function linkCtx(el) {
    const ctx = {}; if (el.dataset.svc) ctx.svcId = el.dataset.svc;
    if (el.dataset.order) { ctx.orderId = el.dataset.order; const o = S.orders.find((x) => x.id === ctx.orderId); if (o) { ctx.customerId = o.customerId || ''; ctx.svcId = ctx.svcId || o.serviceId; } }
    return ctx;
  }
  function siteOp(url, title, ctx) {
    ctx = ctx || {}; const now = Date.now();
    let op = S.ops.find((x) => x.type === 'site' && x.svcId === (ctx.svcId || '') && (x.orderId || '') === (ctx.orderId || '') && now - new Date(x.at).getTime() < 10 * 60000);
    if (!op) op = logOp('site', { url: url, title: title || hostOf(url), svcId: ctx.svcId || '', orderId: ctx.orderId || '', customerId: ctx.customerId || '', status: 'open' });
    save(); return op;
  }

  /* ========== الخدمات ========== */
  const CATS = window.CATEGORIES;
  const HOME_POP = ['ncrc', 'health-cert', 'ssc-statement', 'case-inquiry', 'naf-unified', 'naf-takmeeli', 'elec-meter', 'water-meter', 'elec-support', 'passport', 'traffic-fines', 'biz-register'];
  const catOf = (id) => CATS.find((c) => c.id === id) || { id: 'other', name: 'أخرى', icon: 'sparkles', color: '#64748b' };
  function allServices(includeHidden) {
    const list = window.SERVICES.concat(S.custom.map((c) => Object.assign({ custom: true }, c)));
    return includeHidden ? list : list.filter((s) => S.settings.hidden.indexOf(s.id) < 0);
  }
  const svcById = (id) => allServices(true).find((s) => s.id === id);
  const linkUrl = (k) => S.settings.links[k] || (window.LINKS[k] ? window.LINKS[k].u : '');
  const feeOf = (s) => s && S.settings.fees[s.id] != null && S.settings.fees[s.id] !== '' ? num(S.settings.fees[s.id]) : '';
  function linksOf(s) {
    return (s.links || []).map((l, i) => {
      if (typeof l === 'string') { const L = window.LINKS[l]; if (!L) return null; return { key: l, t: L.t, u: S.settings.links[s.id + ':' + l] || S.settings.links[l] || L.u }; }
      return { key: 'c' + i, t: l.t || 'الموقع', u: l.u };
    }).filter((x) => x && x.u);
  }
  const norm = (t) => String(t || '').toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ًٌٍَُِّْـ]/g, '');
  function searchServices(q) {
    const words = norm(q).split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return allServices().map((s) => {
      const hay = norm(s.name + ' ' + (s.tags || '') + ' ' + (s.desc || '') + ' ' + catOf(s.cat).name);
      const nm = norm(s.name);
      let score = 0;
      for (const w of words) { if (hay.indexOf(w) < 0) return null; score += nm.indexOf(w) >= 0 ? 3 : 1; }
      return { s, score };
    }).filter(Boolean).sort((a, b) => b.score - a.score).map((x) => x.s);
  }
  const statusOf = (id) => window.ORDER_STATUSES.find((x) => x.id === id) || window.ORDER_STATUSES[0];
  const custById = (id) => S.customers.find((c) => c.id === id);
  const orderTotal = (o) => r3(num(o.official) + num(o.fee));
  const orderDue = (o) => o.status === 'rejected' ? 0 : r3(orderTotal(o) - num(o.paid));

  /* ========== واجهة: إشعار / ورقة سفلية / تأكيد ========== */
  let toastT;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2400); }
  const sheets = [];
  function sheet(o) {
    const scrim = document.createElement('div'); scrim.className = 'scrim';
    const el = document.createElement('div'); el.className = 'sheet'; el.setAttribute('role', 'dialog');
    el.innerHTML = '<div class="grab"></div><div class="hd"><h3>' + esc(o.title || '') + '</h3>' + (o.head || '') + '<button class="icon-btn" data-a="close-sheet" aria-label="إغلاق">' + ic('x') + '</button></div><div class="bd">' + (o.body || '') + '</div>' + (o.foot ? '<div class="ft">' + o.foot + '</div>' : '');
    document.body.appendChild(scrim); document.body.appendChild(el);
    const h = { el, scrim, onClose: o.onClose, close() { closeSheet(h); } };
    scrim.addEventListener('click', () => h.close());
    sheets.push(h);
    requestAnimationFrame(() => { scrim.classList.add('show'); el.classList.add('show'); });
    if (o.mount) o.mount(el, h);
    return h;
  }
  function closeSheet(h) {
    const i = sheets.indexOf(h); if (i < 0) return; sheets.splice(i, 1);
    h.el.classList.remove('show'); h.scrim.classList.remove('show');
    setTimeout(() => { h.el.remove(); h.scrim.remove(); }, 250);
    if (h.onClose) h.onClose();
  }
  const topSheet = () => sheets[sheets.length - 1];
  function closeAll() { while (sheets.length) closeSheet(sheets[sheets.length - 1]); }
  function confirmBox(msg, okText, danger) {
    return new Promise((res) => {
      let done = false;
      const h = sheet({
        title: 'تأكيد', body: '<p style="margin:4px 0 8px;font-size:15px">' + esc(msg) + '</p>',
        foot: '<button class="btn block" data-x="no">إلغاء</button><button class="btn block ' + (danger ? 'bad' : 'pri') + '" data-x="yes">' + esc(okText || 'نعم') + '</button>',
        onClose: () => { if (!done) res(false); },
        mount(el) { el.addEventListener('click', (e) => { const b = e.target.closest('[data-x]'); if (!b) return; done = true; res(b.dataset.x === 'yes'); h.close(); }); }
      });
    });
  }
  function formData(form) { const o = {}; new FormData(form).forEach((v, k) => { o[k] = typeof v === 'string' ? v.trim() : v; }); return o; }

  /* ========== التوجيه ========== */
  const TABS = [
    { id: 'home', name: 'الرئيسية', icon: 'house' },
    { id: 'services', name: 'الخدمات', icon: 'layout-grid' },
    { id: 'orders', name: 'الطلبات', icon: 'file-text' },
    { id: 'customers', name: 'الزبائن', icon: 'users' },
    { id: 'more', name: 'المزيد', icon: 'ellipsis' }
  ];
  const TAB_OF = { home: 'home', services: 'services', orders: 'orders', customers: 'customers', customer: 'customers', more: 'more', cases: 'more', docs: 'more', reports: 'more', prefs: 'more', manage: 'more', about: 'more', ops: 'more', closing: 'more' };
  const UI = { q: '', svcCat: 'all', orderFilter: 'all', orderQ: '', custQ: '', caseSeg: 'upcoming', docType: 'all', period: 'month', manageQ: '', opsLimit: 300, ordLimit: 300, opsDay: 'today', opsSt: 'all', ordDay: 'all', closeDate: '' };
  function route() { const h = (location.hash || '#home').slice(1); const i = h.indexOf('-'); const page = i < 0 ? h : h.slice(0, i); const arg = i < 0 ? '' : decodeURIComponent(h.slice(i + 1)); return { page: page || 'home', arg }; }
  function go(h) { if (location.hash === h) render(); else location.hash = h; }

  function renderNav() {
    const tab = TAB_OF[route().page] || 'home';
    $('#nav').innerHTML = '<div class="side-brand"><span class="logo">' + logoSvg() + '</span><span><b>النشمي للخدمات</b><small>' + esc(S.settings.office === 'النشمي للخدمات' ? 'مكتب خدمات حكومية وخاصة' : S.settings.office) + '</small></span></div>' + TABS.map((t) => '<button class="' + (t.id === tab ? 'on' : '') + '" data-a="nav" data-id="' + t.id + '">' + ic(t.icon) + '<span>' + t.name + '</span></button>').join('');
  }
  const FAB = { orders: 'new-order', customers: 'new-customer', customer: 'new-order-cust', cases: 'new-case', docs: 'new-doc', manage: 'new-service', home: 'new-order' };
  function renderFab() {
    const r = route(); const a = FAB[r.page]; const f = $('#fab');
    if (!a) { f.hidden = true; return; }
    f.hidden = false; f.dataset.a = a; f.dataset.id = r.arg || ''; f.innerHTML = ic('plus');
  }
  function topbar(title, back, extra) {
    return '<div class="top">' + (back ? '<button class="icon-btn" data-a="back" aria-label="رجوع">' + ic('arrow-right') + '</button>' : '') + '<h1>' + esc(title) + '</h1>' + (extra || '') + '</div>';
  }

  function render() {
    if (SITE && !CK) return;
    normalize();
    const r = route(); const app = $('#app');
    const pages = { home: pHome, services: pServices, orders: pOrders, customers: pCustomers, customer: pCustomer, more: pMore, cases: pCases, docs: pDocs, reports: pReports, prefs: pSettings, manage: pManage, about: pAbout, ops: pOps, closing: pClosing };
    const fn = pages[r.page] || pHome;
    app.innerHTML = fn(r.arg);
    renderNav(); renderFab();
    if (fn.after) fn.after(r.arg);
  }

  /* ========== عناصر مشتركة ========== */
  function svcItem(s, extra) {
    const c = catOf(s.cat);
    return '<div class="item" data-a="svc" data-id="' + esc(s.id) + '"><div class="ic" style="--c:' + c.color + '">' + ic(c.icon) + '</div><div class="t"><b>' + esc(s.name) + '</b><small>' + esc(extra || s.desc || c.name) + '</small></div>' + (S.settings.favs.indexOf(s.id) >= 0 ? '<span style="color:var(--accent)">' + ic('star') + '</span>' : '') + ic('chevron-left', 'chev') + '</div>';
  }
  function badge(st) { return '<span class="badge" style="background:' + st.color + '1a;color:' + st.color + '">' + esc(st.name) + '</span>'; }
  function orderItem(o) {
    const c = custById(o.customerId); const s = svcById(o.serviceId); const st = statusOf(o.status); const due = orderDue(o);
    return '<div class="item" data-a="order" data-id="' + o.id + '"><div class="ic" style="--c:' + catOf(s ? s.cat : '').color + '">' + ic(s ? catOf(s.cat).icon : 'file-text') + '</div><div class="t"><b>' + esc(c ? c.name : (o.customerName || 'بدون زبون')) + '</b><small>' + esc(s ? s.name : (o.serviceName || 'خدمة')) + ' · #' + o.no + '</small></div><div class="end"><b>' + mny(orderTotal(o)) + '</b>' + badge(st) + (due > 0 ? '<div style="font-size:11px;color:var(--bad);margin-top:2px">باقي ' + money(due) + '</div>' : '') + '</div></div>';
  }
  function caseItem(k) {
    const c = custById(k.customerId); const soon = k.next && new Date(k.next).getTime() > Date.now();
    return '<div class="item" data-a="case" data-id="' + k.id + '"><div class="ic" style="--c:#7c3aed">' + ic('gavel') + '</div><div class="t"><b>' + esc(k.title || ('دعوى ' + (k.number || ''))) + '</b><small>' + esc([k.court, k.number && ('رقم ' + k.number), c && c.name].filter(Boolean).join(' · ')) + '</small></div><div class="end">' + (soon ? '<b style="font-size:12.5px;color:var(--brand)">' + esc(fShort(k.next)) + '</b><small class="muted" style="font-size:11.5px">' + esc(fTime(k.next)) + '</small>' : '<span class="tag">' + esc(k.status || 'جارية') + '</span>') + '</div></div>';
  }
  function custItem(c) {
    const n = S.orders.filter((o) => o.customerId === c.id).length;
    const due = S.orders.filter((o) => o.customerId === c.id).reduce((a, o) => a + orderDue(o), 0);
    return '<div class="item" data-a="open-cust" data-id="' + c.id + '"><div class="ic" style="--c:var(--brand);font-weight:800;font-size:17px">' + esc((c.name || '?').trim().charAt(0)) + '</div><div class="t"><b>' + esc(c.name) + '</b><small class="num" style="text-align:right">' + esc(c.phone || '—') + '</small></div><div class="end"><small class="muted">' + n + ' طلب</small>' + (due > 0 ? '<div style="font-size:11.5px;color:var(--bad)">باقي ' + money(due) + '</div>' : '') + '</div>' + ic('chevron-left', 'chev') + '</div>';
  }
  const empty = (icon, text) => '<div class="empty">' + ic(icon) + '<div>' + esc(text) + '</div></div>';

  /* ========== الصفحات ========== */
  function pHome() {
    const t0 = sod(); const today = S.orders.filter((o) => new Date(o.created).getTime() >= t0);
    const profit = today.filter((o) => o.status !== 'rejected').reduce((a, o) => a + num(o.fee), 0);
    const open = S.orders.filter((o) => ['new', 'progress', 'waiting'].indexOf(o.status) >= 0).length;
    const dues = S.orders.reduce((a, o) => a + Math.max(0, orderDue(o)), 0);
    const now = Date.now();
    const upcoming = S.cases.filter((k) => k.next && new Date(k.next).getTime() > now && new Date(k.next).getTime() < now + 7 * 864e5).sort((a, b) => new Date(a.next) - new Date(b.next));
    const favs = S.settings.favs.map(svcById).filter(Boolean);
    const pop = favs.length ? favs : HOME_POP.map(svcById).filter((s) => s && S.settings.hidden.indexOf(s.id) < 0);
    const recent = S.orders.slice().sort((a, b) => new Date(b.created) - new Date(a.created)).slice(0, 4);
    const k = closingCalc(todayKey());
    const ld = (label, val, cls) => '<div class="ld' + (cls ? ' ' + cls : '') + '"><span>' + label + '</span><i></i><b>' + val + '</b></div>';
    const longDate = new Intl.DateTimeFormat('ar-JO-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
    return '<div class="home"><header class="band"><div class="band-in"><span class="logo">' + logoSvg() + '</span><div class="band-t"><h1>' + esc(S.settings.office) + '</h1><small>' + esc(longDate) + '</small></div>' + cloudBadge() + '<button class="icon-btn" data-a="theme" aria-label="الوضع">' + ic(S.settings.theme === 'dark' ? 'sun' : 'moon') + '</button><button class="icon-btn" data-a="nav" data-id="prefs" aria-label="الإعدادات">' + ic('settings') + '</button></div></header>' +
      '<section class="tape" aria-label="صندوق اليوم"><div class="tape-hd"><b>صندوق اليوم</b><button data-a="nav" data-id="closing">تصفية اليوم' + ic('chevron-left') + '</button></div>' +
      ld('المقبوض', '<span class="num">' + money(k.received) + '</span><small>' + CUR + '</small>', 'big') +
      ld('أرباح الخدمة', '<span class="num">' + money(profit) + '</span> ' + CUR) +
      ld('طلبات اليوم', '<span class="num">' + today.length + '</span>' + (open ? ' <small>(قيد العمل ' + open + ')</small>' : '')) +
      ld('ذمم على الزبائن', '<span class="num">' + money(dues) + '</span> ' + CUR, dues > 0 ? 'due' : '') + '</section>' +
      (P.kind === 'web' && FRAMED && !CLOUD.on && CLOUD.state !== 'loading' && !S.settings.webNote ? '<div class="note" style="margin:0 16px 14px;display:flex;gap:8px;align-items:center"><span style="flex:1">نسخة الويب للتجربة: البيانات تبقى بهذا المتصفح فقط. للشغل اليومي استخدم تطبيق الأندرويد أو الويندوز.</span><button class="icon-btn" style="width:32px;height:32px" data-a="hide-webnote" aria-label="إخفاء">' + ic('x') + '</button></div>' : '') +
      '<label class="search">' + ic('search') + '<input id="homeQ" type="search" placeholder="ابحث عن أي خدمة… عدم محكومية، ضمان، جواز" value="' + esc(UI.q) + '" autocomplete="off"></label>' +
      '<div class="home-main"><div id="homeRes"></div><div id="homeMain">' +
      '<div class="quick"><button data-a="new-order"><span class="ic">' + ic('file-plus') + '</span>طلب جديد</button><button data-a="new-customer"><span class="ic">' + ic('user-plus') + '</span>زبون جديد</button><button data-a="new-case"><span class="ic">' + ic('gavel') + '</span>قضية</button><button data-a="new-doc"><span class="ic">' + ic('camera') + '</span>وثيقة</button><button data-a="nav" data-id="ops"><span class="ic">' + ic('list-checks') + '</span>العمليات</button><button class="gold" data-a="nav" data-id="closing"><span class="ic">' + ic('wallet') + '</span>تصفية اليوم</button></div>' +
      (upcoming.length ? '<div class="sec"><h2>جلسات هذا الأسبوع</h2><button data-a="nav" data-id="cases">الكل</button></div><div class="page list">' + upcoming.slice(0, 3).map(caseItem).join('') + '</div>' : '') +
      '<div class="sec"><h2>' + (favs.length ? 'المفضلة' : 'الأكثر طلباً') + '</h2><button data-a="nav" data-id="services">كل الخدمات</button></div><div class="page list">' + pop.map((s) => svcItem(s)).join('') + '</div>' +
      '<div class="sec"><h2>الأقسام</h2></div><div class="cats">' + CATS.map((c) => '<div class="cat" data-a="cat" data-id="' + c.id + '" style="--c:' + c.color + '"><div class="ic">' + ic(c.icon) + '</div><span>' + esc(c.name) + '</span>' + ic(c.icon, 'wm') + '</div>').join('') + '</div>' +
      (recent.length ? '<div class="sec"><h2>آخر الطلبات</h2><button data-a="nav" data-id="orders">الكل</button></div><div class="page list">' + recent.map(orderItem).join('') + '</div>' : '') +
      '</div></div></div>';
  }
  pHome.after = function () {
    const inp = $('#homeQ'); if (!inp) return;
    const run = () => {
      UI.q = inp.value; const res = searchServices(UI.q);
      $('#homeMain').hidden = !!UI.q.trim();
      $('#homeRes').innerHTML = UI.q.trim() ? '<div class="page list">' + (res.length ? res.slice(0, 40).map((s) => svcItem(s, catOf(s.cat).name)).join('') : empty('search', 'ما في نتيجة. جرّب كلمة ثانية أو أضف الخدمة من إدارة الخدمات')) + '</div>' : '';
    };
    inp.addEventListener('input', run); if (UI.q) run();
  };

  function pServices(arg) {
    if (arg) UI.svcCat = arg;
    const cat = UI.svcCat;
    const list = cat === 'all' ? allServices() : allServices().filter((s) => s.cat === cat);
    const chips = '<div class="chips"><button class="chip ' + (cat === 'all' ? 'on' : '') + '" data-a="svc-cat" data-id="all">الكل</button>' + CATS.map((c) => '<button class="chip ' + (cat === c.id ? 'on' : '') + '" data-a="svc-cat" data-id="' + c.id + '">' + esc(c.name) + '</button>').join('') + '</div>';
    let body;
    if (cat === 'all') {
      body = CATS.map((c) => { const items = list.filter((s) => s.cat === c.id); if (!items.length) return ''; return '<div class="dayhead">' + esc(c.name) + (c.nonGov ? ' <span class="tag">غير حكومي</span>' : '') + '</div>' + items.map((s) => svcItem(s)).join(''); }).join('');
      const other = list.filter((s) => !CATS.some((c) => c.id === s.cat)); if (other.length) body += '<div class="dayhead">أخرى</div>' + other.map((s) => svcItem(s)).join('');
    } else body = list.length ? list.map((s) => svcItem(s)).join('') : empty('layout-grid', 'لا توجد خدمات هنا');
    return topbar('الخدمات', false, '<button class="icon-btn" data-a="nav" data-id="manage" aria-label="إدارة الخدمات">' + ic('pencil') + '</button>') +
      '<label class="search">' + ic('search') + '<input id="svcQ" type="search" placeholder="ابحث في ' + allServices().length + ' خدمة" autocomplete="off"></label>' + chips +
      '<div class="page list" id="svcList">' + body + '</div>';
  }
  pServices.after = function () {
    const inp = $('#svcQ'); const box = $('#svcList'); const orig = box.innerHTML;
    inp.addEventListener('input', () => { const q = inp.value.trim(); box.innerHTML = q ? (searchServices(q).map((s) => svcItem(s, catOf(s.cat).name)).join('') || empty('search', 'لا نتائج')) : orig; });
    const on = $('.chip.on'); if (on && on.scrollIntoView) on.scrollIntoView({ inline: 'center', block: 'nearest' });
  };

  function pOrders() {
    const f = UI.orderFilter; const q = norm(UI.orderQ);
    let list = S.orders.slice().sort((a, b) => new Date(b.created) - new Date(a.created));
    if (UI.ordDay !== 'all') { const r = dayRange(UI.ordDay); list = list.filter((o) => inR(o.created, r)); }
    if (f === 'due') list = list.filter((o) => orderDue(o) > 0); else if (f !== 'all') list = list.filter((o) => o.status === f);
    if (q) list = list.filter((o) => { const c = custById(o.customerId); const s = svcById(o.serviceId); return norm([c && c.name, c && c.phone, s && s.name, o.ref, o.no, o.notes].join(' ')).indexOf(q) >= 0; });
    const cnt = (id) => S.orders.filter((o) => o.status === id).length;
    const chips = '<div class="chips"><button class="chip ' + (f === 'all' ? 'on' : '') + '" data-a="ord-f" data-id="all">الكل ' + S.orders.length + '</button>' + window.ORDER_STATUSES.map((s) => '<button class="chip ' + (f === s.id ? 'on' : '') + '" data-a="ord-f" data-id="' + s.id + '">' + s.name + ' ' + cnt(s.id) + '</button>').join('') + '<button class="chip ' + (f === 'due' ? 'on' : '') + '" data-a="ord-f" data-id="due">عليها ذمم</button></div>';
    let body = ''; let last = ''; const more = list.length - UI.ordLimit;
    list.slice(0, UI.ordLimit).forEach((o) => { const d = fDay(sod(o.created)); if (d !== last) { body += '<div class="dayhead">' + esc(d) + '</div>'; last = d; } body += orderItem(o); });
    if (more > 0) body += '<button class="btn block more-btn" data-a="ord-more">' + ic('chevron-left') + 'عرض المزيد (' + more + ' طلب أقدم)</button>';
    return topbar('الطلبات') + '<label class="search">' + ic('search') + '<input id="ordQ" type="search" placeholder="اسم، هاتف، رقم طلب، خدمة" value="' + esc(UI.orderQ) + '"></label>' + dayChips(UI.ordDay, 'ord-day') + chips + '<div class="page list">' + (body || empty('file-text', S.orders.length ? 'لا طلبات بهذا الفلتر' : 'ما في طلبات لسا. اضغط + لإضافة أول طلب')) + '</div>';
  }
  pOrders.after = function () { const i = $('#ordQ'); let t; i.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { UI.orderQ = i.value; render(); const n = $('#ordQ'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); }); };

  function pCustomers() {
    const q = norm(UI.custQ);
    let list = S.customers.slice().sort((a, b) => (a.name || '').localeCompare(b.name || '', 'ar'));
    if (q) list = list.filter((c) => norm([c.name, c.phone, c.nid, c.notes].join(' ')).indexOf(q) >= 0);
    return topbar('الزبائن') + '<label class="search">' + ic('search') + '<input id="custQ" type="search" placeholder="ابحث بالاسم أو الهاتف أو الرقم الوطني" value="' + esc(UI.custQ) + '"></label><div class="page list">' + (list.map(custItem).join('') || empty('users', S.customers.length ? 'لا نتائج' : 'أضف أول زبون بالضغط على +')) + '</div>';
  }
  pCustomers.after = function () { const i = $('#custQ'); let t; i.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { UI.custQ = i.value; render(); const n = $('#custQ'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); }); };

  function pCustomer(id) {
    const c = custById(id); if (!c) return topbar('زبون', true) + empty('users', 'الزبون غير موجود');
    const orders = S.orders.filter((o) => o.customerId === id).sort((a, b) => new Date(b.created) - new Date(a.created));
    const cases = S.cases.filter((k) => k.customerId === id);
    const total = orders.filter((o) => o.status !== 'rejected').reduce((a, o) => a + orderTotal(o), 0);
    const due = orders.reduce((a, o) => a + Math.max(0, orderDue(o)), 0);
    return topbar(c.name, true, '<button class="icon-btn" data-a="edit-cust" data-id="' + id + '">' + ic('pencil') + '</button>') +
      '<div class="page"><div class="card" style="padding:14px;margin-bottom:12px">' +
      (c.phone ? '<div class="kv"><span>الهاتف</span><b class="num">' + esc(c.phone) + '</b></div>' : '') + (c.nid ? '<div class="kv"><span>الرقم الوطني</span><b class="num">' + esc(c.nid) + '</b></div>' : '') + (c.address ? '<div class="kv"><span>العنوان</span><b>' + esc(c.address) + '</b></div>' : '') + (c.notes ? '<div class="kv"><span>ملاحظات</span><b>' + esc(c.notes) + '</b></div>' : '') +
      '<div class="kv"><span>مجموع المعاملات</span><b>' + mny(total) + '</b></div>' + (due > 0 ? '<div class="kv"><span>المتبقي عليه</span><b style="color:var(--bad)">' + mny(due) + '</b></div>' : '') +
      '<div class="btns" style="margin-top:10px">' + (c.phone ? '<button class="btn sm" data-a="call" data-id="' + esc(c.phone) + '">' + ic('phone') + 'اتصال</button><button class="btn sm wa" data-a="wa-cust" data-id="' + id + '">' + ic('message-circle') + 'واتساب</button>' : '') + '<button class="btn sm pri" data-a="new-order-cust" data-id="' + id + '">' + ic('plus') + 'طلب</button></div></div>' +
      '<div class="dayhead">الطلبات (' + orders.length + ')</div><div class="list">' + (orders.map(orderItem).join('') || '<div class="muted" style="padding:6px 2px">لا طلبات</div>') + '</div>' +
      '<div class="dayhead">القضايا (' + cases.length + ')</div><div class="list">' + (cases.map(caseItem).join('') || '<div class="muted" style="padding:6px 2px">لا قضايا</div>') + '</div>' +
      '<div class="dayhead" style="display:flex;align-items:center">الوثائق<button class="btn sm right-gap" data-a="new-doc" data-id="' + id + '">' + ic('camera') + 'إضافة</button></div><div class="thumbs" id="custDocs"></div></div>';
  }
  pCustomer.after = function (id) { loadThumbs($('#custDocs'), (d) => d.customerId === id); };

  /* ========== سجل العمليات ========== */
  const DAY_CHIPS = [['today', 'اليوم'], ['yesterday', 'أمس'], ['week', '7 أيام'], ['month', 'الشهر'], ['all', 'الكل']];
  const DAYMS = 86400000;
  function dayRange(k) {
    const t = sod();
    if (k === 'today') return [t, t + DAYMS];
    if (k === 'yesterday') return [t - DAYMS, t];
    if (k === 'week') return [t - 6 * DAYMS, t + DAYMS];
    if (k === 'month') { const d = new Date(t); d.setDate(1); return [d.getTime(), t + DAYMS]; }
    return [0, Infinity];
  }
  const inR = (iso, r) => { const x = new Date(iso).getTime(); return x >= r[0] && x < r[1]; };
  const dayChips = (cur, act) => '<div class="chips">' + DAY_CHIPS.map((d) => '<button class="chip ' + (cur === d[0] ? 'on' : '') + '" data-a="' + act + '" data-id="' + d[0] + '">' + d[1] + '</button>').join('') + '</div>';
  const ordById = (id) => S.orders.find((o) => o.id === id);
  function opDone(op) {
    if (op.status === 'done') return true;
    if (op.status === 'plain') return false;
    if (op.status === 'open') { const o = op.orderId && ordById(op.orderId); return !!(o && (o.status === 'done' || o.status === 'delivered')); }
    if (op.type === 'pay' || op.type === 'capture') return true;
    if (op.type === 'status') return op.status === 'done' || op.status === 'delivered';
    const o = op.orderId && ordById(op.orderId); return !!(o && (o.status === 'done' || o.status === 'delivered'));
  }
  const OPT = {
    site: ['globe', '#0e5a74'], order: ['file-plus', '#0f766e'], edit: ['pencil', '#475569'], status: ['list-checks', '#5b4bb7'],
    pay: ['wallet', '#1f8a4c'], capture: ['scan-line', '#c8902f'], print: ['printer', '#334155'], wa: ['message-circle', '#16a34a']
  };
  function opTitle(op) {
    const o = op.orderId && ordById(op.orderId); const s = svcById(op.svcId || (o && o.serviceId)); const c = custById(op.customerId || (o && o.customerId));
    const no = o ? ' #' + o.no : '';
    switch (op.type) {
      case 'site': return { t: s ? s.name : (op.title || 'موقع رسمي'), s: [hostOf(op.url), c && c.name].filter(Boolean).join(' · ') };
      case 'order': return { t: 'طلب جديد' + no, s: [s && s.name, c && c.name].filter(Boolean).join(' · ') };
      case 'edit': return { t: 'تعديل طلب' + no, s: [s && s.name, c && c.name].filter(Boolean).join(' · ') };
      case 'status': return { t: 'حالة الطلب' + no + ': ' + statusOf(op.status).name, s: [s && s.name, c && c.name].filter(Boolean).join(' · ') };
      case 'pay': return { t: 'قبض ' + money(op.amount) + ' ' + CUR + (no ? ' — طلب' + no : ''), s: [op.method, c && c.name].filter(Boolean).join(' · ') };
      case 'capture': return { t: (op.isNew ? 'زبون جديد تلقائياً: ' : 'تحديث زبون تلقائياً: ') + (c ? c.name : (op.name || '')), s: [op.host, op.fields].filter(Boolean).join(' · ') };
      case 'print': return { t: 'طباعة فاتورة' + no + (op.size ? ' (' + op.size + ')' : ''), s: c ? c.name : '' };
      case 'wa': return { t: 'واتساب' + (c ? ' لـ ' + c.name : '') + (no ? ' — طلب' + no : ''), s: c && c.phone ? c.phone : '' };
    }
    return { t: op.type, s: '' };
  }
  function opItem(op) {
    const m = OPT[op.type] || ['info', '#64748b']; const x = opTitle(op); const d = opDone(op);
    return '<div class="item" data-a="op" data-id="' + op.id + '"><div class="ic" style="--c:' + m[1] + '">' + ic(m[0]) + '</div><div class="t"><b>' + esc(x.t) + '</b><small>' + esc([fTime(op.at), x.s].filter(Boolean).join(' · ')) + '</small></div><div class="end"><span class="badge ' + (d ? 'ok' : 'plain') + '">' + (d ? 'تمت' : 'عادي') + '</span></div></div>';
  }
  function pOps() {
    const r = dayRange(UI.opsDay); let list = S.ops.filter((op) => inR(op.at, r));
    const nDone = list.filter(opDone).length;
    if (UI.opsSt === 'done') list = list.filter(opDone); else if (UI.opsSt === 'plain') list = list.filter((op) => !opDone(op));
    let body = ''; let last = ''; const more = list.length - UI.opsLimit;
    list.slice(0, UI.opsLimit).forEach((op) => { const d = fDay(sod(op.at)); if (d !== last) { body += '<div class="dayhead">' + esc(d) + '</div>'; last = d; } body += opItem(op); });
    if (more > 0) body += '<button class="btn block more-btn" data-a="ops-more">' + ic('chevron-left') + 'عرض المزيد (' + more + ' عملية أقدم)</button>';
    const all = S.ops.filter((op) => inR(op.at, r)).length;
    const st = '<div class="seg" style="margin:0 16px 12px">' + [['all', 'الكل ' + all], ['done', 'تمت ' + nDone], ['plain', 'عادي ' + (all - nDone)]].map((x) => '<button class="' + (UI.opsSt === x[0] ? 'on' : '') + '" data-a="ops-st" data-id="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>';
    return topbar('سجل العمليات', true, '<button class="icon-btn" data-a="nav" data-id="closing" aria-label="تصفية الصندوق">' + ic('wallet') + '</button>') + dayChips(UI.opsDay, 'ops-day') + st +
      '<div class="page list">' + (body || empty('list-checks', S.ops.length ? 'لا عمليات بهالفترة' : 'كل ما تفتح موقع خدمة أو تسجّل طلب أو تقبض، بينسجل هون لحاله')) + '</div>';
  }
  function openOp(id) {
    const op = S.ops.find((x) => x.id === id); if (!op) return;
    const x = opTitle(op); const d = opDone(op); const o = op.orderId && ordById(op.orderId); const c = custById(op.customerId || (o && o.customerId));
    const canLink = op.type === 'site' || op.type === 'capture';
    sheet({
      title: x.t,
      body: '<div class="card" style="padding:12px;margin-bottom:12px"><div class="kv"><span>الوقت</span><b>' + esc(fDate(op.at) + ' · ' + fTime(op.at)) + '</b></div>' + (x.s ? '<div class="kv"><span>تفاصيل</span><b>' + esc(x.s) + '</b></div>' : '') + (op.url ? '<div class="kv"><span>الموقع</span><b class="num" style="direction:ltr">' + esc(hostOf(op.url)) + '</b></div>' : '') + '<div class="kv"><span>الحالة</span><b>' + (d ? 'تمت' : 'عادي') + '</b></div>' + (c ? '<div class="kv"><span>الزبون</span><b>' + esc(c.name) + (c.phone ? ' · <span class="num">' + esc(c.phone) + '</span>' : '') + '</b></div>' : '') + '</div>' +
        (canLink ? '<div class="field"><label>ربط بزبون</label><select id="opCust">' + custOptions(op.customerId || '') + '</select></div>' : '') +
        '<div class="btns" style="flex-wrap:wrap">' +
        (op.type === 'site' ? '<button class="btn sm ' + (d ? '' : 'pri') + '" data-a="op-done" data-id="' + op.id + '">' + ic(d ? 'refresh-cw' : 'circle-check') + (d ? 'رجّعها عادي' : 'تمت') + '</button>' : '') +
        (op.url ? '<button class="btn sm" data-a="op-reopen" data-id="' + op.id + '">' + ic('external-link') + 'افتح الموقع</button>' : '') +
        (o ? '<button class="btn sm" data-a="order" data-id="' + o.id + '">' + ic('file-text') + 'الطلب #' + o.no + '</button>' : (op.type === 'site' || op.type === 'capture' ? '<button class="btn sm pri" data-a="op-to-order" data-id="' + op.id + '">' + ic('file-plus') + 'حوّلها لطلب</button>' : '')) +
        (c && c.phone ? '<button class="btn sm wa" data-a="wa-cust" data-id="' + c.id + '">' + ic('message-circle') + 'واتساب</button>' : '') +
        '<button class="btn sm danger" data-a="op-del" data-id="' + op.id + '">' + ic('trash-2') + 'حذف من السجل</button></div>',
      mount(el) {
        const sel = $('#opCust', el);
        if (sel) sel.addEventListener('change', () => { if (sel.value === '__new') { custForm(null); return; } op.customerId = sel.value; if (o && !o.customerId && sel.value) o.customerId = sel.value; save(); render(); toast('تم الربط'); });
      }
    });
  }

  /* ========== تصفية الصندوق ========== */
  const todayKey = () => { const d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); };
  const keyRange = (k) => { const p = String(k).split('-').map(Number); const t = new Date(p[0], p[1] - 1, p[2]).getTime(); return [t, t + DAYMS]; };
  const isCash = (m) => !m || /نقد/.test(m);
  function closingCalc(key) {
    const r = keyRange(key);
    const orders = S.orders.filter((o) => inR(o.created, r)); const ok = orders.filter((o) => o.status !== 'rejected');
    const pays = []; S.orders.forEach((o) => (o.payments || []).forEach((p) => { if (inR(p.at, r)) pays.push({ o: o, p: p }); }));
    const byM = {}; pays.forEach((x) => { const m = x.p.method || 'نقداً'; byM[m] = r3((byM[m] || 0) + num(x.p.amount)); });
    const received = r3(pays.reduce((a, x) => a + num(x.p.amount), 0));
    const cash = r3(pays.filter((x) => isCash(x.p.method)).reduce((a, x) => a + num(x.p.amount), 0));
    const oldColl = r3(pays.filter((x) => !inR(x.o.created, r)).reduce((a, x) => a + num(x.p.amount), 0));
    const ops = S.ops.filter((op) => inR(op.at, r));
    return {
      key: key, n: orders.length, done: orders.filter((o) => o.status === 'done' || o.status === 'delivered').length, rejected: orders.length - ok.length,
      total: r3(ok.reduce((a, o) => a + orderTotal(o), 0)), profit: r3(ok.reduce((a, o) => a + num(o.fee), 0)), official: r3(ok.reduce((a, o) => a + num(o.official), 0)),
      newDue: r3(ok.reduce((a, o) => a + Math.max(0, orderDue(o)), 0)), received: received, cash: cash, byM: byM, oldColl: oldColl,
      ops: ops.length, opsDone: ops.filter(opDone).length, sites: ops.filter((op) => op.type === 'site').length
    };
  }
  function closingText(k, saved) {
    const L = ['*' + S.settings.office + '*', 'تصفية الصندوق — ' + fDate(keyRange(k.key)[0]), '',
      'عدد الطلبات: ' + k.n + ' (تمت ' + k.done + ')', 'مجموع الطلبات: ' + money(k.total) + ' ' + CUR, 'الرسوم الرسمية: ' + money(k.official) + ' ' + CUR, '*أرباح الخدمة: ' + money(k.profit) + ' ' + CUR + '*', '',
      '*المقبوض: ' + money(k.received) + ' ' + CUR + '*'];
    Object.keys(k.byM).forEach((m) => L.push('  ' + m + ': ' + money(k.byM[m]) + ' ' + CUR));
    if (k.oldColl > 0) L.push('منها تحصيل ذمم قديمة: ' + money(k.oldColl) + ' ' + CUR);
    L.push('ذمم جديدة على الزبائن: ' + money(k.newDue) + ' ' + CUR, 'النقد المتوقع بالصندوق: ' + money(k.cash) + ' ' + CUR);
    if (saved && saved.actual !== '' && saved.actual != null) L.push('النقد الفعلي: ' + money(saved.actual) + ' ' + CUR, 'الفرق: ' + money(r3(num(saved.actual) - k.cash)) + ' ' + CUR);
    L.push('', 'العمليات: ' + k.ops + ' (تمت ' + k.opsDone + ')');
    if (saved && saved.note) L.push('ملاحظة: ' + saved.note);
    return L.join('\n');
  }
  function closingHTML(k, saved, size) {
    const row = (a, b, cls) => '<div class="t-kv' + (cls ? ' ' + cls : '') + '"><span>' + a + '</span><b>' + b + '</b></div>';
    const m = (v) => money(v) + ' ' + CUR;
    const rows = row('عدد الطلبات', k.n + ' (تمت ' + k.done + ')') + row('مجموع الطلبات', m(k.total)) + row('الرسوم الرسمية', m(k.official)) + row('أرباح الخدمة', m(k.profit), 'big') + '<hr>' +
      row('المقبوض', m(k.received), 'big') + Object.keys(k.byM).map((x) => row('— ' + esc(x), m(k.byM[x]))).join('') + (k.oldColl > 0 ? row('تحصيل ذمم قديمة', m(k.oldColl)) : '') + row('ذمم جديدة', m(k.newDue), k.newDue > 0 ? 'due' : '') + '<hr>' +
      row('النقد المتوقع', m(k.cash)) + (saved && saved.actual !== '' && saved.actual != null ? row('النقد الفعلي', m(saved.actual)) + row('الفرق', m(r3(num(saved.actual) - k.cash)), r3(num(saved.actual) - k.cash) < 0 ? 'due' : '') : '') + row('العمليات', k.ops + ' (تمت ' + k.opsDone + ')');
    const thermal = size === '58' || size === '80';
    return '<div class="inv ' + (thermal ? 'inv-t s' + size : 'inv-p inv-close s' + size) + '" dir="rtl">' + (thermal ? '<div class="t-logo">' + logoSvg() + '</div><h1>' + esc(S.settings.office) + '</h1>' : '<header class="p-head"><div class="p-brand"><span class="p-logo">' + logoSvg() + '</span><div><h1>' + esc(S.settings.office) + '</h1><small>' + esc([S.settings.address, S.settings.phone].filter(Boolean).join(' · ')) + '</small></div></div><div class="p-title"><h2>تصفية الصندوق</h2></div></header>') +
      (thermal ? '<div class="t-title">تصفية الصندوق</div>' : '') + '<div class="t-c">' + esc(fDate(keyRange(k.key)[0])) + '</div><hr>' + rows + (saved && saved.note ? '<hr><div class="t-c">' + esc(saved.note) + '</div>' : '') + '</div>';
  }
  function pClosing() {
    const key = UI.closeDate || todayKey(); const k = closingCalc(key); const saved = S.closings.find((x) => x.date === key);
    const stat = (t, v, c) => '<div class="stat"><span>' + t + '</span><b' + (c ? ' style="color:' + c + '"' : '') + '>' + v + '</b></div>';
    const hist = S.closings.slice().sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 30);
    return topbar('تصفية الصندوق', true, '<button class="icon-btn" data-a="nav" data-id="ops" aria-label="سجل العمليات">' + ic('list-checks') + '</button>') +
      '<div class="page"><div class="close-date"><input type="date" id="closeDate" value="' + esc(key) + '" max="' + todayKey() + '"><button class="btn sm" data-a="close-day" data-id="' + todayKey() + '">اليوم</button></div>' +
      (saved ? '<div class="note" style="margin-bottom:12px">' + ic('circle-check') + ' هذا اليوم مسكّر — ' + esc(fTime(saved.at)) + '. بتقدر تعدّل وتسكّره من جديد.</div>' : '') +
      '<div class="stats">' + stat('المقبوض اليوم', mny(k.received), 'var(--brand)') + stat('أرباح الخدمة', mny(k.profit)) + stat('النقد المتوقع', mny(k.cash)) + stat('ذمم جديدة', mny(k.newDue), k.newDue > 0 ? 'var(--bad)' : '') + stat('الطلبات', '<span class="num">' + k.n + '</span> <small>(تمت ' + k.done + ')</small>') + stat('العمليات', '<span class="num">' + k.ops + '</span> <small>(تمت ' + k.opsDone + ')</small>') + '</div>' +
      '<div class="card" style="padding:12px;margin:12px 0"><div class="kv"><span>مجموع الطلبات</span><b>' + mny(k.total) + '</b></div><div class="kv"><span>الرسوم الرسمية (للحكومة)</span><b>' + mny(k.official) + '</b></div>' + Object.keys(k.byM).map((x) => '<div class="kv"><span>مقبوض — ' + esc(x) + '</span><b>' + mny(k.byM[x]) + '</b></div>').join('') + (k.oldColl > 0 ? '<div class="kv"><span>منها تحصيل ذمم قديمة</span><b>' + mny(k.oldColl) + '</b></div>' : '') + '</div>' +
      '<form id="closeForm" class="card" style="padding:12px"><div class="grid2"><div class="field"><label>النقد الفعلي بالصندوق</label><input name="actual" inputmode="decimal" placeholder="' + money(k.cash) + '" value="' + esc(saved && saved.actual != null ? saved.actual : '') + '"></div><div class="field"><label>الفرق</label><div class="diff" id="closeDiff">—</div></div></div>' +
      '<div class="field"><label>ملاحظة</label><input name="note" value="' + esc(saved ? saved.note || '' : '') + '"></div>' +
      '<div class="btns" style="flex-wrap:wrap"><button class="btn pri" type="submit">' + ic('lock') + (saved ? 'تحديث التصفية' : 'إغلاق اليوم') + '</button><button class="btn" type="button" data-a="close-print">' + ic('printer') + 'طباعة</button><button class="btn wa" type="button" data-a="close-wa">' + ic('message-circle') + 'واتساب</button></div></form>' +
      (hist.length ? '<div class="dayhead">التصفيات السابقة</div><div class="list">' + hist.map((h) => '<div class="item" data-a="close-day" data-id="' + h.date + '"><div class="ic" style="--c:#c8902f">' + ic('wallet') + '</div><div class="t"><b>' + esc(fDate(keyRange(h.date)[0])) + '</b><small>مقبوض ' + money(h.received) + ' · ربح ' + money(h.profit) + '</small></div><div class="end">' + (h.actual !== '' && h.actual != null ? '<small style="color:' + (r3(num(h.actual) - h.cash) < 0 ? 'var(--bad)' : 'var(--ok,#16a34a)') + '">فرق ' + money(r3(num(h.actual) - h.cash)) + '</small>' : '') + '</div></div>').join('') + '</div>' : '') +
      '<div style="height:20px"></div></div>';
  }
  pClosing.after = function () {
    const key = UI.closeDate || todayKey(); const k = closingCalc(key); const f = $('#closeForm');
    const upd = () => { const v = f.elements.actual.value.trim(); const el = $('#closeDiff'); if (v === '') { el.textContent = '—'; el.className = 'diff'; return; } const d = r3(num(v) - k.cash); el.textContent = (d > 0 ? '+' : '') + money(d) + ' ' + CUR; el.className = 'diff ' + (d < 0 ? 'neg' : d > 0 ? 'pos' : 'zero'); };
    f.elements.actual.addEventListener('input', upd); upd();
    $('#closeDate').addEventListener('change', (e) => { if (e.target.value) { UI.closeDate = e.target.value; render(); } });
    f.addEventListener('submit', (e) => {
      e.preventDefault(); const d = formData(f);
      const rec = Object.assign({ id: key, date: key, at: new Date().toISOString(), actual: d.actual === '' ? '' : r3(num(d.actual)), note: d.note || '' }, { received: k.received, cash: k.cash, profit: k.profit, official: k.official, newDue: k.newDue, total: k.total, n: k.n, done: k.done, ops: k.ops, byM: k.byM });
      S.closings = S.closings.filter((x) => x.date !== key); S.closings.push(rec); save(); render(); toast('تم إغلاق اليوم');
    });
  };
  function closingDraft() {
    const key = UI.closeDate || todayKey(); const f = $('#closeForm'); const saved = S.closings.find((x) => x.date === key) || {};
    if (!f) return saved; const d = formData(f); return { actual: d.actual === '' ? (saved.actual != null ? saved.actual : '') : r3(num(d.actual)), note: d.note || saved.note || '' };
  }

  /* ========== التقاط بيانات الزبون من المواقع (أندرويد وويندوز) ========== */
  const digits = (v) => String(v || '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/\D/g, '');
  function normPhone(v) { let d = digits(v); if (d.indexOf('00962') === 0) d = d.slice(5); else if (d.indexOf('962') === 0) d = d.slice(3); if (d.length === 9 && d[0] === '7') d = '0' + d; return /^07[789]\d{7}$/.test(d) ? d : ''; }
  window.appCaptured = function (list) {
    if (typeof list === 'string') { try { list = JSON.parse(list); } catch (e) { return false; } }
    if (!Array.isArray(list)) list = [list];
    if (S.settings.capture === false) return true;
    let added = 0, updated = 0; let lastName = '';
    list.forEach((it) => {
      if (!it) return; const ctx = it.ctx || {};
      const nid = digits(it.nid); const phone = normPhone(it.phone); const name = String(it.name || '').replace(/\s+/g, ' ').trim().slice(0, 80);
      const okNid = /^\d{10}$/.test(nid) ? nid : '';
      if (!okNid && !(name && phone)) return;
      let c = (okNid && S.customers.find((x) => digits(x.nid) === okNid)) || (phone && S.customers.find((x) => normPhone(x.phone) === phone)) || null;
      const fields = []; let isNew = false;
      if (!c) { c = { id: uid(), name: name || ('زبون ' + (okNid || phone)), phone: phone, nid: okNid, address: '', notes: 'سُجّل تلقائياً من ' + (it.host || 'موقع'), created: new Date().toISOString() }; S.customers.push(c); isNew = true; added++; }
      else {
        if (okNid && !c.nid) { c.nid = okNid; fields.push('الرقم الوطني'); }
        if (phone && !c.phone) { c.phone = phone; fields.push('الهاتف'); }
        if (name && (!c.name || /^زبون \d+$/.test(c.name))) { c.name = name; fields.push('الاسم'); }
        if (it.email && !c.email) { c.email = String(it.email).slice(0, 80); fields.push('الإيميل'); }
        if (fields.length) updated++;
      }
      if (isNew && it.email) c.email = String(it.email).slice(0, 80);
      lastName = c.name;
      const op = ctx.opId ? S.ops.find((x) => x.id === ctx.opId) : null;
      if (op && !op.customerId) op.customerId = c.id;
      const o = ctx.orderId ? ordById(ctx.orderId) : (op && op.orderId ? ordById(op.orderId) : null);
      if (o && !o.customerId) o.customerId = c.id;
      const recent = S.ops.find((x) => x.type === 'capture' && x.customerId === c.id && Date.now() - new Date(x.at).getTime() < 10 * 60000);
      if (isNew || fields.length || !recent) logOp('capture', { customerId: c.id, name: c.name, host: it.host || '', isNew: isNew, fields: isNew ? '' : fields.join('، '), svcId: ctx.svcId || '', orderId: o ? o.id : '' });
    });
    if (added || updated) { save(); render(); toast(added ? 'انحفظ زبون جديد تلقائياً: ' + lastName : 'تحدّثت بيانات ' + lastName); }
    else if (list.length) save();
    return true;
  };
  function syncCapture() { const on = S.settings.capture !== false; try { if (A && A.setCapture) A.setCapture(on); if (D && D.setCapture) D.setCapture(on); } catch (e) {} }
  if (D && D.onCaptured) D.onCaptured((list) => window.appCaptured(list));

  function pMore() {
    const row = (a, icon, t, s, color) => '<div class="item" data-a="nav" data-id="' + a + '"><div class="ic" style="--c:' + color + '">' + ic(icon) + '</div><div class="t"><b>' + t + '</b><small>' + s + '</small></div>' + ic('chevron-left', 'chev') + '</div>';
    const up = S.cases.filter((k) => k.next && new Date(k.next) > new Date()).length;
    return topbar('المزيد') + '<div class="page list">' +
      row('ops', 'list-checks', 'سجل العمليات', (function () { const r = dayRange('today'); const n = S.ops.filter((op) => inR(op.at, r)).length; return n ? n + ' عملية اليوم — تمت / عادي' : 'كل شي بتعمله بينسجل لحاله'; })(), '#0e5a74') +
      row('closing', 'wallet', 'تصفية الصندوق', 'آخر اليوم: المقبوض والأرباح والذمم', '#c8902f') +
      row('cases', 'gavel', 'القضايا والجلسات', up ? up + ' جلسة قادمة' : 'تابع القضايا ومواعيد الجلسات مع تذكير', '#7c3aed') +
      row('docs', 'folder-lock', 'محفظة الوثائق', 'صور الهويات والشهادات محفوظة على الجهاز', '#0369a1') +
      row('reports', 'chart-column', 'التقارير والأرباح', 'الدخل والذمم والخدمات الأكثر طلباً', '#15803d') +
      row('manage', 'pencil', 'إدارة الخدمات والروابط', 'عدّل الأسعار والروابط وأضف خدمات', '#b45309') +
      row('prefs', 'settings', 'الإعدادات والنسخ الاحتياطي', 'اسم المكتب، الطباعة، الالتقاط التلقائي، النسخ', '#475569') +
      row('about', 'info', 'عن التطبيق', 'ملاحظات مهمة', '#64748b') + '</div>';
  }

  function pCases() {
    const now = Date.now(); const seg = UI.caseSeg;
    let list = S.cases.slice();
    if (seg === 'upcoming') list = list.filter((k) => k.next && new Date(k.next).getTime() > now).sort((a, b) => new Date(a.next) - new Date(b.next));
    else list.sort((a, b) => new Date(b.created) - new Date(a.created));
    let body = '';
    if (seg === 'upcoming') { let last = ''; list.forEach((k) => { const d = fDay(k.next); if (d !== last) { body += '<div class="dayhead">' + esc(d) + '</div>'; last = d; } body += caseItem(k); }); }
    else body = list.map(caseItem).join('');
    return topbar('القضايا والجلسات', true, '<a class="icon-btn" href="' + esc(linkUrl('mojServices')) + '" target="_blank" rel="noopener" data-a="open-link" data-id="mojServices" aria-label="خدمات العدل">' + ic('external-link') + '</a>') + '<div class="page"><div class="seg"><button class="' + (seg === 'upcoming' ? 'on' : '') + '" data-a="case-seg" data-id="upcoming">الجلسات القادمة</button><button class="' + (seg === 'all' ? 'on' : '') + '" data-a="case-seg" data-id="all">كل القضايا ' + S.cases.length + '</button></div><div class="list">' + (body || empty('gavel', seg === 'upcoming' ? 'لا جلسات قادمة' : 'أضف أول قضية بالضغط على +')) + '</div></div>';
  }

  function pDocs() {
    const types = ['all'].concat(window.DOC_TYPES);
    return topbar('محفظة الوثائق', true) + '<div class="chips">' + types.map((t) => '<button class="chip ' + (UI.docType === t ? 'on' : '') + '" data-a="doc-type" data-id="' + esc(t) + '">' + (t === 'all' ? 'الكل' : esc(t)) + '</button>').join('') + '</div><div class="page"><div class="note">الوثائق (الصور وPDF) محفوظة على هذا الجهاز فقط' + (CLOUD.on ? '، أما الزبائن والطلبات فمتزامنة بحسابك' : '') + '. خذ نسخة احتياطية من الإعدادات بشكل دوري.</div><div class="thumbs" id="allDocs"></div></div>';
  }
  pDocs.after = function () { loadThumbs($('#allDocs'), (d) => UI.docType === 'all' || d.type === UI.docType, true); };

  const urls = [];
  function loadThumbs(box, filter, showEmpty) {
    if (!box) return;
    urls.splice(0).forEach((u) => URL.revokeObjectURL(u));
    IDB.all().then((docs) => {
      docs = (docs || []).filter(filter).sort((a, b) => new Date(b.created) - new Date(a.created));
      if (!docs.length) { box.outerHTML = showEmpty ? empty('folder-lock', 'لا وثائق') : '<div class="muted" style="padding:6px 2px">لا وثائق</div>'; return; }
      box.innerHTML = docs.map((d) => {
        let inner;
        if (/^image\//.test(d.mime)) { const u = URL.createObjectURL(d.blob); urls.push(u); inner = '<img src="' + u + '" alt="">'; }
        else inner = '<div class="pdf">' + ic('file-text') + '<br>PDF</div>';
        const c = custById(d.customerId);
        return '<div class="thumb" data-a="doc" data-id="' + d.id + '">' + inner + '<div class="cap">' + esc(d.title || d.type) + (c ? ' · ' + esc(c.name) : '') + '</div></div>';
      }).join('');
    });
  }

  function inRange(d) {
    const t = new Date(d).getTime(); const now = new Date();
    if (UI.period === 'today') return t >= sod();
    if (UI.period === 'week') return t >= sod() - 6 * 864e5;
    if (UI.period === 'month') return t >= new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    return true;
  }
  function pReports() {
    const list = S.orders.filter((o) => inRange(o.created)); const ok = list.filter((o) => o.status !== 'rejected');
    const fee = ok.reduce((a, o) => a + num(o.fee), 0); const off = ok.reduce((a, o) => a + num(o.official), 0);
    const paid = ok.reduce((a, o) => a + num(o.paid), 0); const due = ok.reduce((a, o) => a + Math.max(0, orderDue(o)), 0);
    const done = list.filter((o) => o.status === 'done' || o.status === 'delivered').length;
    const by = {}; ok.forEach((o) => { const k = o.serviceId || '?'; by[k] = by[k] || { n: 0, fee: 0 }; by[k].n++; by[k].fee += num(o.fee); });
    const top = Object.keys(by).map((k) => ({ s: svcById(k), n: by[k].n, fee: by[k].fee })).sort((a, b) => b.fee - a.fee).slice(0, 8);
    const max = Math.max(1, ...top.map((x) => x.fee));
    const seg = [['today', 'اليوم'], ['week', '7 أيام'], ['month', 'هذا الشهر'], ['all', 'الكل']].map((p) => '<button class="' + (UI.period === p[0] ? 'on' : '') + '" data-a="period" data-id="' + p[0] + '">' + p[1] + '</button>').join('');
    return topbar('التقارير', true, '<button class="icon-btn" data-a="export-csv" aria-label="تصدير">' + ic('download') + '</button>') + '<div class="page"><div class="seg">' + seg + '</div>' +
      '<div class="stats"><div class="stat"><span>أرباح الخدمة</span><b style="color:var(--brand)">' + mny(fee) + '</b></div><div class="stat"><span>عدد الطلبات</span><b class="num">' + list.length + '</b></div><div class="stat"><span>المقبوض</span><b>' + mny(paid) + '</b></div><div class="stat"><span>الذمم المتبقية</span><b style="color:var(--bad)">' + mny(due) + '</b></div><div class="stat"><span>رسوم رسمية محصّلة</span><b>' + mny(off) + '</b></div><div class="stat"><span>نسبة الإنجاز</span><b class="num">' + (list.length ? Math.round(done / list.length * 100) : 0) + '%</b></div></div>' +
      '<div class="dayhead">الخدمات الأعلى ربحاً</div><div class="card" style="padding:12px">' + (top.length ? top.map((x) => '<div style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;font-size:13.5px"><b>' + esc(x.s ? x.s.name : 'خدمة محذوفة') + '</b><span class="muted">' + x.n + ' · ' + money(x.fee) + ' ' + CUR + '</span></div><div class="bar"><i style="width:' + Math.max(4, x.fee / max * 100) + '%"></i></div></div>').join('') : '<div class="muted">لا بيانات في هذه الفترة</div>') + '</div>' +
      '<button class="btn block" style="margin-top:12px" data-a="export-csv">' + ic('download') + 'تصدير الطلبات (Excel CSV)</button></div>';
  }

  function pManage() {
    const q = norm(UI.manageQ);
    let list = allServices(true); if (q) list = list.filter((s) => norm(s.name + ' ' + (s.tags || '')).indexOf(q) >= 0);
    return topbar('إدارة الخدمات', true) + '<label class="search">' + ic('search') + '<input id="mgQ" type="search" placeholder="ابحث" value="' + esc(UI.manageQ) + '"></label><div class="page"><div class="note">اضغط على أي خدمة لتعديل أجرتك أو روابطها أو إخفائها. زر + يضيف خدمة جديدة خاصة فيك.</div><div class="list">' + list.map((s) => {
      const hidden = S.settings.hidden.indexOf(s.id) >= 0; const c = catOf(s.cat);
      return '<div class="item" data-a="edit-svc" data-id="' + esc(s.id) + '" style="' + (hidden ? 'opacity:.5' : '') + '"><div class="ic" style="--c:' + c.color + '">' + ic(c.icon) + '</div><div class="t"><b>' + esc(s.name) + '</b><small>' + (s.custom ? 'خدمة مضافة · ' : '') + (hidden ? 'مخفية · ' : '') + (feeOf(s) !== '' ? 'أجرتك ' + money(feeOf(s)) + ' ' + CUR : 'بدون سعر') + '</small></div>' + ic('pencil', 'chev') + '</div>';
    }).join('') + '</div></div>';
  }
  pManage.after = function () { const i = $('#mgQ'); let t; i.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { UI.manageQ = i.value; render(); const n = $('#mgQ'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); }); };

  function pSettings() {
    const st = S.settings;
    return topbar('الإعدادات', true) + '<div class="page"><form id="setForm" class="card" style="padding:14px">' +
      '<div class="field"><label>اسم المكتب (يظهر على الفاتورة)</label><input name="office" value="' + esc(st.office) + '"></div>' +
      '<div class="grid2"><div class="field"><label>اسم صاحب المكتب</label><input name="owner" value="' + esc(st.owner) + '"></div><div class="field"><label>هاتف المكتب</label><input name="phone" inputmode="tel" value="' + esc(st.phone) + '"></div></div>' +
      '<div class="field"><label>العنوان</label><input name="address" value="' + esc(st.address) + '"></div>' +
      '<div class="field"><label>نص أسفل الفاتورة</label><input name="footer" value="' + esc(st.footer) + '"></div>' +
      '<div class="field"><label>التذكير قبل الجلسة</label><select name="remindDefault">' + [[0, 'بدون'], [60, 'قبل ساعة'], [180, 'قبل 3 ساعات'], [1440, 'قبل يوم'], [2880, 'قبل يومين']].map((x) => '<option value="' + x[0] + '"' + (+st.remindDefault === x[0] ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select></div>' +
      '<button class="btn pri block" type="submit">' + ic('check') + 'حفظ</button></form>' +
      (P.kind === 'web' ? '<div class="dayhead">الحفظ</div><div class="list"><div class="item" data-a="cloud-info"><div class="ic" style="--c:' + (CLOUD.on ? '#16a34a' : '#64748b') + '">' + ic(CLOUD.on ? 'cloud-check' : 'cloud-off') + '</div><div class="t"><b>' + (CLOUD.on ? 'محفوظ بحسابك ومتزامن' : (FRAMED ? 'الحفظ على هذا المتصفح فقط' : 'محفوظ على هذا الجهاز')) + '</b><small>' + (CLOUD.on ? 'افتح نفس الرابط من أي جهاز وبتلاقي بياناتك' : (FRAMED ? 'افتح الرابط وأنت مسجّل دخول على Claude' : 'خذ نسخة احتياطية بشكل دوري وانقلها لأي جهاز')) + '</small></div></div></div>' : '') +
      (hasLegacy() ? '<div class="dayhead">بيانات قديمة</div><div class="list"><div class="item" data-a="unlock-legacy"><div class="ic" style="--c:#c8902f">' + ic('key-round') + '</div><div class="t"><b>فك البيانات القديمة</b><small>اختياري — بس إذا بدك بيانات أدخلتها وقت كان في تسجيل دخول</small></div></div></div>' : '') +
      '<div class="dayhead">الفاتورة والتسجيل التلقائي</div><div class="list">' +
      '<div class="item"><div class="ic" style="--c:#0e5a74">' + ic('printer') + '</div><div class="t"><b>حجم الطباعة الافتراضي</b><small>بتقدر تغيّره من شاشة الفاتورة</small></div><select class="mini-sel" data-set="printSize">' + SIZES.map((z) => '<option value="' + z[0] + '"' + ((st.printSize || '80') === z[0] ? ' selected' : '') + '>' + z[1] + '</option>').join('') + '</select></div>' +
      '<div class="item" data-a="toggle-capture"><div class="ic" style="--c:' + (st.capture !== false ? '#16a34a' : '#64748b') + '">' + ic('scan-line') + '</div><div class="t"><b>التقاط بيانات الزبون من المواقع</b><small>' + (P.kind === 'web' ? 'بيشتغل بتطبيق الأندرويد والويندوز فقط' : (st.capture !== false ? 'مفعّل — الاسم والرقم الوطني والهاتف بينحفظوا لحالهم' : 'موقوف')) + '</small></div><span class="switch' + (st.capture !== false ? ' on' : '') + '"></span></div></div>' +
      '<div class="dayhead">الأمان والمظهر</div><div class="list">' +
      '<div class="item" data-a="theme"><div class="ic" style="--c:#334155">' + ic(st.theme === 'dark' ? 'sun' : 'moon') + '</div><div class="t"><b>الوضع ' + (st.theme === 'dark' ? 'الفاتح' : 'الليلي') + '</b><small>تبديل المظهر</small></div></div>' +
      (installEvt ? '<div class="item" data-a="install"><div class="ic" style="--c:#9E1B22">' + ic('download') + '</div><div class="t"><b>تثبيت الموقع كتطبيق</b><small>أيقونة على الشاشة الرئيسية ويشتغل بدون نت</small></div></div>' : '') +
      '<div class="item" data-a="notify"><div class="ic" style="--c:#d97706">' + ic('bell') + '</div><div class="t"><b>تفعيل التنبيهات</b><small>لتذكيرات الجلسات</small></div></div></div>' +
      '<div class="dayhead">النسخ الاحتياطي</div><div class="list">' +
      '<div class="item" data-a="backup"><div class="ic" style="--c:#2563eb">' + ic('download') + '</div><div class="t"><b>أخذ نسخة احتياطية</b><small>ملف واحد فيه كل البيانات والوثائق</small></div></div>' +
      '<label class="item" style="cursor:pointer"><div class="ic" style="--c:#7c3aed">' + ic('upload') + '</div><div class="t"><b>استرجاع نسخة</b><small>يستبدل البيانات الحالية</small></div><input type="file" id="restoreFile" accept=".json,application/json" hidden></label>' +
      '<div class="item" data-a="wipe"><div class="ic" style="--c:#dc2626">' + ic('trash-2') + '</div><div class="t"><b>حذف كل البيانات</b><small>لا يمكن التراجع</small></div></div></div><div style="height:20px"></div></div>';
  }
  pSettings.after = function () {
    $('#setForm').addEventListener('submit', (e) => { e.preventDefault(); const d = formData(e.target); Object.assign(S.settings, { office: d.office || 'النشمي للخدمات', owner: d.owner, phone: d.phone, address: d.address, footer: d.footer, remindDefault: +d.remindDefault }); save(); toast('تم الحفظ'); render(); });
    const ps = $('[data-set="printSize"]'); if (ps) ps.addEventListener('change', () => { S.settings.printSize = ps.value; save(); toast('تم'); });
    $('#restoreFile').addEventListener('change', (e) => { const f = e.target.files[0]; if (f) restore(f); e.target.value = ''; });
  };

  function pAbout() {
    return topbar('عن التطبيق', true) + '<div class="page"><div class="card" style="padding:16px"><h3 style="margin:0 0 6px;display:flex;align-items:center;gap:10px"><span class="logo" style="width:40px;height:40px;display:inline-block">' + logoSvg() + '</span>النشمي للخدمات</h3><p class="muted" style="margin:0 0 10px">تطبيق لإدارة مكتب خدمات: دليل الخدمات الحكومية وغير الحكومية، الزبائن، الطلبات، القضايا، الوثائق، والأرباح.</p>' +
      (P.kind === 'web' ? '<div class="note">' + (CLOUD.on ? 'نسخة الويب: الزبائن والطلبات والقضايا محفوظة بحسابك على Claude وتتزامن بين أجهزتك. الوثائق (الصور) تبقى على الجهاز اللي أضفتها منه.' : (FRAMED ? 'نسخة الويب: البيانات محفوظة بهذا المتصفح فقط وقد تُمسح. افتحها من حسابك على Claude عشان تنحفظ بحسابك.' : 'نسخة الموقع: بياناتك محفوظة على هذا الجهاز والمتصفح. خذ نسخة احتياطية بشكل دوري من الإعدادات، وبتقدر تنقلها لأي جهاز أو للتطبيق.')) + '</div>' : '') +
      '<div class="note">التطبيق غير تابع لأي جهة حكومية. الشهادات والمعاملات تصدر فقط من البوابات الرسمية التي يفتحها التطبيق، والإيصال الذي يطلعه التطبيق هو إيصال خدمة مكتبك وليس إيصالاً حكومياً.</div>' +
      '<p class="muted" style="font-size:13px;margin:0">الروابط والمتطلبات قد تتغير من الجهات الرسمية؛ تقدر تعدّل أي رابط من «إدارة الخدمات». بيانات الزبائن محفوظة على جهازك فقط.</p><p class="muted" style="font-size:12px;margin:10px 0 0">الأيقونات: Lucide — الخطوط: IBM Plex Sans Arabic وريم كوفي</p></div></div>';
  }

  /* ========== أوراق التفاصيل والنماذج ========== */
  function openService(id) {
    const s = svcById(id); if (!s) return;
    const c = catOf(s.cat); const links = linksOf(s); const fav = S.settings.favs.indexOf(s.id) >= 0;
    const body = '<div style="display:flex;gap:8px;align-items:center;margin-bottom:10px"><span class="badge" style="background:' + c.color + '1a;color:' + c.color + '">' + esc(c.name) + '</span>' + (c.nonGov ? '<span class="tag">غير حكومي</span>' : '<span class="tag">حكومي</span>') + (feeOf(s) !== '' ? '<span class="right-gap muted" style="font-size:13px">أجرتك: <b style="color:var(--text)">' + mny(feeOf(s)) + '</b></span>' : '') + '</div>' +
      (s.desc ? '<p style="margin:0 0 12px">' + esc(s.desc) + '</p>' : '') + (s.note ? '<div class="note">' + esc(s.note) + '</div>' : '') +
      (links.length ? '<div class="dayhead" style="margin-top:0">افتح الموقع الرسمي</div>' + links.map((l) => '<a class="linkbtn" href="' + esc(l.u) + '" target="_blank" rel="noopener" data-a="open-url" data-svc="' + esc(s.id) + '" data-id="' + esc(l.u) + '" data-t="' + esc(l.t) + '"><span class="ic">' + ic('globe') + '</span><span style="flex:1;min-width:0">' + esc(l.t) + '<small>' + esc(l.u.replace(/^https?:\/\//, '')) + '</small></span>' + ic('external-link', 'chev') + '</a>').join('') : '') +
      (s.docs && s.docs.length ? '<div class="box"><h4>المطلوب</h4><ul class="checks">' + s.docs.map((d) => '<li>' + ic('circle-check') + '<span>' + esc(d) + '</span></li>').join('') + '</ul></div>' : '') +
      (s.steps && s.steps.length ? '<div class="box"><h4>الخطوات</h4><ol class="steps">' + s.steps.map((d) => '<li>' + esc(d) + '</li>').join('') + '</ol></div>' : '') +
      '<div class="btns"><button class="btn sm" data-a="fav" data-id="' + esc(s.id) + '">' + ic('star') + (fav ? 'إزالة من المفضلة' : 'للمفضلة') + '</button><button class="btn sm" data-a="share-svc" data-id="' + esc(s.id) + '">' + ic('share-2') + 'أرسل المتطلبات</button><button class="btn sm" data-a="edit-svc" data-id="' + esc(s.id) + '">' + ic('pencil') + 'تعديل</button></div>';
    sheet({ title: s.name, body, foot: '<button class="btn pri block" data-a="new-order-svc" data-id="' + esc(s.id) + '">' + ic('file-plus') + 'طلب جديد لزبون</button>' });
  }
  function svcText(s) {
    return 'خدمة: ' + s.name + (s.docs && s.docs.length ? '\nالمطلوب:\n' + s.docs.map((d) => '• ' + d).join('\n') : '') + (s.note ? '\nملاحظة: ' + s.note : '') + '\n\n' + S.settings.office + (S.settings.phone ? ' — ' + S.settings.phone : '');
  }

  function custOptions(sel) { return '<option value="">— بدون / زبون جديد —</option>' + S.customers.slice().sort((a, b) => (a.name || '').localeCompare(b.name || '', 'ar')).map((c) => '<option value="' + c.id + '"' + (c.id === sel ? ' selected' : '') + '>' + esc(c.name) + (c.phone ? ' — ' + esc(c.phone) : '') + '</option>').join(''); }
  function svcOptions(sel) {
    const list = allServices(true);
    return '<option value="">— اختر الخدمة —</option>' + CATS.map((c) => { const it = list.filter((s) => s.cat === c.id); return it.length ? '<optgroup label="' + esc(c.name) + '">' + it.map((s) => '<option value="' + esc(s.id) + '"' + (s.id === sel ? ' selected' : '') + '>' + esc(s.name) + '</option>').join('') + '</optgroup>' : ''; }).join('');
  }

  function orderForm(o, preset) {
    const isNew = !o; o = o || Object.assign({ status: 'new', official: '', fee: '', paid: '', method: 'نقداً' }, preset || {});
    if (isNew && o.serviceId && o.fee === '') o.fee = feeOf(svcById(o.serviceId));
    const body = '<form id="ordForm">' +
      '<div class="field"><label>الزبون</label><select name="customerId" id="of_cust">' + custOptions(o.customerId) + '</select></div>' +
      '<div class="grid2" id="of_newc"' + (o.customerId ? ' hidden' : '') + '><div class="field"><label>اسم زبون جديد</label><input name="newName" placeholder="الاسم"></div><div class="field"><label>هاتفه</label><input name="newPhone" inputmode="tel" placeholder="07xxxxxxxx"></div></div>' +
      '<div class="field"><label>الخدمة</label><select name="serviceId" id="of_svc" required>' + svcOptions(o.serviceId) + '</select></div>' +
      '<div class="field"><label>الحالة</label><select name="status">' + window.ORDER_STATUSES.map((s) => '<option value="' + s.id + '"' + (s.id === o.status ? ' selected' : '') + '>' + s.name + '</option>').join('') + '</select></div>' +
      '<div class="grid2"><div class="field"><label>الرسوم الرسمية (' + CUR + ')</label><input name="official" id="of_off" inputmode="decimal" value="' + esc(o.official) + '" placeholder="0"></div><div class="field"><label>أجرتك (' + CUR + ')</label><input name="fee" id="of_fee" inputmode="decimal" value="' + esc(o.fee) + '" placeholder="0"></div></div>' +
      '<div class="grid2"><div class="field"><label>المدفوع (' + CUR + ')</label><input name="paid" id="of_paid" inputmode="decimal" value="' + esc(o.paid) + '" placeholder="الكل"></div><div class="field"><label>طريقة الدفع</label><select name="method">' + ['نقداً', 'كليك CliQ', 'محفظة', 'آجل'].map((m) => '<option' + (m === o.method ? ' selected' : '') + '>' + m + '</option>').join('') + '</select></div></div>' +
      '<div class="hint" id="of_total" style="margin:-4px 0 12px"></div>' +
      '<div class="field"><label>الرقم المرجعي من الجهة الرسمية</label><input name="ref" value="' + esc(o.ref || '') + '" placeholder="اختياري"></div>' +
      '<div class="field"><label>موعد التسليم</label><input type="date" name="dueDate" value="' + dateInput(o.dueDate) + '"></div>' +
      '<div class="field"><label>ملاحظات</label><textarea name="notes">' + esc(o.notes || '') + '</textarea></div>' + (o.opId ? '<input type="hidden" name="opId" value="' + esc(o.opId) + '">' : '') + '</form>';
    sheet({
      title: isNew ? 'طلب جديد' : 'تعديل طلب #' + o.no, body,
      foot: '<button class="btn pri block" data-a="save-order" data-id="' + (isNew ? '' : o.id) + '">' + ic('check') + 'حفظ الطلب</button>',
      mount(el) {
        const sc = $('#of_cust', el), sv = $('#of_svc', el), fee = $('#of_fee', el), off = $('#of_off', el), paid = $('#of_paid', el);
        const upd = () => { const t = r3(num(off.value) + num(fee.value)); $('#of_total', el).innerHTML = 'المجموع: <b>' + mny(t) + '</b>' + (paid.value !== '' ? ' · المتبقي: <b>' + mny(t - num(paid.value)) + '</b>' : ' · (المدفوع فاضي = دفع كامل)'); };
        sc.addEventListener('change', () => { $('#of_newc', el).hidden = !!sc.value; });
        sv.addEventListener('change', () => { const s = svcById(sv.value); if (s) fee.value = feeOf(s); upd(); });
        [fee, off, paid].forEach((x) => x.addEventListener('input', upd)); upd();
      }
    });
  }
  function saveOrder(id) {
    const f = $('#ordForm'); const d = formData(f);
    if (!d.serviceId) { toast('اختر الخدمة'); return; }
    let cid = d.customerId;
    if (!cid && d.newName) { const c = { id: uid(), name: d.newName, phone: d.newPhone, created: new Date().toISOString() }; S.customers.push(c); cid = c.id; }
    const total = r3(num(d.official) + num(d.fee));
    const prevPaid = id ? num((S.orders.find((x) => x.id === id) || {}).paid) : 0;
    const data = { customerId: cid || '', serviceId: d.serviceId, status: d.status, official: r3(num(d.official)), fee: r3(num(d.fee)), paid: d.paid === '' ? total : r3(num(d.paid)), method: d.method, ref: d.ref, dueDate: d.dueDate ? new Date(d.dueDate + 'T12:00').toISOString() : '', notes: d.notes };
    let o;
    if (id) { o = S.orders.find((x) => x.id === id); Object.assign(o, data, { updated: new Date().toISOString() }); }
    else { o = Object.assign({ id: uid(), no: S.settings.nextNo++, created: new Date().toISOString(), checks: {}, payments: [] }, data); S.orders.push(o); }
    if (!Array.isArray(o.payments)) o.payments = [];
    const diff = r3(num(o.paid) - prevPaid);
    if (diff !== 0) o.payments.push({ at: new Date().toISOString(), amount: diff, method: !o.method || o.method === 'آجل' ? 'نقداً' : o.method });
    if (id) logOp('edit', { orderId: o.id, svcId: o.serviceId, customerId: o.customerId, amount: orderTotal(o) });
    else {
      logOp('order', { orderId: o.id, svcId: o.serviceId, customerId: o.customerId, amount: orderTotal(o) });
      const link = d.opId ? S.ops.find((x) => x.id === d.opId) : S.ops.find((x) => x.type === 'site' && !x.orderId && x.svcId === o.serviceId && Date.now() - new Date(x.at).getTime() < 3 * 3600000);
      if (link) { link.orderId = o.id; if (!link.customerId) link.customerId = o.customerId; }
    }
    if (diff > 0) logOp('pay', { orderId: o.id, customerId: o.customerId, amount: diff, method: o.method });
    save(); closeAll(); render(); toast('تم حفظ الطلب #' + o.no);
    openOrder(o.id);
  }

  function openOrder(id) {
    const o = S.orders.find((x) => x.id === id); if (!o) return;
    const c = custById(o.customerId); const s = svcById(o.serviceId); const st = statusOf(o.status); const due = orderDue(o); const links = s ? linksOf(s) : [];
    o.checks = o.checks || {};
    const body = '<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">' + badge(st) + '<span class="muted" style="font-size:13px">' + esc(fDate(o.created)) + ' · ' + esc(fTime(o.created)) + '</span></div>' +
      '<div class="chips" style="padding:0 0 12px;margin:0 -2px">' + window.ORDER_STATUSES.map((x) => '<button class="chip ' + (x.id === o.status ? 'on' : '') + '" data-a="set-status" data-id="' + o.id + '" data-s="' + x.id + '">' + x.name + '</button>').join('') + '</div>' +
      '<div class="card" style="padding:4px 14px;margin-bottom:12px">' +
      '<div class="kv"><span>الزبون</span><b>' + (c ? '<a href="#customer-' + c.id + '" data-a="goto-cust" data-id="' + c.id + '">' + esc(c.name) + '</a>' : '—') + '</b></div>' + (c && c.phone ? '<div class="kv"><span>الهاتف</span><b class="num">' + esc(c.phone) + '</b></div>' : '') +
      '<div class="kv"><span>الخدمة</span><b>' + esc(s ? s.name : '—') + '</b></div>' + (o.ref ? '<div class="kv"><span>الرقم المرجعي</span><b class="num">' + esc(o.ref) + '</b></div>' : '') + (o.dueDate ? '<div class="kv"><span>موعد التسليم</span><b>' + esc(fDate(o.dueDate)) + '</b></div>' : '') +
      '<div class="kv"><span>الرسوم الرسمية</span><b>' + mny(o.official) + '</b></div><div class="kv"><span>أجرتك</span><b>' + mny(o.fee) + '</b></div><div class="kv"><span>المجموع</span><b>' + mny(orderTotal(o)) + '</b></div><div class="kv"><span>المدفوع (' + esc(o.method || '') + ')</span><b>' + mny(o.paid) + '</b></div>' + (due > 0 ? '<div class="kv"><span>المتبقي</span><b style="color:var(--bad)">' + mny(due) + '</b></div>' : '') + (o.notes ? '<div class="kv"><span>ملاحظات</span><b>' + esc(o.notes) + '</b></div>' : '') + '</div>' +
      (s && s.docs && s.docs.length ? '<div class="box"><h4>تجهيز المتطلبات</h4>' + s.docs.map((d, i) => '<label style="display:flex;gap:8px;align-items:center;padding:4px 0;font-size:14px"><input type="checkbox" data-chk="' + i + '"' + (o.checks[i] ? ' checked' : '') + ' style="width:18px;height:18px;accent-color:var(--brand)">' + esc(d) + '</label>').join('') + '</div>' : '') +
      (links.length ? links.map((l) => '<a class="linkbtn" href="' + esc(l.u) + '" target="_blank" rel="noopener" data-a="open-url" data-order="' + o.id + '" data-svc="' + esc(o.serviceId) + '" data-id="' + esc(l.u) + '" data-t="' + esc(l.t) + '"><span class="ic">' + ic('globe') + '</span><span style="flex:1">قدّم على ' + esc(l.t) + '</span>' + ic('external-link', 'chev') + '</a>').join('') : '') +
      '<div class="btns" style="margin-top:6px">' + (due > 0 ? '<button class="btn sm" data-a="pay-full" data-id="' + o.id + '">' + ic('wallet') + 'استلام الباقي</button>' : '') + '<button class="btn sm" data-a="receipt" data-id="' + o.id + '">' + ic('printer') + 'الفاتورة</button>' + (c && c.phone ? '<button class="btn sm wa" data-a="send-inv-wa" data-id="' + o.id + '">' + ic('message-circle') + 'فاتورة واتساب</button><button class="btn sm" data-a="wa-order" data-id="' + o.id + '">' + ic('message-circle') + 'رسالة حالة</button>' : '') + '<button class="btn sm" data-a="edit-order" data-id="' + o.id + '">' + ic('pencil') + 'تعديل</button><button class="btn sm bad" data-a="del-order" data-id="' + o.id + '">' + ic('trash-2') + '</button></div>';
    sheet({
      title: 'طلب #' + o.no, body,
      mount(el) { $$('[data-chk]', el).forEach((cb) => cb.addEventListener('change', () => { o.checks[cb.dataset.chk] = cb.checked; save(); })); }
    });
  }
  const SIZES = [['58', '58 مم'], ['80', '80 مم'], ['A5', 'A5'], ['A4', 'A4']];
  const blobToDataURL = (b) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });
  function invoiceHTML(o, size) {
    const c = custById(o.customerId); const s = svcById(o.serviceId); const st = S.settings; const due = orderDue(o);
    const m = (v) => money(v) + ' ' + CUR;
    const contact = esc([st.address, st.phone].filter(Boolean).join(' · '));
    if (size === '58' || size === '80') {
      const kv = (k, v, cls) => '<div class="t-kv' + (cls ? ' ' + cls : '') + '"><span>' + k + '</span><b>' + v + '</b></div>';
      return '<div class="inv inv-t s' + size + '" dir="rtl"><div class="t-logo">' + logoSvg() + '</div><h1>' + esc(st.office) + '</h1>' + (contact ? '<div class="t-c">' + contact + '</div>' : '') +
        '<div class="t-title">فاتورة رقم <span class="num">' + o.no + '</span></div><div class="t-c">' + esc(fDate(o.created) + ' · ' + fTime(o.created)) + '</div><hr>' +
        kv('الزبون', esc(c ? c.name : '—')) + (c && c.phone ? kv('الهاتف', '<span class="num">' + esc(c.phone) + '</span>') : '') + kv('الخدمة', esc(s ? s.name : '—')) + (o.ref ? kv('المرجع', '<span class="num">' + esc(o.ref) + '</span>') : '') + '<hr>' +
        kv('رسوم رسمية', m(o.official)) + kv('أجرة الخدمة', m(o.fee)) + kv('المجموع', m(orderTotal(o)), 'big') + kv('المدفوع' + (o.method ? ' (' + esc(o.method) + ')' : ''), m(o.paid)) + (due > 0 ? kv('المتبقي', m(due), 'due') : '') +
        '<hr><div class="t-foot">' + esc(st.footer || '') + '<br><small>فاتورة خدمة صادرة عن المكتب وليست إيصالاً حكومياً</small></div></div>';
    }
    return '<div class="inv inv-p s' + size + '" dir="rtl"><header class="p-head"><div class="p-brand"><span class="p-logo">' + logoSvg() + '</span><div><h1>' + esc(st.office) + '</h1><small>' + (contact || 'مكتب خدمات حكومية وغير حكومية') + '</small></div></div>' +
      '<div class="p-title"><h2>فاتورة</h2><div>رقم: <b class="num">' + o.no + '</b></div><div>التاريخ: <b>' + esc(fDate(o.created)) + '</b></div></div></header>' +
      '<section class="p-parties"><div class="p-box"><h4>بيانات الزبون</h4><div><b>' + esc(c ? c.name : '—') + '</b></div>' + (c && c.phone ? '<div class="num">' + esc(c.phone) + '</div>' : '') + (c && c.nid ? '<div>الرقم الوطني: <span class="num">' + esc(c.nid) + '</span></div>' : '') + '</div>' +
      '<div class="p-box"><h4>تفاصيل الخدمة</h4><div><b>' + esc(s ? s.name : '—') + '</b></div>' + (o.ref ? '<div>الرقم المرجعي: <span class="num">' + esc(o.ref) + '</span></div>' : '') + '<div>الحالة: ' + esc(statusOf(o.status).name) + '</div></div></section>' +
      '<table class="p-table"><thead><tr><th>#</th><th>البيان</th><th>المبلغ</th></tr></thead><tbody><tr><td>1</td><td>رسوم رسمية — ' + esc(s ? s.name : '') + '</td><td>' + m(o.official) + '</td></tr><tr><td>2</td><td>أجرة الخدمة</td><td>' + m(o.fee) + '</td></tr></tbody></table>' +
      '<div class="p-totals"><div><span>المجموع</span><b>' + m(orderTotal(o)) + '</b></div><div><span>المدفوع' + (o.method ? ' (' + esc(o.method) + ')' : '') + '</span><b>' + m(o.paid) + '</b></div>' + (due > 0 ? '<div class="due"><span>المتبقي</span><b>' + m(due) + '</b></div>' : '<div class="paid"><span>الحالة</span><b>مدفوعة بالكامل</b></div>') + '</div>' +
      (o.notes ? '<div class="p-notes"><b>ملاحظات:</b> ' + esc(o.notes) + '</div>' : '') +
      '<footer class="p-foot"><div class="p-sign"><span>توقيع وختم المكتب</span></div><p>' + esc(st.footer || '') + '</p><p class="p-legal">فاتورة خدمة صادرة عن المكتب وليست إيصالاً حكومياً</p></footer></div>';
  }
  function receiptText(o) {
    const c = custById(o.customerId); const s = svcById(o.serviceId); const due = orderDue(o);
    return '*' + S.settings.office + '*\nفاتورة رقم ' + o.no + ' — ' + fDate(o.created) + '\nالزبون: ' + (c ? c.name : '—') + '\nالخدمة: ' + (s ? s.name : '—') + (o.ref ? '\nالرقم المرجعي: ' + o.ref : '') + '\nرسوم رسمية: ' + money(o.official) + ' ' + CUR + '\nأجرة الخدمة: ' + money(o.fee) + ' ' + CUR + '\n*المجموع: ' + money(orderTotal(o)) + ' ' + CUR + '*\nالمدفوع: ' + money(o.paid) + ' ' + CUR + (due > 0 ? '\nالمتبقي: ' + money(due) + ' ' + CUR : '') + (S.settings.footer ? '\n' + S.settings.footer : '') + (S.settings.phone ? '\n' + S.settings.phone : '');
  }
  async function invoicePNG(o) {
    try { await withTimeout(Promise.all([document.fonts.load('700 30px "Reem Kufi"'), document.fonts.load('600 22px "Plex Arabic"'), document.fonts.load('400 20px "Plex Arabic"')]), 1500); } catch (e) {}
    const c = custById(o.customerId), s = svcById(o.serviceId), st = S.settings, due = orderDue(o);
    const rows1 = [['الزبون', c ? c.name : '—']]; if (c && c.phone) rows1.push(['الهاتف', c.phone]); rows1.push(['الخدمة', s ? s.name : '—']); if (o.ref) rows1.push(['الرقم المرجعي', o.ref]);
    const rows2 = [['رسوم رسمية', money(o.official) + ' ' + CUR], ['أجرة الخدمة', money(o.fee) + ' ' + CUR], ['المجموع', money(orderTotal(o)) + ' ' + CUR, 1], ['المدفوع', money(o.paid) + ' ' + CUR]]; if (due > 0) rows2.push(['المتبقي', money(due) + ' ' + CUR, 2]);
    const W = 720, pad = 44, lh = 48, H = 300 + (rows1.length + rows2.length) * lh + 190;
    const cv = document.createElement('canvas'); const k = 2; cv.width = W * k; cv.height = H * k; const x = cv.getContext('2d'); x.scale(k, k);
    const F = (w, px) => w + ' ' + px + 'px "Plex Arabic", "Segoe UI", Tahoma, sans-serif';
    const FK = (px) => '700 ' + px + 'px "Reem Kufi", "Plex Arabic", sans-serif';
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H);
    const g = x.createLinearGradient(0, 0, 0, 150); g.addColorStop(0, '#9E1B22'); g.addColorStop(1, '#7A1219'); x.fillStyle = g; x.fillRect(0, 0, W, 150);
    x.save(); x.globalAlpha = .09; x.strokeStyle = '#fff'; x.lineWidth = 1.4; for (let i = -150; i < W + 150; i += 22) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 150, 150); x.moveTo(i + 150, 0); x.lineTo(i, 150); x.stroke(); } x.restore();
    x.direction = 'rtl'; x.textAlign = 'center'; x.fillStyle = '#ffffff'; x.font = FK(42); x.fillText(st.office, W / 2, 74);
    x.font = F(400, 20); x.fillText([st.address, st.phone].filter(Boolean).join(' · ') || 'مكتب خدمات حكومية وغير حكومية', W / 2, 112);
    let y = 206; x.fillStyle = '#1D2321'; x.font = FK(30); x.fillText('فاتورة رقم ' + o.no, W / 2, y);
    y += 36; x.fillStyle = '#667085'; x.font = F(400, 20); x.fillText(fDate(o.created) + ' · ' + fTime(o.created), W / 2, y); y += 34;
    const line = () => { x.strokeStyle = '#d0d5dd'; x.lineWidth = 1.5; x.setLineDash([7, 7]); x.beginPath(); x.moveTo(pad, y); x.lineTo(W - pad, y); x.stroke(); x.setLineDash([]); y += 40; };
    const row = (kk, v, strong) => {
      x.direction = 'rtl'; x.textAlign = 'right'; x.fillStyle = '#667085'; x.font = F(400, 22); x.fillText(kk, W - pad, y);
      const kw = x.measureText(kk).width; x.font = F(strong ? 800 : 700, strong === 1 ? 26 : 22); x.fillStyle = strong === 2 ? '#B42318' : strong === 1 ? '#9E1B22' : '#1D2321';
      let t = String(v); const avail = W - 2 * pad - kw - 24; while (t.length > 3 && x.measureText(t).width > avail) t = t.slice(0, -2) + '…';
      x.textAlign = 'left'; x.fillText(t, pad, y); y += lh;
    };
    line(); rows1.forEach((r) => row(r[0], r[1])); y -= 8; line(); rows2.forEach((r) => row(r[0], r[1], r[2])); y -= 8; line();
    x.textAlign = 'center'; x.direction = 'rtl'; x.fillStyle = '#344054'; x.font = F(700, 21); x.fillText(st.footer || 'شكراً لتعاملكم معنا', W / 2, y); y += 32;
    x.fillStyle = '#98a2b3'; x.font = F(400, 16); x.fillText('فاتورة خدمة صادرة عن المكتب وليست إيصالاً حكومياً', W / 2, y);
    return dataURLToBlob(cv.toDataURL('image/png'));
  }
  const withTimeout = (pr, ms) => Promise.race([pr, new Promise((res, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
  async function sendInvoiceWA(o) {
    const c = custById(o.customerId); if (!c || !c.phone) { toast('ضيف رقم هاتف للزبون أول'); return; }
    const text = receiptText(o); logOp('wa', { orderId: o.id, customerId: c.id, svcId: o.serviceId }); save();
    let blob = null; try { blob = await invoicePNG(o); } catch (e) {}
    if (A && A.shareWhatsApp && blob) { const b64 = (await blobToDataURL(blob)).split(',')[1]; A.shareWhatsApp(waNumber(c.phone), text, b64, 'invoice-' + o.no + '.png'); return; }
    if (blob && D && D.copyImage) { try { await withTimeout(D.copyImage((await blobToDataURL(blob)).split(',')[1]), 2000); toast('صورة الفاتورة منسوخة — الصقها بالمحادثة (Ctrl+V)'); } catch (e) {} }
    else if (blob && !FRAMED && navigator.clipboard && window.ClipboardItem && !/Android|iPhone|iPad/i.test(navigator.userAgent)) { try { await withTimeout(navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blob })]), 1500); toast('صورة الفاتورة منسوخة — الصقها بالمحادثة (Ctrl+V)'); } catch (e) {} }
    whatsapp(c.phone, text);
  }
  async function shareInvoiceImage(o) {
    const blob = await invoicePNG(o); const name = 'invoice-' + o.no + '.png'; const b64 = (await blobToDataURL(blob)).split(',')[1];
    if (A && A.shareImage) { A.shareImage(b64, name, receiptText(o)); return; }
    try { const file = new File([blob], name, { type: 'image/png' }); if (!FRAMED && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: receiptText(o) }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    P.saveB64(name, 'image/png', b64);
  }
  function openReceipt(id) {
    const o = S.orders.find((x) => x.id === id); if (!o) return; const c = custById(o.customerId);
    let size = S.settings.printSize || '80';
    sheet({
      title: 'فاتورة #' + o.no,
      body: '<div class="seg" id="szSeg">' + SIZES.map((z) => '<button type="button" data-s="' + z[0] + '">' + z[1] + '</button>').join('') + '</div><div class="inv-prev" id="invPrev"></div>',
      foot: '<button class="btn" data-a="share-receipt" data-id="' + o.id + '" title="نص">' + ic('copy') + '</button><button class="btn" data-a="inv-image" data-id="' + o.id + '">' + ic('image') + 'صورة</button>' + (c && c.phone ? '<button class="btn wa" data-a="send-inv-wa" data-id="' + o.id + '">' + ic('message-circle') + 'واتساب</button>' : '') + '<button class="btn pri block" data-a="print-receipt" data-id="' + o.id + '">' + ic('printer') + 'طباعة / PDF</button>',
      mount(el) {
        const ft = $('.ft', el); if (ft) { ft.style.flexWrap = 'wrap'; const pb = $('[data-a="print-receipt"]', ft); if (pb) pb.style.flexBasis = '100%'; }
        const draw = () => {
          const pv = $('#invPrev', el); pv.className = 'inv-prev pv-' + size; pv.innerHTML = invoiceHTML(o, size);
          const inv = $('.inv', pv);
          if (size === 'A4' || size === 'A5') { const w = size === 'A4' ? 794 : 560; inv.style.width = w + 'px'; inv.style.zoom = String(Math.min(1, (pv.clientWidth - 30) / w)); }
          $$('#szSeg button', el).forEach((b) => b.classList.toggle('on', b.dataset.s === size));
        };
        $('#szSeg', el).addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; size = b.dataset.s; S.settings.printSize = size; save(); draw(); });
        draw();
      }
    });
  }
  function orderWaText(o) {
    const c = custById(o.customerId); const s = svcById(o.serviceId); const st = statusOf(o.status); const due = orderDue(o);
    return 'مرحباً ' + (c ? c.name : '') + '،\nطلبك (' + (s ? s.name : '') + ') رقم ' + o.no + ' حالته الآن: ' + st.name + '.' + (o.ref ? '\nالرقم المرجعي: ' + o.ref : '') + (due > 0 ? '\nالمبلغ المتبقي: ' + money(due) + ' ' + CUR : '') + '\n\n' + S.settings.office + (S.settings.phone ? ' — ' + S.settings.phone : '');
  }

  function custForm(c) {
    const isNew = !c; c = c || {};
    sheet({
      title: isNew ? 'زبون جديد' : 'تعديل زبون',
      body: '<form id="custForm"><div class="field"><label>الاسم الكامل *</label><input name="name" required value="' + esc(c.name || '') + '"></div><div class="grid2"><div class="field"><label>الهاتف</label><input name="phone" inputmode="tel" value="' + esc(c.phone || '') + '" placeholder="07xxxxxxxx"></div><div class="field"><label>الرقم الوطني</label><input name="nid" inputmode="numeric" value="' + esc(c.nid || '') + '"></div></div><div class="field"><label>العنوان</label><input name="address" value="' + esc(c.address || '') + '"></div><div class="field"><label>ملاحظات</label><textarea name="notes">' + esc(c.notes || '') + '</textarea></div></form>',
      foot: (isNew ? '' : '<button class="btn bad" data-a="del-cust" data-id="' + c.id + '">' + ic('trash-2') + '</button>') + '<button class="btn pri block" data-a="save-cust" data-id="' + (c.id || '') + '">' + ic('check') + 'حفظ</button>'
    });
  }
  function saveCust(id) {
    const d = formData($('#custForm')); if (!d.name) { toast('اكتب الاسم'); return; }
    let c;
    if (id) { c = custById(id); Object.assign(c, d); } else { c = Object.assign({ id: uid(), created: new Date().toISOString() }, d); S.customers.push(c); }
    save(); closeAll(); toast('تم الحفظ'); go('#customer-' + c.id);
  }

  function caseForm(k, preset) {
    const isNew = !k; k = k || Object.assign({ status: 'جارية', type: 'حقوق', remind: S.settings.remindDefault }, preset || {});
    sheet({
      title: isNew ? 'قضية جديدة' : 'تعديل قضية',
      body: '<form id="caseForm"><div class="field"><label>عنوان القضية / الأطراف</label><input name="title" value="' + esc(k.title || '') + '" placeholder="مثال: فلان ضد فلان"></div>' +
        '<div class="field"><label>الزبون</label><select name="customerId">' + custOptions(k.customerId).replace('— بدون / زبون جديد —', '— بدون —') + '</select></div>' +
        '<div class="grid2"><div class="field"><label>رقم الدعوى</label><input name="number" value="' + esc(k.number || '') + '"></div><div class="field"><label>المحكمة</label><input name="court" value="' + esc(k.court || '') + '" placeholder="صلح عمّان"></div></div>' +
        '<div class="grid2"><div class="field"><label>النوع</label><select name="type">' + window.CASE_TYPES.map((t) => '<option' + (t === k.type ? ' selected' : '') + '>' + t + '</option>').join('') + '</select></div><div class="field"><label>الصفة</label><select name="role">' + ['', 'مدعي', 'مدعى عليه', 'مشتكي', 'مشتكى عليه', 'محكوم له', 'محكوم عليه'].map((t) => '<option' + (t === (k.role || '') ? ' selected' : '') + '>' + t + '</option>').join('') + '</select></div></div>' +
        '<div class="field"><label>المحامي</label><input name="lawyer" value="' + esc(k.lawyer || '') + '"></div>' +
        '<div class="grid2"><div class="field"><label>الجلسة القادمة</label><input type="datetime-local" name="next" value="' + localInput(k.next) + '"></div><div class="field"><label>التذكير</label><select name="remind">' + [[0, 'بدون'], [60, 'قبل ساعة'], [180, 'قبل 3 ساعات'], [1440, 'قبل يوم'], [2880, 'قبل يومين']].map((x) => '<option value="' + x[0] + '"' + (+k.remind === x[0] ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select></div></div>' +
        '<div class="field"><label>الحالة</label><select name="status">' + ['جارية', 'مؤجلة', 'محكومة', 'منتهية', 'مسقطة'].map((t) => '<option' + (t === k.status ? ' selected' : '') + '>' + t + '</option>').join('') + '</select></div>' +
        '<div class="field"><label>ملاحظات</label><textarea name="notes">' + esc(k.notes || '') + '</textarea></div></form>',
      foot: '<button class="btn pri block" data-a="save-case" data-id="' + (isNew ? '' : k.id) + '">' + ic('check') + 'حفظ</button>'
    });
  }
  function scheduleCase(k) {
    P.cancel('case-' + k.id);
    if (!k.next || !+k.remind) return;
    const at = new Date(k.next).getTime() - (+k.remind) * 60000;
    const c = custById(k.customerId);
    P.schedule('case-' + k.id, at, 'تذكير جلسة: ' + (k.title || k.number || 'قضية'), [k.court, fDay(k.next) + ' ' + fTime(k.next), c && c.name].filter(Boolean).join(' · '));
  }
  function saveCase(id) {
    const d = formData($('#caseForm'));
    if (!d.title && !d.number) { toast('اكتب عنوان القضية أو رقمها'); return; }
    const data = { title: d.title, customerId: d.customerId, number: d.number, court: d.court, type: d.type, role: d.role, lawyer: d.lawyer, next: d.next ? new Date(d.next).toISOString() : '', remind: +d.remind, status: d.status, notes: d.notes };
    let k;
    if (id) {
      k = S.cases.find((x) => x.id === id);
      if (k.next && k.next !== data.next) { k.history = k.history || []; k.history.unshift({ at: k.next, note: 'جلسة سابقة' }); }
      Object.assign(k, data);
    } else { k = Object.assign({ id: uid(), created: new Date().toISOString(), history: [] }, data); S.cases.push(k); }
    save(); scheduleCase(k); if (k.next && +k.remind) P.askNotify(); closeAll(); render(); toast('تم الحفظ');
  }
  function openCase(id) {
    const k = S.cases.find((x) => x.id === id); if (!k) return; const c = custById(k.customerId);
    const body = '<div class="card" style="padding:4px 14px;margin-bottom:12px">' +
      [['رقم الدعوى', k.number], ['المحكمة', k.court], ['النوع', k.type], ['الصفة', k.role], ['المحامي', k.lawyer], ['الحالة', k.status]].filter((x) => x[1]).map((x) => '<div class="kv"><span>' + x[0] + '</span><b>' + esc(x[1]) + '</b></div>').join('') +
      (c ? '<div class="kv"><span>الزبون</span><b><a href="#customer-' + c.id + '" data-a="goto-cust" data-id="' + c.id + '">' + esc(c.name) + '</a></b></div>' : '') +
      '<div class="kv"><span>الجلسة القادمة</span><b>' + (k.next ? esc(fDay(k.next) + ' · ' + fTime(k.next)) : '—') + '</b></div>' + (k.notes ? '<div class="kv"><span>ملاحظات</span><b>' + esc(k.notes) + '</b></div>' : '') + '</div>' +
      ((k.history || []).length ? '<div class="box"><h4>الجلسات السابقة</h4>' + k.history.map((h) => '<div class="kv"><span>' + esc(fDate(h.at)) + '</span><b>' + esc(h.note || '') + '</b></div>').join('') + '</div>' : '') +
      '<a class="linkbtn" href="' + esc(linkUrl('mojServices')) + '" target="_blank" rel="noopener" data-a="open-link" data-id="mojServices"><span class="ic">' + ic('scale') + '</span><span style="flex:1">استعلم عن الدعوى في خدمات العدل</span>' + ic('external-link', 'chev') + '</a>' +
      '<div class="btns">' + (c && c.phone && k.next ? '<button class="btn sm wa" data-a="wa-case" data-id="' + k.id + '">' + ic('message-circle') + 'ذكّر الزبون</button>' : '') + '<button class="btn sm" data-a="edit-case" data-id="' + k.id + '">' + ic('calendar-clock') + 'تحديث الجلسة</button><button class="btn sm bad" data-a="del-case" data-id="' + k.id + '">' + ic('trash-2') + '</button></div>';
    sheet({ title: k.title || ('دعوى ' + (k.number || '')), body });
  }

  function docForm(customerId) {
    sheet({
      title: 'إضافة وثيقة',
      body: '<form id="docForm"><label class="btn block" style="margin-bottom:12px;cursor:pointer">' + ic('camera') + '<span id="df_name">اختر صورة أو PDF</span><input type="file" name="file" id="df_file" accept="image/*,application/pdf" hidden></label>' +
        '<div class="field"><label>العنوان</label><input name="title" placeholder="مثال: هوية الزبون"></div>' +
        '<div class="grid2"><div class="field"><label>النوع</label><select name="type">' + window.DOC_TYPES.map((t) => '<option>' + t + '</option>').join('') + '</select></div><div class="field"><label>الزبون</label><select name="customerId">' + custOptions(customerId).replace('— بدون / زبون جديد —', '— شخصي / بدون —') + '</select></div></div></form>',
      foot: '<button class="btn pri block" data-a="save-doc">' + ic('check') + 'حفظ الوثيقة</button>',
      mount(el) { $('#df_file', el).addEventListener('change', (e) => { const f = e.target.files[0]; $('#df_name', el).textContent = f ? f.name : 'اختر صورة أو PDF'; }); }
    });
  }
  function shrinkImage(file) {
    return new Promise((res) => {
      if (!/^image\//.test(file.type) || file.size < 600 * 1024) return res(file);
      const img = new Image(); const u = URL.createObjectURL(file);
      img.onload = () => { const max = 1800; let w = img.width, h = img.height; const k = Math.min(1, max / Math.max(w, h)); w = Math.round(w * k); h = Math.round(h * k); const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(img, 0, 0, w, h); URL.revokeObjectURL(u); cv.toBlob((b) => res(b || file), 'image/jpeg', 0.85); };
      img.onerror = () => { URL.revokeObjectURL(u); res(file); };
      img.src = u;
    });
  }
  function saveDoc() {
    const form = $('#docForm'); const f = $('#df_file').files[0]; if (!f) { toast('اختر ملف'); return; }
    const d = formData(form);
    shrinkImage(f).then((blob) => IDB.put({ id: uid(), title: d.title || d.type, type: d.type, customerId: d.customerId, mime: blob.type || f.type, name: f.name, blob, created: new Date().toISOString() })).then(() => { closeAll(); render(); toast('تم حفظ الوثيقة'); }, () => toast('تعذر الحفظ'));
  }
  function openDoc(id) {
    IDB.all().then((docs) => {
      const d = (docs || []).find((x) => x.id === id); if (!d) return; const u = URL.createObjectURL(d.blob); const c = custById(d.customerId);
      sheet({
        title: d.title || d.type,
        body: (/^image\//.test(d.mime) ? '<img src="' + u + '" style="width:100%;border-radius:14px;display:block;margin-bottom:12px" alt="">' : '<div class="box" style="text-align:center">' + ic('file-text') + '<div>' + esc(d.name || 'PDF') + '</div></div>') +
          '<div class="kv"><span>النوع</span><b>' + esc(d.type) + '</b></div>' + (c ? '<div class="kv"><span>الزبون</span><b>' + esc(c.name) + '</b></div>' : '') + '<div class="kv"><span>أضيفت</span><b>' + esc(fDate(d.created)) + '</b></div>',
        foot: '<button class="btn bad" data-a="del-doc" data-id="' + d.id + '">' + ic('trash-2') + '</button><button class="btn pri block" data-a="dl-doc" data-id="' + d.id + '">' + ic('download') + 'حفظ / فتح</button>',
        onClose: () => setTimeout(() => URL.revokeObjectURL(u), 400)
      });
    });
  }
  const dataURLToBlob = (s) => { const m = /^data:([^;]+);base64,(.*)$/.exec(s); const bin = atob(m[2]); const a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new Blob([a], { type: m[1] }); };

  function svcForm(id) {
    const s = id ? svcById(id) : null; const custom = !s || s.custom; const st = S.settings;
    const linkRows = s ? linksOf(s) : [];
    let body = '<form id="svcForm">';
    if (custom) {
      body += '<div class="field"><label>اسم الخدمة *</label><input name="name" value="' + esc(s ? s.name : '') + '"></div>' +
        '<div class="field"><label>القسم</label><select name="cat">' + CATS.map((c) => '<option value="' + c.id + '"' + (s && s.cat === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('') + '</select></div>' +
        '<div class="field"><label>وصف قصير</label><input name="desc" value="' + esc(s ? s.desc : '') + '"></div>' +
        '<div class="field"><label>المطلوب (كل سطر بند)</label><textarea name="docs">' + esc(s ? (s.docs || []).join('\n') : '') + '</textarea></div>' +
        '<div class="field"><label>الخطوات (كل سطر خطوة)</label><textarea name="steps">' + esc(s ? (s.steps || []).join('\n') : '') + '</textarea></div>' +
        '<div class="field"><label>الروابط (كل سطر: الاسم | الرابط)</label><textarea name="links" dir="auto" placeholder="سند | https://www.sanad.gov.jo">' + esc(s ? (s.links || []).map((l) => (l.t || '') + ' | ' + (l.u || '')).join('\n') : '') + '</textarea></div>';
    } else {
      body += '<div class="note">خدمة أساسية: تقدر تعدّل أجرتك وروابطها أو تخفيها.</div>' + linkRows.map((l) => '<div class="field"><label>رابط: ' + esc(l.t) + '</label><input name="link_' + esc(l.key) + '" dir="ltr" value="' + esc(l.u) + '"></div>').join('');
    }
    body += '<div class="field"><label>أجرتك الافتراضية (' + CUR + ')</label><input name="fee" inputmode="decimal" placeholder="بدون سعر" value="' + esc(s ? feeOf(s) : '') + '"></div>' +
      (s ? '<label style="display:flex;gap:8px;align-items:center;font-weight:700"><input type="checkbox" name="hidden"' + (st.hidden.indexOf(s.id) >= 0 ? ' checked' : '') + ' style="width:18px;height:18px">إخفاء الخدمة من القوائم</label>' : '') + '</form>';
    sheet({
      title: s ? 'تعديل: ' + s.name : 'خدمة جديدة', body,
      foot: (s && s.custom ? '<button class="btn bad" data-a="del-svc" data-id="' + esc(s.id) + '">' + ic('trash-2') + '</button>' : '') + (s && !s.custom ? '<button class="btn" data-a="reset-svc" data-id="' + esc(s.id) + '">استرجاع الأصل</button>' : '') + '<button class="btn pri block" data-a="save-svc" data-id="' + (s ? esc(s.id) : '') + '">' + ic('check') + 'حفظ</button>'
    });
  }
  function saveSvc(id) {
    const form = $('#svcForm'); const d = formData(form); const hidden = !!(form.elements.hidden && form.elements.hidden.checked);
    const st = S.settings; let s = id ? svcById(id) : null;
    if (!s || s.custom) {
      if (!d.name) { toast('اكتب اسم الخدمة'); return; }
      const lines = (t) => String(t || '').split('\n').map((x) => x.trim()).filter(Boolean);
      const links = lines(d.links).map((l) => { const p = l.split('|'); const u = (p.length > 1 ? p.slice(1).join('|') : p[0]).trim(); return { t: p.length > 1 ? p[0].trim() : 'الموقع', u: /^https?:\/\//.test(u) ? u : 'https://' + u }; });
      const data = { name: d.name, cat: d.cat, desc: d.desc, docs: lines(d.docs), steps: lines(d.steps), links, tags: d.name };
      if (s) Object.assign(S.custom.find((x) => x.id === s.id), data); else { s = Object.assign({ id: 'c_' + uid() }, data); S.custom.push(s); }
    } else {
      linksOf(s).forEach((l) => { const v = d['link_' + l.key]; const orig = window.LINKS[l.key] && window.LINKS[l.key].u; const k2 = s.id + ':' + l.key; if (v && v !== orig) st.links[k2] = v; else delete st.links[k2]; });
    }
    if (d.fee !== '' && d.fee != null) st.fees[s.id] = r3(num(d.fee)); else delete st.fees[s.id];
    const hi = st.hidden.indexOf(s.id); if (hidden && hi < 0) st.hidden.push(s.id); if (!hidden && hi >= 0) st.hidden.splice(hi, 1);
    save(); closeAll(); render(); toast('تم الحفظ');
  }

  /* ========== نسخ احتياطي ========== */
  function backup() {
    IDB.all().then((docs) => Promise.all((docs || []).map((d) => blobToDataURL(d.blob).then((data) => { const x = Object.assign({}, d); delete x.blob; x.data = data; return x; })))).then((docs) => {
      const out = JSON.stringify({ app: 'khadamati', version: 1, exported: new Date().toISOString(), state: S, docs });
      const d = new Date(); const name = 'khadamati-backup-' + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '.json';
      P.saveText(name, 'application/json', out);
    });
  }
  function restore(file) {
    const r = new FileReader();
    r.onload = () => {
      let data; try { data = JSON.parse(r.result); } catch (e) { toast('ملف غير صالح'); return; }
      if (data && data.app === 'khadamati' && data.enc) {
        if (!(window.crypto && crypto.subtle)) { toast('النسخة مشفّرة — استرجعها من الموقع'); return; }
        const dec = (pw) => kdf(pw, data.salt, data.iter).then((k) => decBytes(k.key, data.iv, b64d(data.ct))).then((pt) => JSON.parse(new TextDecoder().decode(pt)));
        dec(LEGACY_PASS).then(restoreData, () => askPassword('النسخة مقفلة بكلمة سر ثانية — اكتبها').then((pw) => { if (pw) dec(pw).then(restoreData, () => toast('كلمة السر غلط')); }));
        return;
      }
      restoreData(data);
    };
    r.readAsText(file);
  }
  function restoreData(data) {
    {
      if (!data || data.app !== 'khadamati' || !data.state) { toast('هذا ليس ملف نسخة احتياطية للتطبيق'); return; }
      confirmBox('سيتم استبدال كل البيانات الحالية بالنسخة (' + (data.state.orders || []).length + ' طلب، ' + (data.state.customers || []).length + ' زبون). متابعة؟', 'استرجاع', true).then((ok) => {
        if (!ok) return;
        const base = JSON.parse(JSON.stringify(DEF)); for (const k in base) if (data.state[k] !== undefined) base[k] = k === 'settings' ? Object.assign(base.settings, data.state.settings) : data.state[k];
        S = base; save();
        IDB.clear().then(() => Promise.all((data.docs || []).map((d) => { const x = Object.assign({}, d); x.blob = dataURLToBlob(d.data); delete x.data; return IDB.put(x); }))).then(() => { applyTheme(); S.cases.forEach(scheduleCase); toast('تم الاسترجاع'); go('#home'); });
      });
    }
  }
  function askPassword(title) {
    return new Promise((res) => {
      let done = false;
      const h = sheet({ title: title, body: '<form id="askPw"><div class="field"><label>كلمة السر</label><input type="password" name="p" dir="ltr" autocomplete="current-password" required></div></form>',
        foot: '<button class="btn block" data-x="no">إلغاء</button><button class="btn pri block" data-x="yes">متابعة</button>',
        onClose: () => { if (!done) res(null); },
        mount(el) {
          const inp = $('input', el); setTimeout(() => inp.focus(), 250);
          const ok = () => { done = true; const v = inp.value; h.close(); res(v); };
          $('#askPw', el).addEventListener('submit', (e) => { e.preventDefault(); ok(); });
          el.addEventListener('click', (e) => { const b = e.target.closest('[data-x]'); if (!b) return; if (b.dataset.x === 'yes') ok(); else { done = true; h.close(); res(null); } });
        } });
    });
  }
  function exportCSV() {
    const rows = [['رقم', 'التاريخ', 'الزبون', 'الهاتف', 'الخدمة', 'الحالة', 'رسوم رسمية', 'أجرة', 'المجموع', 'المدفوع', 'المتبقي', 'طريقة الدفع', 'المرجع', 'ملاحظات']];
    S.orders.slice().sort((a, b) => a.no - b.no).forEach((o) => { const c = custById(o.customerId); const s = svcById(o.serviceId); rows.push([o.no, dateInput(o.created), c ? c.name : '', c ? c.phone : '', s ? s.name : '', statusOf(o.status).name, o.official, o.fee, orderTotal(o), o.paid, orderDue(o), o.method, o.ref, o.notes]); });
    const csv = '﻿' + rows.map((r) => r.map((v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"').join(',')).join('\r\n');
    P.saveText('khadamati-orders.csv', 'text/csv', csv);
  }

  /* ========== الأفعال ========== */
  function applyTheme() { document.documentElement.setAttribute('data-theme', S.settings.theme === 'dark' ? 'dark' : 'light'); const m = $('meta[name=theme-color]'); if (m) m.content = S.settings.theme === 'dark' ? '#6E1016' : '#7A1219'; }
  const ACT = {
    'close-sheet': () => { const t = topSheet(); if (t) t.close(); },
    nav: (id) => { closeAll(); go('#' + id); window.scrollTo(0, 0); },
    back: () => { if (history.length > 1) history.back(); else go('#home'); },
    theme: () => { S.settings.theme = S.settings.theme === 'dark' ? 'light' : 'dark'; save(); applyTheme(); render(); },
    cat: (id) => { UI.svcCat = id; go('#services'); window.scrollTo(0, 0); },
    'svc-cat': (id) => { UI.svcCat = id; render(); },
    svc: (id) => openService(id),
    fav: (id) => { const f = S.settings.favs; const i = f.indexOf(id); if (i >= 0) f.splice(i, 1); else f.push(id); save(); closeAll(); render(); toast(i >= 0 ? 'أزيلت من المفضلة' : 'أضيفت للمفضلة'); },
    'share-svc': (id) => P.share(svcText(svcById(id))),
    'open-url': (u, el) => { const ctx = linkCtx(el); const op = siteOp(u, el.dataset.t, ctx); ctx.opId = op.id; P.open(u, el.dataset.t, ctx); },
    'open-link': (k, el) => { const L = window.LINKS[k]; if (!L) return; const ctx = linkCtx(el); const op = siteOp(linkUrl(k), L.t, ctx); ctx.opId = op.id; P.open(linkUrl(k), L.t, ctx); },
    copy: (t) => copy(t),
    'unlock-legacy': () => migrateLegacy(true),
    install: () => { if (!installEvt) return; installEvt.prompt(); installEvt.userChoice.finally(() => { installEvt = null; render(); }); },
    'cloud-info': () => toast(CLOUD.on ? (CLOUD.state === 'error' ? 'ما في اتصال هلأ — التعديلات محفوظة على الجهاز وبتنرفع لحالها' : 'بياناتك محفوظة بحسابك على Claude ومتزامنة بين أجهزتك') : 'الحفظ السحابي غير متاح هنا'),
    'hide-webnote': () => { S.settings.webNote = 1; save(); render(); },
    'new-order': () => orderForm(null),
    'new-order-svc': (id) => { closeAll(); orderForm(null, { serviceId: id }); },
    'new-order-cust': (id) => orderForm(null, { customerId: id }),
    'save-order': (id) => saveOrder(id),
    order: (id) => openOrder(id),
    'edit-order': (id) => { closeAll(); orderForm(S.orders.find((o) => o.id === id)); },
    'del-order': (id) => confirmBox('حذف الطلب نهائياً؟', 'حذف', true).then((ok) => { if (!ok) return; S.orders = S.orders.filter((o) => o.id !== id); save(); closeAll(); render(); toast('تم الحذف'); }),
    'set-status': (id, el) => { const o = S.orders.find((x) => x.id === id); o.status = el.dataset.s; o.updated = new Date().toISOString(); logOp('status', { orderId: id, customerId: o.customerId, svcId: o.serviceId, status: o.status }); if (o.status === 'done' || o.status === 'delivered') S.ops.forEach((x) => { if (x.type === 'site' && x.orderId === id) x.status = 'done'; }); save(); closeAll(); render(); openOrder(id); toast('الحالة: ' + statusOf(o.status).name); },
    'pay-full': (id) => { const o = S.orders.find((x) => x.id === id); const rest = orderDue(o); if (!Array.isArray(o.payments)) o.payments = []; o.payments.push({ at: new Date().toISOString(), amount: rest, method: o.method === 'آجل' ? 'نقداً' : (o.method || 'نقداً') }); o.paid = orderTotal(o); logOp('pay', { orderId: id, customerId: o.customerId, amount: rest }); save(); closeAll(); render(); openOrder(id); toast('تم تسجيل الدفع'); },
    receipt: (id) => openReceipt(id),
    'print-receipt': (id) => { const o = S.orders.find((x) => x.id === id); const sz = S.settings.printSize || '80'; logOp('print', { orderId: id, customerId: o.customerId, size: sz }); save(); P.print(invoiceHTML(o, sz), sz); },
    'share-receipt': (id) => P.share(receiptText(S.orders.find((o) => o.id === id))),
    'send-inv-wa': (id) => sendInvoiceWA(S.orders.find((o) => o.id === id)),
    'inv-image': (id) => shareInvoiceImage(S.orders.find((o) => o.id === id)),
    'wa-order': (id) => { const o = S.orders.find((x) => x.id === id); const c = custById(o.customerId); logOp('wa', { orderId: id, customerId: c.id }); save(); whatsapp(c.phone, orderWaText(o)); },
    'ord-f': (id) => { UI.orderFilter = id; render(); },
    'ord-day': (id) => { UI.ordDay = id; UI.ordLimit = 300; render(); },
    'ops-day': (id) => { UI.opsDay = id; UI.opsLimit = 300; render(); },
    'ops-st': (id) => { UI.opsSt = id; UI.opsLimit = 300; render(); },
    'ops-more': () => { const y = window.scrollY; UI.opsLimit += 500; render(); window.scrollTo(0, y); },
    'ord-more': () => { const y = window.scrollY; UI.ordLimit += 500; render(); window.scrollTo(0, y); },
    op: (id) => openOp(id),
    'op-done': (id) => { const op = S.ops.find((x) => x.id === id); op.status = opDone(op) ? 'plain' : 'done'; save(); closeAll(); render(); toast(op.status === 'done' ? 'تمت ✓' : 'رجعت عادي'); },
    'op-reopen': (id) => { const op = S.ops.find((x) => x.id === id); const ctx = { svcId: op.svcId, orderId: op.orderId, customerId: op.customerId, opId: op.id }; P.open(op.url, op.title, ctx); },
    'op-to-order': (id) => { const op = S.ops.find((x) => x.id === id); closeAll(); orderForm(null, { serviceId: op.svcId || '', customerId: op.customerId || '', opId: op.type === 'site' ? op.id : '' }); },
    'op-del': (id) => { S.ops = S.ops.filter((x) => x.id !== id); save(); closeAll(); render(); },
    'close-day': (id) => { UI.closeDate = id; if (route().page !== 'closing') go('#closing'); else render(); window.scrollTo(0, 0); },
    'close-print': () => { const key = UI.closeDate || todayKey(); const sz = S.settings.printSize || '80'; P.print(closingHTML(closingCalc(key), closingDraft(), sz), sz); },
    'close-wa': () => { const key = UI.closeDate || todayKey(); P.external('https://wa.me/?text=' + encodeURIComponent(closingText(closingCalc(key), closingDraft()))); },
    'toggle-capture': () => { S.settings.capture = S.settings.capture === false; save(); syncCapture(); render(); toast(S.settings.capture ? 'الالتقاط التلقائي مفعّل' : 'الالتقاط التلقائي موقوف'); },
    'new-customer': () => custForm(null),
    'save-cust': (id) => saveCust(id),
    'edit-cust': (id) => custForm(custById(id)),
    'open-cust': (id) => go('#customer-' + id),
    'goto-cust': (id) => { closeAll(); go('#customer-' + id); },
    'del-cust': (id) => confirmBox('حذف الزبون؟ طلباته تبقى محفوظة بدون اسم.', 'حذف', true).then((ok) => { if (!ok) return; S.customers = S.customers.filter((c) => c.id !== id); save(); closeAll(); go('#customers'); toast('تم الحذف'); }),
    call: (p) => P.external('tel:' + p),
    'wa-cust': (id) => { const c = custById(id); whatsapp(c.phone, 'مرحباً ' + c.name + '،\n\n' + S.settings.office); },
    'new-case': (id) => caseForm(null, id ? { customerId: id } : null),
    'save-case': (id) => saveCase(id),
    case: (id) => openCase(id),
    'edit-case': (id) => { closeAll(); caseForm(S.cases.find((k) => k.id === id)); },
    'del-case': (id) => confirmBox('حذف القضية؟', 'حذف', true).then((ok) => { if (!ok) return; P.cancel('case-' + id); S.cases = S.cases.filter((k) => k.id !== id); save(); closeAll(); render(); }),
    'wa-case': (id) => { const k = S.cases.find((x) => x.id === id); const c = custById(k.customerId); whatsapp(c.phone, 'تذكير: جلسة ' + (k.title || ('الدعوى رقم ' + k.number)) + (k.court ? ' في ' + k.court : '') + ' يوم ' + fDay(k.next) + ' الساعة ' + fTime(k.next) + '.\n\n' + S.settings.office); },
    'case-seg': (id) => { UI.caseSeg = id; render(); },
    'new-doc': (id) => docForm(id || (route().page === 'customer' ? route().arg : '')),
    'save-doc': () => saveDoc(),
    doc: (id) => openDoc(id),
    'doc-type': (id) => { UI.docType = id; render(); },
    'dl-doc': (id) => IDB.all().then((docs) => { const d = docs.find((x) => x.id === id); blobToDataURL(d.blob).then((s) => P.saveB64(d.name || (d.title + (/pdf/.test(d.mime) ? '.pdf' : '.jpg')), d.mime, s.split(',')[1])); }),
    'del-doc': (id) => confirmBox('حذف الوثيقة؟', 'حذف', true).then((ok) => { if (!ok) return; IDB.del(id).then(() => { closeAll(); render(); toast('تم الحذف'); }); }),
    period: (id) => { UI.period = id; render(); },
    'export-csv': () => exportCSV(),
    'new-service': () => svcForm(null),
    'edit-svc': (id) => { closeAll(); svcForm(id); },
    'save-svc': (id) => saveSvc(id),
    'del-svc': (id) => confirmBox('حذف الخدمة؟', 'حذف', true).then((ok) => { if (!ok) return; S.custom = S.custom.filter((x) => x.id !== id); save(); closeAll(); render(); }),
    'reset-svc': (id) => { const st = S.settings; delete st.fees[id]; Object.keys(st.links).forEach((k) => { if (k.indexOf(id + ':') === 0) delete st.links[k]; }); const i = st.hidden.indexOf(id); if (i >= 0) st.hidden.splice(i, 1); save(); closeAll(); render(); toast('رجعت القيم الأصلية'); },
    notify: () => { P.askNotify(); toast('إذا ظهر طلب الإذن اضغط سماح'); },
    backup: () => backup(),
    wipe: () => confirmBox('حذف كل الزبائن والطلبات والقضايا والوثائق؟ خذ نسخة احتياطية أولاً.', 'حذف الكل', true).then((ok) => { if (!ok) return; S.cases.forEach((k) => P.cancel('case-' + k.id)); S = JSON.parse(JSON.stringify(DEF)); save(); IDB.clear().then(() => { applyTheme(); go('#home'); toast('تم الحذف'); }); })
  };
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-a]'); if (!el) return;
    const fn = ACT[el.dataset.a]; if (!fn) return;
    if (el.tagName === 'A' && el.target === '_blank' && P.kind === 'web') { if (el.dataset.a === 'open-url' || el.dataset.a === 'open-link') { siteOp(el.href, el.dataset.t || '', linkCtx(el)); } if (el.dataset.a === 'close-sheet') setTimeout(() => fn('', el, e), 50); return; }
    if (el.tagName === 'A') e.preventDefault();
    fn(el.dataset.id || '', el, e);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && topSheet()) topSheet().close(); });
  window.addEventListener('hashchange', () => { closeAll(); render(); window.scrollTo(0, 0); });

  /* زر الرجوع في أندرويد يستدعي هذه الدالة */
  window.appBack = function () {
    if ($('.lock')) return true;
    if (topSheet()) { topSheet().close(); return true; }
    const p = route().page;
    if (p !== 'home') { if (['customer', 'cases', 'docs', 'reports', 'prefs', 'manage', 'about', 'ops', 'closing'].indexOf(p) >= 0 && history.length > 1) history.back(); else go('#home'); return true; }
    if (UI.q) { UI.q = ''; render(); return true; }
    return false;
  };
  window.appResume = function () {
    try { if (A && A.takeCaptured) { const q = A.takeCaptured(); if (q && q !== '[]') window.appCaptured(q); } } catch (e) {} };

  /* ========== تشغيل ========== */
  let installEvt = null;
  if (P.kind === 'web' && !FRAMED) {
    window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; if (route().page === 'prefs') render(); });
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
  }
  /* ========== فك بيانات قديمة كانت مشفّرة بكلمة السر (مرة وحدة) ========== */
  function hasLegacy() { try { return !!localStorage.getItem(KEY_ENC); } catch (e) { return false; } }
  function mergeState(st) {
    const base = JSON.parse(JSON.stringify(DEF));
    for (const k in base) if (st[k] !== undefined) base[k] = k === 'settings' ? Object.assign(base.settings, st.settings) : st[k];
    ['customers', 'orders', 'cases', 'custom', 'ops', 'closings'].forEach((k) => {
      if (!Array.isArray(base[k])) base[k] = [];
      const have = new Set(base[k].map((x) => x.id || x.date));
      (S[k] || []).forEach((x) => { if (!have.has(x.id || x.date)) base[k].push(x); });
    });
    base.settings.nextNo = Math.max(num(base.settings.nextNo), num(S.settings.nextNo), 1);
    if (base.settings.office === 'مكتب الخدمات') base.settings.office = 'النشمي للخدمات';
    S = base; normalize();
  }
  let migrating = false;
  async function migrateLegacy(manual) {
    if (migrating) return;
    let raws = []; try { raws = await IDB.rawAll(); } catch (e) {}
    const encDocs = (raws || []).filter((d) => d.enc);
    const enc = hasLegacy() ? localStorage.getItem(KEY_ENC) : null;
    if (!enc && !encDocs.length) { if (manual) toast('ما في بيانات قديمة مقفلة'); return; }
    if (!(window.crypto && crypto.subtle)) { toast('افتح الموقع عبر رابط https لفك البيانات القديمة'); return; }
    migrating = true;
    try {
      const a = authCfg();
      const tryKey = async (pw) => { const k = await kdf(pw, a.salt, a.iter); if (enc) { const o = JSON.parse(enc); return { k, st: JSON.parse(new TextDecoder().decode(await decBytes(k.key, o.iv, b64d(o.ct)))) }; } await decBytes(k.key, encDocs[0].enc.iv, encDocs[0].enc.ct); return { k, st: null }; };
      let r = null;
      try { r = await tryKey(LEGACY_PASS); } catch (e) { r = null; }
      if (!r) {
        if (!manual) return; // ما بنسأل عن كلمة سر لحالنا
        const pw = await askPassword('البيانات القديمة انقفلت بكلمة سر غيّرتها — اكتبها');
        if (!pw) return;
        r = await tryKey(pw);
      }
      const k = r.k; if (r.st) mergeState(r.st);
      for (const d of encDocs) { try { const pt = await decBytes(k.key, d.enc.iv, d.enc.ct); const x = Object.assign({}, d); delete x.enc; x.blob = new Blob([pt], { type: d.mime }); await IDB.put(x); } catch (e) {} }
      save(); appFlush();
      const saved = await STORE.put(JSON.stringify(S));
      if (!saved && !lsGet()) return; // ما انحفظت — منخلي القديم زي ما هو
      ['khadamati_auth', 'khadamati_fail', KEY_ENC].forEach((x) => { try { localStorage.removeItem(x); } catch (e) {} });
      applyTheme(); render(); toast('تم — بياناتك رجعت وما عاد في تسجيل دخول');
    } catch (e) { toast('كلمة السر غلط — جرّب مرة ثانية من الإعدادات'); }
    finally { migrating = false; }
  }
  let lastAct = Date.now();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { appFlush(); flushIDB(); } });

  let booted = false;
  function boot() {
    applyTheme();
    render();
    S.cases.forEach(scheduleCase);
    if (!booted) { booted = true; setTimeout(cloudInit, 0); }
    lastAct = Date.now();
  }
  syncCapture();
  loadStored().catch(() => {}).then(() => { boot(); syncCapture(); setTimeout(() => migrateLegacy(false), 300); });
})();
