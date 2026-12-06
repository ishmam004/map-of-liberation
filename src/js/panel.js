/* Location information panel (side card on desktop, bottom sheet on mobile). */
(function (MOL) {
  'use strict';
  var current = null, curSector = null, opener = null;

  function locs() { return MOL.data.locations.locations; }
  function byId(id) { return MOL.data.locById[id]; }

  function sameSpot(loc) {
    return locs().filter(function (o) { return o.id !== loc.id && o.lat === loc.lat && o.lng === loc.lng; })[0];
  }

  function render(loc) {
    var panel = MOL.$('#panel');
    var list = locs(), i = list.indexOf(loc);
    var prev = list[(i - 1 + list.length) % list.length], next = list[(i + 1) % list.length];
    var color = MOL.catColor(loc.category);

    var body = MOL.h('div', { class: 'panel-body' },
      MOL.h('div', { class: 'badges' },
        MOL.h('span', { class: 'badge' }, MOL.h('i', { style: 'background:' + color }), loc.category),
        MOL.h('span', { class: 'badge', text: loc.dateLabel })),
      MOL.h('h3', { class: 'loc-name', id: 'panelTitle', text: MOL.pad(loc.order) + '. ' + loc.name }),
      MOL.h('p', { class: 'where', text: loc.district + (loc.alias ? ' · ' + loc.alias : '') }),
      MOL.h('p', { class: 'card-title', text: '“' + loc.cardTitle + '”' }),
      MOL.h('h4', { text: 'Historical account' }),
      loc.account.map(function (p) { return MOL.h('p', { text: p }); }),
      loc.id === 'loc-06' ? MOL.h('p', { class: 'estimate', text: 'Casualty figures for Chuknagar are estimates and remain contested. No official count exists.' }) : null,
      MOL.h('h4', { text: 'Historical significance' }),
      MOL.h('p', { class: 'sig', text: loc.significance }),
      MOL.h('h4', { text: 'Sources' }),
      MOL.h('ul', { class: 'src-list' }, loc.sources.map(function (s) {
        return MOL.h('li', null, MOL.h('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer', text: s.title }));
      })));

    var twin = sameSpot(loc);
    if (twin) {
      body.appendChild(MOL.h('button', { class: 'btn btn-ghost small same-place', type: 'button', onclick: function () { MOL.panel.open(twin.id); } },
        'Same place, different day: ' + twin.dateLabel + ' →'));
    }

    var photo = MOL.photo(loc.image, { label: loc.image && loc.image.alt });
    var credit = MOL.h('figcaption', { class: 'credit', text: 'Image credit: ' + (loc.image && loc.image.credit || 'not available') });

    var closeBtn = MOL.h('button', { class: 'close-btn', type: 'button', 'aria-label': 'Close and return to the map', onclick: function () { MOL.panel.close(); } }, '×');

    panel.textContent = '';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-labelledby', 'panelTitle');
    panel.appendChild(MOL.h('div', { class: 'panel-top' },
      MOL.h('span', { class: 'count', text: 'LOCATION ' + MOL.pad(loc.order) + ' / ' + MOL.pad(list.length) }), closeBtn));
    var scroll = MOL.h('div', { class: 'panel-scroll' }, photo, credit, body);
    panel.appendChild(scroll);
    panel.appendChild(MOL.h('div', { class: 'panel-nav' },
      MOL.h('button', { class: 'btn btn-ghost', type: 'button', onclick: function () { MOL.panel.open(prev.id); }, 'aria-label': 'Previous location: ' + prev.name }, '← ' + MOL.pad(prev.order)),
      MOL.h('button', { class: 'btn btn-ghost', type: 'button', onclick: function () { MOL.panel.close(); } }, 'Back to map'),
      MOL.h('button', { class: 'btn btn-primary', type: 'button', onclick: function () { MOL.panel.open(next.id); }, 'aria-label': 'Next location: ' + next.name }, MOL.pad(next.order) + ' →')));
    return closeBtn;
  }

  function list(title, items) {
    return items && items.length ? [MOL.h('h4', { text: title }), MOL.h('ul', { class: 'plain-list' }, items.map(function (t) { return MOL.h('li', { text: t }); }))] : null;
  }

  function renderSector(sec, S) {
    var panel = MOL.$('#panel'), i = S.indexOf(sec);
    var prev = S[(i - 1 + S.length) % S.length], next = S[(i + 1) % S.length];
    var D = MOL.data.sectors;
    var body = MOL.h('div', { class: 'panel-body' },
      MOL.h('div', { class: 'badges' }, MOL.h('span', { class: 'badge', text: 'Sector ' + sec.n }), MOL.h('span', { class: 'badge', text: 'Military sector, 1971' })),
      MOL.h('h3', { class: 'loc-name', id: 'panelTitle', text: 'Sector ' + sec.n }),
      MOL.h('p', { class: 'where', text: sec.short }),
      MOL.h('h4', { text: 'Military information' }),
      MOL.h('dl', { class: 'facts' },
        MOL.h('dt', { text: 'Headquarters' }), MOL.h('dd', { text: sec.hq }),
        MOL.h('dt', { text: 'Commanders' }),
        MOL.h('dd', null, MOL.h('ul', { class: 'plain-list' }, sec.commanders.map(function (c) {
          return MOL.h('li', null, MOL.h('strong', { text: c.name }), c.term ? ' · ' + c.term : '');
        }))),
        sec.subsectors.length ? [MOL.h('dt', { text: 'Sub-sectors' }), MOL.h('dd', { text: sec.subsectors.join(', ') })] : null),
      list('Strength and forces (as reported)', sec.forces),
      list('Formations', sec.formations),
      MOL.h('h4', { text: 'Areas included' }),
      MOL.h('p', { text: sec.area }),
      MOL.h('ul', { class: 'chips-list' }, sec.areas.map(function (a) { return MOL.h('li', { text: a }); })),
      MOL.h('p', { class: 'estimate', text: sec.anchor ? 'The marker shows the general area of the sector. It is not a boundary, and no verified boundary map is used.' : 'This sector had no fixed land area, so it has no marker on the map.' }),
      MOL.h('h4', { text: 'Significant events' }),
      MOL.h('ol', { class: 'ev-list' }, sec.events.map(function (e) {
        return MOL.h('li', null, MOL.h('span', { class: 'ev-date', text: e.date }), MOL.h('strong', { text: e.title }), MOL.h('p', { text: e.text }));
      })),
      sec.note ? MOL.h('p', { class: 'muted', text: 'Note: ' + sec.note }) : null,
      sec.related && sec.related.length ? [MOL.h('h4', { text: 'Related locations on this atlas' }),
        MOL.h('div', { class: 'rel-btns' }, sec.related.map(function (id) {
          var l = byId(id);
          return l ? MOL.h('button', { class: 'btn btn-ghost small', type: 'button', onclick: function () { MOL.panel.open(id); } }, MOL.pad(l.order) + '. ' + l.name) : null;
        }))] : null,
      MOL.h('p', { class: 'flag', text: 'Editorial review needed: ' + D.review }),
      MOL.h('h4', { text: 'Sources' }),
      MOL.h('ul', { class: 'src-list' }, sec.sources.map(function (s) {
        return MOL.h('li', null, MOL.h('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer', text: s.title }));
      })));
    var closeBtn = MOL.h('button', { class: 'close-btn', type: 'button', 'aria-label': 'Close and return to the map', onclick: function () { MOL.panel.close(); } }, '×');
    panel.textContent = '';
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-labelledby', 'panelTitle');
    panel.appendChild(MOL.h('div', { class: 'panel-top' }, MOL.h('span', { class: 'count', text: 'SECTOR ' + MOL.pad(sec.n) + ' / ' + MOL.pad(S.length) }), closeBtn));
    panel.appendChild(MOL.h('div', { class: 'panel-scroll' }, body));
    panel.appendChild(MOL.h('div', { class: 'panel-nav' },
      MOL.h('button', { class: 'btn btn-ghost', type: 'button', onclick: function () { MOL.panel.openSector(prev.n); }, 'aria-label': 'Previous sector ' + prev.n }, '← ' + MOL.pad(prev.n)),
      MOL.h('button', { class: 'btn btn-ghost', type: 'button', onclick: function () { MOL.panel.close(); } }, 'Back to map'),
      MOL.h('button', { class: 'btn btn-primary', type: 'button', onclick: function () { MOL.panel.openSector(next.n); }, 'aria-label': 'Next sector ' + next.n }, MOL.pad(next.n) + ' →')));
    return closeBtn;
  }

  MOL.panel = {
    current: function () { return current; },
    open: function (id, openerEl) {
      var loc = byId(id); if (!loc) return;
      if (openerEl) opener = openerEl;
      current = loc.id; curSector = null;
      var closeBtn = render(loc);
      MOL.$('#panel').hidden = false;
      MOL.$('#mapLayout').classList.add('has-panel');
      MOL.progress.mark(loc.id);
      MOL.emit('panel-open', loc);
      MOL.emit('render-progress');
      closeBtn.focus({ preventScroll: true });
    },
    currentSector: function () { return curSector; },
    openSector: function (n, openerEl) {
      var S = MOL.data.sectors.sectors, sec = S.filter(function (x) { return x.n === n; })[0]; if (!sec) return;
      if (openerEl) opener = openerEl;
      current = null; curSector = n;
      var closeBtn = renderSector(sec, S);
      MOL.$('#panel').hidden = false;
      MOL.$('#mapLayout').classList.add('has-panel');
      MOL.emit('sector-open', sec);
      closeBtn.focus({ preventScroll: true });
    },
    close: function () {
      if (!current && !curSector) return;
      current = null; curSector = null;
      MOL.$('#panel').hidden = true;
      MOL.$('#mapLayout').classList.remove('has-panel');
      MOL.emit('panel-close');
      if (opener && document.body.contains(opener) && opener.getBoundingClientRect().width) { try { opener.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
      opener = null;
      if (MOL.progress.complete()) MOL.emit('maybe-complete');
    }
  };

  document.addEventListener('keydown', function (e) {
    if (!current && !curSector) return;
    if (e.key === 'Escape') { MOL.panel.close(); }
  });
})(window.MOL);
