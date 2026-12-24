(function(){
  'use strict';
  // Photos are stored in a PRIVATE GitHub repo. The key lives only on the phone that was set up, never in this code.
  var OWNER = 'benjiesiegel1414', REPO = 'babysiegel-photos', API = 'https://api.github.com/repos/' + OWNER + '/' + REPO;
  var KEY = 'babyPhotos.key', $ = function(id){ return document.getElementById(id); };
  var MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function pad(n){ return (n < 10 ? '0' : '') + n; }
  function iso(d){ return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function ymd(s){ var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  var due = ymd(window.BABY.due), start = new Date(due.getFullYear(), due.getMonth(), due.getDate() - 280);
  function week(s){ return Math.floor(Math.round((ymd(s) - start) / 864e5) / 7); }
  function nice(s){ var d = ymd(s); return MON[d.getMonth()] + ' ' + d.getDate(); }
  var TODAY = iso(new Date());
  $('sub').textContent = 'One photo a day · Week ' + week(TODAY);

  var token = null;
  try { token = localStorage.getItem(KEY); } catch (e) {}

  // ---- local copy on the phone, so a photo is never lost if the signal drops
  var dbp = new Promise(function(ok, no){
    var r = indexedDB.open('babyPhotos', 1);
    r.onupgradeneeded = function(){ r.result.createObjectStore('p', { keyPath: 'date' }); };
    r.onsuccess = function(){ ok(r.result); }; r.onerror = function(){ no(r.error); };
  });
  function db(store, mode, fn){ return dbp.then(function(d){ return new Promise(function(ok, no){ var t = d.transaction(store, mode), q = fn(t.objectStore(store)); t.oncomplete = function(){ ok(q && q.result); }; t.onerror = t.onabort = function(){ no(t.error); }; }); }); }
  function pending(){ return db('p', 'readonly', function(s){ return s.getAll(); }).catch(function(){ return []; }); }

  // ---- GitHub
  function gh(path, opt){
    opt = opt || {};
    return fetch(API + path, { method: opt.method || 'GET', cache: 'no-store', body: opt.body, headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' } })
      .then(function(r){ if (!r.ok) { var e = new Error('HTTP ' + r.status); e.status = r.status; throw e; } return r.json(); });
  }
  function list(dir){ return gh('/contents/' + dir).catch(function(e){ if (e.status === 404) return []; throw e; }).then(function(a){ var m = {}; a.forEach(function(f){ var k = /^(\d{4}-\d\d-\d\d)\.jpg$/.exec(f.name); if (k) m[k[1]] = f.sha; }); return m; }); }
  function b64(blob){ return new Promise(function(ok, no){ var r = new FileReader(); r.onload = function(){ ok(r.result.split(',')[1]); }; r.onerror = no; r.readAsDataURL(blob); }); }
  function put(dir, date, blob){
    return Promise.all([b64(blob), list(dir)]).then(function(x){
      var b = { message: 'Bump photo ' + date, content: x[0] }; if (x[1][date]) b.sha = x[1][date];
      return gh('/contents/' + dir + '/' + date + '.jpg', { method: 'PUT', body: JSON.stringify(b) });
    });
  }

  // ---- shrink the photo (this also strips the location the phone saves inside it)
  function shrink(img, max, q){
    var s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return new Promise(function(ok, no){ c.toBlob(function(b){ b ? ok(b) : no(new Error('image')); }, 'image/jpeg', q); });
  }

  var full = {}, local = {}, urls = {}, draft = null, retaking = false;
  function url(k, blob){ if (urls[k]) URL.revokeObjectURL(urls[k]); return urls[k] = URL.createObjectURL(blob); }
  function stat(t, c){ $('stat').textContent = t || ''; $('stat').className = 'stat ' + (c || ''); }

  function dates(){ var o = {}; [full, local].forEach(function(m){ Object.keys(m).forEach(function(k){ o[k] = 1; }); }); return Object.keys(o).sort(); }

  function render(){
    var ds = dates(), has = ds.indexOf(TODAY) > -1;
    $('count').textContent = ds.length + (ds.length === 1 ? ' photo' : ' photos'); $('tally').hidden = !ds.length;
    $('prev').hidden = !draft; $('take').hidden = !!draft || (has && !retaking); $('today').hidden = !!draft || !has || retaking;
    $('setupTxt').textContent = token ? 'This phone is connected. New photos go to your private photo storage.' : 'Photos are saved on this phone for now. Connect it once and they will all be sent to your private photo storage.';
    $('setupSum').textContent = token ? 'Photo storage connected' : 'Photo storage setup';
    $('share').hidden = !token;
  }

  // ---- camera
  function picked(e){
    var f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return;
    TODAY = iso(new Date()); stat('Getting your photo ready');
    var i = new Image(), u = URL.createObjectURL(f);
    i.onload = function(){
      shrink(i, 2000, .88).then(function(b){ URL.revokeObjectURL(u); draft = { date: TODAY, full: b }; $('prevImg').src = url('prev', b); stat(''); render(); $('prev').scrollIntoView({ block: 'center' }); })
        .catch(function(){ stat('That photo did not work. Please try again.', 'bad'); });
    };
    i.onerror = function(){ URL.revokeObjectURL(u); stat('That photo did not work. Please try again.', 'bad'); };
    i.src = u;
  }
  $('cam').addEventListener('change', picked); $('lib').addEventListener('change', picked);
  $('again').addEventListener('click', function(){ draft = null; render(); });
  $('retake').addEventListener('click', function(){ retaking = true; stat('A new photo will replace the one from today.'); render(); });
  $('keep').addEventListener('click', function(){
    var d = draft, b = $('keep'); if (!d) return; b.disabled = true;
    db('p', 'readwrite', function(s){ return s.put(d); }).then(function(){ return true; }, function(){ return false; }).then(function(stored){
      b.disabled = false;
      if (!stored && !token) { stat('This phone could not save the photo. Turn off Private Browsing and try again.', 'bad'); return; }
      local[d.date] = d; draft = null; retaking = false; render(); sync();
    });
  });

  // ---- send anything waiting on this phone
  var busy = null;
  function sync(){
    if (busy) return busy.then(sync);
    var q = Object.keys(local).sort(); if (!q.length) return Promise.resolve();
    if (!token) { stat('Saved on this phone.', 'ok'); return Promise.resolve(); }
    stat('Saving it privately');
    busy = q.reduce(function(p, date){
      return p.then(function(){
        var it = local[date];
        return put('photos', date, it.full).then(function(r){ full[date] = r.content.sha; }).then(function(){ if (local[date] === it) { delete local[date]; return db('p', 'readwrite', function(s){ return s.delete(date); }).catch(function(){}); } });
      });
    }, Promise.resolve()).then(function(){ busy = null; stat('Saved privately.', 'ok'); }, function(e){ busy = null; oops(e, true); });
    return busy;
  }
  function oops(e, saving){
    if (e.status === 401 || e.status === 403 || e.status === 404) stat((saving ? 'Safe on this phone. ' : '') + 'The photo storage key needs to be set up again. Ask Benjie to open the setup below.', 'bad');
    else stat(saving ? 'Safe on this phone. It will send next time you open this page with a signal.' : 'Could not reach the photo storage. You can still take a photo.', saving ? '' : 'bad');
  }
  function load(){
    if (!token) return Promise.resolve();
    return list('photos').then(function(x){ full = x; render(); }).catch(function(e){ oops(e, false); });
  }
  window.addEventListener('online', function(){ load().then(sync); });
  document.addEventListener('visibilitychange', function(){ if (!document.hidden && iso(new Date()) !== TODAY && !draft) location.reload(); });

  // ---- setup
  function connect(k){
    k = (k || '').trim(); var m = /#key=([\w-]+)/.exec(k); if (m) k = m[1];
    if (!k) return Promise.resolve();
    var old = token, st = $('setStat'); st.className = 'stat'; st.textContent = 'Checking'; token = k; $('setup').open = true;
    return gh('').then(function(r){
      if (!r.private) throw new Error('public');
      try { localStorage.setItem(KEY, k); } catch (e) {}
      $('key').value = ''; st.className = 'stat ok'; st.textContent = 'Connected. Photos will be saved privately.'; render();
      return load().then(sync);
    }).catch(function(e){
      token = old; st.className = 'stat bad';
      st.textContent = e.message === 'public' ? 'That photo storage is public, so nothing was connected. Make it private first.' : e.status ? 'That key did not work. Check that it can read and write the babysiegel-photos storage.' : 'Could not reach the storage. Check your signal and try again.';
      render();
    });
  }
  $('connect').addEventListener('click', function(){ connect($('key').value); });
  $('share').addEventListener('click', function(){
    var l = location.origin + '/photos#key=' + token;
    var st = $('setStat'), phone = /iPhone|iPad|Android/i.test(navigator.userAgent);
    function copied(){ st.className = 'stat ok'; st.textContent = 'Setup link copied. Paste it into a text to Mama, and only Mama.'; }
    function manual(){ st.className = 'stat'; st.textContent = 'Could not copy the link here. Open this page on Mama\'s phone and paste the storage key there instead.'; }
    function copy(){ if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(l).then(copied, manual); else manual(); }
    if (phone && navigator.share) navigator.share({ url: l }).catch(function(e){ if (!e || e.name !== 'AbortError') copy(); }); else copy();
  });

  var hk = /#key=([\w-]+)/.exec(location.hash);
  if (hk) history.replaceState(null, '', location.pathname);
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function(){});
  pending().then(function(p){ p.forEach(function(x){ local[x.date] = x; }); render(); return hk ? connect(hk[1]) : load().then(function(){ if (Object.keys(local).length) return sync(); }); });
})();
