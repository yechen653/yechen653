(function () {
  'use strict';

  var root = document.documentElement;
  var canvas = document.getElementById('signal-canvas');
  var orb = document.querySelector('.cursor-orb');
  var meter = document.querySelector('.scroll-meter span');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function updateScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var progress = max > 0 ? window.scrollY / max : 0;
    if (meter) meter.style.transform = 'scaleY(' + progress + ')';
  }
  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  if (orb && !reduceMotion && window.matchMedia('(pointer:fine)').matches) {
    var pointerX = window.innerWidth / 2;
    var pointerY = window.innerHeight / 2;
    var currentX = pointerX;
    var currentY = pointerY;
    window.addEventListener('pointermove', function (event) {
      pointerX = event.clientX;
      pointerY = event.clientY;
      root.style.setProperty('--mouse-x', pointerX + 'px');
      root.style.setProperty('--mouse-y', pointerY + 'px');
    }, { passive: true });
    function moveOrb() {
      currentX += (pointerX - currentX) * .14;
      currentY += (pointerY - currentY) * .14;
      orb.style.transform = 'translate3d(' + currentX + 'px,' + currentY + 'px,0)';
      requestAnimationFrame(moveOrb);
    }
    moveOrb();
  } else if (orb) {
    orb.hidden = true;
  }

  var revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .08, rootMargin: '0px 0px -8% 0px' });
    revealItems.forEach(function (item) { observer.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add('is-visible'); });
  }

  document.querySelectorAll('.project-card, .capability-card, .link-card').forEach(function (card) {
    card.addEventListener('pointermove', function (event) {
      var rect = card.getBoundingClientRect();
      card.style.setProperty('--spot-x', ((event.clientX - rect.left) / rect.width * 100) + '%');
      card.style.setProperty('--spot-y', ((event.clientY - rect.top) / rect.height * 100) + '%');
    }, { passive: true });
    card.addEventListener('pointerleave', function () {
      card.style.removeProperty('--spot-x');
      card.style.removeProperty('--spot-y');
    });
  });

  if (!canvas || reduceMotion) return;
  var ctx = canvas.getContext('2d');
  if (!ctx) return;
  var width = 0;
  var height = 0;
  var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  var particles = [];
  var pointer = { x: -9999, y: -9999 };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    particles = [];
    var count = Math.min(80, Math.max(28, Math.floor(width / 18)));
    for (var i = 0; i < count; i++) {
      particles.push({ x: Math.random() * width, y: Math.random() * height, r: Math.random() * 1.4 + .3, a: Math.random() * .5 + .1, s: Math.random() * .22 + .04 });
    }
  }
  function draw() {
    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = 'rgba(200,255,0,.045)';
    ctx.lineWidth = 1;
    var grid = 72;
    for (var x = 0; x < width; x += grid) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke(); }
    for (var y = 0; y < height; y += grid) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke(); }
    particles.forEach(function (p) {
      p.y -= p.s;
      if (p.y < -4) { p.y = height + 4; p.x = Math.random() * width; }
      var dx = p.x - pointer.x;
      var dy = p.y - pointer.y;
      var distance = Math.sqrt(dx * dx + dy * dy);
      var alpha = p.a + (distance < 180 ? (1 - distance / 180) * .45 : 0);
      ctx.fillStyle = 'rgba(200,255,0,' + alpha + ')';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    });
    requestAnimationFrame(draw);
  }
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', function (event) { pointer.x = event.clientX; pointer.y = event.clientY; }, { passive: true });
  resize();
  draw();
})();
