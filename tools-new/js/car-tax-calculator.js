// 지방세법 제127조 비영업용 승용자동차 cc당 세액 + 지방교육세 30%, 차령 3년째부터 매년 5%(최대 50%) 경감
function carRatePerCc(cc){return cc<=1000?80:cc<=1600?140:200;}
function ageReduction(age){return age<3?0:Math.min(50,(age-2)*5);}
const f10=n=>Math.floor(n/10)*10;
function carTax(cc,age){
  const base=cc*carRatePerCc(cc);
  const red=ageReduction(age);
  const tax=f10(base*(100-red)/100);
  const edu=f10(tax*0.3);
  return {base,red,tax,edu,total:tax+edu,half:Math.floor((tax+edu)/2)};
}
function calc(scroll){
  const cc=Math.floor(cint($('cc').value));
  if(cc<=0)return;
  const age=parseInt($('age').value,10);
  const r=carTax(cc,age);
  showOut(scroll);
  setT('r-main',r.total.toLocaleString('ko-KR'));
  setT('r-sent',`1년치(연세액)입니다. 6월·12월 두 번에 나눠 내면 회당 약 ${won(r.half)}입니다.`);
  setT('r-rate','cc당 '+carRatePerCc(cc)+'원');setT('r-red',r.red+'%');setT('r-half',won(r.half));
  setT('d-base',won(r.base));setT('d-redamt','-'+won(r.base-r.tax));setT('d-tax',won(r.tax));setT('d-edu',won(r.edu));setT('d-total',won(r.total));
}
if(typeof document!=='undefined'){ $('cc').addEventListener('input',e=>fmtInput(e.target));calc(false); }
if(typeof module!=='undefined')module.exports={carTax,ageReduction,carRatePerCc};
