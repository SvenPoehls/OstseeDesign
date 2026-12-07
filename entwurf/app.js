(function () {
  var menu = document.getElementById('menu');
  if (menu) {
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) menu.open = false; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') menu.open = false; });
  }

  /* Fotos wechseln von selbst; bei "Bewegung reduzieren" startet der Wechsel angehalten */
  var box = document.querySelector('.slides');
  if (box) {
    var pics = box.querySelectorAll('img'), words = document.querySelectorAll('.words span'), btn = box.querySelector('.pause'), i = 0, timer = null;
    var set = function (paused) {
      clearInterval(timer);
      btn.setAttribute('aria-pressed', String(paused));
      btn.setAttribute('aria-label', paused ? 'Bildwechsel starten' : 'Bildwechsel anhalten');
      if (!paused) timer = setInterval(function () {
        i = (i + 1) % pics.length;
        [pics, words].forEach(function (list) { [].forEach.call(list, function (x, k) { x.classList.toggle('on', k === i); }); });
      }, 4500);
    };
    btn.addEventListener('click', function () { set(btn.getAttribute('aria-pressed') !== 'true'); });
    set(matchMedia('(prefers-reduced-motion: reduce)').matches);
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
