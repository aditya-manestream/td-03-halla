/* TD-03 Halla Studio: the fire-breathing mascot that follows the pointer over the hero heading.
   Same motion as the study build, repainted in Halla's festival colours. It swaps colour schemes every so often,
   opens its jaw and breathes fire, and the fire lights up the heading around it. Click to make it breathe on demand. */
(function () {
  'use strict';
  var h1 = document.querySelector('.hero-h1');
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!h1 || !fine || typeof window.gsap === 'undefined') return;
  var gsap = window.gsap;

  var NS = 'http://www.w3.org/2000/svg';
  var wrap = document.createElement('div');
  wrap.className = 'uni';
  wrap.setAttribute('aria-hidden', 'true');
  wrap.innerHTML =
    '<svg viewBox="0 0 210 140" width="210" height="140">' +
      '<g transform="translate(108 74)"><g class="uni-fire">' +
        '<path class="f1" d="M0 0C12-14 30-20 52-12C46-6 60-4 74-10C66 0 84 2 96-2C84 10 92 18 80 24C66 20 56 28 42 22C30 20 18 16 8 10Z"/>' +
        '<path class="f2" d="M0 0C10-8 24-12 40-6C36-2 48 0 58-4C52 4 64 8 70 6C60 14 50 16 40 14C28 14 14 10 4 6Z"/>' +
        '<path class="f3" d="M0 0C8-4 18-6 28-2C26 2 34 4 40 2C34 8 26 10 18 8C10 8 4 4 0 2Z"/>' +
        '<g class="embers"></g>' +
      '</g></g>' +
      '<g class="uni-head">' +
        /* mane, back strands */
        '<path class="mane-base" d="M60 24C42 22 30 38 24 54C18 70 18 86 24 102L50 100C46 82 50 60 64 34Z"/>' +
        '<g class="mane" fill="none" stroke-linecap="round" stroke-width="7">' +
          '<path class="m0" d="M58 26C44 30 42 44 36 52C30 60 34 70 28 80C24 88 28 96 30 104"/>' +
          '<path class="m1" d="M62 28C50 34 50 46 44 54C38 62 42 72 36 82C33 90 36 98 38 104"/>' +
          '<path class="m2" d="M54 24C38 26 34 40 28 48C22 56 26 66 20 76C16 84 20 92 22 98"/>' +
          '<path class="m3" d="M66 30C56 38 56 50 52 58C48 66 50 76 46 86C44 92 46 98 48 102"/>' +
          '<path class="m4" d="M50 22C34 20 28 32 22 40C16 48 18 58 12 66C8 74 12 82 14 88"/>' +
        '</g>' +
        /* collar */
        '<path class="scarf" d="M28 106C34 92 54 88 72 90C90 92 102 98 104 112C92 128 46 130 28 118Z"/>' +
        '<circle class="medal" cx="64" cy="114" r="7.5"/>' +
        '<path class="medal-star" d="M64 109.5l1.4 3 3.2.3-2.4 2.1.7 3.1-2.9-1.6-2.9 1.6.7-3.1-2.4-2.1 3.2-.3z"/>' +
        /* neck + head */
        '<path class="skin" d="M46 98C42 82 46 66 54 56L80 60C78 74 80 86 88 96C74 102 58 102 46 98Z"/>' +
        '<path class="hatch" d="M54 70l6 4M52 78l8 4M52 86l8 4M56 94l6 2"/>' +
        '<g class="jaw"><path class="skin" d="M76 64C82 74 90 80 102 81C108 81 111 77 107 74L88 70Z"/><path class="line" d="M88 76c5 2 10 3 14 3"/></g>' +
        '<path class="skin" d="M54 40C60 30 74 28 84 34C94 40 104 50 112 60C117 66 115 73 107 74L90 73C82 73 77 70 73 66C66 70 58 70 52 64C46 56 48 46 54 40Z"/>' +
        '<path class="inner" d="M90 73c6 0 12 0 17 1"/>' +
        '<path class="skin" d="M66 34L67 11L80 31Z"/><path class="ear-in" d="M68 31L68.5 18L76 30Z"/>' +
        '<path class="horn" d="M70 31L106 3L81 35Z"/>' +
        '<path class="horn-stripe" d="M76 30l5 3M83 25l4 3M90 19l4 3M97 13l3 2"/>' +
        '<path class="brow" d="M74 42l13 4"/><ellipse class="eye" cx="81" cy="47.5" rx="3.6" ry="2.4"/><circle class="pupil" cx="82" cy="47.5" r="1.2"/>' +
        '<path class="line" d="M103 61c2-2 5-2 6 1"/><path class="line" d="M60 48c2 6 2 12 0 16"/>' +
        /* forelock over the brow */
        '<path class="m1 fore" d="M60 30C64 26 70 28 70 36"/>' +
      '</g>' +
    '</svg>';
  document.body.appendChild(wrap);

  /* the glow that the fire throws over the heading */
  h1.classList.add('uni-zone');
  var glow = document.createElement('span');
  glow.className = 'uni-glow';
  glow.setAttribute('aria-hidden', 'true');
  h1.appendChild(glow);

  var svg = wrap.querySelector('svg');
  var fire = wrap.querySelector('.uni-fire');
  var jaw = wrap.querySelector('.jaw');
  var embersG = wrap.querySelector('.embers');

  /* colour schemes: skin, mane colours, horn, scarf, medal */
  var schemes = [
    { skin: '#9fd8d0', mane: ['#0b6e8a', '#0fa3a3', '#1d4fb8', '#36d1c4', '#0b6e8a'], horn: '#ffb81c', scarf: '#1f2a6b', medal: '#ffb81c' },
    { skin: '#f7dcae', mane: ['#ff7a1a', '#ffb81c', '#ff5a1f', '#ffd23f', '#ff7a1a'], horn: '#e0611a', scarf: '#1f2a6b', medal: '#ff2e88' },
    { skin: '#f3ece0', mane: ['#ff2e88', '#ffb81c', '#0fa3a3', '#4f46e5', '#ff7a1a'], horn: 'url(#uniRainbow)', scarf: '#1f2a6b', medal: 'url(#uniRainbow)' },
    { skin: '#f6c9d8', mane: ['#d41b72', '#ff2e88', '#a5125a', '#ff6fae', '#d41b72'], horn: '#ffb81c', scarf: '#1f2a6b', medal: '#ffb81c' }
  ];
  var defs = document.createElementNS(NS, 'defs');
  defs.innerHTML = '<linearGradient id="uniRainbow" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#4f46e5"/><stop offset=".25" stop-color="#0fa3a3"/><stop offset=".5" stop-color="#ffb81c"/><stop offset=".75" stop-color="#ff7a1a"/><stop offset="1" stop-color="#ff2e88"/></linearGradient>';
  svg.insertBefore(defs, svg.firstChild);

  var si = 0;
  function paint(i) {
    var s = schemes[i];
    wrap.style.setProperty('--skin', s.skin);
    wrap.style.setProperty('--horn', s.horn);
    wrap.style.setProperty('--scarf', s.scarf);
    wrap.style.setProperty('--medal', s.medal);
    for (var k = 0; k < 5; k++) wrap.style.setProperty('--m' + k, s.mane[k]);
  }
  paint(0);

  /* embers pool */
  var embers = [];
  for (var e = 0; e < 12; e++) {
    var c = document.createElementNS(NS, 'circle');
    c.setAttribute('r', (1 + Math.random() * 1.8).toFixed(1));
    c.setAttribute('class', 'ember');
    embersG.appendChild(c);
    embers.push(c);
  }

  /* pointer follow */
  var mx = 0, my = 0, x = 0, y = 0, vx = 0, on = false, shown = 0;
  h1.addEventListener('mouseenter', function (ev) { if (!on) { x = mx = ev.clientX; y = my = ev.clientY; } on = true; wrap.classList.add('on'); });
  h1.addEventListener('mouseleave', function () { on = false; wrap.classList.remove('on'); });
  window.addEventListener('mousemove', function (ev) { mx = ev.clientX; my = ev.clientY; }, { passive: true });

  function frame() {
    var nx = x + (mx - x) * 0.22; vx = nx - x; x = nx; y += (my - y) * 0.22;
    shown += ((on ? 1 : 0) - shown) * 0.2;
    var tilt = Math.max(-12, Math.min(12, vx * 0.8));
    /* head centre sits on the pointer: the head is the left 120 px of the 210 px box */
    wrap.style.transform = 'translate(' + (x - 64) + 'px,' + (y - 70) + 'px) rotate(' + tilt.toFixed(2) + 'deg) scale(' + (0.3 + shown * 0.7).toFixed(3) + ')';
    wrap.style.opacity = shown.toFixed(3);
    if (glow) {
      var r = h1.getBoundingClientRect();
      glow.style.setProperty('--gx', (x - r.left + 50) + 'px');
      glow.style.setProperty('--gy', (y - r.top + 4) + 'px');
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* fire breath */
  var breathing = false;
  function breathe() {
    if (breathing) return;
    breathing = true;
    var tl = gsap.timeline({ onComplete: function () { breathing = false; } });
    tl.to(jaw, { rotation: 16, svgOrigin: '78 66', duration: 0.16, ease: 'power2.out' })
      .fromTo(fire, { scaleX: 0, scaleY: 0.4, opacity: 1, svgOrigin: '0 0' }, { scaleX: 1, scaleY: 1, duration: 0.28, ease: 'back.out(2)' }, '<0.05')
      .to(glow, { opacity: 1, duration: 0.25 }, '<')
      .to(fire, { scaleY: 1.18, scaleX: 1.06, duration: 0.09, yoyo: true, repeat: 7, ease: 'sine.inOut' })
      .to(fire, { scaleX: 0.1, scaleY: 0.3, opacity: 0, duration: 0.22, ease: 'power2.in' })
      .to(glow, { opacity: 0, duration: 0.45 }, '<')
      .to(jaw, { rotation: 0, duration: 0.25, ease: 'power2.inOut' }, '<0.1');
    embers.forEach(function (c, i) {
      gsap.fromTo(c, { attr: { cx: 10 + Math.random() * 20, cy: -2 + Math.random() * 6 }, opacity: 1 },
        { attr: { cx: 60 + Math.random() * 50, cy: -26 + Math.random() * 40 }, opacity: 0, duration: 0.6 + Math.random() * 0.5, delay: 0.25 + i * 0.07, ease: 'power1.out' });
    });
  }
  h1.addEventListener('click', breathe);

  if (!reduce) {
    gsap.to({}, { duration: 1.5, repeat: -1, onRepeat: function () { if (!breathing) { si = (si + 1) % schemes.length; paint(si); } } });
    gsap.to({}, { duration: 3.2, repeat: -1, onRepeat: function () { if (on) breathe(); } });
    /* idle bob */
    gsap.to(wrap.querySelector('.uni-head'), { y: -2, duration: 0.7, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  }
})();
