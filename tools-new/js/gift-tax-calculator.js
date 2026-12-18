// 상속세 및 증여세법 제26조(세율)·제53조(증여재산공제)·제53조의2(혼인·출산)·제69조(신고세액공제 3%)
const GIFT_BRACKETS=[[1e8,100,0],[5e8,200,1e7],[1e9,300,6e7],[3e9,400,1.6e8],[Infinity,500,4.6e8]];
const GIFT_DED={spouse:6e8,asc_adult:5e7,asc_minor:2e7,desc:5e7,other:1e7,none:0};
function giftTax(base){
  if(base<=0)return 0;
  for(const [lim,pm,d] of GIFT_BRACKETS){ if(base<=lim) return Math.floor(base*pm/1000)-d; }
  return 0;
}
function calcGift(o){
  const bonusOk=o.rel==='asc_adult'&&o.bonus;
  const ded=GIFT_DED[o.rel]+(bonusOk?1e8:0);
  const prior=o.prior>=1e7?o.prior:0; // 10년 내 동일인 증여는 1천만원 이상일 때만 합산
  let base=Math.max(0,o.amount+prior-ded);
  const basePrior=Math.max(0,prior-ded);
  let tax=giftTax(base)-giftTax(basePrior);
  if(base<500000)tax=0; // 과세최저한: 과세표준 50만원 미만
  tax=Math.max(0,tax);
  const credit=o.filed?Math.floor(tax*0.03):0;
  const bracket=base<=0?0:GIFT_BRACKETS.find(b=>base<=b[0])[1]/10;
  return {ded,prior,base,tax,credit,pay:tax-credit,bracket,eff:o.amount>0?(tax-credit)/o.amount*100:0};
}
function calc(scroll){
  const amount=cint($('amount').value);
  if(amount<=0)return;
  const r=calcGift({amount,prior:cint($('prior').value),rel:$('rel').value,bonus:$('bonus').checked,filed:$('filed').checked});
  showOut(scroll);
  setT('r-main',r.pay.toLocaleString('ko-KR'));
  setT('r-sent',r.base<=0?'증여재산공제 안에서 모두 공제되어 낼 증여세가 없습니다(신고는 별도).':'증여받은 날이 속한 달의 말일부터 3개월 안에 신고·납부합니다.');
  setT('r-base',won(r.base));setT('r-rate',r.bracket?r.bracket+'%':'–');setT('r-eff',r.eff.toFixed(2)+'%');
  setT('d-amount',won(amount+r.prior));setT('d-ded','-'+won(Math.min(r.ded,amount+r.prior)));
  setT('d-base',won(r.base));setT('d-tax',won(r.tax));setT('d-credit','-'+won(r.credit));setT('d-pay',won(r.pay));
}
function onRel(){const a=$('rel').value==='asc_adult';$('bonus-row').style.display=a?'':'none';if(!a)$('bonus').checked=false;calc(false);}
if(typeof document!=='undefined'){ $('amount').addEventListener('input',e=>fmtInput(e.target));$('prior').addEventListener('input',e=>fmtInput(e.target));onRel(); }
if(typeof module!=='undefined')module.exports={giftTax,calcGift};
