// 키 없는 뉴스·트렌드 소스. 전부 Node fetch, 브라우저 안 씀.
// 쓰는 범위: 주제 발굴·사실 확인·출처 링크. 기사 본문 복제·번역 게시 금지(저작권).
//  - Google Trends KR RSS  : 검색 급상승어 + 대략 검색량 + 관련 기사 **원문 URL**(인용 가능)
//  - 부처 보도자료 RSS      : 기재부·복지부·고용부 — 1차 출처, 원문 URL
//  - 연합뉴스·한경 경제 RSS : 헤드라인(제목+링크만 사용)
//  - Google News RSS 검색   : 「몇 개 매체가 다뤘나」 세기 전용. 링크가 news.google.com 리다이렉트라 인용 안 함
//  - 해외 경제 RSS          : BBC Business·Guardian Economics·CNBC Economy·연합뉴스 국제 (제목+원문 URL)
//  - GDELT DOC 2.0 API      : 세계 뉴스(원문 URL). 5초에 1회 제한인데 2026-12-20 실측 15초 간격에도 429가 연달아 나 --gdelt 로만 켬

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) mungge-news-radar/0.1';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function fetchText(url, ms = 15000) {
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), ms);
  try {
    const r = await fetch(url, { signal: ac.signal, headers: { 'User-Agent': UA, 'Accept-Language': 'ko,en' } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.text();
  } finally { clearTimeout(t); }
}

const unesc = (s = '') => s.replace(/<!\[CDATA\[|\]\]>/g, '')
  .replace(/&ldquo;|&rdquo;/g, '"').replace(/&lsquo;|&rsquo;/g, "'").replace(/&#0?39;|&apos;/g, "'")
  .replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').trim();
const tag = (block, name) => unesc((block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`)) || [])[1] || '');
const items = (xml) => [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1]);
const domainOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };

function parseDate(s) {
  if (!s) return null;
  const d = new Date(s.replace(/\.0$/, '').replace(' ', 'T'));
  return Number.isNaN(+d) ? null : d;
}

// 1) Google Trends KR — 급상승어마다 관련 기사 원문 URL 이 붙어 온다
export async function googleTrendsKR() {
  const xml = await fetchText('https://trends.google.com/trending/rss?geo=KR');
  return items(xml).map((b) => {
    const traffic = parseInt((tag(b, 'ht:approx_traffic') || '0').replace(/[^0-9]/g, ''), 10) || 0;
    const news = [...b.matchAll(/<ht:news_item>([\s\S]*?)<\/ht:news_item>/g)].map((m) => ({
      title: tag(m[1], 'ht:news_item_title'), url: tag(m[1], 'ht:news_item_url'), outlet: tag(m[1], 'ht:news_item_source'),
    })).filter((n) => n.url);
    return { source: 'google-trends', keyword: tag(b, 'title'), traffic, date: parseDate(tag(b, 'pubDate')), news };
  });
}

// 2) RSS 헤드라인(제목+원문 링크). 부처 보도자료는 primary:true
export const FEEDS = [
  { id: 'moef', name: '기획재정부 보도자료', url: 'https://www.moef.go.kr/com/detailRssTagService.do?bbsId=MOSFBBS_000000000028', primary: true },
  { id: 'mohw', name: '보건복지부 보도자료', url: 'https://www.mohw.go.kr/rss/board.es?mid=a10503000000&bid=0027', primary: true },
  { id: 'moel', name: '고용노동부 알림', url: 'https://www.moel.go.kr/rss/notice.do', primary: true },
  { id: 'yna-economy', name: '연합뉴스 경제', url: 'https://www.yna.co.kr/rss/economy.xml' },
  { id: 'hankyung-economy', name: '한국경제 경제', url: 'https://www.hankyung.com/feed/economy' },
  { id: 'yna-intl', name: '연합뉴스 국제', url: 'https://www.yna.co.kr/rss/international.xml', world: true },
  { id: 'bbc-business', name: 'BBC Business', url: 'https://feeds.bbci.co.uk/news/business/rss.xml', world: true },
  { id: 'cnbc-economy', name: 'CNBC Economy', url: 'https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=20910258', world: true },
];

export async function rssHeadlines(feed, maxAgeDays = 3) {
  const xml = await fetchText(feed.url);
  const cutoff = Date.now() - maxAgeDays * 864e5;
  return items(xml).map((b) => {
    const date = parseDate(tag(b, 'pubDate') || tag(b, 'dc:date'));
    let url = tag(b, 'link');
    if (feed.id === 'moef') url = url.replace('http://mofe.go.kr', 'https://www.moef.go.kr');
    return { source: feed.id, outlet: feed.name, title: tag(b, 'title'), url, date, primary: !!feed.primary, world: !!feed.world };
  }).filter((x) => x.title && x.url && (!x.date || +x.date >= cutoff));
}

// 3) Google News RSS — 최근 N일 동안 이 질의를 다룬 **매체 수**만 센다
export async function googleNewsOutlets(query, days = 2) {
  const q = encodeURIComponent(`${query} when:${days}d`);
  const xml = await fetchText(`https://news.google.com/rss/search?q=${q}&hl=ko&gl=KR&ceid=KR:ko`);
  const outlets = new Set();
  const titles = [];
  for (const b of items(xml)) {
    const src = tag(b, 'source');
    if (src) outlets.add(src);
    titles.push(tag(b, 'title'));
  }
  return { query, outlets: [...outlets], count: outlets.size, articles: titles.length, sample: titles.slice(0, 3) };
}

// 4) GDELT DOC 2.0 — 세계 뉴스. 결과 URL 은 원문이라 인용 가능(GDELT 인용 표기 필요)
export const WORLD_QUERIES = [
  { q: '"exchange rate" (won OR yen OR dollar)', ko: '환율' },
  { q: '"oil prices" OR "crude oil"', ko: '유가' },
  { q: '"gold price" OR "gold prices"', ko: '금값' },
  { q: '"Federal Reserve" "interest rate"', ko: '미국 금리' },
  { q: 'tariff consumer prices', ko: '관세·물가' },
];

let lastGdelt = 0;
export async function gdelt(query, { timespan = '1d', max = 8 } = {}) {
  const url = `https://api.gdeltproject.org/api/v2/doc/doc?query=${encodeURIComponent(`(${query}) sourcelang:english`)}&mode=artlist&format=json&maxrecords=${max}&timespan=${timespan}&sort=hybridrel`;
  for (let attempt = 0; attempt < 2; attempt++) {
    const wait = lastGdelt + 6500 - Date.now();
    if (wait > 0) await sleep(wait);
    lastGdelt = Date.now();
    const txt = await fetchText(url, 25000).catch((e) => `ERR ${e.message}`);
    if (txt.startsWith('{')) {
      const j = JSON.parse(txt);
      return (j.articles || []).map((a) => ({ source: 'gdelt', outlet: a.domain, title: a.title, url: a.url, date: parseDate(a.seendate?.replace(/(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z/, '$1-$2-$3T$4:$5:$6Z')) }));
    }
    if (attempt === 0) await sleep(12000);
  }
  return [];
}

// 5) 뭉게 기존 글 검색(공개 REST, 로그인 없음) — 내부링크 후보·중복 판단
export async function mungeExisting(keyword, n = 3) {
  try {
    const j = JSON.parse(await fetchText(`https://mungge.com/wp-json/wp/v2/posts?search=${encodeURIComponent(keyword)}&_fields=title,link,date&per_page=${n * 3}`));
    // WP 검색은 본문까지 맞추므로 제목에 키워드가 든 글만 «같은 주제»로 본다
    const kw = keyword.split(/\s+OR\s+/)[0].replace(/\s+/g, '');
    return j.map((p) => ({ title: unesc(p.title?.rendered || '').replace(/&#\d+;/g, ''), url: p.link, date: (p.date || '').slice(0, 10) }))
      .filter((p) => p.title.replace(/\s+/g, '').includes(kw));
  } catch { return []; }
}

export { domainOf, sleep };
