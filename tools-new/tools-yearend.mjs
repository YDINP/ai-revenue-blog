// 연말정산 시즌 계산기 5종 (2026년 귀속, 2027년 1~2월 연말정산용). 계산 JS 는 js/_yearend-core.js + js/<slug>.js.
import fs from 'node:fs';
import path from 'node:path';
import { HERE, field, select, resultCard, faqLd, pageBody, inputCard } from './common.mjs';

const CORE = fs.readFileSync(path.join(HERE, 'js', '_yearend-core.js'), 'utf8');
const loadJs = (slug) => CORE + '\n' + fs.readFileSync(path.join(HERE, 'js', `${slug}.js`), 'utf8');
const BASIS = '2026년 귀속(2027년 1~2월 연말정산) 기준 · 기준일 2026-12-20';
const note = '<p class="tip" id="r-note" style="margin-top:10px"></p>';
const withNote = (html) => html.replace('</div>\n</div>', '</div>\n' + note + '\n</div>');
const faqHtml = (faq) => `<h2>자주 묻는 질문</h2>\n${faq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('\n')}`;
const appLd = (name, description) => ({
  '@context': 'https://schema.org', '@type': 'WebApplication', name, applicationCategory: 'FinanceApplication',
  operatingSystem: 'Web', offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' }, description,
});
const COMMON_DISC = '입력값은 서버로 전송되지 않고 브라우저에서만 계산됩니다. 실제 공제 여부와 금액은 회사 연말정산 결과, 국세청 홈택스 「연말정산 미리보기·간소화」, 세무 전문가를 통해 확인하세요.';
const NTS_1216 = { t: '국세청 보도자료 「연말정산 꼼꼼하게 챙겨서 혜택으로 돌려받으세요」(2026-12-16, 2026년 귀속 개정사항)', url: 'https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1356780' };
const LAW_IT = { t: '소득세법 (국가법령정보센터, 2026-01-01 시행분 기준)', url: 'https://www.law.go.kr/법령/소득세법' };
const LAW_JT = { t: '조세특례제한법 (국가법령정보센터, 2026-01-01 시행분 기준)', url: 'https://www.law.go.kr/법령/조세특례제한법' };

// 내부 링크 — mungge.com 에 실제로 있는 글·계산기만 (2026-12-20 사이트맵 확인)
const P = {
  changes: ['/2026-10-24-finance-year-end-tax-settlement-2026-changes-child-card-deduction-guide/', '2026년 귀속 연말정산 달라지는 점', '자녀 있으면 카드공제 한도 최대 400만 원'],
  credits: ['/2026-10-03-finance-tax-credit-2026-year-end-settlement-items-conditions-guide/', '2026 세액공제 총정리', '결혼·월세·의료비 등 항목별 조건'],
  card1: ['/2026-11-21-finance-credit-card-income-deduction-2026-conditions-limit-calculation/', '신용카드 소득공제 조건·한도·계산법', '연말정산 전 4단계 점검'],
  card2: ['/2026-10-08-finance-credit-card-income-deduction-2026-guide/', '신용카드 소득공제 2026 총정리', '결제수단 고르는 법'],
  pension: ['/2026-12-10-finance-pension-savings-fund-guide-2026-how-to-choose/', '연금저축펀드 2026 가입 방법과 고르는 기준', '세액공제 계산, 펀드·보험 비교'],
  irp: ['/2026-11-07-finance-retirement-pension-reform-2026-irp-dc-checklist/', '2026년 퇴직연금 제도 변경 총정리', 'IRP·DC형 가입자 점검 5가지'],
  health: ['/2026-11-19-finance-health-insurance-premium-2026-dependent-criteria-lookup-guide/', '2026년 건강보험료 인상 총정리', '피부양자 조건과 환급금 조회'],
  hometown: ['/2026-07-11-travel-hometown-love-donation-tax-benefit-guide/', '고향사랑기부제 가이드', '세액공제와 답례품'],
  parttime: ['/2026-12-12-lifestyle-weekend-part-time-job-guide-2026-rules-tax-refund/', '주말 알바 2026 총정리', '3.3% 세금 환급까지'],
};
const T = {
  refund: ['/tools/year-end-tax-refund-calculator/', '연말정산 환급금 계산기', '결정세액과 환급·추가납부 예상'],
  card: ['/tools/card-deduction-calculator/', '신용카드 소득공제 계산기', '2026 자녀 한도 반영'],
  rent: ['/tools/monthly-rent-tax-credit-calculator/', '월세 세액공제 계산기', '15%·17%, 연 1천만 원 한도'],
  medical: ['/tools/medical-expense-tax-credit-calculator/', '의료비 세액공제 계산기', '총급여 3% 초과분'],
  pension: ['/tools/pension-tax-credit-calculator/', '연금저축·IRP 세액공제 계산기', '연 900만 원 한도'],
  salary: ['/tools/salary-calculator/', '연봉 실수령액 계산기', '4대보험·근로소득세 반영'],
  freelancer: ['/tools/freelancer-tax-calculator/', '프리랜서 3.3% 세금 계산기', '원천징수·실수령액'],
};
const KIDS = [[0, '없음'], [1, '1명'], [2, '2명 이상']];
const RATES = [[16.5, '16.5% (과세표준 1,400만~5,000만 원)'], [6.6, '6.6% (1,400만 원 이하)'], [26.4, '26.4% (8,800만 원 이하)'], [38.5, '38.5% (1.5억 원 이하)']];
const n = (k) => Array.from({ length: k }, (_, i) => [i, `${i}명`]);

