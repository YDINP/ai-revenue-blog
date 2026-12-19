// 뭉게 12/20 개편 1~3단계 (research/36 승인분). 사용자가 로그인된 ego 세션의 WP REST 로 실행한다.
//   import { run } from './fix-1220.mjs'; await run(wp, { dry: true, only: 'links' });
//   wp(route, init) → JSON (실패 시 throw). route 는 'posts?…', 'pages/123' 처럼 /wp-json/wp/v2/ 뒤 경로.
// 단계(only): 'links' | 'adfit' | 'forms' (생략하면 셋 다 순서대로).
// 멱등: 넣은 자리에 <!-- mg-fix-1220:<단계> --> 표시를 남기고, 표시가 있으면 건너뛴다.
// 기존 내용은 지우지 않는다 — links 는 덧붙이기, forms 는 정해진 조각의 정확한 치환만(조각이 정확히 1번 있을 때만).
// dry 면 쓰지 않고 바뀔 id·전후 길이·삽입 조각을 찍고 D:/Temp/mungge-fix-1220/ 에 전후 HTML 을 저장한다.
import fs from 'node:fs';
import path from 'node:path';

const OUT = 'D:/Temp/mungge-fix-1220';
const MARK = (stage) => `<!-- mg-fix-1220:${stage} -->`;
const TOOLS_PARENT = 2532;
// 연말정산 5종은 빌드 때 관련 글 블록을 이미 넣어 발행했다
const SKIP_TOOLS = new Set(['year-end-tax-refund-calculator', 'card-deduction-calculator', 'monthly-rent-tax-credit-calculator', 'medical-expense-tax-credit-calculator', 'pension-tax-credit-calculator']);

// ── 매칭 표: 계산기 ↔ 글 제목(태그 제거·엔티티 풀린 제목) 정규식. 제목에 주제어가 직접 있을 때만 잇는다(본문 언급은 안 봄).
//    순서 = 글에 붙일 때 우선순위(구체적인 것 먼저). 확신 낮은 계산기(시간·할인·더치페이·칼로리 소모·단위 등)는 표에 없음.
const MATCH = [
  ['card-deduction-calculator', /(신용카드|카드)\s?(등\s?)?소득공제|카드\s?공제/],
  ['medical-expense-tax-credit-calculator', /의료비/],
  ['monthly-rent-tax-credit-calculator', /월세/, /전환|전세/],
  ['pension-tax-credit-calculator', /연금저축|IRP/],
  ['year-end-tax-refund-calculator', /연말정산|세액공제|소득공제/],
  ['unemployment-benefit-calculator', /실업급여|구직급여/],
  ['severance-calculator', /퇴직금/],
  ['freelancer-tax-calculator', /3\.3\s?%|프리랜서|종합소득세/],
  ['hourly-wage-calculator', /최저임금|최저시급|주휴수당|시급/],
  ['salary-calculator', /연봉|실수령/],
  ['annual-leave-calculator', /연차/],
  ['debt-payoff-calculator', /대환대출|빚\s?갚|부채\s?상환/],
  ['loan-calculator', /대출/, /규제|총량|체크카드/],
  ['savings-calculator', /예금|적금/],
  ['compound-interest-calculator', /복리/],
  ['gift-tax-calculator', /증여/],
  ['brokerage-fee-calculator', /중개수수료|중개보수|복비/],
  ['car-tax-calculator', /자동차세/],
  ['subscription-score-calculator', /청약/],
  ['vat-calculator', /부가세|부가가치세/],
  ['exchange-rate-calculator', /환율|환전|트래블\s?카드/],
  ['gold-price-calculator', /금값|금\s?시세|금\s?투자|금테크/],
  ['electricity-bill-calculator', /전기\s?요금|전기세|누진제/],
  ['bmi-calorie-calculator', /다이어트|BMI|체중/],
  ['water-intake-calculator', /물\s?섭취|수분\s?섭취/],
  ['sleep-calculator', /수면|불면/],
  ['gpa-calculator', /학점|GPA/],
  ['character-count', /자소서|자기소개서|글자\s?수/],
  ['timezone-calculator', /시차/],
  ['age-calculator', /만\s?나이/],
];
const POST_MAX = 3, TOOL_MIN = 2, TOOL_MAX = 4;
// 주제가 다른 글(AI·개발·게임·리뷰, 날짜 없는 옛 슬러그)은 제목에 단어가 걸려도 잇지 않는다(예: «AI 데이터센터 전력» → 전기요금 X)
const POST_OK = (slug) => /^\d{4}-\d\d-\d\d-(finance|lifestyle|health|travel|education)-/.test(slug);

