/* Little looping animations that show how each move is done.
   Every pose gives hip, torso lean, feet and hands; knees and elbows are worked out from that, so limbs always keep their length. */
(function(){
  var NS = "http://www.w3.org/2000/svg", FLOOR = 178;
  var SHIN = 36, THIGH = 38, TORSO = 44, UPPER = 23, FORE = 23;
  var SKIN = "#f6d2bb", SKIN2 = "#e6b597", HAIR = "#7a4b2c", TOP = "#f06292", TOP2 = "#d94a7d", LEG = "#6b5b95", LEG2 = "#54477a", SHOE = "#ff9fbd", IRON = "#4b4453", IRON2 = "#8d8598";
  function rad(d){ return d * Math.PI / 180; }
  function joint(a, b, l1, l2, dir){ // two-bone solve: joint between a and b; dir = +1/-1 picks the side it bends to
    var dx = b[0] - a[0], dy = b[1] - a[1], d = Math.max(1, Math.min(Math.hypot(dx, dy), l1 + l2 - .01));
    var x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), D = Math.hypot(dx, dy) || 1, ux = dx / D, uy = dy / D;
    return [a[0] + ux * x + uy * h * dir, a[1] + uy * x - ux * h * dir];
  }
  function mix(a, b, t){ if (Array.isArray(a)) return a.map(function(v, i){ return mix(v, b[i], t); }); return a + (b - a) * t; }
  function ease(t){ return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  // feet: [ankle x, ankle y, toe x, toe y]
  function foot(x){ return [x, 171, x + 14, 176]; }
  var F1 = foot(92), F2 = foot(98), HANG = [2, 45];
  function P(hip, lean, near, far, hand, hand2){ return { hip: hip, lean: lean, near: near, far: far, hand: hand, hand2: hand2 || hand }; }
  var STAND = [94, 99], SIT = [64, 137];
  var stand = P(STAND, 0, F1, F2, HANG);

  // k = keyframes [pose, seconds to reach it, seconds to hold it]; w = what she holds
  var A = {
    dbsquat: { w: "db2", k: [[stand, 1.1, .35], [P(SIT, 36, F1, F2, HANG), 1.6, .3]] },
    goblet: { w: "goblet", k: [[P(STAND, 0, F1, F2, [17, 17]), 1.1, .35], [P(SIT, 30, F1, F2, [17, 17]), 1.6, .3]] },
    hold: { w: "", ring: true, k: [[P(STAND, 0, F1, F2, HANG), 1, .5], [P(SIT, 32, F1, F2, [40, 6]), 1.2, 3.6]] },
    row: { w: "bar", k: [[P([74, 103], 62, F1, F2, [0, 45]), 1.2, .3], [P([74, 103], 62, F1, F2, [-17, 20]), .9, .35]] },
    deadlift: { w: "db2", front: true, k: [[P(STAND, 0, F1, F2, [9, 44]), 1.2, .4], [P([66, 118], 58, F1, F2, [2, 45]), 1.5, .3]] },
    sldl: { w: "db2", front: true, k: [[P(STAND, 0, F1, F2, [9, 44]), 1.2, .4], [P([72, 102], 76, F1, F2, [0, 45]), 1.6, .3]] },
    lunge: { w: "db2", k: [[P([92, 108], 0, foot(120), [62, 165, 73, 176], HANG), 1.1, .3], [P([92, 134], 2, foot(120), [58, 163, 70, 176], HANG), 1.3, .3]] },
    revlunge: { w: "db2", swap: true, k: [[P([104, 99], 0, foot(104), foot(104), HANG), 0, .3], [P([92, 112], 3, foot(104), [68, 158, 80, 168], HANG), .7, 0], [P([78, 134], 4, foot(104), [44, 163, 56, 176], HANG), .7, .3], [P([92, 112], 3, foot(104), [68, 158, 80, 168], HANG), .6, 0], [P([104, 99], 0, foot(104), foot(104), HANG), .6, .25]] },
    walklunge: { w: "", swap: true, travel: 64, k: [[P([92, 134], 2, foot(120), [58, 163, 70, 176], HANG), 0, .3], [P([92, 100], 0, foot(90), [86, 160, 99, 168], HANG), .8, .05], [P([92, 134], 2, [58, 163, 70, 176], foot(120), HANG), .9, 0]] },
    calf: { w: "db2", k: [[P(STAND, 0, F1, F2, HANG), 1.2, .3], [P([98, 85], 0, [96, 157, 106, 176], [102, 157, 112, 176], HANG), .8, .8]] },
    curl: { w: "db2", k: [[P(STAND, 0, F1, F2, [6, 44]), 1.4, .3], [P(STAND, 0, F1, F2, [17, 8]), 1, .4]] },
    kickback: { w: "chair", k: [[P(STAND, 6, F1, F2, [38, 22]), 1.1, .3], [P([96, 100], 16, [38, 142, 35, 157], F2, [32, 26]), 1, .7]] },
    walk: { walk: true }, sumo: { front2: true }
  };

  function el(p, tag, at){ var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); p.appendChild(e); return e; }
  function line(p, c, w){ return el(p, "polyline", { fill: "none", stroke: c, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round" }); }
  function pts(e, a){ e.setAttribute("points", a.map(function(q){ return q[0].toFixed(1) + "," + q[1].toFixed(1); }).join(" ")); }
  function put(e, x, y, r){ e.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ")" + (r ? " rotate(" + r.toFixed(1) + ")" : "")); }

  function dumbbell(p){ var g = el(p, "g", {}); el(g, "rect", { x: -10, y: -2, width: 20, height: 4, rx: 2, fill: IRON2 }); el(g, "rect", { x: -14, y: -6.5, width: 8, height: 13, rx: 2.5, fill: IRON }); el(g, "rect", { x: 6, y: -6.5, width: 8, height: 13, rx: 2.5, fill: IRON }); return g; }

  function side(svg, def){
    var g = el(svg, "g", {}), ticks = null, belt = null;
    if (def.travel || def.walk) { ticks = el(g, "path", { stroke: def.walk ? "#b39ddb" : "#f0bfd0", "stroke-width": 3, "stroke-linecap": "round", fill: "none" }); }
    if (def.walk) { // treadmill
      el(g, "rect", { x: 34, y: 177, width: 128, height: 9, rx: 4.5, fill: IRON2 });
      el(g, "path", { d: "M150 180 L160 100 L140 97", stroke: IRON, "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none" });
    }
    if (def.w === "chair") el(g, "path", { d: "M136 80 L140 178 M139 132 L168 132 L168 178", stroke: "#c79a6b", "stroke-width": 6, "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none" });
    var armB = line(g, SKIN2, 9), wB = def.w === "db2" ? dumbbell(g) : null;
    var legB = line(g, LEG2, 14), shB = line(g, "#e587a6", 8);
    var legA = line(g, LEG, 14), shA = line(g, SHOE, 8);
    var tail = line(g, HAIR, 8), neck = line(g, SKIN, 9);
    var tor = line(g, TOP, 21), bump = el(g, "circle", { r: 12.5, fill: TOP });
    var head = el(g, "g", {});
    el(head, "circle", { r: 13, fill: SKIN }); el(head, "path", { d: "M-13 2 A13 13 0 0 1 9 -9.5 Q2 -4 -3 -4 Q-5 4 -9 9 Z", fill: HAIR, stroke: HAIR, "stroke-width": 2, "stroke-linejoin": "round" });
    el(head, "circle", { cx: 7, cy: 0, r: 1.5, fill: "#5a3a4a" }); el(head, "path", { d: "M5 6 Q8 8 10 5.5", stroke: "#c2607a", "stroke-width": 1.6, fill: "none", "stroke-linecap": "round" }); el(head, "circle", { cx: 3, cy: 4.5, r: 2.2, fill: "#f7a9b8", opacity: .7 });
    var big = def.w === "goblet" ? dumbbell(g) : null;
    var bar = null;
    if (def.w === "bar") { bar = el(g, "g", {}); el(bar, "circle", { r: 13, fill: IRON }); el(bar, "circle", { r: 9, fill: "none", stroke: IRON2, "stroke-width": 1.5 }); el(bar, "circle", { r: 3.5, fill: "#d9d3df" }); }
    var armA = line(g, SKIN, 9), sleeve = line(g, TOP2, 11), wA = def.w === "db2" ? dumbbell(g) : null;
    if (def.front) { g.insertBefore(wB, legB); }
    var ring = null;
    if (def.ring) { el(svg, "circle", { cx: 168, cy: 36, r: 16, fill: "none", stroke: "#ffe3ec", "stroke-width": 6 }); ring = el(svg, "circle", { cx: 168, cy: 36, r: 16, fill: "none", stroke: "#d81b60", "stroke-width": 6, "stroke-linecap": "round", "stroke-dasharray": "0 101", transform: "rotate(-90 168 36)" }); }
    return function(p, info){
      var L = rad(p.lean), s = Math.sin(L), c = Math.cos(L), hip = p.hip, sh = [hip[0] + TORSO * s, hip[1] - TORSO * c];
      function leg(f, l, shoe){ var k = joint(hip, f, THIGH, SHIN, 1); pts(l, [hip, k, [f[0], f[1]]]); pts(shoe, [[f[0], f[1] + 2.5], [f[2], f[3]]]); }
      leg(info.swap ? p.far : p.near, legA, shA); leg(info.swap ? p.near : p.far, legB, shB);
      pts(tor, [[hip[0] + 3 * s, hip[1] - 3 * c], [sh[0] - 6 * s, sh[1] + 6 * c]]);
      var bx = hip[0] + 15 * s + 7 * c, by = hip[1] - 15 * c + 7 * s; bump.setAttribute("cx", bx); bump.setAttribute("cy", by);
      var hl = L * .55, hx = sh[0] + 21 * Math.sin(L * .8), hy = sh[1] - 21 * Math.cos(L * .8);
      put(head, hx, hy, hl * 180 / Math.PI); pts(neck, [sh, [hx, hy]]);
      var tx = hx - 12 * Math.cos(hl), ty = hy - 12 * Math.sin(hl); pts(tail, [[tx, ty - 3], [tx - 7, ty + 6], [tx - 6, ty + 19]]);
      function arm(h, off, l, sl, w){ var a = [sh[0] + off, sh[1] + 4], b = [a[0] + h[0], a[1] + h[1]], e = joint(a, b, UPPER, FORE, -1); pts(l, [a, e, b]); if (sl) pts(sl, [a, mix(a, e, .5)]); if (w) put(w, b[0], b[1] + 2, 0); return b; }
      arm(p.hand2, 3, armB, null, wB); var b = arm(p.hand, 0, armA, sleeve, wA);
      if (big) put(big, b[0] + 3, b[1] + 1, 90);
      if (bar) put(bar, b[0], b[1] + 1);
      if (ticks) { var o = ((info.shift || 0) % 24 + 24) % 24, d = "", y = def.walk ? 181.5 : 184; for (var x = (def.walk ? 40 : 8) - o + 24; x < (def.walk ? 154 : 192); x += 24) d += "M" + x.toFixed(1) + " " + y + "h7"; ticks.setAttribute("d", d); }
      if (ring) ring.setAttribute("stroke-dasharray", (100.5 * (info.held || 0)).toFixed(1) + " 101");
    };
  }

  function sumo(svg){ // seen from the front
    var g = el(svg, "g", {}), hairB = el(g, "ellipse", { rx: 15, ry: 17, fill: HAIR });
    var lL = line(g, LEG, 14), lR = line(g, LEG, 14), sL = line(g, SHOE, 9), sR = line(g, SHOE, 9);
    var tor = line(g, TOP, 25), bump = el(g, "circle", { r: 14.5, fill: "#f4769f" }), neck = line(g, SKIN, 9), head = el(g, "g", {});
    el(head, "circle", { r: 13, fill: SKIN }); el(head, "path", { d: "M-13 0 A13 13 0 0 1 13 0 Q8 -8 0 -8 Q-8 -8 -13 0 Z", fill: HAIR });
    el(head, "circle", { cx: -4.5, cy: 0, r: 1.5, fill: "#5a3a4a" }); el(head, "circle", { cx: 4.5, cy: 0, r: 1.5, fill: "#5a3a4a" }); el(head, "path", { d: "M-3.5 5 Q0 8 3.5 5", stroke: "#c2607a", "stroke-width": 1.6, fill: "none", "stroke-linecap": "round" });
    var db = dumbbell(g), aL = line(g, SKIN, 9), aR = line(g, SKIN, 9);
    return function(t){
      var y = 108 + 26 * t, x = 100, sy = y - 44;
      [[lL, sL, -1], [lR, sR, 1]].forEach(function(a){ var hp = [x + 6 * a[2], y], f = [x + 40 * a[2], 171]; pts(a[0], [hp, joint(hp, f, THIGH, SHIN, a[2]), f]); pts(a[1], [[f[0] - 1 * a[2], 175], [f[0] + 11 * a[2], 175.5]]); });
      pts(tor, [[x, y - 2], [x, sy + 7]]); bump.setAttribute("cx", x); bump.setAttribute("cy", y - 15);
      pts(neck, [[x, sy], [x, sy - 15]]); put(head, x, sy - 20); hairB.setAttribute("cx", x); hairB.setAttribute("cy", sy - 16);
      var h = [x, sy + 49]; [[aL, -1], [aR, 1]].forEach(function(a){ var s = [x + 14 * a[1], sy + 5]; pts(a[0], [s, joint(s, h, UPPER + 1, FORE + 1, a[1]), [h[0] + 3 * a[1], h[1]]]); });
      put(db, h[0], h[1] + 10, 90);
    };
  }

  function make(name, label){
    var def = A[name]; if (!def) return null;
    var svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", "0 0 200 192"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "Animation of " + label);
    if (!def.walk) el(svg, "path", { d: "M14 " + (FLOOR + 2) + "H186", stroke: "#f6d7e2", "stroke-width": 4, "stroke-linecap": "round" });
    var draw = def.front2 ? sumo(svg) : side(svg, def), total = 0;
    if (def.k) def.k.forEach(function(k){ total += k[1] + k[2]; });
    svg.tick = function(t){
      if (def.front2) { var c = t % 3.4, v = c < 1.5 ? ease(c / 1.5) : c < 1.85 ? 1 : c < 2.95 ? 1 - ease((c - 1.85) / 1.1) : 0; return draw(v); }
      if (def.walk) {
        var ph = t * 1.05 % 1, ft = function(q){ q %= 1; var x, y = 0; if (q < .55) x = 22 - 44 * q / .55; else { var u = (q - .55) / .45; x = -22 + 44 * ease(u); y = 13 * Math.sin(Math.PI * u); } return [90 + x, 170 - y - (q > .45 && q < .6 ? 3 : 0), 104 + x, 174.5 - y * .7]; }, sw = 18 * Math.cos(ph * 2 * Math.PI);
        return draw(P([92, 100 + 1.6 * Math.cos(ph * 4 * Math.PI)], 3, ft(ph), ft(ph + .5), [-sw * .8 + 6, 40], [sw * .8 + 6, 40]), { shift: t * 84 });
      }
      var n = Math.floor(t / total), c = t % total, K = def.k, prev = K[K.length - 1][0], swap = def.swap && n % 2 === 1, done = 0, len = 0, i;
      if (def.swap) prev = K[0][0];
      for (i = 0; i < K.length; i++) {
        if (c < K[i][1]) { var u = ease(c / K[i][1]), q = {}; for (var a in K[i][0]) q[a] = mix(prev[a], K[i][0][a], u); return draw(q, { swap: swap, shift: def.travel ? n * def.travel + def.travel * (i - 1 + u) / 2 : 0 }); }
        c -= K[i][1];
        if (c < K[i][2] || i === K.length - 1) return draw(K[i][0], { swap: swap, held: i === 1 ? c / K[i][2] : 0, shift: def.travel ? n * def.travel + def.travel * i / 2 : 0 });
        c -= K[i][2]; prev = K[i][0];
      }
    };
    svg.tick(0);
    return svg;
  }

  // one shared clock; only the animations on screen move
  var live = [], calm = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function(es){ es.forEach(function(e){ e.target.seen = e.isIntersecting; }); }, { rootMargin: "60px" }) : null;
  function loop(now){ live = live.filter(function(s){ return s.isConnected; }); live.forEach(function(s){ if (s.play && s.seen !== false) { s.t = (s.t || 0) + Math.min(.05, (now - (s.last || now)) / 1000); s.tick(s.t); } s.last = now; }); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);
  window.moveAnim = function(name, label, t){
    var s = make(name, label); if (!s) return null;
    s.t = t || 0; s.play = !calm; s.tick(s.t); live.push(s); if (io) io.observe(s);
    return s;
  };
})();
