import fs from 'node:fs/promises';
const OUT='D:/Temp/growth-1220/g2/';
const sm = async s => [...(await (await fetch(`https://mungge.com/sitemap-${s}.xml`)).text()).matchAll(/<loc>([^<]+)<\/loc>(?:\s*<lastmod>([^<]+))?/g)].map(m=>({url:m[1],lastmod:m[2]||''}));
const posts = await sm('post-type-post'), pages = await sm('post-type-page'), cats = await sm('taxonomy-category');
const lists = JSON.parse(await fs.readFile(OUT+'idx-lists.json','utf8'));
const extra = [...lists.noindex, ...lists.crawled].map(r=>r.split('\t')[0]);
const tagSample = lists.discovered.map(r=>r.split('\t')[0]).filter(u=>u.includes('/tag/')).slice(0,5);
const all = [...posts.map(x=>({...x,type:'post'})), ...pages.map(x=>({...x,type:'page'})), ...cats.map(x=>({...x,type:'cat'}))];
const seen = new Set(all.map(x=>x.url));
for (const u of [...extra, ...tagSample, 'https://mungge.com/']) if(!seen.has(u)){seen.add(u); all.push({url:u,type:'extra'});}
const dec = s => s.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#0?39;|&#x27;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&#8211;/g,'–').replace(/&#8217;/g,'’');
async function one(x){
  try{
    const r = await fetch(x.url,{redirect:'manual',headers:{'user-agent':'Mozilla/5.0 (compatible; seo-audit)'}});
    x.status=r.status; x.location=r.headers.get('location')||''; x.xrobots=r.headers.get('x-robots-tag')||'';
    if(r.status!==200) return x;
    const h = await r.text();
    const head = h.slice(0, h.indexOf('</head>')+7);
    x.title = dec((head.match(/<title[^>]*>([^<]*)/)||[])[1]||'');
    x.desc = dec((head.match(/<meta name="description" content="([^"]*)"/)||[])[1]||'');
    x.robots = (head.match(/<meta name=['"]robots['"] content=['"]([^'"]*)/)||[])[1]||'';
    x.canonical = (head.match(/<link rel=['"]canonical['"] href=['"]([^'"]*)/)||[])[1]||'';
    x.ogtitle = dec((head.match(/property="og:title" content="([^"]*)/)||[])[1]||'');
    const ld=[...h.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
    const types=new Set(); for(const j of ld){ for(const m of j.matchAll(/"@type"\s*:\s*"([^"]+)"/g)) types.add(m[1]); }
    x.ldTypes=[...types].join('|');
    x.h1 = (h.match(/<h1[^>]*>/g)||[]).length;
    const body = h.slice(h.indexOf('</head>'));
    const main = body.match(/<div class="entry-content[\s\S]*?(?=<footer|<\/article)/)?.[0] || '';
    x.words = main.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().length;
    const links=[...main.matchAll(/href="(https:\/\/mungge\.com\/[^"#?]*)/g)].map(m=>m[1]);
    x.internalLinks=[...new Set(links)].filter(l=>l!==x.url).join(' ');
    x.imgNoAlt=(main.match(/<img(?![^>]*alt="[^"]+")[^>]*>/g)||[]).length;
    x.bytes=h.length;
  }catch(e){x.err=e.message}
  return x;
}
let i=0; const res=[];
await Promise.all(Array.from({length:4},async()=>{while(i<all.length){const x=all[i++]; res.push(await one(x));}}));
await fs.writeFile(OUT+'crawl.json', JSON.stringify(res,null,1));
console.log(res.length, 'done');
