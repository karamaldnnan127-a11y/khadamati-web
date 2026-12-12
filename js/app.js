/* خدماتي — تطبيق مكتب خدمات حكومية وغير حكومية */
(function () {
  'use strict';

  /* ========== أدوات ========== */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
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
    settings: { office: 'مكتب الخدمات', owner: '', phone: '', address: '', footer: 'شكراً لتعاملكم معنا', theme: 'light', pin: '', fees: {}, favs: [], links: {}, hidden: [], nextNo: 1, remindDefault: 1440 },
    customers: [], orders: [], cases: [], custom: []
  };
  /* نسخة الموقع المحمية: تسجيل دخول + تشفير البيانات على الجهاز */
  const KEY_ENC = 'khadamati_v1_enc';
  const AUTHC = window.KH_AUTH || null;
  let NOTFRAMED = true; try { NOTFRAMED = window.self === window.top; } catch (e) { NOTFRAMED = false; }
  const SITE = !!AUTHC && !window.AndroidBridge && !window.desktop;
  let CK = null; // مفتاح التشفير، بالذاكرة فقط
  let memStore = null;
  function lsGet() { try { return localStorage.getItem(KEY); } catch (e) { return memStore; } }
  function lsSet(v) { try { localStorage.setItem(KEY, v); return true; } catch (e) { memStore = v; return false; } }
  function load() {
    const base = JSON.parse(JSON.stringify(DEF));
    if (SITE) return base; // البيانات تنفتح بعد تسجيل الدخول
    try {
      const raw = lsGet();
      if (raw) { const d = JSON.parse(raw); for (const k in base) if (d[k] !== undefined) base[k] = k === 'settings' ? Object.assign(base.settings, d.settings) : d[k]; }
    } catch (e) { /* بيانات تالفة — نبدأ من جديد */ }
    return base;
  }
  let S = load();
  function saveLocal() { if (SITE) { encSave(); return; } if (!lsSet(JSON.stringify(S)) && !saveLocal.warned && !CLOUD.on) { saveLocal.warned = true; toast('التخزين الدائم غير متاح هنا — خذ نسخة احتياطية'); } }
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
  function authCfg() { try { const o = JSON.parse(localStorage.getItem('khadamati_auth') || 'null'); if (o && o.salt && o.hash) return Object.assign({}, AUTHC, o); } catch (e) {} return AUTHC; }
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
    if (!SITE) return list;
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
    open(url, title) {
      if (!url) return;
      if (A) A.openUrl(url, title || '');
      else if (D) D.openUrl(url, title || '');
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
    print(html) {
      $('#print-area').innerHTML = html;
      setTimeout(() => { if (A) A.print('إيصال'); else if (D) D.print(); else if (FRAMED) toast('الطباعة متاحة بتطبيق الأندرويد والويندوز — استخدم «مشاركة نص»'); else window.print(); }, 60);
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
  const feeOf = (s) => s ? (S.settings.fees[s.id] != null ? S.settings.fees[s.id] : (s.f || 0)) : 0;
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
  const TAB_OF = { home: 'home', services: 'services', orders: 'orders', customers: 'customers', customer: 'customers', more: 'more', cases: 'more', docs: 'more', reports: 'more', prefs: 'more', manage: 'more', about: 'more' };
  const UI = { q: '', svcCat: 'all', orderFilter: 'all', orderQ: '', custQ: '', caseSeg: 'upcoming', docType: 'all', period: 'month', manageQ: '' };
  function route() { const h = (location.hash || '#home').slice(1); const i = h.indexOf('-'); const page = i < 0 ? h : h.slice(0, i); const arg = i < 0 ? '' : decodeURIComponent(h.slice(i + 1)); return { page: page || 'home', arg }; }
  function go(h) { if (location.hash === h) render(); else location.hash = h; }

  function renderNav() {
    const tab = TAB_OF[route().page] || 'home';
    $('#nav').innerHTML = TABS.map((t) => '<button class="' + (t.id === tab ? 'on' : '') + '" data-a="nav" data-id="' + t.id + '">' + ic(t.icon) + '<span>' + t.name + '</span></button>').join('');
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
    const r = route(); const app = $('#app');
    const pages = { home: pHome, services: pServices, orders: pOrders, customers: pCustomers, customer: pCustomer, more: pMore, cases: pCases, docs: pDocs, reports: pReports, prefs: pSettings, manage: pManage, about: pAbout };
    const fn = pages[r.page] || pHome;
    app.innerHTML = fn(r.arg);
    renderNav(); renderFab();
    if (fn.after) fn.after(r.arg);
  }

  /* ========== عناصر مشتركة ========== */
  function svcItem(s, extra) {
    const c = catOf(s.cat);
    return '<div class="item" data-a="svc" data-id="' + esc(s.id) + '"><div class="ic" style="background:' + c.color + '">' + ic(c.icon) + '</div><div class="t"><b>' + esc(s.name) + '</b><small>' + esc(extra || s.desc || c.name) + '</small></div>' + (S.settings.favs.indexOf(s.id) >= 0 ? '<span style="color:var(--accent)">' + ic('star') + '</span>' : '') + ic('chevron-left', 'chev') + '</div>';
  }
  function badge(st) { return '<span class="badge" style="background:' + st.color + '1a;color:' + st.color + '">' + esc(st.name) + '</span>'; }
  function orderItem(o) {
    const c = custById(o.customerId); const s = svcById(o.serviceId); const st = statusOf(o.status); const due = orderDue(o);
    return '<div class="item" data-a="order" data-id="' + o.id + '"><div class="ic" style="background:' + catOf(s ? s.cat : '').color + '">' + ic(s ? catOf(s.cat).icon : 'file-text') + '</div><div class="t"><b>' + esc(c ? c.name : (o.customerName || 'بدون زبون')) + '</b><small>' + esc(s ? s.name : (o.serviceName || 'خدمة')) + ' · #' + o.no + '</small></div><div class="end"><b>' + mny(orderTotal(o)) + '</b>' + badge(st) + (due > 0 ? '<div style="font-size:11px;color:var(--bad);margin-top:2px">باقي ' + money(due) + '</div>' : '') + '</div></div>';
  }
  function caseItem(k) {
    const c = custById(k.customerId); const soon = k.next && new Date(k.next).getTime() > Date.now();
    return '<div class="item" data-a="case" data-id="' + k.id + '"><div class="ic" style="background:#7c3aed">' + ic('gavel') + '</div><div class="t"><b>' + esc(k.title || ('دعوى ' + (k.number || ''))) + '</b><small>' + esc([k.court, k.number && ('رقم ' + k.number), c && c.name].filter(Boolean).join(' · ')) + '</small></div><div class="end">' + (soon ? '<b style="font-size:12.5px;color:var(--brand)">' + esc(fShort(k.next)) + '</b><small class="muted" style="font-size:11.5px">' + esc(fTime(k.next)) + '</small>' : '<span class="tag">' + esc(k.status || 'جارية') + '</span>') + '</div></div>';
  }
  function custItem(c) {
    const n = S.orders.filter((o) => o.customerId === c.id).length;
    const due = S.orders.filter((o) => o.customerId === c.id).reduce((a, o) => a + orderDue(o), 0);
    return '<div class="item" data-a="open-cust" data-id="' + c.id + '"><div class="ic" style="background:var(--brand);font-weight:800;font-size:17px">' + esc((c.name || '?').trim().charAt(0)) + '</div><div class="t"><b>' + esc(c.name) + '</b><small class="num" style="text-align:right">' + esc(c.phone || '—') + '</small></div><div class="end"><small class="muted">' + n + ' طلب</small>' + (due > 0 ? '<div style="font-size:11.5px;color:var(--bad)">باقي ' + money(due) + '</div>' : '') + '</div>' + ic('chevron-left', 'chev') + '</div>';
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
    return topbar(S.settings.office, false, cloudBadge() + (SITE ? '<button class="icon-btn" data-a="logout" aria-label="تسجيل الخروج">' + ic('log-out') + '</button>' : '') + '<button class="icon-btn" data-a="theme" aria-label="الوضع">' + ic(S.settings.theme === 'dark' ? 'sun' : 'moon') + '</button><button class="icon-btn" data-a="nav" data-id="prefs" aria-label="الإعدادات">' + ic('settings') + '</button>') +
      '<div class="hero"><small>أرباح اليوم</small><div class="big"><span class="num">' + money(profit) + '</span> <span style="font-size:16px">' + CUR + '</span></div><div class="row"><div class="pill"><b class="num">' + today.length + '</b><span>طلبات اليوم</span></div><div class="pill"><b class="num">' + open + '</b><span>قيد العمل</span></div><div class="pill"><b class="num">' + money(dues) + '</b><span>ذمم على الزبائن</span></div></div></div>' +
      (P.kind === 'web' && FRAMED && !CLOUD.on && CLOUD.state !== 'loading' && !S.settings.webNote ? '<div class="note" style="margin:0 16px 14px;display:flex;gap:8px;align-items:center"><span style="flex:1">نسخة الويب للتجربة: البيانات تبقى بهذا المتصفح فقط. للشغل اليومي استخدم تطبيق الأندرويد أو الويندوز.</span><button class="icon-btn" style="width:32px;height:32px" data-a="hide-webnote" aria-label="إخفاء">' + ic('x') + '</button></div>' : '') +
      '<label class="search">' + ic('search') + '<input id="homeQ" type="search" placeholder="ابحث عن أي خدمة… عدم محكومية، ضمان، جواز" value="' + esc(UI.q) + '" autocomplete="off"></label>' +
      '<div id="homeRes"></div><div id="homeMain">' +
      '<div class="quick"><button data-a="new-order"><span class="ic">' + ic('file-plus') + '</span>طلب جديد</button><button data-a="new-customer"><span class="ic">' + ic('user-plus') + '</span>زبون جديد</button><button data-a="new-case"><span class="ic">' + ic('gavel') + '</span>قضية</button><button data-a="new-doc"><span class="ic">' + ic('camera') + '</span>وثيقة</button></div>' +
      (upcoming.length ? '<div class="sec"><h2>جلسات هذا الأسبوع</h2><button data-a="nav" data-id="cases">الكل</button></div><div class="page list">' + upcoming.slice(0, 3).map(caseItem).join('') + '</div>' : '') +
      '<div class="sec"><h2>' + (favs.length ? 'المفضلة' : 'الأكثر طلباً') + '</h2><button data-a="nav" data-id="services">كل الخدمات</button></div><div class="page list">' + pop.map((s) => svcItem(s)).join('') + '</div>' +
      '<div class="sec"><h2>الأقسام</h2></div><div class="cats">' + CATS.map((c) => '<div class="cat" data-a="cat" data-id="' + c.id + '"><div class="ic" style="background:' + c.color + '">' + ic(c.icon) + '</div><span>' + esc(c.name) + '</span></div>').join('') + '</div>' +
      (recent.length ? '<div class="sec"><h2>آخر الطلبات</h2><button data-a="nav" data-id="orders">الكل</button></div><div class="page list">' + recent.map(orderItem).join('') + '</div>' : '') +
      '</div>';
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
    if (f === 'due') list = list.filter((o) => orderDue(o) > 0); else if (f !== 'all') list = list.filter((o) => o.status === f);
    if (q) list = list.filter((o) => { const c = custById(o.customerId); const s = svcById(o.serviceId); return norm([c && c.name, c && c.phone, s && s.name, o.ref, o.no, o.notes].join(' ')).indexOf(q) >= 0; });
    const cnt = (id) => S.orders.filter((o) => o.status === id).length;
    const chips = '<div class="chips"><button class="chip ' + (f === 'all' ? 'on' : '') + '" data-a="ord-f" data-id="all">الكل ' + S.orders.length + '</button>' + window.ORDER_STATUSES.map((s) => '<button class="chip ' + (f === s.id ? 'on' : '') + '" data-a="ord-f" data-id="' + s.id + '">' + s.name + ' ' + cnt(s.id) + '</button>').join('') + '<button class="chip ' + (f === 'due' ? 'on' : '') + '" data-a="ord-f" data-id="due">عليها ذمم</button></div>';
    let body = ''; let last = '';
    list.forEach((o) => { const d = fDay(sod(o.created)); if (d !== last) { body += '<div class="dayhead">' + esc(d) + '</div>'; last = d; } body += orderItem(o); });
    return topbar('الطلبات') + '<label class="search">' + ic('search') + '<input id="ordQ" type="search" placeholder="اسم، هاتف، رقم طلب، خدمة" value="' + esc(UI.orderQ) + '"></label>' + chips + '<div class="page list">' + (body || empty('file-text', S.orders.length ? 'لا طلبات بهذا الفلتر' : 'ما في طلبات لسا. اضغط + لإضافة أول طلب')) + '</div>';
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

  function pMore() {
    const row = (a, icon, t, s, color) => '<div class="item" data-a="nav" data-id="' + a + '"><div class="ic" style="background:' + color + '">' + ic(icon) + '</div><div class="t"><b>' + t + '</b><small>' + s + '</small></div>' + ic('chevron-left', 'chev') + '</div>';
    const up = S.cases.filter((k) => k.next && new Date(k.next) > new Date()).length;
    return topbar('المزيد') + '<div class="page list">' +
      row('cases', 'gavel', 'القضايا والجلسات', up ? up + ' جلسة قادمة' : 'تابع القضايا ومواعيد الجلسات مع تذكير', '#7c3aed') +
      row('docs', 'folder-lock', 'محفظة الوثائق', 'صور الهويات والشهادات محفوظة على الجهاز', '#0369a1') +
      row('reports', 'chart-column', 'التقارير والأرباح', 'الدخل والذمم والخدمات الأكثر طلباً', '#15803d') +
      row('manage', 'pencil', 'إدارة الخدمات والروابط', 'عدّل الأسعار والروابط وأضف خدمات', '#b45309') +
      row('prefs', 'settings', 'الإعدادات والنسخ الاحتياطي', 'اسم المكتب، القفل، النسخ الاحتياطي', '#475569') +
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
      return '<div class="item" data-a="edit-svc" data-id="' + esc(s.id) + '" style="' + (hidden ? 'opacity:.5' : '') + '"><div class="ic" style="background:' + c.color + '">' + ic(c.icon) + '</div><div class="t"><b>' + esc(s.name) + '</b><small>' + (s.custom ? 'خدمة مضافة · ' : '') + (hidden ? 'مخفية · ' : '') + 'أجرتك ' + money(feeOf(s)) + ' ' + CUR + '</small></div>' + ic('pencil', 'chev') + '</div>';
    }).join('') + '</div></div>';
  }
  pManage.after = function () { const i = $('#mgQ'); let t; i.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { UI.manageQ = i.value; render(); const n = $('#mgQ'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); }); };

  function pSettings() {
    const st = S.settings;
    return topbar('الإعدادات', true) + '<div class="page"><form id="setForm" class="card" style="padding:14px">' +
      '<div class="field"><label>اسم المكتب (يظهر على الإيصال)</label><input name="office" value="' + esc(st.office) + '"></div>' +
      '<div class="grid2"><div class="field"><label>اسم صاحب المكتب</label><input name="owner" value="' + esc(st.owner) + '"></div><div class="field"><label>هاتف المكتب</label><input name="phone" inputmode="tel" value="' + esc(st.phone) + '"></div></div>' +
      '<div class="field"><label>العنوان</label><input name="address" value="' + esc(st.address) + '"></div>' +
      '<div class="field"><label>نص أسفل الإيصال</label><input name="footer" value="' + esc(st.footer) + '"></div>' +
      '<div class="field"><label>التذكير قبل الجلسة</label><select name="remindDefault">' + [[0, 'بدون'], [60, 'قبل ساعة'], [180, 'قبل 3 ساعات'], [1440, 'قبل يوم'], [2880, 'قبل يومين']].map((x) => '<option value="' + x[0] + '"' + (+st.remindDefault === x[0] ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select></div>' +
      (SITE ? '<div class="field"><label>قفل تلقائي بعد عدم الاستخدام</label><select name="autoLock">' + [[5, '5 دقائق'], [15, '15 دقيقة'], [30, '30 دقيقة'], [60, 'ساعة'], [0, 'بدون (لحد ما أسكّر الصفحة)']].map((x) => '<option value="' + x[0] + '"' + ((st.autoLock == null ? 15 : +st.autoLock) === x[0] ? ' selected' : '') + '>' + x[1] + '</option>').join('') + '</select></div>' : '') +
      '<button class="btn pri block" type="submit">' + ic('check') + 'حفظ</button></form>' +
      (SITE ? '<div class="dayhead">الحساب والحماية</div><div class="list"><div class="item" data-a="change-pass"><div class="ic" style="background:#0f766e">' + ic('key-round') + '</div><div class="t"><b>تغيير كلمة السر</b><small>على هذا الجهاز</small></div></div><div class="item" data-a="logout"><div class="ic" style="background:#dc2626">' + ic('log-out') + '</div><div class="t"><b>تسجيل الخروج</b><small>البيانات بتضل مشفّرة على الجهاز</small></div></div></div>' : '') +
      (P.kind === 'web' ? '<div class="dayhead">الحفظ</div><div class="list"><div class="item" data-a="cloud-info"><div class="ic" style="background:' + (CLOUD.on ? '#16a34a' : '#64748b') + '">' + ic(CLOUD.on ? 'cloud-check' : 'cloud-off') + '</div><div class="t"><b>' + (CLOUD.on ? 'محفوظ بحسابك ومتزامن' : (FRAMED ? 'الحفظ على هذا المتصفح فقط' : 'محفوظ على هذا الجهاز')) + '</b><small>' + (CLOUD.on ? 'افتح نفس الرابط من أي جهاز وبتلاقي بياناتك' : (FRAMED ? 'افتح الرابط وأنت مسجّل دخول على Claude' : 'خذ نسخة احتياطية بشكل دوري وانقلها لأي جهاز')) + '</small></div></div></div>' : '') +
      '<div class="dayhead">الأمان والمظهر</div><div class="list">' +
      (SITE ? '' : '<div class="item" data-a="set-pin"><div class="ic" style="background:#0f766e">' + ic('lock') + '</div><div class="t"><b>' + (st.pin ? 'تغيير أو إلغاء رمز القفل' : 'قفل التطبيق برمز') + '</b><small>' + (st.pin ? 'مفعّل' : 'غير مفعّل') + '</small></div></div>') +
      '<div class="item" data-a="theme"><div class="ic" style="background:#334155">' + ic(st.theme === 'dark' ? 'sun' : 'moon') + '</div><div class="t"><b>الوضع ' + (st.theme === 'dark' ? 'الفاتح' : 'الليلي') + '</b><small>تبديل المظهر</small></div></div>' +
      (installEvt ? '<div class="item" data-a="install"><div class="ic" style="background:#0b5d57">' + ic('download') + '</div><div class="t"><b>تثبيت الموقع كتطبيق</b><small>أيقونة على الشاشة الرئيسية ويشتغل بدون نت</small></div></div>' : '') +
      '<div class="item" data-a="notify"><div class="ic" style="background:#d97706">' + ic('bell') + '</div><div class="t"><b>تفعيل التنبيهات</b><small>لتذكيرات الجلسات</small></div></div></div>' +
      '<div class="dayhead">النسخ الاحتياطي</div><div class="list">' +
      '<div class="item" data-a="backup"><div class="ic" style="background:#2563eb">' + ic('download') + '</div><div class="t"><b>أخذ نسخة احتياطية</b><small>ملف واحد فيه كل البيانات والوثائق</small></div></div>' +
      '<label class="item" style="cursor:pointer"><div class="ic" style="background:#7c3aed">' + ic('upload') + '</div><div class="t"><b>استرجاع نسخة</b><small>يستبدل البيانات الحالية</small></div><input type="file" id="restoreFile" accept=".json,application/json" hidden></label>' +
      '<div class="item" data-a="wipe"><div class="ic" style="background:#dc2626">' + ic('trash-2') + '</div><div class="t"><b>حذف كل البيانات</b><small>لا يمكن التراجع</small></div></div></div><div style="height:20px"></div></div>';
  }
  pSettings.after = function () {
    $('#setForm').addEventListener('submit', (e) => { e.preventDefault(); const d = formData(e.target); Object.assign(S.settings, { office: d.office || 'مكتب الخدمات', owner: d.owner, phone: d.phone, address: d.address, footer: d.footer, remindDefault: +d.remindDefault }); if (d.autoLock !== undefined) S.settings.autoLock = +d.autoLock; save(); toast('تم الحفظ'); render(); });
    $('#restoreFile').addEventListener('change', (e) => { const f = e.target.files[0]; if (f) restore(f); e.target.value = ''; });
  };

  function pAbout() {
    return topbar('عن التطبيق', true) + '<div class="page"><div class="card" style="padding:16px"><h3 style="margin:0 0 6px">خدماتي</h3><p class="muted" style="margin:0 0 10px">تطبيق لإدارة مكتب خدمات: دليل الخدمات الحكومية وغير الحكومية، الزبائن، الطلبات، القضايا، الوثائق، والأرباح.</p>' +
      (P.kind === 'web' ? '<div class="note">' + (CLOUD.on ? 'نسخة الويب: الزبائن والطلبات والقضايا محفوظة بحسابك على Claude وتتزامن بين أجهزتك. الوثائق (الصور) تبقى على الجهاز اللي أضفتها منه.' : (FRAMED ? 'نسخة الويب: البيانات محفوظة بهذا المتصفح فقط وقد تُمسح. افتحها من حسابك على Claude عشان تنحفظ بحسابك.' : 'نسخة الموقع: بياناتك محفوظة على هذا الجهاز والمتصفح. خذ نسخة احتياطية بشكل دوري من الإعدادات، وبتقدر تنقلها لأي جهاز أو للتطبيق.')) + '</div>' : '') +
      '<div class="note">التطبيق غير تابع لأي جهة حكومية. الشهادات والمعاملات تصدر فقط من البوابات الرسمية التي يفتحها التطبيق، والإيصال الذي يطلعه التطبيق هو إيصال خدمة مكتبك وليس إيصالاً حكومياً.</div>' +
      '<p class="muted" style="font-size:13px;margin:0">الروابط والمتطلبات قد تتغير من الجهات الرسمية؛ تقدر تعدّل أي رابط من «إدارة الخدمات». بيانات الزبائن محفوظة على جهازك فقط.</p><p class="muted" style="font-size:12px;margin:10px 0 0">الأيقونات: Lucide · الخط: Tajawal</p></div></div>';
  }

  /* ========== أوراق التفاصيل والنماذج ========== */
  function openService(id) {
    const s = svcById(id); if (!s) return;
    const c = catOf(s.cat); const links = linksOf(s); const fav = S.settings.favs.indexOf(s.id) >= 0;
    const body = '<div style="display:flex;gap:8px;align-items:center;margin-bottom:10px"><span class="badge" style="background:' + c.color + '1a;color:' + c.color + '">' + esc(c.name) + '</span>' + (c.nonGov ? '<span class="tag">غير حكومي</span>' : '<span class="tag">حكومي</span>') + '<span class="right-gap muted" style="font-size:13px">أجرتك: <b style="color:var(--text)">' + mny(feeOf(s)) + '</b></span></div>' +
      (s.desc ? '<p style="margin:0 0 12px">' + esc(s.desc) + '</p>' : '') + (s.note ? '<div class="note">' + esc(s.note) + '</div>' : '') +
      (links.length ? '<div class="dayhead" style="margin-top:0">افتح الموقع الرسمي</div>' + links.map((l) => '<a class="linkbtn" href="' + esc(l.u) + '" target="_blank" rel="noopener" data-a="open-url" data-id="' + esc(l.u) + '" data-t="' + esc(l.t) + '"><span class="ic">' + ic('globe') + '</span><span style="flex:1;min-width:0">' + esc(l.t) + '<small>' + esc(l.u.replace(/^https?:\/\//, '')) + '</small></span>' + ic('external-link', 'chev') + '</a>').join('') : '') +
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
      '<div class="field"><label>ملاحظات</label><textarea name="notes">' + esc(o.notes || '') + '</textarea></div></form>';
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
    const data = { customerId: cid || '', serviceId: d.serviceId, status: d.status, official: r3(num(d.official)), fee: r3(num(d.fee)), paid: d.paid === '' ? total : r3(num(d.paid)), method: d.method, ref: d.ref, dueDate: d.dueDate ? new Date(d.dueDate + 'T12:00').toISOString() : '', notes: d.notes };
    let o;
    if (id) { o = S.orders.find((x) => x.id === id); Object.assign(o, data, { updated: new Date().toISOString() }); }
    else { o = Object.assign({ id: uid(), no: S.settings.nextNo++, created: new Date().toISOString(), checks: {} }, data); S.orders.push(o); }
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
      (links.length ? links.map((l) => '<a class="linkbtn" href="' + esc(l.u) + '" target="_blank" rel="noopener" data-a="open-url" data-id="' + esc(l.u) + '" data-t="' + esc(l.t) + '"><span class="ic">' + ic('globe') + '</span><span style="flex:1">قدّم على ' + esc(l.t) + '</span>' + ic('external-link', 'chev') + '</a>').join('') : '') +
      '<div class="btns" style="margin-top:6px">' + (due > 0 ? '<button class="btn sm" data-a="pay-full" data-id="' + o.id + '">' + ic('wallet') + 'استلام الباقي</button>' : '') + '<button class="btn sm" data-a="receipt" data-id="' + o.id + '">' + ic('printer') + 'إيصال</button>' + (c && c.phone ? '<button class="btn sm wa" data-a="wa-order" data-id="' + o.id + '">' + ic('message-circle') + 'واتساب</button>' : '') + '<button class="btn sm" data-a="edit-order" data-id="' + o.id + '">' + ic('pencil') + 'تعديل</button><button class="btn sm bad" data-a="del-order" data-id="' + o.id + '">' + ic('trash-2') + '</button></div>';
    sheet({
      title: 'طلب #' + o.no, body,
      mount(el) { $$('[data-chk]', el).forEach((cb) => cb.addEventListener('change', () => { o.checks[cb.dataset.chk] = cb.checked; save(); })); }
    });
  }
  function receiptHTML(o) {
    const c = custById(o.customerId); const s = svcById(o.serviceId); const st = S.settings; const due = orderDue(o);
    return '<div class="rcpt" dir="rtl"><h2>' + esc(st.office) + '</h2><div class="c">' + esc([st.address, st.phone].filter(Boolean).join(' · ')) + '</div><hr>' +
      '<div class="kv"><span>إيصال خدمة رقم</span><b class="num">' + o.no + '</b></div><div class="kv"><span>التاريخ</span><b>' + esc(fDate(o.created)) + '</b></div>' +
      '<div class="kv"><span>الزبون</span><b>' + esc(c ? c.name : '—') + '</b></div><div class="kv"><span>الخدمة</span><b>' + esc(s ? s.name : '—') + '</b></div>' + (o.ref ? '<div class="kv"><span>الرقم المرجعي</span><b class="num">' + esc(o.ref) + '</b></div>' : '') + '<hr>' +
      '<div class="kv"><span>رسوم رسمية</span><b>' + money(o.official) + ' ' + CUR + '</b></div><div class="kv"><span>أجرة الخدمة</span><b>' + money(o.fee) + ' ' + CUR + '</b></div><div class="kv"><span>المجموع</span><b>' + money(orderTotal(o)) + ' ' + CUR + '</b></div><div class="kv"><span>المدفوع</span><b>' + money(o.paid) + ' ' + CUR + '</b></div>' + (due > 0 ? '<div class="kv"><span>المتبقي</span><b>' + money(due) + ' ' + CUR + '</b></div>' : '') +
      '<hr><div class="foot">' + esc(st.footer || '') + '<br>هذا إيصال خدمة صادر عن المكتب وليس إيصالاً حكومياً</div></div>';
  }
  function receiptText(o) {
    const c = custById(o.customerId); const s = svcById(o.serviceId); const due = orderDue(o);
    return S.settings.office + '\nإيصال خدمة #' + o.no + ' — ' + fDate(o.created) + '\nالزبون: ' + (c ? c.name : '—') + '\nالخدمة: ' + (s ? s.name : '—') + (o.ref ? '\nالرقم المرجعي: ' + o.ref : '') + '\nالمجموع: ' + money(orderTotal(o)) + ' ' + CUR + '\nالمدفوع: ' + money(o.paid) + ' ' + CUR + (due > 0 ? '\nالمتبقي: ' + money(due) + ' ' + CUR : '') + '\n' + (S.settings.footer || '');
  }
  function openReceipt(id) {
    const o = S.orders.find((x) => x.id === id); if (!o) return;
    sheet({ title: 'إيصال #' + o.no, body: receiptHTML(o), foot: '<button class="btn block" data-a="share-receipt" data-id="' + o.id + '">' + ic('share-2') + 'مشاركة نص</button><button class="btn pri block" data-a="print-receipt" data-id="' + o.id + '">' + ic('printer') + 'طباعة / PDF</button>' });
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
  const blobToDataURL = (b) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });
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
    body += '<div class="field"><label>أجرتك الافتراضية (' + CUR + ')</label><input name="fee" inputmode="decimal" value="' + esc(s ? feeOf(s) : '') + '"></div>' +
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
    if (d.fee !== '' && d.fee != null) st.fees[s.id] = r3(num(d.fee));
    const hi = st.hidden.indexOf(s.id); if (hidden && hi < 0) st.hidden.push(s.id); if (!hidden && hi >= 0) st.hidden.splice(hi, 1);
    save(); closeAll(); render(); toast('تم الحفظ');
  }

  /* ========== نسخ احتياطي ========== */
  function backup() {
    IDB.all().then((docs) => Promise.all((docs || []).map((d) => blobToDataURL(d.blob).then((data) => { const x = Object.assign({}, d); delete x.blob; x.data = data; return x; })))).then((docs) => {
      const out = JSON.stringify({ app: 'khadamati', version: 1, exported: new Date().toISOString(), state: S, docs });
      const d = new Date(); const name = 'khadamati-backup-' + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '.json';
      if (SITE && CK) {
        const a = authCfg();
        encBytes(CK, new TextEncoder().encode(out)).then((r) => P.saveText(name, 'application/json', JSON.stringify({ app: 'khadamati', enc: 1, salt: a.salt, iter: a.iter, iv: r.iv, ct: b64e(r.ct) })));
        toast('النسخة مشفّرة بكلمة السر تبعتك');
      } else P.saveText(name, 'application/json', out);
    });
  }
  function restore(file) {
    const r = new FileReader();
    r.onload = () => {
      let data; try { data = JSON.parse(r.result); } catch (e) { toast('ملف غير صالح'); return; }
      if (data && data.app === 'khadamati' && data.enc) {
        if (!(window.crypto && crypto.subtle)) { toast('النسخة مشفّرة — استرجعها من الموقع'); return; }
        askPassword('النسخة مشفّرة — اكتب كلمة السر').then((pw) => {
          if (!pw) return;
          kdf(pw, data.salt, data.iter).then((k) => decBytes(k.key, data.iv, b64d(data.ct))).then((pt) => restoreData(JSON.parse(new TextDecoder().decode(pt))), () => toast('كلمة السر غلط'));
        });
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

  /* ========== القفل ========== */
  function showLock(mode) {
    // mode: 'unlock' | 'set'
    let code = ''; let first = '';
    const el = document.createElement('div'); el.className = 'lock';
    const title = () => mode === 'unlock' ? 'أدخل رمز القفل' : (first ? 'أعد إدخال الرمز' : 'اختر رمزاً من 4 أرقام');
    const draw = () => { el.innerHTML = '<div style="font-size:18px;font-weight:800">' + title() + '</div><div class="dots">' + [0, 1, 2, 3].map((i) => '<i class="' + (i < code.length ? 'on' : '') + '"></i>').join('') + '</div><div class="pad">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => '<button data-n="' + n + '">' + n + '</button>').join('') + (mode === 'set' ? '<button data-n="x" style="font-size:14px">إلغاء</button>' : '<span></span>') + '<button data-n="0">0</button><button data-n="b" style="font-size:15px">⌫</button></div>'; };
    draw(); document.body.appendChild(el);
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-n]'); if (!b) return; const n = b.dataset.n;
      if (n === 'x') { el.remove(); return; }
      if (n === 'b') code = code.slice(0, -1); else if (code.length < 4) code += n;
      draw();
      if (code.length === 4) setTimeout(() => {
        if (mode === 'unlock') { if (hash(code) === S.settings.pin) el.remove(); else { code = ''; draw(); toast('رمز خاطئ'); } }
        else if (!first) { first = code; code = ''; draw(); }
        else if (first === code) { S.settings.pin = hash(code); save(); el.remove(); toast('تم تفعيل القفل'); render(); }
        else { first = ''; code = ''; draw(); toast('الرمزان غير متطابقين'); }
      }, 120);
    });
  }

  /* ========== الأفعال ========== */
  function applyTheme() { document.documentElement.setAttribute('data-theme', S.settings.theme === 'dark' ? 'dark' : 'light'); const m = $('meta[name=theme-color]'); if (m) m.content = S.settings.theme === 'dark' ? '#0b1117' : '#0b5d57'; }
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
    'open-url': (u, el) => P.open(u, el.dataset.t),
    'open-link': (k) => { const L = window.LINKS[k]; if (L) P.open(linkUrl(k), L.t); },
    copy: (t) => copy(t),
    logout: () => lockNow('تم تسجيل الخروج'),
    'change-pass': () => changePass(),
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
    'set-status': (id, el) => { const o = S.orders.find((x) => x.id === id); o.status = el.dataset.s; o.updated = new Date().toISOString(); save(); closeAll(); render(); openOrder(id); toast('الحالة: ' + statusOf(o.status).name); },
    'pay-full': (id) => { const o = S.orders.find((x) => x.id === id); o.paid = orderTotal(o); save(); closeAll(); render(); openOrder(id); toast('تم تسجيل الدفع'); },
    receipt: (id) => openReceipt(id),
    'print-receipt': (id) => P.print(receiptHTML(S.orders.find((o) => o.id === id))),
    'share-receipt': (id) => P.share(receiptText(S.orders.find((o) => o.id === id))),
    'wa-order': (id) => { const o = S.orders.find((x) => x.id === id); const c = custById(o.customerId); whatsapp(c.phone, orderWaText(o)); },
    'ord-f': (id) => { UI.orderFilter = id; render(); },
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
    'set-pin': () => { if (S.settings.pin) confirmBox('إلغاء رمز القفل؟ (تقدر تعيّن رمز جديد بعدها)', 'إلغاء القفل', true).then((ok) => { if (ok) { S.settings.pin = ''; save(); render(); toast('تم إلغاء القفل'); } }); else showLock('set'); },
    notify: () => { P.askNotify(); toast('إذا ظهر طلب الإذن اضغط سماح'); },
    backup: () => backup(),
    wipe: () => confirmBox('حذف كل الزبائن والطلبات والقضايا والوثائق؟ خذ نسخة احتياطية أولاً.', 'حذف الكل', true).then((ok) => { if (!ok) return; S.cases.forEach((k) => P.cancel('case-' + k.id)); S = JSON.parse(JSON.stringify(DEF)); save(); IDB.clear().then(() => { applyTheme(); go('#home'); toast('تم الحذف'); }); })
  };
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-a]'); if (!el) return;
    const fn = ACT[el.dataset.a]; if (!fn) return;
    if (el.tagName === 'A' && el.target === '_blank' && P.kind === 'web') { if (el.dataset.a === 'close-sheet') setTimeout(() => fn('', el, e), 50); return; }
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
    if (p !== 'home') { if (['customer', 'cases', 'docs', 'reports', 'prefs', 'manage', 'about'].indexOf(p) >= 0 && history.length > 1) history.back(); else go('#home'); return true; }
    if (UI.q) { UI.q = ''; render(); return true; }
    return false;
  };
  window.appResume = function () { if (S.settings.pin && !$('.lock')) showLock('unlock'); };

  /* ========== تشغيل ========== */
  let installEvt = null;
  if (P.kind === 'web' && !FRAMED) {
    window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; if (route().page === 'prefs') render(); });
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
  }
  /* ========== تسجيل الدخول (نسخة الموقع) ========== */
  function failState() { try { return JSON.parse(localStorage.getItem('khadamati_fail') || 'null') || { n: 0, until: 0 }; } catch (e) { return { n: 0, until: 0 }; } }
  function showLogin(msg) {
    closeAll(); $('#app').innerHTML = ''; $('#nav').innerHTML = ''; $('#fab').hidden = true;
    const old = $('.login'); if (old) old.remove();
    const el = document.createElement('div'); el.className = 'lock login';
    el.innerHTML = '<form class="login-card" id="loginForm" autocomplete="on"><div class="login-logo">' + ic('badge-check') + '</div><h2>خدماتي</h2><p class="muted">سجّل دخولك للمتابعة</p>' +
      '<div class="field"><label>اسم المستخدم</label><input name="u" autocomplete="username" autocapitalize="none" spellcheck="false" dir="ltr" required></div>' +
      '<div class="field"><label>كلمة السر</label><div class="pw"><input name="p" type="password" autocomplete="current-password" dir="ltr" required><button type="button" class="icon-btn" data-eye aria-label="إظهار كلمة السر">' + ic('eye') + '</button></div></div>' +
      '<div class="login-err" id="loginErr">' + esc(msg || '') + '</div><button class="btn pri block" type="submit" id="loginBtn">' + ic('lock') + 'دخول</button>' +
      '<p class="login-foot">' + ic('shield-check') + 'بياناتك مشفّرة على هذا الجهاز وما بتنفتح إلا بكلمة السر</p></form>';
    document.body.appendChild(el);
    const f = $('#loginForm', el), err = $('#loginErr', el), btn = $('#loginBtn', el), pw = f.elements.p;
    setTimeout(() => f.elements.u.focus(), 50);
    $('[data-eye]', el).addEventListener('click', (e) => { const show = pw.type === 'password'; pw.type = show ? 'text' : 'password'; e.currentTarget.innerHTML = ic(show ? 'eye-off' : 'eye'); });
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fs = failState();
      if (Date.now() < fs.until) { err.textContent = 'محاولات كثيرة — استنى ' + Math.ceil((fs.until - Date.now()) / 1000) + ' ثانية'; return; }
      btn.disabled = true; btn.textContent = 'جارٍ التحقق…'; err.textContent = '';
      try {
        const a = authCfg(); const u = f.elements.u.value.trim().toLowerCase();
        const k = await kdf(pw.value, a.salt, a.iter);
        if (u !== String(a.user).toLowerCase() || !safeEq(k.check, a.hash)) {
          fs.n = (fs.n || 0) + 1; if (fs.n >= 5) fs.until = Date.now() + Math.min(900, 30 * Math.pow(2, fs.n - 5)) * 1000;
          try { localStorage.setItem('khadamati_fail', JSON.stringify(fs)); } catch (x) {}
          err.textContent = 'اسم المستخدم أو كلمة السر غلط'; pw.value = ''; pw.focus(); return;
        }
        try { localStorage.removeItem('khadamati_fail'); } catch (x) {}
        CK = k.key;
        await unlockData();
        el.remove(); boot();
      } catch (x) { CK = null; err.textContent = 'تعذر فتح البيانات بهالكلمة'; }
      finally { btn.disabled = false; btn.innerHTML = ic('lock') + 'دخول'; }
    });
  }
  async function unlockData() {
    let st = null; const enc = localStorage.getItem(KEY_ENC);
    if (enc) { const o = JSON.parse(enc); st = JSON.parse(new TextDecoder().decode(await decBytes(CK, o.iv, b64d(o.ct)))); }
    else { const raw = localStorage.getItem(KEY); if (raw) { try { st = JSON.parse(raw); } catch (e) {} } }
    const base = JSON.parse(JSON.stringify(DEF));
    if (st) for (const k in base) if (st[k] !== undefined) base[k] = k === 'settings' ? Object.assign(base.settings, st.settings) : st[k];
    S = base;
    if (!enc) { encSave(); await encChain; try { localStorage.removeItem(KEY); } catch (e) {} }
    const raws = await IDB.rawAll();
    for (const d of raws || []) if (!d.enc && d.blob) await IDB.put(d); // تشفير الوثائق القديمة
  }
  function lockNow(msg) {
    if (!SITE || !CK) return;
    encSave();
    encChain.then(() => { CK = null; S = JSON.parse(JSON.stringify(DEF)); urls.splice(0).forEach((u) => URL.revokeObjectURL(u)); showLogin(msg); });
  }
  function changePass() {
    const h = sheet({ title: 'تغيير كلمة السر',
      body: '<form id="cpForm"><div class="field"><label>كلمة السر الحالية</label><input type="password" name="cur" dir="ltr" autocomplete="current-password" required></div><div class="field"><label>كلمة السر الجديدة (8 خانات أو أكثر)</label><input type="password" name="n1" dir="ltr" autocomplete="new-password" required></div><div class="field"><label>أعد كتابتها</label><input type="password" name="n2" dir="ltr" autocomplete="new-password" required></div><div class="note">التغيير على هذا الجهاز. الأجهزة الثانية بتضل على كلمة السر القديمة لحد ما تغيّرها فيها.</div></form>',
      foot: '<button class="btn pri block" id="cpSave">' + ic('check') + 'حفظ</button>',
      mount(el) {
        $('#cpSave', el).addEventListener('click', async () => {
          const f = $('#cpForm', el).elements; const a = authCfg();
          if (f.n1.value.length < 8) { toast('كلمة السر الجديدة قصيرة'); return; }
          if (f.n1.value !== f.n2.value) { toast('الكلمتين مش متطابقات'); return; }
          const cur = await kdf(f.cur.value, a.salt, a.iter);
          if (!safeEq(cur.check, a.hash)) { toast('كلمة السر الحالية غلط'); return; }
          const salt = b64e(rnd(16)); const nk = await kdf(f.n1.value, salt, a.iter);
          const docs = await IDB.all();
          CK = nk.key;
          for (const d of docs) await IDB.put(d);
          encSave(); await encChain;
          localStorage.setItem('khadamati_auth', JSON.stringify({ user: a.user, salt: salt, iter: a.iter, hash: nk.check }));
          h.close(); toast('تم تغيير كلمة السر');
        });
      } });
  }
  let lastAct = Date.now();
  ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach((ev) => document.addEventListener(ev, () => { lastAct = Date.now(); }, { passive: true, capture: true }));
  function idleCheck() { if (!SITE || !CK) return; const m = S.settings.autoLock == null ? 15 : +S.settings.autoLock; if (m > 0 && Date.now() - lastAct > m * 60000) lockNow('انقفل تلقائياً لعدم الاستخدام'); }
  if (SITE) { setInterval(idleCheck, 20000); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') idleCheck(); }); }

  let booted = false;
  function boot() {
    applyTheme();
    render();
    if (S.settings.pin && !SITE) showLock('unlock');
    S.cases.forEach(scheduleCase);
    if (!booted) { booted = true; setTimeout(cloudInit, 0); }
    lastAct = Date.now();
  }
  if (SITE && !NOTFRAMED) { document.body.innerHTML = '<p style="padding:30px;text-align:center;font-family:sans-serif">افتح الموقع مباشرة من المتصفح.</p>'; }
  else if (SITE && !(window.crypto && crypto.subtle)) { document.body.innerHTML = '<p style="padding:30px;text-align:center;font-family:sans-serif">افتح الموقع عبر رابط https الآمن.</p>'; }
  else if (SITE) showLogin();
  else boot();
})();
