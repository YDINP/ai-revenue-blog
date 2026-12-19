// 뭉게 신규 계산기 5종 공용 조각 — 기존 /tools/ 계산기(.dpc 디자인)와 같은 마크업·CSS 를 쓴다.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const HERE = path.dirname(fileURLToPath(import.meta.url));
export const DPC_CSS = fs.readFileSync(path.join(HERE, 'dpc.css'), 'utf8').trim();

const EXTRA_CSS = `
.dpc .chk{display:flex;align-items:center;gap:8px;font-size:14px;color:var(--text);margin:4px 0 12px}
.dpc .chk input{width:auto;accent-color:#0c9c6b}
.dpc table.tb{width:100%;border-collapse:collapse;font-size:13.5px;margin:8px 0 12px}
.dpc table.tb th,.dpc table.tb td{border:1px solid var(--line);padding:7px 9px;text-align:left;color:var(--text)}
.dpc table.tb th{background:var(--surface2);font-weight:700}
.dpc .src{font-size:12.5px;color:var(--dim);margin-top:18px;line-height:1.65}
.dpc .src a{color:var(--teal)}
.dpc .frow.one{grid-template-columns:1fr}
.dpc .grp{font-size:13px;font-weight:800;color:var(--mut);margin:14px 0 6px}
.dpc ul.rel{list-style:none;padding:0;margin:8px 0 12px;display:grid;gap:8px}
.dpc ul.rel a{display:block;padding:10px 12px;border:1px solid var(--line);border-radius:12px;color:var(--text);text-decoration:none;font-size:14px;background:var(--surface)}
.dpc ul.rel a:hover{border-color:var(--teal)}
.dpc ul.rel small{display:block;color:var(--dim);font-size:12px;margin-top:2px}
`;

// port-tools-to-mungge.mjs 와 같은 보정 CSS (Kadence 제목 숨김, WP Dark Mode 플러그인 대응)
const HIDE_THEME_TITLE = '.entry-hero,.page-hero-section{display:none!important}';
const DARK_MODE_FIX = [
  '.dpc .grad{-webkit-background-clip:text!important;background-clip:text!important}',
  'html.wp-dark-mode-active .dpc .seg-btn{background:transparent!important}',
  'html.wp-dark-mode-active .dpc .seg-btn small{color:inherit!important;opacity:.72}',
  'html.wp-dark-mode-active .dpc .seg-btn.active{background:var(--grad)!important;color:#fff!important}',
  'html.wp-dark-mode-active .dpc .seg-btn.active small{color:#fff!important;opacity:.8}',
].join('\n');

export const PRELUDE = `const won=n=>Math.round(n).toLocaleString('ko-KR')+'원';
const cint=v=>parseFloat(String(v).replace(/[^0-9.]/g,''))||0;
function fmtInput(el){const raw=el.value.replace(/[^0-9]/g,'');el.value=raw?parseInt(raw,10).toLocaleString('ko-KR'):'';}
const $=id=>document.getElementById(id);
function setT(id,t){const e=$(id);if(e)e.textContent=t;}
function showOut(scroll){$('out').style.display='block';if(scroll){const h=$('resHead');h.focus();$('out').scrollIntoView({behavior:'smooth',block:'start'});}}
`;

export function field(id, cap, value, opts = {}) {
  const fmt = opts.plain ? '' : ' oninput="fmtInput(this)"';
  return `<div class="fld"><span class="cap">${cap}</span><input id="${id}" inputmode="numeric" aria-label="${cap}" value="${value}"${fmt}></div>`;
}
export function select(id, cap, options, onchange = '') {
  const o = options.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
  return `<div class="fld"><span class="cap">${cap}</span><select id="${id}" aria-label="${cap}"${onchange ? ` onchange="${onchange}"` : ''}>${o}</select></div>`;
}

