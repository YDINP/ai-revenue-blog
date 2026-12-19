// 2026년 귀속 연말정산 공용 계산식 (순수 함수). 각 페이지 JS 앞에 붙여서 쓴다.
// 근거: 소득세법 제47조·제55조·제59조·제59조의2·제59조의3·제59조의4, 조세특례제한법 제95조의2·제126조의2
const M=10000;
// 근로소득공제 (소득세법 제47조, 한도 2천만 원)
function laborDeduction(s){
  let d;
  if(s<=500*M)d=s*0.7;
  else if(s<=1500*M)d=350*M+(s-500*M)*0.4;
  else if(s<=4500*M)d=750*M+(s-1500*M)*0.15;
  else if(s<=10000*M)d=1200*M+(s-4500*M)*0.05;
  else d=1475*M+(s-10000*M)*0.02;
  return Math.floor(Math.min(d,2000*M,s));
}
// 기본세율 (소득세법 제55조)
const TAX_BR=[[1400*M,6,0],[5000*M,15,126*M],[8800*M,24,576*M],[15000*M,35,1544*M],[30000*M,38,1994*M],[50000*M,40,2594*M],[100000*M,42,3594*M],[Infinity,45,6594*M]];
function incomeTax(base){
  if(base<=0)return 0;
  for(const [lim,r,d] of TAX_BR){ if(base<=lim)return Math.floor(base*r/100)-d; }
  return 0;
}
function marginalRate(base){ if(base<=0)return 0; return TAX_BR.find(b=>base<=b[0])[1]; }
// 근로소득세액공제 (소득세법 제59조)
function laborCreditLimit(s){
  if(s<=3300*M)return 74*M;
  if(s<=7000*M)return Math.max(66*M,74*M-Math.floor((s-3300*M)*8/1000));
  if(s<=12000*M)return Math.max(50*M,66*M-Math.floor((s-7000*M)/2));
  return Math.max(20*M,50*M-Math.floor((s-12000*M)/2));
}
function laborCredit(tax,s){
  const raw=tax<=130*M?Math.floor(tax*0.55):Math.floor(715000+(tax-130*M)*0.3);
  return Math.min(raw,laborCreditLimit(s));
}
// 자녀세액공제 (소득세법 제59조의2): 대상 자녀 수, 출산·입양 순번(0 없음, 1 첫째, 2 둘째, 3 셋째 이상)
function childCredit(n,birth){
  const a=n<=0?0:n===1?25*M:55*M+(n-2)*40*M;
  const b=[0,30*M,50*M,70*M][Math.min(birth||0,3)];
  return a+b;
}
// 신용카드 등 소득공제 (조특법 제126조의2 ②·⑩·⑪) — 2026년 사용분
function cardDeduction(o){
  const s=o.salary, le7=s<=7000*M;
  const market=o.market||0, transit=o.transit||0, debit=o.debit||0;
  const culture=le7?(o.culture||0):0;
  const credit=(o.credit||0)+(le7?0:(o.culture||0)); // 7천만 초과면 문화체육분은 신용카드분(15%)으로 본다
  const total=credit+debit+culture+market+transit;
  const min=s*0.25;
  const gross=market*0.4+transit*0.4+culture*0.3+debit*0.3+credit*0.15;
  let sub;
  if(min<=credit)sub=min*0.15;
  else if(min<=credit+debit+culture)sub=credit*0.15+(min-credit)*0.3;
  else sub=credit*0.15+(debit+culture)*0.3+(min-credit-debit-culture)*0.4;
  const base=Math.max(0,Math.floor(gross-sub));
  const k=o.kids||0;
  const limit=le7?(k>=2?400*M:k===1?350*M:300*M):(k>=2?300*M:k===1?275*M:250*M);
  const extraCap=Math.min(Math.floor(market*0.4+transit*0.4+culture*0.3),le7?300*M:200*M);
  const extra=base>limit?Math.min(base-limit,extraCap):0;
  return {total,min:Math.floor(min),over:Math.max(0,total-min),base,limit,extra,ded:Math.min(base,limit)+extra};
}
// 의료비 세액공제 (소득세법 제59조의4 ②): 3% 문턱은 일반 → 본인 등 → 미숙아 → 난임 순으로 뺀다
function medicalCredit(o){
  const th=Math.floor(o.salary*0.03);
  let short=0;
  let g=(o.general||0)-th;
  if(g<0){short=-g;g=0;}
  const gAmt=Math.min(g,700*M);
  const take=(v)=>{v=v||0;const r=Math.max(0,v-short);short=Math.max(0,short-v);return r;};
  const sp=take(o.special), pre=take(o.premature), inf=take(o.infertility);
  const credit=Math.floor(gAmt*0.15+sp*0.15+pre*0.2+inf*0.3);
  return {th,gAmt,sp,pre,inf,base:gAmt+sp+pre+inf,credit};
}
// 월세 세액공제 (조특법 제95조의2): 총급여 8천만 원 이하, 5,500만 원 이하 17%·그 외 15%, 연 1천만 원 한도
function rentCredit(salary,annualRent){
  if(salary>8000*M)return {ok:false,rate:0,base:0,credit:0};
  const rate=salary<=5500*M?17:15;
  const base=Math.min(annualRent,1000*M);
  return {ok:true,rate,base,credit:Math.floor(base*rate/100)};
}
// 연금계좌 세액공제 (소득세법 제59조의3): 연금저축 600만, IRP 합산 900만, 총급여 5,500만 원 이하 15%·초과 12%
function pensionCredit(salary,savings,irp){
  const s=Math.min(savings||0,600*M);
  const base=Math.min(s+(irp||0),900*M);
  const rate=salary<=5500*M?15:12;
  const tax=Math.floor(base*rate/100);
  return {base,rate,tax,local:Math.floor(tax*0.1),room:900*M-base,savingsRoom:Math.max(0,600*M-s)};
}
// 4대보험 근로자 부담 추정 (2026 요율: 국민연금 4.75%·기준소득월액 상한 659만 원, 건강 3.595%, 장기요양 건강의 13.14%, 고용 0.9%)
function insEstimate(salary){
  const np=Math.floor(Math.min(salary/12,659*M)*0.0475)*12;
  const hi=Math.floor(salary*0.03595);
  const ltc=Math.floor(hi*0.1314);
  const ei=Math.floor(salary*0.009);
  return {np,hi:hi+ltc+ei};
}
// 기부금 세액공제 (소득세법 제59조의4 ④, 한도 계산 생략): 1천만 원까지 15%, 초과분 30%
function donationCredit(d){ d=d||0; return Math.floor(Math.min(d,1000*M)*0.15+Math.max(0,d-1000*M)*0.3); }
// 연말정산 결정세액 — 항목별 공제(특별소득공제+특별세액공제+월세)와 표준세액공제 13만 원 중 유리한 쪽
function yearEnd(o){
  const s=o.salary;
  const lab=laborDeduction(s), earned=s-lab;
  const personal=150*M*Math.max(1,o.people||1)+100*M*(o.elderly||0)+200*M*(o.disabled||0);
  const card=o.cardDed||0;
  const np=o.np||0, ins=o.ins||0;
  const common=childCredit(o.kids||0,o.birth||0)+pensionCredit(s,o.savings,o.irp).tax+(o.marriage?50*M:0);
  const med=medicalCredit({salary:s,general:o.medGeneral,special:o.medSpecial}).credit;
  const special=Math.floor(Math.min(o.insurance||0,100*M)*0.12)+med+Math.floor((o.edu||0)*0.15)+donationCredit(o.donation);
  const rent=rentCredit(s,o.rent||0).credit;
  const run=(itemized)=>{
    const base=Math.max(0,earned-personal-np-card-(itemized?ins:0));
    const tax=incomeTax(base);
    const lc=laborCredit(tax,s);
    const other=common+(itemized?special+rent:13*M);
    const credits=lc+other;
    const decided=Math.max(0,tax-credits);
    return {base,tax,lc,other,credits,decided};
  };
  const A=run(true), B=run(false);
  const best=B.decided<A.decided?B:A;
  const std=best===B;
  const local=Math.floor(best.decided*0.1);
  const prepaid=o.prepaid||0, prepaidLocal=Math.floor(prepaid*0.1);
  return {lab,earned,personal,np,ins:std?0:ins,card,std,...best,local,prepaid,
    refund:prepaid-best.decided,refundLocal:prepaidLocal-local,refundTotal:(prepaid-best.decided)+(prepaidLocal-local),
    itemized:A,standard:B,rate:marginalRate(best.base)};
}
