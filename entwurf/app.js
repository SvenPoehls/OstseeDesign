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

  /* Menü zeigt, in welchem Abschnitt man gerade ist */
  var anchors = document.querySelectorAll('.nav a[href^="#"]');
  if (anchors.length && window.IntersectionObserver) {
    var seen = {};
    var watch = new IntersectionObserver(function (entries) {
      entries.forEach(function (x) { seen[x.target.id] = x.isIntersecting; });
      [].forEach.call(anchors, function (a) {
        if (seen[a.getAttribute('href').slice(1)]) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    [].forEach.call(anchors, function (a) { var t = document.getElementById(a.getAttribute('href').slice(1)); if (t) watch.observe(t); });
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

  /* Werbetechnik: Fächer klappt beim Hinscrollen auf, ein Teil ist ausgewählt */
  [].forEach.call(document.querySelectorAll('[data-fan]'), function (fan) {
    var items = fan.querySelectorAll('[data-pick]'), panels = fan.querySelectorAll('.fan-panel');
    var choose = function (k) {
      [].forEach.call(items, function (x, i) { x.classList.toggle('on', i === k); x.setAttribute('aria-pressed', String(i === k)); });
      [].forEach.call(panels, function (x, i) { x.classList.toggle('on', i === k); });
    };
    var from = function (e) { var x = e.target.closest('[data-pick]'); if (x) choose(+x.getAttribute('data-pick')); return x; };
    fan.addEventListener('click', from);
    /* Segmente im Halbkreis sind keine echten Buttons */
    fan.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('g[data-pick]')) { e.preventDefault(); from(e); }
    });
    choose(0);
    /* In den Vorschaubildern der Übersicht sofort offen */
    if (window !== top || !window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) { fan.classList.add('ready', 'open'); return; }
    fan.classList.add('ready');
    var target = fan.querySelector('ul, svg');
    var watch = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      watch.disconnect();
      setTimeout(function () { fan.classList.add('open'); }, 250);
    }, { threshold: .5 });
    watch.observe(target);
  });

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
