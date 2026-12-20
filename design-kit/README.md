# 뭉게 본문 디자인 키트 (2026-12-20, 시제품 · 사이트 미반영)

| 파일 | 내용 |
|---|---|
| `kit.css` / `kit.js` | 컴포넌트 CSS(접두어 `mgk-`)와 최소 JS. 외부 의존 없음 |
| `sample.html` | 모든 컴포넌트 예시(브라우저로 바로 열기, 밝게/어둡게 버튼) |
| `snippet.php` | Code Snippets 에 붙여 넣을 코드. `node build-sample.mjs` 가 생성 |
| `patches/` | 발행 스크립트의 목록·제목 변환 버그 수정 초안 |
| `fix-existing.mjs` | 발행된 글 수정 «미리보기»(읽기만). 결과 `out/fix-preview.json` |
| `og.mjs` | 대표 이미지 1200x630, 네이버용 요약 카드 1080x1350. 결과 `out/*.png` |

`npm install` → `npm run sample`, `npm run og`, `npm test`

## 1. CSS 넣는 방법 (Code Snippets)
1. 관리자 → 스니펫 → 새로 추가, 종류 **PHP**(무료판에서 CSS·JS 종류가 잠겨 있어도 됨 — 추정, 화면에서 확인).
2. `snippet.php` 에서 첫 줄 `<?php` 를 뺀 전체를 붙인다.
3. 실행 위치 «프런트엔드에서만», 저장 후 활성화.
4. WP-Optimize 캐시를 비우고 글 1편을 휴대폰·PC에서 확인.

되돌리기: 스니펫 끄기. 기존 푸터 위젯(`custom_html-2`, `reinject-css.mjs`)은 건드리지 않는다.
보정만 원하면 `kit.css` 의 [B] 블록과 [A] 의 `.mgk-scroll` 규칙만 넣는다(FAQ 접기·표 안내는 kit.js 가 필요).

## 2. generate-post.mjs / publish-wordpress.mjs 마크업 규칙
- 원시 HTML 블록은 **앞뒤 빈 줄**, 블록 안에는 빈 줄 금지(`mdToHtml` 이 빈 줄로 문단을 나눈다).
- 블록 안 굵게·링크는 마크다운 말고 HTML 을 써도 된다. 블록은 `<` 로 시작해야 그대로 통과.
- 본문에 `#`(H1) 쓰지 않기. 제목은 WP 제목이 담당. 소제목은 `##`, `###`.
- 핵심 요약·FAQ·FAQPage 구조화 데이터는 지금처럼 frontmatter `description`·`faq` 가 만든다. **본문에 FAQ 를 또 쓰지 않는다.** kit.js 가 화면에서 접기로 바꾼다.
- 표는 마크다운 표 그대로. kit.js 가 스크롤 상자를 씌운다. 첫 열은 항목 이름, 5열 이하 권장.
- 목차는 사이트 위젯(`.mg-toc`), 진행 막대는 `.mg-progress` 가 이미 있다. kit 쪽은 없을 때만 만든다.
- JSON-LD `<script>` 는 지금처럼 관리자 계정 REST 발행이어야 남는다.

컴포넌트별 마크업(복사용, 전체 예시는 `sample.html`):

```html
<div class="mgk-box mgk-summary"><strong class="mgk-title">3줄 요약</strong><ul><li>…</li></ul></div>

<ol class="mgk-steps"><li><b>단계 이름</b><span>설명</span></li></ol>

<div class="mgk-box mgk-check"><strong class="mgk-title">체크리스트</strong><ul><li><label><input type="checkbox"><span>…</span></label></li></ul></div>

<div class="mgk-proscons"><div class="mgk-box mgk-pros"><strong class="mgk-title">장점</strong><ul><li>…</li></ul></div><div class="mgk-box mgk-cons"><strong class="mgk-title">단점</strong><ul><li>…</li></ul></div></div>

<a class="mgk-cta" href="/tools/…/"><span><strong>내 금액으로 계산하기</strong><small>입력 3개</small></span><span class="mgk-btn">계산기 열기</span></a>

<a class="mgk-next" href="/…/"><span><small>다음에 읽을 글</small><strong>제목</strong></span></a>

<aside class="mgk-box mgk-shop"><p class="mgk-disc">이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p><a href="…" target="_blank" rel="noopener sponsored nofollow"><span>상품명</span><b>쿠팡에서 보기</b></a></aside>
```
쿠팡 고지는 글 첫머리에 이미 있으면 그대로 둔다(고지 위치 규칙은 37번 문서 몫). 계산기·다음 글 링크를 어떤 글에 붙일지도 37번 규칙을 따른다.

## 3. 대표 이미지
`node og.mjs "글 제목" FINANCE out/파일.png "144,000원" "숫자 설명"` — 분류: FINANCE, EDUCATION, 그 밖.
글꼴 Pretendard(OFL-1.1, npm `pretendard`), 그리기 `@napi-rs/canvas`(MIT).
발행에 붙이려면 `publish-wordpress.mjs` 에서 `/wp-json/wp/v2/media` 업로드 후 `featured_media` 지정(미구현).
제목에 넣는 숫자는 본문에 있는 것만 쓴다.

## 4. 사이트 반영 (2026-12-20, 반영 레인 i2)
- 기존 글 229편 목록·`#` 제목 수리(`fix-existing.mjs` 의 `applyFix`, 표시 `<!-- mg-fix-1220:md -->`). 백업 `D:/Temp/mungge-backup-1220/`.
- Code Snippets id 23 «mg design kit 1220» = `out/snippet-apply.php`(`node build-apply-snippet.mjs` 로 생성: snippet.php + 글 끝 계산기 CTA·다음 글 카드 + 구독 칸 id `mg-newsletter`).
- `apply/`: ego 에서 돌린 스크립트(`ego-browser nodejs -e "globalThis.IDS='124'; await import('file:///…/apply/restore.mjs')"`).
- 되돌리기: 스니펫 23 끄기 / `apply/restore.mjs`(IDS 비우면 표시 있는 글 전부).
