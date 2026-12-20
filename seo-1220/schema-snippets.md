# 구조화 데이터 조각 (12/20, 레인 g2)

먼저 알아 둘 점: 지금 구조화 데이터가 구글 클릭을 늘릴 여지는 작다.

- 글 222편은 Slim SEO가 Article·BreadcrumbList·WebPage를 이미 넣고 있고, 185편에는 FAQPage도 들어 있다. 계산기 36쪽에는 WebApplication+FAQPage가 있다(12/20 공개 HTML 기준, `data/` 아래 crawl 결과).
- FAQ 리치 결과는 2023-08부터 정부·보건 권위 사이트에만 나온다. HowTo 리치 결과는 2023-09에 없어졌다. 그러니 FAQ·HowTo를 더 늘려도 검색 화면은 바뀌지 않는다. 지금 들어간 것은 해가 없으니 그대로 두면 된다.
- SoftwareApplication이나 WebApplication은 평점(aggregateRating)이나 리뷰가 있어야 리치 결과가 나온다. 평점을 지어내면 구조화 데이터 스팸 정책 위반이라 넣지 않는다.
- 그래서 아래 조각은 «정확도 보정» 용도다. 사이트 이름, 브랜드, 저자 신호를 맞추는 일이고, 효과는 작다[추정].

> 필터 이름(`slim_seo_schema_organization`, `slim_seo_schema_person`)은 Slim SEO의 `slim_seo_schema_{엔티티}` 형식을 기억으로 적은 것이라 [확인 필요]. 적용 전에 플러그인 소스(`wp-content/plugins/slim-seo/src/Schema/`)에서 `apply_filters` 이름을 확인한다. 이름이 다르면 `slim_seo_schema_graph` 필터에서 `@type`으로 찾아 고치면 된다.

## 1. Organization 보강 (사이트 전체, 1회)

지금 값은 `{"@type":"Organization","name":"뭉게","url":"https://mungge.com/"}`이고 logo와 sameAs가 없다. Slim SEO 설정의 «Organization logo»에 로고를 넣으면 logo가 채워진다. sameAs는 아래처럼 코드 스니펫(Code Snippets 플러그인, 이미 설치됨)에서 `slim_seo_schema_organization` 필터로 넣는다.

```php
add_filter( 'slim_seo_schema_organization', function ( $org ) {
    $org['logo'] = [
        '@type' => 'ImageObject',
        'url'   => 'https://mungge.com/wp-content/uploads/로고-파일.png', // 실제 로고 경로로 교체(112px 이상 정사각)
    ];
    $org['sameAs'] = [
        'https://www.threads.net/@계정',      // 실제 운영 계정만
        'https://blog.naver.com/계정',
    ];
    return $org;
} );
```

## 2. 저자(Person) 보강: E-E-A-T 신호

지금 값은 `"name":"ben","url":"https://mungge.com"`이다. 저자 소개 페이지(`/about/`)가 있으니 거기로 잇는다.

```php
add_filter( 'slim_seo_schema_person', function ( $person ) {
    $person['url']         = 'https://mungge.com/about/';
    $person['description'] = '재테크·생활 계산기와 개발·AI 실사용 후기를 쓰는 1인 블로거';
    return $person;
} );
```

참고로 Article의 `wordCount`가 75로 잡힌다(본문 3,000자 넘는 글인데 그렇다). 본문이 커스텀 HTML 블록 안에 있어서 Slim SEO가 못 세는 것으로 보인다. 구글이 이 값을 순위에 쓰지는 않으니 무시해도 된다.

## 3. 계산기 WebApplication 정확도 보정 (tools-new 빌더에 반영)

지금 들어간 값은 `name, applicationCategory:"FinanceApplication", operatingSystem, offers(0원), description`이다. 아래 필드를 더한다. 모든 계산기가 FinanceApplication으로 되어 있는데, 생활 계산기(수면·BMI·시간·단위 변환)는 `UtilitiesApplication`이나 `HealthApplication`으로 바꾸는 게 맞다.

```json
{
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "name": "주휴수당 포함 시급 계산기 2026",
  "url": "https://mungge.com/tools/hourly-wage-calculator/",
  "inLanguage": "ko-KR",
  "applicationCategory": "FinanceApplication",
  "operatingSystem": "Web",
  "browserRequirements": "Requires JavaScript",
  "isAccessibleForFree": true,
  "offers": { "@type": "Offer", "price": "0", "priceCurrency": "KRW" },
  "publisher": { "@id": "https://mungge.com/#organization" },
  "dateModified": "2026-12-20",
  "featureList": ["주휴수당 자동 포함", "주급·월급(세전) 계산", "2026·2027 최저시급 버튼"],
  "description": "시급과 주당 근무시간만 넣으면 주휴수당 포함 주급·월급(세전)을 바로 계산합니다."
}
```

`tools-new/common.mjs`에서 JSON-LD를 만드는 부분에 `url`, `inLanguage`, `isAccessibleForFree`, `publisher`, `dateModified`(빌드 날짜), `featureList`(계산기 정의에 배열 1개 추가)를 넣으면 36종에 한 번에 들어간다. 기존 26종은 port 스크립트로 다시 빌드할 때 함께 들어간다.

## 넣지 않는 것

- aggregateRating·Review(실제 평점 수집 장치가 없음 → 넣으면 정책 위반)
- HowTo(리치 결과가 없어짐)
- 글마다 FAQ 추가(리치 결과가 나오지 않음, 작업 대비 효과 없음)
