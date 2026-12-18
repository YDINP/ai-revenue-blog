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
console.log(`통과 ${n}건`);
