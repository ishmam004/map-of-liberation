/* Visitor progress, stored in localStorage (with in-memory fallback). */
(function (MOL) {
  'use strict';
  var KEY = 'mol.explored.v1';
  var set = {};
  try { (JSON.parse(MOL.store.get(KEY) || '[]') || []).forEach(function (id) { set[id] = true; }); } catch (e) { set = {}; }

  function save() { MOL.store.set(KEY, JSON.stringify(Object.keys(set))); }

  MOL.progress = {
    total: function () { return MOL.data ? MOL.data.locations.locations.length : 10; },
    count: function () { return Object.keys(set).length; },
    has: function (id) { return !!set[id]; },
    mark: function (id) {
      if (set[id]) return;
      set[id] = true; save();
      MOL.emit('progress', { id: id, complete: MOL.progress.count() >= MOL.progress.total() });
    },
    reset: function () { set = {}; save(); MOL.emit('progress', { reset: true }); },
    complete: function () { return MOL.progress.count() >= MOL.progress.total(); }
  };

  MOL.initProgressUI = function () {
    function render() {
      var n = MOL.progress.count(), t = MOL.progress.total();
      MOL.$('#progressLabel').textContent = 'EXPLORED: ' + n + ' / ' + t + ' LOCATIONS';
      MOL.$('#progressFill').style.width = (n / t * 100) + '%';
      MOL.$$('.loc-card').forEach(function (c) { c.classList.toggle('explored', MOL.progress.has(c.dataset.id)); });
      MOL.$$('.marker').forEach(function (m) {
        var ids = (m.dataset.ids || '').split(',');
        m.classList.toggle('explored', ids.length && ids.every(function (i) { return MOL.progress.has(i); }));
      });
    }
    MOL.on('progress', render);
    MOL.on('render-progress', render);
    MOL.$('#resetProgress').addEventListener('click', function () {
      if (window.confirm('Reset your explored locations?')) MOL.progress.reset();
    });
    render();
  };
})(window.MOL);
