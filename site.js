// Small behaviours for the portfolio: the avatar turntable, the project carousel,
// the screenshot viewers on case studies, and the tone demo. No dependencies.
(function () {
  var dataEl = document.getElementById('page-data');
  var D = dataEl ? JSON.parse(dataEl.textContent) : {};

  /* ---- Avatar: drag to turn, 40 frames in one sprite sheet ---- */
  var av = document.querySelector('[data-avatar]');
  if (av) {
    var N = 40, COLS = 8, FW = 265, FH = 750;
    var hot = document.querySelector('[data-hot]'), reset = document.querySelector('[data-reset]');
    var f = 0, dragging = false, sx = 0, sf = 0, timer = null;
    var paint = function () {
      var frame = ((Math.round(f) % N) + N) % N;
      av.style.backgroundPosition = (-(frame % COLS) * FW) + 'px ' + (-Math.floor(frame / COLS) * FH) + 'px';
      var turn = Math.min(frame, N - frame) / (N / 2);
      var o = turn <= 0.05 ? 1 : Math.max(0, 1 - (turn - 0.05) / 0.1);
      if (hot) { hot.style.opacity = o.toFixed(2); hot.style.visibility = o > 0.05 ? 'visible' : 'hidden'; }
      if (reset) reset.style.display = frame === 0 ? 'none' : 'inline-flex';
      return frame;
    };
    var stop = function () { if (timer) clearInterval(timer); timer = null; };
    av.style.touchAction = 'pan-y';
    av.addEventListener('pointerdown', function (e) {
      stop(); dragging = true; sx = e.clientX; sf = f; av.style.cursor = 'grabbing';
      if (av.setPointerCapture) av.setPointerCapture(e.pointerId); e.preventDefault();
    });
    av.addEventListener('pointermove', function (e) { if (dragging) { f = sf - (e.clientX - sx) / 8; paint(); } });
    var end = function () { dragging = false; av.style.cursor = 'grab'; };
    av.addEventListener('pointerup', end); av.addEventListener('pointercancel', end);
    if (reset) reset.addEventListener('click', function () {
      stop();
      timer = setInterval(function () {
        var frame = ((Math.round(f) % N) + N) % N;
        if (frame === 0) { f = 0; stop(); paint(); return; }
        f = frame <= N / 2 ? frame - 1 : (frame + 1) % N; paint();
      }, 28);
    });
    paint();
  }

  /* ---- Project carousel ---- */
  var car = document.querySelector('[data-carousel]');
  if (car && D.proj) {
    var cards = [].slice.call(car.querySelectorAll('[data-card]'));
    var dots = [].slice.call(document.querySelectorAll('[data-dot]'));
    var NP = cards.length, sel = 0;
    var field = function (k) { return document.querySelector('[data-f="' + k + '"]'); };
    var show = function (i) {
      sel = ((i % NP) + NP) % NP;
      cards.forEach(function (c, k) {
        var d = (((k - sel) % NP) + NP) % NP; if (d > NP / 2) d -= NP;
        var a = Math.abs(d), back = a >= 2;
        c.style.transform = 'translateX(' + (back ? 0 : d * 85) + '%) scale(' + (a === 0 ? 1 : back ? 0.6 : 0.8) + ')';
        c.style.opacity = a === 0 ? 1 : back ? 0 : 0.45;
        c.style.zIndex = 10 - a;
        c.style.pointerEvents = back ? 'none' : 'auto';
        c.style.boxShadow = a === 0 ? '0 30px 70px rgba(0,0,0,0.18)' : '0 10px 30px rgba(0,0,0,0.08)';
        c.setAttribute('aria-current', a === 0 ? 'true' : 'false');
      });
      dots.forEach(function (d, k) {
        var bar = d.firstElementChild || d; bar.style.width = (k === sel ? 28 : 8) + 'px'; bar.style.backgroundColor = k === sel ? '#1D1D1F' : '#D2D2D7';
        d.setAttribute('aria-selected', k === sel ? 'true' : 'false');
      });
      var p = D.proj[sel];
      ['num', 'part', 'title', 'line', 'role', 'when', 'context'].forEach(function (k) { var el = field(k); if (el) el.textContent = p[k]; });
      var dot = field('dot'); if (dot) dot.style.background = p.color;
      var href = field('href'); if (href) href.setAttribute('href', p.href);
      var live = field('live'); if (live) { live.style.display = p.live ? '' : 'none'; if (p.live) live.setAttribute('href', p.live); }
    };
    cards.forEach(function (c, k) { c.addEventListener('click', function () { if (k === sel) { location.href = D.proj[sel].href; } else show(k); }); });
    dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); }); });
    var prev = car.querySelector('[data-prev]'), next = car.querySelector('[data-next]');
    if (prev) prev.addEventListener('click', function () { show(sel - 1); });
    if (next) next.addEventListener('click', function () { show(sel + 1); });
    [].forEach.call(document.querySelectorAll('[data-go]'), function (a) { a.addEventListener('click', function () { show(+a.getAttribute('data-go')); }); });
    var tx = null;
    car.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
    car.addEventListener('touchend', function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(dx) > 40) show(sel + (dx < 0 ? 1 : -1)); });
    /* sideways scrolling with a trackpad or a mouse wheel (vertical scrolling is left alone) */
    var wheelSum = 0, wheelLast = 0, wheelLock = 0;
    car.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      var now = Date.now();
      if (now - wheelLast > 250) wheelSum = 0;
      wheelLast = now;
      if (now < wheelLock) return;
      wheelSum += e.deltaX;
      if (Math.abs(wheelSum) > 50) { show(sel + (wheelSum > 0 ? 1 : -1)); wheelSum = 0; wheelLock = now + 650; }
    }, { passive: false });
    /* dragging with the mouse */
    var dragFrom = null, dragged = false;
    car.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch' || e.button !== 0 || e.target.closest('[data-prev],[data-next]')) return;
      dragFrom = e.clientX; dragged = false;
    });
    window.addEventListener('pointermove', function (e) {
      if (dragFrom !== null && Math.abs(e.clientX - dragFrom) > 8) { dragged = true; car.style.cursor = 'grabbing'; }
    });
    window.addEventListener('pointerup', function (e) {
      if (dragFrom === null) return;
      var dx = e.clientX - dragFrom; dragFrom = null; car.style.cursor = '';
      if (dragged && Math.abs(dx) > 50) show(sel + (dx < 0 ? 1 : -1));
      if (dragged) setTimeout(function () { dragged = false; }, 0);
    });
    car.addEventListener('click', function (e) { if (dragged) { e.preventDefault(); e.stopPropagation(); } }, true);
    car.addEventListener('dragstart', function (e) { e.preventDefault(); });
    car.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(sel - 1); if (e.key === 'ArrowRight') show(sel + 1); });
    show(0);
  }

  /* ---- Screenshot viewers on case studies ---- */
  [].forEach.call(document.querySelectorAll('[data-viewer]'), function (v) {
    var list = v.getAttribute('data-viewer') === '2' ? D.view2 : D.view; if (!list) return;
    var tabs = [].slice.call(v.querySelectorAll('[data-tab]')), img = v.querySelector('[data-vimg]'), cap = v.querySelector('[data-vcap]');
    if (tabs.length < 2) return;
    var on = tabs[0].getAttribute('style'), off = tabs[1].getAttribute('style');
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () {
        tabs.forEach(function (x, k) { x.setAttribute('style', k === i ? on : off); x.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
        img.src = list[i].src; img.alt = list[i].alt || ''; if (cap) cap.textContent = list[i].caption || '';
      });
    });
  });

  /* ---- Tone demo ---- */
  var langs = [].slice.call(document.querySelectorAll('[data-lang]')), regs = [].slice.call(document.querySelectorAll('[data-reg]'));
  if (D.tone && langs.length === 2 && regs.length === 2) {
    var onS = langs[0].getAttribute('style'), offS = langs[1].getAttribute('style');
    var lang = 'ko', reg = 'polite', outs = [].slice.call(document.querySelectorAll('[data-tout]')), label = document.querySelector('[data-treg]');
    var names = { ko: { polite: 'Polite · 존댓말', casual: 'Casual · 반말' }, ja: { polite: 'Polite · 丁寧語', casual: 'Casual · タメ口' } };
    var draw = function () {
      langs.forEach(function (b) { b.setAttribute('style', b.getAttribute('data-lang') === lang ? onS : offS); });
      regs.forEach(function (b) { b.setAttribute('style', b.getAttribute('data-reg') === reg ? onS : offS); });
      outs.forEach(function (o, i) { if (D.tone[i]) o.textContent = D.tone[i][lang][reg]; });
      if (label) label.textContent = names[lang][reg];
    };
    langs.forEach(function (b) { b.addEventListener('click', function () { lang = b.getAttribute('data-lang'); draw(); }); });
    regs.forEach(function (b) { b.addEventListener('click', function () { reg = b.getAttribute('data-reg'); draw(); }); });
  }
})();
