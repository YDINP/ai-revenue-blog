// 계산 로직 검증: 공식 예시값·손계산. 실행: node tools-new/test.mjs
import fs from 'node:fs'; import path from 'node:path';
import assert from 'node:assert/strict';
import { HERE, PRELUDE } from './common.mjs';
const load = (slug) => { const m = { exports: {} }; new Function('module', PRELUDE.split('\n').filter(l=>!l.startsWith('const $=')&&!l.startsWith('function setT')&&!l.startsWith('function showOut')).join('\n') + fs.readFileSync(path.join(HERE,'js',slug+'.js'),'utf8'))(m); return m.exports; };
let n = 0; const eq = (a, b, msg) => { assert.equal(a, b, msg); n++; };

// 증여세 — 상증세법 §26 세율, NTS 공제표
const g = load('gift-tax-calculator');
const G = (o) => g.calcGift({ amount: 0, prior: 0, rel: 'none', bonus: false, filed: true, ...o });
eq(g.giftTax(1e8), 1e7, '1억 10%'); eq(g.giftTax(5e8), 9e7, '5억 경계 20%/30% 연속'); eq(g.giftTax(10e8), 2.4e8); eq(g.giftTax(30e8), 1.04e9); eq(g.giftTax(40e8), 1.54e9);
eq(G({ amount: 5e8, rel: 'asc_adult' }).pay, 77600000, '성년 자녀 5억');
eq(G({ amount: 5e8, rel: 'asc_adult' }).tax, 80000000);
eq(G({ amount: 10e8, rel: 'spouse' }).tax, 70000000, '배우자 10억');
eq(G({ amount: 4e7, rel: 'asc_adult' }).pay, 0, '공제 이내');
eq(G({ amount: 5e8, rel: 'asc_adult', bonus: true }).base, 3.5e8, '혼인출산 1억');
eq(G({ amount: 4e7, prior: 3e7, rel: 'asc_adult' }).pay, 1940000, '10년 합산');
eq(G({ amount: 3e7, prior: 5e6, rel: 'asc_adult' }).base, 0, '1천만 미만 이전증여는 합산 안 함');
eq(G({ amount: 5.04e7, rel: 'asc_adult' }).tax, 0, '과세최저한 50만 미만');
eq(G({ amount: 1e8, rel: 'other' }).tax, 9000000);
eq(G({ amount: 5e8, rel: 'asc_adult', filed: false }).pay, 80000000, '미신고 공제 없음');
eq(G({ amount: 5e8, rel: 'desc', bonus: true }).ded, 5e7, '혼인출산은 직계존속 증여에만');

// 중개보수 — 서울시 조례 별표1
const b = load('brokerage-fee-calculator');
eq(b.brokerage('sale', 3e8, 0).fee, 1200000, '3억 0.4%'); eq(b.brokerage('sale', 9e8, 0).fee, 4500000, '9억 0.5%');
eq(b.brokerage('sale', 1.5e8, 0).fee, 750000); eq(b.brokerage('sale', 1.8e8, 0).fee, 800000, '한도 80만'); eq(b.brokerage('sale', 4e7, 0).fee, 240000);
eq(b.brokerage('sale', 4.5e7, 0).fee, 250000, '4500만 0.6%=27만→한도25만');
eq(b.brokerage('jeonse', 3e8, 0).fee, 900000, '전세 3억 0.3%'); eq(b.brokerage('jeonse', 7e8, 0).fee, 2800000, '6억 이상 0.4%');
eq(b.leaseAmount(1e7, 5e5), 6e7, '보증금1천+월50 → 6천만'); eq(b.brokerage('wolse', 1e7, 5e5).fee, 240000, '0.4% 6천만');
eq(b.leaseAmount(5e6, 3e5), 2.6e7, '환산 5천 미만이면 ×70'); eq(b.brokerage('wolse', 5e6, 3e5).fee, 130000);
eq(b.brokerage('sale', 3e8, 0).vat, 120000);

// 프리랜서 3.3%
const f = load('freelancer-tax-calculator');
const w = f.withholding(1e6); eq(w.inc, 30000); eq(w.loc, 3000); eq(w.net, 967000);
eq(f.withholding(3e6).net, 2901000); eq(f.grossFromNet(967000), 1e6); eq(f.grossFromNet(2901000), 3e6);
eq(f.withholding(f.grossFromNet(1234567)).net, 1234567, '역산 임의값 왕복');
eq(f.withholding(123456).loc, 370, '지방소득세 10원 미만 절사(370.3→370)');

// 자동차세 — 위 자치단체·민간 예시와 동일(998cc 103,792원 / 1,600cc 291,200원)
const c = load('car-tax-calculator');
eq(c.carTax(998, 1).total, 103790); eq(c.carTax(1600, 1).total, 291200); eq(c.carTax(1998, 1).total, 519480); eq(c.carTax(1601, 1).tax, 320200);
eq(c.ageReduction(2), 0); eq(c.ageReduction(3), 5); eq(c.ageReduction(12), 50); eq(c.ageReduction(15), 50);
eq(c.carTax(2000, 5).tax, 340000); eq(c.carTax(2000, 5).edu, 102000); eq(c.carTax(2000, 12).total, 260000);

