import fs from 'node:fs/promises';
const D='D:/Temp/growth-1220/g2/';
const r=JSON.parse(await fs.readFile(D+'crawl.json','utf8'));
const idx=JSON.parse(await fs.readFile(D+'idx-indexed.json','utf8')).map(x=>x.split('\t'));
const norm=u=>decodeURI(u).toLowerCase();
const cur=new Set(r.filter(x=>['post','page','cat'].includes(x.type)).map(x=>norm(x.url)));
const out=[];
for(const [u,last] of idx){ if(cur.has(norm(u))) continue;
  const res=await fetch(u,{redirect:'manual'}); out.push({url:u,last,status:res.status,loc:res.headers.get('location')||''});}
await fs.writeFile(D+'indexed-not-in-sitemap.json',JSON.stringify(out,null,1));
const c={};for(const o of out){c[o.status]=(c[o.status]||0)+1}console.log(c);
console.log(out.filter(o=>o.status!=404).map(o=>decodeURI(o.url).slice(18)+' '+o.status+' '+o.loc).join('\n'));
