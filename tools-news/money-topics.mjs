#!/usr/bin/env node
// 매일 «돈 되는 주제 후보» 뽑기 — 키 없는 소스만, Node fetch 만.
//   node tools-news/money-topics.mjs            → out/YYYY-MM-DD.json + .md
//   node tools-news/money-topics.mjs --gdelt    → GDELT(세계 뉴스 API)도 조회(429가 잦아 기본 끔, 해외는 RSS로 받음)
//   node tools-news/money-topics.mjs --top 8
// 출력 후보마다: 제목안 · 근거 기사 링크 2~3개(원문 URL만) · 검색 의도 · 연결 계산기 · 쿠팡(금융 주제는 비움) · 수익 경로 · 점수 근거
// 쓰는 범위는 주제 발굴·사실 확인·출처 링크. 기사 본문을 옮기거나 번역해 올리지 않는다.

import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { googleTrendsKR, FEEDS, rssHeadlines, googleNewsOutlets, WORLD_QUERIES, gdelt, mungeExisting, domainOf } from './sources.mjs';
import { RULES, SEASON, matchRules, revenueKit } from './money-rules.mjs';

const __dir = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const TOP = Number(args[args.indexOf('--top') + 1]) || 10;
const WORLD = args.includes('--gdelt');
const OUT = join(__dir, 'out');

const now = new Date();
const kst = new Date(now.getTime() + 9 * 3600e3);
const today = kst.toISOString().slice(0, 10);
const month = kst.getUTCMonth() + 1;
const Y = month === 12 ? kst.getUTCFullYear() + 1 : kst.getUTCFullYear(); // 12월엔 내년 표기(«2027 ○○» 검색이 뜨는 시점)
const PY = month <= 2 ? kst.getUTCFullYear() - 1 : kst.getUTCFullYear(); // 연말정산 귀속연도

const log = (...a) => console.error('[money-topics]', ...a);
const settle = async (label, p) => { try { return await p; } catch (e) { log(`${label} 실패: ${e.message}`); return null; } };

async function collect() {
  const docs = []; // {text, title, url, outlet, source, primary, traffic, world}
  const status = {};

  const trends = await settle('google-trends', googleTrendsKR());
  status['google-trends'] = trends ? trends.length : 'fail';
  for (const t of trends || []) {
    const text = [t.keyword, ...t.news.map((n) => n.title)].join(' ');
    const news = t.news.length ? t.news : [{ title: t.keyword, url: null, outlet: '' }];
    news.forEach((n, i) => docs.push({ text, title: n.title, url: n.url, outlet: n.outlet, source: 'google-trends', trendKw: t.keyword, traffic: i === 0 ? t.traffic : 0 }));
  }

  const feeds = await Promise.all(FEEDS.map((f) => settle(f.id, rssHeadlines(f))));
  FEEDS.forEach((f, i) => {
    status[f.id] = feeds[i] ? feeds[i].length : 'fail';
    for (const h of feeds[i] || []) docs.push({ text: h.title, title: h.title, url: h.url, outlet: h.outlet, source: h.source, primary: h.primary, world: h.world ? h.outlet : undefined });
  });

  if (WORLD) {
    for (const w of WORLD_QUERIES) {
      const arts = await settle(`gdelt:${w.ko}`, gdelt(w.q));
      status[`gdelt:${w.ko}`] = arts ? arts.length : 'fail';
      for (const a of arts || []) docs.push({ text: `${w.ko} ${a.title}`, title: a.title, url: a.url, outlet: a.outlet, source: 'gdelt', world: w.ko });
    }
  }
  return { docs, status };
}

function score(c, outletCount) {
  const parts = [];
  let s = 0;
  const t = Math.min(30, Math.round(Math.log10(1 + c.traffic) * 8)); if (t) { s += t; parts.push(`트렌드 검색량 ${c.traffic}+ → ${t}`); }
  const o = Math.min(25, Math.round(Math.log2(1 + outletCount) * 4)); if (o) { s += o; parts.push(`국내 매체 ${outletCount}곳(2일) → ${o}`); }
  const d = Math.min(15, c.docs.length * 2); s += d; parts.push(`수집 기사 ${c.docs.length}건 → ${d}`);
  if (c.docs.some((x) => x.primary)) { s += 10; parts.push('정부 1차 자료 있음 → 10'); }
  if (c.rule.months.includes(month) || SEASON[month]?.focus.includes(c.rule.id)) { s += 15; parts.push(`${month}월 시즌 → 15`); }
  if (c.kit.calcs.length) { s += 10; parts.push(`계산기 ${c.kit.calcs.length}개 연결 → 10`); }
  if (c.kit.coupang.length) { s += 5; parts.push('쿠팡 의도 맞음 → 5'); }
  if (c.docs.some((x) => x.world)) { s += 3; parts.push('세계 뉴스 연결 → 3'); }
  return { score: s, why: parts };
}

function pickEvidence(docs) {
  // 원문 URL 만, 도메인 중복 없이, 1차 자료 → 트렌드 기사 → 국내 RSS → 세계 순
  const rank = (x) => (x.primary ? 0 : x.source === 'google-trends' ? 1 : x.world ? 3 : 2);
  const seen = new Set();
  const out = [];
  for (const x of [...docs].sort((a, b) => rank(a) - rank(b))) {
    if (!x.url || /news\.google\.com/.test(x.url)) continue;
    const dom = domainOf(x.url);
    if (seen.has(dom)) continue;
    seen.add(dom);
    out.push({ title: x.title, url: x.url, outlet: x.outlet || dom, kind: x.primary ? '정부 1차' : x.source === 'gdelt' ? '해외(GDELT)' : x.world ? '해외 보도' : '국내 보도' });
    if (out.length === 3) break;
  }
  return out;
}