const decode = (s) => String(s).replace(/<[^>]+>/g, '').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const matchTools = (title) => MATCH.filter(([, re, not]) => re.test(title) && !(not && not.test(title))).map(([slug]) => slug);

async function listAll(wp, kind, extra = '') {
  const all = [];
  for (let page = 1; page < 20; page++) {
    let rows;
    try { rows = await wp(`${kind}?per_page=100&page=${page}&_fields=id,slug,title,link,date${extra}`); } catch (e) { if (page > 1) break; throw e; }
    if (!rows.length) break;
    all.push(...rows);
    if (rows.length < 100) break;
  }
  return all;
}

// 허브 카드에서 계산기 이름·이모지·설명을 읽는다(없으면 slug)
async function toolCards(wp) {
  const hub = await wp(`pages/${TOOLS_PARENT}?_fields=id,content`);
  const html = hub.content.rendered || hub.content.raw || '';
  const map = {};
  for (const m of html.matchAll(/<a class="mgt-card" href="(?:https:\/\/mungge\.com)?\/tools\/([a-z0-9-]+)\/">([\s\S]*?)<\/a>/g)) {
    const g = (c) => decode((m[2].match(new RegExp(`class="${c}">([\\s\\S]*?)</span>`)) || [])[1] || '');
    map[m[1]] = { emoji: g('mgt-emoji'), title: g('mgt-title'), desc: g('mgt-desc') };
  }
  return map;
}

// ── 조각 ──
// 글: 테마 CSS 에 기대지 않게 인라인 스타일. 클래식 글(wpautop)에서 <p>/<br> 이 끼지 않도록 한 줄로 만든다.
function postBlock(slugs, cards) {
  const items = slugs.map((s) => { const c = cards[s] || { emoji: '🧮', title: s, desc: '' }; return `<a href="/tools/${s}/" style="display:block;padding:12px 14px;border:1px solid rgba(128,128,128,.3);border-radius:12px;text-decoration:none;color:inherit"><b>${esc(c.emoji)} ${esc(c.title)}</b>${c.desc ? `<span style="display:block;font-size:.88em;opacity:.75;margin-top:2px">${esc(c.desc)}</span>` : ''}</a>`; }).join('');
  return `${MARK('links')}<div class="mg-calc-links" style="margin:2.2rem 0 1rem"><p style="font-weight:800;margin:0 0 .6rem">🧮 이 글과 함께 쓰는 계산기</p><div style="display:grid;gap:8px">${items}</div></div>`;
}
// 계산기: .dpc 안이라 CSS 변수(--line·--text·--dim) 사용
function toolBlock(posts) {
  const items = posts.map((p) => `<li><a href="${esc(new URL(p.link).pathname)}" style="display:block;padding:10px 12px;border:1px solid var(--line,#e5eaf1);border-radius:12px;color:var(--text,inherit);text-decoration:none;font-size:14px">${esc(decode(p.title.rendered))}</a></li>`).join('');
  return `${MARK('links')}<div class="mg-tool-related" style="margin:18px 0 6px"><p style="font-weight:800;margin:0 0 8px">📚 관련 글</p><ul style="list-style:none;padding:0;margin:0;display:grid;gap:8px">${items}</ul></div>\n`;
}

