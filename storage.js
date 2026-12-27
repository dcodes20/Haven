(function () {
  var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var toast = $('#toast'), tt;
  function say(m) { toast.textContent = m; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('on'); }, 2200); }
  try { var t = localStorage.getItem('haven.theme'); if (t) document.documentElement.setAttribute('data-theme', t); } catch (e) {}

  var capacity = 15 * 1073741824;
  function formatBytes(bytes) {
    if (!bytes) return '0 KB';
    var units = ['B', 'KB', 'MB', 'GB', 'TB'], value = bytes, unit = 0;
    while (value >= 1024 && unit < units.length - 1) { value /= 1024; unit++; }
    return value.toFixed(unit > 0 && value < 10 ? 1 : 0) + ' ' + units[unit];
  }
  function refreshUsage() {
    return HavenMediaStore.list().then(function (records) {
      var usage = records.reduce(function (totals, record) {
        var size = record.size || 0;
        totals.total += size;
        if (record.type.indexOf('image/') === 0) totals.photos += size;
        else if (record.type.indexOf('video/') === 0) totals.videos += size;
        return totals;
      }, { total: 0, photos: 0, videos: 0 });
      var percent = Math.min(100, usage.total / capacity * 100);
      $('#used').textContent = formatBytes(usage.total);
      $('#photos').textContent = formatBytes(usage.photos);
      $('#videos').textContent = formatBytes(usage.videos);
      $('#fill').style.width = percent + '%';
      $('#track').setAttribute('aria-valuenow', Math.min(15, usage.total / 1073741824).toFixed(2));
      $('#track').setAttribute('aria-label', formatBytes(usage.total) + ' of 15 GB used');
      $('#msg').textContent = usage.total >= capacity * .9 ? 'Your storage is nearly full' : 'You have plenty of space';
    }).catch(function (error) {
      say('Could not load storage usage: ' + error.message);
    });
  }
  refreshUsage();
  HavenMediaStore.subscribe(refreshUsage);

  $$('[data-sheet]').forEach(function (b) { b.addEventListener('click', function () { $('#' + b.dataset.sheet).showModal(); }); });
  $$('dialog').forEach(function (d) { d.addEventListener('click', function (e) { if (e.target === d) d.close(); }); });
  $$('[data-close]').forEach(function (b) { b.addEventListener('click', function () { b.closest('dialog').close(); }); });

  var cleared = false;
  $('#clear').addEventListener('click', function () { if (cleared) { say('Cache is already clear'); return; } cleared = true; $('#cacheSz').textContent = '0 MB'; $('#cacheSz').style.color = 'var(--muted)'; say('Cleared 38 MB of cache'); });
  $('#fUp').addEventListener('submit', function (e) {
    e.preventDefault(); var v = ($('#fUp').elements.p || {}).value;
    if (v === '15') { say('You\u2019re on the 15 GB plan'); return; }
    $('#sUp').close(); say((v === '100' ? '100 GB' : '1 TB') + ' plan opens soon');
  });
  $('#back').addEventListener('click', function (e) { if (history.length > 1 && document.referrer) { e.preventDefault(); history.back(); } });
})();
