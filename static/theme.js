/* ============================================================
   theme.js — 主题设置键、切换与持久化
   ------------------------------------------------------------
   主题是【持久状态】。开场演出已整体移除，星月夜切换后直接呈现
   静态成品画，因此本文件只负责：
     · data-theme、localStorage、设置面板
   首帧防白闪不在这里：head 里有一段内联同步脚本，在样式生效前
   就写好 data-theme。外部脚本加载完才设属性的话，会先闪一下白底。
   ============================================================ */
(function () {
  'use strict';

  var KEY = 'homepage.theme';
  var VALID = ['swiss', 'starry'];
  var C = window.SITE_CONFIG || {};
  var T = C.themes || {};
  var ITEMS = T.items || [];
  var root = document.documentElement;
  var host = document.querySelector('.masthead-inner');
  if (!host) return;

  var current = root.dataset.theme || 'swiss';
  if (VALID.indexOf(current) < 0) current = 'swiss';

  function reduceMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  function text(tag, cls, value) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    el.textContent = value == null ? '' : String(value);
    return el;
  }

  /* ── 构建设置键与面板 ───────────────────────────────────────
     静态 SVG 图标用 innerHTML（不含任何配置数据）；所有展示文案
     一律 textContent，和 site.js 保持同一条规则：不拼 HTML 字符串。 */
  var wrap = document.createElement('div');
  wrap.className = 'theme-switcher';
  wrap.innerHTML =
    '<button class="theme-btn" type="button" aria-haspopup="dialog" ' +
    'aria-expanded="false" aria-controls="theme-panel">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true">' +
        '<circle cx="12" cy="12" r="9"/>' +
        '<path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor" stroke="none" opacity=".5"/>' +
        '<path d="M7.5 8.5h4M7.5 12h6M7.5 15.5h4"/>' +
      '</svg>' +
    '</button>' +
    '<div class="theme-panel" id="theme-panel" role="dialog" hidden></div>';
  host.appendChild(wrap);

  var btn = wrap.querySelector('.theme-btn');
  var panel = wrap.querySelector('.theme-panel');
  btn.setAttribute('aria-label', T.panelTitle || '界面风格');
  panel.setAttribute('aria-label', T.panelTitle || '界面风格');
  panel.appendChild(text('p', 'theme-panel-title', T.panelTitle || '界面风格'));

  var optionEls = [];
  ITEMS.forEach(function (item) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'theme-option';
    b.dataset.theme = item.id;

    var sw = document.createElement('span');
    sw.className = 'theme-swatch theme-swatch--' + item.id;
    sw.setAttribute('aria-hidden', 'true');
    b.appendChild(sw);

    var label = document.createElement('span');
    label.appendChild(text('span', '', item.name));
    if (item.note) {
      var note = text('span', '', item.note);
      note.style.display = 'block';
      note.style.fontSize = '.66rem';
      note.style.fontWeight = '400';
      note.style.opacity = '.7';
      note.style.marginTop = '2px';
      label.appendChild(note);
    }
    b.appendChild(label);

    var mark = text('span', 'theme-current', '');
    b.appendChild(mark);
    panel.appendChild(b);

    b.addEventListener('click', function () { setTheme(item.id); });
    optionEls.push({ el: b, mark: mark, id: item.id });
  });

  var foot = document.createElement('div');
  foot.className = 'theme-panel-foot';
  foot.appendChild(text('p', 'theme-hint', T.hint || ''));
  panel.appendChild(foot);

  /* ── 面板开关 ─────────────────────────────────────────────── */
  function openPanel() {
    panel.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
  }
  function closePanel() {
    panel.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
  }
  btn.addEventListener('click', function () {
    if (panel.hidden) openPanel(); else closePanel();
  });
  document.addEventListener('click', function (ev) {
    if (!panel.hidden && !wrap.contains(ev.target)) closePanel();
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && !panel.hidden) { closePanel(); btn.focus(); }
  });

  /* ── 状态渲染 ─────────────────────────────────────────────── */
  function render() {
    optionEls.forEach(function (o) {
      var on = o.id === current;
      o.el.setAttribute('aria-pressed', on ? 'true' : 'false');
      o.mark.textContent = on ? (T.current || '使用中') : '';
    });
  }
  render();

  /* ── 切换 ─────────────────────────────────────────────────── */
  function setTheme(next) {
    if (VALID.indexOf(next) < 0) return;
    if (next === current) { closePanel(); return; }
    var prev = current;
    current = next;
    root.dataset.theme = next;
    try { localStorage.setItem(KEY, next); } catch (e) { /* 隐私模式：本次会话仍生效 */ }
    closePanel();
    render();
    document.dispatchEvent(new CustomEvent('site:themechange', {
      detail: { from: prev, to: next }
    }));
  }

  /* 切回 Swiss 用一个短淡入补即时感（尊重减弱动效偏好）。 */
  document.addEventListener('site:themechange', function (ev) {
    if (ev.detail.to === 'swiss' && !reduceMotion() && document.body.animate) {
      document.body.animate([{ opacity: .55 }, { opacity: 1 }],
        { duration: 260, easing: 'ease-out' });
    }
  });

  window.SiteTheme = {
    get: function () { return current; },
    set: setTheme
  };
})();
