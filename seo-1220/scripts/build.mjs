import fs from 'node:fs/promises';
const D='D:/Temp/growth-1220/g2/', OUT='D:/park/YD_Claude_RND/ai-revenue-blog/seo-1220/';
const J=async f=>JSON.parse(await fs.readFile(D+f,'utf8'));
const crawl=await J('crawl.json'), links=await J('links.json'), deadIdx=await J('indexed-not-in-sitemap.json'), impr=await J('impr-pages-final.json');
const idxSet=new Set((await J('idx-indexed.json')).map(x=>decodeURI(x.split('\t')[0]).toLowerCase()));
const live=crawl.filter(x=>['post','page'].includes(x.type)&&x.status===200);
const csv=rows=>rows.map(r=>r.map(v=>{v=String(v??'');return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(',')).join('\r\n');
const STOP=new Set('2026 2027 2025 h2 guide complete top top5 top10 top12 top15 best the and vs for of to a in how what with game ai dev review finance lifestyle travel health education blog'.split(' '));
const toks=u=>{const p=decodeURI(new URL(u,'https://mungge.com').pathname).toLowerCase().replace(/^\/(blog\/)?(\d{4}-\d{2}-\d{2}-)?/,'');return new Set(p.split(/[^a-z0-9가-힣]+/).filter(t=>t&&!STOP.has(t)&&!/^\d+$/.test(t)))};
const cat=u=>(decodeURI(u).match(/\/(?:blog\/)?\d{4}-\d{2}-\d{2}-([a-z]+)-/)||[])[1]||'';
const liveT=live.filter(x=>x.type==='post'||x.url.includes('/tools/')).map(x=>({url:x.url,t:toks(x.url),cat:cat(x.url),title:x.title}));
const catPage={game:'/category/%ed%85%8c%ed%81%ac%c2%b7%ea%b0%9c%eb%b0%9c/game/',ai:'/category/%ed%85%8c%ed%81%ac%c2%b7%ea%b0%9c%eb%b0%9c/ai/',dev:'/category/%ed%85%8c%ed%81%ac%c2%b7%ea%b0%9c%eb%b0%9c/dev/',review:'/category/%ed%85%8c%ed%81%ac%c2%b7%ea%b0%9c%eb%b0%9c/review/',finance:'/category/%ec%83%9d%ed%99%9c%c2%b7%ec%9e%ac%ed%85%8c%ed%81%ac/finance/',travel:'/category/%ec%83%9d%ed%99%9c%c2%b7%ec%9e%ac%ed%85%8c%ed%81%ac/travel/',lifestyle:'/category/%ec%83%9d%ed%99%9c%c2%b7%ec%9e%ac%ed%85%8c%ed%81%ac/lifestyle/',health:'/category/%ec%83%9d%ed%99%9c%c2%b7%ec%9e%ac%ed%85%8c%ed%81%ac/health/',education:'/category/%ec%83%9d%ed%99%9c%c2%b7%ec%9e%ac%ed%85%8c%ed%81%ac/education/'};
function best(u){const a=toks(u),c=cat(u);let b=null,bs=0;for(const x of liveT){const inter=[...a].filter(t=>x.t.has(t)).length;if(!inter)continue;const s=inter/Math.sqrt(a.size*x.t.size)+(c&&x.cat===c?0.1:0);if(s>bs){bs=s;b=x}}return {b,bs}}
// 1) redirects
const src=new Map();
for(const d of deadIdx.filter(d=>d.status===404)) src.set(new URL(d.url).pathname,{from:d.url,why:'구글 색인에 있던 URL(지금 404)',impr:0});
for(const x of impr.filter(x=>x.status===404)){const p=new URL(x.final).pathname;const e=src.get(p)||{from:x.final,why:'',impr:0};e.impr+=x.impr;e.why=(e.why?e.why+' + ':'')+`옛 주소 노출 ${x.impr}회(평균 ${x.pos}위)`;src.set(p,e)}
const OV={'2026-07-20-finance-2027-minimum-wage-10700-real-pay':'https://mungge.com/tools/hourly-wage-calculator/','2026-07-07-finance-etf-investment-beginners-leverage':'https://mungge.com/2026-12-14-lifestyle-dividend-stocks-2026-how-to-pick-etf-guide/','2026-07-20-lifestyle-climate-card-last-recharge-2026':'https://mungge.com/2026-10-04-finance-climate-card-2026-price-postpaid-end-climate-pass-switch/','2026-07-07-health-tropical-night-sleep-disorder-sleeptech':'https://mungge.com/2026-02-25-health-2026-sleep-improvement-scientific-lifestyle-habits-guide/'};
const red=[['from_path','to_url','match_score','confidence','reason','gsc_impressions_16m']];
for(const [p,e] of [...src.entries()].sort((a,b)=>b[1].impr-a[1].impr)){
  const {b,bs}=best(e.from); const c=cat(e.from);
  let to,conf; const ov=Object.entries(OV).find(([k])=>p.includes(k)); if(ov){to=ov[1];conf='높음(수동)'} else if(b&&bs>=0.45){to=b.url;conf='높음'} else if(b&&bs>=0.3){to=b.url;conf='중간(제목 확인)'} else {to=catPage[c]?'https://mungge.com'+catPage[c]:'https://mungge.com/';conf='낮음(카테고리로)'}
  red.push([decodeURI(p),decodeURI(to),bs.toFixed(2),conf,e.why,e.impr]);
}
await fs.writeFile(OUT+'redirects-301.csv','\ufeff'+csv(red));
// 2) titles
const byUrl=Object.fromEntries(live.map(x=>[decodeURI(x.url).toLowerCase(),x]));
const pq=await J('page-queries.json'); const cand=await J('cand.json');
const prop={
 '/2026-03-23-education-2026-self-development-books-top-12-life-changing-must-read-guide/':['2026 자기계발 베스트셀러·추천 책 12권: 분야별 고르는 법','2026년 자기계발 베스트셀러 중 습관·돈·시간관리·마인드셋 분야별로 12권을 골라 핵심 내용과 나에게 맞는 책 고르는 기준을 정리했습니다.','2026 한국 자기계발 베스트셀러 (노출 31·평균 7.7위·클릭 0)','중','옛 주소(life-revenue)에서 393회 노출·클릭 0 → 검색어가 제목 앞에 없음. mungge 주소에서는 노출이 거의 없어 효과는 재노출 이후'],
 '/2026-07-13-travel-gangneung-sokcho-1night2days-2026/':['강릉·속초 1박2일 코스 2026: KTX 이동시간·동선 2안 정리','서울→강릉 KTX 최단 1시간 54분, 속초는 KTX가 없어 버스 연계가 필요합니다. 실제 이동시간으로 검증한 1박2일 동선 2안과 성수기 숙박비까지 정리했습니다.','강릉 속초 ktx (노출 6·평균 8.3위)','저','검색어 «ktx»가 제목에 없음'],
 '/tools/hourly-wage-calculator/':['주휴수당 포함 시급 계산기 2026 (2027 최저시급 반영)','시급과 주당 근무시간만 넣으면 주휴수당 포함 주급·월급(세전)을 바로 계산합니다. 2026·2027 최저시급 버튼 제공.','주휴수당 포함 시급 계산기 (노출 6·평균 7.8위)','저','현재 제목이 짧고(도구 점검 title-too-short) 검색어 순서와 다름'],
 '/steam-reviews-sales-correlation-2026/':['스팀 판매량 보는 법: 리뷰 수로 판매량 추정하기 (2026)','스팀 판매량은 공개되지 않지만 리뷰 수로 추정할 수 있습니다. 박스라이터 배수의 시대별 변화, 긍정률(평가 등급)의 영향, 매출 역산 공식을 실측 데이터로 정리했습니다.','스팀 판매량 (43위)·스팀 판매량 보는 법 (48~50위)·스팀 평가 등급 (22위)','저','순위가 20위 밖이라 제목만으론 1페이지 어려움. 본문에 «스팀 판매량 보는 법» 소제목·FAQ 보강과 함께'],
 '/tools/gold-price-calculator/':['금값 계산기: 오늘 금 시세로 돈·g 환산 (24K·18K·14K)','오늘 금 한 돈은 얼마일까? 국내 금거래소 고시 시세로 순금(24K)·18K·14K를 살 때(VAT 포함)와 팔 때 가격으로 계산합니다.','금 가격 계산기 (47위)·금값 계산기 (40위) / 옛 주소 노출 94·9.6위','저','검색어는 «금값 계산기»가 더 짧고 흔함 [추정]'],
 '/tools/time-calculator/':['시간 더하기·빼기 계산기: 경과 시간·근무시간 바로 계산','특정 시각에 시간을 더하거나 빼고, 두 시각 사이 경과 시간(근무시간)을 계산합니다. 자정을 넘기는 야간 근무도 지원합니다.','시간 더하기 계산기 (44위) / 옛 주소 노출 60·8.8위','저','검색어 그대로 제목 앞에'],
 '/2026-07-07-game-steam-upcoming-games-2026-h2-wishlist/':['(바꾸지 않음)','(바꾸지 않음)','2026 스팀 출시 예정 게임 (노출 9·평균 3.7위·CTR 22%)','높음','사이트에서 유일하게 클릭이 나는 글. 제목 유지'],
};
const tl=[['url','gsc_impr_16m','gsc_clicks','avg_pos','indexed_now','current_title','current_meta','proposed_title','proposed_meta','basis_query','risk','note','decision']];
for(const c of cand.slice(0,30)){
  const p=decodeURI(new URL(c.url).pathname); const cur=byUrl[decodeURI(c.url).toLowerCase()]; if(!cur) continue;
  const pr=prop[p]; const q=(pq[c.url]||[]).flatMap(s=>s.rows.map(r=>`${r[0]}(${r[2]}회·${r[4]}위)`)).join('; ');
  if(pr) tl.push([decodeURI(c.url),c.impr,c.clicks,c.pos,idxSet.has(decodeURI(c.url).toLowerCase())?'Y':'N',cur.title,cur.desc,pr[0],pr[1],pr[2],pr[3],pr[4],pr[0].startsWith('(')?'유지':'변경 제안']);
  else tl.push([decodeURI(c.url),c.impr,c.clicks,c.pos,idxSet.has(decodeURI(c.url).toLowerCase())?'Y':'N',cur.title,cur.desc,'','',q||'(검색어 비공개: 노출이 적어 GSC가 숨김)','-','근거 검색어가 없어 제목 변경 보류','보류']);
}
await fs.writeFile(OUT+'titles-meta.csv','\ufeff'+csv(tl));
// 3) internal links for orphans
const rows=links.rows; const orphan=rows.filter(x=>x.type==='post'&&x.inbound===0);
const il=[['orphan_url','orphan_title','add_link_in(1)','add_link_in(2)','add_link_in(3)','anchor_hint']];
const P=liveT.filter(x=>!x.url.includes('/tools/'));
for(const o of orphan){const a=toks(o.url),c=cat(o.url);
  const sc=P.filter(x=>x.url!==o.url).map(x=>({x,s:[...a].filter(t=>x.t.has(t)).length/Math.sqrt(a.size*x.t.size||1)+(x.cat===c?0.15:0)})).sort((p,q)=>q.s-p.s).slice(0,3).filter(z=>z.s>0.2);
  if(!sc.length) continue;
  il.push([decodeURI(o.url),o.title.replace(/ – 뭉게$/,''),...[0,1,2].map(i=>sc[i]?decodeURI(sc[i].x.url):''),o.title.replace(/ – 뭉게$/,'').split(/[:：]/)[0]]);
}
await fs.writeFile(OUT+'internal-links-orphans.csv','\ufeff'+csv(il));
console.log('redirects',red.length-1,'titles',tl.length-1,'orphans',orphan.length,'with suggestions',il.length-1);
console.log('conf',Object.entries(red.slice(1).reduce((m,r)=>(m[r[3]]=(m[r[3]]||0)+1,m),{})));
