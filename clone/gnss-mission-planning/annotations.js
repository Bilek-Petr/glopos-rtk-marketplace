/* Numbered audit pins over the static clone. Findings: docs/audit-gnss-mission-planning.md */
(function () {
  var FINDINGS = [
    { sev: "high", h: "H1", title: "No verdict",
      text: "To know if the day is OK you have to read 4 DOP lines, a stacked satellite chart and the Kp bar. Nothing says “Good all day” or “Avoid from … to …”.",
      fix: "Add a one-line verdict above the charts and mark weak windows on the time slider.",
      at: function () { return box(q(".day-rows"), "tr", -18, 14); } },
    { sev: "high", h: "H6", title: "Place and date hidden in Settings",
      text: "The two inputs that define the plan can only be changed in the Settings drawer. This chip just opens Settings. Location is decimal lat/lon only, with no place search.",
      fix: "Put place search, date (with previous/next day) and antenna height in the top bar.",
      at: function () { return box(q('[aria-label^="Antenna at"]'), "tl", -6, -6); } },
    { sev: "medium", h: "H6", title: "Date looks like a control but isn’t",
      text: "“Fri 20 Nov 2026” is plain text. There’s no previous/next day and no way back to now. After a click on a chart, the time shows seconds (11:59:09).",
      fix: "Make the date a picker with ‹ › arrows and show the time in minutes.",
      at: function () { return box(q(".time-slider-label") || q(".time-slider"), "tl", 4, -6); } },
    { sev: "high", h: "H8 · H7", title: "Cramped skyplot, no details",
      text: "42 satellites in about 375 px overlap and cover each other’s labels and the elevation rings. Hovering or tapping shows nothing (elevation, azimuth, health), and the satellites can’t be reached by keyboard.",
      fix: "Make the skyplot bigger, cluster or offset overlapping satellites, and show details on hover or tap.",
      at: function () { return box(q("svg.skyplot") || q('[aria-label^="Skyplot"]'), "tr", -12, 12); } },
    { sev: "medium", h: "H6", title: "Skyplot symbols explained elsewhere",
      text: "Dashed circles (hidden or not used) and the hatched band (terrain) are explained only in Settings › Satellites.",
      fix: "Add a small legend under the skyplot.",
      at: function () { return box(q("svg.skyplot") || q('[aria-label^="Skyplot"]'), "bc", 0, -10); } },
    { sev: "medium", h: "H8 · H3", title: "Map too big; a click moves the receiver",
      text: "The map takes about two-thirds of the row but adds little once the site is set. In Site view a click moves the receiver, and there’s no visible undo.",
      fix: "Shrink the map or make it collapsible. Ask before moving the receiver, or offer Undo.",
      at: function () { return box(q(".maplibregl-map"), "tr", -18, 14); } },
    { sev: "medium", h: "H1", title: "PDOP limit not shown",
      text: "The limit of 3 is just the top edge of the y-axis, with no label. You can’t see how close the line comes to it.",
      fix: "Draw a labelled threshold line (“PDOP limit 3”) with headroom above it.",
      at: function () { var s = q(".day-rows svg"); return box(s, "tl", 26, 4); } },
    { sev: "medium", h: "H4", title: "Legends behave differently",
      text: "DOP legend items can be clicked to hide a line. The satellite legend items look the same but can’t be clicked.",
      fix: "Make both legends toggle, or style the static one differently.",
      at: function () { return box(byPrefix("Visible satellites"), "tl", -14, 8); } },
    { sev: "medium", h: "H6", title: "Chart tooltip has no time",
      text: "Hovering shows values but not the time they belong to. Clicking jumps the time cursor, but nothing hints at it.",
      fix: "Start the tooltip with the time and show a pointer cursor and a “click to jump” hint.",
      at: function () { var s = qa(".day-rows svg")[1]; return box(s, "tc", 0, 22); } },
    { sev: "medium", h: "H2", title: "Kp has no meaning",
      text: "“Kp index 1.33 observed”: is that good or bad? Non-experts don’t know what Kp is or why it matters for RTK.",
      fix: "Translate it into plain words, e.g. “Quiet: no impact on RTK”.",
      at: function () { return box(byText("Kp index"), "tr", 22, -2); } },
    { sev: "low", h: "H8", title: "Legend far from the charts",
      text: "These swatches sit under the Kp bar, far from the charts they explain, and are shown even when nothing on the chart uses them.",
      fix: "Show each legend item next to its chart, and only when it appears.",
      at: function () { return box(q(".legend-note.outside-threshold"), "tl", -10, -8); } },
    { sev: "low", h: "H2 · H8", title: "Alpha banner",
      text: "It takes a full-width row on every visit, and its only link text is “here”.",
      fix: "Use a compact badge next to the logo with descriptive link text (“Open the classic app”).",
      at: function () { return box(q(".alpha-banner a") || q(".alpha-banner"), "tr", 16, 0); } }
  ];

  function q(s) { return document.querySelector(s); }
  function qa(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function byText(t) {
    return qa("body *").filter(function (e) {
      return !e.closest(".ann-root") && e.children.length <= 1 && e.textContent.trim() === t && e.getClientRects().length;
    })[0];
  }
  function byPrefix(t) {
    return qa("span.title").filter(function (e) { return e.textContent.trim().indexOf(t) === 0; })[0];
  }
  function box(el, corner, dx, dy) {
    if (!el) return null;
    var r = el.getBoundingClientRect(), x, y;
    var sx = window.scrollX, sy = window.scrollY;
    x = corner[1] === "l" ? r.left : corner[1] === "r" ? r.right : r.left + r.width / 2;
    y = corner[0] === "t" ? r.top : r.bottom;
    return { x: x + sx + (dx || 0), y: y + sy + (dy || 0) };
  }

  var css = "\
.ann-root{--ann-high:#ef4444;--ann-medium:#f59e0b;--ann-low:#eab308;font-family:Inter,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif}\
.ann-pin{position:absolute;z-index:9000;width:28px;height:28px;margin:-14px 0 0 -14px;border-radius:50%;border:2px solid #fff;color:#111;font:700 13px/24px Inter,-apple-system,'Segoe UI',sans-serif;text-align:center;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.5);padding:0}\
.ann-pin[data-sev=high]{background:var(--ann-high);color:#fff}\
.ann-pin[data-sev=medium]{background:var(--ann-medium)}\
.ann-pin[data-sev=low]{background:var(--ann-low)}\
.ann-pin:focus-visible{outline:3px solid #fff;outline-offset:2px}\
.ann-pin.is-active{transform:scale(1.2)}\
.ann-pop{position:absolute;z-index:9001;width:300px;background:#fff;color:#111;border-radius:8px;padding:14px 16px;box-shadow:0 8px 24px rgba(0,0,0,.45);font-size:13px;line-height:1.45}\
.ann-pop h4{margin:0 0 6px;font-size:14px;line-height:1.3}\
.ann-pop p{margin:0 0 8px}\
.ann-pop .ann-fix{margin:0;padding-top:8px;border-top:1px solid #e5e7eb;color:#14532d}\
.ann-meta{display:flex;gap:6px;align-items:center;margin-bottom:6px;font-size:12px;color:#4b5563}\
.ann-sev{display:inline-block;padding:1px 7px;border-radius:10px;font-weight:600;font-size:11px}\
.ann-sev.high{background:#fee2e2;color:#991b1b}.ann-sev.medium{background:#fef3c7;color:#92400e}.ann-sev.low{background:#fef9c3;color:#713f12}\
.ann-close{position:absolute;top:6px;right:8px;border:0;background:none;font-size:18px;line-height:1;cursor:pointer;color:#6b7280;padding:4px}\
.ann-bar{position:fixed;right:16px;bottom:16px;z-index:9002;display:flex;gap:8px}\
.ann-bar button{border:1px solid #d1d5db;background:#fff;color:#111;border-radius:8px;padding:8px 12px;font:600 13px Inter,-apple-system,'Segoe UI',sans-serif;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.35)}\
.ann-list{position:fixed;right:16px;bottom:64px;z-index:9002;width:340px;max-height:70vh;overflow:auto;background:#fff;color:#111;border-radius:8px;padding:8px;box-shadow:0 8px 24px rgba(0,0,0,.45);font-size:13px}\
.ann-list button{display:flex;gap:10px;align-items:flex-start;width:100%;text-align:left;border:0;background:none;padding:8px;border-radius:6px;cursor:pointer;font:inherit;color:inherit}\
.ann-list button:hover{background:#f3f4f6}\
.ann-dot{flex:none;width:22px;height:22px;border-radius:50%;font:700 12px/22px Inter,-apple-system,'Segoe UI',sans-serif;text-align:center}\
.ann-dot[data-sev=high]{background:var(--ann-high);color:#fff}.ann-dot[data-sev=medium]{background:var(--ann-medium)}.ann-dot[data-sev=low]{background:var(--ann-low)}\
.ann-hidden .ann-pin,.ann-hidden .ann-pop{display:none}";

  function init() {
    var style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);

    var root = document.createElement("div");
    root.className = "ann-root";
    document.body.appendChild(root);

    var pop = null, active = null;
    var pins = FINDINGS.map(function (f, i) {
      var b = document.createElement("button");
      b.className = "ann-pin";
      b.dataset.sev = f.sev;
      b.textContent = i + 1;
      b.setAttribute("aria-label", "Finding " + (i + 1) + ": " + f.title);
      b.addEventListener("click", function (e) { e.stopPropagation(); open(i); });
      root.appendChild(b);
      return b;
    });

    function sevLabel(s) { return s === "high" ? "High" : s === "medium" ? "Medium" : "Low"; }

    function close() {
      if (pop) pop.remove();
      pop = null;
      if (active !== null) pins[active].classList.remove("is-active");
      active = null;
    }

    function open(i) {
      close();
      var f = FINDINGS[i], p = pins[i];
      active = i;
      p.classList.add("is-active");
      pop = document.createElement("div");
      pop.className = "ann-pop";
      pop.setAttribute("role", "dialog");
      pop.innerHTML =
        '<button class="ann-close" aria-label="Close">×</button>' +
        '<div class="ann-meta"><span class="ann-sev ' + f.sev + '">' + sevLabel(f.sev) + "</span>" + f.h + "</div>" +
        "<h4>" + (i + 1) + ". " + f.title + "</h4><p>" + f.text + '</p><p class="ann-fix"><strong>Fix:</strong> ' + f.fix + "</p>";
      pop.querySelector(".ann-close").addEventListener("click", close);
      pop.addEventListener("click", function (e) { e.stopPropagation(); });
      root.appendChild(pop);
      var px = parseFloat(p.style.left), py = parseFloat(p.style.top);
      var w = 300, left = px + 22;
      if (left + w > document.documentElement.clientWidth + window.scrollX - 12) left = px - 22 - w;
      pop.style.left = Math.max(12, left) + "px";
      pop.style.top = Math.max(12, py - 16) + "px";
      p.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }

    function place() {
      FINDINGS.forEach(function (f, i) {
        var pos = f.at();
        pins[i].style.display = pos ? "" : "none";
        if (pos) { pins[i].style.left = pos.x + "px"; pins[i].style.top = pos.y + "px"; }
      });
      if (active !== null) open(active);
    }

    // Bottom bar: list + show/hide
    var bar = document.createElement("div");
    bar.className = "ann-bar";
    var listBtn = document.createElement("button");
    listBtn.textContent = "Findings (" + FINDINGS.length + ")";
    listBtn.setAttribute("aria-expanded", "false");
    var hideBtn = document.createElement("button");
    hideBtn.textContent = "Hide pins";
    bar.appendChild(listBtn);
    bar.appendChild(hideBtn);
    root.appendChild(bar);

    var list = document.createElement("div");
    list.className = "ann-list";
    list.hidden = true;
    FINDINGS.forEach(function (f, i) {
      var b = document.createElement("button");
      b.innerHTML = '<span class="ann-dot" data-sev="' + f.sev + '">' + (i + 1) + "</span><span><strong>" + f.title + "</strong><br>" + sevLabel(f.sev) + " · " + f.h + "</span>";
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        root.classList.remove("ann-hidden");
        hideBtn.textContent = "Hide pins";
        open(i);
      });
      list.appendChild(b);
    });
    list.addEventListener("click", function (e) { e.stopPropagation(); });
    root.appendChild(list);

    listBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      list.hidden = !list.hidden;
      listBtn.setAttribute("aria-expanded", String(!list.hidden));
    });
    hideBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var hidden = root.classList.toggle("ann-hidden");
      hideBtn.textContent = hidden ? "Show pins" : "Hide pins";
      if (hidden) close();
    });

    document.addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { close(); list.hidden = true; } });
    window.addEventListener("resize", place);
    place();
    setTimeout(place, 800); // after the map and fonts settle
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
