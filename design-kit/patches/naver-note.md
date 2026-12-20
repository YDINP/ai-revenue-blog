# 네이버 본문 이미지 — 패치 초안 (automation 폴더는 읽기만 했음)
`automation/naver-visuals.mjs` 에 이미 keyfacts/steps/compare 카드 3종(HTML→Playwright)이 있고 `naver-run.mjs:30-31` 이 쓴다.
새 생성기로 갈아탈 이유는 없다. 더할 만한 것은 «항목 5개 요약 카드» 1종뿐이다:
`og.mjs` 의 `infographic({title, items, category})` 는 PNG Buffer 를 돌려주므로, 카드 종류에 summary 를 추가해
`renderCards` 결과와 같은 형태로 저장하면 된다. 붙여넣기 수정 작업이 끝난 뒤에 할 것.
