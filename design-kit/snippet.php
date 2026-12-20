<?php
// Code Snippets > 새 스니펫(PHP, "프런트엔드에서만 실행"). build-sample.mjs 가 생성 — 직접 고치지 말 것.
add_action('wp_head', function () {
  if (!is_singular('post')) return;
  echo <<<'MGK_CSS'
<style id="mgk-css">
/* 뭉게 본문 컴포넌트 키트 (접두어 mgk-). 외부 의존 없음.
   [A] 새 컴포넌트  [B] 지금 발행된 마크업 보정(B만 따로 넣어도 된다)
   다크모드는 사이트 토글(html.dark / data-wp-dark-mode-active)을 따른다. */
.entry-content{--mgk-ink:#1b2333;--mgk-mut:#56606f;--mgk-surface:#f5f7fb;--mgk-raise:#fff;--mgk-line:#dfe4ee;
  --mgk-accent:#3552c8;--mgk-on-accent:#fff;--mgk-good:#08704d;--mgk-bad:#b02a47;--mgk-mark:#e8edff}
html.dark .entry-content,html[data-wp-dark-mode-active] .entry-content{--mgk-ink:#eceef3;--mgk-mut:#a9b0bd;--mgk-surface:#1b212e;
  --mgk-raise:#232b3a;--mgk-line:#323b4d;--mgk-accent:#8fa6ff;--mgk-on-accent:#0d1220;--mgk-good:#4fd6a4;--mgk-bad:#ff8fa3;--mgk-mark:#2a3358}

/* ───── [A] 컴포넌트 ───── */
.entry-content .mgk-box{margin:0 0 2rem;padding:18px 20px;border-radius:14px;background:var(--mgk-surface);border:1px solid var(--mgk-line);color:var(--mgk-ink);word-break:keep-all;overflow-wrap:anywhere}
.entry-content .mgk-title{display:block;margin:0 0 10px;font-size:1.02rem;font-weight:800;line-height:1.4;color:var(--mgk-ink)}
.entry-content .mgk-box ul,.entry-content .mgk-box ol{margin:0;padding-left:1.2em}
.entry-content .mgk-box li{margin:.35em 0;line-height:1.65}
.entry-content .mgk-box p{margin:0}
.entry-content a:focus-visible,.entry-content summary:focus-visible,.entry-content input:focus-visible,.entry-content .mgk-scroll:focus-visible{outline:2px solid var(--mgk-accent);outline-offset:2px}

/* 핵심 요약 */
.entry-content .mgk-summary{background:var(--mgk-mark);border-color:transparent}
.entry-content .mgk-summary li::marker{color:var(--mgk-accent)}

/* 목차 · FAQ 접기 */
.entry-content details.mgk-toc summary,.entry-content .mgk-faq summary{cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center;justify-content:space-between;gap:12px;list-style:none}
.entry-content details.mgk-toc summary::-webkit-details-marker,.entry-content .mgk-faq summary::-webkit-details-marker{display:none}
.entry-content details.mgk-toc summary::after,.entry-content .mgk-faq summary::after{content:"";flex:none;width:8px;height:8px;border:solid var(--mgk-accent);border-width:0 2px 2px 0;transform:rotate(45deg)}
.entry-content details.mgk-toc[open]>summary::after,.entry-content .mgk-faq details[open]>summary::after{transform:rotate(225deg)}
.entry-content details.mgk-toc{padding-block:6px}
.entry-content .mgk-toc a{display:block;padding:5px 0;text-decoration:none}
.entry-content .mgk-faq{margin:0 0 2rem}
.entry-content .mgk-faq details{border-bottom:1px solid var(--mgk-line)}
.entry-content .mgk-faq summary{padding:10px 2px;line-height:1.5;color:var(--mgk-ink)}
.entry-content .mgk-faq details>p{margin:0;padding:0 2px 16px}

/* 비교표: 모바일 가로 스크롤 + 첫 열 고정 */
.entry-content .mgk-scroll{overflow-x:auto;margin:0;border:1px solid var(--mgk-line);border-radius:12px;background:var(--mgk-raise)}
.entry-content .mgk-scroll table{display:table;width:100%;min-width:max-content;margin:0!important;padding:0!important;border:0!important;border-radius:0;box-shadow:none;border-collapse:separate!important;border-spacing:0!important;overflow:visible!important;font-size:.92rem;font-variant-numeric:tabular-nums}
.entry-content .mgk-scroll.mgk-scroll :is(th,td):not(#_){padding:11px 14px;border:0;border-bottom:1px solid var(--mgk-line);text-align:left;white-space:nowrap;background:var(--mgk-raise)!important;color:var(--mgk-ink)}
.entry-content .mgk-scroll.mgk-scroll thead th:not(#_):not(#__){background:var(--mgk-surface)!important;font-weight:800}
.entry-content .mgk-scroll tr>:first-child{position:sticky;left:0;z-index:1;white-space:normal;min-width:6.5em;max-width:10em;font-weight:700;box-shadow:-2px 0 0 var(--mgk-raise),1px 0 0 var(--mgk-line)}
.entry-content .mgk-scroll tbody tr:last-child>*{border-bottom:0}
.entry-content .mgk-hint{margin:6px 2px 2rem;font-size:.82rem;color:var(--mgk-mut)}
.entry-content .mgk-nohint{margin-bottom:2rem}

/* 단계 카드 (순서가 정보라서 번호를 씀) */
.entry-content ol.mgk-steps{list-style:none;margin:0 0 2rem;padding:0;counter-reset:s}
.entry-content ol.mgk-steps>li{counter-increment:s;display:grid;grid-template-columns:34px 1fr;gap:0 14px;margin:0 0 10px;padding:16px;border:1px solid var(--mgk-line);border-radius:14px;background:var(--mgk-surface);color:var(--mgk-ink)}
.entry-content ol.mgk-steps>li::before{content:counter(s);grid-row:span 2;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:var(--mgk-accent);color:var(--mgk-on-accent);font-weight:800}
.entry-content ol.mgk-steps b{line-height:34px}
.entry-content ol.mgk-steps span{grid-column:2;line-height:1.65;color:var(--mgk-mut)}

/* 체크리스트 */
.entry-content .mgk-check ul{list-style:none;padding:0}
.entry-content .mgk-check label{display:flex;gap:12px;align-items:flex-start;min-height:44px;padding:8px 0;cursor:pointer}
.entry-content .mgk-check input{flex:none;width:20px;height:20px;margin:3px 0 0;accent-color:var(--mgk-accent)}
.entry-content .mgk-check input:checked+span{color:var(--mgk-mut);text-decoration:line-through}
.entry-content .mgk-count{display:block;margin-top:8px;font-size:.85rem;color:var(--mgk-mut)}

/* 장단점 */
.entry-content .mgk-proscons{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));margin:0 0 2rem}
.entry-content .mgk-proscons .mgk-box{margin:0}
.entry-content .mgk-pros .mgk-title{color:var(--mgk-good)}
.entry-content .mgk-cons .mgk-title{color:var(--mgk-bad)}

/* 계산기 CTA · 다음 글 */
.entry-content a.mgk-cta,.entry-content a.mgk-next{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin:0 0 2rem;padding:18px 20px;border-radius:14px;text-decoration:none;word-break:keep-all}
.entry-content a.mgk-cta{background:var(--mgk-accent);color:var(--mgk-on-accent)}
.entry-content a.mgk-cta strong{display:block;font-size:1.08rem;color:inherit}
.entry-content a.mgk-cta small{display:block;font-size:.86rem;line-height:1.5;margin-top:2px}
.entry-content a.mgk-cta .mgk-btn{flex:none;padding:10px 18px;border-radius:999px;background:var(--mgk-on-accent);color:var(--mgk-accent);font-weight:800}
.entry-content a.mgk-next{border:1px solid var(--mgk-line);background:var(--mgk-raise);color:var(--mgk-ink)}
.entry-content a.mgk-next small{display:block;color:var(--mgk-mut);margin-bottom:2px}
.entry-content a.mgk-next strong{color:var(--mgk-ink);line-height:1.5}
.entry-content a.mgk-cta:hover,.entry-content a.mgk-next:hover{filter:brightness(1.06);text-decoration:none}

/* 쿠팡 카드 개선안: 고지는 위에 한 번, 링크 한 줄당 한 상품 */
.entry-content .mgk-shop{padding:14px 16px}
.entry-content .mgk-shop .mgk-disc{margin:0 0 6px;font-size:.82rem;line-height:1.5;color:var(--mgk-mut)}
.entry-content .mgk-shop a{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:48px;border-top:1px solid var(--mgk-line);color:var(--mgk-ink);text-decoration:none}
.entry-content .mgk-shop a b{flex:none;color:var(--mgk-accent);font-size:.9rem}

/* 읽기 진행 막대 (사이트의 .mg-progress 가 없을 때만 kit.js 가 만든다) */
.mgk-progress{position:fixed;inset:0 0 auto 0;height:3px;z-index:99999;transform-origin:0 50%;transform:scaleX(0);background:#3552c8}

/* ───── [B] 지금 마크업 보정 ───── */
/* FAQ: 답과 다음 질문이 붙어 보이는 문제 */
.entry-content .mg-faq .mg-faq-item{padding:14px 0;border-bottom:1px solid var(--mgk-line)}
.entry-content .mg-faq .mg-faq-q{margin:0 0 6px}
.entry-content .mg-faq .mg-faq-a{margin:0}
/* 데스크톱 본문 폭: 한 줄 약 70자 → 45자 안팎 */
@media (min-width:1025px){
  body.single-post .entry-content{max-width:740px;margin-inline:auto}
  body.single-post .article-post-thumbnail.kadence-thumbnail-ratio-1-2{padding-bottom:320px}
  body.single-post .article-post-thumbnail img{width:100%;height:320px;object-fit:cover}
  body.single-post h1.entry-title{font-size:2.4rem;line-height:1.3;text-wrap:balance}
}
@media (prefers-reduced-motion:reduce){.mgk-progress{transition:none}}

</style>
MGK_CSS;
}, 99);
add_action('wp_footer', function () {
  if (!is_singular('post')) return;
  echo <<<'MGK_JS'
<script id="mgk-js">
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

</script>
MGK_JS;
}, 99);
