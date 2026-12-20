// sample.html(모든 컴포넌트)과 snippet.php(Code Snippets 용)를 만든다.  node build-sample.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const here = (f) => new URL(f, import.meta.url);
const css = readFileSync(here('kit.css'), 'utf8'), js = readFileSync(here('kit.js'), 'utf8');
const faq = [
  ['예금과 적금 금리가 같으면 이자도 같나요?', '아닙니다. 적금은 늦게 넣은 돈일수록 이자가 붙는 기간이 짧습니다.'],
  ['월 30만 원 적금, 연 4%면 세전 이자는 얼마인가요?', '12개월 단리 기준 78,000원입니다. 30만 × 4% ÷ 12 × (12+11+…+1).'],
];
const ld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
const body = `
<div class="mgk-box mgk-summary"><strong class="mgk-title">3줄 요약</strong><ul>
<li>같은 연 4%라도 적금 이자는 예금의 절반 남짓(약 54%)입니다.</li>
<li>월 30만 원 12개월: 적금 세전 78,000원, 예금 360만 원은 144,000원.</li>
<li>목돈이 있으면 예금, 매달 모으면 적금이 맞습니다.</li></ul></div>
<div data-mgk-toc></div>
<h2>예금과 적금, 실제 이자 비교</h2>
<div class="mgk-scroll"><table><thead><tr><th scope="col">구분</th><th scope="col">넣는 방식</th><th scope="col">원금</th><th scope="col">세전 이자</th><th scope="col">세후 이자(15.4%)</th></tr></thead>
<tbody><tr><th scope="row">정기예금</th><td>처음에 한 번</td><td>3,600,000원</td><td>144,000원</td><td>121,824원</td></tr>
<tr><th scope="row">적금</th><td>매월 30만 원 × 12</td><td>3,600,000원</td><td>78,000원</td><td>65,988원</td></tr></tbody></table></div>
<a class="mgk-cta" href="https://mungge.com/tools/"><span><strong>내 금액으로 이자 계산하기</strong><small>예·적금 계산기, 입력 3개면 세후 수령액</small></span><span class="mgk-btn">계산기 열기</span></a>
<h2>가입 순서</h2>
<ol class="mgk-steps"><li><b>목적 정하기</b><span>언제 쓸 돈인지 먼저 정합니다. 만기 전 해지하면 약정 금리를 못 받습니다.</span></li>
<li><b>우대조건 확인</b><span>최고금리가 아니라 내가 채울 수 있는 금리를 봅니다.</span></li>
<li><b>보호 한도 확인</b><span>금융회사별 원금과 이자를 합해 1억 원까지 보호됩니다.</span></li></ol>
<h2>가입 전 체크</h2>
<div class="mgk-box mgk-check"><strong class="mgk-title">체크리스트</strong><ul>
<li><label><input type="checkbox"><span>중도해지 금리를 확인했다</span></label></li>
<li><label><input type="checkbox"><span>우대조건을 실제로 채울 수 있다</span></label></li>
<li><label><input type="checkbox"><span>예금자보호 대상인지 봤다</span></label></li></ul></div>
<h2>장단점</h2>
<div class="mgk-proscons"><div class="mgk-box mgk-pros"><strong class="mgk-title">적금의 장점</strong><ul><li>목돈 없이 시작</li><li>자동이체로 저축 습관</li></ul></div>
<div class="mgk-box mgk-cons"><strong class="mgk-title">적금의 단점</strong><ul><li>표시 금리보다 받는 이자가 적음</li><li>납입이 밀리면 이자가 줄 수 있음</li></ul></div></div>
<aside class="mgk-box mgk-shop" aria-label="쿠팡 상품"><p class="mgk-disc">이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p>
<a href="#" rel="noopener sponsored nofollow"><span>가계부 (샘플 링크)</span><b>쿠팡에서 보기</b></a>
<a href="#" rel="noopener sponsored nofollow"><span>통장 정리 파일 (샘플 링크)</span><b>쿠팡에서 보기</b></a></aside>
<h2>자주 묻는 질문</h2>
<div class="mgk-faq">${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<a class="mgk-next" href="https://mungge.com/category/finance/"><span><small>다음에 읽을 글</small><strong>청년이라면 청년미래적금부터 확인</strong></span></a>`;
writeFileSync(here('sample.html'), `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>뭉게 컴포넌트 키트 샘플</title>
<style>body{margin:0;background:#fffdf8;color:#1b2333;font:16px/1.8 Pretendard,"Malgun Gothic",sans-serif;word-break:keep-all}html.dark body{background:#17140f;color:#e6e7ea}.entry-content{max-width:740px;margin:0 auto;padding:24px 18px 80px}h1{font-size:1.6rem;line-height:1.35}h2{font-size:1.3rem;margin:2.2em 0 .8em;line-height:1.4}a{color:#3552c8}html.dark a{color:#8fa6ff}button{min-height:44px;padding:0 14px}
${css}</style></head><body class="single-post"><main class="entry-content"><button type="button" onclick="document.documentElement.classList.toggle('dark')">밝게 / 어둡게</button><h1>예금 적금 차이: 같은 4%인데 이자가 절반인 이유</h1>
${body}</main><script>${js}</script></body></html>`);
if (css.includes('MGK_CSS') || js.includes('MGK_JS')) throw new Error('heredoc 표식 충돌');
writeFileSync(here('snippet.php'), `<?php
// Code Snippets > 새 스니펫(PHP, "프런트엔드에서만 실행"). build-sample.mjs 가 생성 — 직접 고치지 말 것.
add_action('wp_head', function () {
  if (!is_singular('post')) return;
  echo <<<'MGK_CSS'
<style id="mgk-css">
${css}
</style>
MGK_CSS;
}, 99);
add_action('wp_footer', function () {
  if (!is_singular('post')) return;
  echo <<<'MGK_JS'
<script id="mgk-js">
${js}
</script>
MGK_JS;
}, 99);
`);
console.log('sample.html, snippet.php');
