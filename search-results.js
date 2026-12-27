(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var KEY = 'haven.recentSearches', MAX = 6;
  var q = $('#q'), clr = $('#clr'), grid = $('#rgrid'), empty = $('#empty'), hint = $('#hint'), form = $('#form'), field = $('.field');

  function remember(term) {
    term = term.trim(); if (!term) return;
    var list = ['Tess Outing', 'Dcodes']; try { var v = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(v)) list = v; } catch (e) {}
    list = [term].concat(list.filter(function (t) { return typeof t === 'string' && t.toLowerCase() !== term.toLowerCase(); })).slice(0, MAX);
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
  }

  /* What there is to find. `pri` pins the first few the way the design lists them. */
  var vid = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/></svg>';
  var all = [
    { name: 'Tess Outing', sub: '24 items', kind: 'album', img: 'assets/lib-sunset.webp', href: 'album-detail-filled.html', pri: 0 },
    { name: 'The Designer', sub: '17 items', kind: 'album', art: 'dsg', href: 'albums-filled.html', pri: 1 },
    { name: 'The Brief', sub: 'video', kind: 'memory', img: 'assets/vault.webp', art: 'vault', href: 'memory-view.html', pri: 2, date: 'December 2, 2026', video: true },
    { name: 'Tired', sub: 'Photo', kind: 'memory', img: 'assets/lib-outdoors.webp', href: 'memory-view.html', pri: 3, date: 'November 21, 2026' },
    { name: 'Dee Copywriter', sub: '14 items', kind: 'album', href: 'albums-filled.html', art: 'dsg' },
    { name: 'Dcodes_UIUX', sub: '4 items', kind: 'album', img: 'assets/lib-outdoors.webp', href: 'albums-filled.html' },
    { name: 'Lifestyle', sub: '144 items', kind: 'album', img: 'assets/lib-ordinary.webp', href: 'albums-filled.html' },
    { name: 'Fun Moments', sub: 'Empty', kind: 'album', href: 'album-detail-empty.html', art: 'vault', img: 'assets/vault.webp' },
    { name: 'One more sunset', sub: 'Photo', kind: 'memory', img: 'assets/lib-sunset.webp', href: 'memory-view.html', date: 'November 15, 2026', albums: ['Tess Outing'] },
    { name: 'The coast, just me', sub: 'Photo', kind: 'memory', img: 'assets/lib-coast.webp', href: 'memory-view.html', date: 'November 9, 2026', albums: ['Lifestyle'] },
    { name: 'The great outdoors', sub: 'Photo', kind: 'memory', img: 'assets/lib-outdoors.webp', href: 'memory-view.html', date: 'October 28, 2026', albums: ['Dcodes_UIUX'] },
    { name: 'Sunday, at home', sub: 'Photo', kind: 'memory', img: 'assets/lib-sunday.webp', href: 'memory-view.html', date: 'October 18, 2026', albums: ['Lifestyle'] },
    { name: 'A very good ordinary day', sub: 'Photo', kind: 'memory', img: 'assets/lib-ordinary.webp', href: 'memory-view.html', date: 'September 30, 2026', albums: ['Dee Copywriter'] },
    { name: 'Desk setup tour', sub: 'video', kind: 'memory', img: 'assets/clip-desk.webp', href: 'memory-view.html', date: 'November 12, 2026', video: true }
  ];
  /* A word that starts with what you typed counts: names, dates and the albums a memory is in */
  function words(s) { return s.toLowerCase().split(/[^a-z0-9_]+/).filter(Boolean); }
  function hay(x) { return words([x.name, x.date || '', (x.albums || []).join(' ')].join(' ')); }
  function matches(x, term) { var parts = words(term); if (!parts.length) return false; var h = hay(x); return parts.every(function (p) { return h.some(function (w) { return w.indexOf(p) === 0; }); }); }

  var hasResults = false;
  function card(x, i, term) {
    var a = document.createElement('a'); a.className = 'rc' + (x.art ? ' ' + x.art : ''); a.href = x.href; a.setAttribute('role', 'listitem'); a.style.setProperty('--i', Math.min(i, 12));
    if (x.art === 'dsg') {
      ['Fg', 'Ps', 'Ai'].forEach(function (t, k) { var s = document.createElement('span'); s.className = 'app a' + (k + 1); s.textContent = t; a.appendChild(s); });
      var w = document.createElement('span'); w.className = 'win'; a.appendChild(w);
    } else if (x.img) { var im = document.createElement('img'); im.className = 'im'; im.src = x.img; im.alt = ''; im.draggable = false; a.appendChild(im); }
    var info = document.createElement('span'); info.className = 'info';
    var b = document.createElement('b'); b.textContent = x.name; var s2 = document.createElement('span'); s2.textContent = x.sub;
    info.appendChild(b); info.appendChild(s2); a.appendChild(info);
    a.addEventListener('click', function () { remember(q.value || x.name); });
    return a;
  }

  function run() {
    var term = q.value.trim();
    clr.hidden = !q.value; field.classList.toggle('has', !!q.value);
    grid.textContent = '';
    if (!term) { hint.hidden = false; empty.hidden = true; return; }
    hint.hidden = true;
    var hits = all.filter(function (x) { return matches(x, term); }).sort(function (a, b) {
      var lc = term.toLowerCase(), sa = words(a.name).some(function (w) { return w.indexOf(lc) === 0; }) ? 0 : 1, sb = words(b.name).some(function (w) { return w.indexOf(lc) === 0; }) ? 0 : 1;
      if (sa !== sb) return sa - sb;
      return (a.pri == null ? 99 : a.pri) - (b.pri == null ? 99 : b.pri);
    });
    hasResults = hits.length > 0;
    hits.forEach(function (x, i) { grid.appendChild(card(x, i, term)); });
    empty.hidden = hits.length > 0;
  }

  q.addEventListener('input', run);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var term = q.value.trim();
    if (!term) return;
    remember(term);
    if (!hasResults) {
      location.href = 'search-no-results.html?q=' + encodeURIComponent(term);
      return;
    }
    q.blur();
  });
  clr.addEventListener('click', function () { q.value = ''; run(); q.focus(); });
  field.addEventListener('pointerdown', function (e) { if (e.target === q || e.target.closest('button')) return; e.preventDefault(); q.focus(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (q.value) { q.value = ''; run(); } else $('#cancel').click(); }
    else if (e.key === '/' && document.activeElement !== q) { e.preventDefault(); q.focus(); }
  });

  /* ?q= carries what was typed over from the Recent screen; opened bare, it shows the design's "T" */
  var params = new URLSearchParams(location.search);
  q.value = params.has('q') ? params.get('q') : 'T';
  run(); q.focus({ preventScroll: true });
  try { var n = q.value.length; q.setSelectionRange(n, n); } catch (e) {}
})();
