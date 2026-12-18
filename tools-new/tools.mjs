// 신규 계산기 5종 정의 (본문 HTML·FAQ·출처). 계산 JS 는 js/<slug>.js.
import fs from 'node:fs';
import path from 'node:path';
import { HERE, field, select, resultCard, faqLd, pageBody, inputCard } from './common.mjs';

const loadJs = (slug) => fs.readFileSync(path.join(HERE, 'js', `${slug}.js`), 'utf8');
const BASIS = '기준일 2026-12-18';
const note = '<p class="tip" id="r-note" style="margin-top:10px"></p>';

const appLd = (name, category, description) => ({
  '@context': 'https://schema.org', '@type': 'WebApplication', name, applicationCategory: category,
  operatingSystem: 'Web', offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' }, description,
});

// ───────────────────────── 1. 증여세 ─────────────────────────
const giftFaq = [
  ['증여세 세율은 어떻게 되나요?', '과세표준 1억 원 이하 10%, 5억 원 이하 20%(누진공제 1천만 원), 10억 원 이하 30%(6천만 원), 30억 원 이하 40%(1억 6천만 원), 30억 원 초과 50%(4억 6천만 원)의 5단계 초과누진세율입니다.'],
  ['증여재산공제는 얼마까지 되나요?', '10년간 합산해 배우자 6억 원, 직계존속(부모·조부모)에게 받으면 성년 자녀 5천만 원(미성년 2천만 원), 직계비속에게 받으면 5천만 원, 6촌 이내 혈족·4촌 이내 인척 1천만 원입니다. 혼인·출산 때는 직계존속에게 받는 증여에 한해 1억 원이 추가로 공제됩니다.'],
  ['신고하면 세금이 줄어드나요?', '증여받은 날이 속한 달의 말일부터 3개월 안에 신고하면 산출세액의 3%를 신고세액공제로 깎아 줍니다. 기한이 지나면 공제를 받을 수 없고 가산세가 붙을 수 있습니다.'],
  ['10년 안에 여러 번 받으면 어떻게 계산하나요?', '같은 사람(부모는 한 그룹)에게 10년 안에 받은 증여가 합계 1천만 원 이상이면 합산해 과세표준을 계산하고, 이전 증여분에 대한 세액을 뺀 만큼만 이번에 냅니다. 이 계산기는 이전 증여액을 입력하는 칸으로 이를 단순 반영합니다.'],
];
const gift = {
  slug: 'gift-tax-calculator',
  title: '증여세 계산기 2026 (증여재산공제·신고세액공제 반영)',
  description: '증여받은 금액과 증여자 관계(배우자·부모·자녀·기타 친족)로 증여재산공제, 과세표준, 증여세 세율, 신고세액공제 3%까지 반영한 납부세액을 바로 계산합니다. 무료.',
  ld: [appLd('증여세 계산기', 'FinanceApplication', '증여재산공제·세율·신고세액공제를 반영해 증여세 납부세액을 계산하는 무료 도구.'), faqLd(giftFaq)],
  body: pageBody({
    eyebrow: '상증세법 기준 · 무료 · 설치 불필요',
    h1pre: '증여세', h1grad: '계산기',
    sub: '증여받은 금액과 <b>증여자와의 관계</b>를 넣으면 <b>증여재산공제</b>와 <b>신고세액공제(3%)</b>까지 반영한 납부세액을 계산합니다.',
    inputCard: inputCard(
      `<div class="frow">${field('amount', '이번에 증여받는 금액 (원)', '500,000,000')}${select('rel', '증여자와의 관계', [['asc_adult', '부모·조부모 → 성년 자녀(손자녀)'], ['asc_minor', '부모·조부모 → 미성년 자녀(손자녀)'], ['spouse', '배우자'], ['desc', '자녀 → 부모(직계비속이 증여)'], ['other', '기타 친족(6촌 이내 혈족·4촌 이내 인척)'], ['none', '그 밖의 사람(공제 없음)']], 'onRel()')}</div>
<div class="frow">${field('prior', '10년 내 같은 증여자 그룹에게 받은 금액 (원)', '0')}</div>
<label class="chk" id="bonus-row"><input type="checkbox" id="bonus" onchange="calc(false)"> 혼인 전후 2년 또는 출산·입양 후 2년 이내 증여 (혼인·출산 공제 1억 원 추가)</label>
<label class="chk"><input type="checkbox" id="filed" checked onchange="calc(false)"> 기한 내 신고 (신고세액공제 3% 적용)</label>`,
      '증여재산공제는 <b>증여받는 사람 기준, 증여자 그룹별로 10년간</b> 한도가 적용됩니다. 부모 두 분은 한 그룹이라 5천만 원을 합쳐서 씁니다. 혼인·출산 공제는 평생 1억 원 한도이며 이 계산기는 한도를 아직 쓰지 않았다고 가정합니다.'),
    result: resultCard({
      heroLbl: '납부할 증여세 (예상)',
      kpis: [['과세표준', 'r-base'], ['적용 세율(한계)', 'r-rate'], ['실효세율', 'r-eff']],
      rows: [['증여재산가액 (10년 합산)', 'd-amount'], ['증여재산공제', 'd-ded'], ['과세표준', 'd-base'], ['산출세액', 'd-tax'], ['신고세액공제 3%', 'd-credit']],
      totalRow: ['납부세액', 'd-pay'],
    }),
    content: `<h2>증여세 세율표</h2>
<table class="tb"><tr><th>과세표준</th><th>세율</th><th>누진공제</th></tr>
<tr><td>1억 원 이하</td><td>10%</td><td>-</td></tr><tr><td>1억 원 초과 5억 원 이하</td><td>20%</td><td>1,000만 원</td></tr>
<tr><td>5억 원 초과 10억 원 이하</td><td>30%</td><td>6,000만 원</td></tr><tr><td>10억 원 초과 30억 원 이하</td><td>40%</td><td>1억 6,000만 원</td></tr>
<tr><td>30억 원 초과</td><td>50%</td><td>4억 6,000만 원</td></tr></table>
<h2>증여재산공제 한도 (10년 합산)</h2>
<table class="tb"><tr><th>증여자</th><th>공제 한도</th></tr><tr><td>배우자</td><td>6억 원</td></tr><tr><td>직계존속(부모·조부모)</td><td>5천만 원 (수증자가 미성년이면 2천만 원)</td></tr>
<tr><td>직계비속(자녀·손자녀)</td><td>5천만 원</td></tr><tr><td>6촌 이내 혈족·4촌 이내 인척</td><td>1천만 원</td></tr><tr><td>혼인·출산 (직계존속에게 받을 때 추가)</td><td>1억 원 (평생)</td></tr></table>
<h2>자주 묻는 질문</h2>
${giftFaq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('\n')}
<h3>과세표준이 50만 원보다 작으면요?</h3><p>증여재산공제 등을 빼고 남은 과세표준이 50만 원 미만이면 증여세를 내지 않습니다(과세최저한). 단 10년 내 같은 사람에게 받은 증여가 합산되어 50만 원을 넘으면 과세됩니다.</p>`,
    disc: `참고용 계산기입니다. 현금 증여를 가정해 증여재산가액을 그대로 쓰며, 부동산·주식의 시가 평가, 채무 인수(부담부증여), 창업자금·가업승계 등 과세특례, 증여세액 외 취득세는 반영하지 않습니다. 실제 신고는 국세청 홈택스나 세무사를 통해 확인하세요. 입력값은 서버로 전송되지 않고 브라우저에서만 계산됩니다. (${BASIS})`,
    sources: [
      { t: '세율: 상속세 및 증여세법 제26조 (국가법령정보센터)', url: 'https://www.law.go.kr/법령/상속세및증여세법' },
      { t: '공제 한도·혼인출산 공제·신고세액공제·과세최저한: 국세청 「상속·증여 세금상식 Ⅱ」', url: 'https://www.nts.go.kr' },
      { t: `${BASIS}, 현행 법령 기준(2026년 세제개편안은 국회 확정 전이라 미반영)` },
    ],
  }),
  js: loadJs('gift-tax-calculator'),
};

