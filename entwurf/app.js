(function () {
  var menu = document.getElementById('menu');
  if (menu) {
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) menu.open = false; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') menu.open = false; });
  }

  /* Fotos wechseln von selbst; bei "Bewegung reduzieren" startet der Wechsel angehalten */
  var box = document.querySelector('.slides');
  if (box) {
    var pics = box.querySelectorAll('img'), btn = box.querySelector('.pause'), i = 0, timer = null;
    var set = function (paused) {
      clearInterval(timer);
      btn.setAttribute('aria-pressed', String(paused));
      btn.setAttribute('aria-label', paused ? 'Bildwechsel starten' : 'Bildwechsel anhalten');
      if (!paused) timer = setInterval(function () {
        pics[i].classList.remove('on'); i = (i + 1) % pics.length; pics[i].classList.add('on');
      }, 4500);
    };
    btn.addEventListener('click', function () { set(btn.getAttribute('aria-pressed') !== 'true'); });
    set(matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  /* Öffnungsstatus nach deutscher Zeit; Feiertage und Urlaub sind nicht berücksichtigt */
  var el = document.getElementById('today');
  if (el) {
    var p = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var d = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(p.weekday), m = (+p.hour) * 60 + (+p.minute),
      close = { 0: 990, 1: 990, 2: 780, 3: 990 }, names = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag'], t;
    if (d < 4 && m >= 540 && m < close[d]) {
      t = 'Jetzt geöffnet, heute bis ' + Math.floor(close[d] / 60) + ':' + ('0' + close[d] % 60).slice(-2) + ' Uhr';
      el.classList.add('open');
    } else if (d < 4 && m < 540) t = 'Heute ab 9:00 Uhr geöffnet';
    else if (d === 4) t = 'Heute nach Vereinbarung';
    else t = 'Gerade geschlossen, ab ' + names[d < 3 ? d + 1 : 0] + ' 9:00 Uhr wieder da';
    el.textContent = t;
  }

  /* Übersicht: Vorschauen wie Bilder verkleinern */
  var frames = document.querySelectorAll('.shot iframe');
  function fit(f) {
    var shot = f.parentNode, width = 1280, scale = shot.clientWidth / width, doc = f.contentDocument;
    f.style.width = width + 'px';
    f.style.transform = 'scale(' + scale + ')';
    if (!doc || !doc.body || !doc.body.firstElementChild) return;
    var h = shot.hasAttribute('data-height') ? +shot.getAttribute('data-height') : Math.ceil(doc.body.getBoundingClientRect().height);
    f.style.height = h + 'px';
    shot.style.height = Math.ceil(h * scale) + 4 + 'px';
  }
  [].forEach.call(frames, function (f) {
    fit(f);
    f.addEventListener('load', function () {
      fit(f);
      var doc = f.contentDocument;
      if (doc && window.ResizeObserver) new ResizeObserver(function () { fit(f); }).observe(doc.body);
    });
    if (f.contentDocument && f.contentDocument.readyState === 'complete') fit(f);
  });
  if (frames.length) addEventListener('resize', function () { [].forEach.call(frames, fit); });
})();
