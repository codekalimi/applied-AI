/* Day / night switch for every page of the study site.
   Every stylesheet already defines colours with light-dark() and honours
   :root[data-theme=light|dark]. This script sets that attribute before the
   page paints (no white flash), adds one round button in the corner, and
   remembers the choice in this browser so every course opens the same way.
   With no saved choice the page follows the device setting. */
(function () {
  var KEY = 'applied-ai-theme', root = document.documentElement;
  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function store(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function systemDark() { return !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches); }
  function current() { return root.getAttribute('data-theme') || (systemDark() ? 'dark' : 'light'); }
  function apply(v) { if (v === 'light' || v === 'dark') root.setAttribute('data-theme', v); else root.removeAttribute('data-theme'); paint(); }
  apply(saved());

  var btn;
  function paint() {
    if (!btn) return;
    var dark = current() === 'dark';
    btn.textContent = dark ? '☀️' : '🌙';
    btn.setAttribute('aria-label', dark ? 'Switch to day mode' : 'Switch to night mode');
    btn.title = dark ? 'Day mode' : 'Night mode';
  }
  function make() {
    btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'theme-toggle';
    btn.style.cssText = [
      'position:fixed', 'z-index:2147483000',
      'right:calc(14px + env(safe-area-inset-right, 0px))', 'bottom:calc(14px + env(safe-area-inset-bottom, 0px))',
      'width:46px', 'height:46px', 'border-radius:50%', 'padding:0', 'margin:0', 'cursor:pointer',
      'font-size:21px', 'line-height:46px', 'text-align:center',
      'background:light-dark(#ffffff,#1b2b40)', 'color:light-dark(#10223a,#e6eef6)',
      'border:1.5px solid light-dark(#cfe0ee,#35557a)', 'box-shadow:0 4px 14px rgba(0,0,0,.18)',
      '-webkit-tap-highlight-color:transparent'
    ].join(';');
    btn.addEventListener('click', function () { var next = current() === 'dark' ? 'light' : 'dark'; store(next); apply(next); });
    paint();
  }
  function ensure() {
    if (!document.body) return;
    if (!btn) make();
    if (!document.body.contains(btn)) document.body.appendChild(btn);
  }
  var style = document.createElement('style');
  // Two kinds of block deliberately invert the page colours (dark ink background),
  // which turns them into bright slabs at night. Give them calm dark versions.
  var night = '.pov{background:#132741;color:#e6eef6;border:1px solid #24405f}' +
    'footer{background:#0f1e33;color:#a9b8c8;border-top:1px solid #24405f}footer a{color:#e6eef6}';
  var scoped = function (prefix) { return night.replace(/(^|\})([^{]+)\{/g, function (m, close, sel) { return close + sel.split(',').map(function (s) { return prefix + ' ' + s.trim(); }).join(',') + '{'; }); };
  style.textContent = '@media print{#theme-toggle{display:none!important}}#theme-toggle:focus-visible{outline:3px solid #ff7a1a;outline-offset:2px}' +
    scoped(':root[data-theme=dark]') +
    '@media (prefers-color-scheme:dark){' + scoped(':root:not([data-theme=light])') + '}';
  (document.head || root).appendChild(style);

  function start() {
    ensure();
    // Some pages rebuild <body> after loading; put the button back if it disappears.
    new MutationObserver(ensure).observe(document.body, {childList: true});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.addEventListener('load', ensure);
  // Keep open tabs in step, and follow the device if no choice was saved.
  window.addEventListener('storage', function (e) { if (e.key === KEY) apply(e.newValue); });
  if (window.matchMedia) { var mq = matchMedia('(prefers-color-scheme: dark)'); var f = function () { if (!saved()) paint(); }; mq.addEventListener ? mq.addEventListener('change', f) : mq.addListener(f); }
})();