// ───────────────────────── 2. 중개수수료 ─────────────────────────
const brFaq = [
  ['부동산 중개수수료(중개보수)는 얼마인가요?', '주택 매매는 거래금액 5천만 원 미만 0.6%(한도 25만 원), 5천만~2억 미만 0.5%(한도 80만 원), 2억~9억 미만 0.4%, 9억~12억 미만 0.5%, 12억~15억 미만 0.6%, 15억 이상 0.7%가 상한입니다.'],
  ['전세·월세 중개보수는 어떻게 계산하나요?', '임대차는 5천만 원 미만 0.5%(한도 20만 원), 5천만~1억 미만 0.4%(한도 30만 원), 1억~6억 미만 0.3%, 6억~12억 미만 0.4%, 12억~15억 미만 0.5%, 15억 이상 0.6%가 상한입니다. 월세는 보증금 + 월세×100으로 환산하고, 이 값이 5천만 원 미만이면 월세×70으로 환산합니다.'],
  ['부가세는 따로 내나요?', '요율표의 보수는 부가가치세 별도입니다. 일반과세 중개사무소는 보수의 10%를 더 받을 수 있고, 간이과세자는 부가세를 받지 않는 경우도 있습니다.'],
  ['요율은 협의할 수 있나요?', '표의 요율은 상한입니다. 상한 이내에서 의뢰인과 협의해 정하며, 상한을 넘겨 받으면 초과분 반환을 청구할 수 있습니다.'],
];
const brokerage = {
  slug: 'brokerage-fee-calculator',
  title: '부동산 중개수수료 계산기 2026 (주택 매매·전세·월세)',
  description: '주택 매매·전세·월세 거래금액을 넣으면 법정 상한 중개보수와 부가세를 바로 계산합니다. 월세 환산(보증금+월세×100), 한도액 적용까지 반영. 무료.',
  ld: [appLd('부동산 중개수수료 계산기', 'FinanceApplication', '주택 매매·전세·월세의 법정 상한 중개보수를 계산하는 무료 도구.'), faqLd(brFaq)],
  body: pageBody({
    eyebrow: '주택 상한요율 · 무료 · 설치 불필요',
    h1pre: '부동산 중개수수료', h1grad: '계산기',
    sub: '매매·전세·월세 금액으로 <b>법정 상한 중개보수</b>와 부가세를 계산합니다. 월세는 보증금과 월세를 환산해 요율 구간을 찾습니다.',
    inputCard: inputCard(
      `<div class="frow">${select('kind', '거래 유형', [['sale', '매매'], ['jeonse', '전세'], ['wolse', '월세(보증부 월세)']], 'onKind()')}<div class="fld"><span class="cap" id="lbl-dep">매매 거래금액 (원)</span><input id="dep" inputmode="numeric" aria-label="거래금액(원)" value="500,000,000" oninput="fmtInput(this)"></div></div>
<div class="frow" id="fld-monthly" style="display:none">${field('monthly', '월세 (원)', '500,000')}</div>`,
      '요율표는 <b>상한</b>입니다. 이 계산기는 <b>주택(주택의 부속토지·분양권 포함)</b> 기준이며, 오피스텔·상가·토지 등은 요율이 다릅니다. 같은 요율표가 매도·매수(임대인·임차인) 각각에게 적용됩니다.'),
    result: resultCard({
      heroLbl: '상한 중개보수 (부가세 별도)',
      kpis: [['적용 상한요율', 'r-rate'], ['한도액', 'r-cap'], ['부가세(10%)', 'r-vat']],
      rows: [['거래금액(월세는 환산액)', 'd-amount'], ['거래금액 × 상한요율', 'd-raw'], ['상한 중개보수', 'd-fee'], ['부가세 10%', 'd-vat']],
      totalRow: ['합계 (일반과세 기준)', 'd-total'],
    }).replace('</div>\n</div>', '</div>\n' + note + '\n</div>'),
    content: `<h2>주택 중개보수 상한요율표</h2>
<table class="tb"><tr><th>유형</th><th>거래금액</th><th>상한요율</th><th>한도액</th></tr>
<tr><td rowspan="6">매매·교환</td><td>5천만 원 미만</td><td>0.6%</td><td>25만 원</td></tr><tr><td>5천만 원 이상 ~ 2억 원 미만</td><td>0.5%</td><td>80만 원</td></tr><tr><td>2억 원 이상 ~ 9억 원 미만</td><td>0.4%</td><td>-</td></tr><tr><td>9억 원 이상 ~ 12억 원 미만</td><td>0.5%</td><td>-</td></tr><tr><td>12억 원 이상 ~ 15억 원 미만</td><td>0.6%</td><td>-</td></tr><tr><td>15억 원 이상</td><td>0.7%</td><td>-</td></tr>
<tr><td rowspan="6">임대차 등</td><td>5천만 원 미만</td><td>0.5%</td><td>20만 원</td></tr><tr><td>5천만 원 이상 ~ 1억 원 미만</td><td>0.4%</td><td>30만 원</td></tr><tr><td>1억 원 이상 ~ 6억 원 미만</td><td>0.3%</td><td>-</td></tr><tr><td>6억 원 이상 ~ 12억 원 미만</td><td>0.4%</td><td>-</td></tr><tr><td>12억 원 이상 ~ 15억 원 미만</td><td>0.5%</td><td>-</td></tr><tr><td>15억 원 이상</td><td>0.6%</td><td>-</td></tr></table>
<h2>월세 거래금액 환산</h2>
<p>보증금 외에 월세가 있으면 <b>보증금 + 월세 × 100</b>을 거래금액으로 봅니다. 이 값이 5천만 원 미만이면 <b>보증금 + 월세 × 70</b>으로 다시 계산합니다.</p>
<h2>자주 묻는 질문</h2>
${brFaq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('\n')}`,
    disc: `참고용 계산기입니다. 요율은 상한이며 실제 보수는 협의로 정해집니다. 지자체 조례에 따라 일부 지역·유형(예: 오피스텔)은 다를 수 있으니 계약 전 해당 시·도 조례를 확인하세요. 입력값은 서버로 전송되지 않고 브라우저에서만 계산됩니다. (${BASIS})`,
    sources: [
      { t: '서울특별시 주택 중개보수 요율표(조례 별표 1, 2021.12.30 시행) — 서울부동산정보광장', url: 'https://land.seoul.go.kr/land/broker/brokerageCommission.do' },
      { t: '공인중개사법 시행규칙 별표 1 (2021.10.19 시행 개정, 국가법령정보센터)', url: 'https://www.law.go.kr/법령/공인중개사법시행규칙' },
      { t: `${BASIS}, 현행 요율표 기준` },
    ],
  }),
  js: loadJs('brokerage-fee-calculator'),
};

