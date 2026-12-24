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
  function list(dir, ext){ var re = new RegExp('^(\\d{4}-\\d\\d-\\d\\d)\\.' + (ext || 'jpg') + '$'); return gh('/contents/' + dir).catch(function(e){ if (e.status === 404) return []; throw e; }).then(function(a){ var m = {}; a.forEach(function(f){ var k = re.exec(f.name); if (k) m[k[1]] = f.sha; }); return m; }); }
  function b64(blob){ return new Promise(function(ok, no){ var r = new FileReader(); r.onload = function(){ ok(r.result.split(',')[1]); }; r.onerror = no; r.readAsDataURL(blob); }); }
  function putB(dir, date, ext, content, msg){
    return list(dir, ext).then(function(m){
      var b = { message: msg + ' ' + date, content: content }; if (m[date]) b.sha = m[date];
      return gh('/contents/' + dir + '/' + date + '.' + ext, { method: 'PUT', body: JSON.stringify(b) });
    });
  }
  function put(dir, date, blob, msg){ return b64(blob).then(function(c){ return putB(dir, date, 'jpg', c, msg || 'Bump photo'); }); }
  function t64(t){ return btoa(unescape(encodeURIComponent(t))); }

  // ---- shrink the photo (this also strips the location the phone saves inside it)
  function shrink(img, max, q){
    var s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return new Promise(function(ok, no){ c.toBlob(function(b){ b ? ok(b) : no(new Error('image')); }, 'image/jpeg', q); });
  }

  // ---- the Polaroid: the photo in a white frame with how Mama is feeling written underneath
  var MAXF = 200;
  function words(t){ return (t || '').replace(/\s+/g, ' ').trim().slice(0, MAXF).trim(); }
  function wrap(x, t, w){ var out = [], line = ''; t.split(' ').forEach(function(p){ var n = line ? line + ' ' + p : p; if (line && x.measureText(n).width > w) { out.push(line); line = p; } else line = n; }); if (line) out.push(line); return out; }
  function stamp(date){ return nice(date) + ', ' + ymd(date).getFullYear() + '  \u00b7  Week ' + week(date); }
  function polaroid(blob, feel, date){
    return new Promise(function(ok, no){ var i = new Image(), u = URL.createObjectURL(blob); i.onload = function(){ ok([i, u]); }; i.onerror = function(){ URL.revokeObjectURL(u); no(new Error('image')); }; i.src = u; })
    .then(function(a){
      var i = a[0], fonts = (document.fonts && document.fonts.load) ? Promise.all([document.fonts.load('64px Pacifico'), document.fonts.load('600 36px Fredoka')]).catch(function(){}) : Promise.resolve();
      return fonts.then(function(){
        var W = 1200, M = 60, pw = W - 2 * M, nw = i.naturalWidth, nh = i.naturalHeight;
        var ar = Math.max(1, Math.min(16 / 9, nh / nw)), ph = Math.round(pw * ar);
        var c = document.createElement('canvas'), x = c.getContext('2d'), size = 72, lh = 0, lines = [];
        if (feel) {
          x.font = size + 'px Pacifico, cursive';
          if (x.measureText(feel).width <= pw - 40) lines = [feel];
          else { size = 50; do { size -= 4; x.font = size + 'px Pacifico, cursive'; lines = wrap(x, feel, pw - 40); } while (lines.length > 5 && size > 30); }
          lh = Math.round(size * 1.5);
        }
        var B = (feel ? 70 + lines.length * lh + 40 : 60) + 130, H = M + ph + B;
        c.width = W; c.height = H; x = c.getContext('2d');
        x.fillStyle = '#fffdf8'; x.fillRect(0, 0, W, H);
        var sw = nw, sh = nh, sx = 0, sy = 0;
        if (nh / nw > ar) { sh = Math.round(nw * ar); sy = Math.round((nh - sh) / 2); } else if (nh / nw < ar) { sw = Math.round(nh / ar); sx = Math.round((nw - sw) / 2); }
        x.drawImage(i, sx, sy, sw, sh, M, M, pw, ph);
        x.textAlign = 'center'; x.textBaseline = 'middle';
        var y = M + ph;
        if (feel) { x.fillStyle = '#d81b60'; x.font = size + 'px Pacifico, cursive'; lines.forEach(function(l, n){ x.fillText(l, W / 2, y + 70 + lh / 2 + n * lh); }); }
        x.fillStyle = '#9a7b8a'; x.font = '600 36px Fredoka, sans-serif'; x.fillText(stamp(date), W / 2, H - 80);
        URL.revokeObjectURL(a[1]);
        return new Promise(function(ok, no){ c.toBlob(function(b){ b ? ok(b) : no(new Error('image')); }, 'image/jpeg', .9); });
      });
    });
  }

  var full = {}, local = {}, urls = {}, draft = null, retaking = false, shown = null;
  // Today's Polaroid, shown only on a phone that holds the photo or is connected to the private storage
  function today(){
    var im = $('todayImg'), it = local[TODAY];
    if (it && it.pola) { shown = TODAY + 'l'; im.src = url('today', it.pola); im.hidden = false; return; }
    if (!token || !full[TODAY]) { if (shown !== TODAY + 'r') im.hidden = true; return; }
    if (shown === TODAY + 'r' || shown === TODAY + 'l') return;
    shown = TODAY + 'r';
    fetch(API + '/contents/polaroids/' + TODAY + '.jpg', { cache: 'no-store', headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github.raw+json', 'X-GitHub-Api-Version': '2022-11-28' } })
      .then(function(r){ if (!r.ok) throw 0; return r.blob(); }).then(function(b){ im.src = url('today', b); im.hidden = false; }).catch(function(){ im.hidden = true; });
  }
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
    today();
  }

  // ---- camera
  function picked(e){
    var f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return;
    TODAY = iso(new Date()); stat('Getting your photo ready');
    var i = new Image(), u = URL.createObjectURL(f);
    i.onload = function(){
      shrink(i, 2000, .88).then(function(b){ URL.revokeObjectURL(u); draft = { date: TODAY, full: b }; $('prevImg').src = url('prev', b); $('feel').value = ''; $('prevFeel').textContent = ''; $('prevFeel').className = 'feel'; $('feelHint').textContent = 'A sentence or two is perfect'; $('prevWhen').textContent = stamp(TODAY); stat(''); render(); $('prev').scrollIntoView({ block: 'center' }); })
        .catch(function(){ stat('That photo did not work. Please try again.', 'bad'); });
    };
    i.onerror = function(){ URL.revokeObjectURL(u); stat('That photo did not work. Please try again.', 'bad'); };
    i.src = u;
  }
  $('cam').addEventListener('change', picked); $('lib').addEventListener('change', picked);
  $('again').addEventListener('click', function(){ draft = null; render(); });
  $('feel').addEventListener('input', function(){
    var t = words(this.value), left = MAXF - this.value.length;
    $('prevFeel').textContent = t; $('prevFeel').className = 'feel' + (t.length > 34 ? ' long' : '');
    $('feelHint').textContent = left <= 40 ? left + ' letters left' : 'A sentence or two is perfect';
  });
  $('feel').addEventListener('keydown', function(e){ if (e.key === 'Enter') { e.preventDefault(); this.blur(); } });
  $('retake').addEventListener('click', function(){ retaking = true; stat('A new photo will replace the one from today.'); render(); });
  $('keep').addEventListener('click', function(){
    var d = draft, b = $('keep'); if (!d) return; b.disabled = true;
    d.feel = words($('feel').value);
    polaroid(d.full, d.feel, d.date).then(function(p){ d.pola = p; }, function(){}).then(function(){
      return db('p', 'readwrite', function(s){ return s.put(d); }).then(function(){ return true; }, function(){ return false; });
    }).then(function(stored){
      b.disabled = false;
      if (!stored && !token) { stat('This phone could not save the photo. Turn off Private Browsing and try again.', 'bad'); return; }
      local[d.date] = d; draft = null; retaking = false; shown = null; render(); sync();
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
        return put('photos', date, it.full).then(function(r){ full[date] = r.content.sha; })
          .then(function(){ if (it.pola) return put('polaroids', date, it.pola, 'Polaroid'); })
          .then(function(){ if (typeof it.feel === 'string') return putB('feelings', date, 'txt', t64(it.feel || '-'), 'Feeling'); })
          .then(function(){ if (local[date] === it) { delete local[date]; return db('p', 'readwrite', function(s){ return s.delete(date); }).catch(function(){}); } });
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
