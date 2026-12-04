/* Gabriel Mosca portfolio — shared behaviour. No dependencies. */

/* ---- Edit these when you have them. Empty values stay hidden on the page. ---- */
window.SITE_LINKS = {
  linkedin: '',            // e.g. 'https://www.linkedin.com/in/your-handle'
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