// ───────────────────────── 3. 프리랜서 3.3% ─────────────────────────
const flFaq = [
  ['프리랜서 3.3%는 무엇인가요?', '사업소득을 지급할 때 지급하는 쪽이 소득세 3%와 지방소득세(소득세의 10%, 즉 0.3%)를 합친 3.3%를 미리 떼어 국가·지자체에 내는 원천징수입니다.'],
  ['3.3%를 떼면 세금이 끝난 건가요?', '아닙니다. 3.3%는 미리 낸 세금(기납부세액)입니다. 다음 해 5월 종합소득세 신고에서 연간 소득 전체로 세금을 다시 계산해, 이미 낸 3.3% 합계보다 많으면 더 내고 적으면 환급받습니다.'],
  ['실수령액으로 세전 금액을 거꾸로 구하려면?', '세전 금액의 96.7%가 실수령액이므로 실수령액 ÷ 0.967로 구합니다. 이 계산기의 "실수령 → 세전" 모드가 원 단위 절사까지 맞춰 줍니다.'],
  ['소액이면 원천징수를 안 하나요?', '원천징수할 소득세가 1,000원 미만이면 징수하지 않는 소액부징수 규정이 있습니다. 세전 금액으로는 약 33,000원 미만 수준입니다.'],
];
const freelancer = {
  slug: 'freelancer-tax-calculator',
  title: '프리랜서 3.3% 세금 계산기 (원천징수·실수령액·세전 역산)',
  description: '프리랜서 사업소득 3.3% 원천징수 세금과 실수령액을 계산합니다. 소득세 3%·지방소득세 0.3% 분리 표시, 실수령액으로 세전 금액 역산까지. 무료.',
  ld: [appLd('프리랜서 3.3% 세금 계산기', 'FinanceApplication', '사업소득 3.3% 원천징수 세액과 실수령액을 계산하고 세전 금액을 역산하는 무료 도구.'), faqLd(flFaq)],
  body: pageBody({
    eyebrow: '사업소득 3.3% · 무료 · 설치 불필요',
    h1pre: '프리랜서 3.3% 세금', h1grad: '계산기',
    sub: '세전 금액에서 <b>소득세 3% + 지방소득세 0.3%</b>를 뗀 실수령액을 계산하거나, 받고 싶은 실수령액으로 <b>세전 금액을 역산</b>합니다.',
    inputCard: inputCard(
      `<div class="frow">${select('mode', '계산 방식', [['fwd', '세전 금액 → 실수령액'], ['rev', '실수령액 → 세전 금액']], 'onMode()')}<div class="fld" id="fld-gross"><span class="cap">세전 금액 (원)</span><input id="gross" inputmode="numeric" aria-label="세전 금액(원)" value="3,000,000" oninput="fmtInput(this)"></div><div class="fld" id="fld-net" style="display:none"><span class="cap">받고 싶은 실수령액 (원)</span><input id="net" inputmode="numeric" aria-label="실수령액(원)" value="2,901,000" oninput="fmtInput(this)"></div></div>`,
      '<b>원천징수 3.3%는 선납한 세금</b>입니다. 연간 소득이 확정되는 다음 해 5월 종합소득세 신고에서 정산해 환급받거나 추가로 냅니다.'),
    result: resultCard({
      heroLbl: '실수령액 (예상)',
      kpis: [['소득세 (3%)', 'r-inc'], ['지방소득세 (0.3%)', 'r-loc'], ['원천징수 합계', 'r-tax']],
      rows: [['세전 금액', 'd-gross'], ['소득세 3%', 'd-inc'], ['지방소득세 0.3%', 'd-loc']],
      totalRow: ['실수령액', 'd-net'],
    }).replace('</div>\n</div>', '</div>\n' + note + '\n</div>'),
    content: `<h2>3.3%는 어떻게 나온 숫자인가요?</h2>
<p>사업소득 원천징수세율은 <b>3%</b>이고, 여기에 소득세의 10%인 <b>지방소득세 0.3%</b>가 붙어 3.3%가 됩니다. 예를 들어 세전 100만 원이면 소득세 30,000원 + 지방소득세 3,000원 = 33,000원을 떼고 967,000원을 받습니다.</p>
<h2>자주 묻는 질문</h2>
${flFaq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('\n')}`,
    disc: `참고용 계산기입니다. 인적용역 사업소득(프리랜서) 3.3% 원천징수 기준이며, 기타소득(8.8%)·근로소득·봉사료 등은 세율이 다릅니다. 원 단위 절사 방식은 지급처의 정산 방식에 따라 수십 원 차이가 날 수 있습니다. 입력값은 서버로 전송되지 않고 브라우저에서만 계산됩니다. (${BASIS})`,
    sources: [
      { t: '국세청 — 사업소득 원천징수(소득세법 제129조, 세율 3%) 및 지방소득세 10%(지방세법)', url: 'https://www.nts.go.kr' },
      { t: `${BASIS}, 현행 세율 기준` },
    ],
  }),
  js: loadJs('freelancer-tax-calculator'),
};

