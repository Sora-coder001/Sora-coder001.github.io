(function () {
  window.__board = true;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  if (!root.classList.contains('js')) return;

  function easeOut(t) { return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); }

  /* Chalk sketches: give each stroke its own length so it can be drawn in */
  var shapes = [];
  document.querySelectorAll('.proj .draw').forEach(function (g) {
    g.querySelectorAll('path, rect, ellipse').forEach(function (el) {
      var len = el.getTotalLength ? el.getTotalLength() : 0;
      if (!len || reduce) return;
      el.style.strokeDasharray = len;
      el.style.strokeDashoffset = len;
      shapes.push(el);
    });
  });
  function drawSketch(g) {
    g.querySelectorAll('path, rect, ellipse').forEach(function (el, i) {
      el.style.transitionDelay = (i * 90) + 'ms';
      el.style.strokeDashoffset = 0;
    });
  }

  /* Count the hero figures up from zero, keeping their final width so nothing shifts */
  function countUp(el, delay) {
    var final = el.getAttribute('data-count');
    var m = final.match(/^([^\d]*)(\d+(?:\.\d+)?)(.*)$/);
    if (!m || reduce) return;
    var target = parseFloat(m[2]);
    el.setAttribute('aria-label', final);
    el.style.display = 'inline-block';
    el.style.minWidth = el.getBoundingClientRect().width + 'px';
    el.textContent = m[1] + '0' + m[3];
    setTimeout(function () {
      var start = null, dur = 1500;
      function step(ts) {
        if (start === null) start = ts;
        var t = Math.min(1, (ts - start) / dur);
        el.textContent = m[1] + Math.round(target * easeOut(t)) + m[3];
        if (t < 1) requestAnimationFrame(step); else el.textContent = final;
      }
      requestAnimationFrame(step);
    }, delay);
  }

  /* Hero: figures count up and their underlines draw as the entrance settles */
  document.querySelectorAll('.result .hl').forEach(function (el, i) {
    var delay = 550 + i * 160;
    countUp(el, delay);
    setTimeout(function () { el.classList.add('is-drawn'); }, delay + 250);
  });

  /* Small reward for attention: hovering a result redraws its underline */
  document.querySelectorAll('.result').forEach(function (r) {
    var hl = r.querySelector('.hl');
    r.addEventListener('mouseenter', function () {
      if (reduce || !hl.classList.contains('is-drawn')) return;
      hl.classList.remove('is-drawn');
      void hl.offsetWidth;
      hl.classList.add('is-drawn');
    });
  });

  /* Stagger list items inside a block */
  document.querySelectorAll('.job__list li').forEach(function (li, i) { li.style.setProperty('--i', i); });

  /* Scroll: reveal blocks, draw chalk lines and underlines once each */
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.reveal').forEach(function (e) { e.classList.add('is-in'); });
    document.querySelectorAll('.hl, .draw').forEach(function (e) { e.classList.add('is-drawn'); });
    shapes.forEach(function (s) { s.style.strokeDashoffset = 0; });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var t = en.target;
        if (t.classList.contains('reveal')) t.classList.add('is-in');
        if (t.classList.contains('hl')) setTimeout(function () { t.classList.add('is-drawn'); }, 350);
        if (t.classList.contains('draw') || t.classList.contains('portrait__frame')) {
          t.classList.add('is-drawn');
          if (t.closest('.proj')) drawSketch(t);
        }
        io.unobserve(t);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });
    document.querySelectorAll('.reveal, .draw').forEach(function (e) { io.observe(e); });
    document.querySelectorAll('.hl').forEach(function (e) { if (!e.closest('.result')) io.observe(e); });
  }

  /* Navigation: a chalk underline follows the section you are reading */
  var nav = document.querySelector('.nav');
  if (nav) {
    var ns = 'http://www.w3.org/2000/svg';
    var ink = document.createElementNS(ns, 'svg');
    ink.setAttribute('class', 'nav__ink');
    ink.setAttribute('viewBox', '0 0 100 8');
    ink.setAttribute('preserveAspectRatio', 'none');
    ink.setAttribute('aria-hidden', 'true');
    var p = document.createElementNS(ns, 'path');
    p.setAttribute('d', 'M2 5C30 2 60 7 98 3');
    p.setAttribute('vector-effect', 'non-scaling-stroke');
    ink.appendChild(p);
    nav.parentNode.appendChild(ink);
    var links = Array.prototype.slice.call(nav.querySelectorAll('a'));
    function mark(id) {
      var a = null;
      links.forEach(function (l) {
        var on = l.getAttribute('href') === '#' + id;
        l.classList.toggle('is-active', on);
        if (on) { l.setAttribute('aria-current', 'true'); a = l; } else l.removeAttribute('aria-current');
      });
      if (!a) { ink.style.opacity = 0; return; }
      var box = nav.parentNode.getBoundingClientRect(), r = a.getBoundingClientRect();
      ink.style.width = r.width + 'px';
      ink.style.top = (r.bottom - box.top - 6) + 'px';
      ink.style.bottom = 'auto';
      ink.style.transform = 'translateX(' + (r.left - box.left) + 'px)';
      ink.style.opacity = 1;
    }
    var secIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) mark(en.target.id); });
    }, { rootMargin: '-40% 0px -55% 0px' });
    links.forEach(function (l) {
      var s = document.querySelector(l.getAttribute('href'));
      if (s) secIo.observe(s);
    });
    var hero = document.getElementById('top');
    if (hero) secIo.observe(hero);
    window.addEventListener('resize', function () {
      var cur = nav.querySelector('a.is-active');
      if (cur) mark(cur.getAttribute('href').slice(1));
    });
  }
})();
