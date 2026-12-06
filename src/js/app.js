/* App bootstrap, routing and the home page. All URLs are relative so the site works from any sub-path. */
(function (MOL) {
  'use strict';
  var VIEWS = ['home', 'map', 'timeline', 'archive'];
  var TITLES = { home: 'Map of Liberation', map: 'Explore the Map', timeline: 'Timeline', archive: 'Historical Archive' };
  var current = null, ready = false;

  function parseHash() {
    var h = (location.hash || '').replace(/^#/, '').split('/');
    return { view: VIEWS.indexOf(h[0]) >= 0 ? h[0] : 'home', id: h[1] || null };
  }

  function show(view, id) {
    VIEWS.forEach(function (v) { MOL.$('#' + v).hidden = v !== view; });
    MOL.$$('.main-nav a').forEach(function (a) {
      if (a.dataset.nav === view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    document.title = (view === 'home' ? 'Map of Liberation | 1971: A Nation’s Journey to Freedom' : TITLES[view] + ' | Map of Liberation');
    MOL.$('#mainNav').classList.remove('open');
    MOL.$('#menuBtn').setAttribute('aria-expanded', 'false');
    if (current !== view) window.scrollTo(0, 0);
    if (current === 'map' && view !== 'map') MOL.panel.close();
    current = view;
    if (ready && view === 'map') {
      requestAnimationFrame(function () {
        MOL.map.resize();
        if (id && MOL.data.locById[id]) MOL.panel.open(id);
        else if (id && /^sector-\d+$/.test(id)) MOL.panel.openSector(+id.slice(7));
      });
    }
  }

  function route() { var p = parseHash(); show(p.view, p.id); }

  MOL.on('navigate', function (e) {
    var target = '#' + e.view;
    if (location.hash === target) show(e.view); else location.hash = target;
  });

  function buildHome() {
    var d = MOL.data;
    MOL.renderHeroMap(MOL.$('#heroMap'));

    var grid = MOL.$('#locGrid'); grid.textContent = '';
    d.locations.locations.forEach(function (l) {
      grid.appendChild(MOL.h('button', { class: 'loc-card', type: 'button', 'data-id': l.id,
        'aria-label': MOL.pad(l.order) + ' ' + l.name + ', ' + l.dateLabel + '. Open on the map.',
        onclick: function () { MOL.go('map'); setTimeout(function () { MOL.panel.open(l.id); }, 80); } },
        MOL.h('span', { class: 'done', text: 'EXPLORED' }),
        MOL.h('span', { class: 'num', text: MOL.pad(l.order) }),
        MOL.h('h3', { text: l.name }),
        MOL.h('p', { class: 'meta', text: l.district + ' · ' + l.dateLabel }),
        MOL.h('p', { class: 'tagline', text: l.cardTitle })));
    });

    var tp = MOL.$('#tlPreview'); tp.textContent = '';
    d.timeline.events.forEach(function (ev) {
      tp.appendChild(MOL.h('a', { href: '#timeline', onclick: function () { setTimeout(function () { MOL.timeline.select(ev.id); }, 30); } },
        MOL.h('strong', { text: ev.dateLabel }), ev.title));
    });

    var sl = MOL.$('#shareLink'); sl.textContent = MOL.shareUrl().replace(/^https?:\/\//, ''); sl.href = MOL.shareUrl();
    MOL.$('#copyLink').addEventListener('click', function () {
      var b = this, done = function (ok) { b.textContent = ok ? 'Copied' : 'Press Ctrl+C'; setTimeout(function () { b.textContent = 'Copy link'; }, 1800); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(MOL.shareUrl()).then(function () { done(true); }, function () { done(false); });
      else done(false);
    });

    var fs = MOL.$('#footSources'); fs.textContent = '';
    d.archive.resources.forEach(function (r) {
      fs.appendChild(MOL.h('li', null, MOL.h('a', { href: r.url, target: '_blank', rel: 'noopener noreferrer', text: r.title })));
    });
  }

  function logoFallback() {
    MOL.$$('img[data-logo]').forEach(function (img) {
      img.addEventListener('error', function () {
        var holder = img.parentNode;
        img.remove();
        holder.insertBefore(MOL.h('span', { class: 'logo-fallback', style: 'padding:6px 12px;font-size:.75rem;letter-spacing:.1em;color:var(--ice)', text: 'BUP MCC' }), holder.firstChild);
      });
    });
  }

  function menu() {
    var btn = MOL.$('#menuBtn'), nav = MOL.$('#mainNav');
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open); btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
  }

  function completionBanner() {
    var holder = MOL.h('div', { class: 'badge-box', id: 'completion', 'aria-live': 'polite' });
    MOL.$('#map .view-head').insertAdjacentElement('afterend', holder);
    function render() { if (MOL.progress.complete()) MOL.buildBadge(holder); else holder.textContent = ''; }
    MOL.on('progress', render); render();
  }

  function start() {
    logoFallback(); menu();
    MOL.loadData().then(function () {
      buildHome();
      MOL.map.init();
      MOL.initProgressUI();
      MOL.timeline.init();
      MOL.archive.init();
      completionBanner();
      MOL.$('#loading').hidden = true;
      ready = true;
      route();
      window.addEventListener('hashchange', route);
      MOL.emit('ready');
    }).catch(function (err) {
      if (window.console) console.error('Map of Liberation: failed to start', err);
      MOL.$('#loading').hidden = true;
      MOL.$('#loadError').hidden = false;
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})(window.MOL);