// ───────────────────────── 4. 자동차세 ─────────────────────────
const ctFaq = [
  ['자동차세는 어떻게 계산하나요?', '비영업용 승용차는 배기량(cc)에 cc당 세액(1,000cc 이하 80원, 1,600cc 이하 140원, 1,600cc 초과 200원)을 곱해 연세액을 구하고, 여기에 지방교육세 30%가 더해집니다.'],
  ['차령이 오래되면 세금이 줄어드나요?', '비영업용 승용차는 차령 3년이 되는 해부터 매년 5%씩 최대 50%까지 자동차세가 경감됩니다. 지방교육세는 경감된 자동차세의 30%로 계산됩니다.'],
  ['언제 내나요?', '1~6월분은 6월 16~30일, 7~12월분은 12월 16~31일에 냅니다. 연세액을 1월·3월·6월·9월에 미리 내는 연납은 할인이 있으며 할인율은 시기별로 다르니 위택스에서 확인하세요.'],
  ['전기차나 화물차도 계산되나요?', '이 계산기는 비영업용 승용 내연기관 기준입니다. 전기차 등은 별도 정액이 적용되고, 영업용·승합·화물차는 세율이 달라 지원하지 않습니다.'],
];
const ageOpts = Array.from({ length: 15 }, (_, i) => [i + 1, i + 1 < 3 ? `${i + 1}년 이하 (경감 없음)` : `${i + 1}년${i + 1 === 15 ? ' 이상' : ''}`]);
const cartax = {
  slug: 'car-tax-calculator',
  title: '자동차세 계산기 2026 (배기량·차령 경감·지방교육세)',
  description: '배기량(cc)과 차령으로 비영업용 승용차 연 자동차세와 지방교육세, 6월·12월 분할 납부액을 계산합니다. 차령 3년부터 5%씩 최대 50% 경감 반영. 무료.',
  ld: [appLd('자동차세 계산기', 'FinanceApplication', '배기량과 차령으로 비영업용 승용차 자동차세를 계산하는 무료 도구.'), faqLd(ctFaq)],
  body: pageBody({
    eyebrow: '비영업용 승용차 · 무료 · 설치 불필요',
    h1pre: '자동차세', h1grad: '계산기',
    sub: '<b>배기량</b>과 <b>차령</b>만 넣으면 연 자동차세, 지방교육세 30%, 6월·12월 나눠 내는 금액을 계산합니다.',
    inputCard: inputCard(
      `<div class="frow">${field('cc', '배기량 (cc)', '1,998')}${select('age', '차령 (등록 후 경과 연수)', ageOpts)}</div>`,
      '<b>배기량이 1,600cc를 넘으면 cc당 세액이 200원</b>으로 뛰어, 1,600cc와 1,601cc의 세금 차이가 큽니다. 차령은 최초 등록 연도부터 올해까지의 햇수(올해 등록이면 1년)입니다.'),
    result: resultCard({
      heroLbl: '연 자동차세 합계 (자동차세 + 지방교육세)',
      kpis: [['cc당 세액', 'r-rate'], ['차령 경감률', 'r-red'], ['6월·12월 회당', 'r-half']],
      rows: [['연세액 (경감 전)', 'd-base'], ['차령 경감', 'd-redamt'], ['자동차세', 'd-tax'], ['지방교육세 30%', 'd-edu']],
      totalRow: ['연 합계', 'd-total'],
    }),
    content: `<h2>비영업용 승용자동차 세율</h2>
<table class="tb"><tr><th>배기량</th><th>cc당 연세액</th></tr><tr><td>1,000cc 이하</td><td>80원</td></tr><tr><td>1,600cc 이하</td><td>140원</td></tr><tr><td>1,600cc 초과</td><td>200원</td></tr></table>
<p>예) 1,998cc: 1,998 × 200원 = 399,600원, 지방교육세 119,880원, 합계 519,480원(경감 전).</p>
<h2>자주 묻는 질문</h2>
${ctFaq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('\n')}`,
    disc: `참고용 계산기입니다. 비영업용 승용 내연기관 차량의 정기분 기준이며, 연납 할인·자동차 취득 첫해 일할 계산·감면 대상(장애인·국가유공자 등)은 반영하지 않았습니다. 10원 미만은 절사합니다. 정확한 세액은 위택스·지자체 고지서로 확인하세요. 입력값은 서버로 전송되지 않고 브라우저에서만 계산됩니다. (${BASIS})`,
    sources: [
      { t: '자동차세 세율·차령 경감·납기: 지방세법 제127조 및 지자체 안내(강원특별자치도 자동차세 안내)', url: 'https://state.gwd.go.kr/portal/administration/non-taxReceipt/localTaxes/carproperty' },
      { t: '지방교육세 30%: 서울시 지방세 안내(비영업용 승용자동차 자동차세액의 30%)', url: 'https://www.wetax.go.kr' },
      { t: `${BASIS}, 현행 세율 기준` },
    ],
  }),
  js: loadJs('car-tax-calculator'),
};

