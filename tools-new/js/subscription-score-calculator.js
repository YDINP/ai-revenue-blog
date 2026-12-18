// 주택공급에 관한 규칙 [별표 1] 가점제 적용기준 — 무주택기간 32 + 부양가족 35 + 청약통장 가입기간 17 = 84점
function homelessPts(status,years){
  if(status!=='home')return 0;
  return Math.min(32,(Math.floor(years)+1)*2);
}
function familyPts(n){return Math.min(35,5+5*Math.max(0,n));}
function savingsPts(months){
  if(months<6)return 1;
  if(months<12)return 2;
  return Math.min(17,Math.floor(months/12)+2);
}
function calc(scroll){
  const st=$('status').value;
  const yrs=Math.max(0,cint($('years').value));
  const fam=Math.max(0,Math.floor(cint($('fam').value)));
  const sy=Math.max(0,cint($('sy').value)),sm=Math.max(0,cint($('sm').value));
  const a=homelessPts(st,yrs),b=familyPts(fam),c=savingsPts(Math.floor(sy)*12+Math.floor(sm));
  const t=a+b+c;
  showOut(scroll);
  setT('r-main',String(t));setT('r-unit','점 / 84점');
  setT('r-sent',`만점(84점)의 ${(t/84*100).toFixed(1)}%입니다.`);
  setT('r-a',a+'점');setT('r-b',b+'점');setT('r-c',c+'점');
  setT('d-a',a+' / 32점');setT('d-b',b+' / 35점');setT('d-c',c+' / 17점');setT('d-t',t+' / 84점');
  $('seg-a').style.width=(a/84*100)+'%';$('seg-b').style.width=(b/84*100)+'%';$('seg-c').style.width=(c/84*100)+'%';
}
if(typeof document!=='undefined'){ calc(false); }
if(typeof module!=='undefined')module.exports={homelessPts,familyPts,savingsPts};
