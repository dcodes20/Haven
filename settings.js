(function () {
  var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var toast = $('#toast'), tt;
  function say(m) { toast.textContent = m; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('on'); }, 2200); }
  function get(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  function formatBytes(bytes) {
    if (!bytes) return '0 KB';
    var units = ['B', 'KB', 'MB', 'GB', 'TB'], value = bytes, unit = 0;
    while (value >= 1024 && unit < units.length - 1) { value /= 1024; unit++; }
    return value.toFixed(unit > 0 && value < 10 ? 1 : 0) + ' ' + units[unit];
  }
  function refreshStorage() {
    return HavenMediaStore.list().then(function (records) {
      var used = records.reduce(function (total, record) { return total + (record.size || 0); }, 0);
      $('#usedAmount').textContent = formatBytes(used);
    }).catch(function (error) {
      say('Could not load storage usage: ' + error.message);
    });
  }
  refreshStorage();
  HavenMediaStore.subscribe(refreshStorage);

  /* Theme: the moon switches to a sun and the page turns light */
  var moon = $('#ico').innerHTML, sun = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-2.93 1.41-1.41m11.32-11.32 1.41-1.41M2 12h2m16 0h2M6.34 6.34 4.93 4.93m14.14 14.14-1.41-1.41"/>';
  var th = $('#theme');
  function theme(t, anim) {
    document.documentElement.setAttribute('data-theme', t);
    $('#ico').innerHTML = t === 'light' ? sun : moon; th.setAttribute('aria-checked', t === 'light');
    if (anim) { th.classList.remove('sw'); void th.offsetWidth; th.classList.add('sw'); }
  }
  theme(get('haven.theme', 'dark'), false);
  th.addEventListener('click', function () { var t = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light'; set('haven.theme', t); theme(t, true); say(t === 'light' ? 'Light theme' : 'Dark theme'); });

  /* Sheets */
  $$('[data-sheet]').forEach(function (b) { b.addEventListener('click', function () {
    var d = $('#' + b.dataset.sheet);
    if (d.id === 'sEdit') { $('#inName').value = $('#nm').textContent; $('#inMail').value = $('#em').textContent; $('#eEdit').textContent = ''; }
    if (d.id === 'sPass') { ['p0', 'p1', 'p2'].forEach(function (i) { $('#' + i).value = ''; }); $('#ePass').textContent = ''; }
    d.showModal();
  }); });
  $$('dialog').forEach(function (d) { d.addEventListener('click', function (e) { if (e.target === d) d.close(); }); });
  $$('[data-close]').forEach(function (b) { b.addEventListener('click', function () { b.closest('dialog').close(); }); });
  $$('[data-soon]').forEach(function (b) { b.addEventListener('click', function () { say(b.dataset.soon + ' opens soon'); }); });

  $('#fEdit').addEventListener('submit', function (e) {
    e.preventDefault(); var n = $('#inName').value.trim(), m = $('#inMail').value.trim();
    if (!n) { $('#eEdit').textContent = 'Add your name.'; return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)) { $('#eEdit').textContent = 'Enter a valid email address.'; return; }
    $('#nm').textContent = n; $('#em').textContent = m; set('haven.name', n); set('haven.email', m); $('#pic').alt = n; $('#sEdit').close(); say('Profile updated');
  });
  $('#fPass').addEventListener('submit', function (e) {
    e.preventDefault(); var a = $('#p0').value, b = $('#p1').value, c = $('#p2').value, er = $('#ePass');
    if (!a) er.textContent = 'Enter your current password.';
    else if (b.length < 8) er.textContent = 'Use at least 8 characters.';
    else if (b !== c) er.textContent = 'The new passwords don\u2019t match.';
    else { $('#sPass').close(); say('Password updated'); }
  });

  var n = get('haven.name', ''), m = get('haven.email', ''); if (n) { $('#nm').textContent = n; $('#pic').alt = n; } if (m) $('#em').textContent = m;
  $('#back').addEventListener('click', function (e) { if (history.length > 1 && document.referrer) { e.preventDefault(); history.back(); } });
})();
