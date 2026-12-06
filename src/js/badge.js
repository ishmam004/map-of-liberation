/* Completion badge + certificate, shown once all locations have been explored. */
(function (MOL) {
  'use strict';
  /* Completion badge + certificate, shown once all 10 locations have been explored. */
  MOL.buildBadge = function (container) {
    container.textContent = '';
    if (!MOL.progress.complete()) {
      container.appendChild(MOL.h('p', { class: 'muted center', text: 'Explore all ' + MOL.progress.total() + ' locations on the map to earn the MAP OF LIBERATION – HISTORY EXPLORER badge. You have explored ' + MOL.progress.count() + '.' }));
      return;
    }
    var nameIn = MOL.h('input', { type: 'text', id: 'certName' + Math.random().toString(36).slice(2, 6), maxlength: '40', placeholder: 'Your name (optional, for the certificate)', autocomplete: 'name' });
    var msg = MOL.h('p', { class: 'muted', role: 'status' });
    var shareText = 'I explored all 10 places that shaped our independence. MAP OF LIBERATION – HISTORY EXPLORER. Victory Day 2026. ' + MOL.shareUrl();
    container.appendChild(MOL.h('div', { class: 'badge-card' },
      MOL.h('p', { class: 'eyebrow', text: 'Completed' }),
      MOL.h('h3', { text: 'You have explored the places that shaped our independence.' }),
      MOL.h('p', { class: 'tier', style: 'font-family:var(--serif);font-style:italic;color:var(--ice);font-size:1.2rem', text: 'MAP OF LIBERATION – HISTORY EXPLORER' }),
      MOL.h('div', { class: 'name-row' }, MOL.h('label', { for: nameIn.id, text: 'Name for the certificate' }), nameIn),
      MOL.h('div', { class: 'quiz-actions', style: 'justify-content:center' },
        MOL.h('button', { class: 'btn btn-primary', type: 'button', onclick: function () {
          MOL.cards.download('badge', {}, 'map-of-liberation-history-explorer-badge.png').then(function () { msg.textContent = 'Badge downloaded.'; }, function () { msg.textContent = 'Could not create the badge in this browser.'; });
        } }, 'DOWNLOAD BADGE'),
        MOL.h('button', { class: 'btn btn-ghost', type: 'button', onclick: function () {
          MOL.cards.download('certificate', { name: nameIn.value.trim() }, 'map-of-liberation-certificate.png').then(function () { msg.textContent = 'Certificate downloaded.'; }, function () { msg.textContent = 'Could not create the certificate in this browser.'; });
        } }, 'Download certificate'),
        navigator.share ? MOL.h('button', { class: 'btn btn-ghost', type: 'button', onclick: function () {
          MOL.cards.share('badge', {}, 'map-of-liberation-history-explorer-badge.png', shareText).catch(function () { });
        } }, 'Share') : null),
      msg));
  };
})(window.MOL);
