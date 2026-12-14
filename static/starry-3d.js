/* ============================================================
   starry-3d.js — 指针视差层
   ------------------------------------------------------------
   开场演出已整体移除，本文件只保留视差：CSS 3D（perspective +
   translateZ + rotateX/Y）。文字仍是真实 HTML，可选中、可搜索、可自适应。

   body 上不放任何 transform / perspective —— position:fixed 的
   .starry-canvas 会因此失去定位基准，整张画跟着页面滚。
   ============================================================ */
(function () {
  'use strict';

  var root = document.documentElement;

  function reduce() {
    return !!(window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function narrow() {
    return !!(window.matchMedia &&
      window.matchMedia('(max-width:700px)').matches);
  }

  /* ── 视差：只写两个 CSS 变量，元素用 var() 自行换算 ───────── */
  var bound = false, pending = false, rafp = 0;
  var px = 0, py = 0;

  function apply() {
    pending = false;
    root.style.setProperty('--px', px.toFixed(3));
    root.style.setProperty('--py', py.toFixed(3));
  }
  function onMove(ev) {
    px = (ev.clientX / Math.max(1, window.innerWidth) - .5) * 2;
    py = (ev.clientY / Math.max(1, window.innerHeight) - .5) * 2;
    if (pending) return;
    pending = true;
    rafp = requestAnimationFrame(apply);
  }
  function enable() {
    if (bound || narrow() || reduce()) return;
    bound = true;
    window.addEventListener('mousemove', onMove, { passive: true });
  }
  function disable() {
    if (!bound) return;
    bound = false;
    window.removeEventListener('mousemove', onMove);
    cancelAnimationFrame(rafp);
    pending = false;
    root.style.setProperty('--px', '0');
    root.style.setProperty('--py', '0');
  }

  /* ── 状态同步：星月夜 + 展示态 + 未减弱动效 才开 3D ───────── */
  function sync() {
    var on = root.dataset.theme === 'starry' &&
             root.dataset.view !== 'reading' &&
             !reduce() && !narrow();
    root.classList.toggle('is-3d', on);
    if (on) enable(); else disable();
  }

  document.addEventListener('site:themechange', sync);
  if (window.MutationObserver) {
    new MutationObserver(sync).observe(root, {
      attributes: true, attributeFilter: ['data-view', 'data-theme']
    });
  }
  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.addEventListener) mq.addEventListener('change', sync);
    else if (mq.addListener) mq.addListener(sync);
    var mq2 = window.matchMedia('(max-width:700px)');
    if (mq2.addEventListener) mq2.addEventListener('change', sync);
  }
  window.addEventListener('resize', sync, { passive: true });

  sync();

  window.Starry3D = {
    parallax: { enable: enable, disable: disable },
    sync: sync,
    narrow: narrow,
    reduce: reduce
  };
})();
