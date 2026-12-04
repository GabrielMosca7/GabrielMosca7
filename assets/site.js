/* Gabriel Mosca portfolio — shared behaviour. No dependencies. */

/* ---- Edit these when you have them. Empty values stay hidden on the page. ---- */
window.SITE_LINKS = {
  linkedin: 'https://www.linkedin.com/in/gabrielmosca7/',
  resume: 'resume.pdf'     // upload resume.pdf next to index.html; the button appears automatically
};

(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var base = root.getAttribute('data-base') || '';   // '' on the home page, '../' on sub-pages
  var L = window.SITE_LINKS || {};

  // LinkedIn: show only when filled in
  document.querySelectorAll('[data-link="linkedin"]').forEach(function (a) {
    if (L.linkedin) { a.href = L.linkedin; a.hidden = false; } else { a.hidden = true; }
  });

  // Resume: show the button only if the file really exists
  var resumeEls = document.querySelectorAll('[data-link="resume"]');
  if (resumeEls.length && L.resume) {
    var url = base + L.resume;
    fetch(url, { method: 'HEAD' }).then(function (r) {
      if (r.ok) resumeEls.forEach(function (a) { a.href = url; a.hidden = false; });
    }).catch(function () {});
  }

  // Copy email
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var src = document.getElementById(btn.getAttribute('data-copy'));
      var toast = document.getElementById(btn.getAttribute('data-toast') || 'toast');
      var text = src ? src.textContent.trim() : '';
      function say(t) { if (!toast) return; toast.textContent = t; clearTimeout(say.t); say.t = setTimeout(function () { toast.textContent = ''; }, 3000); }
      function select() { var r = document.createRange(); r.selectNodeContents(src); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { say('Email copied'); }, function () { select(); say('Email selected. Press Ctrl+C to copy.'); });
      } else { select(); say('Email selected. Press Ctrl+C to copy.'); }
    });
  });

  // Nav border on scroll + current-section highlight
  var nav = document.querySelector('.nav');
  function onScroll() { if (nav) nav.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  var links = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[href^="#"]'));
  if ('IntersectionObserver' in window && links.length) {
    var map = {};
    links.forEach(function (a) { var s = document.querySelector(a.getAttribute('href')); if (s) map[s.id] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && map[e.target.id]) {
          links.forEach(function (a) { a.removeAttribute('aria-current'); });
          map[e.target.id].setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { io.observe(document.getElementById(id)); });
  }

  // Gentle reveal for content below the first screen (everything stays visible without JS)
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && 'IntersectionObserver' in window) {
    var items = Array.prototype.slice.call(document.querySelectorAll('.reveal')).filter(function (el) {
      return el.getBoundingClientRect().top > window.innerHeight;
    });
    items.forEach(function (el) { el.classList.add('pre'); });
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove('pre'); ro.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { ro.observe(el); });
    setTimeout(function () { items.forEach(function (el) { el.classList.remove('pre'); }); }, 4000);
  }

  // Skills matrix: hovering a project column highlights it
  var matrix = document.querySelector('.matrix');
  if (matrix) {
    matrix.addEventListener('mouseover', function (e) {
      var cell = e.target.closest('td,thead th'); if (!cell) return;
      var i = cell.cellIndex;
      matrix.querySelectorAll('td.hl').forEach(function (c) { c.classList.remove('hl'); });
      if (i > 0) matrix.querySelectorAll('tbody tr:not(.grp)').forEach(function (r) { if (r.cells[i]) r.cells[i].classList.add('hl'); });
    });
    matrix.addEventListener('mouseleave', function () { matrix.querySelectorAll('td.hl').forEach(function (c) { c.classList.remove('hl'); }); });
  }

  var y = document.getElementById('year'); if (y) y.textContent = new Date().getFullYear();
})();

/* ---- Theme: Auto / Light / Dark. Auto follows the visitor's system setting. ---- */
(function () {
  var root = document.documentElement, KEY = 'gm-theme';
  function get() { try { return localStorage.getItem(KEY) || 'auto'; } catch (e) { return 'auto'; } }
  function set(t) {
    if (t === 'auto') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', t);
    try { if (t === 'auto') localStorage.removeItem(KEY); else localStorage.setItem(KEY, t); } catch (e) {}
    document.querySelectorAll('.theme button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.t === t)); });
  }
  document.querySelectorAll('.theme').forEach(function (g) {
    g.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) set(b.dataset.t); });
  });
  set(get());
})();

