// snippet.php(디자인 키트) + 글별 계산기 CTA·다음 글 카드 + 푸터 구독 칸 id 를 합쳐 out/snippet-apply.php 를 만든다.
//   node build-apply-snippet.mjs [백업 폴더]  — 백업 폴더(글 원문)는 이미 계산기 링크가 있는 글을 건너뛰는 데 쓴다.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { pickKit } from '../tools-news/money-rules.mjs';

const backupDir = process.argv[2] || 'D:/Temp/mungge-backup-1220';
const posts = [];
for (let page = 1; ; page++) {
  const r = await fetch(`https://mungge.com/wp-json/wp/v2/posts?per_page=100&page=${page}&_fields=id,title,link,categories,date&orderby=date&order=desc`);
  if (!r.ok) break;
  const a = await r.json(); if (!a.length) break; posts.push(...a);
}
const dec = (s) => s.replace(/&#8211;/g, '–').replace(/&#8217;/g, '’').replace(/&#8216;/g, '‘').replace(/&#8220;|&#8221;/g, '"').replace(/&amp;/g, '&').replace(/&#038;/g, '&');
const php = (s) => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const path = (u) => new URL(u).pathname;
const map = {};
let cta = 0, next = 0;
for (const p of posts) {
  const title = dec(p.title.rendered);
  const raw = existsSync(`${backupDir}/${p.id}.html`) ? readFileSync(`${backupDir}/${p.id}.html`, 'utf8') : '';
  const kit = pickKit(title, p.link);
  const calc = kit?.calcs[0] && !raw.includes(`/tools/${kit.calcs[0].slug}`) ? kit.calcs[0] : null; // 주제의 대표 계산기만, 이미 링크가 있으면 생략
  // 다음 글: 같은 첫 분류에서 바로 앞(더 오래된) 글, 없으면 바로 뒤 글
  const same = posts.filter((q) => q.categories[0] === p.categories[0]);
  const i = same.indexOf(p);
  const n = same[i + 1] || same[i - 1];
  const e = [];
  if (calc) { e.push(php(path(calc.url)), php(calc.name)); cta++; } else e.push("''", "''");
  if (n) { e.push(php(path(n.link)), php(dec(n.title.rendered))); next++; } else e.push("''", "''");
  map[p.id] = `[${e.join(',')}]`;
}
const mapPhp = Object.entries(map).map(([k, v]) => `    ${k}=>${v},`).join('\n');
const base = readFileSync(new URL('snippet.php', import.meta.url), 'utf8').replace(/^<\?php\s*\n/, '');
const extra = `
// ── 글 끝 계산기 CTA·다음 글 카드 (2026-12-20 생성 ${posts.length}편, CTA ${cta} · 다음 글 ${next}) ──
add_filter('the_content', function ($c) {
  if (!is_singular('post') || !in_the_loop() || !is_main_query()) return $c;
  static $m = [
${mapPhp}
  ];
  $e = $m[get_the_ID()] ?? null;
  if (!$e) return $c;
  $h = '';
  if ($e[0] !== '') $h .= '<a class="mgk-cta" href="' . esc_url($e[0]) . '"><span><strong>' . esc_html($e[1]) . '로 내 숫자 계산하기</strong><small>입력 몇 개면 바로 나옵니다</small></span><span class="mgk-btn">계산기 열기</span></a>';
  if ($e[2] !== '') $h .= '<a class="mgk-next" href="' . esc_url($e[2]) . '"><span><small>다음에 읽을 글</small><strong>' . esc_html($e[3]) . '</strong></span></a>';
  return $h === '' ? $c : $c . "\\n<div class=\\"mgk-end\\">" . $h . '</div>';
}, 20);

// ── 구독 칸에 id: 푸터 section.mg-cta(홈 등), 없으면 글 끝 .mg-sub. 사이트 스크립트가 .mg-sub 를 늦게 붙여도 잡도록 load 뒤 한 번 더 ──
add_action('wp_footer', function () {
  echo "<script>(function(){function f(){var s=document.querySelector('section.mg-cta')||document.querySelector('.mg-sub--cta')||document.querySelector('.mg-sub');if(s&&!document.getElementById('mg-newsletter'))s.id='mg-newsletter';if(location.hash==='#mg-newsletter'&&s)s.scrollIntoView();}f();addEventListener('load',f);})();</script>";
}, 99);
`;
mkdirSync(new URL('out/', import.meta.url), { recursive: true });
writeFileSync(new URL('out/snippet-apply.php', import.meta.url), `<?php\n${base.trimEnd()}\n${extra}`);
console.log({ posts: posts.length, cta, next });