// 결과 카드: hero(큰 숫자) + kpi 3칸 + 내역표
export function resultCard({ heroLbl, kpis, rows, totalRow }) {
  const k = kpis.map(([l, id]) => `<div class="kpi"><div class="l">${l}</div><div class="v" id="${id}">–</div></div>`).join('');
  const r = rows.map(([l, id, em]) => `<div class="brk-row"><span>${l}${em ? ` <em>${em}</em>` : ''}</span><b id="${id}">–</b></div>`).join('');
  return `<div class="card" id="out">
  <div class="card-h"><span class="n">2</span><h2 id="resHead" tabindex="-1">계산 결과</h2></div>
  <div class="hero-lbl" id="hero-lbl">${heroLbl}</div>
  <div class="res-hero"><span class="big grad" id="r-main">–</span><span class="permo" id="r-unit">원</span></div>
  <div class="hero-sent" id="r-sent"></div>
  <div class="kpis">${k}</div>
  <div class="brk"><div class="brk-t">계산 내역</div>${r}${totalRow ? `<div class="brk-row total"><span>${totalRow[0]}</span><b id="${totalRow[1]}">–</b></div>` : ''}</div>
</div>`;
}

export function faqLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  };
}

// 페이지 본문(.dpc) — vat-calculator 와 같은 구조에서 뉴스레터 CTA(구 lifeflow 소스, 깨진 ingest 함수)만 뺀다
// 관련 글·계산기 내부 링크 묶음 — related: [[href, 제목, 설명]]
export function relatedBlock(related) {
  if (!related || !related.length) return '';
  return `<h2>함께 보면 좋은 글·계산기</h2>\n<ul class="rel">${related.map(([h, t, d]) => `<li><a href="${h}">${t}${d ? `<small>${d}</small>` : ''}</a></li>`).join('')}</ul>`;
}

export function pageBody({ eyebrow, h1pre, h1grad, sub, inputCard, result, content, disc, sources, related }) {
  const src = `<p class="src"><b>근거·기준일</b><br>${sources.map((s) => (s.url ? `${s.t} — <a href="${s.url}" target="_blank" rel="noopener nofollow">${s.url}</a>` : s.t)).join('<br>')}</p>`;
  return `<div class="dpc">
<div class="wrap">
<span class="eyebrow"><span class="dot"></span>${eyebrow}</span>
<h1>${h1pre} <span class="grad">${h1grad}</span></h1>
<p class="sub">${sub}</p>
${inputCard}
${result}
<div class="content">
${content}
${relatedBlock(related)}
</div>
${src}
<p class="disc">${disc}</p>
</div>
</div>`;
}

export function inputCard(inner, tip) {
  return `<form id="calcForm" onsubmit="event.preventDefault();calc(true)">
<div class="card">
<div class="card-h"><span class="n">1</span><h2>값 입력</h2></div>
${inner}
<div class="strat"><button type="submit" class="go">계산하기</button></div>
<p class="tip">${tip}</p>
</div>
</form>`;
}

// ── WP 본문 조립 (port-tools-to-mungge.mjs 의 buildContent/scriptTag 와 동일 방식) ──
function scriptTag(js) {
  if (!js.includes('&')) return `<script>\n${js}\n</script>`;
  const b64 = Buffer.from(js, 'utf8').toString('base64');
  return `<script>(0,eval)(new TextDecoder().decode(Uint8Array.from(atob("${b64}"),c=>c.charCodeAt(0))))</script>`;
}

export function buildContent({ body, js, ld }) {
  const parts = [`<style>${HIDE_THEME_TITLE}\n${DPC_CSS}\n${EXTRA_CSS}\n${DARK_MODE_FIX}</style>`, body];
  for (const x of ld) parts.push(`<script type="application/ld+json">${JSON.stringify(x)}</script>`);
  parts.push(scriptTag(PRELUDE + js));
  return `<!-- wp:html -->\n${parts.join('\n')}\n<!-- /wp:html -->`;
}
