/* Keeps the workout calendars the same on every phone. Newest change wins; works offline and catches up later.
   state.ts = when each day last changed on any phone (0 = only a guess made on this phone, never shared). */
(function(){
  var URL_ = "https://script.google.com/macros/s/AKfycbxAvrmiuJKAgMh4Dbu9QcLmsmjG9Gd9M4ZG_qHdrO7yAf4AZF4XQKjId5s-tGOO_XzZ/exec";
  window.workoutSync = function(who, state, seeds, persist, changed){
    var busy = false, again = false, timer = null, last = 0;
    function copy(o){ return JSON.parse(JSON.stringify(o)); }
    if (!state.ts) { // first run with syncing: days this phone really recorded count, pre-filled ones don't
      var mine = !!state.ses || Object.keys(state.log).some(function(d){ return seeds.indexOf(d) < 0; });
      state.ts = {}; Object.keys(state.log).forEach(function(d){ state.ts[d] = mine ? 2 : 0; });
      state.sesT = state.ses ? 2 : 0; state.snap = copy(state.log); state.sesSnap = JSON.stringify(state.ses);
    }
    function say(t){ var e = document.getElementById("syncMsg"); if (e) e.textContent = t; }
    function touch(){
      var now = Date.now(), d;
      for (d in state.log) if (state.snap[d] !== state.log[d]) state.ts[d] = now;
      for (d in state.snap) if (!state.log[d]) state.ts[d] = now;
      state.snap = copy(state.log);
      var s = JSON.stringify(state.ses); if (state.ses && s !== state.sesSnap) state.sesT = now; state.sesSnap = s;
      clearTimeout(timer); timer = setTimeout(go, 700);
    }
    function take(r){
      if (!r || !r.log) throw 0;
      var hit = false, d, any = Object.keys(r.log).length;
      for (d in r.log) { var v = r.log[d]; if (!(state.ts[d] >= v[1])) { if ((state.log[d] || "") !== v[0]) hit = true; if (v[0]) state.log[d] = v[0]; else delete state.log[d]; state.ts[d] = v[1]; } }
      if (any) for (d in state.ts) if (!state.ts[d] && !r.log[d]) { delete state.log[d]; delete state.ts[d]; hit = true; }
      if (r.ses && r.ses.t > (state.sesT || 0)) { state.ses = { w: r.ses.w, date: r.ses.date, m: r.ses.m }; state.sesT = r.ses.t; state.sesSnap = JSON.stringify(state.ses); hit = true; }
      state.snap = copy(state.log); persist(); if (hit) changed();
    }
    function go(){
      if (busy) { again = true; return; } busy = true; last = Date.now(); say("Syncing...");
      var log = {}; for (var d in state.ts) if (state.ts[d]) log[d] = [state.log[d] || "", state.ts[d]];
      fetch(URL_, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ who: who, log: log, ses: state.ses && state.sesT ? { w: state.ses.w, date: state.ses.date, m: state.ses.m, t: state.sesT } : null }) })
        .then(function(r){ return r.json(); }).then(function(r){ take(r); say("Synced. Everyone sees the same progress."); })
        .catch(function(){ say("Saved on this phone. It will sync when you're back online."); })
        .then(function(){ busy = false; if (again) { again = false; go(); } });
    }
    function wake(){ if (!document.hidden && Date.now() - last > 5000) go(); }
    document.addEventListener("visibilitychange", wake); window.addEventListener("focus", wake); window.addEventListener("online", go);
    setInterval(function(){ if (!document.hidden && Date.now() - last > 60000) go(); }, 15000);
    setTimeout(go, 50);
    return { touch: touch };
  };
})();
