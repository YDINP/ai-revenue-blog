function calc(scroll){
  const salary=cint($('salary').value), monthly=cint($('monthly').value), months=Math.min(12,Math.max(0,cint($('months').value)));
  if(salary<=0||monthly<=0)return;
  const annual=monthly*months;
  const r=rentCredit(salary,annual);
  showOut(scroll);
  setT('r-main',r.credit.toLocaleString('ko-KR'));
  setT('r-sent',!r.ok?'총급여가 8천만 원을 넘으면 월세 세액공제를 받을 수 없습니다.':`연간 월세 ${won(annual)} 중 ${won(r.base)}에 ${r.rate}%를 적용한 금액입니다. 결정세액(낼 세금)이 이보다 적으면 그만큼만 공제됩니다.`);
  setT('r-rate',r.ok?r.rate+'%':'대상 아님');setT('r-annual',won(annual));setT('r-local',won(Math.floor(r.credit*0.1)));
  setT('d-annual',won(annual));setT('d-base',won(r.base));setT('d-rate',r.ok?r.rate+'%':'–');setT('d-credit',won(r.credit));
  setT('r-note',annual>1000*M?'연 1천만 원을 넘는 월세는 공제 대상에서 빠집니다.':'');
}
if(typeof document!=='undefined'){ ['salary','monthly'].forEach(id=>$(id).addEventListener('input',e=>{fmtInput(e.target);calc(false);})); $('months').addEventListener('input',()=>calc(false)); calc(false); }
if(typeof module!=='undefined')module.exports={rentCredit};