// 글 본문 끝 — 맨 끝에 붙이되, 본문 끝쪽의 «관련 글» 류 h2 블록이 있으면 그 앞
const RELATED_H2 = /<h2[^>]*>\s*(?:<[^>]+>\s*)*(관련 글|함께 읽으면 좋은 글|함께 보면 좋은 글|같이 보면 좋은 글)/;
function insertPost(raw, block) {
  const isBlocks = raw.includes('<!-- wp:');
  const piece = isBlocks ? `\n\n<!-- wp:html -->\n${block}\n<!-- /wp:html -->\n` : `\n\n${block}\n`;
  const m = raw.match(RELATED_H2);
  if (m) {
    let at = m.index;
    if (isBlocks) { const open = raw.lastIndexOf('<!-- wp:', at); if (open >= 0 && !raw.slice(open, at).includes('<!-- /wp:')) at = open; }
    return { html: raw.slice(0, at) + piece.trimStart() + '\n' + raw.slice(at), where: `«${m[1]}» 앞` };
  }
  return { html: raw.replace(/\s*$/, '') + piece, where: '본문 맨 끝' };
}
// 계산기 — 결과 카드(·구독 CTA) 아래, 설명 본문(<div class="content">) 바로 앞
function insertTool(raw, block) {
  const k = '<div class="content">';
  const i = raw.indexOf(k);
  if (i < 0 || raw.indexOf(k, i + 1) >= 0) return null;
  return raw.slice(0, i) + block + raw.slice(i);
}

// ── 공통 저장 ──
function ctx(wp, dry) {
  const cache = new Map(); const log = [];
  fs.mkdirSync(OUT, { recursive: true });
  return {
    log,
    async get(kind, id) {
      const k = `${kind}/${id}`;
      if (!cache.has(k)) { const j = await wp(`${kind}/${id}?context=edit&_fields=id,slug,content`); cache.set(k, { slug: j.slug, raw: j.content.raw ?? j.content.rendered }); }
      return cache.get(k);
    },
    async put(stage, kind, id, before, after, note) {
      const cur = cache.get(`${kind}/${id}`); const slug = cur.slug;
      const dir = path.join(OUT, stage); fs.mkdirSync(dir, { recursive: true });
      const base = path.join(dir, `${kind}-${id}-${slug}`.slice(0, 120));
      fs.writeFileSync(base + '.before.html', before, 'utf8'); fs.writeFileSync(base + '.after.html', after, 'utf8');
      log.push({ stage, kind, id, slug, before: before.length, after: after.length, note });
      console.log(`[${stage}]${dry ? '[dry]' : ''} ${kind}/${id} ${slug} ${before.length}→${after.length} (${note})`);
      if (!dry) await wp(`${kind}/${id}`, { method: 'POST', body: JSON.stringify({ content: after }) });
      cur.raw = after;
    },
  };
}

// ── 1) links ──
async function stageLinks(wp, c) {
  const cards = await toolCards(wp);
  const posts = await listAll(wp, 'posts');
  const pages = (await listAll(wp, 'pages', '&parent=' + TOOLS_PARENT)).filter((p) => !SKIP_TOOLS.has(p.slug));
  const toolSlugs = new Set(pages.map((p) => p.slug));
  const byTool = {}; const plan = [];
  for (const p of posts) {
    if (!POST_OK(p.slug)) continue;
    const t = decode(p.title.rendered);
    const ms = matchTools(t).filter((s) => toolSlugs.has(s) || SKIP_TOOLS.has(s));
    if (!ms.length) continue;
    plan.push({ p, slugs: ms.slice(0, POST_MAX) });
    for (const s of ms) (byTool[s] ||= []).push(p);
  }
  console.log(`[links] 글 ${posts.length}편 중 매칭 ${plan.length}편, 계산기 ${pages.length}개 검사`);
  let shown = 0;
  for (const { p, slugs } of plan) {
    const cur = await c.get('posts', p.id);
    if (cur.raw.includes(MARK('links'))) { console.log(`[links] posts/${p.id} 이미 있음 → 건너뜀`); continue; }
    const block = postBlock(slugs, cards);
    const r = insertPost(cur.raw, block);
    if (shown++ < 2) console.log('  삽입 조각:', block.slice(0, 400) + (block.length > 400 ? '…' : ''));
    await c.put('links', 'posts', p.id, cur.raw, r.html, `${r.where}, 계산기 ${slugs.join(',')}`);
  }
  const skipped = [];
  for (const pg of pages) {
    const rel = (byTool[pg.slug] || []).sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, TOOL_MAX);
    if (rel.length < TOOL_MIN) { skipped.push(`${pg.slug}(${rel.length})`); continue; }
    const cur = await c.get('pages', pg.id);
    if (cur.raw.includes(MARK('links'))) { console.log(`[links] pages/${pg.id} 이미 있음 → 건너뜀`); continue; }
    const block = toolBlock(rel);
    const after = insertTool(cur.raw, block);
    if (!after) { skipped.push(`${pg.slug}(삽입 위치 없음)`); continue; }
    await c.put('links', 'pages', pg.id, cur.raw, after, `관련 글 ${rel.length}편`);
  }
  console.log(`[links] 관련 글 ${TOOL_MIN}편 미만이라 건너뛴 계산기: ${skipped.join(', ') || '없음'}`);
}

