function calc(scroll){
  const salary=cint($('salary').value);
  if(salary<=0)return;
  const o={salary,special:cint($('special').value),general:cint($('general').value),premature:cint($('premature').value),infertility:cint($('infertility').value)};
  const r=medicalCredit(o);
  const spent=o.special+o.general+o.premature+o.infertility;
  showOut(scroll);
  setT('r-main',r.credit.toLocaleString('ko-KR'));
  setT('r-sent',spent<=r.th?`의료비 합계가 총급여의 3%(${won(r.th)})를 넘지 않아 공제가 없습니다. ${won(r.th-spent+1)} 이상 더 써야 공제가 시작됩니다.`:`총급여의 3%(${won(r.th)})를 넘는 의료비 ${won(r.base)}에 15~30%를 적용한 금액입니다.`);
  setT('r-th',won(r.th));setT('r-base',won(r.base));setT('r-local',won(Math.floor(r.credit*0.1)));
  setT('d-sp',won(r.sp));setT('d-g',won(r.gAmt));setT('d-pre',won(r.pre));setT('d-inf',won(r.inf));setT('d-credit',won(r.credit));
  setT('r-note',o.general-r.th>700*M?'본인·65세 이상·장애인·6세 이하 외 가족 의료비는 연 700만 원까지만 공제 대상입니다.':'');
}
if(typeof document!=='undefined'){ ['salary','special','general','premature','infertility'].forEach(id=>$(id).addEventListener('input',e=>{fmtInput(e.target);calc(false);})); calc(false); }
if(typeof module!=='undefined')module.exports={medicalCredit};
