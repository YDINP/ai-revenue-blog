function calc(scroll){
  const salary=cint($('salary').value);
  if(salary<=0)return;
  const r=cardDeduction({salary,credit:cint($('credit').value),debit:cint($('debit').value),market:cint($('market').value),transit:cint($('transit').value),culture:cint($('culture').value),kids:+$('kids').value});
  const rate=+$('rate').value;
  showOut(scroll);
  setT('r-main',r.ded.toLocaleString('ko-KR'));
  setT('r-sent',r.over<=0?`사용액이 최저사용금액(총급여의 25%) ${won(r.min)}을 넘지 않아 공제가 없습니다. ${won(r.min-r.total)} 더 써야 공제가 시작됩니다.`:`과세표준에서 ${won(r.ded)}을 빼 줍니다. 한계세율 ${rate}%(지방소득세 포함)라면 세금이 약 ${won(r.ded*rate/100)} 줄어듭니다.`);
  setT('r-min',won(r.min));setT('r-limit',won(r.limit));setT('r-save',won(r.ded*rate/100));
  setT('d-total',won(r.total));setT('d-min','-'+won(r.min));setT('d-base',won(r.base));setT('d-cap',won(Math.min(r.base,r.limit)));setT('d-extra','+'+won(r.extra));setT('d-ded',won(r.ded));
  setT('r-note',salary>7000*M?'총급여 7천만 원 초과: 도서·공연·박물관·영화·체육시설 사용분 30% 공제와 그 추가 한도는 적용되지 않아, 입력한 문화체육 사용분은 신용카드분(15%)으로 계산했습니다.':'');
}
if(typeof document!=='undefined'){ ['salary','credit','debit','market','transit','culture'].forEach(id=>$(id).addEventListener('input',e=>{fmtInput(e.target);calc(false);})); calc(false); }
if(typeof module!=='undefined')module.exports={cardDeduction};
