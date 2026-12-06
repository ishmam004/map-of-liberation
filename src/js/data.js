/* Data loading. Uses fetch() with relative URLs (works on GitHub Pages sub-paths).
   If fetch is blocked (opening index.html from a folder), falls back to src/data/bundle.js. */
(function (MOL) {
  'use strict';
  var FILES = ['locations', 'timeline', 'archive', 'sectors', 'quiz', 'compare', 'map'];

  function fetchJson(name) {
    return fetch('src/data/' + name + '.json', { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(name + ' ' + r.status);
      return r.json();
    });
  }

  MOL.loadData = function () {
    var viaFetch = location.protocol === 'file:'
      ? Promise.reject(new Error('file protocol'))
      : Promise.all(FILES.map(fetchJson));

    return viaFetch.then(function (arr) {
      var d = {}; FILES.forEach(function (n, i) { d[n] = arr[i]; }); return d;
    }).catch(function (err) {
      if (window.MOL_BUNDLE && FILES.every(function (n) { return window.MOL_BUNDLE[n]; })) {
        return window.MOL_BUNDLE;
      }
      throw err;
    }).then(function (d) {
      MOL.data = d;
      d.locById = {};
      d.locations.locations.forEach(function (l) { d.locById[l.id] = l; });
      return d;
    });
  };
})(window.MOL);
