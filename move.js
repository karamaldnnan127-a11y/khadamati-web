/* الرابط القديم: ينقل بيانات المتصفح (المحفوظة على هالرابط) للرابط الجديد، وبعدها يحوّل لحاله */
(function () {
  var NEW = 'https://alnashmi-jo.github.io/';
  var NEW_ORIGIN = new URL(NEW).origin;
  var $ = function (id) { return document.getElementById(id); };
  $('newlink').href = NEW; $('newlink').textContent = NEW.replace(/^https:\/\//, '').replace(/\/$/, '');
  $('skip').href = NEW;
  var moved = false; try { moved = localStorage.getItem('kh_moved') === '1'; } catch (e) {}
  function st(t, cls) { var el = $('st'); el.textContent = t; el.className = 'st ' + (cls || ''); }
  function go() { location.replace(NEW); }

  function idbGet(db, store, key) {
    return new Promise(function (res) {
      try { var rq = indexedDB.open(db); rq.onerror = function () { res(null); };
        rq.onupgradeneeded = function () { try { rq.transaction.abort(); } catch (e) {} res(null); };
        rq.onsuccess = function () { var d = rq.result; try { if (!d.objectStoreNames.contains(store)) { d.close(); res(null); return; }
          var t = d.transaction(store); var q = key == null ? t.objectStore(store).getAll() : t.objectStore(store).get(key);
          q.onsuccess = function () { res(q.result || null); d.close(); }; q.onerror = function () { res(null); d.close(); };
        } catch (e) { res(null); } };
      } catch (e) { res(null); }
    });
  }
  function collect() {
    return Promise.all([idbGet('khadamati_state', 'kv', 'state'), idbGet('khadamati_docs', 'docs', null)]).then(function (r) {
      var cands = [];
      try { var ls = localStorage.getItem('khadamati_v1'); if (ls) cands.push(JSON.parse(ls)); } catch (e) {}
      try { if (r[0]) cands.push(typeof r[0] === 'string' ? JSON.parse(r[0]) : r[0]); } catch (e) {}
      cands.sort(function (a, b) { return (b._savedAt || 0) - (a._savedAt || 0); });
      var state = cands[0] || null;
      var docs = (r[1] || []).filter(function (d) { return d && !d.enc && d.blob; });
      return { state: state, docs: docs };
    });
  }

  collect().then(function (data) {
    var s = data.state;
    var n = s ? ((s.orders || []).length + (s.customers || []).length + (s.cases || []).length) : 0;
    if (moved || (!n && !data.docs.length)) { st('بننقلك للرابط الجديد…'); setTimeout(go, 600); return; }
    $('info').textContent = 'بياناتك محفوظة على هالرابط بهالجهاز: ' + (s.orders || []).length + ' طلب، ' + (s.customers || []).length + ' زبون' + (data.docs.length ? '، ' + data.docs.length + ' وثيقة' : '') + '. اكبس الزر لنقلها للرابط الجديد.';
    $('box').hidden = false;
    var win = null, sent = false;
    window.addEventListener('message', function (e) {
      if (e.origin !== NEW_ORIGIN || !e.data) return;
      if (e.data.kh === 'ready' && !sent && win) {
        sent = true; st('جاري النقل…');
        win.postMessage({ app: 'khadamati', version: 1, state: s, docs: data.docs }, NEW_ORIGIN);
      } else if (e.data.kh === 'done') {
        try { localStorage.setItem('kh_moved', '1'); } catch (er) {}
        st('تم النقل ✓ (' + e.data.orders + ' طلب، ' + e.data.customers + ' زبون). كمّل على الرابط الجديد وسكّر هالصفحة.', 'ok');
        $('go').disabled = true;
      }
    });
    $('go').addEventListener('click', function () {
      sent = false;
      win = window.open(NEW + '#import-from-old', '_blank');
      if (!win) { st('المتصفح منع فتح الرابط. اسمح بالنوافذ المنبثقة وجرّب مرة ثانية.', 'bad'); return; }
      st('افتحنا الرابط الجديد… لا تسكّر هالصفحة لحد ما يخلص النقل');
    });
  });
})();
