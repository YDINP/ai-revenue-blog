// 주택 중개보수 상한 — 공인중개사법 시행규칙 별표 1(2021.10.19 시행)·서울시 주택중개보수 조례 별표 1(2021.12.30 시행)
const BR_SALE=[[5e7,6,250000],[2e8,5,800000],[9e8,4,0],[12e8,5,0],[15e8,6,0],[Infinity,7,0]];
const BR_LEASE=[[5e7,5,200000],[1e8,4,300000],[6e8,3,0],[12e8,4,0],[15e8,5,0],[Infinity,6,0]];
function leaseAmount(dep,monthly){
  let v=dep+monthly*100;
  if(monthly>0&&v<5e7)v=dep+monthly*70; // 환산액이 5천만원 미만이면 월차임×70
  return v;
}
function brokerage(kind,dep,monthly){
  const amount=kind==='sale'?dep:leaseAmount(dep,kind==='wolse'?monthly:0);
  const table=kind==='sale'?BR_SALE:BR_LEASE;
  const row=table.find(r=>amount<r[0]);
  const raw=Math.floor(amount*row[1]/1000);
  const fee=row[2]?Math.min(raw,row[2]):raw;
  const vat=Math.floor(fee*0.1);
  return {amount,pm:row[1],cap:row[2],raw,fee,vat,total:fee+vat,capped:!!row[2]&&raw>row[2]};
}
function onKind(){
  const k=$('kind').value;
  $('lbl-dep').textContent=k==='sale'?'매매 거래금액 (원)':'보증금 (원)';
  $('fld-monthly').style.display=k==='wolse'?'':'none';
  calc(false);
}
function calc(scroll){
  const k=$('kind').value;
  const dep=cint($('dep').value),mon=cint($('monthly').value);
  if(dep<=0&&!(k==='wolse'&&mon>0))return;
  const r=brokerage(k,dep,mon);
  showOut(scroll);
  setT('r-main',r.fee.toLocaleString('ko-KR'));
  setT('r-sent',k==='wolse'?`보증금 ${won(dep)} + 월세 ${won(mon)}를 환산한 거래금액 ${won(r.amount)} 기준입니다.`:`거래금액 ${won(r.amount)} 기준 상한요율을 적용했습니다.`);
  setT('r-rate',(r.pm/10)+'%');setT('r-cap',r.cap?won(r.cap):'없음');setT('r-vat',won(r.vat));
  setT('d-amount',won(r.amount));setT('d-raw',won(r.raw));setT('d-fee',won(r.fee));setT('d-vat',won(r.vat));setT('d-total',won(r.total));
  setT('r-note',r.capped?'한도액이 적용되어 거래금액×요율보다 낮아졌습니다.':'');
}
if(typeof document!=='undefined'){ $('dep').addEventListener('input',e=>fmtInput(e.target));$('monthly').addEventListener('input',e=>fmtInput(e.target));onKind(); }
if(typeof module!=='undefined')module.exports={brokerage,leaseAmount};
