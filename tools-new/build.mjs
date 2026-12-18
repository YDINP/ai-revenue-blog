// 신규 계산기 5종 → out/<slug>.wp.html (WP 페이지 본문) + out/_meta.json
import fs from 'node:fs'; import path from 'node:path';
import { HERE, buildContent } from './common.mjs';
import { TOOLS } from './tools.mjs';
const out = path.join(HERE, 'out'); fs.mkdirSync(out, { recursive: true });
const meta = [];
for (const t of TOOLS) {
  const html = buildContent(t);
  fs.writeFileSync(path.join(out, `${t.slug}.wp.html`), html, 'utf8');
  meta.push({ slug: t.slug, title: t.title, description: t.description, bytes: Buffer.byteLength(html) });
  console.log(t.slug.padEnd(32), Buffer.byteLength(html), 'B');
}
fs.writeFileSync(path.join(out, '_meta.json'), JSON.stringify(meta, null, 2), 'utf8');
