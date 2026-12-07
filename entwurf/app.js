(function () {
  var menu = document.getElementById('menu');
  if (menu) {
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) menu.open = false; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
    document.addEventListener('click', function (e) { if (!menu.contains(e.target)) menu.open = false; });
  }

  /* Fotos wechseln von selbst; bei "Bewegung reduzieren" startet der Wechsel angehalten */
  var box = document.querySelector('.slides');
  if (box) {
    var pics = box.querySelectorAll('img'), words = document.querySelectorAll('.words span'), btn = box.querySelector('.pause'), i = 0, timer = null;
    /* Nur das sichtbare Foto wird vorgelesen */
    var show = function () {
      [pics, words].forEach(function (list) { [].forEach.call(list, function (x, k) { x.classList.toggle('on', k === i); }); });
      [].forEach.call(pics, function (x, k) { x.setAttribute('aria-hidden', String(k !== i)); });
    };
    show();
    var set = function (paused) {
      clearInterval(timer);
      btn.setAttribute('aria-pressed', String(paused));
      btn.setAttribute('aria-label', paused ? 'Bildwechsel starten' : 'Bildwechsel anhalten');
      if (!paused) timer = setInterval(function () {
        i = (i + 1) % pics.length;
        show();
      }, 4500);
    };
    btn.addEventListener('click', function () { set(btn.getAttribute('aria-pressed') !== 'true'); });
    set(matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  /* Leistungen: Kachel öffnet Liste und Foto; Menülinks wählen den Bereich gleich mit aus */
  var svc = document.querySelector('[data-services]'), area = '', inView = {};
  var anchors = document.querySelectorAll('.nav a[href*="#"]');
  var idOf = function (a) { return a.getAttribute('href').split('#')[1]; };
  var mark = function () {
    [].forEach.call(anchors, function (a) {
      var id = idOf(a);
      if (inView[id] || (inView.leistungen && id === area)) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
  };
  if (svc) {
    var tiles = svc.querySelectorAll('[data-area]');
    var openArea = function (id) {
      area = id;
      [].forEach.call(tiles, function (b) { b.setAttribute('aria-expanded', String(b.getAttribute('data-area') === id)); });
      [].forEach.call(svc.querySelectorAll('.svc-panel'), function (p) { p.classList.toggle('on', p.id === id); });
      [].forEach.call(svc.querySelectorAll('[data-for]'), function (x) {
        x.classList.toggle('on', x.getAttribute('data-for') === id);
        x.setAttribute('aria-hidden', String(x.getAttribute('data-for') !== id));
      });
      mark();
    };
    var isArea = function (id) { return !!svc.querySelector('[data-area="' + id + '"]'); };
    /* Zum Abschnitt statt nur zur Liste springen, damit die Kacheln sichtbar sind */
    var go = function (id) { openArea(id); var top = svc.querySelector('.tiles'); top.style.scrollMarginTop = '100px'; top.scrollIntoView(); };
    svc.classList.add('ready');
    openArea(tiles[0].getAttribute('data-area'));
    svc.addEventListener('click', function (e) { var b = e.target.closest('[data-area]'); if (b) openArea(b.getAttribute('data-area')); });
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (a && isArea(idOf(a))) { e.preventDefault(); history.pushState(null, '', '#' + idOf(a)); go(idOf(a)); }
    });
    var fromHash = function () { var id = location.hash.slice(1); if (isArea(id)) go(id); };
    addEventListener('hashchange', fromHash);
    addEventListener('load', fromHash);
  }

  /* Menü zeigt, in welchem Abschnitt man gerade ist */
  if (anchors.length && window.IntersectionObserver) {
    var watch = new IntersectionObserver(function (entries) {
      entries.forEach(function (x) { inView[x.target.id] = x.isIntersecting; });
      mark();
    }, { rootMargin: '-40% 0px -55% 0px' });
    ['kontakt', 'leistungen'].forEach(function (id) { var t = document.getElementById(id); if (t) watch.observe(t); });
  }

  /* Öffnungsstatus nach deutscher Zeit mit Feiertagen in Schleswig-Holstein; Betriebsurlaub ist nicht berücksichtigt */
  var status = document.querySelectorAll('.today');
  if (status.length) {
    var p = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var today = Date.UTC(+p.year, p.month - 1, +p.day), now = p.hour * 60 + +p.minute, DAY = 864e5;
    var easter = function (y) {
      var a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30,
        l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
      return Date.UTC(y, Math.floor(n / 31) - 1, n % 31 + 1);
    };
    var holiday = function (t) {
      var d = new Date(t), e = easter(d.getUTCFullYear());
      return ['1-1', '5-1', '10-3', '10-31', '12-25', '12-26'].indexOf((d.getUTCMonth() + 1) + '-' + d.getUTCDate()) > -1 ||
        [-2, 1, 39, 50].indexOf(Math.round((t - e) / DAY)) > -1;
    };
    /* Ladenschluss in Minuten je Wochentag (0 = Sonntag) */
    var CLOSE = { 1: 990, 2: 990, 3: 780, 4: 990 };
    var weekday = new Date(today).getUTCDay(), end = holiday(today) ? 0 : CLOSE[weekday], open = !!end && now >= 540 && now < end, text;
    if (open) text = 'Geöffnet, heute bis ' + Math.floor(end / 60) + ':' + ('0' + end % 60).slice(-2) + ' Uhr';
    else if (end && now < 540) text = 'Heute ab 9:00 Uhr geöffnet';
    else if (weekday === 5 && !holiday(today)) text = 'Heute nach Vereinbarung';
    else {
      for (var n = 1; n < 12; n++) {
        var t = today + n * DAY;
        if (CLOSE[new Date(t).getUTCDay()] && !holiday(t)) break;
      }
      var when = n === 1 ? 'morgen' : new Intl.DateTimeFormat('de-DE', n < 7 ? { weekday: 'long', timeZone: 'UTC' } : { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(today + n * DAY);
      text = 'Geschlossen, ' + (n < 7 ? when : 'am ' + when) + ' ab 9:00 Uhr';
    }
    [].forEach.call(status, function (el) { el.textContent = text; el.classList.toggle('open', open); });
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
