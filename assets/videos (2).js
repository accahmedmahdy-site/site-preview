/* videos.js — يضيف زرار «شاهد الشرح» من tools/videos.json
   يظهر بس لو youtube_id مش فاضي. لو حابب تشوف الشكل قبل الفيديوهات: ?video-demo=1 */
(function () {
  var SRC = document.currentScript && document.currentScript.src;
  var JSON_URL = new URL('../tools/videos.json', SRC).href;
  var DEMO = /[?&]video-demo=1/.test(location.search);
  var CSS = '.watch{display:inline-flex;align-items:center;gap:7px;margin-top:12px;padding:8px 14px;border-radius:8px;' +
            'border:1px solid var(--gold,#B08A3E);color:var(--gold,#B08A3E);font-weight:600;font-size:14px;text-decoration:none;background:transparent}' +
            '.watch:hover{background:var(--gold,#B08A3E);color:#141414}' +
            '.watch.hero-w{margin-top:18px}' +
            '.cd .watch{font-size:13px;padding:6px 12px}';

  function style() {
    var s = document.createElement('style');
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  function btn(id, label, cls) {
    var a = document.createElement('a');
    a.className = 'watch' + (cls ? ' ' + cls : '');
    a.href = id ? 'https://www.youtube.com/watch?v=' + encodeURIComponent(id) : '#';
    a.target = '_blank'; a.rel = 'noopener';
    a.setAttribute('data-video', id || 'demo');
    a.innerHTML = '<span aria-hidden="true">&#9654;</span> ' + (label || 'شاهد الشرح');
    return a;
  }
  function dirOf(p) { var i = p.lastIndexOf('/'); return i < 0 ? '' : p.slice(0, i); }

  fetch(JSON_URL, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (data) {
    style();
    var here = location.pathname.replace(/\/$/, '/index.html');
    var page = here.replace(/^\/+/, '');
    if (page.indexOf('site-preview/') === 0) page = page.slice('site-preview/'.length);
    var all = (data.tools || []).concat(data.extensions || []);

    // 1) كارت الأداة في صفحة الأدوات
    var cards = document.querySelectorAll('a.card[href], a.tcard[href]');
    if (cards.length) {
      Array.prototype.forEach.call(cards, function (card) {
        var href = card.getAttribute('href') || '';
        var slug = href.replace(/^.*\//, '').replace(/\.html.*$/, '');
        var dir = dirOf(page);
        var match = null;
        for (var i = 0; i < all.length; i++) {
          var t = all[i];
          if (!t.file) continue;
          var tf = t.file.replace(/^.*\//, '').replace(/\.html$/, '');
          if (tf === slug && dirOf(t.file) === dir) { match = t; break; }
        }
        if (!match) return;
        if (!match.youtube_id && !DEMO) return;
        if (card.querySelector('.watch')) return;
        card.appendChild(btn(match.youtube_id, 'شاهد الشرح'));
      });
    }

    // 2) صفحة الأداة نفسها
    var entry = null;
    for (var j = 0; j < all.length; j++) {
      if (all[j].file && all[j].file === page) { entry = all[j]; break; }
    }
    if (entry && (entry.youtube_id || DEMO)) {
      var hero = document.querySelector('.hero p') || document.querySelector('.ph p');
      if (hero && !document.querySelector('.hero .watch, .ph .watch')) {
        hero.parentNode.insertBefore(btn(entry.youtube_id, 'شاهد الشرح', 'hero-w'), hero.nextSibling);
      }
    }

    // 3) أقسام البرامج في /nizam/
    var cds = document.querySelectorAll('.gr.small .cd');
    if (cds.length && (data.programs || []).length) {
      Array.prototype.forEach.call(cds, function (cd, idx) {
        var p = data.programs[idx];
        if (!p) return;
        if (!p.youtube_id && !DEMO) return;
        if (cd.querySelector('.watch')) return;
        cd.appendChild(btn(p.youtube_id, 'شاهد الشرح'));
      });
    }
  }).catch(function () { /* لو الملف مش موجود، مفيش حاجة تحصل */ });
})();
