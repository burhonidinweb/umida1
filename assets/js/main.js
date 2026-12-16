// Umumiy: mobil menyu, faol bo'lim, paydo bo'lish effekti, vosita oynalari
(function () {
  var header = document.querySelector('.site-header');
  var btn = document.querySelector('.menu-btn');
  if (btn) {
    btn.addEventListener('click', function () {
      var open = header.classList.toggle('menu-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.querySelectorAll('.nav a').forEach(function (a) {
      a.addEventListener('click', function () { header.classList.remove('menu-open'); btn.setAttribute('aria-expanded', 'false'); });
    });
  }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  // Raqamli vositalar: batafsil oyna
  var dlg = document.getElementById('tool-dialog');
  if (dlg) {
    var data = JSON.parse(document.getElementById('tools-data').textContent);
    document.querySelectorAll('[data-tool]').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = data[+b.getAttribute('data-tool')];
        dlg.querySelector('.logo-dot').textContent = t.short;
        dlg.querySelector('.logo-dot').style.background = t.color;
        dlg.querySelector('[data-f=name]').textContent = t.name;
        dlg.querySelector('[data-f=sub]').textContent = t.sub;
        dlg.querySelector('[data-f=desc]').textContent = t.desc;
        dlg.querySelector('[data-f=uses]').innerHTML = t.uses.map(function (u) {
          return '<div style="display:flex;gap:10px;align-items:center;margin-top:6px"><span class="code-pill">' + u[0] + '</span><span>' + u[1] + '</span></div>';
        }).join('');
        dlg.querySelector('[data-f=steps]').innerHTML = t.steps.map(function (s) { return '<li>' + s + '</li>'; }).join('');
        dlg.querySelector('[data-f=safe]').textContent = t.safe;
        dlg.showModal();
      });
    });
    dlg.querySelector('.dlg-close').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  }
})();

// Kartalar ustida yumshoq yorug'lik (sichqoncha ortidan)
(function () {
  if (window.matchMedia && matchMedia('(hover: none)').matches) return;
  document.addEventListener('pointermove', function (e) {
    var c = e.target.closest && e.target.closest('.card');
    if (!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });
})();
