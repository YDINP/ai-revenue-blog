function calc(scroll){
  const salary=cint($('salary').value);
  if(salary<=0)return;
  const r=pensionCredit(salary,cint($('savings').value),cint($('irp').value));
  showOut(scroll);
  setT('r-main',(r.tax+r.local).toLocaleString('ko-KR'));
  setT('r-sent',r.room>0?`연 900만 원 한도까지 ${won(r.room)} 더 넣을 수 있습니다${r.savingsRoom>0?` (연금저축만으로는 ${won(Math.min(r.room,r.savingsRoom))}까지)`:''}. 12월 31일 납입분까지 올해 공제에 들어갑니다.`:'세액공제 한도(연 900만 원)를 모두 채웠습니다.');
  setT('r-base',won(r.base));setT('r-rate',(r.rate*1.1).toFixed(1)+'%');setT('r-room',won(r.room));
  setT('d-base',won(r.base));setT('d-tax',won(r.tax));setT('d-local',won(r.local));setT('d-total',won(r.tax+r.local));
}
if(typeof document!=='undefined'){ ['salary','savings','irp'].forEach(id=>$(id).addEventListener('input',e=>{fmtInput(e.target);calc(false);})); calc(false); }
if(typeof module!=='undefined')module.exports={pensionCredit};
