// «Xavfsizlikni baholash»: interaktiv test va so'rovnoma
(function () {
  // Google Forms havolalari (ixtiyoriy). Shaklni yaratgach, havolani shu yerga qo'ying:
  var GOOGLE_FORMS = { test: '', survey: '' };

  var DATA = JSON.parse(document.getElementById('assess-data').textContent);
  var KEY = (function (s) { // javob kaliti sahifa kodida ochiq ko'rinmasligi uchun kodlangan
    return s.split('').map(function (d, i) { return 'ABCD'[(+d - (i * 3) % 4 + 8) % 4]; }).join('');
  })(DATA.k);

  function levelOf(p) {
    if (p >= 75) return { cls: 'high', name: 'Yuqori daraja', text: 'Bilimlaringiz tizimli. Endi ularni keys va treninglarda amaliy qo‘llashga e’tibor bering.' };
    if (p >= 50) return { cls: 'mid', name: 'O‘rta daraja', text: 'Asosiy tushunchalarni bilasiz. «Pedagogik vositalar» bo‘limidagi modullar bilimlaringizni tizimlashtirishga yordam beradi.' };
    return { cls: 'low', name: 'Past daraja', text: 'Maxsus kursning 1–5-modullaridan boshlashni tavsiya qilamiz. Kursdan so‘ng testni qayta topshiring.' };
  }
  function ring(p, color) {
    var c = 2 * Math.PI * 70, off = c * (1 - p / 100);
    return '<div class="ring"><svg viewBox="0 0 160 160"><circle cx="80" cy="80" r="70" fill="none" stroke="#EEF2F8" stroke-width="14"/>' +
      '<circle cx="80" cy="80" r="70" fill="none" stroke="' + color + '" stroke-width="14" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + c.toFixed(1) + '" data-off="' + off.toFixed(1) + '"/></svg>' +
      '<div class="val"><b>' + p + '</b><span>BALL / 100</span></div></div>';
  }
  function animateRing(root) {
    var el = root.querySelector('[data-off]');
    if (el) requestAnimationFrame(function () { setTimeout(function () { el.style.transition = 'stroke-dashoffset 1s ease'; el.setAttribute('stroke-dashoffset', el.getAttribute('data-off')); }, 50); });
    root.querySelectorAll('.bar i[data-w]').forEach(function (b) { setTimeout(function () { b.style.width = b.getAttribute('data-w') + '%'; }, 80); });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function save(kind, rec) {
    try { var all = JSON.parse(localStorage.getItem('xivc-' + kind) || '[]'); all.push(rec); localStorage.setItem('xivc-' + kind, JSON.stringify(all.slice(-10))); } catch (e) { }
  }
  function history(kind) { try { return JSON.parse(localStorage.getItem('xivc-' + kind) || '[]'); } catch (e) { return []; } }
  function sendBtn(url) { return url ? '<a class="btn btn-dark" href="' + url + '" target="_blank" rel="noopener">Natijani tadqiqotchiga yuborish</a>' : ''; }
  var COLORS = { low: '#E25563', mid: '#F5A524', high: '#0EA5A0' };

  // ---------- Tabs ----------
  var tabs = document.querySelectorAll('.tabs button');
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      tabs.forEach(function (x) { x.setAttribute('aria-selected', x === t ? 'true' : 'false'); });
      document.querySelectorAll('[data-pane]').forEach(function (p) { p.hidden = p.getAttribute('data-pane') !== t.getAttribute('data-tab'); });
    });
  });
  if (location.hash === '#sorovnoma') { var sb = document.querySelector('[data-tab=survey]'); if (sb) sb.click(); }

  // ---------- TEST ----------
  var T = document.getElementById('test-app');
  var st = { i: 0, ans: new Array(DATA.q.length).fill(null), stage: '', group: '' };

  function testIntro() {
    var h = history('test');
    var last = h.length ? '<div class="note teal" style="margin-top:18px">Ushbu qurilmadagi oxirgi natija: <b>' + h[h.length - 1].score + ' ball</b> (' + esc(h[h.length - 1].stage || '—') + ', ' + h[h.length - 1].date + ')</div>' : '';
    T.innerHTML =
      '<div class="quiz-body">' +
      '<div class="qn">Kognitiv komponent · 20 savol · 100 ball</div>' +
      '<div class="qt">Internet-risklar bo‘yicha bilimingizni tekshiring</div>' +
      '<p class="muted" style="margin-bottom:22px">' + esc(DATA.ti) + ' Test taxminan 15 daqiqa davom etadi. Ism-familiya so‘ralmaydi.</p>' +
      '<div class="grid g2" style="gap:16px">' +
      '<div class="field"><label for="t-stage">Bosqich</label><select id="t-stage"><option>Boshlang‘ich diagnostika</option><option>Oraliq nazorat</option><option>Yakuniy diagnostika</option><option>Mustaqil tekshiruv</option></select></div>' +
      '<div class="field"><label for="t-group">Guruh (ixtiyoriy)</label><input id="t-group" placeholder="Masalan: 101-guruh" maxlength="40"></div>' +
      '</div>' + last + '</div>' +
      '<div class="quiz-foot"><span class="muted" style="align-self:center;font-size:14px">Javoblar faqat sizning qurilmangizda hisoblanadi</span><button class="btn btn-primary" id="t-start">Testni boshlash →</button></div>';
    document.getElementById('t-start').onclick = function () {
      st.stage = document.getElementById('t-stage').value; st.group = document.getElementById('t-group').value.trim();
      st.i = 0; st.ans.fill(null); testQ();
    };
  }
  function testQ() {
    var q = DATA.q[st.i], n = DATA.q.length, done = st.ans.filter(function (a) { return a !== null; }).length;
    T.innerHTML =
      '<div class="quiz-top"><b>' + (st.i + 1) + ' / ' + n + '</b><div class="progress"><i style="width:' + (done / n * 100) + '%"></i></div><span class="muted" style="font-size:14px">' + done + ' ta javob</span></div>' +
      '<div class="quiz-body"><div class="qn">' + (st.i + 1) + '-savol</div><div class="qt">' + esc(q.q) + '</div><div class="opts" role="radiogroup">' +
      q.o.map(function (o, k) { return '<button class="opt" role="radio" aria-checked="' + (st.ans[st.i] === k) + '" data-k="' + k + '"><span class="l">' + 'ABCD'[k] + '</span><span>' + esc(o) + '</span></button>'; }).join('') +
      '</div></div>' +
      '<div class="quiz-foot"><button class="btn btn-line" id="t-prev"' + (st.i === 0 ? ' disabled' : '') + '>← Oldingi</button>' +
      (st.i < n - 1 ? '<button class="btn btn-dark" id="t-next"' + (st.ans[st.i] === null ? ' disabled' : '') + '>Keyingi →</button>'
        : '<button class="btn btn-primary" id="t-finish"' + (done < n ? ' disabled' : '') + '>Natijani ko‘rish</button>') + '</div>';
    T.querySelectorAll('.opt').forEach(function (b) {
      b.onclick = function () {
        if (st.lock) return;
        st.ans[st.i] = +b.getAttribute('data-k');
        if (st.i < n - 1) { st.lock = true; testQ(); setTimeout(function () { st.lock = false; st.i++; testQ(); }, 260); } else testQ();
      };
    });
    var p = document.getElementById('t-prev'); if (p) p.onclick = function () { st.i--; testQ(); };
    var nx = document.getElementById('t-next'); if (nx) nx.onclick = function () { st.i++; testQ(); };
    var f = document.getElementById('t-finish'); if (f) f.onclick = testResult;
    T.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function testResult() {
    var right = st.ans.map(function (a, i) { return 'ABCD'[a] === KEY[i]; });
    var score = right.filter(Boolean).length * 5, L = levelOf(score);
    save('test', { score: score, stage: st.stage, group: st.group, date: new Date().toLocaleDateString('uz-UZ') });
    T.innerHTML = '<div class="result">' + ring(score, COLORS[L.cls]) +
      '<span class="level ' + L.cls + '">' + L.name + '</span>' +
      '<p style="max-width:560px;margin:16px auto 0;color:var(--ink-2)">' + L.text + '</p>' +
      '<p style="margin-top:26px;font-weight:800">Savollar bo‘yicha natija</p>' +
      '<div class="wrong-list">' + right.map(function (r, i) { return '<span class="' + (r ? 'ok' : 'no') + '" title="' + (i + 1) + '-savol: ' + (r ? 'to‘g‘ri' : 'noto‘g‘ri') + '">' + (i + 1) + '</span>'; }).join('') + '</div>' +
      '<p class="muted" style="font-size:14px;margin-top:10px">Yashil — to‘g‘ri, qizil — noto‘g‘ri javob. To‘g‘ri javoblar test qayta topshirilishi mumkinligi sababli ko‘rsatilmaydi.</p>' +
      '<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:28px"><button class="btn btn-line" id="t-again">Qayta topshirish</button>' + sendBtn(GOOGLE_FORMS.test) + '<a class="btn btn-dark" href="vositalar.html">Kurs modullariga o‘tish →</a></div></div>';
    document.getElementById('t-again').onclick = testIntro;
    animateRing(T);
    T.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  if (T) testIntro();

  // ---------- SURVEY ----------
  var S = document.getElementById('survey-app');
  var LBL = ['Mutlaqo qo‘shilmayman', 'Qo‘shilmayman', 'Ikkilanaman', 'Qo‘shilaman', 'To‘liq qo‘shilaman'];
  var COMP = [
    { name: 'Kognitiv', items: [0, 1, 2] },
    { name: 'Motivatsion-qadriyatli', items: [3, 4, 5] },
    { name: 'Operatsion-faoliyatli', items: [6, 7, 8, 9] },
    { name: 'Refleksiv', items: [11] },
    { name: 'Ta’lim muhitiga baho', items: [10] }
  ];
  function surveyForm() {
    S.innerHTML = '<div class="quiz-top"><b>12 ta mulohaza</b><div class="progress"><i id="s-prog"></i></div><span class="muted" style="font-size:14px" id="s-count">0 / 12</span></div>' +
      '<div class="quiz-body"><p class="muted" style="margin-bottom:8px">' + esc(DATA.si) + '</p>' +
      '<p style="font-size:14px;color:var(--ink-3);margin-bottom:20px"><b>Shkala:</b> 1 — mutlaqo qo‘shilmayman · 2 — qo‘shilmayman · 3 — ikkilanaman · 4 — qo‘shilaman · 5 — to‘liq qo‘shilaman</p>' +
      '<div class="likert">' + DATA.s.map(function (t, i) {
        return '<fieldset class="lk" style="border:1px solid var(--line)"><legend class="sr-only">' + (i + 1) + '-mulohaza</legend><p><span class="code-pill">' + (i + 1) + '</span><span>' + esc(t) + '</span></p><div class="scale">' +
          LBL.map(function (l, k) { return '<label><input type="radio" name="s' + i + '" value="' + (k + 1) + '"><span><b>' + (k + 1) + '</b>' + l + '</span></label>'; }).join('') + '</div></fieldset>';
      }).join('') + '</div></div>' +
      '<div class="quiz-foot"><span class="muted" style="align-self:center;font-size:14px">So‘rovnoma anonim</span><button class="btn btn-primary" id="s-done" disabled>Natijani ko‘rish</button></div>';
    S.addEventListener('change', function () {
      var n = S.querySelectorAll('input:checked').length;
      document.getElementById('s-prog').style.width = (n / 12 * 100) + '%';
      document.getElementById('s-count').textContent = n + ' / 12';
      document.getElementById('s-done').disabled = n < 12;
    });
    document.getElementById('s-done').onclick = surveyResult;
  }
  function surveyResult() {
    var v = DATA.s.map(function (_, i) { return +S.querySelector('input[name=s' + i + ']:checked').value; });
    var rows = COMP.map(function (c) {
      var m = c.items.reduce(function (a, i) { return a + v[i]; }, 0) / c.items.length;
      return { name: c.name, mean: m, pct: Math.round((m - 1) / 4 * 100) };
    });
    var main = rows.slice(0, 4), total = Math.round(main.reduce(function (a, r) { return a + r.pct; }, 0) / 4), L = levelOf(total);
    save('survey', { score: total, date: new Date().toLocaleDateString('uz-UZ') });
    var weakest = main.slice().sort(function (a, b) { return a.pct - b.pct; })[0];
    S.innerHTML = '<div class="result">' + ring(total, COLORS[L.cls]) +
      '<span class="level ' + L.cls + '">O‘z-o‘zini baholash: ' + L.name.toLowerCase() + '</span>' +
      '<div class="bars">' + rows.map(function (r) {
        return '<div class="bar-row"><div class="top"><span>' + r.name + '</span><span>' + r.mean.toFixed(1).replace('.', ',') + ' / 5</span></div><div class="bar"><i data-w="' + r.pct + '"></i></div></div>';
      }).join('') + '</div>' +
      '<div class="note blue" style="max-width:560px;margin:26px auto 0;text-align:left">Eng ko‘p e’tibor talab qiladigan yo‘nalish: <b>' + weakest.name + '</b>. ' +
      ({ 'Kognitiv': 'Kurs modullari va testdan boshlang.', 'Motivatsion-qadriyatli': 'Treninglar va qadriyatli munozaralarda faol qatnashing.', 'Operatsion-faoliyatli': 'Keys-topshiriqlar va «5 qadamli algoritm»ni mashq qiling.', 'Refleksiv': 'Refleksiv kundalik yuriting va o‘z onlayn odatlaringizni tahlil qiling.' }[weakest.name]) + '</div>' +
      '<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:28px"><button class="btn btn-line" id="s-again">Qayta to‘ldirish</button>' + sendBtn(GOOGLE_FORMS.survey) + '<a class="btn btn-dark" href="vositalar.html#keyslar">Keys-topshiriqlarga o‘tish →</a></div></div>';
    document.getElementById('s-again').onclick = function () { var c = S.cloneNode(false); S.parentNode.replaceChild(c, S); S = c; surveyForm(); };
    animateRing(S);
    S.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  if (S) surveyForm();
})();
