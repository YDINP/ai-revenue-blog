// 이미 발행된 글의 가짜 목록/제목 고치기.
//   node fix-existing.mjs   → out/fix-preview.json (공개 REST 읽기, 미리보기만)
//   쓰기: applyFix(wp, ids, { backupDir }) — wp(route, init) 는 관리자 REST 호출 함수(ego space 에서 nonce 로).
import { writeFileSync, mkdirSync } from 'node:fs';
import { mdBlock } from './patches/md-blocks.mjs';

export function fixHtml(html) {
  return html.replace(/<p>((?:(?!<\/p>)[\s\S])*)<\/p>/g, (all, inner) => {
    const text = inner.replace(/<br \/>\n?|<br>/g, '\n').replace(/^(\s*)&#8211; /gm, '$1- ');
    return mdBlock(text) ?? all;
  });
}

export const FIX_MARK = '<!-- mg-fix-1220:md -->';

// context=edit 원문에 적용. 이미 고친 글·바뀔 것 없는 글은 null.
export function fixRaw(raw) {
  if (raw.includes(FIX_MARK)) return null;
  const after = fixHtml(raw);
  return after === raw ? null : `${FIX_MARK}\n${after}`;
}

export async function applyFix(wp, ids, { backupDir, dry = false, log = console.log } = {}) {
  const fs = await import('node:fs');
  const done = [];
  for (const id of ids) {
    const { data } = await wp(`posts/${id}?context=edit&_fields=id,content`);
    const raw = data.content.raw;
    if (backupDir && !fs.existsSync(`${backupDir}/${id}.html`)) fs.writeFileSync(`${backupDir}/${id}.html`, raw);
    const next = fixRaw(raw);
    if (!next) { log(id, 'skip'); continue; }
    if (!dry) await wp(`posts/${id}`, { method: 'POST', body: JSON.stringify({ content: next }) });
    done.push(id); log(id, dry ? 'dry' : 'fixed');
  }
  return done;
}

if (process.argv[1]?.endsWith('fix-existing.mjs')) {
  const changed = [];
  let total = 0;
  for (let page = 1; ; page++) {
    const r = await fetch(`https://mungge.com/wp-json/wp/v2/posts?per_page=100&page=${page}&_fields=id,link,content`);
    if (!r.ok) break;
    for (const p of await r.json()) {
      total++;
      const before = p.content.rendered, after = fixHtml(before);
      if (after === before) continue;
      const text = (h) => h.replace(/<p>#\s[^<]*<\/p>|<h1>.*?<\/h1>/g, '').replace(/^\s*#{1,6}\s+/gm, '').replace(/<[^>]+>/g, '').replace(/(^|\n)\s*(&#8211;|[-*]|\d{1,2}\.)\s+/g, '$1').replace(/#{2,6}\s|\s/g, '');
      changed.push({ id: p.id, link: p.link, ul: (after.match(/<ul>/g) || []).length, ol: (after.match(/<ol[ >]/g) || []).length, textSameLength: Math.abs(text(before).length - text(after).length) });
    }
  }
  mkdirSync(new URL('out/', import.meta.url), { recursive: true });
  writeFileSync(new URL('out/fix-preview.json', import.meta.url), JSON.stringify({ total, changed }, null, 1));
  console.log({ total, changed: changed.length, textDiffOver200: changed.filter((c) => c.textSameLength > 200).length });
}
