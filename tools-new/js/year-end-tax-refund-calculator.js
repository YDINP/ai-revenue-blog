function ins(){const s=cint($('salary').value);return insEstimate(s);}
function calc(scroll){
  const salary=cint($('salary').value);
  if(salary<=0)return;
  const est=ins();
  const npIn=$('np').value.trim(), hiIn=$('hi').value.trim();
  const card=cardDeduction({salary,credit:cint($('ccredit').value),debit:cint($('cdebit').value),market:cint($('cmarket').value),kids:+$('kidsAll').value});
  const r=yearEnd({salary,prepaid:cint($('prepaid').value),people:+$('people').value,elderly:+$('elderly').value,disabled:+$('disabled').value,
    kids:+$('kids').value,birth:+$('birth').value,marriage:$('marriage').checked,
    np:npIn?cint(npIn):est.np,ins:hiIn?cint(hiIn):est.hi,cardDed:card.ded,
    insurance:cint($('insurance').value),medSpecial:cint($('medSpecial').value),medGeneral:cint($('medGeneral').value),
    edu:cint($('edu').value),donation:cint($('donation').value),rent:cint($('rent').value),savings:cint($('savings').value),irp:cint($('irp').value)});
  showOut(scroll);
  const t=r.refundTotal;
  setT('hero-lbl',t>=0?'예상 환급액 (지방소득세 포함)':'예상 추가 납부액 (지방소득세 포함)');
  setT('r-main',Math.abs(t).toLocaleString('ko-KR'));
  setT('r-sent',r.prepaid<=0?'기납부세액을 넣지 않아 결정세액만 계산했습니다. 급여명세서의 소득세 합계를 넣으면 환급액이 나옵니다.':(t>=0?`이미 낸 소득세 ${won(r.prepaid)}보다 확정된 세금이 적어 돌려받습니다.`:`이미 낸 소득세 ${won(r.prepaid)}보다 확정된 세금이 많아 더 냅니다.`));
  setT('r-dec',won(r.decided));setT('r-rate',r.rate?r.rate+'%':'–');setT('r-way',r.std?'표준세액공제':'항목별 공제');
  setT('d-salary',won(salary));setT('d-lab','-'+won(r.lab));setT('d-ded','-'+won(r.personal+r.np+r.ins+r.card));
  setT('d-base',won(r.base));setT('d-tax',won(r.tax));setT('d-lc','-'+won(r.lc));setT('d-other','-'+won(r.other));
  setT('d-dec',won(r.decided));setT('d-local',won(r.local));setT('d-pre',won(r.prepaid+Math.floor(r.prepaid*0.1)));
  setT('d-ref',(t>=0?'+':'-')+won(Math.abs(t)));
  setT('r-note',`소득공제 내역: 인적공제 ${won(r.personal)} · 국민연금 ${won(r.np)} · 건강·고용보험 ${won(r.ins)}${r.std?'(표준세액공제를 고르면 빠짐)':''} · 신용카드 등 ${won(r.card)}. ${!npIn||!hiIn?'4대보험은 2026 요율로 추정했습니다. 원천징수영수증 값을 넣으면 더 정확합니다.':''}`);
}
if(typeof document!=='undefined'){ document.querySelectorAll('#calcForm input[inputmode]').forEach(el=>el.addEventListener('input',e=>{fmtInput(e.target);})); calc(false); }
if(typeof module!=='undefined')module.exports={yearEnd};
