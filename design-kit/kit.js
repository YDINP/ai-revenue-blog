/* 뭉게 컴포넌트 키트 최소 JS. 없어도 글은 그대로 읽힌다. */
(function () {
  function run() {
    var root = document.querySelector('.entry-content');
    if (!root) return;
    var $$ = function (s, el) { return Array.prototype.slice.call((el || root).querySelectorAll(s)); };

    // 1) 표: 스크롤 상자로 감싸고, 실제로 넘칠 때만 안내
    $$('table').forEach(function (t) {
      var w = t.parentElement;
      if (!w.classList.contains('mgk-scroll')) {
        w = document.createElement('div'); w.className = 'mgk-scroll';
        t.parentNode.insertBefore(w, t); w.appendChild(t);
      }
      var hint = document.createElement('p'); hint.className = 'mgk-hint'; hint.textContent = '표를 옆으로 밀면 나머지 열이 보입니다 →';
      w.parentNode.insertBefore(hint, w.nextSibling);
      var sync = function () {
        var over = w.scrollWidth > w.clientWidth + 1;
        hint.hidden = !over; w.classList.toggle('mgk-nohint', !over);
        if (over) { w.tabIndex = 0; w.setAttribute('role', 'region'); w.setAttribute('aria-label', '가로로 넘기는 표'); }
      };
      sync(); addEventListener('resize', sync);
    });

    // 2) 기존 .mg-faq 를 접기로 (원본 글은 그대로, 화면에서만)
    var faq = $$('.mg-faq .mg-faq-item');
    if (faq.length) {
      faq[0].parentNode.classList.add('mgk-faq');
      faq.forEach(function (item) {
        var q = item.querySelector('.mg-faq-q'), a = item.querySelector('.mg-faq-a');
        if (!q || !a) return;
        var d = document.createElement('details'), s = document.createElement('summary'), p = document.createElement('p');
        s.textContent = q.textContent; p.innerHTML = a.innerHTML; d.appendChild(s); d.appendChild(p);
        item.parentNode.replaceChild(d, item);
      });
    }

    // 3) 체크리스트 상태 저장
    $$('.mgk-check').forEach(function (box, i) {
      var key = 'mgk-check:' + location.pathname + ':' + i, inputs = $$('input', box), saved = [];
      try { saved = JSON.parse(localStorage.getItem(key)) || []; } catch (e) {}
      var count = document.createElement('span'); count.className = 'mgk-count'; count.setAttribute('aria-live', 'polite'); box.appendChild(count);
      var paint = function () {
        var on = inputs.map(function (x) { return x.checked; });
        count.textContent = on.filter(Boolean).length + ' / ' + on.length + ' 완료';
        try { localStorage.setItem(key, JSON.stringify(on)); } catch (e) {}
      };
      inputs.forEach(function (x, n) { x.checked = !!saved[n]; x.addEventListener('change', paint); });
      paint();
    });

    // 4) 목차: 사이트 위젯(.mg-toc)이 없을 때만
    var hs = $$('h2');
    var slot = root.querySelector('[data-mgk-toc]');
    if (slot && hs.length > 2 && !root.querySelector('.mg-toc')) {
      var d = document.createElement('details'); d.className = 'mgk-box mgk-toc';
      d.open = matchMedia('(min-width:783px)').matches;
      d.innerHTML = '<summary>목차 (' + hs.length + ')</summary><ol></ol>';
      hs.forEach(function (h, i) {
        if (!h.id) h.id = 'sec-' + (i + 1);
        var li = document.createElement('li'), a = document.createElement('a');
        a.href = '#' + h.id; a.textContent = h.textContent; li.appendChild(a); d.lastChild.appendChild(li);
      });
      slot.replaceWith(d);
    }

    // 5) 읽기 진행 막대: 사이트 막대가 없을 때만
    if (!document.querySelector('.mg-progress')) {
      var bar = document.createElement('div'); bar.className = 'mgk-progress'; bar.setAttribute('aria-hidden', 'true');
      document.body.appendChild(bar);
      var draw = function () {
        var r = root.getBoundingClientRect(), total = r.height - innerHeight;
        bar.style.transform = 'scaleX(' + (total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0) + ')';
      };
      addEventListener('scroll', draw, { passive: true }); draw();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
