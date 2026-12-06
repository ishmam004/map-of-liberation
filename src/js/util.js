/* Shared helpers. Classic scripts + one global namespace so the site also works from file:// */
window.MOL = window.MOL || {};
(function (MOL) {
  'use strict';

  MOL.$ = function (sel, root) { return (root || document).querySelector(sel); };
  MOL.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /** Tiny element builder. Text is always inserted as text (never HTML). */
  MOL.h = function (tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'class') el.className = v;
        else if (k === 'text') el.textContent = v;
        else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else el.setAttribute(k, v === true ? '' : v);
      });
    }
    (function add(list) {
      for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if (c === null || c === undefined || c === false) continue;
        if (Array.isArray(c)) add(c);
        else el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
      }
    })(Array.prototype.slice.call(arguments, 2));
    return el;
  };

  MOL.svg = function (tag, attrs) {
    var el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    for (var i = 2; i < arguments.length; i++) if (arguments[i]) el.appendChild(arguments[i]);
    return el;
  };

  MOL.pad = function (n) { return n < 10 ? '0' + n : '' + n; };

  MOL.reducedMotion = function () {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  };

  /** Safe localStorage wrapper (falls back to memory when blocked). */
  var mem = {};
  MOL.store = {
    get: function (k) { try { var v = localStorage.getItem(k); return v === null ? (mem[k] || null) : v; } catch (e) { return mem[k] || null; } },
    set: function (k, v) { mem[k] = v; try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } },
    del: function (k) { delete mem[k]; try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }
  };

  /** Simple pub/sub. */
  var subs = {};
  MOL.on = function (name, fn) { (subs[name] = subs[name] || []).push(fn); };
  MOL.emit = function (name, payload) { (subs[name] || []).forEach(function (fn) { fn(payload); }); };

  /** Photo block with graceful placeholder. Never presents a placeholder as an authentic photo. */
  MOL.photo = function (image, opts) {
    opts = opts || {};
    var fig = MOL.h('figure', { class: 'ph' });
    function fallback() {
      fig.textContent = '';
      fig.appendChild(MOL.h('div', { class: 'ph-fallback' },
        MOL.h('b', { text: 'PHOTOGRAPH PLACEHOLDER' }),
        MOL.h('span', { text: opts.label || 'An authentic photograph with a verified credit will appear here.' })));
    }
    if (!image || !image.src) { fallback(); return fig; }
    var img = MOL.h('img', { src: image.src, alt: image.alt || '', loading: 'lazy', decoding: 'async' });
    img.addEventListener('error', fallback);
    fig.appendChild(img);
    return fig;
  };

  MOL.catColor = function (cat) {
    var c = MOL.data && MOL.data.locations.categories[cat];
    return c ? c.color : '#3478C8';
  };

  /** Public link to share: configured short link, else this page's address without the hash. */
  MOL.shareUrl = function () {
    var c = window.MOL_CONFIG && window.MOL_CONFIG.shareUrl;
    return c ? c : location.href.split('#')[0];
  };

  MOL.go = function (view, opts) {
    MOL.emit('navigate', { view: view, opts: opts || {} });
  };
})(window.MOL);