async function main() {
  log(`${today} · ${month}월 시즌: ${SEASON[month]?.note || '-'}`);
  const { docs, status } = await collect();
  log('수집', JSON.stringify(status));

  const clusters = new Map();
  for (const d of docs) {
    for (const r of matchRules(d.text)) {
      if (!clusters.has(r.id)) clusters.set(r.id, { rule: r, docs: [], traffic: 0, trendKws: new Set() });
      const c = clusters.get(r.id);
      c.docs.push(d);
      c.traffic = Math.max(c.traffic, d.traffic || 0);
      if (d.trendKw) c.trendKws.add(d.trendKw);
    }
  }
  // 시즌 주력인데 오늘 기사가 0건인 규칙도 후보로 남긴다(캘린더형 글감)
  for (const id of SEASON[month]?.focus || []) {
    if (!clusters.has(id)) clusters.set(id, { rule: RULES.find((r) => r.id === id), docs: [], traffic: 0, trendKws: new Set(), seasonOnly: true });
  }

  const out = [];
  for (const c of clusters.values()) {
    const text = c.docs.map((d) => d.text).join(' ');
    c.kit = revenueKit(c.rule, text);
    const headKw = (c.rule.re.exec(text) || [])[0] || c.rule.id;
    const gq = c.rule.q || headKw;
    const gn = await settle(`gnews:${gq}`, googleNewsOutlets(gq, 2));
    const sc = score(c, gn?.count || 0);
    const existing = await mungeExisting(gq);
    out.push({
      id: c.rule.id,
      title: c.rule.title.replace('{Y}', `${Y}년`).replace('{PY}', String(PY)),
      keyword: headKw,
      trendKeywords: [...c.trendKws],
      intent: c.rule.intent,
      score: sc.score,
      scoreWhy: sc.why,
      seasonOnly: !!c.seasonOnly,
      evidence: pickEvidence(c.docs),
      headlines: c.docs.slice(0, 5).map((d) => `${d.outlet || d.source}: ${d.title}`),
      outlets2d: gn ? { count: gn.count, sample: gn.outlets.slice(0, 8) } : null,
      calculators: c.kit.calcs,
      coupang: c.kit.coupang,
      coupangBlocked: c.kit.coupangBlocked,
      revenuePaths: c.kit.paths,
      existingPosts: existing,
      action: existing.length ? '기존 글 갱신 우선(같은 주제 글 있음) 또는 다른 각도 새 글' : '새 글',
    });
  }
  out.sort((a, b) => b.score - a.score);
  const top = out.slice(0, TOP);

  mkdirSync(OUT, { recursive: true });
  const meta = { date: today, month, season: SEASON[month]?.note, sources: status, generatedAt: now.toISOString(),
    notice: '주제 발굴용 내부 자료. 기사 본문 복제·번역 게시 금지, 글에는 사실 확인 후 출처 링크만. GDELT 결과를 쓰면 GDELT Project 인용 표기.' };
  writeFileSync(join(OUT, `${today}.json`), JSON.stringify({ meta, candidates: top }, null, 2));
  writeFileSync(join(OUT, `${today}.md`), toMd(meta, top));
  log(`후보 ${out.length}개 중 상위 ${top.length}개 → out/${today}.json, .md`);
  for (const t of top.slice(0, 5)) console.log(`${String(t.score).padStart(3)}  ${t.title}  | 계산기 ${t.calculators.map((x) => x.slug).join(',') || '-'} | 쿠팡 ${t.coupang.map((x) => x.kw).join(',') || (t.coupangBlocked ? '금지(금융)' : '-')}`);
}

function toMd(meta, list) {
  const L = [`# 돈 되는 주제 후보 ${meta.date}`, '', `시즌(${meta.month}월): ${meta.season || '-'}`, '',
    `수집: ${Object.entries(meta.sources).map(([k, v]) => `${k} ${v}`).join(' · ')}`, '', `> ${meta.notice}`, ''];
  list.forEach((c, i) => {
    L.push(`## ${i + 1}. ${c.title}  (점수 ${c.score}${c.seasonOnly ? ', 시즌 캘린더' : ''})`, '');
    L.push(`- 검색 의도: ${c.intent} · 대표 키워드: ${c.keyword}${c.trendKeywords.length ? ` · 급상승어: ${c.trendKeywords.join(', ')}` : ''}`);
    L.push(`- 점수 근거: ${c.scoreWhy.join(' / ')}`);
    if (c.outlets2d) L.push(`- 최근 2일 국내 매체 ${c.outlets2d.count}곳: ${c.outlets2d.sample.join(', ')}`);
    L.push('- 근거 기사(원문):');
    if (c.evidence.length) c.evidence.forEach((e) => L.push(`  - [${e.kind}] [${e.title}](${e.url}) — ${e.outlet}`));
    else L.push('  - (오늘 기사 없음 — 시즌 글감. 쓰기 전 공식 자료 확인)');
    L.push(`- 계산기: ${c.calculators.map((x) => `[${x.name}](${x.url})`).join(' · ') || '-'}`);
    L.push(`- 쿠팡: ${c.coupang.map((x) => `[${x.kw}](${x.url})`).join(' · ') || (c.coupangBlocked ? '넣지 않음(금융·세금 주제)' : '-')}`);
    L.push(`- 수익 경로: ${c.revenuePaths.join(' → ')}`);
    L.push(`- 뭉게 기존 글: ${c.existingPosts.map((p) => `[${p.title}](${p.url}) ${p.date}`).join(' · ') || '없음'} → ${c.action}`);
    L.push('');
  });
  return L.join('\n');
}

main().catch((e) => { console.error(e); process.exit(1); });
