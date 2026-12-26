(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var KEY = 'haven.recentSearches', MAX = 6, NEXT = 'search-results.html';
  var q = $('#q'), rows = $('#rows'), none = $('#none'), form = $('#form');

  var toastEl = $('#toast'), toastTimer;
  function toast(msg, undo) {
    toastEl.textContent = msg;
    if (undo) {
      var u = document.createElement('button'); u.type = 'button'; u.className = 'undo'; u.textContent = 'Undo';
      u.addEventListener('click', function () { undo(); toastEl.classList.remove('on'); });
      toastEl.appendChild(u); toastEl.style.pointerEvents = 'auto';
    } else toastEl.style.pointerEvents = 'none';
    toastEl.classList.add('on'); clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('on'); }, undo ? 4500 : 2400);
  }

  /* Recent searches live in this browser only */
  function load() { try { var v = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(v)) return v.filter(function (s) { return typeof s === 'string'; }).slice(0, MAX); } catch (e) {} return ['Tess Outing', 'Dcodes']; }
  function save(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {} }
  var recents = load();

  var X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';

  function renderRecent() {
    rows.textContent = '';
    recents.forEach(function (term, i) {
      var li = document.createElement('li'); li.className = 'row'; li.style.setProperty('--i', i);
      var go;
      if (term === 'Tess Outing') { go = document.createElement('a'); go.href = 'memory-view.html'; }   /* the prototype opens the memory viewer from here */
      else { go = document.createElement('a'); go.href = NEXT + '?q=' + encodeURIComponent(term); }
      go.className = 'go'; go.textContent = term;
      var x = document.createElement('button'); x.type = 'button'; x.className = 'x'; x.setAttribute('aria-label', 'Remove ' + term + ' from recent searches'); x.innerHTML = X;
      x.addEventListener('click', function () {
        var snap = recents.slice();
        li.classList.add('gone');
        setTimeout(function () { recents = recents.filter(function (t) { return t !== term; }); save(recents); renderRecent(); }, 280);
        toast('Removed “' + term + '”.', function () { recents = snap; save(recents); renderRecent(); });
      });
      li.appendChild(go); li.appendChild(x); rows.appendChild(li);
    });
    none.hidden = recents.length > 0;
    $('#recentT').hidden = recents.length === 0;
  }

  function open(term) { location.href = NEXT + '?q=' + encodeURIComponent(term); }
  q.addEventListener('input', function () {
    if (q.value.trim()) open(q.value);
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); if (q.value.trim()) open(q.value); });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/') { e.preventDefault(); q.focus(); }
    else if (e.key === 'Escape') $('#cancel').click();
  });

  renderRecent();
})();
