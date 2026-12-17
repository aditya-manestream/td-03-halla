/* TD-03 Halla Studio (teardown remix): motion.
   GSAP 3.13 + ScrollTrigger, Lenis smooth scroll, Matter.js 0.20 for the falling service tags. All free.
   Anything that hides content before animating is set here in JS, so the page still reads if scripts fail. */
(function () {
  'use strict';

  var doc = document.documentElement;
  var body = document.body;
  var hasGsap = typeof window.gsap !== 'undefined';
  var hasMatter = typeof window.Matter !== 'undefined';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var isMobile = function () { return window.innerWidth <= 760; };
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Image and video slots: drop files into images/ and they show ---------- */
  $$('.ph[data-img]').forEach(function (el) {
    var src = 'images/' + el.getAttribute('data-img') + '.jpg';
    var img = new Image();
    img.onload = function () { el.style.backgroundImage = 'url("' + src + '")'; el.classList.add('has-img'); };
    img.src = src;
  });
  $$('[data-video]').forEach(function (el) {
    var v = document.createElement('video');
    v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'metadata';
    v.addEventListener('loadeddata', function () { el.appendChild(v); el.classList.add('has-img'); el.dataset.ready = '1'; });
    v.src = 'images/' + el.getAttribute('data-video') + '.mp4';
  });
  var playBtn = $('.reel-play');
  if (playBtn) playBtn.addEventListener('click', function () {
    var v = $('.reel-media video');
    if (!v) { playBtn.textContent = 'No video yet'; setTimeout(function () { playBtn.textContent = 'Play'; }, 1400); return; }
    if (v.paused) { v.play(); playBtn.textContent = 'Pause'; } else { v.pause(); playBtn.textContent = 'Play'; }
  });

  /* ---------- Loader: once per session, max 3 s, Skip, none under reduced motion ---------- */
  var loader = $('.loader');
  var seen = false;
  try { seen = sessionStorage.getItem('gf-intro') === '1'; sessionStorage.setItem('gf-intro', '1'); } catch (e) {}
  function removeLoader() { if (loader && loader.parentNode) loader.parentNode.removeChild(loader); loader = null; }
  if (seen || reduce || !hasGsap) removeLoader();

  /* ---------- Header state ---------- */
  function onScrollState() { body.classList.toggle('is-scrolled', window.scrollY > 60); }
  window.addEventListener('scroll', onScrollState, { passive: true });
  onScrollState();

  /* Mascot square: three drawn frames on a loop (the original is an animated sprite) */
  var frames = $$('.mascot-frame');
  var fi = 0;
  if (frames.length) {
    frames[0].classList.add('on');
    if (!reduce) setInterval(function () { frames[fi].classList.remove('on'); fi = (fi + 1) % frames.length; frames[fi].classList.add('on'); }, 650);
  }

  /* Services dropdown on click (hover works in CSS) */
  var subBtn = $('.sub-btn');
  if (subBtn) subBtn.addEventListener('click', function () {
    var li = subBtn.parentNode; var open = !li.classList.contains('open');
    li.classList.toggle('open', open); subBtn.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', function (e) {
    var li = $('.has-sub.open'); if (li && !li.contains(e.target)) { li.classList.remove('open'); subBtn.setAttribute('aria-expanded', 'false'); }
  });

  /* Mobile menu */
  var lenis = null;
  var mt = $('.menu-toggle'), mnav = $('#mnav');
  function setMenu(open) {
    body.classList.toggle('menu-open', open);
    mt.setAttribute('aria-expanded', String(open));
    mt.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mnav.setAttribute('aria-hidden', String(!open));
    if (lenis) { open ? lenis.stop() : lenis.start(); }
  }
  if (mt) mt.addEventListener('click', function () { setMenu(!body.classList.contains('menu-open')); });
  $$('#mnav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && body.classList.contains('menu-open')) setMenu(false); });

  /* Rotating word in the intro line: the old word is erased letter by letter, then the next one is typed in */
  var rotBox = $('.rot');
  var rotWords = ['D2C', 'Fintech', 'SaaS', 'Food', 'Healthtech', 'Bharat-first', 'B2B'];
  if (rotBox && !reduce) {
    rotBox.innerHTML = '<span class="rot-t">' + rotWords[0] + '</span>';
    rotBox.classList.add('is-typed');
    var rotT = rotBox.firstChild, ri = 0;
    var step = function (txt, target, done) {
      if (txt === target) { done(); return; }
      var next = target.indexOf(txt) === 0 ? target.slice(0, txt.length + 1) : txt.slice(0, -1);
      rotT.textContent = next;
      setTimeout(function () { step(next, target, done); }, target.indexOf(txt) === 0 ? 55 : 32);
    };
    var cycle = function () {
      ri = (ri + 1) % rotWords.length;
      step(rotT.textContent, '', function () { step('', rotWords[ri], function () { setTimeout(cycle, 2100); }); });
    };
    setTimeout(cycle, 2100);
  }

  /* Duplicate the results set so the marquee loops with no gap */
  var set = $('.stats-set');
  if (set) { var c = set.cloneNode(true); c.setAttribute('aria-hidden', 'true'); set.parentNode.appendChild(c); }

  /* Back to top */
  $$('.to-top, .mascot, .foot-mark').forEach(function (b) {
    b.addEventListener('click', function (e) { e.preventDefault(); if (lenis) lenis.scrollTo(0, { duration: 1.6 }); else window.scrollTo({ top: 0, behavior: 'smooth' }); });
  });

  /* ---------- Custom cursor over cards ---------- */
  var cursor = $('.cursor');
  $$('.q').forEach(function (q) { q.setAttribute('data-cursor', ''); });
  var mx = -200, my = -200, cx = -200, cy = -200, cs = 0.4;
  if (finePointer && cursor) {
    window.addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; }, { passive: true });
    $$('[data-cursor]').forEach(function (el) {
      el.addEventListener('mouseenter', function () { cursor.classList.add('on'); });
      el.addEventListener('mouseleave', function () { cursor.classList.remove('on'); });
    });
  }

  /* ---------- Recent clients: tilted image follows the pointer ---------- */
  var follow = $('.follow'), followImg = $('.follow-img'), followCat = $('.follow-cat');
  var fx = 0, fy = 0, fvx = 0, folOn = false;
  var phList = ['ph-sun', 'ph-cyan', 'ph-green', 'ph-wine', 'ph-teal', 'ph-glass', 'ph-dusk', 'ph-mint'];
  if (finePointer && follow) {
    $$('.client-list li').forEach(function (li, i) {
      li.addEventListener('mouseenter', function () {
        followImg.className = 'ph follow-img ' + phList[i % phList.length];
        followImg.style.backgroundImage = '';
        var slug = li.textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        var img = new Image(); img.onload = function () { followImg.style.backgroundImage = 'url("' + img.src + '")'; followImg.classList.add('has-img'); };
        img.src = 'images/client-' + slug + '.jpg';
        followCat.textContent = li.getAttribute('data-cat');
        if (!folOn) { fx = mx; fy = my; }
        folOn = true; follow.classList.add('on');
      });
    });
    $('.client-list').addEventListener('mouseleave', function () { folOn = false; follow.classList.remove('on'); });
  }

  /* One rAF for the cursor and the follower */
  function pointerLoop() {
    cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2;
    if (cursor) { cs += ((cursor.classList.contains('on') ? 1 : 0.4) - cs) * 0.15; cursor.style.transform = 'translate(' + cx + 'px,' + cy + 'px) scale(' + cs.toFixed(3) + ')'; }
    if (follow && folOn) {
      var nx = fx + (mx - fx) * 0.14; fvx = nx - fx; fx = nx; fy += (my - fy) * 0.14;
      var rotz = Math.max(-14, Math.min(14, fvx * 0.9)) - 3;
      follow.style.transform = 'translate(' + (fx - 86) + 'px,' + (fy - 96) + 'px) rotate(' + rotz + 'deg)';
    }
    requestAnimationFrame(pointerLoop);
  }
  if (finePointer) requestAnimationFrame(pointerLoop);

  /* ---------- Services: falling tag pills (Matter.js) ---------- */
  function Pills(svc) {
    this.svc = svc; this.layer = $('.svc-pills', svc); this.word = $('.svc-word', svc);
    this.tags = (svc.getAttribute('data-tags') || '').split('|');
    this.running = false; this.engine = null; this.items = [];
  }
  Pills.prototype.start = function () {
    if (this.running) return;
    var self = this, M = window.Matter;
    this.running = true;
    this.layer.innerHTML = '';
    var L = this.layer.getBoundingClientRect(), W = this.word.getBoundingClientRect();
    var fs = parseFloat(getComputedStyle(this.word).fontSize);
    var floorY = (W.bottom - L.top) - fs * 0.16;
    var left = W.left - L.left, right = W.right - L.left;
    if (!hasMatter || reduce) { // no physics: lay the tags in a row on the word
      var x = left;
      this.tags.forEach(function (t) {
        var p = document.createElement('span'); p.className = 'tag-pill'; p.textContent = t; self.layer.appendChild(p);
        var w = p.offsetWidth, h = p.offsetHeight;
        if (x + w > right) x = left;
        p.style.transform = 'translate(' + x + 'px,' + (floorY - h) + 'px)'; x += w + 6;
      });
      return;
    }
    var engine = M.Engine.create(); engine.gravity.y = 1.1; this.engine = engine;
    var ground = M.Bodies.rectangle((left + right) / 2, floorY + 30, (right - left) + 120, 60, { isStatic: true });
    var wallL = M.Bodies.rectangle(left - 90, floorY - 400, 40, 900, { isStatic: true });
    var wallR = M.Bodies.rectangle(right + 90, floorY - 400, 40, 900, { isStatic: true });
    M.Composite.add(engine.world, [ground, wallL, wallR]);
    this.items = this.tags.map(function (t, i) {
      var p = document.createElement('span'); p.className = 'tag-pill'; p.textContent = t; self.layer.appendChild(p);
      var w = p.offsetWidth, h = p.offsetHeight;
      var bx = left + 40 + Math.random() * Math.max(40, right - left - 80);
      var b = M.Bodies.rectangle(bx, -40 - i * 46, w, h, { chamfer: { radius: Math.max(1, h / 2 - 1) }, restitution: 0.25, friction: 0.4, frictionAir: 0.012, angle: (Math.random() - 0.5) * 1.2 });
      M.Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.08);
      M.Composite.add(engine.world, b);
      return { el: p, b: b, w: w, h: h };
    });
    var last = performance.now();
    (function step(now) {
      if (!self.running) return;
      var dt = Math.min(32, now - last); last = now;
      M.Engine.update(engine, dt);
      for (var i = 0; i < self.items.length; i++) {
        var it = self.items[i], pos = it.b.position;
        it.el.style.transform = 'translate(' + (pos.x - it.w / 2) + 'px,' + (pos.y - it.h / 2) + 'px) rotate(' + it.b.angle + 'rad)';
      }
      requestAnimationFrame(step);
    })(last);
  };
  Pills.prototype.stop = function () {
    this.running = false;
    var layer = this.layer;
    if (this.engine && window.Matter) { window.Matter.Engine.clear(this.engine); this.engine = null; }
    $$('.tag-pill', layer).forEach(function (p) { p.style.transition = 'opacity .25s'; p.style.opacity = '0'; });
    setTimeout(function () { if (!layer.parentNode.classList.contains('on')) layer.innerHTML = ''; }, 260);
  };
  $$('.svc').forEach(function (svc) {
    var pills = new Pills(svc);
    function on() { $$('.svc.on').forEach(function (o) { if (o !== svc) o.dispatchEvent(new Event('svc-off')); }); svc.classList.add('on'); pills.start(); }
    function off() { svc.classList.remove('on'); pills.stop(); }
    svc.addEventListener('svc-off', off);
    if (finePointer) { svc.addEventListener('mouseenter', on); svc.addEventListener('mouseleave', off); }
    else svc.addEventListener('click', function (e) { if (e.target.closest('.svc-more')) return; svc.classList.contains('on') ? off() : on(); });
    svc.addEventListener('focus', on); svc.addEventListener('blur', function (e) { if (!svc.contains(e.relatedTarget)) off(); });
  });

  /* ---------- News bubbles drift sideways on a wave ---------- */
  var bubbles = $$('.bubble'), bubWrap = $('.bubbles'), bubVisible = false, bubT = 0;
  function layoutBubbles(dt) {
    if (isMobile()) return;
    var W = bubWrap.clientWidth || 1200, n = bubbles.length, gap = 430, total = n * gap;
    bubT += (reduce ? 0 : dt * 0.028);
    bubbles.forEach(function (b, i) {
      var x = ((i * gap + bubT) % total + total) % total - gap;
      var y = 150 + Math.sin((x / W) * Math.PI * 2 + i * 1.7) * 120 + (i % 2 ? 40 : -20);
      b.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    });
  }
  if (bubWrap) {
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { bubVisible = es[0].isIntersecting; }, { rootMargin: '100px' }).observe(bubWrap);
    else bubVisible = true;
    var lastB = performance.now();
    layoutBubbles(0);
    (function bubLoop(now) { var dt = now - lastB; lastB = now; if (bubVisible) layoutBubbles(Math.min(dt, 50)); requestAnimationFrame(bubLoop); })(lastB);
  }

  /* ---------- Wireframe globes in the footer ---------- */
  /* Halla globes drift through rani pink, marigold, peacock and indigo; each pair is [edge, middle] */
  var globePal = [['#ff2e88', '#ffb81c'], ['#ff7a1a', '#ffd23f'], ['#0fa3a3', '#36d1c4'], ['#4f46e5', '#ff2e88']];
  function hexRgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function mix(a, b, k) { var x = hexRgb(a), y = hexRgb(b); return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(x[i] + (y[i] - x[i]) * k); }).join(',') + ')'; }
  function globeColour(t) {
    var per = 4200, n = globePal.length, f = (t / per) % n, i = Math.floor(f), k = f - i;
    k = k < 0.7 ? 0 : (k - 0.7) / 0.3; k = k * k * (3 - 2 * k);
    var a = globePal[i], b = globePal[(i + 1) % n];
    return [mix(a[0], b[0], k), mix(a[1], b[1], k)];
  }
  function Globe(canvas, flip) { this.c = canvas; this.ctx = canvas.getContext('2d'); this.flip = flip; this.resize(); }
  Globe.prototype.resize = function () {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.W = this.c.clientWidth; this.H = this.c.clientHeight;
    this.c.width = this.W * dpr; this.c.height = this.H * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  Globe.prototype.draw = function (t) {
    // Sphere centred below the canvas so only its top cap shows; the top globe is the same drawing flipped.
    var ctx = this.ctx, W = this.W, H = this.H;
    ctx.clearRect(0, 0, W, H);
    var R = W * 0.55, cx = W / 2, cy = H + R * 0.42;
    var tilt = 28 * Math.PI / 180, ca = Math.cos(tilt), sa = Math.sin(tilt), spin = t * 0.00005;
    ctx.save();
    if (this.flip) { ctx.translate(0, H); ctx.scale(1, -1); }
    var g = ctx.createLinearGradient(0, 0, W, 0), col = globeColour(t);
    g.addColorStop(0, col[0]); g.addColorStop(0.5, col[1]); g.addColorStop(1, col[0]);
    ctx.strokeStyle = g; ctx.lineWidth = 1.3; ctx.globalAlpha = 0.85;
    function proj(lat, lon) {
      var x = R * Math.cos(lat) * Math.sin(lon), y = R * Math.sin(lat), z = R * Math.cos(lat) * Math.cos(lon);
      return [cx + x, cy - (y * ca - z * sa), y * sa + z * ca];
    }
    function line(fn, steps) {
      ctx.beginPath(); var pen = false;
      for (var s = 0; s <= steps; s++) {
        var p = fn(s / steps);
        if (p[2] < 0) { pen = false; continue; }
        if (!pen) { ctx.moveTo(p[0], p[1]); pen = true; } else ctx.lineTo(p[0], p[1]);
      }
      ctx.stroke();
    }
    var i;
    for (i = 0; i <= 80; i += 10) { (function (lat) { line(function (u) { return proj(lat, u * Math.PI * 2); }, 140); })(i * Math.PI / 180); }
    for (i = 0; i < 24; i++) { (function (lon) { line(function (u) { return proj(u * Math.PI / 2, lon); }, 40); })(i * Math.PI / 12 + spin); }
    ctx.restore();
  };
  var globes = $$('.globe').map(function (c) { return new Globe(c, c.classList.contains('globe-bottom')); });
  var globeVisible = false;
  if (globes.length) {
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) globeVisible = true; }); }, {}).observe($('.foot'));
    window.addEventListener('resize', function () { globes.forEach(function (g) { g.resize(); g.draw(performance.now()); }); });
    globes.forEach(function (g) { g.draw(0); });
    (function gl(now) { if (globeVisible && !reduce) globes.forEach(function (g) { g.draw(now); }); requestAnimationFrame(gl); })(0);
  }

  /* ---------- Quote card tilts ---------- */
  var tilts = [-4, 3, -2, 5, -5, 2, -3, 4, -1, 3];
  $$('.q').forEach(function (q, i) { q.style.setProperty('--r', tilts[i % tilts.length] + 'deg'); });

  /* ================= GSAP from here ================= */
  if (!hasGsap) { removeLoader(); return; }
  gsap.registerPlugin(ScrollTrigger);

  if (!reduce && typeof window.Lenis !== 'undefined') {
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href'); if (id.length < 2) return;
        var el = $(id); if (!el) return; e.preventDefault(); lenis.scrollTo(el, { offset: -20 });
      });
    });
  }

  /* Wrap each heading line in a mask so it can rise into place */
  $$('.big-h .ln, .clients-h .ln').forEach(function (ln) {
    var inner = document.createElement('span'); inner.className = 'ln-in'; inner.style.display = 'inline-block';
    while (ln.firstChild) inner.appendChild(ln.firstChild);
    ln.appendChild(inner); ln.style.overflow = 'hidden'; ln.style.paddingBottom = '.08em'; ln.style.marginBottom = '-.08em';
  });

  /* Hero intro */
  function heroIn() {
    if (reduce) return;
    gsap.from('.hero-h1 .w', { yPercent: 60, autoAlpha: 0, duration: 1.1, stagger: 0.045, ease: 'expo.out' });
    gsap.from('.hero-sub > *', { y: 16, autoAlpha: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', delay: 0.35 });
    gsap.from('.hero-cta', { y: 16, autoAlpha: 0, duration: 0.8, ease: 'power3.out', delay: 0.5 });
    gsap.from('.wordmark, .nav li, .hdr-right > *', { y: -14, autoAlpha: 0, duration: 0.8, stagger: 0.04, ease: 'power3.out', delay: 0.2, clearProps: 'transform,opacity,visibility' });
    gsap.from('.reel-intro > *, .reel-card', { y: 30, autoAlpha: 0, duration: 1, stagger: 0.08, ease: 'expo.out', delay: 0.5, clearProps: 'opacity,visibility' });
  }

  if (loader) {
    var skip = $('.loader-skip');
    var tl = gsap.timeline({ onComplete: removeLoader });
    var done = false;
    function finish() { if (done) return; done = true; tl.kill(); gsap.to(loader, { autoAlpha: 0, duration: 0.35, onComplete: removeLoader }); heroIn(); }
    tl.from('.loader-line', { scaleX: 0, duration: 0.9, ease: 'expo.inOut' })
      .from('.lw-a', { x: 40, autoAlpha: 0, duration: 0.7, ease: 'expo.out' }, 0.15)
      .from('.lw-b', { x: -40, autoAlpha: 0, duration: 0.7, ease: 'expo.out' }, 0.15)
      .from('.loader-say span', { yPercent: 100, autoAlpha: 0, duration: 0.8, stagger: 0.12, ease: 'expo.out' }, 0.45)
      .to('.loader-say span', { yPercent: -40, autoAlpha: 0, duration: 0.5, stagger: 0.06, ease: 'power3.in' }, 1.9)
      .to('.loader-row', { autoAlpha: 0, duration: 0.4 }, 1.95)
      .to(loader, { autoAlpha: 0, duration: 0.4 }, 2.4)
      .add(function () { if (!done) { done = true; heroIn(); } }, 2.3);
    skip.addEventListener('click', finish);
    setTimeout(function () { if (loader) finish(); }, 3400); // failsafe
  } else {
    heroIn();
  }

  var mm = gsap.matchMedia();

  mm.add('(min-width: 761px)', function () {
    /* Showreel grows from the small card to full width, the intro text steps aside */
    var card = $('.reel-card'), stage = $('.reel-stage');
    var full = function () { var pad = parseFloat(getComputedStyle(doc).getPropertyValue('--pad')) || 44; return stage.clientWidth - pad * 2; };
    gsap.set(card, { width: function () { return full() * 0.34; }, height: function () { return full() * 0.34 * 0.66; } });
    var grow = gsap.timeline({ scrollTrigger: { trigger: '.reel', start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true } });
    grow.to(card, { width: function () { return full(); }, height: function () { return window.innerHeight - 64; }, ease: 'none', duration: 1 }, 0)
        .to('.reel-intro', { autoAlpha: 0, y: -60, ease: 'none', duration: 0.45 }, 0)
        .to(card, { duration: 0.25 });

    /* Work columns move at different speeds */
    $$('.work-col').forEach(function (col) {
      var sp = parseFloat(col.getAttribute('data-speed')) || 0; if (!sp) return;
      gsap.fromTo(col, { y: -sp }, { y: sp, ease: 'none', scrollTrigger: { trigger: '.work-grid', start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    /* Quote rows slide in opposite directions */
    $$('.q-row').forEach(function (row) {
      var dir = parseFloat(row.getAttribute('data-dir')) || 1;
      gsap.fromTo(row, { x: dir > 0 ? -260 : 0 }, { x: dir > 0 ? 0 : -260, ease: 'none', scrollTrigger: { trigger: '.quotes', start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  });

  if (!reduce) {
    /* Heading lines rise */
    $$('.big-h, .clients-h').forEach(function (h) {
      gsap.from($$('.ln-in', h), { yPercent: 105, duration: 1.1, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 85%' } });
    });
    gsap.from('.grin-h', { y: 50, autoAlpha: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.grin', start: 'top 75%' } });
    gsap.from('.craft-p, .sq-c', { y: 30, autoAlpha: 0, duration: 1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '.craft-p', start: 'top 88%' } });
    gsap.from('.case', { y: 60, autoAlpha: 0, duration: 1.1, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: '.work-grid', start: 'top 85%' } });
    gsap.from('.svc', { yPercent: 40, autoAlpha: 0, duration: 1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '.svc-list', start: 'top 85%' } });
    gsap.from('.client-list li', { autoAlpha: 0, duration: 0.6, stagger: 0.015, ease: 'power2.out', scrollTrigger: { trigger: '.client-list', start: 'top 85%' } });
    gsap.from('.q', { y: 80, autoAlpha: 0, duration: 1, stagger: 0.05, ease: 'expo.out', scrollTrigger: { trigger: '.q-rows', start: 'top 85%' } });
    gsap.from('.foot-cta > *', { y: 30, autoAlpha: 0, duration: 1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '.foot-cta', start: 'top 85%' } });
    gsap.from('.foot-mark', { yPercent: 40, autoAlpha: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.foot-row', start: 'top 92%' } });

    /* Grin outline draws in */
    $$('.gf').forEach(function (p) {
      var len = p.getTotalLength ? p.getTotalLength() : 1200;
      gsap.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: '.grin', start: 'top 70%' } });
    });
  }

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
