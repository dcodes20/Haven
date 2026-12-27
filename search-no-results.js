(function () {
  var $ = function (s) { return document.querySelector(s); };
  var q = $('#q'), clr = $('#clr'), form = $('#form'), field = $('.field'), nr = $('#nr');
  /* Names, dates and albums that do have results; a match hands over to the results screen */
  var terms = ['Tess Outing', 'The Designer', 'The Brief', 'Tired', 'Dee Copywriter', 'Dcodes_UIUX', 'Lifestyle', 'Fun Moments', 'One more sunset', 'The coast, just me', 'The great outdoors', 'Sunday, at home', 'A very good ordinary day', 'Desk setup tour', 'November 2026', 'October 2026', 'September 2026', 'December 2026'];
  function words(s) { return s.toLowerCase().split(/[^a-z0-9_]+/).filter(Boolean); }
  var pool = words(terms.join(' '));
  function hasHits(term) { var p = words(term); return p.length && p.every(function (w) { return pool.some(function (x) { return x.indexOf(w) === 0; }); }); }
  function sync() { clr.hidden = !q.value; field.classList.toggle('has', !!q.value); }
  function go() { var t = q.value.trim(); if (t && hasHits(t)) location.href = 'search-results.html?q=' + encodeURIComponent(t); else if (!t) nr.hidden = true; else nr.hidden = false; }
  q.addEventListener('input', function () { sync(); if (!q.value.trim()) { nr.hidden = true; return; } if (hasHits(q.value)) { location.replace('search-results.html?q=' + encodeURIComponent(q.value.trim())); } else nr.hidden = false; });
  form.addEventListener('submit', function (e) { e.preventDefault(); go(); q.blur(); });
  clr.addEventListener('click', function () { q.value = ''; sync(); nr.hidden = true; q.focus(); });
  field.addEventListener('pointerdown', function (e) { if (e.target === q || e.target.closest('button')) return; e.preventDefault(); q.focus(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (q.value) { q.value = ''; sync(); nr.hidden = true; } else $('#cancel').click(); }
    else if (e.key === '/' && document.activeElement !== q) { e.preventDefault(); q.focus(); }
  });
  var p = new URLSearchParams(location.search);
  q.value = p.has('q') ? p.get('q') : 'Footbals';
  sync(); nr.hidden = !q.value.trim();
  q.focus({ preventScroll: true }); try { var n = q.value.length; q.setSelectionRange(n, n); } catch (e) {}
})();