/* ---- Project marks: small charts drawn from each project's own data ---- */
(function () {
  var W = 320, H = 180, P = 16;
  var weekly = [5785.1,7560.3,7981.9,8024.1,7788.6,8550.85,8359.8,8154.45,8591.2,7697.25,8372.55,8651.0,8373.0,3229.25]; // Maple & Bean weekly revenue, Q3 2026
  var sessions = [-145,210,-320,465,60,690,820,-1050,760,1040]; // Replay Log sample sessions (demo data)
  function f(n) { return n.toFixed(1); }
  var draw = {
    'maple-bean': function () {
      var max = Math.max.apply(null, weekly), n = weekly.length, gw = (W - 2 * P) / n, bw = gw * 0.62;
      var s = '<line class="grid" x1="' + P + '" x2="' + (W - P) + '" y1="' + (H - P) + '" y2="' + (H - P) + '"/>';
      weekly.forEach(function (v, i) {
        var h = (H - 2 * P - 10) * v / max, x = P + i * gw + (gw - bw) / 2, cls = (i === 0 || i === n - 1) ? 'quiet' : (v === max ? 'find' : 'lead');
        s += '<rect class="grow ' + cls + '" style="animation-delay:' + (i * 35) + 'ms" x="' + f(x) + '" y="' + f(H - P - h) + '" width="' + f(bw) + '" height="' + f(h) + '" rx="2"/>';
      });
      return s;
    },
    'sb-tiling': function () {
      var cols = 8, rows = 4, gap = 6, tw = (W - 2 * P - (cols - 1) * gap) / cols, th = (H - 2 * P - (rows - 1) * gap) / rows;
      var route = [[0,3],[1,3],[2,3],[2,2],[3,2],[4,2],[4,1],[5,1],[6,1],[7,1],[7,0]], stations = {'0,3':'lead','2,2':'lead','5,1':'find','7,0':'lead'}, s = '';
      for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
        var k = c + ',' + r, idx = -1;
        route.forEach(function (p, i) { if (p[0] === c && p[1] === r) idx = i; });
        var cls = stations[k] || (idx >= 0 ? 'lead soft' : 'tint');
        s += '<rect class="' + (idx >= 0 ? 'pop ' : '') + cls + '"' + (idx >= 0 ? ' style="animation-delay:' + (idx * 50) + 'ms"' : '') +
             ' x="' + f(P + c * (tw + gap)) + '" y="' + f(P + r * (th + gap)) + '" width="' + f(tw) + '" height="' + f(th) + '" rx="3"/>';
      }
      return s;
    },
    'mnq-replay-desk': function () {
      var seed = 7, rnd = function () { return (seed = seed * 16807 % 2147483647) / 2147483647; };
      var n = 28, cw = (W - 2 * P) / n, cut = 18, p = 100, bars = [], s = '';
      for (var i = 0; i < n; i++) { var o = p, c = o + (rnd() - .47) * 6; bars.push([o, Math.max(o, c) + rnd() * 3, Math.min(o, c) - rnd() * 3, c]); p = c; }
      var mx = Math.max.apply(null, bars.map(function (b) { return b[1]; })), mn = Math.min.apply(null, bars.map(function (b) { return b[2]; }));
      var y = function (v) { return P + (mx - v) * (H - 2 * P) / (mx - mn); };
      bars.forEach(function (b, i) {
        var x = P + i * cw + cw / 2, up = b[3] >= b[0], seen = i <= cut, kind = seen ? (up ? 'lead' : 'quiet') : 'hollow';
        var top = y(Math.max(b[0], b[3])), bh = Math.max(2, Math.abs(y(b[0]) - y(b[3])));
        s += '<g class="pop" style="animation-delay:' + (i * 22) + 'ms"><line class="wick-' + kind + '" x1="' + f(x) + '" x2="' + f(x) + '" y1="' + f(y(b[1])) + '" y2="' + f(y(b[2])) + '"/>' +
             '<rect class="' + kind + '" x="' + f(x - cw * .32) + '" y="' + f(top) + '" width="' + f(cw * .64) + '" height="' + f(bh) + '" rx="1"/></g>';
      });
      var cx = P + (cut + 1) * cw;
      return s + '<line class="find-line pop" style="animation-delay:650ms" x1="' + f(cx) + '" x2="' + f(cx) + '" y1="' + (P - 6) + '" y2="' + (H - P + 6) + '"/>';
    },
    'replay-log': function () {
      var c = 0, cum = sessions.map(function (v) { return c += v; }), mx = Math.max.apply(null, [0].concat(cum)), mn = Math.min.apply(null, [0].concat(cum)), n = cum.length;
      var x = function (i) { return P + i * (W - 2 * P) / (n - 1); }, y = function (v) { return P + (mx - v) * (H - 2 * P) / (mx - mn); };
      var d = cum.map(function (v, i) { return (i ? 'L' : 'M') + f(x(i)) + ' ' + f(y(v)); }).join(' ');
      var s = '<line class="grid" x1="' + P + '" x2="' + (W - P) + '" y1="' + f(y(0)) + '" y2="' + f(y(0)) + '"/>' +
              '<path class="tint pop" d="' + d + ' L' + f(x(n - 1)) + ' ' + f(y(0)) + ' L' + f(x(0)) + ' ' + f(y(0)) + ' Z"/>' +
              '<path class="lead-line trace" style="--len:700" d="' + d + '"/>';
      cum.forEach(function (v, i) { var broke = sessions[i] <= -1000;
        s += '<circle class="pop ' + (broke ? 'find' : 'lead') + '" style="animation-delay:' + (350 + i * 45) + 'ms" cx="' + f(x(i)) + '" cy="' + f(y(v)) + '" r="' + (broke ? 5.5 : 3.5) + '"/>'; });
      return s;
    }
  };
  var labels = { 'maple-bean': 'Weekly revenue for Maple & Bean, peak week in red', 'sb-tiling': 'S.B. Tiling process route across a tile grid, waiting stage in red',
                 'mnq-replay-desk': 'Candles split by a replay cursor in red', 'replay-log': 'Cumulative P&L of sample sessions, rule-breaking session in red' };
  var els = Array.prototype.slice.call(document.querySelectorAll('[data-mark]'));
  els.forEach(function (el) {
    var k = el.getAttribute('data-mark'); if (!draw[k]) return;
    el.outerHTML = '<svg class="mark-svg draw wait" data-k="' + k + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + labels[k] + '"><rect class="bg" width="' + W + '" height="' + H + '"/>' + draw[k]() + '</svg>';
  });
  var svgs = Array.prototype.slice.call(document.querySelectorAll('.mark-svg.wait'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove('wait'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    svgs.forEach(function (s) { io.observe(s); });
  } else svgs.forEach(function (s) { s.classList.remove('wait'); });
})();
