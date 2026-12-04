/* Improved GNSS Mission Planning prototype. Data: improved-data.js (GMP_DAY), map-data.js (GMP_MAP_DATA). */
(function () {
  "use strict";
  var D = window.GMP_DAY;
  var SYS = [
    { key: "gps", name: "GPS", letter: "G", color: "#1853c6" },
    { key: "glonass", name: "GLONASS", letter: "R", color: "#c00079" },
    { key: "galileo", name: "Galileo", letter: "E", color: "#28740a" },
    { key: "beidou", name: "BeiDou", letter: "C", color: "#d07d50" },
    { key: "qzss", name: "QZSS", letter: "J", color: "#a76ef8" },
    { key: "irnss", name: "NavIC", letter: "I", color: "#11a6a9" }
  ];
  var SYS_BY_LETTER = {}; SYS.forEach(function (s) { SYS_BY_LETTER[s.letter] = s; });
  var DOPS = [
    { key: "pdop", name: "PDOP", desc: "3D position", color: "#4f8cff" },
    { key: "hdop", name: "HDOP", desc: "horizontal", color: "#2fbf8f" },
    { key: "vdop", name: "VDOP", desc: "height", color: "#f08a24" },
    { key: "gdop", name: "GDOP", desc: "position + time", color: "#a78bfa" }
  ];
  var KP = (function () { // Kp cells in Berlin time: UTC 3-hour bins shifted by +1 h
    var edges = [0, 60, 240, 420, 600, 780, 960, 1140, 1320, 1440];
    return D.kp.bins.map(function (v, i) { return { from: edges[i], to: edges[i + 1], kp: v, observed: i < D.kp.observed }; });
  })();
  var SITE = { lat: 51.005194, lon: 14.031893, alt: 434 };
  var state = {
    t: 0, // minutes since midnight, step 5
    limits: { dop: "pdop", maxDop: 3, minSats: 4, cutoff: 0 },
    hiddenDop: {}, hiddenSys: {},
    active: null, // active satellite name
    date: new Date(2026, 10, 20),
    site: { lat: SITE.lat, lon: SITE.lon, alt: SITE.alt },
    tz: { mode: "location", zone: "Europe/Berlin" }, dayStart: 0
  };

  // ---------- helpers ----------
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function hhmm(m) { m = Math.round(m); return pad(Math.floor(m / 60) % 25) + ":" + pad(m % 60); }
  function idx(m) { return Math.min(288, Math.max(0, Math.round(m / 5))); }
  function total(i) { var s = 0; SYS.forEach(function (x) { s += D.sats[x.key][i]; }); return s; }
  function kpAt(m) { for (var i = 0; i < KP.length; i++) if (m < KP[i].to) return KP[i]; return KP[KP.length - 1]; }
  function kpWord(v) { return v >= 5 ? "Storm" : v >= 4 ? "Unsettled" : "Quiet"; }
  function kpClass(v) { return v >= 5 ? "kp-storm" : v >= 4 ? "kp-unsettled" : "kp-quiet"; }
  function fmtCoord(lat, lon) { return Math.abs(lat).toFixed(4) + "° " + (lat >= 0 ? "N" : "S") + ", " + Math.abs(lon).toFixed(4) + "° " + (lon >= 0 ? "E" : "W"); }
  function dur(m) { return m < 60 ? m + " min" : Math.floor(m / 60) + " h" + (m % 60 ? " " + (m % 60) + " min" : ""); }
  function zoneCity(z) { return z === "UTC" ? "UTC" : z.split("/").pop().replace(/_/g, " "); }
  function fmtDate(d) { return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" }); }
  function el(tag, attrs, html) { var e = document.createElement(tag); if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); }); if (html != null) e.innerHTML = html; return e; }
  var SVGNS = "http://www.w3.org/2000/svg";
  function sv(tag, attrs) { var e = document.createElementNS(SVGNS, tag); Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); }); return e; }
  var ICON = {
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    locate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3"/><path d="M12 19v3"/><path d="M2 12h3"/><path d="M19 12h3"/><circle cx="12" cy="12" r="7"/></svg>'
  };

  // ---------- evaluation against limits ----------
  function evaluate() {
    var L = state.limits, bad = [], worst = { v: -1, i: 0 }, best = { v: 99, i: 0 }, minS = { v: 999, i: 0 }, maxS = 0;
    for (var i = 0; i < 288; i++) {
      var dv = D.dop[L.dop][i], n = total(i);
      if (dv > worst.v) worst = { v: dv, i: i };
      if (dv < best.v) best = { v: dv, i: i };
      if (n < minS.v) minS = { v: n, i: i };
      if (n > maxS) maxS = n;
      bad.push(dv > L.maxDop || n < L.minSats);
    }
    var windows = [], s = null;
    bad.forEach(function (b, i) { if (b && s === null) s = i; if (!b && s !== null) { windows.push([s * 5, i * 5]); s = null; } });
    if (s !== null) windows.push([s * 5, 1440]);
    return { bad: bad, windows: windows, worst: worst, best: best, minS: minS, maxS: maxS };
  }

  // Marks times that break the limits: bands in the charts, status in the table
  function renderLimits() {
    var E = evaluate();
    renderBands(E);
    if (!$("#table-view").hidden) renderTable();
  }

  // ---------- time slider ----------
  var thumb = $("#thumb"), slider = $("#slider");
  function setTime(m, opts) {
    m = Math.max(0, Math.min(1435, Math.round(m / 5) * 5));
    if (opts && opts.fine) m = Math.max(0, Math.min(1439, Math.round(opts.fine)));
    state.t = m;
    var pct = m / 1440 * 100;
    thumb.style.left = pct + "%"; $("#slider-fill").style.width = pct + "%";
    thumb.setAttribute("aria-valuenow", String(m)); thumb.setAttribute("aria-valuetext", hhmm(m) + " " + zoneCity(state.tz.zone) + " time");
    $("#clock").textContent = hhmm(m); $("#sky-time").textContent = hhmm(m);
    renderSky(); updateCursors(); updateLegendValues(); updateRays();
  }
  function timeFromX(x) { var r = slider.getBoundingClientRect(); return (x - r.left) / r.width * 1440; }
  slider.addEventListener("pointerdown", function (e) {
    slider.setPointerCapture(e.pointerId); setTime(timeFromX(e.clientX)); thumb.focus({ preventScroll: true });
    function mv(ev) { setTime(timeFromX(ev.clientX)); }
    function up() { slider.removeEventListener("pointermove", mv); slider.removeEventListener("pointerup", up); }
    slider.addEventListener("pointermove", mv); slider.addEventListener("pointerup", up);
  });
  thumb.addEventListener("keydown", function (e) {
    var t = state.t, map = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 60, PageDown: -60 };
    if (e.key in map) { var d = map[e.key]; if (e.shiftKey && Math.abs(d) === 5) { setTime(0, { fine: t + d / 5 }); } else setTime(t + d); e.preventDefault(); }
    else if (e.key === "Home") { setTime(0); e.preventDefault(); }
    else if (e.key === "End") { setTime(1435); e.preventDefault(); }
  });
  // stuck shadow for the sticky bar
  var sentinel = el("div"); sentinel.style.height = "1px"; $("#time-bar").before(sentinel);
  new IntersectionObserver(function (en) { $("#time-bar").classList.toggle("is-stuck", !en[0].isIntersecting); }).observe(sentinel);

  // ---------- skyplot ----------
  var skySvg = $("#sky-focus svg.skyplot");
  skySvg.removeAttribute("role"); skySvg.removeAttribute("aria-label"); skySvg.setAttribute("aria-hidden", "true");
  var satLayer = sv("g", { class: "sats" }); skySvg.appendChild(satLayer);
  // terrain mask elevation by azimuth, parsed from the original's mask outline
  var maskPts = (function () {
    var d = $("path.mask", skySvg).getAttribute("d"), part = d.slice(d.indexOf("M", 5)), pts = [];
    var re = /(?:A\s*[\d.]+,[\d.]+\s+[\d.]+\s+\d,\d\s+|[ML]\s*)([\d.-]+),\s*([\d.-]+)/g, m;
    while ((m = re.exec(part))) { var x = +m[1] - 250, y = +m[2] - 250; pts.push(polar(x, y)); }
    return pts.sort(function (a, b) { return a.az - b.az; });
  })();
  function polar(dx, dy) { var r = Math.sqrt(dx * dx + dy * dy); var az = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360; return { az: az, el: Math.max(0, 90 * (1 - r / 210)) }; }
  function maskAt(az) {
    if (!maskPts.length) return 0;
    for (var i = 0; i < maskPts.length; i++) if (maskPts[i].az >= az) { var a = maskPts[i - 1] || maskPts[maskPts.length - 1], b = maskPts[i]; var span = (b.az - a.az + 360) % 360 || 1; var w = ((az - a.az + 360) % 360) / span; return a.el + (b.el - a.el) * w; }
    return maskPts[maskPts.length - 1].el;
  }
  function satsAt(m) {
    var f = m / 15, i0 = Math.min(D.frames.length - 1, Math.floor(f)), i1 = Math.min(D.frames.length - 1, i0 + 1), w = f - i0;
    var A = {}, B = {}; D.frames[i0].s.forEach(function (s) { A[s[0]] = s; }); D.frames[i1].s.forEach(function (s) { B[s[0]] = s; });
    var names = Object.keys(w < .5 ? A : B), out = [];
    names.forEach(function (n) {
      var a = A[n] || B[n], b = B[n] || A[n];
      var x = a[1] + (b[1] - a[1]) * w, y = a[2] + (b[2] - a[2]) * w, used = (w < .5 ? a : b)[3] === 1;
      var p = polar(x - 250, y - 250), sys = SYS_BY_LETTER[n[0]];
      var reason = used ? "Used in the solution" : (p.el <= maskAt(p.az) + 1 ? "Not used: behind terrain" : "Not used: health or settings");
      out.push({ name: n, sys: sys, x: x, y: y, used: used, az: p.az, el: p.el, reason: reason });
    });
    return out;
  }
  var R = 14, current = [];
  function declutter(list) {
    list.forEach(function (s) { s.dx = s.x; s.dy = s.y; });
    for (var it = 0; it < 40; it++) {
      for (var i = 0; i < list.length; i++) for (var j = i + 1; j < list.length; j++) {
        var a = list[i], b = list[j], dx = b.dx - a.dx, dy = b.dy - a.dy, d = Math.sqrt(dx * dx + dy * dy) || .01, min = 2 * R + 1.5;
        if (d < min) { var push = (min - d) / 2, ux = dx / d, uy = dy / d; a.dx -= ux * push; a.dy -= uy * push; b.dx += ux * push; b.dy += uy * push; }
      }
      list.forEach(function (s) { s.dx += (s.x - s.dx) * .04; s.dy += (s.y - s.dy) * .04; });
    }
  }
  function renderSky() {
    current = satsAt(state.t); declutter(current);
    satLayer.innerHTML = "";
    var leaders = sv("g", {}), dots = sv("g", {});
    satLayer.appendChild(leaders);
    current.sort(function (a, b) { return a.used - b.used; }).forEach(function (s) {
      if (Math.hypot(s.dx - s.x, s.dy - s.y) > 5) {
        leaders.appendChild(sv("line", { class: "leader", x1: s.x, y1: s.y, x2: s.dx, y2: s.dy }));
        leaders.appendChild(sv("circle", { class: "true-pos", cx: s.x, cy: s.y, r: 2 }));
      }
      var g = sv("g", { class: "sat system-" + s.sys.key + (s.used ? "" : " unused") + (state.active === s.name ? " is-active" : ""), "data-name": s.name });
      g.appendChild(sv("circle", { class: "satellite", cx: s.dx, cy: s.dy, r: R }));
      var tx = sv("text", { class: "satellite-label", x: s.dx, y: s.dy, dy: "0.35em" }); tx.textContent = s.name; g.appendChild(tx);
      dots.appendChild(g);
    });
    satLayer.appendChild(dots);
    var used = current.filter(function (s) { return s.used; }).length;
    $("#sky-sub").textContent = "· " + used + " in use, " + (current.length - used) + " not used";
    if (state.active) showCard(state.active);
  }
  var card = $("#sat-card"), wrap = $("#sky-wrap");
  function satByName(n) { for (var i = 0; i < current.length; i++) if (current[i].name === n) return current[i]; return null; }
  function showCard(name) {
    var s = satByName(name); if (!s) { hideCard(); return; }
    state.active = name;
    $$("g.sat", skySvg).forEach(function (g) { g.classList.toggle("is-active", g.getAttribute("data-name") === name); });
    card.innerHTML = '<b>' + s.name + '</b> · ' + s.sys.name +
      '<div class="row"><span>Elevation</span><span>' + Math.round(s.el) + '°</span></div>' +
      '<div class="row"><span>Azimuth</span><span>' + Math.round(s.az) + '° ' + compass(s.az) + '</span></div>' +
      '<div class="state">' + s.reason + '</div>';
    card.hidden = false;
    var sr = skySvg.getBoundingClientRect(), wr = wrap.getBoundingClientRect(), k = sr.width / 468;
    var px = (s.dx - 16) * k + sr.left - wr.left, py = (s.dy - 16) * k + sr.top - wr.top;
    var left = px + 22, top = py - 20;
    if (left + card.offsetWidth > wr.width) left = px - 22 - card.offsetWidth;
    card.style.left = Math.max(0, left) + "px"; card.style.top = Math.max(0, top) + "px";
    $("#sky-live").textContent = s.name + ", " + s.sys.name + ", elevation " + Math.round(s.el) + " degrees, azimuth " + Math.round(s.az) + ". " + s.reason + ".";
    updateRays();
  }
  function hideCard() { state.active = null; card.hidden = true; $$("g.sat.is-active", skySvg).forEach(function (g) { g.classList.remove("is-active"); }); updateRays(); }
  function compass(az) { return ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][Math.round(az / 45) % 8]; }
  skySvg.addEventListener("pointerover", function (e) { var g = e.target.closest("g.sat"); if (g) showCard(g.getAttribute("data-name")); });
  skySvg.addEventListener("pointerleave", function () { if (document.activeElement !== $("#sky-focus")) hideCard(); });
  skySvg.addEventListener("click", function (e) { var g = e.target.closest("g.sat"); if (g) showCard(g.getAttribute("data-name")); });
  $("#sky-focus").addEventListener("keydown", function (e) {
    var order = current.slice().sort(function (a, b) { return a.az - b.az; });
    if (!order.length) return;
    var i = order.findIndex(function (s) { return s.name === state.active; });
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { i = (i + 1) % order.length; }
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { i = (i - 1 + order.length) % order.length; }
    else if (e.key === "Escape") { hideCard(); return; } else return;
    e.preventDefault(); showCard(order[i].name);
  });
  $("#sky-focus").addEventListener("blur", hideCard);

  // ---------- day charts ----------
  var grid = $("#day-grid");
  var Y_DOP = 4, Y_SAT = 50;
  function linePath(arr, max) { return arr.map(function (v, i) { return (i ? "L" : "M") + (i * 300) + "," + (100 - v / max * 100).toFixed(2); }).join(" "); }
  function axis(labels) { var a = el("div", { class: "day-axis", "aria-hidden": "true" }); labels.forEach(function (l) { var s = el("span", null, l[0]); s.style.bottom = l[1] + "%"; a.appendChild(s); }); return a; }
  function gridLines(svg, values, max) { values.forEach(function (v) { svg.appendChild(sv("line", { class: "grid", x1: 0, x2: 86400, y1: 100 - v / max * 100, y2: 100 - v / max * 100 })); }); for (var h = 3; h < 24; h += 3) svg.appendChild(sv("line", { class: "grid", x1: h * 3600, x2: h * 3600, y1: 0, y2: 100 })); }
  function helpBtn(key, label) { return '<button class="info-btn" type="button" data-help="' + key + '" aria-label="About ' + label + '">' + ICON.info + '</button>'; }

  // DOP row
  var dopLabel = el("div", { class: "day-label" });
  dopLabel.innerHTML = '<div class="head">DOP ' + helpBtn("dop", "DOP") + '</div>';
  DOPS.forEach(function (d) {
    var b = el("button", { type: "button", class: "legend-item" + (d.key === state.limits.dop ? " is-limited" : ""), "aria-pressed": "true", "data-dop": d.key, title: "Show or hide " + d.name });
    b.innerHTML = '<span class="swatch" style="background:' + d.color + '"></span><span class="name">' + d.name + ' <span class="muted">' + d.desc + '</span></span><span class="value num"></span>';
    b.addEventListener("click", function () { state.hiddenDop[d.key] = !state.hiddenDop[d.key]; b.setAttribute("aria-pressed", String(!state.hiddenDop[d.key])); drawDop(); });
    dopLabel.appendChild(b);
  });
  var dopPlot = el("div", { class: "day-plot dop", "data-kind": "dop" });
  var dopSvg = sv("svg", { viewBox: "0 0 86400 100", preserveAspectRatio: "none", "aria-hidden": "true" }); dopPlot.appendChild(dopSvg);
  grid.appendChild(dopLabel); grid.appendChild(axis([["0", 0], ["1", 25], ["2", 50], ["3", 75], ["4", 100]])); grid.appendChild(dopPlot);
  function drawDop() {
    dopSvg.innerHTML = ""; gridLines(dopSvg, [1, 2, 3], Y_DOP);
    var bands = sv("g", { class: "bands" }); dopSvg.appendChild(bands);
    var L = state.limits;
    DOPS.slice().reverse().forEach(function (d) {
      if (state.hiddenDop[d.key]) return;
      dopSvg.appendChild(sv("path", { class: "ln" + (d.key === L.dop ? " is-limited" : " minor"), d: linePath(D.dop[d.key].map(function (v) { return Math.min(v, Y_DOP); }), Y_DOP), stroke: d.color }));
    });
    $$(".legend-item", dopLabel).forEach(function (b) { b.classList.toggle("is-limited", b.getAttribute("data-dop") === L.dop); });
  }

  // Satellites row
  var satLabel = el("div", { class: "day-label" });
  satLabel.innerHTML = '<div class="head">Satellites in use ' + helpBtn("sats", "satellites in use") + '<span class="total num" id="sat-total"></span></div>';
  SYS.forEach(function (s) {
    var b = el("button", { type: "button", class: "legend-item", "aria-pressed": "true", "data-sys": s.key, title: "Show or hide " + s.name });
    b.innerHTML = '<span class="swatch" style="background:' + s.color + '"></span><span class="name">' + s.name + '</span><span class="value num"></span>';
    b.addEventListener("click", function () { state.hiddenSys[s.key] = !state.hiddenSys[s.key]; b.setAttribute("aria-pressed", String(!state.hiddenSys[s.key])); drawSats(); });
    satLabel.appendChild(b);
  });
  var satPlot = el("div", { class: "day-plot sats", "data-kind": "sats" });
  var satSvg = sv("svg", { viewBox: "0 0 86400 100", preserveAspectRatio: "none", "aria-hidden": "true" }); satPlot.appendChild(satSvg);
  grid.appendChild(satLabel); grid.appendChild(axis([["0", 0], ["10", 20], ["20", 40], ["30", 60], ["40", 80], ["50", 100]])); grid.appendChild(satPlot);
  function drawSats() {
    satSvg.innerHTML = ""; gridLines(satSvg, [10, 20, 30, 40], Y_SAT);
    var base = new Array(289).fill(0);
    SYS.forEach(function (s) {
      if (state.hiddenSys[s.key]) return;
      var top = base.map(function (b, i) { return b + D.sats[s.key][i]; });
      var d = top.map(function (v, i) { return (i ? "L" : "M") + i * 300 + "," + (100 - v / Y_SAT * 100).toFixed(2); }).join(" ");
      for (var i = 288; i >= 0; i--) d += " L" + i * 300 + "," + (100 - base[i] / Y_SAT * 100).toFixed(2);
      satSvg.appendChild(sv("path", { class: "area", d: d + " Z", fill: s.color, stroke: s.color }));
      base = top;
    });
  }

  // Kp row
  var kpLabel = el("div", { class: "day-label" });
  var kpMax = Math.max.apply(null, KP.map(function (k) { return k.kp; }));
  kpLabel.innerHTML = '<div class="head">Space weather ' + helpBtn("kp", "space weather") + '</div><div><b id="kp-word"></b> <span class="muted" id="kp-now"></span></div><div class="note">' + kpWord(kpMax) + " all day, Kp up to " + kpMax + '</div>';
  var kpPlot = el("div", { class: "day-plot kp", "data-kind": "kp" });
  var cells = el("div", { class: "kp-cells" }); kpPlot.appendChild(cells);
  KP.forEach(function (k) {
    var c = el("div", { class: "kp-cell " + kpClass(k.kp) + (k.observed ? "" : " est"), title: hhmm(k.from) + "–" + hhmm(k.to) + ": Kp " + k.kp + (k.observed ? " observed" : " estimated") });
    c.style.flex = (k.to - k.from) + " 1 0"; c.innerHTML = "<span>" + k.kp + "</span>"; cells.appendChild(c);
  });
  grid.appendChild(kpLabel); grid.appendChild(el("div", { class: "day-axis" })); grid.appendChild(kpPlot);
  var axisRow = el("div", { class: "axis-row", "aria-hidden": "true" });
  axisRow.innerHTML = [0, 3, 6, 9, 12, 15, 18, 21, 24].map(function (h) { return '<span style="left:' + (h / 24 * 100) + '%">' + pad(h) + ':00</span>'; }).join("");
  grid.appendChild(axisRow);
  // Legend row: same content and markup as the original (day-legend); only the over-limit colour changed (improved.css)
  var legend = el("div", { class: "day-legend" });
  legend.innerHTML = '<span class="legend-note outside-threshold" id="limit-note"></span><span class="legend-note no-solution">No solution</span>' +
    '<span class="legend-item kp-legend observed kp-quiet"><span class="swatch"></span>Kp observed</span><span class="legend-item kp-legend estimated kp-quiet"><span class="swatch"></span>Kp estimated</span>' +
    '<a class="kp-source" href="https://www.swpc.noaa.gov/products/planetary-k-index" target="_blank" rel="noopener">Kp index from NOAA SWPC</a>';
  grid.appendChild(legend);
  function narrowKp() { $$(".kp-cell", cells).forEach(function (c) { c.classList.toggle("narrow", c.getBoundingClientRect().width < 34); }); }
  window.addEventListener("resize", narrowKp);

  // bands over limit: drawn only when they exist, legend note only then
  function renderBands(E) {
    [dopSvg, satSvg].forEach(function (svg) { var g = $("g.bands", svg) || svg.insertBefore(sv("g", { class: "bands" }), svg.firstChild); g.innerHTML = ""; E.windows.forEach(function (w) { g.appendChild(sv("rect", { class: "band outside-threshold", x: w[0] * 60, width: (w[1] - w[0]) * 60, y: 0, height: 100 })); }); });
    var L = state.limits;
    $("#limit-note").textContent = L.dop.toUpperCase() + " > " + L.maxDop + " or fewer than " + L.minSats + " satellites";
  }

  // cursor, hover, tooltip, click-to-jump
  var plots = [dopPlot, satPlot, kpPlot], tip = $("#chart-tip");
  plots.forEach(function (p) {
    p.appendChild(el("div", { class: "cursor-line" }));
    var hl = el("div", { class: "hover-line" }); hl.hidden = true; p.appendChild(hl);
    p.addEventListener("pointermove", function (e) {
      var r = p.getBoundingClientRect(), m = Math.max(0, Math.min(1435, Math.round((e.clientX - r.left) / r.width * 288) * 5));
      hl.hidden = false; hl.style.left = (m / 1440 * 100) + "%"; showTip(p.getAttribute("data-kind"), m, e);
    });
    p.addEventListener("pointerleave", function () { hl.hidden = true; tip.hidden = true; });
    p.addEventListener("click", function (e) { var r = p.getBoundingClientRect(); setTime((e.clientX - r.left) / r.width * 1440); });
  });
  function showTip(kind, m, e) {
    var i = idx(m), rows = "";
    if (kind === "dop") rows = DOPS.map(function (d) { return '<div class="r"><span class="sw" style="background:' + d.color + '"></span>' + d.name + '<span class="v">' + D.dop[d.key][i].toFixed(2) + '</span></div>'; }).join("");
    else if (kind === "sats") rows = SYS.map(function (s) { return '<div class="r"><span class="sw" style="background:' + s.color + '"></span>' + s.name + '<span class="v">' + D.sats[s.key][i] + '</span></div>'; }).join("") + '<div class="r"><b>Total</b><span class="v">' + total(i) + '</span></div>';
    else { var k = kpAt(m); rows = '<div class="r">Kp ' + (k.observed ? "observed" : "estimated") + '<span class="v">' + k.kp + '</span></div><div class="r">' + kpWord(k.kp) + '</div>'; }
    tip.innerHTML = '<div class="t">' + hhmm(m) + '</div>' + rows; tip.hidden = false;
    var x = e.pageX + 14, y = e.pageY + 14;
    if (x + tip.offsetWidth > window.scrollX + document.documentElement.clientWidth - 8) x = e.pageX - 14 - tip.offsetWidth;
    tip.style.left = x + "px"; tip.style.top = y + "px";
  }
  function updateCursors() { plots.forEach(function (p) { $(".cursor-line", p).style.left = (state.t / 1440 * 100) + "%"; }); }
  function updateLegendValues() {
    var i = idx(state.t);
    $$(".legend-item[data-dop]", dopLabel).forEach(function (b) { $(".value", b).textContent = D.dop[b.getAttribute("data-dop")][i].toFixed(2); });
    $$(".legend-item[data-sys]", satLabel).forEach(function (b) { $(".value", b).textContent = D.sats[b.getAttribute("data-sys")][i]; });
    $("#sat-total").textContent = total(i);
    var k = kpAt(state.t); $("#kp-word").textContent = kpWord(k.kp); $("#kp-now").textContent = "Kp " + k.kp + (k.observed ? " observed" : " estimated") + " at " + hhmm(state.t);
    if (!$("#table-view").hidden) $$("#table-view tr[data-h]").forEach(function (r) { r.classList.toggle("is-now", +r.getAttribute("data-h") === Math.floor(state.t / 60)); });
  }

  // ---------- table view ----------
  function renderTable() {
    var L = state.limits, h = '<div class="day-table-wrap"><table class="day-table"><caption>Values on the hour. Status uses your limits (' + L.dop.toUpperCase() + ' ≤ ' + L.maxDop + ', at least ' + L.minSats + ' satellites).</caption><thead><tr><th scope="col">Time</th>' +
      DOPS.map(function (d) { return '<th scope="col">' + d.name + '</th>'; }).join("") + '<th scope="col">Satellites</th>' + SYS.map(function (s) { return '<th scope="col">' + s.name + '</th>'; }).join("") + '<th scope="col">Kp</th><th scope="col">Status</th></tr></thead><tbody>';
    for (var hr = 0; hr < 24; hr++) {
      var i = hr * 12, ok = D.dop[L.dop][i] <= L.maxDop && total(i) >= L.minSats, k = kpAt(hr * 60);
      h += '<tr data-h="' + hr + '"' + (hr === Math.floor(state.t / 60) ? ' class="is-now"' : "") + '><th scope="row">' + pad(hr) + ':00</th>' + DOPS.map(function (d) { return '<td>' + D.dop[d.key][i].toFixed(2) + '</td>'; }).join("") +
        '<td>' + total(i) + '</td>' + SYS.map(function (s) { return '<td>' + D.sats[s.key][i] + '</td>'; }).join("") + '<td>' + k.kp + '</td><td>' + (ok ? "OK" : "Outside limits") + '</td></tr>';
    }
    $("#table-view").innerHTML = h + "</tbody></table></div>";
  }
  function setView(table) {
    $("#show-charts").setAttribute("aria-checked", String(!table)); $("#show-table").setAttribute("aria-checked", String(table));
    $("#charts-view").hidden = table; $("#table-view").hidden = !table; if (table) renderTable();
  }
  $("#show-charts").addEventListener("click", function () { setView(false); });
  $("#show-table").addEventListener("click", function () { setView(true); });

  // ---------- help popovers ----------
  var HELP = {
    sky: "<p>Each circle is a satellite, placed by compass direction and height above the horizon. The centre is straight up.</p><p>Hover or tap a satellite for details. Keyboard: focus the plot and use the arrow keys.</p>",
    dop: "<p><b>Dilution of precision</b> says how much the satellite geometry multiplies measurement error. Lower is better: under 2 is excellent.</p><p>Your limit checks <b>PDOP</b> (3D position). HDOP is horizontal, VDOP height, GDOP position and clock together.</p>",
    sats: "<p>Satellites above the horizon and terrain that the receiver can use, by system. A position needs at least 4; your limit sets the minimum.</p>",
    kp: "<p><b>Kp</b> measures disturbance of the Earth's magnetic field on a 0–9 scale. 0–3 is quiet, 4 unsettled, and 5 or more is a storm that can disturb RTK fixes.</p><p>Earlier hours are observed, later ones estimated (lighter cells).</p>"
  };
  var openPop = null;
  function closePop() { if (openPop) { openPop.pop.remove(); openPop.btn.setAttribute("aria-expanded", "false"); openPop = null; } }
  // Help opens on hover (mouse), and stays open when clicked, tapped or opened by keyboard.
  function openHelp(b, pinned) {
    closePop();
    var p = el("div", { class: "pop", role: "dialog", "aria-label": b.getAttribute("aria-label") }, HELP[b.getAttribute("data-help")]);
    document.body.appendChild(p); var r = b.getBoundingClientRect();
    var left = Math.min(r.left + window.scrollX, window.scrollX + document.documentElement.clientWidth - p.offsetWidth - 16);
    p.style.left = Math.max(16, left) + "px"; p.style.top = (r.bottom + window.scrollY + 6) + "px";
    b.setAttribute("aria-expanded", "true"); openPop = { pop: p, btn: b, pinned: pinned };
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-help]");
    if (!b) { if (openPop && !e.target.closest(".pop")) closePop(); return; }
    e.stopPropagation();
    if (openPop && openPop.btn === b && openPop.pinned) { closePop(); return; }
    openHelp(b, true);
  });
  var hoverTimer;
  document.addEventListener("pointerover", function (e) {
    if (e.pointerType !== "mouse") return;
    var b = e.target.closest("[data-help]"); if (!b) return;
    clearTimeout(hoverTimer);
    if (!(openPop && openPop.btn === b)) openHelp(b, false);
  });
  document.addEventListener("pointerout", function (e) {
    if (e.pointerType !== "mouse" || !openPop || openPop.pinned) return;
    var to = e.relatedTarget;
    if (to && (to.closest("[data-help]") === openPop.btn || to.closest(".pop"))) return; // moving between button and popover
    hoverTimer = setTimeout(function () { if (openPop && !openPop.pinned) closePop(); }, 150);
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && openPop) { var b = openPop.btn; closePop(); b.focus(); } });

  // ---------- map ----------
  var map = null, marker = null;
  var coarse = window.matchMedia("(pointer: coarse)").matches;
  if (window.maplibregl) {
    map = new maplibregl.Map({ container: "map", style: "https://tiles.openfreemap.org/styles/fiord", center: [state.site.lon, state.site.lat], zoom: 14, minZoom: -2, attributionControl: { compact: true }, cooperativeGestures: coarse, preserveDrawingBuffer: !!window.GMP_CAPTURE });
    window.__map = map; // handy for debugging the prototype
    marker = new maplibregl.Marker({ color: "#dc2626" }).setLngLat([state.site.lon, state.site.lat]).addTo(map);
    map.on("load", function () {
      var a = $(".maplibregl-ctrl-attrib", $("#map")); if (a) { a.classList.remove("maplibregl-compact-show"); a.removeAttribute("open"); }
      map.addSource("rays", { type: "geojson", data: rayData() });
      map.addLayer({ id: "rays", type: "line", source: "rays", paint: { "line-color": ["get", "color"], "line-width": ["case", ["get", "active"], 3.5, 1.25], "line-opacity": ["case", ["get", "active"], 1, ["get", "dim"]] } });
      map.addLayer({ id: "ray-label", type: "symbol", source: "rays", filter: ["get", "active"], layout: { "symbol-placement": "line-center", "text-field": ["get", "name"], "text-font": ["Noto Sans Bold"], "text-size": 12, "text-offset": [0, -.8] }, paint: { "text-color": "#fff", "text-halo-color": "#0b0e14", "text-halo-width": 1.5 } });
      var md = window.GMP_MAP_DATA;
      if (md) {
        map.addSource("tracks", { type: "geojson", data: md.tracks }); map.addSource("satellites", { type: "geojson", data: md.satellites });
        map.addLayer({ id: "track-future", type: "line", source: "tracks", layout: { visibility: "none" }, paint: { "line-color": ["get", "color"], "line-dasharray": [1, 2.5], "line-opacity": ["case", ["get", "visible"], .9, .22], "line-width": ["case", ["get", "visible"], 2, 1] } });
        map.addLayer({ id: "sat-circle", type: "circle", source: "satellites", layout: { visibility: "none" }, paint: { "circle-color": ["case", ["get", "visible"], ["get", "color"], "#0b0e14"], "circle-opacity": ["case", ["get", "visible"], 1, .75], "circle-radius": ["step", ["zoom"], 5, .2, 11], "circle-stroke-color": ["case", ["get", "visible"], "#131720", ["get", "color"]], "circle-stroke-width": 1.5 } });
        map.addLayer({ id: "sat-label", type: "symbol", source: "satellites", layout: { visibility: "none", "text-allow-overlap": true, "text-ignore-placement": true, "text-field": ["get", "name"], "text-font": ["Noto Sans Bold"], "text-size": 10 }, paint: { "text-color": ["case", ["get", "visible"], ["get", "ink"], "#9ea6b6"] } });
      }
      setMapView(worldView); // apply the default view once the layers exist
    });
    map.on("zoomend", updateRays); map.on("resize", updateRays);
    map.on("click", function (e) {
      if (worldView) return;
      var ll = e.lngLat, box = el("div", { class: "map-pop" });
      box.innerHTML = "<b>Move the receiver here?</b>" + fmtCoord(ll.lat, ll.lng) + '<div class="btns"><button class="primary" type="button">Move</button><button type="button">Cancel</button></div>';
      var pop = new maplibregl.Popup({ closeButton: false, maxWidth: "260px" }).setLngLat(ll).setDOMContent(box).addTo(map);
      var btns = box.querySelectorAll("button");
      btns[0].addEventListener("click", function () { pop.remove(); moveSite(ll.lat, ll.lng, state.site.alt, "Receiver moved"); });
      btns[1].addEventListener("click", function () { pop.remove(); });
      btns[0].focus();
    });
  }
  function dest(lat, lon, az, dist) {
    var R0 = 6371000, d = dist / R0, b = az * Math.PI / 180, p1 = lat * Math.PI / 180, l1 = lon * Math.PI / 180;
    var p2 = Math.asin(Math.sin(p1) * Math.cos(d) + Math.cos(p1) * Math.sin(d) * Math.cos(b));
    var l2 = l1 + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(p1), Math.cos(d) - Math.sin(p1) * Math.sin(p2));
    return [l2 * 180 / Math.PI, p2 * 180 / Math.PI];
  }
  function rayData() {
    // ray length fits inside the visible map: 40% of the shorter side at the current zoom
    var reach = 1000;
    if (map) { var c = map.getContainer(), mpp = 78271.517 * Math.cos(state.site.lat * Math.PI / 180) / Math.pow(2, map.getZoom()); reach = 0.4 * Math.min(c.clientWidth, c.clientHeight) * mpp; }
    var feats = current.filter(function (s) { return s.used; }).map(function (s) {
      var len = reach * (0.12 + 0.88 * Math.cos(s.el * Math.PI / 180));
      return { type: "Feature", properties: { name: s.name, color: s.sys.color, active: s.name === state.active, dim: state.active ? .25 : .6 }, geometry: { type: "LineString", coordinates: [[state.site.lon, state.site.lat], dest(state.site.lat, state.site.lon, s.az, len)] } };
    });
    return { type: "FeatureCollection", features: feats };
  }
  function updateRays() { if (map && map.getSource && map.getSource("rays")) map.getSource("rays").setData(rayData()); }
  function worldZoom() { var w = map ? map.getContainer().clientWidth : 700; return Math.max(0, Math.log2(w / 512)); } // one world copy fills the map width
  var worldView = true; // World is the default view (PO request 2026-11-24)
  function setMapView(world) {
    worldView = world;
    $("#view-site").setAttribute("aria-pressed", String(!world)); $("#view-world").setAttribute("aria-pressed", String(world));
    $("#map-note").textContent = world ? "Points under each satellite at 00:00, with their paths for the next hours." : "Lines point to the satellites in use. Shorter means higher in the sky.";
    if (!map) return;
    map.jumpTo(world ? { center: [state.site.lon, 20], zoom: worldZoom() } : { center: [state.site.lon, state.site.lat], zoom: 14 });
    ["track-future", "sat-circle", "sat-label"].forEach(function (id) { if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", world ? "visible" : "none"); });
    ["rays", "ray-label"].forEach(function (id) { if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", world ? "none" : "visible"); });
  }
  $("#view-site").addEventListener("click", function () { setMapView(false); });
  $("#view-world").addEventListener("click", function () { setMapView(true); });

  // ---------- receiver location ----------
  function renderLocation() { $("#loc-text").innerHTML = fmtCoord(state.site.lat, state.site.lon) + "<small>" + Math.round(state.site.alt) + " m</small>"; }
  function moveSite(lat, lon, alt, msg) {
    var prev = { lat: state.site.lat, lon: state.site.lon, alt: state.site.alt };
    state.site = { lat: lat, lon: lon, alt: alt };
    if (marker) marker.setLngLat([lon, lat]); if (map && !worldView) map.easeTo({ center: [lon, lat] });
    renderLocation(); updateRays();
    toast(msg, function () { moveSite(prev.lat, prev.lon, prev.alt, "Receiver moved back"); });
  }
  var toastTimer;
  function toast(msg, undo) {
    var old = $(".toast"); if (old) old.remove(); clearTimeout(toastTimer);
    var t = el("div", { class: "toast", role: "status" }, "<span>" + msg + "</span>");
    if (undo) { var b = el("button", { type: "button" }, "Undo"); b.addEventListener("click", function () { t.remove(); undo(); }); t.appendChild(b); }
    document.body.appendChild(t); toastTimer = setTimeout(function () { t.remove(); }, 7000);
  }
  // parse decimal (point or comma), hemisphere letters, or degrees-minutes-seconds
  function parseCoords(str) {
    var s = str.trim().replace(/[′’']/g, "'").replace(/[″”"]/g, '"');
    if (/[^0-9\s.,;°'"NSEWnsew+\-]/.test(s)) return null; // anything else is not a coordinate
    var dms = /(\d+(?:[.,]\d+)?)\s*°\s*(?:(\d+(?:[.,]\d+)?)\s*'\s*)?(?:(\d+(?:[.,]\d+)?)\s*"\s*)?([NSEW])/gi, m, parts = [];
    while ((m = dms.exec(s))) { var v = +m[1].replace(",", ".") + (m[2] ? +m[2].replace(",", ".") / 60 : 0) + (m[3] ? +m[3].replace(",", ".") / 3600 : 0); parts.push({ v: v, h: m[4].toUpperCase() }); }
    var lat, lon;
    if (parts.length === 2) {
      parts.forEach(function (p) { var v = /[SW]/.test(p.h) ? -p.v : p.v; if (/[NS]/.test(p.h)) lat = v; else lon = v; });
    } else {
      var nums = s.match(/-?\d+(?:[.,]\d+)?\s*°?\s*[NSEW]?/gi); if (!nums || nums.length !== 2) return null;
      if (/;/.test(s) || /\d,\d+.*\d,\d+/.test(s)) nums = s.split(/[;\s]+(?=-?\d)/).filter(Boolean);
      if (nums.length !== 2) return null;
      var vals = nums.map(function (n) { var h = (n.match(/[NSEW]/i) || [""])[0].toUpperCase(); var v = parseFloat(n.replace(",", ".")); return { v: /[SW]/.test(h) ? -Math.abs(v) : v, h: h }; });
      if (vals[0].h === "E" || vals[0].h === "W") vals.reverse();
      lat = vals[0].v; lon = vals[1].v;
    }
    if (lat == null || lon == null || isNaN(lat) || isNaN(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
    return { lat: lat, lon: lon };
  }

  // ---------- dialogs (shared) ----------
  var lastOpener = null, openDlg = null;
  function openDialog(node, opener) {
    closeDialog(true);
    lastOpener = opener || document.activeElement;
    var back = el("div", { class: "backdrop" }); back.addEventListener("click", function () { closeDialog(); });
    document.body.appendChild(back); document.body.appendChild(node);
    openDlg = { node: node, back: back };
    var f = node.querySelector("[autofocus]") || node.querySelector("input, select, button"); if (f) f.focus();
  }
  function closeDialog(silent) {
    if (!openDlg) return; openDlg.node.remove(); openDlg.back.remove(); openDlg = null;
    if (!silent && lastOpener) lastOpener.focus();
  }
  document.addEventListener("keydown", function (e) {
    if (!openDlg) return;
    if (e.key === "Escape") { e.preventDefault(); closeDialog(); return; }
    if (e.key === "Tab") { // keep focus inside
      var f = $$("button:not([disabled]), input:not([disabled]), select, [tabindex='0']", openDlg.node).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return; var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
      else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
    }
  });

  // location dialog
  $("#open-location").addEventListener("click", function () {
    var d = el("div", { class: "dialog", role: "dialog", "aria-modal": "true", "aria-labelledby": "loc-dlg-title" });
    d.innerHTML = '<div class="dlg-head"><div><h2 id="loc-dlg-title">Receiver location</h2><p>Search a place or paste coordinates in any common format.</p></div><button class="close-btn" type="button" aria-label="Close">' + ICON.x + '</button></div>' +
      '<div class="dlg-body"><label class="inp">Place or coordinates<input id="loc-q" type="text" autocomplete="off" spellcheck="false" value="' + state.site.lat.toFixed(6) + ', ' + state.site.lon.toFixed(6) + '" aria-describedby="loc-help loc-err" autofocus><span class="help" id="loc-help">For example 51.0052, 14.0319 · 51,0052; 14,0319 · 51°00′18.7″N 14°01′54.8″E</span><span class="err" id="loc-err" role="alert"></span></label>' +
      '<div class="row2"><label class="inp">Altitude above the ellipsoid (m)<input id="loc-alt" type="number" inputmode="decimal" value="' + Math.round(state.site.alt) + '"><span class="help">Filled from the terrain model.</span></label><div class="inp" style="justify-content:flex-start">&nbsp;<button class="btn" type="button" id="loc-me">' + ICON.locate + 'Use my location</button></div></div></div>' +
      '<div class="dlg-foot"><span></span><span style="display:flex;gap:.5rem"><button class="btn" type="button" data-close>Cancel</button><button class="btn primary" type="button" id="loc-apply">Move receiver</button></span></div>';
    openDialog(d, this);
    var q = $("#loc-q", d), err = $("#loc-err", d);
    q.select();
    function apply() {
      var c = parseCoords(q.value);
      if (!c) {
        var looksLikeText = /[a-z]{3,}/i.test(q.value.replace(/[NSEW]\b/gi, ""));
        err.textContent = looksLikeText ? "Place search isn't connected in this prototype. Paste coordinates instead, e.g. 51.0052, 14.0319." : "We couldn't read these coordinates. Use latitude then longitude, e.g. 51.0052, 14.0319.";
        q.setAttribute("aria-invalid", "true"); q.focus(); return;
      }
      closeDialog(); moveSite(c.lat, c.lon, +$("#loc-alt", d).value || state.site.alt, "Receiver moved to " + fmtCoord(c.lat, c.lon));
    }
    q.addEventListener("input", function () { err.textContent = ""; q.removeAttribute("aria-invalid"); });
    q.addEventListener("keydown", function (e) { if (e.key === "Enter") apply(); });
    $("#loc-apply", d).addEventListener("click", apply);
    $(".close-btn", d).addEventListener("click", function () { closeDialog(); });
    $("[data-close]", d).addEventListener("click", function () { closeDialog(); });
    $("#loc-me", d).addEventListener("click", function () {
      if (!navigator.geolocation) { err.textContent = "This browser can't share its location."; return; }
      err.textContent = ""; this.disabled = true; var btn = this;
      navigator.geolocation.getCurrentPosition(function (p) { btn.disabled = false; q.value = p.coords.latitude.toFixed(6) + ", " + p.coords.longitude.toFixed(6); q.focus(); },
        function () { btn.disabled = false; err.textContent = "Location access was blocked. Allow it in the browser, or paste coordinates."; });
    });
  });

  // settings sheet
  function sigRow(name, chips) { return '<div class="sig-row"><span class="sys">' + name + '</span><div class="chips">' + chips.map(function (c) { return '<button class="chip" type="button" aria-pressed="' + (c[1] ? "true" : "false") + '"' + (c[2] ? ' disabled title="' + c[2] + '"' : "") + '>' + c[0] + '</button>'; }).join("") + '</div></div>'; }
  function openSettings(tab, opener) {
    var L = state.limits;
    var d = el("div", { class: "sheet", role: "dialog", "aria-modal": "true", "aria-labelledby": "set-title" });
    d.innerHTML = '<div class="dlg-head"><div><h2 id="set-title">Settings</h2><p>Location, antenna height and date are at the top of the page.</p></div><button class="close-btn" type="button" aria-label="Close">' + ICON.x + '</button></div>' +
      '<div class="tabs" role="tablist">' + [["limits", "Limits"], ["signals", "Signals"], ["obstructions", "Obstructions"], ["display", "Display"]].map(function (t) { return '<button role="tab" type="button" id="tab-' + t[0] + '" aria-controls="panel-' + t[0] + '" aria-selected="' + (t[0] === tab) + '" tabindex="' + (t[0] === tab ? 0 : -1) + '">' + t[1] + '</button>'; }).join("") + '</div>' +
      '<div class="dlg-body">' +
      '<div role="tabpanel" id="panel-limits" aria-labelledby="tab-limits" class="group"' + (tab === "limits" ? "" : " hidden") + '>' +
        '<h3>When is the plan good enough?</h3><p class="desc">Times that break any of these are marked as weak in the charts and in the table.</p>' +
        '<div class="sentence">Limit <select id="lim-dop" aria-label="Which DOP">' + DOPS.map(function (x) { return '<option value="' + x.key + '"' + (x.key === L.dop ? " selected" : "") + '>' + x.name + '</option>'; }).join("") + '</select> to at most <input id="lim-max" type="text" inputmode="decimal" value="' + L.maxDop + '" aria-label="Maximum DOP"></div>' +
        '<div class="sentence">Need at least <input id="lim-min" type="number" inputmode="numeric" min="4" max="60" value="' + L.minSats + '" aria-label="Minimum satellites"> satellites</div>' +
        '<label class="inp">Cut-off angle (°)<input id="lim-cut" type="number" min="0" max="45" value="' + L.cutoff + '"><span class="help">Ignore satellites lower than this above the horizon. Not recalculated in this prototype.</span></label>' +
      '</div>' +
      '<div role="tabpanel" id="panel-signals" aria-labelledby="tab-signals" class="group"' + (tab === "signals" ? "" : " hidden") + '>' +
        '<h3>Signals your receiver tracks</h3><p class="desc">A satellite counts as healthy if the signals you track are healthy. Greyed signals have no health data yet.</p>' +
        sigRow("GPS", [["L1 C/A", 1], ["L2C", 1], ["L5", 0, "No health data yet"]]) + sigRow("GLONASS", [["G1", 1], ["G2", 1]]) + sigRow("Galileo", [["E1", 1], ["E5a", 1], ["E5b", 1], ["E6", 0, "No health data yet"]]) +
        sigRow("BeiDou", [["B1I", 1], ["B3I", 1], ["B1C", 0, "No health data yet"], ["B2a", 0, "No health data yet"]]) + sigRow("QZSS", [["L1 C/A", 1], ["L2C", 1], ["L5", 1], ["L1C", 1]]) + sigRow("NavIC", [["L5", 1], ["S", 1]]) +
        '<div class="switch-row"><span class="t" id="sw-marg">Use satellites with marginal health</span><button class="switch" role="switch" aria-checked="true" aria-labelledby="sw-marg"></button></div>' +
      '</div>' +
      '<div role="tabpanel" id="panel-obstructions" aria-labelledby="tab-obstructions" class="group"' + (tab === "obstructions" ? "" : " hidden") + '>' +
        '<div class="switch-row"><span class="t" id="sw-ter">Hide satellites behind terrain</span><button class="switch" role="switch" aria-checked="true" aria-labelledby="sw-ter"></button><span class="d">Ground 350 m above sea level. Terrain rises up to 11.6° at azimuth 188° (S).</span></div>' +
        '<div class="switch-row is-disabled"><span class="t" id="sw-bld">Hide satellites behind buildings and trees</span><button class="switch" role="switch" aria-checked="false" aria-labelledby="sw-bld" aria-describedby="bld-why" disabled></button><span class="d" id="bld-why">Not available here: surface models only cover Czechia. Add buildings as obstructions below, or upload your own model.</span></div>' +
        '<div style="display:flex;gap:.5rem;flex-wrap:wrap"><button class="btn" type="button">Add obstruction</button><button class="btn" type="button">Upload surface model (GeoTIFF)</button></div>' +
      '</div>' +
      '<div role="tabpanel" id="panel-display" aria-labelledby="tab-display" class="group"' + (tab === "display" ? "" : " hidden") + '>' +
        '<h3>Theme</h3><div class="radio-seg" role="radiogroup" aria-label="Theme" id="theme-seg">' + ["System", "Light", "Dark"].map(function (t) { var cur = document.documentElement.getAttribute("data-theme") || "system"; return '<button type="button" role="radio" aria-checked="' + (cur === t.toLowerCase()) + '" data-theme-val="' + t.toLowerCase() + '">' + t + '</button>'; }).join("") + '</div>' +
      '</div></div>' +
      '<div class="dlg-foot"><button class="btn danger" type="button" id="reset">Reset all to defaults…</button><button class="btn primary" type="button" data-close>Done</button></div>';
    openDialog(d, opener);
    var tabs = $$("[role=tab]", d);
    function selectTab(btn) { tabs.forEach(function (t) { var on = t === btn; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; $("#" + t.getAttribute("aria-controls"), d).hidden = !on; }); btn.focus(); }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { selectTab(t); });
      t.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") selectTab(tabs[(i + 1) % tabs.length]); if (e.key === "ArrowLeft") selectTab(tabs[(i - 1 + tabs.length) % tabs.length]); });
    });
    function syncLimits() {
      var mx = parseFloat($("#lim-max", d).value.replace(",", ".")), mn = parseInt($("#lim-min", d).value, 10);
      state.limits.dop = $("#lim-dop", d).value;
      if (mx > 0) state.limits.maxDop = mx; if (mn >= 1) state.limits.minSats = mn;
      state.limits.cutoff = parseInt($("#lim-cut", d).value, 10) || 0;
      drawDop(); drawSats(); renderLimits(); updateLegendValues();
    }
    ["#lim-dop", "#lim-max", "#lim-min", "#lim-cut"].forEach(function (s) { $(s, d).addEventListener("input", syncLimits); });
    $$(".switch:not([disabled])", d).forEach(function (s) { s.addEventListener("click", function () { s.setAttribute("aria-checked", String(s.getAttribute("aria-checked") !== "true")); }); });
    $$(".chip:not([disabled])", d).forEach(function (c) { c.addEventListener("click", function () { c.setAttribute("aria-pressed", String(c.getAttribute("aria-pressed") !== "true")); }); });
    $$("[data-theme-val]", d).forEach(function (b) { b.addEventListener("click", function () { var v = b.getAttribute("data-theme-val"); if (v === "system") document.documentElement.removeAttribute("data-theme"); else document.documentElement.setAttribute("data-theme", v); $$("[data-theme-val]", d).forEach(function (x) { x.setAttribute("aria-checked", String(x === b)); }); }); });
    $(".close-btn", d).addEventListener("click", function () { closeDialog(); });
    $("[data-close]", d).addEventListener("click", function () { closeDialog(); });
    $("#reset", d).addEventListener("click", function () {
      if (!window.confirm("Reset limits, signals, obstructions and display to their defaults? Location and date stay.")) return;
      state.limits = { dop: "pdop", maxDop: 3, minSats: 4, cutoff: 0 }; closeDialog(); drawDop(); drawSats(); renderLimits(); updateLegendValues(); toast("Settings reset to defaults");
    });
  }
  $("#open-settings").addEventListener("click", function () { openSettings("limits", this); });

  // ---------- header actions, date ----------
  $("#alpha-banner .alpha-banner-close").addEventListener("click", function () { $("#alpha-banner").hidden = true; $("#copy-link").focus(); });
  $("#copy-link").addEventListener("click", function () {
    var b = this, lbl = $(".lbl", b);
    (navigator.clipboard ? navigator.clipboard.writeText(location.href) : Promise.reject()).then(function () {
      b.setAttribute("data-copied", ""); lbl.textContent = "Copied"; b.setAttribute("aria-label", "Link copied");
      setTimeout(function () { b.removeAttribute("data-copied"); lbl.textContent = "Copy link"; b.setAttribute("aria-label", "Copy link to this plan"); }, 2000);
    }, function () { toast("Couldn't copy. Copy the address from the browser bar."); });
  });
  $("#print").addEventListener("click", function () { window.print(); });
  function setDate(d) { state.date = d; $("#date-text").textContent = fmtDate(d); $("#clock-day").textContent = fmtDate(d); }
  $("#prev-day").addEventListener("click", function () { var d = new Date(state.date); d.setDate(d.getDate() - 1); setDate(d); });
  $("#next-day").addEventListener("click", function () { var d = new Date(state.date); d.setDate(d.getDate() + 1); setDate(d); });

  // ---------- Date & time dialog: date, time, time zone and day start together (calendar follows the WAI-ARIA date picker pattern) ----------
  var TODAY = new Date(2026, 10, 24); // prototype "today"
  var ZONES = ["Europe/Berlin", "Europe/Prague", "Europe/Vienna", "Europe/London", "UTC", "America/New_York", "Asia/Tokyo"];
  var LOCATION_ZONE = "Europe/Berlin"; // time zone of the receiver location in this prototype
  function sameDay(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
  function applyZoneLabels() {
    var city = zoneCity(state.tz.zone);
    $(".time-readout .zone").textContent = city;
    $("#date-hint").textContent = "Times in " + city + (state.tz.mode === "location" ? " (the site's time zone)." : " (chosen time zone).");
    thumb.setAttribute("aria-label", "Time of day, " + city);
    thumb.setAttribute("aria-valuetext", hhmm(state.t) + " " + city + " time");
  }
  var NAV = function (dir) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (dir < 0 ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6") + '"/></svg>'; };
  function calendar(host, initial) {
    var c = { sel: new Date(initial), focus: new Date(initial), view: new Date(initial.getFullYear(), initial.getMonth(), 1) };
    host.innerHTML = '<div class="dp-head"><button type="button" class="dp-nav" data-m="-1" aria-label="Previous month">' + NAV(-1) + '</button>' +
      '<h3 class="dp-title" aria-live="polite"></h3><button type="button" class="dp-nav" data-m="1" aria-label="Next month">' + NAV(1) + '</button></div>' +
      '<table class="dp-grid" role="grid"><thead><tr>' + ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map(function (d, i) { return '<th scope="col" abbr="' + ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][i] + '">' + d + '</th>'; }).join("") + '</tr></thead><tbody></tbody></table>' +
      '<div class="dp-foot"><button type="button" class="dp-link" data-today>Today</button></div>';
    function render(moveFocus) {
      var v = c.view, first = new Date(v.getFullYear(), v.getMonth(), 1), start = new Date(first);
      start.setDate(1 - ((first.getDay() + 6) % 7));
      $(".dp-title", host).textContent = v.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
      var rows = "";
      for (var w = 0; w < 6; w++) {
        rows += "<tr>";
        for (var i = 0; i < 7; i++) {
          var d = new Date(start); d.setDate(start.getDate() + w * 7 + i);
          var cls = ["dp-day"]; if (d.getMonth() !== v.getMonth()) cls.push("is-out"); if (sameDay(d, c.sel)) cls.push("is-selected"); if (sameDay(d, TODAY)) cls.push("is-today");
          rows += '<td role="gridcell"' + (sameDay(d, c.sel) ? ' aria-selected="true"' : "") + '><button type="button" class="' + cls.join(" ") + '" data-d="' + d.getTime() + '" tabindex="' + (sameDay(d, c.focus) ? 0 : -1) + '" aria-label="' + d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + (sameDay(d, TODAY) ? ", today" : "") + '">' + d.getDate() + "</button></td>";
        }
        rows += "</tr>";
      }
      $("tbody", host).innerHTML = rows;
      if (moveFocus) { var fb = $('[tabindex="0"]', host); if (fb) fb.focus(); }
    }
    function select(d, moveFocus) { c.sel = new Date(d); c.focus = new Date(d); c.view = new Date(d.getFullYear(), d.getMonth(), 1); render(moveFocus); if (c.onChange) c.onChange(); }
    host.addEventListener("click", function (e) {
      var nav = e.target.closest("[data-m]"), day = e.target.closest("[data-d]");
      if (nav) { c.focus = new Date(c.focus.getFullYear(), c.focus.getMonth() + +nav.getAttribute("data-m"), 1); c.view = new Date(c.focus.getFullYear(), c.focus.getMonth(), 1); render(false); }
      else if (day) select(new Date(+day.getAttribute("data-d")), true);
      else if (e.target.closest("[data-today]")) select(new Date(TODAY), true);
    });
    host.addEventListener("keydown", function (e) {
      if (!e.target.closest("[data-d]")) return;
      var f = c.focus, n = null, step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      if (step) n = new Date(f.getFullYear(), f.getMonth(), f.getDate() + step);
      else if (e.key === "PageUp") n = new Date(f.getFullYear(), f.getMonth() - (e.shiftKey ? 12 : 1), f.getDate());
      else if (e.key === "PageDown") n = new Date(f.getFullYear(), f.getMonth() + (e.shiftKey ? 12 : 1), f.getDate());
      else if (e.key === "Home") n = new Date(f.getFullYear(), f.getMonth(), f.getDate() - ((f.getDay() + 6) % 7));
      else if (e.key === "End") n = new Date(f.getFullYear(), f.getMonth(), f.getDate() + (6 - (f.getDay() + 6) % 7));
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(f, true); return; }
      if (n) { e.preventDefault(); c.focus = n; c.view = new Date(n.getFullYear(), n.getMonth(), 1); render(true); }
    });
    render(false);
    c.focusDay = function () { var fb = $('[tabindex="0"]', host); if (fb) fb.focus(); };
    return c;
  }
  function openDateDialog(opener) {
    var d = el("div", { class: "dialog dt-dialog", role: "dialog", "aria-modal": "true", "aria-labelledby": "dt-title" });
    var hours = ""; for (var h = 0; h < 24; h++) hours += '<option value="' + h + '"' + (h === state.dayStart ? " selected" : "") + '>' + pad(h) + ':00</option>';
    var zoneOpts = '<option value="location">Of the location (' + LOCATION_ZONE + ')</option>' +
      ZONES.map(function (z) { return '<option value="' + z + '">' + z + '</option>'; }).join("");
    var CLOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>';
    d.innerHTML = '<div class="dlg-head"><div><h2 id="dt-title">Date &amp; time</h2><p>Choose the day to plan and the time zone to show it in.</p></div><button class="close-btn" type="button" aria-label="Close">' + ICON.x + '</button></div>' +
      '<div class="dlg-body"><div class="dt-grid"><div class="dt-cal" id="dt-cal" role="group" aria-label="Date"></div><div class="dt-side">' +
        '<div class="inp"><label for="dt-time">Time</label><div class="time-field"><input id="dt-time" type="text" inputmode="numeric" autocomplete="off" value="' + hhmm(state.t) + '" aria-describedby="dt-time-help dt-time-err" aria-haspopup="listbox" aria-expanded="false" aria-controls="dt-tp">' +
          '<button type="button" class="time-icon" id="dt-time-btn" aria-label="Choose time" tabindex="-1">' + CLOCK + '</button>' +
          '<div class="time-pop" id="dt-tp" hidden><div class="tp-col" role="listbox" aria-label="Hour" data-col="h"></div><div class="tp-col" role="listbox" aria-label="Minute" data-col="m"></div></div></div>' +
          '<span class="help" id="dt-time-help">24-hour, e.g. 14:30. The time slider sets it too.</span><span class="err" id="dt-time-err" role="alert"></span></div>' +
        '<label class="inp">Time zone<select id="dt-zone">' + zoneOpts + '</select><span class="help" id="dt-zone-help"></span></label>' +
        '<label class="inp dt-more">Day starts at<select id="dt-start">' + hours + '</select><span class="help">Where the slider and charts begin.</span></label>' +
      '</div></div></div>' +
      '<div class="dlg-foot"><div class="dt-summary" id="dt-summary"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/></svg><div><span class="dt-summary-l">Selected</span><span class="dt-summary-v" id="dt-summary-val" aria-live="polite"></span></div></div><span style="display:flex;gap:.5rem"><button class="btn" type="button" data-close>Cancel</button><button class="btn primary" type="button" id="dt-apply">Apply</button></span></div>';
    openDialog(d, opener);
    var cal = calendar($("#dt-cal", d), state.date), zoneSel = $("#dt-zone", d), timeIn = $("#dt-time", d), err = $("#dt-time-err", d), tp = $("#dt-tp", d);
    zoneSel.value = state.tz.mode === "location" ? "location" : state.tz.zone;
    function chosenZone() { return zoneSel.value === "location" ? LOCATION_ZONE : zoneSel.value; }
    function parseTime(v) { var m = v.trim().match(/^([01]?\d|2[0-3])[:.]?([0-5]\d)(?:[:.]([0-5]\d))?$/); return m ? { h: +m[1], m: +m[2] } : null; }
    function summary() {
      var t = parseTime(timeIn.value);
      $("#dt-summary-val", d).innerHTML = "<b>" + fmtDate(cal.sel) + "</b> <span>" + (t ? pad(t.h) + ":" + pad(t.m) : "–:–") + " " + zoneCity(chosenZone()) + "</span>";
      $("#dt-zone-help", d).textContent = zoneSel.value === "location" ? "Follows the receiver location." : "Times stay in this zone wherever the receiver is.";
    }
    cal.onChange = summary;
    zoneSel.addEventListener("change", summary);
    // time picker: hour and minute columns (5-minute steps); typing still works
    function buildCols() {
      var t = parseTime(timeIn.value) || { h: 0, m: 0 }, hc = $('[data-col="h"]', tp), mc = $('[data-col="m"]', tp), hs = "", ms = "";
      for (var i = 0; i < 24; i++) hs += '<button type="button" role="option" data-h="' + i + '" aria-selected="' + (i === t.h) + '" tabindex="' + (i === t.h ? 0 : -1) + '">' + pad(i) + '</button>';
      for (var j = 0; j < 60; j += 5) { var sel = j === Math.floor(t.m / 5) * 5; ms += '<button type="button" role="option" data-m="' + j + '" aria-selected="' + sel + '" tabindex="' + (sel ? 0 : -1) + '">' + pad(j) + '</button>'; }
      hc.innerHTML = hs; mc.innerHTML = ms;
      [hc, mc].forEach(function (c) { var s = $('[aria-selected="true"]', c); if (s) c.scrollTop = s.offsetTop - c.clientHeight / 2 + s.offsetHeight / 2; });
    }
    function openTp() { if (!tp.hidden) return; buildCols(); tp.hidden = false; timeIn.setAttribute("aria-expanded", "true"); }
    function closeTp(focusInput) { if (tp.hidden) return; tp.hidden = true; timeIn.setAttribute("aria-expanded", "false"); if (focusInput) timeIn.focus(); }
    function setPart(part, val) {
      var t = parseTime(timeIn.value) || { h: 0, m: 0 }; t[part] = val;
      timeIn.value = pad(t.h) + ":" + pad(t.m); err.textContent = ""; timeIn.removeAttribute("aria-invalid");
      buildCols(); summary();
    }
    timeIn.addEventListener("click", openTp);
    $("#dt-time-btn", d).addEventListener("click", function () { if (tp.hidden) { openTp(); var s = $('[data-col="h"] [aria-selected="true"]', tp); if (s) s.focus(); } else closeTp(true); });
    tp.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-h")) { setPart("h", +b.getAttribute("data-h")); var m = $('[data-col="m"] [aria-selected="true"]', tp); if (m) m.focus(); }
      else { setPart("m", +b.getAttribute("data-m")); closeTp(true); }
    });
    tp.addEventListener("keydown", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      var col = b.parentElement, opts = $$("button", col), i = opts.indexOf(b);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); var n = opts[Math.max(0, Math.min(opts.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))]; n.focus(); }
      else if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); var other = $('[data-col="' + (col.getAttribute("data-col") === "h" ? "m" : "h") + '"] [aria-selected="true"]', tp); if (other) other.focus(); }
      else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeTp(true); }
    });
    d.addEventListener("click", function (e) { if (!tp.hidden && e.target.isConnected && !e.target.closest(".time-field")) closeTp(false); }); // isConnected: options are redrawn on pick
    timeIn.addEventListener("input", function () { err.textContent = ""; timeIn.removeAttribute("aria-invalid"); summary(); if (!tp.hidden) buildCols(); });
    timeIn.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" && e.altKey) { e.preventDefault(); openTp(); return; }
      if (e.key === "Escape" && !tp.hidden) { e.preventDefault(); e.stopPropagation(); closeTp(true); return; }
      if (e.key === "Enter") apply();
    });
    function apply() {
      var t = parseTime(timeIn.value);
      if (!t) { err.textContent = "Use 24-hour time, for example 14:30."; timeIn.setAttribute("aria-invalid", "true"); timeIn.focus(); return; }
      setDate(cal.sel);
      state.tz = zoneSel.value === "location" ? { mode: "location", zone: LOCATION_ZONE } : { mode: "chosen", zone: zoneSel.value };
      state.dayStart = +$("#dt-start", d).value;
      closeDialog();
      setTime(0, { fine: t.h * 60 + t.m });
      applyZoneLabels();
    }
    $("#dt-apply", d).addEventListener("click", apply);
    $(".close-btn", d).addEventListener("click", function () { closeDialog(); });
    $("[data-close]", d).addEventListener("click", function () { closeDialog(); });
    summary();
    cal.focusDay();
  }
  $("#date").addEventListener("click", function () { openDateDialog(this); });

  // ---------- "What changed" panel (prototype log) ----------
  if (window.DECISIONS) {
    var fab = el("button", { class: "log-fab", type: "button", "aria-expanded": "false", "aria-controls": "log-panel" }, "What changed (" + DECISIONS.length + ")");
    var panel = el("div", { class: "log-panel", id: "log-panel", role: "region", "aria-label": "Design decisions" }); panel.hidden = true;
    panel.innerHTML = "<header><b>Design decisions</b><p>Each change, why it was made, and the reported issue it fixes. Click one to see it on the page.</p></header><ol>" +
      DECISIONS.map(function (x, i) { return '<li><button type="button" data-i="' + i + '"><b>' + (i + 1) + ". " + x.title + '</b><span class="fx">' + x.decision + '</span><br><span class="ref">Fixes: ' + x.fixes + "</span></button></li>"; }).join("") + "</ol>";
    document.body.appendChild(panel); document.body.appendChild(fab);
    fab.addEventListener("click", function () { panel.hidden = !panel.hidden; fab.setAttribute("aria-expanded", String(!panel.hidden)); });
    panel.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-i]"); if (!b) return;
      var t = $('[data-decision="' + DECISIONS[+b.getAttribute("data-i")].target + '"]'); if (!t) return;
      t.scrollIntoView({ behavior: "smooth", block: "center" }); t.classList.remove("flash"); void t.offsetWidth; t.classList.add("flash");
    });
  }

  // ---------- init ----------
  drawDop(); drawSats(); renderLimits(); setTime(0); narrowKp();
  setDate(state.date);
  setMapView(true);
})();
