/* Location information panel (side card on desktop, bottom sheet on mobile). */
(function (MOL) {
  'use strict';
  var current = null, opener = null;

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

  MOL.panel = {
    current: function () { return current; },
    open: function (id, openerEl) {
      var loc = byId(id); if (!loc) return;
      if (openerEl) opener = openerEl;
      current = loc.id;
      var closeBtn = render(loc);
      MOL.$('#panel').hidden = false;
      MOL.$('#mapLayout').classList.add('has-panel');
      MOL.progress.mark(loc.id);
      MOL.emit('panel-open', loc);
      MOL.emit('render-progress');
      closeBtn.focus({ preventScroll: true });
    },
    close: function () {
      if (!current) return;
      current = null;
      MOL.$('#panel').hidden = true;
      MOL.$('#mapLayout').classList.remove('has-panel');
      MOL.emit('panel-close');
      if (opener && document.body.contains(opener) && opener.getBoundingClientRect().width) { try { opener.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
      opener = null;
      if (MOL.progress.complete()) MOL.emit('maybe-complete');
    }
  };

  document.addEventListener('keydown', function (e) {
    if (!current) return;
    if (e.key === 'Escape') { MOL.panel.close(); }
  });
})(window.MOL);
