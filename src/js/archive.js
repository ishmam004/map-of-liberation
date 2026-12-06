/* Historical archive, 11 sectors, Then & Now comparison slider, resources. */
(function (MOL) {
  'use strict';
  var activeTab = 0;

  function renderArticles() {
    var cats = MOL.data.archive.categories, cat = cats[activeTab];
    var body = MOL.$('#arBody'); body.textContent = '';
    body.appendChild(MOL.h('div', { class: 'articles', role: 'tabpanel' }, cat.articles.map(function (a) {
      var loc = MOL.data.locById[a.loc];
      return MOL.h('article', { class: 'article' },
        MOL.h('h4', { text: a.title }),
        MOL.h('p', { text: a.text }),
        MOL.h('div', { class: 'links' }, a.links.map(function (l) {
          return MOL.h('a', { href: l.url, target: '_blank', rel: 'noopener noreferrer', text: l.title });
        })),
        loc ? MOL.h('button', { class: 'btn btn-ghost small map-link', type: 'button', onclick: function () { MOL.go('map'); setTimeout(function () { MOL.panel.open(loc.id); }, 60); } },
          'See ' + loc.name + ' on the map') : null);
    })));
    if (cat.sectors) body.appendChild(renderSectors());
  }

  function renderSectors() {
    var S = MOL.data.sectors;
    return MOL.h('section', { class: 'sectors', 'aria-labelledby': 'secTitle' },
      MOL.h('h3', { class: 'section-title', id: 'secTitle', text: 'The 11 Sectors of the Liberation War' }),
      MOL.h('p', { class: 'intro-text', text: S.intro }),
      MOL.h('p', { class: 'flag', text: 'Editorial review needed: ' + S.review }),
      MOL.h('div', { class: 'sector-grid' }, S.sectors.map(function (s) {
        return MOL.h('div', { class: 'sector' },
          MOL.h('b', { text: String(s.n) }), MOL.h('span', { class: 'muted', text: 'SECTOR' }),
          MOL.h('p', { text: s.area }),
          MOL.h('p', { class: 'cmd', text: 'Commander' + (s.commanders.length > 1 ? 's' : '') + ': ' + s.commanders.map(function (c) { return c.name; }).join('; ') }),
          MOL.h('button', { class: 'btn btn-ghost small map-link', type: 'button', onclick: function () { MOL.go('map'); setTimeout(function () { MOL.panel.openSector(s.n); }, 80); } }, 'Full details on the map'));
      })),
      MOL.h('p', { class: 'muted', style: 'font-size:.85rem;margin-top:12px', text: 'Sector markers on the map show general areas only. Verified boundary data was not available, so no boundaries are drawn.' }),
      MOL.h('ul', { class: 'src-list', style: 'margin-top:8px' }, S.sources.map(function (s) {
        return MOL.h('li', null, MOL.h('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer', text: s.title }));
      })));
  }

  /* Before / after slider */
  function slider(pair) {
    var wrap = MOL.h('div', { class: 'compare' });
    var now = MOL.h('div', { class: 'layer' }, MOL.photo(pair.now, { label: 'Present-day photograph to be supplied.' }));
    var then = MOL.h('div', { class: 'layer top' }, MOL.photo(pair.then, { label: 'Authentic archival photograph to be supplied. No generated image is used in its place.' }));
    [now, then].forEach(function (l) { var f = l.firstChild; f.style.cssText = 'width:100%;height:100%;aspect-ratio:auto'; });
    var range = MOL.h('input', { type: 'range', min: '0', max: '100', value: '50', 'aria-label': 'Comparison slider: archival photograph on the left, present day on the right' });
    var handle = MOL.h('div', { class: 'handle', 'aria-hidden': 'true' }, MOL.h('span', { text: '⟷' }));
    function set(v) { then.style.clipPath = 'inset(0 ' + (100 - v) + '% 0 0)'; handle.style.left = v + '%'; }
    range.addEventListener('input', function () { set(+range.value); });
    wrap.appendChild(now); wrap.appendChild(then);
    wrap.appendChild(MOL.h('span', { class: 'tag l', text: 'THEN' })); wrap.appendChild(MOL.h('span', { class: 'tag r', text: 'NOW' }));
    wrap.appendChild(range); wrap.appendChild(handle);
    set(50);
    return wrap;
  }

  function renderCompare(idx) {
    var pairs = MOL.data.compare.pairs, p = pairs[idx];
    MOL.$$('#cmpChips .tab').forEach(function (b, i) { b.setAttribute('aria-selected', i === idx); });
    var body = MOL.$('#cmpBody'); body.textContent = '';
    body.appendChild(slider(p));
    body.appendChild(MOL.h('div', { class: 'cap-row' },
      MOL.h('div', null, MOL.h('b', { text: 'Then: ' + p.then.caption }), p.then.credit),
      MOL.h('div', null, MOL.h('b', { text: 'Now: ' + p.now.caption }), p.now.credit)));
    var loc = MOL.data.locById[p.loc];
    if (loc) body.appendChild(MOL.h('p', null, MOL.h('button', { class: 'btn btn-ghost small', type: 'button',
      onclick: function () { MOL.go('map'); setTimeout(function () { MOL.panel.open(loc.id); }, 60); } }, 'Read the story of ' + loc.name)));
  }

  MOL.archive = {
    init: function () {
      var tabs = MOL.$('#arTabs'); tabs.textContent = '';
      MOL.data.archive.categories.forEach(function (c, i) {
        tabs.appendChild(MOL.h('button', { class: 'tab', role: 'tab', type: 'button', 'aria-selected': i === 0,
          onclick: function () {
            activeTab = i; MOL.$$('.tab', tabs).forEach(function (t, j) { t.setAttribute('aria-selected', j === i); });
            renderArticles();
          } }, c.letter + '. ' + c.name.toUpperCase()));
      });
      renderArticles();

      var chips = MOL.$('#cmpChips'); chips.textContent = '';
      MOL.data.compare.pairs.forEach(function (p, i) {
        chips.appendChild(MOL.h('button', { class: 'tab', type: 'button', role: 'tab', 'aria-selected': 'false', onclick: function () { renderCompare(i); } }, p.title));
      });
      renderCompare(0);

      var rl = MOL.$('#resList'); rl.textContent = '';
      MOL.data.archive.resources.forEach(function (r) {
        rl.appendChild(MOL.h('li', null, MOL.h('a', { href: r.url, target: '_blank', rel: 'noopener noreferrer', text: r.title }), MOL.h('p', { text: r.note })));
      });
    }
  };
})(window.MOL);
