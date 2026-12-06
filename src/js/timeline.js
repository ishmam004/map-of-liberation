/* Timeline: rail of events + detail card linked to map locations. */
(function (MOL) {
  'use strict';
  var selected = null;

  function events() { return MOL.data.timeline.events; }
  function evById(id) { return events().filter(function (e) { return e.id === id; })[0]; }

  function renderDetail(ev) {
    var box = MOL.$('#tlDetail'); box.textContent = '';
    var locs = ev.locations.map(function (id) { return MOL.data.locById[id]; }).filter(Boolean);
    var mini = MOL.h('div', { class: 'tl-mini' });
    var left = MOL.h('div', null,
      MOL.h('p', { class: 'date', text: ev.dateLabel.toUpperCase() }),
      MOL.h('h3', { text: ev.title }),
      MOL.h('p', { text: ev.text }),
      MOL.h('div', { class: 'tl-actions' },
        locs.map(function (l, i) {
          return MOL.h('button', { class: 'btn ' + (i ? 'btn-ghost' : 'btn-primary') + ' small', type: 'button',
            onclick: function () { MOL.timeline.showOnMap(ev.id, l.id); } },
            'View ' + MOL.pad(l.order) + ' ' + l.name + ' on map');
        })));
    var right = MOL.h('div', null, MOL.photo(ev.image, { label: ev.image && ev.image.alt }),
      MOL.h('p', { class: 'credit', style: 'font-size:.72rem;color:var(--steel);margin:6px 0 10px', text: 'Image credit: ' + (ev.image && ev.image.credit || 'not available') }),
      mini);
    box.appendChild(left); box.appendChild(right);
    var heroLike = MOL.h('div', { style: 'max-width:150px;margin:0 auto' });
    mini.appendChild(heroLike);
    MOL.renderHeroMap(heroLike, ev.locations);
    heroLike.setAttribute('aria-hidden', 'true');
  }

  MOL.timeline = {
    init: function () {
      var rail = MOL.$('#tlRail'); rail.textContent = '';
      events().forEach(function (ev) {
        var btn = MOL.h('button', { class: 'tl-node', type: 'button', role: 'tab', 'aria-selected': 'false', 'data-id': ev.id,
          onclick: function () { MOL.timeline.select(ev.id); } },
          MOL.h('span', { class: 'dot' }), MOL.h('span', { class: 'd', text: ev.dateLabel }), MOL.h('span', { class: 't', text: ev.title }));
        rail.appendChild(MOL.h('li', null, btn));
      });
      rail.setAttribute('role', 'tablist');
      rail.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        var all = MOL.$$('.tl-node', rail), i = all.indexOf(document.activeElement);
        if (i < 0) return;
        var n = all[(i + (e.key === 'ArrowRight' ? 1 : all.length - 1)) % all.length];
        n.focus(); MOL.timeline.select(n.dataset.id); e.preventDefault();
      });
      MOL.timeline.select(events()[0].id, true);
    },
    select: function (id, silent) {
      var ev = evById(id); if (!ev) return;
      selected = id;
      MOL.$$('.tl-node').forEach(function (b) {
        var on = b.dataset.id === id; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
        if (on && !silent) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: MOL.reducedMotion() ? 'auto' : 'smooth' });
      });
      renderDetail(ev);
      MOL.map && MOL.map.setRelated(ev.locations);
    },
    showOnMap: function (evId, locId) {
      var ev = evById(evId);
      MOL.go('map');
      MOL.map.setRelated(ev ? ev.locations : []);
      setTimeout(function () { MOL.panel.open(locId); }, 60);
    },
    selected: function () { return selected; }
  };
})(window.MOL);
