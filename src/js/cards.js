/* Canvas-generated shareable cards: quiz result card, explorer badge and certificate.
   Everything is drawn locally; nothing is uploaded. */
(function (MOL) {
  'use strict';
  var W = 1080, H = 1350;
  var C = { midnight: '#101D35', navy: '#172A49', royal: '#3478C8', steel: '#6F91BC', ice: '#A9C5E8', silver: '#DCE5F0' };
  var SERIF = '"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif';
  var SANS = 'system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif';

  function loadLogo() {
    return new Promise(function (res) {
      var img = new Image();
      img.onload = function () { res(img); };
      img.onerror = function () { res(null); };
      img.src = 'public/images/bup-mcc-logo.png';
    });
  }

  function text(ctx, s, x, y, font, color, align, spacing) {
    ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align || 'center';
    if ('letterSpacing' in ctx) ctx.letterSpacing = (spacing || 0) + 'px';
    ctx.fillText(s, x, y);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  }

  function wrap(ctx, s, x, y, maxW, lh, font, color) {
    ctx.font = font; ctx.fillStyle = color; ctx.textAlign = 'center';
    var words = s.split(' '), line = '';
    words.forEach(function (w) {
      var t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && line) { ctx.fillText(line, x, y); line = w; y += lh; } else line = t;
    });
    ctx.fillText(line, x, y);
    return y;
  }

  function background(ctx) {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#14264a'); g.addColorStop(1, C.midnight);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(111,145,188,.10)'; ctx.lineWidth = 2;
    for (var i = 0; i < 14; i++) {
      ctx.beginPath();
      for (var x = -20; x <= W + 20; x += 20) {
        var y = 160 + i * 90 + Math.sin(x / 140 + i) * 26;
        if (x === -20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = C.steel; ctx.lineWidth = 3; ctx.strokeRect(40, 40, W - 80, H - 80);
    ctx.strokeStyle = 'rgba(169,197,232,.35)'; ctx.lineWidth = 1; ctx.strokeRect(56, 56, W - 112, H - 112);
  }

  function drawMap(ctx, cx, cy, h) {
    var m = MOL.data && MOL.data.map; if (!m || !window.Path2D) return;
    var s = h / m.height, p = new Path2D(m.path);
    ctx.save(); ctx.translate(cx - m.width * s / 2, cy - h / 2); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(111,145,188,.18)'; ctx.fill(p);
    ctx.strokeStyle = C.steel; ctx.lineWidth = 2 / s; ctx.stroke(p);
    ctx.restore();
    MOL.data.locations.locations.forEach(function (l) {
      var pr = m.projection, x = (l.lng - pr.lon0) * pr.K * pr.S, y = (pr.lat1 - l.lat) * pr.S;
      var px = cx - m.width * s / 2 + x * s, py = cy - h / 2 + y * s;
      ctx.beginPath(); ctx.arc(px, py, 14, 0, 7); ctx.fillStyle = 'rgba(52,120,200,.35)'; ctx.fill();
      ctx.beginPath(); ctx.arc(px, py, 6, 0, 7); ctx.fillStyle = C.ice; ctx.fill();
    });
  }

  function header(ctx, logo) {
    text(ctx, 'MAP OF LIBERATION', W / 2, 150, '600 54px ' + SERIF, '#ffffff', 'center', 8);
    text(ctx, "1971: A Nation's Journey to Freedom", W / 2, 198, 'italic 30px ' + SERIF, C.ice, 'center', 0);
    if (logo) {
      var lh = 80, lw = logo.width / logo.height * lh;
      ctx.save(); ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(W / 2 - lw / 2, H - 200, lw, lh, 12); else ctx.rect(W / 2 - lw / 2, H - 200, lw, lh);
      ctx.clip(); ctx.drawImage(logo, W / 2 - lw / 2, H - 200, lw, lh); ctx.restore();
    }
    text(ctx, 'BUP MEDIA & COMMUNICATION CLUB', W / 2, H - 92, '600 24px ' + SANS, C.silver, 'center', 4);
  }

  function build(kind, opts, noLogo) {
    return (noLogo ? Promise.resolve(null) : loadLogo()).then(function (logo) {
      var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      var ctx = cv.getContext('2d');
      background(ctx);
      header(ctx, logo);
      var short = window.MOL_CONFIG && window.MOL_CONFIG.shareUrl;
      if (short) text(ctx, short.replace(/^https?:\/\//, ''), W / 2, H - 62, '600 28px ' + SANS, C.ice, 'center', 2);
      text(ctx, 'VICTORY DAY 2026  |  16 DECEMBER', W / 2, 262, '500 24px ' + SANS, C.steel, 'center', 5);

      if (kind === 'quiz') {
        text(ctx, 'HOW WELL DO YOU KNOW 1971?', W / 2, 420, '500 28px ' + SANS, C.ice, 'center', 5);
        text(ctx, opts.score + ' / ' + opts.total, W / 2, 640, '700 220px ' + SERIF, '#ffffff', 'center', 0);
        text(ctx, 'SCORE', W / 2, 700, '500 26px ' + SANS, C.steel, 'center', 10);
        wrap(ctx, opts.tier, W / 2, 810, 860, 70, 'italic 600 62px ' + SERIF, C.ice);
        drawMap(ctx, W / 2, 1020, 260);
      } else {
        text(ctx, 'HISTORY EXPLORER', W / 2, 400, '500 28px ' + SANS, C.ice, 'center', 6);
        ctx.beginPath(); ctx.arc(W / 2, 610, 170, 0, 7);
        ctx.fillStyle = 'rgba(52,120,200,.18)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ice; ctx.stroke();
        ctx.beginPath(); ctx.arc(W / 2, 610, 150, 0, 7); ctx.lineWidth = 1.5; ctx.strokeStyle = C.steel; ctx.stroke();
        text(ctx, '10', W / 2, 650, '700 150px ' + SERIF, '#ffffff', 'center', 0);
        text(ctx, 'OF 10 LOCATIONS', W / 2, 712, '600 22px ' + SANS, C.ice, 'center', 6);
        if (kind === 'certificate') {
          text(ctx, 'THIS CERTIFIES THAT', W / 2, 860, '500 24px ' + SANS, C.steel, 'center', 6);
          text(ctx, opts.name || 'A Keeper of Memory', W / 2, 940, '600 72px ' + SERIF, '#ffffff', 'center', 0);
          wrap(ctx, 'has explored the places that shaped our independence.', W / 2, 1010, 800, 44, '30px ' + SANS, C.silver);
        } else {
          wrap(ctx, 'MAP OF LIBERATION – HISTORY EXPLORER', W / 2, 870, 860, 64, '600 54px ' + SERIF, '#ffffff');
          wrap(ctx, 'You have explored the places that shaped our independence.', W / 2, 1010, 800, 44, '30px ' + SANS, C.silver);
        }
      }
      return cv;
    });
  }

  function toBlob(cv) {
    return new Promise(function (res, rej) {
      try { cv.toBlob(function (b) { b ? res(b) : rej(new Error('blob')); }, 'image/png'); } catch (e) { rej(e); }
    });
  }

  /* Export to PNG. On file:// browsers treat the logo as cross-origin and block export,
     so retry once without the logo (it works normally on GitHub Pages / any http server). */
  function exportBlob(kind, opts) {
    return build(kind, opts).then(toBlob).catch(function () { return build(kind, opts, true).then(toBlob); });
  }

  MOL.cards = {
    make: build,
    preview: function (kind, opts) { return build(kind, opts); },
    download: function (kind, opts, filename) {
      return exportBlob(kind, opts).then(function (blob) {
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
      });
    },
    share: function (kind, opts, filename, shareText) {
      return exportBlob(kind, opts).then(function (blob) {
        var file = new File([blob], filename, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          return navigator.share({ files: [file], title: 'Map of Liberation', text: shareText });
        }
        return MOL.cards.download(kind, opts, filename);
      });
    }
  };
})(window.MOL);
