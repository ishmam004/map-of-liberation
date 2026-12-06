/* Quiz + share cards + completion badge. */
(function (MOL) {
  'use strict';
  var Q, idx = 0, score = 0, order = [], answered = false;

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  function tierFor(s) {
    return Q.tiers.filter(function (t) { return s >= t.min && s <= t.max; })[0] || Q.tiers[0];
  }

  function body() { return MOL.$('#quizBody'); }

  function start() {
    var b = body(); b.textContent = '';
    b.appendChild(MOL.h('div', { class: 'quiz-card start-card' },
      MOL.h('p', { class: 'eyebrow', text: '10 questions · 4 options each' }),
      MOL.h('h3', { text: 'Ready to test what you have learned?' }),
      MOL.h('p', { text: 'Each question comes with a short explanation. Explore the map first if you would like a head start.' }),
      MOL.h('div', { class: 'quiz-actions', style: 'justify-content:center' },
        MOL.h('button', { class: 'btn btn-primary', type: 'button', onclick: begin }, 'START THE QUIZ'),
        MOL.h('a', { class: 'btn btn-ghost', href: '#map', 'data-nav': 'map' }, 'Explore the map first'))));
  }

  function begin() { idx = 0; score = 0; order = shuffle(Q.questions.map(function (_, i) { return i; })); question(); }

  function question() {
    answered = false;
    var q = Q.questions[order[idx]], b = body(); b.textContent = '';
    var opts = shuffle(q.options.map(function (t, i) { return { t: t, ok: i === q.answer }; }));
    var feedback = MOL.h('div', { class: 'feedback', hidden: true, role: 'status' });
    var nextBtn = MOL.h('button', { class: 'btn btn-primary', type: 'button', hidden: true, onclick: function () { idx++; idx < order.length ? question() : result(); } },
      idx === order.length - 1 ? 'SEE MY RESULT' : 'NEXT QUESTION');
    var list = MOL.h('div', { class: 'opts', role: 'group', 'aria-label': 'Answer options' });
    opts.forEach(function (o, i) {
      var btn = MOL.h('button', { class: 'opt', type: 'button', onclick: function () {
        if (answered) return; answered = true;
        if (o.ok) score++;
        MOL.$$('.opt', list).forEach(function (x, j) {
          x.disabled = true; if (opts[j].ok) x.classList.add('correct');
        });
        if (!o.ok) btn.classList.add('wrong');
        feedback.textContent = '';
        feedback.appendChild(MOL.h('strong', { text: o.ok ? 'Correct.' : 'Not quite.' }));
        feedback.appendChild(document.createTextNode(q.explain));
        feedback.hidden = false; nextBtn.hidden = false; nextBtn.focus();
      } }, MOL.h('span', { class: 'k', text: 'ABCD'.charAt(i) }), MOL.h('span', { text: o.t }));
      list.appendChild(btn);
    });
    b.appendChild(MOL.h('div', { class: 'quiz-card' },
      MOL.h('div', { class: 'quiz-meta' }, MOL.h('span', { text: 'QUESTION ' + (idx + 1) + ' / ' + order.length }), MOL.h('span', { text: 'SCORE ' + score })),
      MOL.h('div', { class: 'q-bar' }, MOL.h('i', { style: 'width:' + (idx / order.length * 100) + '%' })),
      MOL.h('h3', { text: q.q }), list, feedback, MOL.h('div', { class: 'quiz-actions' }, nextBtn)));
    MOL.$('#quizTitle').scrollIntoView({ block: 'start', behavior: MOL.reducedMotion() ? 'auto' : 'smooth' });
  }

  function result() {
    var t = tierFor(score), b = body(); b.textContent = '';
    var preview = MOL.h('div', { style: 'margin:14px auto 0;max-width:300px' });
    var msg = MOL.h('p', { class: 'muted', role: 'status' });
    var opts = { score: score, total: Q.questions.length, tier: t.name };
    var fname = 'map-of-liberation-result-' + score + '-of-' + Q.questions.length + '.png';
    var shareText = 'I scored ' + score + '/' + Q.questions.length + ' on Map of Liberation: ' + t.name + '. Victory Day 2026. ' + location.href.split('#')[0];
    b.appendChild(MOL.h('div', { class: 'quiz-card result' },
      MOL.h('p', { class: 'eyebrow', text: 'Your result' }),
      MOL.h('p', { class: 'score', text: score + ' / ' + Q.questions.length }),
      MOL.h('p', { class: 'tier', text: t.name }),
      MOL.h('p', { text: t.text }),
      MOL.h('div', { class: 'quiz-actions' },
        MOL.h('button', { class: 'btn btn-primary', type: 'button', onclick: function () {
          msg.textContent = 'Preparing your card…';
          MOL.cards.download('quiz', opts, fname).then(function () { msg.textContent = 'Card downloaded.'; }, function () { msg.textContent = 'Could not create the card in this browser.'; });
        } }, 'DOWNLOAD RESULT CARD'),
        navigator.share ? MOL.h('button', { class: 'btn btn-ghost', type: 'button', onclick: function () {
          MOL.cards.share('quiz', opts, fname, shareText).catch(function () { /* user cancelled */ });
        } }, 'Share') : null,
        MOL.h('button', { class: 'btn btn-ghost', type: 'button', onclick: begin }, 'Play again'),
        MOL.h('a', { class: 'btn btn-ghost', href: '#map', 'data-nav': 'map' }, 'Back to the map')),
      msg, preview));
    MOL.cards.preview('quiz', opts).then(function (cv) {
      cv.style.cssText = 'width:100%;height:auto;border-radius:12px;border:1px solid var(--line)';
      cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Preview of your result card: ' + score + ' out of ' + Q.questions.length + ', ' + t.name);
      preview.appendChild(cv);
    });
    MOL.$('#quizTitle').scrollIntoView({ block: 'start', behavior: MOL.reducedMotion() ? 'auto' : 'smooth' });
  }

  /* Completion badge + certificate, shown once all 10 locations have been explored. */
  MOL.buildBadge = function (container) {
    container.textContent = '';
    if (!MOL.progress.complete()) {
      container.appendChild(MOL.h('p', { class: 'muted center', text: 'Explore all ' + MOL.progress.total() + ' locations on the map to earn the MAP OF LIBERATION – HISTORY EXPLORER badge. You have explored ' + MOL.progress.count() + '.' }));
      return;
    }
    var nameIn = MOL.h('input', { type: 'text', id: 'certName' + Math.random().toString(36).slice(2, 6), maxlength: '40', placeholder: 'Your name (optional, for the certificate)', autocomplete: 'name' });
    var msg = MOL.h('p', { class: 'muted', role: 'status' });
    var shareText = 'I explored all 10 places that shaped our independence. MAP OF LIBERATION – HISTORY EXPLORER. Victory Day 2026. ' + location.href.split('#')[0];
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

  MOL.quiz = {
    init: function () { Q = MOL.data.quiz; start(); MOL.buildBadge(MOL.$('#badgeBody')); MOL.on('progress', function () { MOL.buildBadge(MOL.$('#badgeBody')); }); },
    _state: function () { return { idx: idx, score: score }; }
  };
})(window.MOL);
