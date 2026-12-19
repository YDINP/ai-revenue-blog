// 신규 계산기 → out/<slug>.wp.html (WP 페이지 본문) + out/_meta.json
//   1218: 세금·부동산·자동차 5종(tools.mjs) / yearend: 연말정산 2026년 귀속 5종(tools-yearend.mjs)
import fs from 'node:fs'; import path from 'node:path';
import { HERE, buildContent } from './common.mjs';
import { TOOLS as T1218 } from './tools.mjs';
import { TOOLS as TYE } from './tools-yearend.mjs';
const out = path.join(HERE, 'out'); fs.mkdirSync(out, { recursive: true });
const meta = [];
for (const [batch, tools] of [['1218', T1218], ['yearend', TYE]]) for (const t of tools) {
  const html = buildContent(t);
  fs.writeFileSync(path.join(out, `${t.slug}.wp.html`), html, 'utf8');
  meta.push({ slug: t.slug, title: t.title, description: t.description, bytes: Buffer.byteLength(html), batch });
  console.log(batch.padEnd(8), t.slug.padEnd(40), Buffer.byteLength(html), 'B');
}
fs.writeFileSync(path.join(out, '_meta.json'), JSON.stringify(meta, null, 2), 'utf8');
