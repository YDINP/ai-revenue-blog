// 글 제목 → 1200x630 대표 이미지, 항목 목록 → 네이버 본문용 1080x1350 요약 카드.
//   node og.mjs                         샘플 3장을 out/ 에 생성
//   node og.mjs "제목" "FINANCE" out.png [강조할 숫자] [숫자 설명]
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const require_ = createRequire(import.meta.url);
const HERE = dirname(fileURLToPath(import.meta.url));
const FONT = join(dirname(require_.resolve('pretendard/package.json')), 'dist/public/static');
for (const w of ['SemiBold', 'ExtraBold']) {
  if (!GlobalFonts.registerFromPath(join(FONT, `Pretendard-${w}.otf`), w)) throw new Error(`글꼴 등록 실패: ${w}`);
}

const THEMES = { FINANCE: ['#0b3d2e', '#f4f1e8', '#9be8c2'], EDUCATION: ['#1c2a5e', '#f4f3ee', '#ffd46b'], DEFAULT: ['#20242e', '#f3f3f0', '#9db2ff'] };

// 어절 단위 줄바꿈. 한 어절이 폭보다 길 때만 글자 단위로 자른다.
function wrap(ctx, text, max) {
  const lines = [];
  let line = '';
  for (const word of text.trim().split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width <= max) { line = next; continue; }
    if (line) lines.push(line);
    line = '';
    for (const ch of word) {
      if (ctx.measureText(line + ch).width > max) { lines.push(line); line = ''; }
      line += ch;
    }
  }
  if (line) lines.push(line);
  return lines;
}
// 줄 수는 그대로 두고 폭을 좁혀 마지막 줄이 혼자 남지 않게
function balance(ctx, text, width, lines) {
  for (let w = width - 20; w > width / 2; w -= 20) {
    const next = wrap(ctx, text, w);
    if (next.length > lines.length) break;
    lines = next;
  }
  return lines;
}
// maxLines 안에 들어가는 가장 큰 글자 크기
function fit(ctx, text, width, maxLines, sizes) {
  for (const size of sizes) {
    ctx.font = `${size}px ExtraBold`;
    const lines = wrap(ctx, text, width);
    if (lines.length <= maxLines) return { size, lines: balance(ctx, text, width, lines) };
  }
  const size = sizes.at(-1);
  ctx.font = `${size}px ExtraBold`;
  const lines = wrap(ctx, text, width).slice(0, maxLines);
  lines[maxLines - 1] = lines[maxLines - 1].replace(/.$/, '…');
  return { size, lines };
}
function paint(w, h, category) {
  const [bg, ink, accent] = THEMES[category] || THEMES.DEFAULT;
  const c = createCanvas(w, h), ctx = c.getContext('2d');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  ctx.textBaseline = 'top';
  return { c, ctx, ink, accent, bg };
}
const text = (ctx, s, x, y, size, color, weight = 'SemiBold') => { ctx.font = `${size}px ${weight}`; ctx.fillStyle = color; ctx.fillText(s, x, y); };

export function og({ title, category = 'DEFAULT', big = '', note = '' }) {
  const { c, ctx, ink, accent } = paint(1200, 630, category);
  const { size, lines } = fit(ctx, title, 1040, big ? 2 : 3, [84, 76, 68, 60, 52]);
  const lh = Math.round(size * 1.24);
  lines.forEach((l, i) => text(ctx, l, 80, 80 + i * lh, size, ink, 'ExtraBold'));
  if (big) {
    const y = 80 + lines.length * lh + 30;
    const f = fit(ctx, big, 1040, 1, [120, 96, 80]);
    text(ctx, f.lines[0], 80, y, f.size, accent, 'ExtraBold');
    if (note) text(ctx, note, 80, y + f.size + 18, 32, ink);
  }
  ctx.fillStyle = accent; ctx.fillRect(80, 540, 56, 6);
  text(ctx, '뭉게  mungge.com', 156, 526, 30, ink);
  return c.toBuffer('image/png');
}

export function infographic({ title, items, category = 'DEFAULT' }) {
  const { c, ctx, ink, accent, bg } = paint(1080, 1350, category);
  const head = fit(ctx, title, 920, 3, [76, 68, 60]);
  let y = 80;
  for (const l of head.lines) { text(ctx, l, 80, y, head.size, ink, 'ExtraBold'); y += Math.round(head.size * 1.24); }
  y += 40;
  const row = Math.min(220, Math.floor((1220 - y) / items.length));
  items.forEach(([name, desc], i) => {
    const top = y + i * row;
    ctx.fillStyle = 'rgba(255,255,255,.09)'; ctx.beginPath(); ctx.roundRect(60, top, 960, row - 18, 22); ctx.fill();
    ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(130, top + (row - 18) / 2, 34, 0, Math.PI * 2); ctx.fill();
    ctx.textAlign = 'center'; text(ctx, String(i + 1), 130, top + (row - 18) / 2 - 19, 36, bg, 'ExtraBold'); ctx.textAlign = 'left';
    const n = fit(ctx, name, 800, 1, [46, 40, 36]);
    const d = fit(ctx, desc, 800, 2, [32, 29]);
    const block = n.size + 14 + d.lines.length * d.size * 1.35;
    let ty = top + (row - 18 - block) / 2;
    text(ctx, n.lines[0], 195, ty, n.size, ink, 'ExtraBold'); ty += n.size + 14;
    for (const l of d.lines) { text(ctx, l, 195, ty, d.size, ink); ty += d.size * 1.35; }
  });
  text(ctx, '뭉게  mungge.com 에서 계산표 전체 보기', 80, 1260, 32, accent);
  return c.toBuffer('image/png');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  mkdirSync(join(HERE, 'out'), { recursive: true });
  const save = (name, buf) => { writeFileSync(resolve(HERE, 'out', name), buf); console.log(name, buf.length); };
  const [title, category, file, big, note] = process.argv.slice(2);
  if (title) save(file || 'og.png', og({ title, category, big, note }));
  else {
    save('og-finance.png', og({ title: '예금 적금 차이, 같은 연 4%인데 이자가 절반인 이유', category: 'FINANCE', big: '144,000원 vs 78,000원', note: '360만 원을 예금으로 / 월 30만 원 적금으로 (연 4%, 세전)' }));
    save('og-education.png', og({ title: '2026 재무·회계 자격증 추천 TOP 5, 직장인은 어떤 순서로 딸까', category: 'EDUCATION' }));
    save('naver-infographic.png', infographic({ title: '회계 자격증 5종, 한 장으로 비교', category: 'EDUCATION', items: [
      ['전산회계 1·2급', '한국세무사회. 회계 입문, 이론 30% 실무 70%'],
      ['재경관리사', '삼일회계법인. 재무·세무·원가관리회계 3과목'],
      ['ERP정보관리사(회계)', '한국생산성본부. ERP 시스템 조작'],
      ['FAT·TAT', '한국공인회계사회. 더존 Smart A 실무'],
      ['전산세무 2급', '한국세무사회. 세무 실무로 한 단계 더']] }));
  }
}
