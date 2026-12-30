/* "Baby Siegel Workouts": shared storage for the Mama and Dad workout calendars (Google Apps Script web app).
   Keeps only workout days and today's checkmarks. Newest change wins. No Google permissions needed.
   GET ?who=mama|dad returns the data; POST the same shape as JSON text merges it and returns the result. */
var DATE = /^20\d\d-[01]\d-[0-3]\d$/;
// Known workouts from before syncing (time 1, so anything recorded on a phone wins).
var KNOWN = { mama: { "2026-12-26": ["C", 1], "2026-12-29": ["A", 1] }, dad: { "2026-12-26": ["A", 1], "2026-12-27": ["B", 1], "2026-12-28": ["C", 1] } };
function read_(who) {
  var all = PropertiesService.getScriptProperties().getProperties(), log = {}, d;
  for (d in KNOWN[who]) log[d] = KNOWN[who][d];
  Object.keys(all).forEach(function (k) { if (k.indexOf(who + "_20") === 0) { var m = JSON.parse(all[k]); for (var x in m) log[x] = m[x]; } });
  return { log: log, ses: all[who + "_ses"] ? JSON.parse(all[who + "_ses"]) : null };
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function who_(w) { return w === "mama" || w === "dad" ? w : null; }
function doGet(e) { var w = who_(e && e.parameter && e.parameter.who); return out_(w ? read_(w) : { ok: true }); }
function doPost(e) {
  var p; try { p = JSON.parse(e.postData.contents); } catch (x) { return out_({ error: "bad" }); }
  var w = who_(p.who); if (!w) return out_({ error: "who" });
  var lock = LockService.getScriptLock(); lock.waitLock(15000);
  try {
    var cur = read_(w), props = PropertiesService.getScriptProperties(), max = Date.now() + 60000, months = {}, n = 0;
    Object.keys(p.log || {}).forEach(function (d) {
      var v = p.log[d]; if (n++ > 800 || !DATE.test(d) || !Array.isArray(v) || !/^[A-D]?$/.test(v[0]) || !(v[1] > 0)) return;
      var t = Math.min(+v[1], max); if (cur.log[d] && cur.log[d][1] >= t) return;
      cur.log[d] = [v[0], t]; months[d.slice(0, 7)] = 1;
    });
    Object.keys(months).forEach(function (m) { var o = {}; for (var d in cur.log) if (d.slice(0, 7) === m) o[d] = cur.log[d]; props.setProperty(w + "_" + m, JSON.stringify(o)); });
    var s = p.ses;
    if (s && DATE.test(s.date) && /^[A-D]$/.test(s.w) && s.t > 0 && (!cur.ses || s.t > cur.ses.t)) {
      var m2 = {}; Object.keys(s.m || {}).slice(0, 20).forEach(function (k) { if (/^[a-z0-9-]{1,24}$/.test(k)) m2[k] = Math.max(0, Math.min(20, s.m[k] | 0)); });
      cur.ses = { w: s.w, date: s.date, m: m2, t: Math.min(s.t, max) }; props.setProperty(w + "_ses", JSON.stringify(cur.ses));
    }
    return out_(cur);
  } finally { lock.releaseLock(); }
}
