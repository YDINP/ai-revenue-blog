import fs from 'node:fs/promises';
const D='D:/Temp/growth-1220/g2/';
const r=JSON.parse(await fs.readFile(D+'crawl.json','utf8')).filter(x=>['post','page'].includes(x.type)&&x.status==200);
const norm=u=>{try{const x=new URL(u,'https://mungge.com/');if(x.host!=='mungge.com')return null;let p=decodeURI(x.pathname).toLowerCase();if(!p.endsWith('/'))p+='/';return p}catch{return null}};
const live=new Set(r.map(x=>norm(x.url)));
const edges=[];let i=0;
await Promise.all(Array.from({length:4},async()=>{while(i<r.length){const x=r[i++];
 const f=D+'html/'+Buffer.from(norm(x.url)).toString('base64url').slice(0,120)+'.html';
 let h; try{h=await fs.readFile(f,'utf8')}catch{h=await (await fetch(x.url)).text();await fs.writeFile(f,h)}
 const s=h.indexOf('entry-content'); let e=h.indexOf('<footer',s); if(e<0)e=h.length;
 const main=h.slice(s,e);
 for(const m of main.matchAll(/href="([^"#]+)/g)){const p=norm(m[1]);if(!p||/^\/(wp-|category|tag|feed|xmlrpc)/.test(p)||p==='/')continue;edges.push([norm(x.url),p]);}
}}));
const inb={},out={};for(const [a,b] of edges){if(a===b)continue;(inb[b]=inb[b]||new Set()).add(a);(out[a]=out[a]||new Set()).add(b)}
const broken={};for(const [a,b] of edges){if(!live.has(b)&&!/^\/(series|guide|compare)\//.test(b)){(broken[b]=broken[b]||new Set()).add(a)}}
const brokenList=Object.entries(broken).map(([k,v])=>({target:k,from:[...v]}));
// verify broken via HTTP
for(const b of brokenList){const res=await fetch('https://mungge.com'+encodeURI(b.target),{redirect:'manual'});b.status=res.status;}
const realBroken=brokenList.filter(b=>b.status===404);
const rows=r.map(x=>({url:x.url,type:x.type,title:x.title,inbound:(inb[norm(x.url)]||new Set()).size,outbound:(out[norm(x.url)]||new Set()).size}));
await fs.writeFile(D+'links.json',JSON.stringify({rows,broken:realBroken,allBroken:brokenList},null,1));
const posts=rows.filter(x=>x.type==='post');
console.log('posts zero inbound',posts.filter(x=>x.inbound===0).length,'/',posts.length,'; tools zero inbound',rows.filter(x=>x.url.includes('/tools/')&&x.inbound===0).length);
console.log('broken targets',realBroken.length,'links',realBroken.reduce((a,b)=>a+b.from.length,0),'other statuses',brokenList.filter(b=>b.status!==404).map(b=>b.target+' '+b.status).slice(0,10));
