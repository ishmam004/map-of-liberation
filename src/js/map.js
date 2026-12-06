/* Interactive SVG map of Bangladesh.
   Markers are placed from real latitude/longitude using the projection stored in map.json
   (equirectangular scaled by cos(23.7 deg); outline from Natural Earth). */
(function (MOL) {
  'use strict';
  var KMIN = 1, KMAX = 90, CLUSTER_PX = 30;
  var svg, gLand, gMarks, gSec, tip, stage, sectorMode = false, activeSector = null;
  var cw = 800, ch = 600, s0 = 1;
  var view = { k: 1, cx: 0, cy: 0 };
  var M, stacks = [], clusters = [], activeId = null, related = {};
  var animId = 0;

  var CITIES = [
    ['Dhaka', 23.8103, 90.4125], ['Chattogram', 22.3569, 91.7832], ['Khulna', 22.8456, 89.5403],
    ['Rajshahi', 24.3745, 88.6042], ['Sylhet', 24.8949, 91.8687], ['Barishal', 22.7010, 90.3535],
    ['Rangpur', 25.7439, 89.2752], ['Mymensingh', 24.7471, 90.4203], ["Cox's Bazar", 21.4272, 92.0058]
  ];
  var NAMES = [['INDIA', 25.2, 88.45, 0], ['INDIA', 23.95, 91.9, 0], ['MYANMAR', 21.4, 92.55, 90], ['BAY OF BENGAL', 21.1, 90.0, 0]];

  function proj(lat, lng) { var p = MOL.data.map.projection; return [(lng - p.lon0) * p.K * p.S, (p.lat1 - lat) * p.S]; }
  function toScreen(x, y) { var s = s0 * view.k; return [(x - view.cx) * s + cw / 2, (y - view.cy) * s + ch / 2]; }

  function clampView() {
    view.k = Math.max(KMIN, Math.min(KMAX, view.k));
    view.cx = Math.max(-20, Math.min(M.width + 20, view.cx));
    view.cy = Math.max(-20, Math.min(M.height + 20, view.cy));
  }

  function resize() {
    var r = stage.getBoundingClientRect();
    if (!r.width || !r.height) return;
    cw = r.width; ch = r.height;
    svg.setAttribute('viewBox', '0 0 ' + cw + ' ' + ch);
    s0 = Math.min(cw / M.width, ch / M.height) * 0.9;
    render();
  }

  /* Build ------------------------------------------------------------------ */
  function build() {
    M = MOL.data.map;
    svg = MOL.$('#mapSvg'); stage = MOL.$('#mapStage'); tip = MOL.$('#mapTip');
    svg.textContent = '';
    view.cx = M.width / 2; view.cy = M.height / 2;

    gLand = MOL.svg('g', { id: 'land' });
    // graticule
    var b = M.bbox, g = MOL.svg('g', { class: 'grat' });
    for (var lo = Math.floor(b[0]) - 1; lo <= Math.ceil(b[2]) + 2; lo++) {
      var a = proj(b[1] - 1.5, lo), z = proj(b[3] + 1.5, lo);
      g.appendChild(MOL.svg('line', { x1: a[0], y1: a[1], x2: z[0], y2: z[1], class: 'grat' }));
    }
    for (var la = Math.floor(b[1]) - 1; la <= Math.ceil(b[3]) + 1; la++) {
      var c = proj(la, b[0] - 1.5), d = proj(la, b[2] + 1.5);
      g.appendChild(MOL.svg('line', { x1: c[0], y1: c[1], x2: d[0], y2: d[1], class: 'grat' }));
    }
    gLand.appendChild(g);
    gLand.appendChild(MOL.svg('path', { d: M.path, class: 'land', 'fill-rule': 'evenodd' }));

    gMarks = MOL.svg('g', { id: 'marks' });
    svg.appendChild(gLand); svg.appendChild(gMarks);

    // reference cities and neighbour labels (screen-space, non-interactive)
    CITIES.forEach(function (c) {
      var p = proj(c[1], c[2]);
      var grp = MOL.svg('g', { class: 'cityg', 'data-x': p[0], 'data-y': p[1], 'aria-hidden': 'true' },
        MOL.svg('circle', { r: 2.5, class: 'city' }), MOL.svg('text', { class: 'clabel', x: 6, y: 4 }));
      grp.lastChild.textContent = c[0];
      gMarks.appendChild(grp);
    });
    NAMES.forEach(function (n) {
      var p = proj(n[1], n[2]);
      var t = MOL.svg('text', { class: 'nlabel', 'data-x': p[0], 'data-y': p[1], 'data-rot': n[3], 'aria-hidden': 'true', 'text-anchor': 'middle' });
      t.textContent = n[0]; gMarks.appendChild(t);
    });

    // stacks: locations that share identical coordinates are one marker
    var by = {};
    MOL.data.locations.locations.forEach(function (l) {
      var key = l.lat + ',' + l.lng; (by[key] = by[key] || []).push(l);
    });
    stacks = Object.keys(by).map(function (k) {
      var ls = by[k].sort(function (a, b) { return a.order - b.order; });
      var p = proj(ls[0].lat, ls[0].lng);
      return { ls: ls, x: p[0], y: p[1], el: makeMarker(ls), ids: ls.map(function (l) { return l.id; }) };
    });
    stacks.forEach(function (s) { gMarks.appendChild(s.el); });
    gMarks.appendChild(MOL.svg('g', { id: 'clusters' }));

    gSec = MOL.svg('g', { id: 'sectorLayer' });
    MOL.data.sectors.sectors.forEach(function (sec) { if (sec.anchor) { var p2 = proj(sec.anchor.lat, sec.anchor.lng); sec.el = makeSectorMarker(sec); sec.px = p2[0]; sec.py = p2[1]; gSec.appendChild(sec.el); } });
    svg.appendChild(gSec);
  }

  function makeSectorMarker(sec) {
    var g = MOL.svg('g', { class: 'smarker', tabindex: '-1', role: 'button', 'aria-label': 'Sector ' + sec.n + ', ' + sec.short + '. Press Enter to open.' });
    g.appendChild(MOL.svg('circle', { r: 24, fill: 'transparent' }));
    g.appendChild(MOL.svg('rect', { class: 'shalo', x: -19, y: -19, width: 38, height: 38, rx: 6, transform: 'rotate(45)' }));
    g.appendChild(MOL.svg('rect', { class: 'score', x: -13, y: -13, width: 26, height: 26, rx: 4, transform: 'rotate(45)' }));
    var t = MOL.svg('text', {}); t.textContent = sec.n; g.appendChild(t);
    var open = function () { MOL.panel.openSector(sec.n, g); };
    g.addEventListener('click', function (e) { if (dragged) return; open(); e.stopPropagation(); });
    g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    g.addEventListener('pointerenter', function (e) {
      if (e.pointerType !== 'mouse') return;
      tip.classList.remove('chooser'); tip.textContent = '';
      tip.appendChild(MOL.h('strong', { text: 'Sector ' + sec.n })); tip.appendChild(MOL.h('small', { text: sec.short }));
      tip.hidden = false; placeTip(g);
    });
    g.addEventListener('pointerleave', hideTip);
    return g;
  }

  function setMode(on) {
    on = !!on; if (on === sectorMode) return;
    sectorMode = on; closeChooser();
    svg.classList.toggle('sector-mode', on);
    MOL.$('#modeSectors').setAttribute('aria-pressed', String(on));
    MOL.$('#sectorChips').hidden = !on; MOL.$('#sectorNote').hidden = !on; MOL.$('#legend').hidden = on;
    MOL.$$('.smarker', gSec).forEach(function (m) { m.setAttribute('tabindex', on ? '0' : '-1'); });
    MOL.$$('.marker', gMarks).forEach(function (m) { m.setAttribute('tabindex', on ? '-1' : '0'); });
    if (!on && MOL.panel.currentSector()) MOL.panel.close();
    if (on && MOL.panel.current()) MOL.panel.close();
    render();
  }

  function makeMarker(ls) {
    var multi = ls.length > 1, r = multi ? 17 : 13;
    var label = ls.map(function (l) { return l.order; }).join('/');
    var aria = ls.map(function (l) { return MOL.pad(l.order) + ' ' + l.name + ', ' + l.dateLabel; }).join('; and ');
    var g = MOL.svg('g', { class: 'marker', tabindex: '0', role: 'button', 'aria-label': aria + '. Press Enter to open.', 'data-ids': ls.map(function (l) { return l.id; }).join(',') });
    var halo = MOL.svg('circle', { class: 'halo', r: r + 9, fill: MOL.catColor(ls[0].category) });
    var core = MOL.svg('circle', { class: 'core glow', r: r });
    var txt = MOL.svg('text', { style: multi ? 'font-size:9px' : '' }); txt.textContent = label;
    g.appendChild(MOL.svg('circle', { r: r + 10, fill: 'transparent' })); // generous touch target
    g.appendChild(halo); g.appendChild(core); g.appendChild(txt);

    g.addEventListener('click', function (e) { if (dragged) return; activate(ls, g); e.stopPropagation(); });
    g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(ls, g); } });
    g.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') showTip(ls, g); });
    g.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hideTip(); });
    g.addEventListener('focus', function () { showTip(ls, g); });
    g.addEventListener('blur', hideTip);
    return g;
  }

  /* Tooltip ---------------------------------------------------------------- */
  function placeTip(el) {
    var sr = stage.getBoundingClientRect(), er = el.getBoundingClientRect();
    var x = er.left - sr.left + er.width / 2, y = er.top - sr.top;
    tip.style.left = Math.max(8, Math.min(sr.width - 250, x - 100)) + 'px';
    tip.style.top = Math.max(8, y - tip.offsetHeight - 10) + 'px';
    if (y - tip.offsetHeight - 10 < 8) tip.style.top = (er.bottom - sr.top + 10) + 'px';
  }
  function showTip(ls, el) {
    tip.classList.remove('chooser'); tip.textContent = '';
    ls.forEach(function (l) {
      tip.appendChild(MOL.h('strong', { text: MOL.pad(l.order) + '. ' + l.name }));
      tip.appendChild(MOL.h('small', { text: l.district + ' · ' + l.dateLabel }));
    });
    tip.hidden = false; placeTip(el);
  }
  function hideTip() { if (!tip.classList.contains('chooser')) tip.hidden = true; }
  function closeChooser() { tip.classList.remove('chooser'); tip.hidden = true; }

  function activate(ls, el) {
    closeChooser();
    if (ls.length === 1) { MOL.panel.open(ls[0].id, el); return; }
    tip.classList.add('chooser'); tip.textContent = '';
    ls.forEach(function (l) {
      tip.appendChild(MOL.h('button', { type: 'button', onclick: function () { closeChooser(); MOL.panel.open(l.id, el); } },
        MOL.h('b', { text: MOL.pad(l.order) + '. ' + l.cardTitle }), MOL.h('br'), l.dateLabel));
    });
    tip.hidden = false; placeTip(el);
    var first = tip.querySelector('button'); if (first) first.focus({ preventScroll: true });
  }

  /* Render ----------------------------------------------------------------- */
  function render() {
    if (!M) return;
    var s = s0 * view.k;
    gLand.setAttribute('transform', 'translate(' + (cw / 2) + ' ' + (ch / 2) + ') scale(' + s + ') translate(' + (-view.cx) + ' ' + (-view.cy) + ')');

    Array.prototype.forEach.call(gMarks.querySelectorAll('.cityg'), function (g) {
      var p = toScreen(+g.dataset.x, +g.dataset.y);
      g.setAttribute('transform', 'translate(' + p[0] + ' ' + p[1] + ')');
      g.style.display = view.k < 1.2 && g.textContent === 'Dhaka' ? 'none' : '';
    });
    Array.prototype.forEach.call(gMarks.querySelectorAll('.nlabel'), function (t) {
      var p = toScreen(+t.dataset.x, +t.dataset.y), rot = +t.dataset.rot;
      t.setAttribute('transform', 'translate(' + p[0] + ' ' + p[1] + ') rotate(' + rot + ')');
      t.style.display = view.k > 3 ? 'none' : '';
    });

    // greedy clustering in screen space
    clusters = [];
    stacks.forEach(function (st) {
      var p = toScreen(st.x, st.y); st.sx = p[0]; st.sy = p[1];
      var hit = null;
      for (var i = 0; i < clusters.length; i++) {
        var c = clusters[i];
        if (Math.hypot(c.sx - p[0], c.sy - p[1]) < CLUSTER_PX) { hit = c; break; }
      }
      if (hit) hit.members.push(st); else clusters.push({ sx: p[0], sy: p[1], members: [st] });
    });

    var gCl = MOL.$('#clusters', gMarks); gCl.textContent = '';
    clusters.forEach(function (c) {
      if (c.members.length === 1) {
        var st = c.members[0];
        st.el.style.display = '';
        st.el.setAttribute('transform', 'translate(' + st.sx + ' ' + st.sy + ')');
      } else {
        c.members.forEach(function (st) { st.el.style.display = 'none'; });
        var n = c.members.reduce(function (a, st) { return a + st.ids.length; }, 0);
        var ids = c.members.reduce(function (a, st) { return a.concat(st.ids); }, []);
        var g = MOL.svg('g', { class: 'marker cluster', transform: 'translate(' + c.sx + ' ' + c.sy + ')', tabindex: '0', role: 'button',
          'aria-label': n + ' locations close together. Press Enter to zoom in.', 'data-ids': ids.join(',') });
        g.appendChild(MOL.svg('circle', { r: 28, fill: 'transparent' }));
        g.appendChild(MOL.svg('circle', { class: 'halo', r: 22 }));
        g.appendChild(MOL.svg('circle', { class: 'core glow', r: 15 }));
        var t = MOL.svg('text', { style: 'font-size:12px' }); t.textContent = '\u00D7' + n; g.appendChild(t);
        var zoom = function () { closeChooser(); fitLocs(ids); };
        g.addEventListener('click', function (e) { if (dragged) return; zoom(); e.stopPropagation(); });
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zoom(); } });
        g.addEventListener('pointerenter', function (e) {
          if (e.pointerType !== 'mouse') return;
          tip.classList.remove('chooser'); tip.textContent = '';
          tip.appendChild(MOL.h('strong', { text: n + ' locations' })); tip.appendChild(MOL.h('small', { text: 'Click to zoom in' }));
          tip.hidden = false; placeTip(g);
        });
        g.addEventListener('pointerleave', hideTip);
        gCl.appendChild(g);
      }
    });
    // hide reference-city labels that would sit under a marker
    Array.prototype.forEach.call(gMarks.querySelectorAll('.cityg'), function (g) {
      var p = toScreen(+g.dataset.x, +g.dataset.y);
      var hit = clusters.some(function (c) { return Math.hypot(c.sx - p[0], c.sy - p[1]) < 34; });
      if (hit) g.style.display = 'none';
    });
    stacks.forEach(function (st) {
      st.el.classList.toggle('active', st.ids.indexOf(activeId) >= 0);
      st.el.classList.toggle('related', st.ids.some(function (i) { return related[i]; }));
    });
    MOL.data.sectors.sectors.forEach(function (sec) {
      if (!sec.el) return;
      var p3 = toScreen(sec.px, sec.py);
      sec.el.setAttribute('transform', 'translate(' + p3[0] + ' ' + p3[1] + ')');
      sec.el.classList.toggle('active', activeSector === sec.n);
    });
    MOL.$$('#sectorChips button').forEach(function (b) { b.classList.toggle('on', activeSector === +b.dataset.n); });
    MOL.emit('render-progress');
  }

  /* View control ------------------------------------------------------------ */
  var dragged = false;

  function setView(v) { view.k = v.k; view.cx = v.cx; view.cy = v.cy; clampView(); render(); }

  function animateTo(t) {
    var from = { k: view.k, cx: view.cx, cy: view.cy };
    var id = ++animId;
    if (MOL.reducedMotion()) { setView(t); return; }
    var t0 = performance.now(), dur = 520;
    (function step(now) {
      if (id !== animId) return;
      var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      // interpolate zoom geometrically for a natural feel
      var k = from.k * Math.pow(t.k / from.k, e);
      setView({ k: k, cx: from.cx + (t.cx - from.cx) * e, cy: from.cy + (t.cy - from.cy) * e });
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  function zoomAt(factor, px, py) {
    animId++;
    var k2 = Math.max(KMIN, Math.min(KMAX, view.k * factor));
    var s1 = s0 * view.k, s2 = s0 * k2;
    var wx = view.cx + (px - cw / 2) / s1, wy = view.cy + (py - ch / 2) / s1;
    view.cx = wx - (px - cw / 2) / s2; view.cy = wy - (py - ch / 2) / s2; view.k = k2;
    clampView(); render();
  }

  function fitLocs(ids, opts) {
    opts = opts || {};
    var pts = [];
    ids.forEach(function (id) { var l = MOL.data.locById[id]; if (l) { var p = proj(l.lat, l.lng); pts.push(p); } });
    if (!pts.length) return;
    var minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9, dmin = 1e9;
    pts.forEach(function (p, i) {
      minx = Math.min(minx, p[0]); maxx = Math.max(maxx, p[0]); miny = Math.min(miny, p[1]); maxy = Math.max(maxy, p[1]);
      for (var j = i + 1; j < pts.length; j++) { var d = Math.hypot(p[0] - pts[j][0], p[1] - pts[j][1]); if (d > 0.01) dmin = Math.min(dmin, d); }
    });
    var bw = Math.max(maxx - minx, 0.5), bh = Math.max(maxy - miny, 0.5);
    var kFit = 0.6 * Math.min(cw / (bw * s0), ch / (bh * s0));
    var kSep = dmin < 1e8 ? (CLUSTER_PX * 2.4) / (dmin * s0) : 8;
    var k = Math.max(opts.minK || 1, Math.min(kFit, kSep, KMAX));
    var cx = (minx + maxx) / 2, cy = (miny + maxy) / 2;
    if (opts.topBias) { cy += (ch * 0.38) / (s0 * k); }   // keep the point near the top (mobile bottom sheet)
    animateTo({ k: k, cx: cx, cy: cy });
  }

  function reset() { closeChooser(); animateTo({ k: 1, cx: M.width / 2, cy: M.height / 2 }); }

  /* Interaction -------------------------------------------------------------- */
  function bindInput() {
    var ptrs = {}, start = null, pinch = null;

    svg.addEventListener('pointerdown', function (e) {
      if (e.target.closest && e.target.closest('.marker') && e.pointerType === 'mouse') { dragged = false; return; }
      dragged = false; animId++;
      ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
      var keys = Object.keys(ptrs);
      if (keys.length === 1) start = { x: e.clientX, y: e.clientY, cx: view.cx, cy: view.cy, moved: false };
      if (keys.length === 2) {
        var a = ptrs[keys[0]], b = ptrs[keys[1]];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), k: view.k };
        start = null;
      }
    });

    svg.addEventListener('pointermove', function (e) {
      if (!ptrs[e.pointerId]) return;
      ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
      var keys = Object.keys(ptrs);
      if (keys.length === 2 && pinch) {
        var a = ptrs[keys[0]], b = ptrs[keys[1]];
        var d = Math.hypot(a.x - b.x, a.y - b.y);
        var r = svg.getBoundingClientRect();
        var mx = (a.x + b.x) / 2 - r.left, my = (a.y + b.y) / 2 - r.top;
        zoomAt((pinch.k * d / pinch.d) / view.k, mx, my);
        dragged = true; return;
      }
      if (start) {
        var dx = e.clientX - start.x, dy = e.clientY - start.y;
        if (!start.moved && Math.hypot(dx, dy) > 6) {
          start.moved = true; dragged = true; svg.classList.add('dragging');
          try { svg.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
          hideTip(); closeChooser();
        }
        if (start.moved) {
          var s = s0 * view.k;
          view.cx = start.cx - dx / s; view.cy = start.cy - dy / s; clampView(); render();
        }
      }
    });

    function up(e) {
      delete ptrs[e.pointerId];
      if (Object.keys(ptrs).length < 2) pinch = null;
      if (!Object.keys(ptrs).length) { start = null; svg.classList.remove('dragging'); setTimeout(function () { dragged = false; }, 0); }
    }
    svg.addEventListener('pointerup', up);
    svg.addEventListener('pointercancel', up);

    svg.addEventListener('wheel', function (e) {
      e.preventDefault();
      var r = svg.getBoundingClientRect();
      var f = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016));
      zoomAt(f, e.clientX - r.left, e.clientY - r.top);
    }, { passive: false });

    svg.addEventListener('dblclick', function (e) {
      if (e.target.closest && e.target.closest('.marker')) return;
      var r = svg.getBoundingClientRect(); zoomAt(2, e.clientX - r.left, e.clientY - r.top);
    });
    svg.addEventListener('click', function (e) {
      if (!(e.target.closest && e.target.closest('.marker'))) closeChooser();
    });

    svg.setAttribute('tabindex', '0');
    svg.addEventListener('keydown', function (e) {
      if (e.target !== svg) return;
      var step = 60 / (s0 * view.k), handled = true;
      if (e.key === 'ArrowLeft') view.cx -= step; else if (e.key === 'ArrowRight') view.cx += step;
      else if (e.key === 'ArrowUp') view.cy -= step; else if (e.key === 'ArrowDown') view.cy += step;
      else if (e.key === '+' || e.key === '=') zoomAt(1.4, cw / 2, ch / 2);
      else if (e.key === '-' || e.key === '_') zoomAt(1 / 1.4, cw / 2, ch / 2);
      else if (e.key === '0') reset(); else handled = false;
      if (handled) { e.preventDefault(); clampView(); render(); }
    });

    MOL.$('#zoomIn').addEventListener('click', function () { zoomAt(1.6, cw / 2, ch / 2); });
    MOL.$('#zoomOut').addEventListener('click', function () { zoomAt(1 / 1.6, cw / 2, ch / 2); });
    MOL.$('#zoomReset').addEventListener('click', reset);
    MOL.$('#modeSectors').addEventListener('click', function () { setMode(!sectorMode); });
    MOL.$('#zoomDhaka').addEventListener('click', function () { closeChooser(); fitLocs(['loc-01', 'loc-02', 'loc-07', 'loc-08']); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeChooser(); });
  }

  /* Public API -------------------------------------------------------------- */
  MOL.map = {
    init: function () {
      build(); bindInput();
      // legend
      var lg = MOL.$('#legend'); lg.textContent = '';
      Object.keys(MOL.data.locations.categories).forEach(function (c) {
        lg.appendChild(MOL.h('li', null, MOL.h('i', { style: 'background:' + MOL.catColor(c) }), c));
      });
      if (window.ResizeObserver) new ResizeObserver(resize).observe(stage); else window.addEventListener('resize', resize);
      resize();
      var chips = MOL.$('#sectorChips'); chips.textContent = '';
      MOL.data.sectors.sectors.forEach(function (sec) {
        chips.appendChild(MOL.h('button', { type: 'button', class: 'chip', 'data-n': sec.n, 'aria-label': 'Sector ' + sec.n + ', ' + sec.short, onclick: function () { MOL.panel.openSector(sec.n, this); } }, 'Sector ' + sec.n));
      });
      MOL.$('#sectorNote').textContent = MOL.data.sectors.mapNote;
      MOL.on('sector-open', function (sec) {
        if (!sectorMode) setMode(true);
        activeSector = sec.n; activeId = null;
        var mobile = window.innerWidth <= 860;
        if (mobile) { var top = stage.getBoundingClientRect().top + window.pageYOffset - 70; window.scrollTo(0, Math.max(0, top)); }
        setTimeout(function () {
          resize();
          if (sec.anchor) {
            var p4 = proj(sec.anchor.lat, sec.anchor.lng), k = Math.max(view.k, 2.2);
            animateTo({ k: k, cx: p4[0], cy: p4[1] });
          }
        }, mobile ? 80 : 0);
        render();
      });
      MOL.on('panel-open', function (loc) {
        if (sectorMode) setMode(false);
        activeSector = null;
        activeId = loc.id;
        var mobile = window.innerWidth <= 860;
        if (mobile) {
          // stage shrinks above the bottom sheet; bring it to the top of the screen
          var top = stage.getBoundingClientRect().top + window.pageYOffset - 70;
          window.scrollTo(0, Math.max(0, top));
        }
        setTimeout(function () { resize(); fitLocs([loc.id], { minK: Math.max(view.k, 5) }); }, mobile ? 80 : 0);
        render();
      });
      MOL.on('panel-close', function () { activeId = null; activeSector = null; render(); });
    },
    resize: resize,
    setMode: setMode,
    fitLocs: fitLocs,
    reset: reset,
    setRelated: function (ids) { related = {}; (ids || []).forEach(function (i) { related[i] = true; }); render(); },
    /** Public test hook: screen position of a location marker. */
    _debug: function () { return { view: view, cw: cw, ch: ch, s0: s0, stacks: stacks, clusters: clusters }; }
  };

  /* Hero illustration ------------------------------------------------------- */
  MOL.renderHeroMap = function (el, highlightIds) {
    var m = MOL.data.map, pad = 20;
    var s = MOL.svg('svg', { viewBox: (-pad) + ' ' + (-pad) + ' ' + (m.width + pad * 2) + ' ' + (m.height + pad * 2), role: 'img', 'aria-label': 'Outline of Bangladesh with ten glowing location markers' });
    s.appendChild(MOL.svg('path', { d: m.path, class: 'outline', 'fill-rule': 'evenodd' }));
    var seen = {};
    MOL.data.locations.locations.forEach(function (l, i) {
      var k = l.lat + ',' + l.lng; if (seen[k]) return; seen[k] = 1;
      var p = proj(l.lat, l.lng), g = MOL.svg('g', { transform: 'translate(' + p[0] + ' ' + p[1] + ')' });
      var on = !highlightIds || MOL.data.locations.locations.some(function (o) {
        return o.lat === l.lat && o.lng === l.lng && highlightIds.indexOf(o.id) >= 0;
      });
      var halo = MOL.svg('circle', { r: highlightIds ? 12 : 7, fill: '#3478C8', class: on ? 'pulse' : '' });
      halo.style.animationDelay = (i * 0.25) + 's';
      if (!on) halo.setAttribute('opacity', '0');
      g.appendChild(halo); g.appendChild(MOL.svg('circle', { r: highlightIds ? 4.5 : 3, fill: '#A9C5E8', opacity: on ? 1 : 0.3 }));
      s.appendChild(g);
    });
    el.textContent = ''; el.appendChild(s);
  };
})(window.MOL);