// ───────────────────────── 1. 연말정산 환급금 ─────────────────────────
const refFaq = [
  ['연말정산 환급액은 어떻게 정해지나요?', '1년 동안 월급에서 미리 뗀 소득세(기납부세액)와 연말정산으로 확정한 세금(결정세액)을 비교합니다. 미리 낸 세금이 더 많으면 차액을 돌려받고, 적으면 더 냅니다. 지방소득세(소득세의 10%)도 같은 방식으로 정산됩니다.'],
  ['기납부세액은 어디서 보나요?', '매달 급여명세서의 「소득세」 항목을 1년치 더하거나, 회사에서 받는 근로소득 원천징수영수증의 「기납부세액(주(현)근무지)」 소득세 칸을 보면 됩니다. 지방소득세는 넣지 않습니다.'],
  ['표준세액공제와 항목별 공제는 무엇이 다른가요?', '건강보험료 등 특별소득공제, 보험료·의료비·교육비·기부금 특별세액공제, 월세 세액공제를 하나도 신청하지 않으면 연 13만 원의 표준세액공제를 받습니다. 이 계산기는 두 방법을 모두 계산해 세금이 적은 쪽을 보여 줍니다.'],
  ['2026년 귀속에서 달라진 점은 무엇인가요?', '신용카드 등 소득공제 한도가 자녀 수에 따라 최대 400만 원(총급여 7천만 원 이하)까지 늘었고, 자녀세액공제 나이 기준이 바뀌었으며(2026년 과세기간 9세 이상 경과 규정), 초등 2학년 이하 예체능 학원비가 교육비 공제 대상이 됐습니다. 월세는 주말부부가 각각 공제받을 수 있게 됐습니다(국세청 2026-12-16 안내).'],
];
const refund = {
  slug: 'year-end-tax-refund-calculator',
  title: '연말정산 환급금 계산기 2026년 귀속 (결정세액·환급 예상)',
  description: '총급여와 미리 낸 소득세, 부양가족·카드·보험료·의료비·교육비·월세·연금저축을 넣으면 2026년 귀속 연말정산 결정세액과 환급(추가납부) 예상액을 계산합니다. 표준세액공제 자동 비교. 무료.',
  ld: [appLd('연말정산 환급금 계산기', '2026년 귀속 근로소득 연말정산 결정세액과 환급·추가납부 예상액을 계산하는 무료 도구.'), faqLd(refFaq)],
  body: pageBody({
    eyebrow: '2026년 귀속 · 무료 · 설치 불필요',
    h1pre: '연말정산 환급금', h1grad: '계산기',
    sub: '총급여와 <b>올해 미리 낸 소득세</b>, 공제 항목을 넣으면 <b>결정세액</b>과 <b>돌려받을(더 낼) 금액</b>을 계산합니다. 표준세액공제(13만 원)와 항목별 공제 중 유리한 쪽을 자동으로 고릅니다.',
    inputCard: inputCard(
      `<p class="grp">① 급여와 이미 낸 세금</p>
<div class="frow">${field('salary', '총급여 (비과세 제외 연간 급여, 원)', '50,000,000')}${field('prepaid', '기납부 소득세 (1년 합계, 지방세 제외)', '3,000,000')}</div>
<div class="frow"><div class="fld"><span class="cap">국민연금 본인 부담 (연, 원)</span><input id="np" inputmode="numeric" aria-label="국민연금 본인 부담" placeholder="비우면 2026 요율로 추정" oninput="fmtInput(this)"></div><div class="fld"><span class="cap">건강·장기요양·고용보험 본인 부담 (연, 원)</span><input id="hi" inputmode="numeric" aria-label="건강·장기요양·고용보험 본인 부담" placeholder="비우면 2026 요율로 추정" oninput="fmtInput(this)"></div></div>
<p class="grp">② 가족</p>
<div class="frow">${select('people', '기본공제 인원 (본인 포함)', [1, 2, 3, 4, 5, 6, 7].map((i) => [i, `${i}명`]))}${select('elderly', '그중 70세 이상', n(5))}</div>
<div class="frow">${select('disabled', '그중 장애인', n(5))}${select('kids', '자녀세액공제 대상 자녀', n(6))}</div>
<div class="frow">${select('birth', '2026년 출산·입양', [[0, '없음'], [1, '첫째'], [2, '둘째'], [3, '셋째 이상']])}${select('kidsAll', '카드 한도용 자녀·손자녀 수', KIDS)}</div>
<label class="chk"><input type="checkbox" id="marriage"> 2026년에 혼인신고를 했다 (혼인세액공제 50만 원, 생애 1회)</label>
<p class="grp">③ 카드 사용액 (2026년 1~12월)</p>
<div class="frow">${field('ccredit', '신용카드', '18,000,000')}${field('cdebit', '체크카드·현금영수증', '5,000,000')}</div>
<div class="frow one">${field('cmarket', '전통시장·대중교통 (신용·체크 중 해당분)', '600,000')}</div>
<p class="grp">④ 세액공제 지출 (연간, 해당 없으면 0)</p>
<div class="frow">${field('insurance', '보장성 보험료', '1,000,000')}${field('edu', '교육비 (한도 적용 후 공제대상액)', '0')}</div>
<div class="frow">${field('medSpecial', '의료비: 본인·65세 이상·장애인·6세 이하', '500,000')}${field('medGeneral', '의료비: 그 밖의 가족', '0')}</div>
<div class="frow">${field('rent', '월세 (연간 낸 금액)', '0')}${field('donation', '기부금 (일반·특례)', '0')}</div>
<div class="frow">${field('savings', '연금저축 납입액', '0')}${field('irp', '퇴직연금(IRP) 납입액', '0')}</div>`,
      '자녀세액공제 대상은 <b>기본공제 대상 자녀·손자녀 중 2026년 과세기간 9세 이상</b>(경과 규정)입니다. 2017년생은 13세 전까지 아동수당을 받으므로 이번 경과 규정이 적용되지 않는다고 국세청이 안내했습니다. 기부금은 한도 계산 없이 1천만 원까지 15%, 초과분 30%로 단순 계산합니다.'),
    result: withNote(resultCard({
      heroLbl: '예상 환급액 (지방소득세 포함)',
      kpis: [['결정세액 (소득세)', 'r-dec'], ['한계세율', 'r-rate'], ['고른 방법', 'r-way']],
      rows: [['총급여', 'd-salary'], ['근로소득공제', 'd-lab'], ['인적·보험료·카드 소득공제', 'd-ded'], ['과세표준', 'd-base'], ['산출세액', 'd-tax'], ['근로소득세액공제', 'd-lc'], ['그 밖의 세액공제', 'd-other'], ['결정세액 (소득세)', 'd-dec'], ['지방소득세 (10%)', 'd-local'], ['이미 낸 세금 (지방세 포함)', 'd-pre']],
      totalRow: ['환급(+) / 추가 납부(-)', 'd-ref'],
    })),
    content: `<h2>계산 순서</h2>
<p>총급여 − 근로소득공제 = 근로소득금액 → − 인적공제·국민연금·건강/고용보험·신용카드 등 소득공제 = <b>과세표준</b> → × 기본세율 = 산출세액 → − 근로소득세액공제·자녀·연금계좌·보험료·의료비·교육비·기부금·월세 세액공제 = <b>결정세액</b>. 결정세액이 미리 낸 세금보다 적으면 환급입니다.</p>
<h2>2026년 귀속 소득세 기본세율</h2>
<table class="tb"><tr><th>과세표준</th><th>세율</th><th>누진공제</th></tr>
<tr><td>1,400만 원 이하</td><td>6%</td><td>-</td></tr><tr><td>5,000만 원 이하</td><td>15%</td><td>126만 원</td></tr><tr><td>8,800만 원 이하</td><td>24%</td><td>576만 원</td></tr><tr><td>1억 5천만 원 이하</td><td>35%</td><td>1,544만 원</td></tr><tr><td>3억 원 이하</td><td>38%</td><td>1,994만 원</td></tr><tr><td>5억 원 이하</td><td>40%</td><td>2,594만 원</td></tr><tr><td>10억 원 이하</td><td>42%</td><td>3,594만 원</td></tr><tr><td>10억 원 초과</td><td>45%</td><td>6,594만 원</td></tr></table>
<h2>근로소득세액공제 한도</h2>
<table class="tb"><tr><th>총급여</th><th>한도</th></tr><tr><td>3,300만 원 이하</td><td>74만 원</td></tr><tr><td>7,000만 원 이하</td><td>74만 원 − (총급여 − 3,300만 원) × 0.8% (최소 66만 원)</td></tr><tr><td>1억 2천만 원 이하</td><td>66만 원 − (총급여 − 7,000만 원) × 1/2 (최소 50만 원)</td></tr><tr><td>1억 2천만 원 초과</td><td>50만 원 − (총급여 − 1억 2천만 원) × 1/2 (최소 20만 원)</td></tr></table>
${faqHtml(refFaq)}`,
    related: [T.card, T.medical, T.rent, T.pension, P.changes, P.credits, T.salary],
    disc: `참고용 계산기입니다. 근로소득만 있는 거주자를 가정하며 중도 입사·퇴사, 종(전) 근무지 합산, 주택자금·청약저축·소기업소상공인 공제, 정치자금·고향사랑 기부금, 중소기업 취업자 감면, 세액공제 이월, 소득공제 종합한도, 기부금·교육비 세부 한도는 반영하지 않습니다. 4대보험을 비워 두면 2026년 요율(국민연금 4.75%, 건강 3.595%, 장기요양 건강의 13.14%, 고용 0.9%)로 추정합니다. ${COMMON_DISC} (${BASIS})`,
    sources: [
      { t: '근로소득공제 제47조·기본세율 제55조·근로소득세액공제 제59조·자녀세액공제 제59조의2·연금계좌 제59조의3·특별세액공제 제59조의4', url: LAW_IT.url },
      { t: '신용카드 등 소득공제 제126조의2·월세 세액공제 제95조의2·혼인세액공제 제92조(2026-12-31 이전 혼인신고, 생애 1회 50만 원)', url: LAW_JT.url },
      NTS_1216,
      { t: '기본세율표 — 국세청 「종합소득세 세액계산 흐름」', url: 'https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=6594&cntntsId=7873' },
      { t: BASIS },
    ],
  }),
  js: loadJs('year-end-tax-refund-calculator'),
};

