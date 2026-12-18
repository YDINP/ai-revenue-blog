// 사업소득 원천징수: 소득세 3% + 지방소득세(소득세의 10%) = 3.3%
function withholding(gross){
  const inc=Math.floor(gross*0.03);          // 소득세 3% (1원 미만 절사)
  const loc=Math.floor(inc*0.1/10)*10;       // 지방소득세 10% (10원 미만 절사)
  return {gross,inc,loc,tax:inc+loc,net:gross-inc-loc};
}
function grossFromNet(net){
  let g=Math.ceil(net/0.967)-5;
  for(let i=0;i<20;i++,g++){ if(withholding(g).net===net)return g; }
  return Math.round(net/0.967);
}
function onMode(){const a=$('mode').value==='fwd';$('fld-gross').style.display=a?'':'none';$('fld-net').style.display=a?'none':'';calc(false);}
function calc(scroll){
  const fwd=$('mode').value==='fwd';
  let gross;
  if(fwd){gross=cint($('gross').value);}else{const net=cint($('net').value);if(net<=0)return;gross=grossFromNet(net);}
  if(gross<=0)return;
  const r=withholding(gross);
  showOut(scroll);
  setT('hero-lbl',fwd?'실수령액 (예상)':'세전 금액 (예상)');
  setT('r-main',(fwd?r.net:r.gross).toLocaleString('ko-KR'));
  setT('r-sent',fwd?`세전 ${won(r.gross)}에서 원천징수액 ${won(r.tax)}을 뺀 금액입니다.`:`실수령 ${won(r.net)}을 받으려면 세전 ${won(r.gross)}를 지급해야 합니다.`);
  setT('r-inc',won(r.inc));setT('r-loc',won(r.loc));setT('r-tax',won(r.tax));
  setT('d-gross',won(r.gross));setT('d-inc','-'+won(r.inc));setT('d-loc','-'+won(r.loc));setT('d-net',won(r.net));
  setT('r-note',r.inc<1000?'소득세가 1,000원 미만이면 원천징수하지 않는 소액부징수 대상일 수 있습니다.':'');
}
if(typeof document!=='undefined'){ $('gross').addEventListener('input',e=>fmtInput(e.target));$('net').addEventListener('input',e=>fmtInput(e.target));onMode(); }
if(typeof module!=='undefined')module.exports={withholding,grossFromNet};