// ───────────────────────── 5. 청약 가점 ─────────────────────────
const subFaq = [
  ['청약 가점은 몇 점 만점인가요?', '무주택기간 32점, 부양가족 35점, 청약통장 가입기간 17점을 더해 84점 만점입니다.'],
  ['무주택기간은 언제부터 세나요?', '신청자와 배우자가 모두 무주택인 기간을 만 30세가 되는 날부터 셉니다. 30세 전에 혼인했다면 혼인신고일부터 셉니다. 주택을 소유한 적이 있으면 처분해 무주택자가 된 날(최근 기준)부터 셉니다.'],
  ['부양가족에는 누가 포함되나요?', '신청자 본인은 빼고, 배우자와 같은 세대별 주민등록표에 있는 미혼 자녀 등이 해당합니다. 직계존속은 신청자가 세대주이고 최근 3년 이상 계속 같은 세대로 등재돼 있어야 하며, 30세 이상 직계비속은 최근 1년 이상 계속 등재돼야 합니다. 0명이어도 5점이 주어집니다.'],
  ['청약통장 가입기간은 어떻게 점수가 되나요?', '6개월 미만 1점, 6개월~1년 미만 2점, 이후 1년 단위로 1점씩 올라 15년 이상이면 17점입니다.'],
];
const rg = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const subs = {
  slug: 'subscription-score-calculator',
  title: '청약 가점 계산기 (무주택기간·부양가족·통장 가입기간 84점)',
  description: '무주택기간, 부양가족 수, 청약통장 가입기간을 넣으면 청약 가점(84점 만점)을 항목별로 계산합니다. 주택공급에 관한 규칙 별표 1 배점 기준. 무료.',
  ld: [appLd('청약 가점 계산기', 'UtilitiesApplication', '무주택기간·부양가족·청약통장 가입기간으로 청약 가점 84점 만점을 계산하는 무료 도구.'), faqLd(subFaq)],
  body: pageBody({
    eyebrow: '가점제 84점 만점 · 무료 · 설치 불필요',
    h1pre: '청약 가점', h1grad: '계산기',
    sub: '<b>무주택기간 · 부양가족 수 · 청약통장 가입기간</b> 세 가지로 청약 가점(84점 만점)을 항목별로 계산합니다.',
    inputCard: inputCard(
      `<div class="frow">${select('status', '무주택 여부', [['home', '무주택 (신청자·배우자 모두)'], ['own', '유주택 세대원 있음 (0점)'], ['young', '만 30세 미만 미혼 (0점)']], 'calc(false)')}${field('years', '무주택 기간 (년)', '5', { plain: true })}</div>
<div class="frow">${select('fam', '부양가족 수 (본인 제외)', rg(7, (i) => [i, i === 6 ? '6명 이상' : `${i}명`]), 'calc(false)')}<div class="fld"><span class="cap">청약통장 가입기간</span><div style="display:flex;gap:8px"><input id="sy" inputmode="numeric" aria-label="가입기간 년" value="5" oninput="calc(false)"><input id="sm" inputmode="numeric" aria-label="가입기간 개월" value="0" oninput="calc(false)"></div></div></div>`,
      '무주택 기간은 <b>년 단위</b>로 넣으세요(1년 미만이면 0). 통장 가입기간은 왼쪽 칸이 년, 오른쪽 칸이 개월입니다. 가점은 입주자모집공고일 기준이므로 공고일 시점의 값을 넣으세요.').replace('class="strat"', 'class="strat" style="display:flex"'),
    result: resultCard({
      heroLbl: '내 청약 가점',
      kpis: [['무주택기간 (32점)', 'r-a'], ['부양가족 (35점)', 'r-b'], ['통장 가입기간 (17점)', 'r-c']],
      rows: [['무주택기간', 'd-a'], ['부양가족 수', 'd-b'], ['청약통장 가입기간', 'd-c']],
      totalRow: ['총점', 'd-t'],
    }).replace('<div class="brk">', '<div class="barwrap"><div class="stackbar"><div class="seg net" id="seg-a" style="background:#34d399"></div><div class="seg net" id="seg-b" style="background:#22d3ee"></div><div class="seg net" id="seg-c" style="background:#60a5fa"></div></div><div class="barleg"><span><i style="background:#34d399"></i>무주택</span><span><i style="background:#22d3ee"></i>부양가족</span><span><i style="background:#60a5fa"></i>가입기간</span></div></div>\n<div class="brk">'),
    content: `<h2>가점 배점표</h2>
<table class="tb"><tr><th>항목</th><th>배점</th></tr>
<tr><td>무주택기간 (최대 32점)</td><td>1년 미만 2점, 이후 1년마다 2점 추가, 15년 이상 32점</td></tr>
<tr><td>부양가족 수 (최대 35점)</td><td>0명 5점, 1명 10점, 2명 15점, 3명 20점, 4명 25점, 5명 30점, 6명 이상 35점</td></tr>
<tr><td>청약통장 가입기간 (최대 17점)</td><td>6개월 미만 1점, 6개월~1년 미만 2점, 이후 1년마다 1점 추가, 15년 이상 17점</td></tr></table>
<h2>자주 묻는 질문</h2>
${subFaq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join('\n')}`,
    disc: `참고용 계산기입니다. 주택 소유·처분 이력, 소형·저가주택 특례, 배우자 통장 가입기간 합산, 미성년 가입기간 인정 한도 등은 반영하지 않으며 부적격 판정을 대신하지 않습니다. 실제 점수는 청약홈의 가점 계산·확인 서비스로 확인하세요. 입력값은 서버로 전송되지 않고 브라우저에서만 계산됩니다. (${BASIS})`,
    sources: [
      { t: '주택공급에 관한 규칙 [별표 1] 가점제 적용기준 (2024.12.18 개정본 확인, 국가법령정보센터)', url: 'https://www.law.go.kr/법령/주택공급에관한규칙' },
      { t: '청약홈(한국부동산원)', url: 'https://www.applyhome.co.kr' },
      { t: `${BASIS}, 확인한 별표 개정일 이후 개정 여부는 청약홈에서 재확인 필요` },
    ],
  }),
  js: loadJs('subscription-score-calculator'),
};

export const TOOLS = [gift, brokerage, freelancer, cartax, subs];
export const CARDS = {
  'gift-tax-calculator': { emoji: '🎁', title: '증여세 계산기', desc: '증여재산공제·신고세액공제 3%를 반영해 증여세 납부세액을 계산합니다.' },
  'brokerage-fee-calculator': { emoji: '🏠', title: '부동산 중개수수료 계산기', desc: '주택 매매·전세·월세의 법정 상한 중개보수와 부가세를 계산합니다.' },
  'freelancer-tax-calculator': { emoji: '🧾', title: '프리랜서 3.3% 세금 계산기', desc: '원천징수 3.3% 실수령액 계산과 세전 금액 역산을 한 번에.' },
  'car-tax-calculator': { emoji: '🚗', title: '자동차세 계산기', desc: '배기량·차령으로 연 자동차세와 지방교육세, 분할 납부액을 계산합니다.' },
  'subscription-score-calculator': { emoji: '🏢', title: '청약 가점 계산기', desc: '무주택기간·부양가족·통장 가입기간으로 84점 만점 가점을 계산합니다.' },
};