// ───────────────────────── 2. 신용카드 소득공제 ─────────────────────────
const cardFaq = [
  ['신용카드 소득공제는 언제부터 받을 수 있나요?', '신용카드·체크카드·현금영수증 등 사용액 합계가 총급여의 25%(최저사용금액)를 넘어야 합니다. 넘은 부분만 결제수단별 공제율(신용 15%, 체크·현금영수증 30%, 전통시장·대중교통 40%, 문화체육 30%)로 공제됩니다.'],
  ['2026년 귀속 공제 한도는 얼마인가요?', '기본 한도는 총급여 7천만 원 이하 300만 원, 초과 250만 원입니다. 자녀 등이 있으면 7천만 원 이하는 1명 350만 원·2명 이상 400만 원, 초과는 1명 275만 원·2명 이상 300만 원으로 늘어납니다. 전통시장·대중교통(7천만 원 이하는 문화체육 포함) 공제분은 별도로 최대 300만 원(초과자 200만 원)까지 한도 밖에서 더 받을 수 있습니다.'],
  ['25%를 넘기기 전엔 무엇으로 결제하는 게 좋나요?', '최저사용금액은 공제율이 낮은 신용카드 사용분부터 채운 것으로 계산합니다. 그래서 총급여의 25%까지는 어떤 수단이든 공제 차이가 없고, 그 뒤부터 체크카드·현금영수증 비중이 높을수록 공제가 커집니다.'],
  ['문화체육 사용분은 무엇인가요?', '총급여 7천만 원 이하 근로자가 도서·신문·공연·박물관·미술관·영화관람과 지정된 체육시설 이용료로 쓴 금액입니다. 7천만 원을 넘으면 별도 30% 공제가 없어 이 계산기는 신용카드분(15%)으로 계산합니다.'],
];
const card = {
  slug: 'card-deduction-calculator',
  title: '신용카드 소득공제 계산기 2026년 귀속 (자녀 한도 400만 원 반영)',
  description: '총급여와 신용카드·체크카드·현금영수증·전통시장·대중교통·문화체육 사용액으로 2026년 귀속 신용카드 등 소득공제액을 계산합니다. 최저사용금액 25%, 자녀 수별 한도와 추가 한도까지 반영. 무료.',
  ld: [appLd('신용카드 소득공제 계산기', '2026년 귀속 신용카드 등 사용금액 소득공제액을 최저사용금액·공제율·자녀 수별 한도로 계산하는 무료 도구.'), faqLd(cardFaq)],
  body: pageBody({
    eyebrow: '2026년 귀속 · 무료 · 설치 불필요',
    h1pre: '신용카드 소득공제', h1grad: '계산기',
    sub: '결제수단별 사용액을 넣으면 <b>최저사용금액(총급여의 25%)</b>을 뺀 뒤 공제율과 <b>2026년 자녀 수별 한도</b>를 적용한 소득공제액을 계산합니다.',
    inputCard: inputCard(
      `<div class="frow">${field('salary', '총급여 (원)', '50,000,000')}${select('kids', '기본공제 대상 자녀·손자녀', KIDS, 'calc(false)')}</div>
<div class="frow">${field('credit', '신용카드 (아래 항목 제외)', '18,000,000')}${field('debit', '체크카드·현금영수증 (아래 항목 제외)', '5,000,000')}</div>
<div class="frow">${field('market', '전통시장 사용분', '300,000')}${field('transit', '대중교통 이용분', '600,000')}</div>
<div class="frow">${field('culture', '도서·공연·영화·박물관·체육시설', '400,000')}${select('rate', '내 한계세율 (지방세 포함, 절세액 계산용)', RATES, 'calc(false)')}</div>`,
      '사용액은 <b>2026년 1월~12월</b> 기준입니다. 한 결제가 여러 항목에 해당하면(예: 전통시장에서 체크카드) <b>한 칸에만</b> 넣으세요. 국외 사용분, 자동차 구입, 세금·공과금, 상품권 구입 등은 공제 대상이 아닙니다. 홈택스 연말정산 간소화 자료(1월 15일께 공개)의 금액을 그대로 옮기면 가장 정확합니다.'),
    result: withNote(resultCard({
      heroLbl: '신용카드 등 소득공제액',
      kpis: [['최저사용금액 (25%)', 'r-min'], ['내 기본 한도', 'r-limit'], ['절세 예상', 'r-save']],
      rows: [['사용액 합계', 'd-total'], ['최저사용금액', 'd-min'], ['공제 계산액 (공제율 적용)', 'd-base'], ['기본 한도 적용', 'd-cap'], ['추가 한도 (전통시장·대중교통·문화)', 'd-extra']],
      totalRow: ['소득공제액', 'd-ded'],
    })),
    content: `<h2>결제수단별 공제율</h2>
<table class="tb"><tr><th>구분</th><th>공제율</th></tr><tr><td>신용카드</td><td>15%</td></tr><tr><td>체크카드·현금영수증·선불</td><td>30%</td></tr><tr><td>도서·신문·공연·박물관·미술관·영화·체육시설 (총급여 7천만 원 이하)</td><td>30%</td></tr><tr><td>전통시장</td><td>40%</td></tr><tr><td>대중교통</td><td>40%</td></tr></table>
<h2>2026년 귀속 공제 한도</h2>
<table class="tb"><tr><th>총급여</th><th>자녀 없음</th><th>자녀 1명</th><th>자녀 2명 이상</th><th>추가 한도</th></tr><tr><td>7천만 원 이하</td><td>300만 원</td><td>350만 원</td><td>400만 원</td><td>전통시장·대중교통·문화체육 합산 300만 원</td></tr><tr><td>7천만 원 초과</td><td>250만 원</td><td>275만 원</td><td>300만 원</td><td>전통시장·대중교통 합산 200만 원</td></tr></table>
${faqHtml(cardFaq)}`,
    related: [P.card1, P.card2, P.changes, T.refund, T.medical],
    disc: `참고용 계산기입니다. 총급여 7천만 원 초과자의 문화체육 사용분은 실제 결제수단(신용·체크)에 따라 15% 또는 30%가 되지만 이 계산기는 15%로 봅니다. 자녀 수별 한도의 「자녀 등」 범위는 시행령에 따르므로 회사 담당자·국세청 안내로 확인하세요. 절세 예상액은 소득공제액 × 입력한 한계세율로 어림한 값입니다. ${COMMON_DISC} (${BASIS})`,
    sources: [
      { t: '조세특례제한법 제126조의2(신용카드 등 사용금액에 대한 소득공제) ②·⑩·⑪항, 2025-12-23 개정', url: LAW_JT.url },
      NTS_1216,
      { t: BASIS },
    ],
  }),
  js: loadJs('card-deduction-calculator'),
};

