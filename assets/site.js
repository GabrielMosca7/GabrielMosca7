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

/* Magnetic pull for the See how this works label and arrow (draft) */
(function(){
  var c=document.querySelector('.see-how');
  if(!c||!window.matchMedia('(hover:hover)').matches||window.matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var l=c.querySelector('.see-how-label');
  c.addEventListener('mousemove',function(e){
    var r=l.getBoundingClientRect(),x=e.clientX-(r.left+r.width/2),y=e.clientY-(r.top+r.height/2);
    c.style.setProperty('--mx',Math.round(x*.12)+'px');
    c.style.setProperty('--my',Math.round(y*.3)+'px');
  });
  c.addEventListener('mouseleave',function(){c.style.removeProperty('--mx');c.style.removeProperty('--my');});
})();

/* Portrait-mode focus for project images (draft) */
(function(){
  if(!window.matchMedia('(hover:hover)').matches)return;
  var blurred=[],active=null;
  var vg=document.createElement('div');vg.className='fx-vignette';vg.setAttribute('aria-hidden','true');document.body.appendChild(vg);
  function place(){
    if(!active)return;var r=active.getBoundingClientRect();
    vg.style.setProperty('--x',Math.round(r.left+r.width/2)+'px');vg.style.setProperty('--y',Math.round(r.top+r.height/2)+'px');
    vg.style.setProperty('--rx',Math.round(r.width*.72)+'px');vg.style.setProperty('--ry',Math.round(r.height*.72)+'px');
  }
  window.addEventListener('scroll',place,{passive:true});
  function off(){blurred.forEach(function(e){e.classList.remove('fx-blur')});blurred=[];vg.classList.remove('on');if(active){active.classList.remove('fx-on');active=null;}}
  function on(t){
    off();active=t;t.classList.add('fx-on');place();vg.classList.add('on');
    var n=t;
    while(n&&n!==document.body){
      var p=n.parentElement;if(!p)break;
      Array.prototype.forEach.call(p.children,function(c){
        if(c!==n&&c.tagName!=='SCRIPT'&&c.tagName!=='STYLE'&&c.tagName!=='LINK'){c.classList.add('fx-blur');blurred.push(c);}
      });
      n=p;
    }
  }
  document.querySelectorAll('.case-shot,.frame,.shot').forEach(function(t){
    var timer;
    t.addEventListener('mouseenter',function(){clearTimeout(timer);timer=setTimeout(function(){on(t)},90)});
    t.addEventListener('mouseleave',function(){clearTimeout(timer);off();t.classList.remove('fx-drag');t.style.removeProperty('--tx');t.style.removeProperty('--ty');t._tx=0;t._ty=0;});
    if(!window.matchMedia('(prefers-reduced-motion:reduce)').matches){
      t._tx=0;t._ty=0;
      t.addEventListener('mousemove',function(e){
        var r=t.getBoundingClientRect(),cx=r.left+r.width/2-t._tx,cy=r.top+r.height/2-t._ty;
        var nx=Math.max(-1,Math.min(1,(e.clientX-cx)/(r.width/2))),ny=Math.max(-1,Math.min(1,(e.clientY-cy)/(r.height/2)));
        t._tx=Math.round(nx*10);t._ty=Math.round(ny*8);
        t.classList.add('fx-drag');t.style.setProperty('--tx',t._tx+'px');t.style.setProperty('--ty',t._ty+'px');
      });
    }
  });
})();

/* Gentle magnetic drift for the headshot row (draft) */
(function(){
  var w=document.querySelector('.who');
  if(!w||!window.matchMedia('(hover:hover)').matches||window.matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var tx=0,ty=0;
  w.addEventListener('mousemove',function(e){
    var r=w.getBoundingClientRect(),cx=r.left+r.width/2-tx,cy=r.top+r.height/2-ty;
    var nx=Math.max(-1,Math.min(1,(e.clientX-cx)/(r.width/2))),ny=Math.max(-1,Math.min(1,(e.clientY-cy)/(r.height/2)));
    tx=Math.round(nx*6);ty=Math.round(ny*4);
    w.classList.add('fx-drag');w.style.setProperty('--tx',tx+'px');w.style.setProperty('--ty',ty+'px');w.style.setProperty('--sc','1.03');
  });
  w.addEventListener('mouseleave',function(){tx=0;ty=0;w.classList.remove('fx-drag');['--tx','--ty','--sc'].forEach(function(k){w.style.removeProperty(k)});});
})();