// ── 2) adfit ── 비워 둠. 이유는 아래 주석과 콘솔 출력.
// 글용 애드핏은 푸터 위젯 스크립트가 만든다: 본문 중간 DAN-oesQNvC9LkoKaVfg(300x250, MG-ADMID), 글 하단 DAN-0b3JVXVHkcy7SpzY(MG-ADEND),
// 도크 DAN-3Kk2u6ueNQHXmcr7(MG-DOCK), 홈 레일 DAN-uWiPfWhdunksUrWW. 그런데 같은 위젯 맨 앞에서 window.__mgAdsOff=1·__mgAdKick=1 로
// 애드핏을 사이트 전체에서 꺼 두었다(2026-09-27, «28일 적립 148원·누적 1,130원·최소출금 5만 원»). ba.min.js 가 아예 안 온다.
// 본문에 ins 를 넣어도 표시되지 않고, 본문에 ba.min.js 를 직접 넣으면 사용자의 중단 결정을 우회하게 되므로 넣지 않는다.
async function stageAdfit() {
  console.log('[adfit] 건너뜀: 애드핏은 2026-09-27부터 사이트 전체 중단 상태(window.__mgAdsOff=1). 재사용할 unit 은 DAN-oesQNvC9LkoKaVfg(본문 중간 300x250)이지만 본문 삽입만으로는 로드되지 않고, 로더를 본문에 넣으면 중단 스위치를 우회함. 다시 켤지는 사용자 결정.');
}

// ── 3) forms ── 옛 계산기 «무료 시트 받기» → 뭉게 뉴스레터 구독(api/daily-report?action=subscribe, source=mg)
// 새 JS 에는 '&' 를 쓰지 않는다(WP 가 &#038; 로 바꾸는 걸 피하려고 옛 이식 스크립트가 & 있는 JS 를 base64 로 넣었다) → URL 은 searchParams 로 조립.
const NEW_SEND = `const u=new URL('https://ai-revenue-blog.vercel.app/api/daily-report');u.searchParams.set('action','subscribe');u.searchParams.set('source','mg');u.searchParams.set('email',e);
  msg.textContent='처리 중…';msg.style.color='';
  fetch(u.toString(),{method:'POST'}).then(r=>{msg.textContent=r.ok?'구독 완료! 뭉게 뉴스레터를 주 1~2회 보내드릴게요.':'잠시 후 다시 시도해 주세요.';msg.style.color=r.ok?'#34d399':'#fb7185';}).catch(()=>{msg.textContent='잠시 후 다시 시도해 주세요.';msg.style.color='#fb7185';});`;