// ───────────────────────── 3. 월세 세액공제 ─────────────────────────
const rentFaq = [
  ['월세 세액공제는 누가 받을 수 있나요?', '과세기간 종료일(12월 31일) 현재 무주택 세대의 세대주(세대주가 공제받지 않으면 세대원)이면서 총급여 8천만 원 이하(종합소득금액 7천만 원 이하)인 근로자가 대상입니다. 국민주택규모(85㎡) 이하 또는 기준시가 4억 원 이하 주택(오피스텔·고시원 포함)이어야 하고, 임대차계약서 주소와 주민등록 주소가 같아야 합니다.'],
  ['공제율과 한도는요?', '총급여 5,500만 원 이하(종합소득금액 4,500만 원 이하)는 월세의 17%, 8,000만 원 이하는 15%이며 연 1,000만 원까지 공제됩니다. 최대 공제액은 170만 원(17%)입니다.'],
  ['2026년 귀속에서 달라진 점이 있나요?', '국세청은 무주택 맞벌이 주말부부가 각각 공제받을 수 있게 됐고(부부 합산 연 1천만 원 한도), 3자녀 이상 가구는 주택 면적 기준이 100㎡ 이하로 완화됐다고 안내했습니다(2026-12-16).'],
  ['회사에서 연말정산 때 못 받았으면요?', '5월 종합소득세 신고 기간이나 5년 안에 경정청구로 받을 수 있습니다. 집주인 동의는 필요 없고 임대차계약서 사본과 월세 이체 내역이 있으면 됩니다.'],
];
const rent = {
  slug: 'monthly-rent-tax-credit-calculator',
  title: '월세 세액공제 계산기 2026년 귀속 (15%·17%, 연 1천만 원 한도)',
  description: '총급여와 월세, 납부 개월 수를 넣으면 2026년 귀속 월세 세액공제액을 계산합니다. 총급여 5,500만 원 이하 17%, 8,000만 원 이하 15%, 연 1,000만 원 한도 반영. 무료.',
  ld: [appLd('월세 세액공제 계산기', '2026년 귀속 월세액 세액공제를 공제율 15%·17%와 연 1천만 원 한도로 계산하는 무료 도구.'), faqLd(rentFaq)],
  body: pageBody({
    eyebrow: '2026년 귀속 · 무료 · 설치 불필요',
    h1pre: '월세 세액공제', h1grad: '계산기',
    sub: '총급여와 매달 내는 월세를 넣으면 <b>공제율(15% 또는 17%)</b>과 <b>연 1,000만 원 한도</b>를 적용한 월세 세액공제액을 계산합니다.',
    inputCard: inputCard(
      `<div class="frow">${field('salary', '총급여 (원)', '40,000,000')}${field('monthly', '월세 (관리비 제외, 원)', '600,000')}</div>
<div class="frow">${field('months', '2026년에 낸 개월 수', '12', { plain: true })}</div>`,
      '관리비는 공제 대상이 아닙니다. 계약서에 월세와 관리비가 나뉘어 있지 않으면 실제 낸 금액 전체를 월세로 보기도 하니 계약서를 확인하세요. 종합소득금액 기준(4,500만·7,000만 원)은 근로소득만 있으면 신경 쓰지 않아도 됩니다.'),
    result: withNote(resultCard({
      heroLbl: '월세 세액공제액',
      kpis: [['공제율', 'r-rate'], ['연간 월세', 'r-annual'], ['지방소득세 감소분', 'r-local']],
      rows: [['연간 월세', 'd-annual'], ['공제 대상액 (연 1천만 원 한도)', 'd-base'], ['공제율', 'd-rate']],
      totalRow: ['세액공제액', 'd-credit'],
    })),
    content: `<h2>월세 세액공제 요건 한눈에</h2>
<table class="tb"><tr><th>항목</th><th>기준</th></tr><tr><td>소득</td><td>총급여 8천만 원 이하 (종합소득금액 7천만 원 이하)</td></tr><tr><td>공제율</td><td>총급여 5,500만 원 이하 17%, 8,000만 원 이하 15%</td></tr><tr><td>한도</td><td>월세 연 1,000만 원</td></tr><tr><td>주택</td><td>국민주택규모(85㎡, 3자녀 이상 가구 100㎡) 이하 또는 기준시가 4억 원 이하</td></tr><tr><td>세대</td><td>12월 31일 현재 무주택 세대의 세대주(또는 공제받지 않는 세대주의 세대원)</td></tr></table>
${faqHtml(rentFaq)}`,
    related: [P.credits, P.changes, T.refund, T.card],
    disc: `참고용 계산기입니다. 공제액은 결정세액을 넘을 수 없어, 낼 세금이 적으면 계산값보다 적게 공제됩니다. 주택 요건·세대 요건·주말부부 추가 공제 요건은 시행령에 따르며 이 계산기는 판정하지 않습니다. ${COMMON_DISC} (${BASIS})`,
    sources: [
      { t: '조세특례제한법 제95조의2(월세액에 대한 세액공제), 2025-12-23 개정·2026-01-01 시행', url: LAW_JT.url },
      NTS_1216,
      { t: BASIS },
    ],
  }),
  js: loadJs('monthly-rent-tax-credit-calculator'),
};

