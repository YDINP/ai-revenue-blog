#!/usr/bin/env node
// 신규 계산기 5종을 mungge.com/tools/<slug>/ 로 발행(멱등: slug 로 조회해 있으면 갱신)
//   WP_URL=https://mungge.com WP_USER=... WP_APP_PASS=... node tools-new/publish.mjs [--batch 1218|yearend] [--dry] [--status draft|publish] [--index]
//   --batch 생략 시 1218(12/18 5종). 연말정산 5종은 --batch yearend.
// 자격증명은 환경변수로만 받는다(파일·로그에 남기지 않음). 기존 페이지는 건드리지 않고 새 slug 만 만든다.
// --index: 기존 /tools/ 허브 페이지에 "신규 도구" 카드 묶음과 ItemList 항목을 덧붙인다(이미 있으면 건너뜀).
import fs from 'node:fs'; import path from 'node:path';
import { HERE, buildContent } from './common.mjs';
import * as B1218 from './tools.mjs';
import * as BYE from './tools-yearend.mjs';

const args = process.argv.slice(2);
const DRY = args.includes('--dry'), INDEX = args.includes('--index');
const STATUS = args.includes('--status') ? args[args.indexOf('--status') + 1] : 'draft';
const BATCH = args.includes('--batch') ? args[args.indexOf('--batch') + 1] : '1218';
const B = { '1218': { ...B1218, CATEGORY: '세금·부동산·자동차' }, yearend: BYE }[BATCH];
if (!B) { console.error('알 수 없는 --batch:', BATCH); process.exit(2); }
const { TOOLS, CARDS, CATEGORY } = B;
const { WP_URL, WP_USER, WP_APP_PASS } = process.env;
if (!DRY && !(WP_URL && WP_USER && WP_APP_PASS)) { console.error('WP_URL/WP_USER/WP_APP_PASS 환경변수가 없어 발행하지 않습니다(--dry 로 점검만 가능).'); process.exit(2); }
const BASE = (WP_URL || 'https://mungge.com').replace(/\/$/, '');
const AUTH = 'Basic ' + Buffer.from(`${WP_USER}:${WP_APP_PASS}`).toString('base64');
const wp = async (route, init = {}) => {
  const r = await fetch(`${BASE}/wp-json/wp/v2/${route}`, { ...init, headers: { Authorization: AUTH, 'Content-Type': 'application/json', ...(init.headers || {}) } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${r.status} ${JSON.stringify(j).slice(0, 200)}`);
  return j;
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

if (DRY) { for (const t of TOOLS) console.log('[dry]', t.slug, Buffer.byteLength(buildContent(t)), 'B', STATUS); process.exit(0); }

const parents = await wp('pages?slug=tools&parent=0&_fields=id,link');
if (!parents.length) throw new Error('부모 페이지 tools 없음');
const parent = parents[0].id;
for (const t of TOOLS) {
  const found = await wp(`pages?slug=${t.slug}&parent=${parent}&status=publish,draft,pending,private&context=edit&_fields=id`);
  const payload = { title: t.title, slug: t.slug, content: buildContent(t), status: STATUS, excerpt: t.description, parent, meta: { _kad_post_title: 'hide' } };
  const p = found.length ? await wp(`pages/${found[0].id}`, { method: 'POST', body: JSON.stringify(payload) }) : await wp('pages', { method: 'POST', body: JSON.stringify(payload) });
  console.log(found.length ? '[갱신]' : '[생성]', t.slug, p.status, p.link);
  await new Promise((r) => setTimeout(r, 400));
}

if (INDEX && STATUS === 'publish') {
  const cur = await wp(`pages/${parent}?context=edit&_fields=id,content`);
  let html = cur.content.raw;
  if (html.includes(`/tools/${TOOLS[0].slug}/`)) console.log('허브에 이미 카드가 있어 건너뜀');
  else {
    const cards = TOOLS.map((t) => { const c = CARDS[t.slug]; return `<a class="mgt-card" href="/tools/${t.slug}/"><span class="mgt-top"><span class="mgt-emoji">${c.emoji}</span><span class="mgt-title">${esc(c.title)}</span><span class="mgt-tag">NEW</span></span><span class="mgt-desc">${esc(c.desc)}</span></a>`; }).join('');
    const block = `<div class="mgt-cat">${esc(CATEGORY)}</div><div class="mgt-grid">${cards}</div>`;
    // 시즌 묶음(yearend)은 허브 맨 위 카테고리 앞에, 나머지는 「준비 중」 앞에 넣는다
    const marker = BATCH === 'yearend' ? '<div class="mgt-cat">' : '<div class="mgt-cat">준비 중</div>';
    if (!html.includes(marker)) throw new Error('허브 삽입 위치(준비 중)를 못 찾아 중단');
    html = html.replace(marker, block + marker);
    html = html.replace(/(<script type="application\/ld\+json">)(\{"@context":"https:\/\/schema.org","@type":"ItemList"[\s\S]*?)(<\/script>)/, (m, a, json, z) => {
      const ld = JSON.parse(json); const n = ld.itemListElement.length;
      TOOLS.forEach((t, i) => ld.itemListElement.push({ '@type': 'ListItem', position: n + i + 1, name: CARDS[t.slug].title, url: `https://mungge.com/tools/${t.slug}/` }));
      return a + JSON.stringify(ld) + z;
    });
    await wp(`pages/${parent}`, { method: 'POST', body: JSON.stringify({ content: html }) });
    console.log(`허브(/tools/)에 「${CATEGORY}」 카드 ${TOOLS.length}개 추가`);
  }
}