// 청약 가점 — 주택공급에 관한 규칙 별표1
const s = load('subscription-score-calculator');
eq(s.homelessPts('home', 0.5), 2); eq(s.homelessPts('home', 1), 4); eq(s.homelessPts('home', 14.9), 30); eq(s.homelessPts('home', 15), 32); eq(s.homelessPts('home', 30), 32); eq(s.homelessPts('own', 9), 0); eq(s.homelessPts('young', 9), 0);
eq(s.familyPts(0), 5); eq(s.familyPts(3), 20); eq(s.familyPts(6), 35); eq(s.familyPts(9), 35);
eq(s.savingsPts(3), 1); eq(s.savingsPts(6), 2); eq(s.savingsPts(11), 2); eq(s.savingsPts(12), 3); eq(s.savingsPts(179), 16); eq(s.savingsPts(180), 17); eq(s.savingsPts(300), 17);
eq(s.homelessPts('home', 15) + s.familyPts(6) + s.savingsPts(180), 84, '만점 84');

// ───── 연말정산 2026년 귀속 5종 — 소득세법 제47·55·59·59조의2~4, 조특법 제95조의2·126조의2. 기대값은 손계산 ─────
const CORE = fs.readFileSync(path.join(HERE,'js','_yearend-core.js'),'utf8');
const loadYE = (slug) => { const m = { exports: {} }; const pre = PRELUDE.split('\n').filter(l=>!l.startsWith('const $=')&&!l.startsWith('function setT')&&!l.startsWith('function showOut')).join('\n'); new Function('module', pre + CORE + '\n' + fs.readFileSync(path.join(HERE,'js',slug+'.js'),'utf8'))(m); return m.exports; };
const core = (() => { const m = { exports: {} }; new Function('module', CORE + '\nmodule.exports={laborDeduction,incomeTax,laborCreditLimit,laborCredit,childCredit,cardDeduction,medicalCredit,rentCredit,pensionCredit,insEstimate,donationCredit,yearEnd};')(m); return m.exports; })();
// 근로소득공제
eq(core.laborDeduction(4e6), 2.8e6, '500만 이하 70%'); eq(core.laborDeduction(1e7), 5.5e6); eq(core.laborDeduction(3e7), 9.75e6); eq(core.laborDeduction(5e7), 12.25e6, '5천만 → 1,225만');
eq(core.laborDeduction(1.2e8), 15.15e6); eq(core.laborDeduction(5e8), 2e7, '한도 2천만');
// 기본세율 — 구간 경계 연속성(국세청 표의 기본세액과 일치)
eq(core.incomeTax(14e6), 840000); eq(core.incomeTax(5e7), 6240000); eq(core.incomeTax(8.8e7), 15360000); eq(core.incomeTax(1.5e8), 37060000); eq(core.incomeTax(3e8), 94060000); eq(core.incomeTax(1e9), 384060000);
eq(core.incomeTax(31391300), 3448695);
// 근로소득세액공제 한도
eq(core.laborCreditLimit(3.3e7), 740000); eq(core.laborCreditLimit(5e7), 660000, '74만-13.6만=60.4만 → 최소 66만'); eq(core.laborCreditLimit(4e7), 684000);
eq(core.laborCreditLimit(7.1e7), 500000, '66만-5만=61만? → (7100-7000)만×1/2=50만 차감 → 16만 → 최소 50만');
eq(core.laborCreditLimit(1.3e8), 200000); eq(core.laborCredit(1e6, 3e7), 550000, '130만 이하 55%'); eq(core.laborCredit(2e6, 3e7), 740000, '71.5만+21만=92.5만 → 한도 74만');
// 자녀세액공제
eq(core.childCredit(1,0), 250000); eq(core.childCredit(2,0), 550000); eq(core.childCredit(3,0), 950000); eq(core.childCredit(0,2), 500000, '둘째 출산 50만');
// 신용카드 — 최저사용금액·공제율·자녀 한도·추가 한도
const C = (o) => core.cardDeduction({ salary: 5e7, credit: 0, debit: 0, market: 0, transit: 0, culture: 0, kids: 0, ...o });
eq(C({ credit: 2e7 }).ded, 1125000, '신용 2천만: (2천-1,250)×15%');
eq(C({ credit: 1e7 }).ded, 0, '25% 미달');
eq(C({ credit: 1.25e7, debit: 1e7 }).ded, 3000000, '체크 1천만×30% = 300만, 한도 300만');
eq(C({ credit: 1.25e7, debit: 1e7, market: 5e6 }).ded, 5000000, '전통시장 200만 → 추가한도');
eq(C({ credit: 1.25e7, debit: 1.2e7, kids: 2 }).ded, 3600000, '자녀 2명 한도 400만 안');
eq(C({ credit: 1.25e7, debit: 1.5e7, kids: 1 }).ded, 3500000, '자녀 1명 한도 350만');
eq(C({ credit: 5e6, debit: 1e7 }).ded, 750000, '신용<최저: 체크에서 차감 (1천-750)×30%');
eq(core.cardDeduction({ salary: 8e7, credit: 2e7, debit: 2e7, culture: 1e6, kids: 0 }).ded, 2500000, '7천 초과 기본한도 250만');
eq(core.cardDeduction({ salary: 8e7, credit: 2e7, debit: 2e7, transit: 1e7, kids: 2 }).ded, 5000000, '7천 초과 자녀2 300만 + 대중교통 추가 200만 한도');
// 의료비 — 3% 차감 순서
const MD = (o) => core.medicalCredit({ salary: 5e7, ...o });
eq(MD({ special: 3e6 }).credit, 225000, '본인 300만-150만=150만×15%');
eq(MD({ special: 3e6, general: 8e5 }).credit, 345000, '일반 80만 먼저 차감, 부족 70만 본인에서');
eq(MD({ general: 1e7 }).credit, 1050000, '일반 1천만-150만=850만 → 700만 한도');
eq(MD({ special: 1e6, infertility: 2e6 }).credit, 450000, '본인 100만 모두 차감, 난임 150만×30%');
eq(MD({ special: 1e6 }).credit, 0, '3% 미달');
// 월세
eq(core.rentCredit(5e7, 7.2e6).credit, 1224000, '17%'); eq(core.rentCredit(5.5e7, 1.2e7).credit, 1700000, '경계 17%, 1천만 한도');
eq(core.rentCredit(7e7, 1.2e7).credit, 1500000, '15%'); eq(core.rentCredit(8.1e7, 6e6).credit, 0, '8천 초과 제외');
// 연금계좌
const pc = core.pensionCredit(5e7, 6e6, 3e6); eq(pc.tax, 1350000); eq(pc.local, 135000); eq(pc.tax + pc.local, 1485000, '900만×16.5%');
eq(core.pensionCredit(8e7, 8e6, 0).base, 6e6, '연금저축 600 한도'); eq(core.pensionCredit(8e7, 6e6, 0).tax, 720000, '12%');
eq(core.pensionCredit(5e7, 0, 1e7).base, 9e6, 'IRP 단독 900');
// 연말정산 통합 — 총급여 5천만, 본인 1인, 4대보험 직접 입력. 손계산: 과세표준 31,391,300 / 산출 3,448,695 / 근로세액공제 66만 / 결정 2,788,695
const Y = core.yearEnd({ salary: 5e7, prepaid: 3e6, people: 1, np: 2375000, ins: 2483700 });
eq(Y.base, 31391300); eq(Y.tax, 3448695); eq(Y.lc, 660000); eq(Y.decided, 2788695); eq(Y.std, false, '보험료 소득공제가 있으면 항목별이 유리');
eq(Y.standard.decided, 3031250, '표준: 과세표준 33,875,000 → 3,821,250-66만-13만'); eq(Y.local, 278869); eq(Y.refund, 211305); eq(Y.refundTotal, 211305 + 300000 - 278869);
// 자녀 2명·월세·연금 넣으면 결정세액에서 그대로 빠지는지
const Y2 = core.yearEnd({ salary: 5e7, prepaid: 3e6, people: 1, np: 2375000, ins: 2483700, kids: 2, rent: 6e6, savings: 3e6 });
eq(Y2.decided, 2788695 - 550000 - 1020000 - 450000);
// 표준세액공제가 유리한 경우: 4대보험 0으로 입력(특별소득공제 없음) → 표준 13만이 항목별 0보다 유리
eq(core.yearEnd({ salary: 3e7, people: 1, np: 0, ins: 0 }).std, true);
// 결정세액 0 하한
eq(core.yearEnd({ salary: 1.5e7, people: 3, np: 0, ins: 0 }).decided, 0);
eq(core.insEstimate(5e7).np, Math.floor(5e7/12*0.0475)*12);
// 페이지 JS 가 core 와 같이 로드되는지
eq(loadYE('card-deduction-calculator').cardDeduction({ salary: 5e7, credit: 2e7 }).ded, 1125000);
eq(loadYE('year-end-tax-refund-calculator').yearEnd({ salary: 5e7, prepaid: 3e6, people: 1, np: 2375000, ins: 2483700 }).decided, 2788695);
for (const s of ['monthly-rent-tax-credit-calculator','medical-expense-tax-credit-calculator','pension-tax-credit-calculator']) eq(typeof Object.values(loadYE(s))[0], 'function', s);
console.log(`통과 ${n}건`);