// ───────────────────────── 4. 의료비 세액공제 ─────────────────────────
const medFaq = [
  ['의료비 세액공제는 얼마부터 받나요?', '1년 의료비 합계가 총급여의 3%를 넘어야 합니다. 넘는 부분에 15%(미숙아·선천성이상아 20%, 난임시술 30%)를 곱해 세금에서 뺍니다.'],
  ['한도가 있나요?', '본인, 6세 이하, 65세 이상, 장애인, 중증질환자 등을 위해 쓴 의료비는 한도가 없습니다. 그 밖의 부양가족 의료비는 연 700만 원까지입니다.'],
  ['총급여 3%는 어느 의료비에서 먼저 빠지나요?', '법에 정해진 순서대로 그 밖의 가족 의료비에서 먼저 빼고, 모자라면 본인 등 의료비, 미숙아·선천성이상아 의료비, 난임시술비 순으로 뺍니다. 공제율이 높은 항목이 최대한 남도록 짜인 순서입니다.'],
  ['어떤 비용이 의료비에 들어가나요?', '진료비·약값(처방), 안경·콘택트렌즈(1인당 연 50만 원), 산후조리원(출산 1회당 200만 원), 보청기·장애인 보장구 등이 포함됩니다. 미용·성형 수술비, 건강기능식품, 실손보험으로 돌려받은 금액은 빠집니다.'],
];
const medical = {
  slug: 'medical-expense-tax-credit-calculator',
  title: '의료비 세액공제 계산기 2026년 귀속 (총급여 3% 초과분·700만 원 한도)',
  description: '총급여와 본인·부양가족 의료비, 미숙아·난임시술비를 넣으면 2026년 귀속 의료비 세액공제액을 계산합니다. 총급여 3% 문턱 차감 순서와 700만 원 한도, 15·20·30% 공제율 반영. 무료.',
  ld: [appLd('의료비 세액공제 계산기', '2026년 귀속 의료비 세액공제를 총급여 3% 문턱·700만 원 한도·공제율 15·20·30%로 계산하는 무료 도구.'), faqLd(medFaq)],
  body: pageBody({
    eyebrow: '2026년 귀속 · 무료 · 설치 불필요',
    h1pre: '의료비 세액공제', h1grad: '계산기',
    sub: '의료비를 누구에게 썼는지 나눠 넣으면 <b>총급여의 3%</b>를 법정 순서대로 뺀 뒤 <b>15·20·30%</b>를 적용한 세액공제액을 계산합니다.',
    inputCard: inputCard(
      `<div class="frow">${field('salary', '총급여 (원)', '50,000,000')}${field('special', '본인·6세 이하·65세 이상·장애인·중증질환자', '2,000,000')}</div>
<div class="frow">${field('general', '그 밖의 부양가족 (한도 700만 원)', '800,000')}${field('premature', '미숙아·선천성이상아 (20%)', '0')}</div>
<div class="frow one">${field('infertility', '난임시술비 (30%)', '0')}</div>`,
      '실손보험금으로 돌려받은 금액은 <b>빼고</b> 넣으세요. 부양가족은 나이·소득 요건과 관계없이 기본공제 대상자(생계를 같이하는 가족)면 됩니다. 맞벌이라면 의료비를 쓴 사람이 아니라 <b>그 가족을 기본공제로 올린 사람</b>이 공제받습니다.'),
    result: withNote(resultCard({
      heroLbl: '의료비 세액공제액',
      kpis: [['총급여 3% 문턱', 'r-th'], ['공제 대상 의료비', 'r-base'], ['지방소득세 감소분', 'r-local']],
      rows: [['본인 등 의료비 (15%)', 'd-sp'], ['그 밖의 가족 의료비 (15%, 한도 후)', 'd-g'], ['미숙아·선천성이상아 (20%)', 'd-pre'], ['난임시술비 (30%)', 'd-inf']],
      totalRow: ['세액공제액', 'd-credit'],
    })),
    content: `<h2>의료비 세액공제 구조</h2>
<table class="tb"><tr><th>구분</th><th>공제율</th><th>한도</th></tr><tr><td>본인·6세 이하·65세 이상·장애인·중증질환자 등</td><td>15%</td><td>없음</td></tr><tr><td>그 밖의 기본공제 대상자</td><td>15%</td><td>연 700만 원</td></tr><tr><td>미숙아·선천성이상아</td><td>20%</td><td>없음</td></tr><tr><td>난임시술비</td><td>30%</td><td>없음</td></tr></table>
<p>총급여의 3%는 <b>그 밖의 가족 → 본인 등 → 미숙아·선천성이상아 → 난임시술비</b> 순서로 뺍니다(소득세법 제59조의4 제2항).</p>
${faqHtml(medFaq)}`,
    related: [P.credits, P.health, T.refund, T.card],
    disc: `참고용 계산기입니다. 공제액은 결정세액을 넘을 수 없습니다. 안경·산후조리원 등 항목별 한도는 입력 전에 직접 적용해 주세요. 6세 이하는 과세기간 개시일, 65세 이상은 종료일 기준입니다. ${COMMON_DISC} (${BASIS})`,
    sources: [
      { t: '소득세법 제59조의4 제2항(의료비 세액공제), 2026-01-01 시행분', url: LAW_IT.url },
      NTS_1216,
      { t: BASIS },
    ],
  }),
  js: loadJs('medical-expense-tax-credit-calculator'),
};

