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

// ── 글 끝 계산기 CTA·다음 글 카드 (2026-12-20 생성 233편, CTA 24 · 다음 글 233) ──
add_filter('the_content', function ($c) {
  if (!is_singular('post') || !in_the_loop() || !is_main_query()) return $c;
  static $m = [
    15=>['','','/2026-02-05-frontend-trends-2026-react-nextjs-ai/','2026 프론트엔드 트렌드: React19 Next15'],
    16=>['','','/2026-02-04-git-github-beginner-guide-2026/','2026년 Git & GitHub 완벽 입문 가이드: 초보자도 10분만에 시작'],
    17=>['','','/2026-02-05-frontend-trends-2026-react-nextjs-ai/','2026 프론트엔드 트렌드: React19 Next15'],
    18=>['','','/2026-02-06-python-automation-beginners-guide/','Python 자동화 5분 완성: 실무 예제 5가지'],
    21=>['','','/2026-02-07-game-engine-comparison-2026/','2026 게임엔진 비교: Unity·Unreal·Godot'],
    23=>['','','/2026-02-14-dev-nextjs-deployment-guide-5-methods-comparison-2026/','Next.js 배포 5가지 방법 비교: Vercel, AWS, Docker 실전 가이드'],
    24=>['','','/2026-02-24-dev-supabase-practical-guide-2026-realtime-auth/','Supabase 사용법 2026: 인증·실시간 DB 실전 가이드 (Firebase 대안)'],
    26=>['','','/2026-02-26-game-2026-indie-game-monetization-reality-5-truths/','인디게임 수익 현실 2026: 스팀 매출 중앙값·1인 개발 수익 5가지 진실'],
    28=>['','','/2026-07-01-game-indie-game-marketing-zero-budget-2026-wishlist-growth/','인디게임 개발 로드맵 시리즈 4탄: 0원 마케팅으로 위시리스트 1만 개 모으기'],
    29=>['','','/2026-02-07-domestic-travel-hidden-gems-2026/','국내 숨은 명소 TOP10: 나만 아는 여행지'],
    30=>['','','/2026-06-30-game-indie-game-steam-launch-guide-2026-wishlist-to-launch/','스팀 출시 가이드 2026: 위시리스트→런칭'],
    31=>['','','/2026-02-06-japan-travel-budget-guide-2026/','일본 여행 예산 가이드 2026: 최소비용 플랜'],
    32=>['','','/2026-07-01-game-indie-game-marketing-zero-budget-2026-wishlist-growth/','인디게임 개발 로드맵 시리즈 4탄: 0원 마케팅으로 위시리스트 1만 개 모으기'],
    33=>['','','/2026-07-02-game-game-platform-fees-comparison-2026-steam-epic-mobile-itch/','스팀 수수료 30%, 에픽은 12%? 게임 플랫폼 수수료 비교 2026'],
    34=>['','','/2026-02-25-health-2026-sleep-improvement-scientific-lifestyle-habits-guide/','‘수면 개선: 숙면 1시간 늘리는 과학적 습관 7가지’'],
    35=>['','','/2026-04-13-dev-2026-programming-first-language-selection-goal-based-roadmap/','2026년 프로그래밍 첫 언어 선택: 목표별 실전 로드맵'],
    36=>['','','/2026-05-04-travel-japan-travel-hidden-costs-analysis-2026-city-season-style/','일본 여행 숨은 비용 2026: 도시별 실제 지출'],
    37=>['','','/2026-07-11-ai-gpt-5-6-vs-claude-fable-5-coding-showdown/','GPT-5.6 vs Claude Fable 5: 2026 코딩 AI 최종 대결'],
    38=>['','','/2026-02-07-domestic-travel-hidden-gems-2026/','국내 숨은 명소 TOP10: 나만 아는 여행지'],
    40=>['','','/2026-02-16-health-2026-gi-based-nutrition-guide-blood-sugar-management/','‘혈당지수(GI) 다이어트: 혈당 안정 식품 5가지 조합’'],
    41=>['','','/2026-07-03-game-indie-game-revenue-models-2026-premium-f2p-subscription/','인디게임 수익 모델 완벽 정리 2026: 프리미엄 vs 부분유료 vs 구독 vs 광고'],
    42=>['','','/2026-02-25-health-2026-sleep-improvement-scientific-lifestyle-habits-guide/','‘수면 개선: 숙면 1시간 늘리는 과학적 습관 7가지’'],
    44=>['','','/2026-02-23-travel-korea-hidden-gems-travel-guide-2026-top-10-photo-spots/','국내 숨은 명소 TOP10 2026: 인생샷 명소'],
    45=>['','','/2026-07-05-game-ugc-creator-economy-2026-roblox-uefn-monetization/','로블록스·포트나이트 UGC로 돈 벌기 2026: 크리에이터 이코노미 완전 분석'],
    46=>['','','/2026-07-05-education-personal-branding-guide/','직장인 퍼스널 브랜딩 시작 가이드 (블로그·링크드인)'],
    48=>['','','/2026-02-20-lifestyle-2026-single-household-budget-saving-items-top-15/','2026 1인 가구 생활비 30% 절약 살림템 15'],
    49=>['','','/2026-07-04-game-solo-game-developer-survival-guide-2026-burnout-budget/','1인 게임 개발 생존 가이드 2026: 수익·번아웃·비용 관리의 현실'],
    50=>['','','/2026-03-23-education-2026-self-development-books-top-12-life-changing-must-read-guide/','자기계발 책 추천 2026: 베스트 12권 고르는 법'],
    51=>['','','/2026-07-06-game-game-discord-community-building-2026/','게임 디스코드 커뮤니티 키우기 2026: 0명에서 충성 팬 100명까지'],
    55=>['','','/2026-02-27-health-2026-health-supplements-top-5-comparison-ingredients-efficacy-value/','건강식품 TOP5 비교: 성분·효과·가성비 완벽정리'],
    56=>['','','/2026-07-06-game-steam-next-fest-guide-2026-wishlist-boost/','스팀 넥스트 페스트 2026: 위시리스트 폭발시키는 데모 준비 체크리스트'],
    57=>['','','/2026-02-27-travel-2026-essential-travel-packing-checklist-63-items-category-guide/','2026년 여행 필수 준비물 완벽 체크리스트: 카테고리별 63가지 추천 아이템'],
    58=>['','','/2026-07-07-game-ai-coding-tools-indie-game-development-2026-cursor-claude-code/','게임 AI코딩 2026: Cursor·Claude Code'],
    63=>['','','/2026-07-11-review-local-llm-gpu-mini-pc-2026/','로컬 LLM 돌리는 GPU·미니PC 추천 (2026): VRAM이 전부다'],
    66=>['','','/2026-07-05-game-generative-ai-indie-game-development-2026-cost-cut-controversy/','생성형 AI로 인디게임 개발비 줄이기 2026: 절감 효과와 개발자 논쟁'],
    71=>['','','/2026-07-11-ai-search-seo-ai-overview-perplexity-2026/','AI 검색 시대, 블로그 SEO 완벽 대응법 (2026): AI 오버뷰·퍼플렉시티'],
    74=>['','','/2026-07-08-lifestyle-minimal-utility-consumption/','고물가 시대 ‘가볍게 살자’: 효용 중심 미니멀 소비법'],
    75=>['','','/2026-07-11-ai-agent-side-income-2026/','AI 에이전트로 사이드 수익 만들기 (2026): 현실적인 5가지 방법'],
    78=>['','','/2026-07-05-education-personal-branding-guide/','직장인 퍼스널 브랜딩 시작 가이드 (블로그·링크드인)'],
    79=>['','','/2026-07-06-game-roblox-game-development-beginner-guide-2026/','로블록스 게임 만들기 입문 2026: Roblox Studio부터 수익화까지'],
    85=>['','','/2026-07-07-lifestyle-low-sugar-zero-sugar-eating/','같은 음식도 다르게: 저당·제로슈거 식습관 가이드'],
    86=>['','','/2026-07-11-dev-frontend-trends-2026-rsc-react-compiler-typescript/','2026 프론트엔드 트렌드: RSC·컴파일러 핵심'],
    88=>['','','/2026-07-08-education-data-certificate-sqld-adsp-guide/','비전공자도 따는 데이터 자격증 SQLD·ADsP 완벽 가이드'],
    89=>['','','/2026-07-11-game-indie-game-concept-prototype-2026-from-idea-to-vertical-slice/','게임 기획 로드맵 2026: 아이디어→수직슬라이스'],
    96=>['','','/2026-07-11-ai-gpt-5-6-vs-claude-fable-5-coding-showdown/','GPT-5.6 vs Claude Fable 5: 2026 코딩 AI 최종 대결'],
    97=>['','','/2026-05-04-travel-japan-travel-hidden-costs-analysis-2026-city-season-style/','일본 여행 숨은 비용 2026: 도시별 실제 지출'],
    110=>['','','/2026-07-08-lifestyle-minimal-utility-consumption/','고물가 시대 ‘가볍게 살자’: 효용 중심 미니멀 소비법'],
    113=>['','','/2026-07-12-review-headset-noise-cancelling-recommendation-2026/','재택 헤드셋 추천 2026: 노이즈캔슬링 고르기'],
    116=>['','','/2026-07-12-lifestyle-car-camping-chabak-beginner-guide-2026/','2026 차박 입문 완벽 가이드: 초보 필수 장비 & 명소'],
    119=>['','','/2026-07-12-review-desk-setup-monitor-arm-usb-c-hub-2026/','데스크 셋업 추천 2026: 모니터암·스탠딩데스크'],
    122=>['','','/2026-07-05-travel-jeju-seogwipo-coastal-trekking-course/','제주 서귀포 해안 트레킹 3박 4일 슬로우 여행 코스'],
    124=>['','','/2026-07-14-education-electrical-certificate-2026-guide/','2026 전기기사 자격증 취업 로드맵'],
    125=>['','','/2026-07-11-game-indie-game-failure-reasons-2026-postmortem-lessons/','인디게임은 왜 실패하는가 2026: 데이터로 본 3가지 침몰 원인과 회피법'],
    126=>['','','/2026-07-11-education-national-tomorrow-learning-card-free-ai-coding/','국민내일배움카드 0원으로 AI·코딩 배우기 2026'],
    131=>['','','/2026-07-11-travel-hometown-love-donation-tax-benefit-guide/','고향사랑기부제 가이드: 세액공제+답례품'],
    132=>['/tools/freelancer-tax-calculator/','프리랜서 3.3% 계산기','/2026-07-11-ai-multi-agent-orchestration-guide-2026/','AI 멀티 에이전트 오케스트레이션 완벽 가이드 (2026)'],
    141=>['','','/2026-07-13-game-revenue-comparison-2026-steam-mobile-web/','게임 수익 비교 2026: 스팀·모바일·웹 어디가 돈이 되나'],
    142=>['','','/2026-07-07-game-steam-upcoming-games-2026-h2-wishlist/','2026년 하반기 스팀 기대 신작 총정리: 위시리스트 필수 게임'],
    144=>['','','/2026-07-14-ai-side-income-systems-2026-guide/','2026 AI 부업 가이드: 월 100만원 5가지 시스템'],
    146=>['','','/2026-07-12-travel-korea-waterpark-2026-top-comparison/','전국 워터파크 비교 2026 TOP10: 가격·혼잡도·추천'],
    147=>['','','/2026-07-15-game-solo-developer-tax-business-guide-2026/','게임 개발 세금 완벽정리 2026: 1인 개발자 사업자등록·종합소득세 가이드'],
    148=>['/tools/salary-calculator/','연봉 실수령액 계산기','/2026-07-15-game-free-game-assets-tools-2026/','무료 게임 에셋 총정리 2026: 0원으로 시작하는 그래픽·사운드·폰트'],
    152=>['/tools/freelancer-tax-calculator/','프리랜서 3.3% 계산기','/2026-07-14-review-mechanical-keyboard-recommendation-2026/','기계식 키보드 추천 2026: 축·무선 고르는 법'],
    155=>['','','/2026-07-14-finance-financial-literacy-first-salary-beginner-guide/','사회초년생 금융문맹 탈출 로드맵 2026: 첫 월급부터 이렇게'],
    160=>['','','/2026-07-15-game-game-developer-salary-income-reality-2026/','게임 개발자 연봉 2026: 신입vs시니어 실수령액'],
    170=>['','','/information-processing-engineer-practical-2026-h2/','‘정보처리기사 실기 일정 2026 3회, 접수 단 4일’'],
    173=>['','','/steam-reviews-sales-correlation-2026/','스팀 리뷰 수로 판매량 추정하기: 박스라이터 배수와 매출 역산법 2026'],
    174=>['','','/2026-07-13-travel-gangneung-sokcho-1night2days-2026/','강릉·속초 1박2일 여름 코스 2026: KTX 2시간, 성수기 피하는 법'],
    177=>['','','/steam-store-page-conversion-optimization-2026/','스팀 상점 페이지 전환율 최적화 완전 가이드 2026'],
    178=>['/tools/exchange-rate-calculator/','환율 계산기','/2026-07-14-game-localization-revenue-indie-guide-2026/','게임 현지화가 매출을 바꾼다 2026: 인디 개발자 로컬라이징 가이드'],
    182=>['/tools/dday-calculator/','D-day 계산기','/2026-07-15-travel-summer-budget-overseas-2026/','여름 해외여행 추천 가성비 TOP: 2026 저렴한 여름 휴가지 비교'],
    2156=>['','','/indie-game-ad-revenue-iaa-ecpm-2026/','인디게임 광고 수익의 현실 2026: 보상형·전면·배너 eCPM과 국가별 단가'],
    2476=>['','','/2026-07-15-game-ai-game-development-monetization-2026/','AI 게임 개발 수익, 2026년 실제로 얼마나 가능한가'],
    2832=>['','','/2026-07-26-review-claude-opus-5-complete-guide-performance-usage-2026/','Claude Opus 5 완벽 가이드 2026: 성능·실전 활용·AI 도구 비교'],
    3044=>['','','/2026-07-23-game-phaser-3-advanced-collision-physics-animation-2026/','Phaser 3 실전 프로젝트: 충돌·물리·애니메이션 완벽 마스터 2026'],
    3051=>['','','/2026-07-29-dev-open-weight-models-license-vram-guide-2026/','오픈웨이트 모델 완벽 가이드 2026: 개념·라이선스 함정·로컬 실행 VRAM까지'],
    3139=>['','','/2026-08-02-dev-zero-trust-security-guide-2026/','제로 트러스트 보안 완벽 정리 2026: 개념·6대 원칙·도입 4단계'],
    3145=>['','','/2026-07-14-travel-travel-card-comparison-2026/','해외여행 트래블카드 비교 2026: 수수료 총정리'],
    3148=>['','','/2026-08-03-ai-pelican-riding-a-bicycle-benchmark-guide-2026/','자전거 탄 펠리컨 벤치마크 완벽 정리 2026: LLM 실력을 재는 밈이 된 이유'],
    3167=>['','','/2026-07-12-review-headset-noise-cancelling-recommendation-2026/','재택 헤드셋 추천 2026: 노이즈캔슬링 고르기'],
    3242=>['/tools/electricity-bill-calculator/','전기요금 계산기','/2026-08-08-finance-jeonse-deposit-guarantee-insurance-2026-changes/','전세보증보험 2026: 보증료 40만원 지원과 임대보증 요건 강화 총정리'],
    3287=>['','','/2026-07-14-lifestyle-home-cafe-starter-guide-2026/','홈카페 시작 가이드: 예산별 장비·원두 고르기'],
    3319=>['/tools/dday-calculator/','D-day 계산기','/2026-08-18-lifestyle-beolcho-agency-2026-cost-timing-guide/','벌초대행 2026 비용·시기·업체 선택 총정리 — 농협 8만원 vs 민간 20만원, 어디에 맡길까'],
    3322=>['','','/2026-08-08-ai-memory-shortage-dram-2026-2027/','2026년 메모리 품귀 총정리 — D램 공급난, 2027년까지 갈까'],
    3367=>['','','/2026-08-20-lifestyle-incheon-airport-parking-2026-chuseok-guide/','인천공항 주차 2026 총정리 — 추석 연휴 예약 시점·요금 비교·주차대행 기준'],
    3578=>['/tools/electricity-bill-calculator/','전기요금 계산기','/2026-08-20-ai-claude-code-usage-limits-2026/','클로드 코드 사용량 제한 총정리 2026 — 한도 계산법과 토큰 아껴 쓰는 법'],
    3615=>['/tools/water-intake-calculator/','물 섭취량 계산기','/2026-07-05-health-nutrition-tracking-apps-top5/','식사 사진만으로 영양 분석, 건강 앱 TOP 5 비교'],
    3705=>['','','/2026-08-30-ai-ai-datacenter-power-regulation-2026/','AI 데이터센터 전력·환경 규제 논란 총정리 (2026년 8월) — 128.9TWh 추정과 전기요금 쟁점'],
    3819=>['','','/2026-09-01-health-flu-vaccination-2026-guide/','독감 예방접종 2026 총정리: 무료 대상·시작일부터 유료 접종 타이밍까지'],
    3834=>['','','/2026-09-20-finance-family-business-inheritance-deduction-2026-reform-guide/','가업상속공제 2026 개편 총정리 — 한도는 1000억으로 오르는데 왜 ‘탈락’ 얘기가 나올까'],
    3847=>['','','/2026-09-05-ai-google-ai-mode-shopping-2026/','2026년 9월 구글 AI 모드 쇼핑 총정리 — 검색과 뭐가 다르고 가격은 어떻게 보이나'],
    3850=>['','','/2026-08-13-finance-disaster-relief-fund-2026-eligibility-application-payment/','재난지원금 2026 총정리 — 고유가 피해지원금 사용기한 8월 31일, 8월 13일 발표 332억은 어가 복구비'],
    3880=>['','','/2026-09-09-ai-local-llm-quantization-guide-2026/','Qwen3.8 기준 2026년 로컬 LLM 양자화 총정리 — 4비트는 버티고 1비트는 무너진다'],
    3883=>['','','/2026-09-09-finance-national-employment-support-2026-reform-k-youth-guarantee/','국민취업지원제도 2026, 청년 지원이 내년 통째로 바뀝니다 — 개편 전 지금 확인할 3가지'],
    3900=>['','','/2026-09-12-finance-shinhan-card-2026-benefits-annual-fee-issuance-guide/','신한카드 2026 혜택·연회비·발급조건 총정리 — 연회비 1만2천원부터 5만원까지, 내 소비 구간으로 고르는 법'],
    3997=>['','','/2026-09-14-finance-mid-rate-living-stability-loan-2026-guide/','2026 중금리 생활안정대출 총정리: 신용점수 기준·1천만 원 한도·금리 5.9~15.27%·신청방법'],
    4014=>['','','/2026-07-20-game-roblox-lootbox-odds-disclosure-korea-law-2026/','로블록스 확률형 아이템 확률 공개 의무화 2026: 한국 게임법이 세계를 바꿨다'],
    4017=>['','','/2026-09-17-finance-refinance-loan-2026-conditions-rates-application-guide/','대환대출 2026 총정리 — 연 7%를 4.5%로, 조건·한도·갈아타기 신청방법'],
    4023=>['/tools/gift-tax-calculator/','증여세 계산기','/2026-09-19-finance-naeil-baeum-card-2026-limit-application-attendance-guide/','국민내일배움카드 2026 총정리 — 5년 300만원 한도부터 고용24 신청·출석 관리까지'],
    4100=>['','','/2026-09-08-finance-citizen-safety-insurance-2026-coverage-claim-guide/','시민안전보험 2026 보장항목·청구방법 총정리 — 보험료 0원인데 안 찾아가면 그냥 사라집니다'],
    4423=>['','','/2026-09-12-ai-claude-18-plus-age-verification-2026/','2026년 클로드 만 18세 이상 제한 총정리 — 7월 8일부터 무엇이 바뀌었나'],
    4426=>['','','/2026-09-27-finance-small-loan-emergency-loan-2026-conditions-limit-rate-guide/','소액대출 2026 총정리 — 비상금대출 조건·한도·금리, 내 상황에 맞는 곳 고르는 법'],
    4432=>['','','/2026-09-28-finance-caregiver-insurance-2026-coverage-premium-comparison-guide/','간병보험 2026 총정리 — 파견형 vs 현금형, 보장 조건·보험료 구조·가입 전 체크 7가지'],
    4436=>['','','/2026-09-28-ai-ai-copyright-lawsuit-openai-microsoft-briefs-2026/','AI 저작권 소송 총정리 2026년 9월 — 작가·언론 vs 마이크로소프트·OpenAI 공개 서면 핵심'],
    4439=>['/tools/unemployment-benefit-calculator/','실업급여 계산기','/2026-09-29-finance-inclusive-loan-2026-conditions-limit-rate-application-guide/','포용대출 2026 총정리: 연 4.9%·최대 2,000만원인데 승인율 25.8%, 거절 전 확인할 것'],
    4446=>['','','/2026-09-30-ai-gpt-6-1-sol-performance-price-vs-gpt-6-2026/','GPT-6.1 솔 총정리 2026년 9월 — 성능·가격, GPT-6과 달라진 3가지'],
    4449=>['','','/2026-09-30-finance-employment-insurance-2026-self-employed-parental-leave-guide/','2026년 고용보험 총정리: 9월 개편안부터 자영업자 가입 조건·육아휴직급여 변경까지'],
    4456=>['','','/2026-10-01-ai-gemini-4-argon-performance-price-vs-gpt-6-astra-2026/','2026년 제미나이 4 아르곤 총정리 — 성능·가격, GPT-6 아스트라와 무엇이 다른가'],
    4459=>['','','/2026-10-01-finance-silson-insurance-2026-5th-generation-switch-guide/','실손보험 2026 총정리 — 5세대 전환 조건·보험료·갈아타기 판단 기준 (10월 7일부터 네이버·토스 청구)'],
    4463=>['','','/2026-09-19-game-passkey-controversy-2026-adoption-criteria/','패스키 논란 총정리 2026 — 비밀번호 대체재의 진짜 문제점과 도입 판단 기준 5가지'],
    4466=>['','','/2026-10-02-finance-kb-kookmin-card-2026-benefits-annual-fee-issuance-guide/','국민카드 2026 혜택·연회비·발급조건 총정리: 카드 고르기 전 확인할 5가지'],
    4469=>['','','/2026-10-03-finance-tax-credit-2026-year-end-settlement-items-conditions-guide/','2026 세액공제 총정리: 결혼·월세·의료비부터 기업 R&D까지 항목별 조건과 신청 방법'],
    4474=>['','','/2026-08-07-dev-seedance-2-5-korea-launch-2026/','시댄스 2.5 한국 정식 출시 — 30초 원테이크 영상 생성, 2026년 8월 정리'],
    4477=>['','','/2026-10-04-finance-climate-card-2026-price-postpaid-end-climate-pass-switch/','기후동행카드 2026 총정리: 권종별 가격·후불 정산·9월 종료 후 기후동행패스로 갈아타는 법'],
    4490=>['','','/2026-10-06-finance-transit-card-2026-k-pass-refund-conditions-application-guide/','2026 교통카드 총정리: K-패스 환급 조건·신청 4단계, 기후동행카드 종료 후 뭘로 갈아탈까'],
    4493=>['','','/2026-10-02-ai-pi-1-0-ai-coding-agent-durable-mode-figma-mcp-2026/','Pi 1.0 AI 코딩 에이전트 총정리 2026년 — Durable 모드·Figma MCP 차단 논란 점검법'],
    4496=>['','','/2026-10-08-finance-credit-card-income-deduction-2026-guide/','신용카드 소득공제 2026 총정리 — 공제 구조·결제수단 고르는 법·연말정산 신청 절차'],
    4499=>['','','/2026-08-10-review-windows11-default-apps-ram-usage-2026/','2026년 윈도우11 메모리 낭비, 기본 앱이 RAM 먹는 이유와 대응법'],
    4502=>['','','/2026-10-09-finance-narasarang-card-2026-hana-ibk-benefit-comparison/','나라사랑카드 2026 은행별 비교: 하나 최대 10만8천원 vs IBK 1만원, 4분기 신규 발급 전에 볼 것'],
    4513=>['','','/2026-10-06-dev-developer-burnout-causes-and-remedies-2026/','2026년 개발자 번아웃 총정리 — State of Devs 흐름으로 본 탈진 원인과 대처법'],
    4516=>['','','/2026-10-10-finance-lotto-subscription-2026-unranked-application-guide/','로또청약 2026 총정리: 무순위 청약 자격·일정·신청방법과 메달리스트 특공 논란'],
    4520=>['','','/2026-10-12-dev-bitwarden-dual-license-self-hosting-guide-2026/','Bitwarden 듀얼 라이선스 총정리 2026년 — 셀프호스팅 영향과 점검 5단계'],
    4526=>['','','/2026-10-13-dev-browser-fingerprinting-tracking-blocking-guide-2026/','브라우저 핑거프린팅 총정리 2026년판 — 쿠키 없는 추적 원리와 차단 방법 5단계'],
    4532=>['','','/2026-10-09-ai-deepseek-v4-1-flash-review-pricing-2026/','딥시크 V4.1 플래시 총정리 2026 — 성능·가격·V4 프로 종료, 업계가 조용한 이유'],
    4535=>['','','/2026-10-12-finance-housing-pension-2026-guide-conditions-payment-application/','주택연금 2026 총정리 — 가입 조건·월 지급액 확인법과 구상채권 1,269억 원이 말해주는 것'],
    4538=>['','','/2026-10-15-ai-ai-agent-hacking-isolation-monitoring-failures-2026/','2026년 10월 금융권 AI 해킹 총정리 — 격리·모니터링이 뚫린 원인과 대응법'],
    4541=>['','','/2026-10-15-finance-unemployment-benefit-2026-conditions-amount-application-guide/','실업급여(구직급여) 2026 총정리: 하루 상한 68,100원, 180일 조건과 신청 4단계'],
    4544=>['','','/2026-10-14-dev-ai-game-development-harness-workflow-2026/','2026년 AI 게임 개발 총정리 — 하네스 설계와 실전 워크플로 5단계'],
    4547=>['','','/2026-10-16-finance-mortgage-loan-2026-conditions-limit-rate-comparison/','담보대출 2026 총정리: 코픽스 3.43% 급등 뒤 주택담보대출 조건·한도·금리 비교'],
    4551=>['','','/2026-10-16-ai-opencode-2-0-open-source-ai-coding-agent-2026/','OpenCode 2.0 총정리 2026년 — 오픈소스 AI 코딩 에이전트, 무엇이 달라졌나'],
    4554=>['/tools/loan-calculator/','대출 이자 계산기','/2026-10-17-finance-nh-nonghyup-card-2026-benefits-annual-fee-issuance-guide/','농협카드 2026 혜택·연회비·발급조건 총정리 — 신청 전 공식 홈페이지에서 확인할 6가지와 AI 결제 실험'],
    4558=>['','','/2026-10-03-game-git-3-sha256-default-explained-2026/','Git 3.0 SHA-256 기본값 총정리 — 2026년 무엇이 바뀌고 왜 논란인가'],
    4561=>['','','/2026-10-18-finance-check-card-2026-issuance-conditions-benefits-loan-rate-guide/','체크카드 2026 총정리 — 발급 조건·혜택 트렌드, 10월부터 대출 우대금리 실적도 인정'],
    4564=>['','','/2026-10-19-game-opencode-kimsuky-abuse-incident-response-2026/','OpenCode 해킹 사고 총정리 2026년 — 유출 아닌 악용, 영향과 지금 할 조치'],
    4567=>['','','/2026-10-19-finance-parental-benefit-2026-conditions-application-amount/','부모급여 2026 조건·신청방법·지급액 총정리: 0세 월 100만원, ’60일 규칙’과 신청 없이 받는 시대'],
    4570=>['','','/2026-10-17-dev-muse-spark-open-mlx-mac-local-guide-2026/','뮤즈 스파크 오픈 총정리 2026년 10월 — 816B 성능·라이선스, 맥 MLX 로컬 실행법'],
    4573=>['','','/2026-10-20-finance-night-work-allowance-2026-conditions-calculation-unpaid-guide/','야간수당 2026 총정리: 밤 10시~새벽 6시 근무 지급 조건·시간 계산법·미지급 시 대처법'],
    4576=>['','','/2026-10-10-review-cloudflare-deno-acquisition-deploy-jsr-impact-2026/','클라우드플레어 Deno 인수 총정리 2026년 10월 — Deno Deploy·JSR 영향과 대응'],
    4579=>['','','/2026-10-21-finance-modu-green-card-2026-issuance-benefits-application-guide/','모두의그린카드 2026 총정리 — 발급 조건·혜택·신청방법, 교통비 환급과 에코머니를 카드 한 장으로'],
    4582=>['','','/2026-10-21-dev-go-emergency-update-ca-key-distrust-response-2026/','2026년 10월 Go 긴급 업데이트 총정리 — CA 키 8개 차단 이유와 대응법'],
    4585=>['','','/2026-10-22-finance-pension-insurance-2026-national-pension-premium-vs-pension-savings-guide/','연금보험 2026 총정리 — 국민연금 ‘연금보험료’와 연금저축보험, 헷갈리면 손해 보는 3가지 차이'],
    4588=>['','','/2026-10-18-ai-claude-ecdsa-curve-origins-nist-seed-backdoor-2026/','2026년 10월 클로드가 밝힌 ECDSA 곡선 기원 총정리 — NIST 시드 백도어 의혹의 결말'],
    4591=>['','','/2026-10-23-finance-youth-tomorrow-savings-account-2026-conditions-application-support/','청년내일저축계좌 2026 가입 조건·신청방법·지원금 총정리 — 만기자 4명 중 1명이 지원금을 놓친 이유'],
    4595=>['','','/2026-10-23-dev-csharp-card-game-rules-engine-mtg-design-2026/','2026년 C# 카드게임 개발 총정리 — 매직 더 개더링식 규칙 엔진 설계법 5단계'],
    4598=>['','','/2026-10-24-finance-year-end-tax-settlement-2026-changes-child-card-deduction-guide/','2026년 귀속 연말정산 달라지는 점: 자녀 있으면 카드공제 한도 최대 400만원, 조건·신청방법 총정리'],
    4602=>['','','/2026-10-25-dev-brotli-rce-cve-2026-111497-nodejs-python-patch-2026/','2026년 10월 Brotli RCE(CVE-2026-111497) 총정리 — Node.js·Python 수정 버전과 패치 순서'],
    4605=>['','','/2026-10-25-finance-fetal-insurance-2026-timing-riders-premium-guide/','태아보험 2026 총정리: 가입 시기·필수 특약·보험료 비교법, 금감원 고지 분쟁 사례까지'],
    4608=>['','','/2026-10-24-ai-iphone-hacking-ad-spyware-ios-defense-2026-10/','2026년 10월 아이폰 해킹 총정리 — 광고 감염 공격 방식과 iOS 대응 3단계'],
    4611=>['','','/2026-10-26-finance-childbirth-support-2026-region-amount-application/','출산지원금 2026 지역별 비교 — 수원·구리·부산 지급액과 신청 기한 한눈에'],
    4614=>['','','/2026-10-27-ai-anthropic-ipo-s1-revenue-loss-governance-developer-impact-2026/','앤트로픽 IPO S-1 총정리 2026년 10월 — 매출·적자·지배구조와 개발자 영향'],
    4617=>['','','/2026-10-27-finance-government-employees-pension-2026-age-65-ruling-guide/','공무원연금 2026 총정리 — 헌재 ’65세 지급’ 합헌 이후 수급 조건·연금액 구조·소득공백 대비법'],
    4621=>['','','/2026-10-28-ai-google-genie-4-world-model-game-development-2026/','구글 Genie 4 총정리 2026년 10월 — 월드모델이 게임 개발을 바꿀 4가지 지점'],
    4629=>['','','/2026-10-28-finance-fire-insurance-2026-coverage-conditions-premium-guide/','화재보험 2026 총정리 — 소공인 전용 상품 출시, 가입 조건·보장 범위·보험료 비교 기준'],
    4632=>['','','/2026-10-29-ai-gemini-4-carbon-overview-developer-guide-2026/','Gemini 4 Carbon 총정리 2026년 10월 — 성능·가격·개발자 활용법 확인 포인트'],
    4633=>['','','/2026-10-26-dev-game-server-50k-ccu-c-multiplayer-tickrate-2026/','2026년 게임 서버 동접 5만 명 설계 총정리 — C 멀티플레이 틱레이트 최적화'],
    4635=>['','','/2026-11-05-finance-busan-small-business-energy-voucher-2026-guide/','부산 소상공인 에너지바우처 2026: 신청기간 12월 15일까지 연장, 사용처·지급액 총정리'],
    4638=>['','','/2026-10-20-game-macos-15-8-2-opengl-bug-games-apps-guide-2026/','2026년 10월 macOS 15.8.2 OpenGL 오류 총정리 — 게임·앱 영향과 대응법'],
    4639=>['','','/2026-11-06-finance-national-pension-reform-2026-expected-amount-guide/','2026 국민연금 개편 총정리: 소득대체율 43%·감액기준 519만 원, 내 예상수령액 조회방법'],
    4642=>['','','/2026-11-05-ai-legacy-code-modernization-ai-tech-debt-2026/','2026년 레거시 코드 현대화 정리: AI는 40년 기술부채를 정말 청산할까'],
    4644=>['','','/2026-11-07-finance-retirement-pension-reform-2026-irp-dc-checklist/','2026년 퇴직연금 제도 변경 총정리: 사외적립 의무화·기금형 도입, IRP·DC형 가입자가 지금 점검할 5가지'],
    4656=>['','','/2026-10-22-review-php2shell-php-critical-vulnerability-patch-guide-2026/','PHP2Shell 총정리 2026년 10월 — PHP 치명적 취약점 2건 영향 범위와 긴급 패치 방법'],
    4659=>['/tools/unemployment-benefit-calculator/','실업급여 계산기','/2026-11-08-finance-livelihood-benefit-criteria-amount-increase-2026-guide/','2026년 생계급여 선정기준·지급액 총정리: 내년 1인 87만 5,533원 인상과 신청방법'],
    4661=>['','','/2026-11-08-ai-claude-code-dont-ask-again-secret-leak-settings-audit-2026/','2026년 Claude Code ‘Don’t Ask Again’ 비밀번호 노출 점검법: 설정 파일 5단계'],
    4666=>['','','/2026-11-10-finance-employment-insurance-reform-2026-eligibility-premium-check-guide/','2026년 고용보험 개편 총정리: 가입조건·보험료 재원 변화·조회방법까지 한 번에'],
    4667=>['','','/2026-11-11-ai-claude-fable-5-2-one-shot-game-dev-guide-2026/','2026년 11월 Claude Fable 5.2로 게임 한 번에 만들기: AI 게임개발 실전 가이드'],
    4672=>['','','/2026-11-11-finance-k-pass-modu-card-refund-guide-2026/','2026년 K-패스(모두의카드) 환급 조건·신청방법·환급률 총정리: 월 15회 기준부터 어르신 통합카드까지'],
    4674=>['','','/2026-11-06-dev-openssh-musl-password-bypass-alpine-check-2026/','2026년 11월 OpenSSH 비밀번호 인증 우회 취약점 총정리: Alpine·musl 서버 점검법'],
    4679=>['','','/2026-11-12-finance-hyundai-card-recommendation-benefits-annual-fee-guide-2026/','2026년 현대카드 추천 가이드: 혜택·연회비·발급조건 비교 전에 확인할 5가지'],
    4682=>['','','/2026-11-14-dev-rust-1-100-release-never-type-upgrade-guide-2026/','Rust 1.100 출시 총정리(2026년 11월): never 타입 안정화와 업그레이드 방법'],
    4687=>['','','/2026-11-14-finance-housing-benefit-criteria-amount-application-guide-2026/','2026 주거급여 선정기준·지급액 총정리: 기준임대료 인상분부터 신청방법까지'],
    4690=>['','','/2026-11-15-dev-lovable-vibe-coding-app-security-checklist-2026/','2026년 Lovable 앱 개인정보 유출 논란, 바이브코딩 앱 보안 점검법 7단계'],
    4695=>['/tools/loan-calculator/','대출 이자 계산기','/2026-11-15-finance-whole-life-insurance-surrender-value-liquidation-guide-2026/','2026년 종신보험 해지환급금 vs 유동화: 깨기 전에 비교할 가입조건 총정리'],
    4698=>['','','/2026-11-10-review-claude-fable-5-2-mythos-5-2-benchmark-price-2026/','2026년 11월 Claude Fable 5.2·Mythos 5.2 총정리: 벤치마크·가격·차이점'],
    4703=>['','','/2026-11-16-finance-household-loan-regulation-2026-dsr-limit-guide/','2026년 가계대출 규제 총정리: 총량 목표 3.0% 완화부터 DSR·고정금리 주담대 점검까지'],
    4706=>['','','/2026-11-17-review-qwen4-max-benchmark-pricing-guide-2026/','Qwen4-Max 총정리 2026년 11월: 성능·벤치마크·가격·사용법 확인 가이드'],
    4709=>['','','/2026-11-17-finance-lotte-card-recommendation-benefits-annual-fee-2026/','2026년 롯데카드 추천 3종: 혜택·연회비·발급 전 확인할 것 총정리'],
    4726=>['','','/2026-11-18-finance-shinhan-card-recommendation-benefits-annual-fee-2026/','2026년 신한카드 추천 가이드: 혜택·연회비·발급조건 고르는 기준과 지금 점검할 종료 소식'],
    4926=>['','','/2026-11-12-ai-gemini-4-carbon-guide-november-2026/','Gemini 4 Carbon 총정리 2026년 11월: 코딩·연구 성능, 가격, 사용법'],
    4931=>['','','/2026-11-19-finance-health-insurance-premium-2026-dependent-criteria-lookup-guide/','2026년 건강보험료 인상 총정리: 피부양자·직장가입자 조건과 보험료·환급금 조회 방법'],
    4937=>['','','/2026-11-20-ai-anthropic-nasdaq-ipo-ant-2026/','Anthropic 나스닥 상장 총정리 2026: 공모가·시가총액·투자 포인트 3가지'],
    4940=>['','','/2026-11-20-finance-savings-insurance-annuity-conversion-3years-2026/','2026년 저축성보험 만기 후 3년 연금전환 시행: 비과세 조건·해지환급금·가입 전 체크 총정리'],
    4945=>['','','/2026-11-21-ai-riemann-hypothesis-claude-proof-claim-2026/','2026년 11월 리만 가설 증명 주장 총정리: 클로드가 일반화 리만 가설까지 풀었나'],
    4948=>['','','/2026-11-21-finance-credit-card-income-deduction-2026-conditions-limit-calculation/','2026년 신용카드 소득공제 조건·한도·계산법: 연말정산 전 4단계 점검'],
    4954=>['','','/2026-11-07-game-discord-ditching-electron-rust-memory-2026/','Discord가 Electron을 버린 이유: 2026년 11월 Rust 전환과 메모리 290MB 총정리'],
    4959=>['','','/2026-11-22-finance-civil-servant-pension-calculator-guide-2026/','공무원연금 계산기 사용법 2026: 지급률 1.736%로 내 예상 연금액 확인하는 법'],
    4964=>['','','/2026-11-22-ai-mcp-meaning-ai-tool-standard-2026/','MCP 뜻 쉽게 정리: AI가 외부 도구를 쓰는 표준, 2026년 연결 사례 4가지'],
    4969=>['','','/2026-11-23-finance-housing-pension-calculator-2026-expected-monthly-amount-check/','주택연금 계산기 2026: 3월 개편 뒤 예상 수령액 바로 확인하는 5단계'],
    4974=>['','','/2026-11-16-dev-ai-generated-code-open-source-copyright-license-2026/','AI 생성 코드는 오픈소스여야 할까? 2026년 저작권·라이선스 쟁점 총정리'],
    4979=>['','','/2026-11-24-finance-unemployment-benefit-duration-2026-age-insurance-period-days/','실업급여 수급기간 2026: 120~270일, 나이·가입기간별로 내 일수 확인하는 법'],
    4982=>['','','/2026-11-24-ai-jensen-huang-return-nvidia-stock-impact-2026-11/','젠슨 황 복귀 후 엔비디아 주가 영향 정리: 2026년 11월 23일 하루 흐름과 남은 변수'],
    4987=>['','','/2026-11-25-finance-earned-income-tax-credit-application-hometax-ars-2026/','근로장려금 신청방법 2026: 홈택스·모바일·ARS 3가지 경로와 12월 1일 마감 정리'],
    4992=>['/tools/exchange-rate-calculator/','환율 계산기','/2026-11-23-game-gta-6-pc-release-console-exclusive-specs-2026/','GTA 6 PC 출시 2026년 11월 현황: 콘솔 독점 기간 전망과 예상 사양 대비법'],
    4995=>['','','/2026-11-26-finance-unemployment-benefit-job-search-activity-recognition-2026-mileage/','2026년 실업급여 구직활동 인정 기준: 지금의 ‘1~4주 1회’와 새로 도입될 마일리지 비교'],
    5000=>['','','/2026-11-26-ai-ai-agent-beginner-5-steps-2026/','2026년 AI 에이전트 만들기, 초보도 따라 하는 5단계 순서와 도구 고르는 법'],
    5003=>['','','/2026-08-25-lifestyle-kimchi-refrigerator-2026-capacity-cooling-type-guide/','김치냉장고 2026 고르는 법 — 용량·방식별 선택 기준과 김장철 교체 타이밍'],
    5009=>['','','/2026-11-25-dev-python-install-path-setup-guide-2026/','2026년 파이썬 설치 방법: 윈도우·맥 환경변수 PATH 설정까지 한 번에'],
    5012=>['/tools/savings-calculator/','예적금 이자 계산기','/2026-11-27-finance-samsung-card-issuance-requirements-credit-score-income-2026/','삼성카드 발급조건 2026: 신용점수·가처분소득·평잔 기준 한 번에 정리'],
    5018=>['/tools/freelancer-tax-calculator/','프리랜서 3.3% 계산기','/2026-11-28-ai-how-to-start-blog-income-guide-2026/','2026년 블로그 수익 시작하는 법 총정리: 수익 구조 3가지와 애드센스 기준'],
    5023=>['','','/2026-11-28-lifestyle-app-tech-methods-recommendations-2026/','앱테크 2026 방법·추천 총정리: 걷기·퀴즈·설문·포인트 앱, 어떤 조건에 무엇이 맞을까'],
    5026=>['/tools/freelancer-tax-calculator/','프리랜서 3.3% 계산기','/2026-11-30-ai-ai-side-hustle-after-work-2026/','2026년 AI 부업 추천: 직장인이 퇴근 후 할 만한 것들 4가지와 현실 점검'],
    5029=>['','','/2026-11-29-finance-parking-account-recommendation-2026-no-condition-interest/','파킹통장 추천 2026: 조건 없이 이자 주는 곳 고르는 기준 4가지와 금리표 보는 법'],
    5034=>['/tools/freelancer-tax-calculator/','프리랜서 3.3% 계산기','/2026-11-27-game-app-indie-game-monetization-guide-2026/','2026년 앱·인디게임 수익화 가이드: 월 500달러에서 100만 달러까지 가는 전환율 공식'],
    5037=>['','','/2026-07-14-education-accounting-finance-certificates-top5-2026/','2026 재무·회계 자격증 추천 TOP 5'],
    5040=>['','','/2026-12-02-ai-how-to-start-ai-side-hustle-guide-2026/','AI 부업 시작하는 법 총정리 2026년 12월판: 조사 수치로 짚은 5단계 로드맵'],
    5045=>['','','/2026-12-02-finance-fixed-deposit-rate-comparison-12-month-ranking-december-2026/','2026년 12월 정기예금 금리 비교: 12개월 상품 저축은행 4.36%부터 신협까지 순위 정리'],
    5050=>['','','/2026-11-29-dev-coupang-partners-signup-final-approval-2026/','2026년 쿠팡파트너스 가입 방법과 최종 승인 조건: 15만 원 기준과 반려 체크포인트'],
    5053=>['','','/2026-12-04-finance-fixed-deposit-interest-after-tax-calculation-2026/','정기예금 이자 계산 2026: 1천만 원부터 1억까지 세후 금액표와 종합과세 기준'],
    5058=>['','','/2026-11-18-review-gpt-6-2-astra-sol-review-pricing-2026/','GPT-6.2 Astra·Sol 총정리 2026년 11월: 성능·가격·고르는 기준 비교'],
    5061=>['','','/2026-12-05-finance-deposit-rate-comparison-how-to-find-real-bank-rate-2026/','2026년 12월 예금금리 비교: 은행별 최고금리보다 ‘내가 받을 금리’ 찾는 법'],
    5067=>['','','/2026-12-03-game-ebook-side-hustle-start-guide-2026/','2026년 전자책 부업 시작하는 법 총정리: 파일 형식부터 판매처까지 5단계'],
    5070=>['/tools/savings-calculator/','예적금 이자 계산기','/2026-12-06-finance-apptech-recommendation-2026-reward-structure-comparison/','2026년 앱테크 추천 7가지: 걷기·퀴즈·설문 앱, 하루에 얼마씩 쌓일까'],
    5076=>['','','/2026-12-04-ai-tistory-monetization-start-guide-2026/','2026년 티스토리 수익 시작하는 법 총정리: 애드센스 제한 이후 현실 전략'],
    5081=>['/tools/freelancer-tax-calculator/','프리랜서 3.3% 계산기','/2026-12-03-education-office-worker-weekend-part-time-jobs-2026-guide/','직장인 주말 알바 2026 투잡 가이드: 본업 지키며 할 수 있는 일자리 5가지와 고르는 기준'],
    5086=>['','','/2026-12-05-dev-naver-blog-revenue-per-visitor-2026/','2026년 네이버 블로그 수익, 방문자 300명이면 얼마? 채널별 실제 금액 정리'],
    5091=>['/tools/freelancer-tax-calculator/','프리랜서 3.3% 계산기','/2026-07-16-travel-chuseok-2026-domestic-travel-traffic/','추석 연휴 국내여행 2026: 정체 피하는 법'],
    5095=>['','','/2026-12-06-review-how-to-make-ebook-in-one-week-2026/','2026년 전자책 만드는 방법: 초보도 일주일이면 끝나는 7일 제작 일정표'],
    5100=>['','','/2026-12-07-finance-parking-account-rate-comparison-2026-bank-ranking-real-rate/','파킹통장 금리 비교 2026: 최고 연 5%대 상품 4종, 표시 금리 순위보다 중요한 ‘실제 적용 금리’'],
    5164=>['','','/2026-12-08-ai-adsense-revenue-start-guide-2026/','2026년 애드센스 수익 시작하는 법 총정리: 승인부터 수익 구조까지 6단계'],
    5169=>['/tools/freelancer-tax-calculator/','프리랜서 3.3% 계산기','/2026-11-30-lifestyle-side-hustle-methods-recommendations-2026-guide/','2026년 부업 방법·추천 총정리: 평균보다 중앙값, 사기 피하기, 2027년 5월 종합소득세까지'],
    5174=>['','','/2026-12-11-ai-local-llm-coding-setup-guide-2026/','로컬 LLM으로 개발하기 2026: VRAM별 추천 모델·사양·세팅 방법 총정리'],
    5177=>['','','/2026-12-11-lifestyle-work-from-home-side-hustle-types-scam-red-flags-2026/','재택부업 2026 방법·추천 총정리: 유형 4가지와 사기 걸러내는 신호 6가지'],
    5181=>['','','/2026-12-09-dev-geo-meaning-vs-seo-guide-2026/','GEO 뜻 2026년 정리: SEO와 뭐가 다른지 쉽게 비교한 실무 가이드'],
    5186=>['','','/2026-12-12-lifestyle-weekend-part-time-job-guide-2026-rules-tax-refund/','주말 알바 2026 총정리: 고르는 기준, 청소년 근로 규칙, 3.3% 세금 환급까지'],
    5191=>['','','/2026-12-12-ai-blog-monetization-5-ways-ads-to-review-2026/','2026년 블로그 수익화 방법 5가지: 광고부터 체험단까지 구조 비교'],
    5196=>['','','/2026-12-14-lifestyle-dividend-stocks-2026-how-to-pick-etf-guide/','배당주 2026 고르는 법과 추천 총정리: 배당락일·배당성향 확인부터 배당성장 ETF까지'],
    5467=>['','','/2026-12-10-review-youtube-shorts-revenue-3-months-review-2026/','유튜브 쇼츠 수익 후기 2026년판: 3개월 운영 결과 공개 전 꼭 알아야 할 숫자 5가지'],
    5480=>['','','/2026-12-10-finance-pension-savings-fund-guide-2026-how-to-choose/','연금저축펀드 2026년 가입 방법과 추천 기준: 세액공제 최대 99만 원 계산, 펀드·보험 비교'],
    5485=>['','','/2026-12-14-dev-mcp-vs-api-when-to-use-2026/','MCP API 차이 2026년 정리: 언제 MCP를, 언제 API를 직접 써야 할까'],
    5494=>['','','/2026-12-15-ai-chatgpt-plus-vs-pro-plans-december-2026/','ChatGPT 유료 가격 2026년 12월 정리: 플러스와 프로 차이 4가지'],
    5497=>['','','/2026-12-15-lifestyle-smartstore-fee-2026-npay-sales-commission-comparison/','스마트스토어 수수료 2026년 12월 기준: Npay 수수료 5개 등급과 판매수수료 3%·1%가 갈리는 경우'],
    5509=>['','','/2026-12-16-review-ebook-selling-platform-comparison-kmong-taling-class101-2026/','2026년 전자책 판매 플랫폼 비교: 크몽·탈잉·클래스101 수수료와 AI 규정'],
    5585=>['','','/2026-12-18-ai-prompt-engineering-certification-guide-2026/','2026년 프롬프트 엔지니어링 자격증 종류와 취득 방법 정리: 국내 민간자격부터 해외 인증까지'],
    5590=>['/tools/freelancer-tax-calculator/','프리랜서 3.3% 계산기','/2026-12-18-lifestyle-zzantech-methods-recommendations-2026/','짠테크 2026 방법·추천 총정리: 1개월 적금·쿠폰 거래·앱테크, 고르는 기준까지'],
  ];
  $e = $m[get_the_ID()] ?? null;
  if (!$e) return $c;
  $h = '';
  if ($e[0] !== '') $h .= '<a class="mgk-cta" href="' . esc_url($e[0]) . '"><span><strong>' . esc_html($e[1]) . '로 내 숫자 계산하기</strong><small>입력 몇 개면 바로 나옵니다</small></span><span class="mgk-btn">계산기 열기</span></a>';
  if ($e[2] !== '') $h .= '<a class="mgk-next" href="' . esc_url($e[2]) . '"><span><small>다음에 읽을 글</small><strong>' . esc_html($e[3]) . '</strong></span></a>';
  return $h === '' ? $c : $c . "\n<div class=\"mgk-end\">" . $h . '</div>';
}, 20);

// ── 구독 칸에 id: 푸터 section.mg-cta(홈 등), 없으면 글 끝 .mg-sub. 사이트 스크립트가 .mg-sub 를 늦게 붙여도 잡도록 load 뒤 한 번 더 ──
add_action('wp_footer', function () {
  echo "<script>(function(){function f(){var s=document.querySelector('section.mg-cta')||document.querySelector('.mg-sub--cta')||document.querySelector('.mg-sub');if(s&&!document.getElementById('mg-newsletter'))s.id='mg-newsletter';if(location.hash==='#mg-newsletter'&&s)s.scrollIntoView();}f();addEventListener('load',f);})();</script>";
}, 99);
