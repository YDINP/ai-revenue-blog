// fix-1220.mjs dry-run 용 가짜 wp: GET 은 공개 REST(https://mungge.com/wp-json/wp/v2)로 읽고, 쓰기는 기록만.
// 공개 REST 는 context=edit 를 못 쓰므로 content.rendered 를 raw 대신 쓴다 → 글(클래식)은 wpautop 가 적용된 HTML 이라 실제 raw 와 길이·줄바꿈이 다르다.
//   node tools-new/fix-1220-dry.mjs [links|adfit|forms]
import { run } from './fix-1220.mjs';
const BASE = 'https://mungge.com/wp-json/wp/v2/';
const writes = [];
const wp = async (route, init = {}) => {
  if (init.method && init.method !== 'GET') { writes.push({ route, method: init.method, bytes: (init.body || '').length }); return {}; }
  const r = route.replace(/([?&])context=edit&?/, '$1').replace(/[?&]$/, '');
  const res = await fetch(BASE + r, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; mungge-fix-dry)' } });
  if (!res.ok) throw new Error(`${res.status} ${r}`);
  const j = await res.json();
  const fix = (x) => { if (x && x.content && x.content.raw === undefined) x.content.raw = x.content.rendered; return x; };
  return Array.isArray(j) ? j.map(fix) : fix(j);
};
await run(wp, { dry: true, only: process.argv[2] });
console.log(`가짜 wp 쓰기 호출 ${writes.length}건 (dry 라 0 이어야 함)`);