// ───────────────────────── 5. 연금저축·IRP ─────────────────────────
const penFaq = [
  ['연금저축·IRP 세액공제 한도는요?', '연금저축은 연 600만 원까지, 연금저축과 퇴직연금(IRP·DC 본인 추가 납입)을 합쳐 연 900만 원까지 공제됩니다. IRP만으로 900만 원을 채워도 됩니다.'],
  ['공제율은 얼마인가요?', '총급여 5,500만 원 이하(종합소득금액 4,500만 원 이하)는 15%, 초과는 12%입니다. 지방소득세까지 더하면 16.5%·13.2%입니다. 900만 원을 다 채우면 최대 148만 5천 원(16.5%) 또는 118만 8천 원(13.2%)입니다.'],
  ['올해 공제를 받으려면 언제까지 넣어야 하나요?', '해당 연도 12월 31일까지 납입한 금액이 그해 공제 대상입니다. 마지막 영업일에는 이체가 몰리니 미리 넣는 편이 안전합니다.'],
  ['나중에 중도 해지하면 어떻게 되나요?', '세액공제받은 납입금과 운용수익을 연금 외 방식으로 찾으면 기타소득세 16.5%가 붙어 받은 혜택을 대부분 돌려줘야 할 수 있습니다. 노후 자금으로 묶어 둘 수 있는 금액만 넣는 것이 원칙입니다.'],
];
const pension = {
  slug: 'pension-tax-credit-calculator',
  title: '연금저축·IRP 세액공제 계산기 2026 (900만 원 한도·16.5%)',
  description: '총급여와 연금저축·IRP 납입액을 넣으면 2026년 귀속 연금계좌 세액공제액(지방소득세 포함)과 남은 한도를 계산합니다. 연금저축 600만 원, 합산 900만 원 한도, 16.5%·13.2% 반영. 무료.',
  ld: [appLd('연금저축·IRP 세액공제 계산기', '연금저축·IRP 납입액으로 연금계좌 세액공제액과 남은 한도를 계산하는 무료 도구.'), faqLd(penFaq)],
  body: pageBody({
    eyebrow: '2026년 귀속 · 무료 · 설치 불필요',
    h1pre: '연금저축·IRP', h1grad: '세액공제 계산기',
    sub: '올해 넣은(넣을) <b>연금저축·IRP 금액</b>으로 세액공제액과 <b>12월 31일까지 더 넣을 수 있는 한도</b>를 계산합니다.',
    inputCard: inputCard(
      `<div class="frow">${field('salary', '총급여 (원)', '50,000,000')}${field('savings', '연금저축 납입액 (2026년)', '3,000,000')}</div>
<div class="frow one">${field('irp', 'IRP·DC 본인 추가 납입액 (2026년)', '0')}</div>`,
      '회사가 넣어 주는 퇴직연금(DC 사용자 부담분)과 퇴직금을 IRP로 옮긴 금액은 공제 대상이 아닙니다. ISA 만기 자금을 연금계좌로 옮기면 전환액의 10%(최대 300만 원)만큼 한도가 늘어나는데, 이 계산기는 반영하지 않습니다.'),
    result: resultCard({
      heroLbl: '세액공제액 (지방소득세 포함)',
      kpis: [['공제 대상 납입액', 'r-base'], ['공제율 (지방세 포함)', 'r-rate'], ['남은 한도', 'r-room']],
      rows: [['공제 대상 납입액', 'd-base'], ['소득세 공제', 'd-tax'], ['지방소득세 공제 (10%)', 'd-local']],
      totalRow: ['합계', 'd-total'],
    }),
    content: `<h2>연금계좌 세액공제 한눈에</h2>
<table class="tb"><tr><th>총급여</th><th>공제율 (지방세 포함)</th><th>최대 공제액 (900만 원 납입)</th></tr><tr><td>5,500만 원 이하</td><td>15% (16.5%)</td><td>148만 5천 원</td></tr><tr><td>5,500만 원 초과</td><td>12% (13.2%)</td><td>118만 8천 원</td></tr></table>
${faqHtml(penFaq)}`,
    related: [P.pension, P.irp, T.refund, T.card],
    disc: `참고용 계산기이며 특정 금융상품 가입을 권하지 않습니다. 공제액은 결정세액을 넘을 수 없어, 낼 세금이 적으면 계산값보다 적게 공제됩니다. 연금 수령·중도 인출 시 과세는 별도입니다. ${COMMON_DISC} (${BASIS})`,
    sources: [
      { t: '소득세법 제59조의3(연금계좌세액공제)', url: LAW_IT.url },
      { t: BASIS },
    ],
  }),
  js: loadJs('pension-tax-credit-calculator'),
};

export const TOOLS = [refund, card, rent, medical, pension];
export const CATEGORY = '연말정산 (2026년 귀속)';
export const CARDS = {
  'year-end-tax-refund-calculator': { emoji: '💸', title: '연말정산 환급금 계산기', desc: '2026년 귀속 결정세액과 환급·추가납부 예상액을 계산합니다.' },
  'card-deduction-calculator': { emoji: '💳', title: '신용카드 소득공제 계산기', desc: '최저사용금액 25%와 자녀 수별 한도(최대 400만 원)를 반영합니다.' },
  'monthly-rent-tax-credit-calculator': { emoji: '🏘️', title: '월세 세액공제 계산기', desc: '총급여별 15%·17%, 연 1천만 원 한도로 공제액을 계산합니다.' },
  'medical-expense-tax-credit-calculator': { emoji: '🏥', title: '의료비 세액공제 계산기', desc: '총급여 3% 초과분, 700만 원 한도, 난임·미숙아 공제율까지.' },
  'pension-tax-credit-calculator': { emoji: '🏦', title: '연금저축·IRP 세액공제 계산기', desc: '900만 원 한도 안에서 공제액과 남은 납입 한도를 계산합니다.' },
};
