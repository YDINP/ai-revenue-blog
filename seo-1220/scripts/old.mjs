import fs from 'node:fs/promises';
const D='D:/Temp/growth-1220/g2/';
const t=JSON.parse(await fs.readFile(D+'gsc-tables.json','utf8'));
const parse=v=>v.split('\n').filter(l=>/\t/.test(l)&&/^https?:/.test(l.trim())).map(l=>{const [u,c,i,ctr,p]=l.split('\t').map(s=>s.trim());return {url:u,clicks:+c,impr:+i.replace(/,/g,''),ctr,pos:+p}});
const lf=parse(t['https%3A%2F%2Flife-revenue-blog.vercel.app%2F|page']);
const mg=parse(t['sc-domain%3Amungge.com|page']).filter(x=>!x.url.includes('#'));
async function final(u){let cur=u,hops=[];for(let k=0;k<5;k++){const r=await fetch(cur,{redirect:'manual'});hops.push(r.status);const l=r.headers.get('location');if(r.status>=300&&r.status<400&&l){cur=new URL(l,cur).href;continue}return {final:cur,status:r.status,hops:hops.join('>')}}return {final:cur,status:'loop',hops:hops.join('>')}}
const out=[];
for(const x of [...lf.map(x=>({...x,prop:'life-revenue'})),...mg.map(x=>({...x,prop:'mungge'}))]){Object.assign(x,await final(x.url));out.push(x);}
await fs.writeFile(D+'impr-pages-final.json',JSON.stringify(out,null,1));
const bad=out.filter(x=>x.status!==200);
console.log('total',out.length,'bad',bad.length,'bad impr',bad.reduce((a,b)=>a+b.impr,0),'all impr',out.reduce((a,b)=>a+b.impr,0));
console.log(bad.sort((a,b)=>b.impr-a.impr).slice(0,25).map(x=>`${x.impr}\t${x.pos}\t${x.status}\t${decodeURI(x.url).replace(/https:\/\/[^/]+/,'')}`).join('\n'));