const JS_OLD = /try\s*\{\s*fetch\(\s*'https:\/\/xyprbsmagtlzebxyxsvj\.supabase\.co\/functions\/v1\/analytics-ingest'[\s\S]*?\}\s*catch\s*\(_\)\s*\{\s*\}\s*msg\.textContent\s*=\s*'[^']*';\s*msg\.style\.color\s*=\s*'#34d399';/g;
const HTML_REPL = [
  // CTA 문구: 실제로 줄 수 없는 «무료 시트» 약속을 뉴스레터 안내로
  [/(<div class="cta" id="cta"[^>]*>\s*)<h3>[^<]*<\/h3>\s*<p>[\s\S]*?<\/p>/g, '$1<h3>💡 세금·지원금 마감일, 메일로 받아 보세요</h3> <p>새 계산기 소식과 놓치기 쉬운 공제·신청 마감을 <b>뭉게 뉴스레터</b>로 주 1~2회 보내드려요. 무료입니다.</p>'],
  [/(onclick="subscribe\(\)">)무료 시트 받기(<\/button>)/g, '$1무료로 구독하기$2'],
  // 수신 동의 문구(광고 포함 가능 고지 + 개인정보처리방침 링크)
  [/(<div class="fine" id="cta-msg"[^>]*>)[^<]*(<\/div>)/g, '$1구독하면 이메일 주소를 뉴스레터 발송에만 쓰며, 뉴스레터에는 제휴 광고가 포함될 수 있어요. 언제든 구독 취소할 수 있어요. <a href="/privacy-policy/">개인정보처리방침</a>$2'],
];
const once = (s, re) => (s.match(re) || []).length;
function patchJs(js) {
  if (once(js, JS_OLD) !== 1) return null;
  return js.replace(JS_OLD, () => NEW_SEND);
}
function patchForm(raw) {
  let html = raw; const done = [];
  // 스크립트: 평문이면 그대로, base64 eval 형식이면 풀어서 고치고 다시 싼다
  const B64 = /atob\("([A-Za-z0-9+/=]+)"\)/g;
  let jsDone = false;
  html = html.replace(B64, (m, b) => {
    const js = Buffer.from(b, 'base64').toString('utf8');
    if (!JS_OLD.test(js)) { JS_OLD.lastIndex = 0; return m; }
    JS_OLD.lastIndex = 0;
    const nj = patchJs(js); if (!nj) return m;
    jsDone = true; return `atob("${Buffer.from(nj, 'utf8').toString('base64')}")`;
  });
  if (!jsDone) { const nj = patchJs(html); if (nj) { html = nj; jsDone = true; } }
  if (!jsDone) return { html: raw, ok: false, why: '전송 코드(analytics-ingest)를 정확히 1곳 찾지 못함' };
  done.push('전송처');
  for (const [re, to] of HTML_REPL) {
    const n = once(html, re);
    if (n === 1) { html = html.replace(re, to); done.push(String(re).slice(1, 18)); }
    else if (n > 1) return { html: raw, ok: false, why: `조각이 ${n}번 나옴: ${re}` };
  }
  // 표시 주석은 CTA 블록 앞에(없으면 스크립트 앞에) 둔다
  const at = html.indexOf('<div class="cta" id="cta"');
  html = at >= 0 ? html.slice(0, at) + MARK('forms') + html.slice(at) : html.replace('<script', MARK('forms') + '<script');
  return { html, ok: true, done };
}
async function stageForms(wp, c) {
  const pages = (await listAll(wp, 'pages', '&parent=' + TOOLS_PARENT)).filter((p) => !SKIP_TOOLS.has(p.slug));
  const fail = []; let n = 0;
  for (const pg of pages) {
    const cur = await c.get('pages', pg.id);
    if (cur.raw.includes(MARK('forms'))) { console.log(`[forms] pages/${pg.id} 이미 교체됨 → 건너뜀`); continue; }
    if (!cur.raw.includes('onclick="subscribe()"')) continue;   // 옛 «무료 시트 받기» 폼이 있는 계산기만
    const r = patchForm(cur.raw);
    if (!r.ok) { fail.push(`${pg.slug}: ${r.why}`); continue; }
    if (n++ === 0) console.log('  새 전송 코드:', NEW_SEND.replace(/\n\s*/g, ' '));
    await c.put('forms', 'pages', pg.id, cur.raw, r.html, r.done.join(' · '));
  }
  console.log(`[forms] 교체 ${n}개${fail.length ? `, 실패 ${fail.length}: ${fail.join(' / ')}` : ''}`);
}

export async function run(wp, { dry = true, only } = {}) {
  const c = ctx(wp, dry);
  const stages = only ? [only] : ['links', 'adfit', 'forms'];
  for (const s of stages) {
    if (s === 'links') await stageLinks(wp, c);
    else if (s === 'adfit') await stageAdfit(wp, c);
    else if (s === 'forms') await stageForms(wp, c);
    else throw new Error(`알 수 없는 단계: ${s}`);
  }
  const sum = {}; for (const l of c.log) { const k = `${l.stage}:${l.kind}`; sum[k] = (sum[k] || 0) + 1; }
  fs.writeFileSync(path.join(OUT, `log-${dry ? 'dry' : 'live'}.json`), JSON.stringify(c.log, null, 1), 'utf8');
  console.log(`[요약]${dry ? '[dry]' : ''}`, JSON.stringify(sum), `→ ${OUT}`);
  return c.log;
}
