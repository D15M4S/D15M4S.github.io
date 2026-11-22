# D15M4S.github.io

DISMAS. JongBeom Park(박종범)의 기술 블로그이다. 사이트 이름은 DISMAS이고 화면에 보이는 사람 이름은 JongBeom Park (박종범)이다
(`src/consts.ts`). Astro 5로 만들고 GitHub Pages(https://d15m4s.github.io)에 배포한다.

## 로컬 실행

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # dist/ 에 정적 파일 생성 + Pagefind 검색 인덱스(dist/pagefind)
npm run preview  # 빌드 결과 미리보기 (검색은 여기서만 동작)
npm run check    # 타입 검사(astro check). 오류 0을 유지한다
```

## 글 쓰기

글은 두 종류다. 두 종류 모두 메뉴의 Writing(`/writing/`)에 모인다.

| 종류 | 폴더 | 용도 | 노출 |
| --- | --- | --- | --- |
| Post | `src/content/posts/` | 정리한 글 | 홈, `/writing/`, RSS |
| Study | `src/content/study/` | 공부 기록, 짧은 글 | 홈, `/writing/` (주제 옆에 Study 표시) |

1. 해당 폴더에 `.md`(또는 `.mdx`) 파일을 만든다. 파일 이름이 URL이 된다. 예: `src/content/posts/vllm-benchmark.md` → `/posts/vllm-benchmark/`
2. 파일 맨 위에 frontmatter를 쓴다. `_template.md`를 복사하면 편하다.

```yaml
---
title: 'vLLM 벤치마크 정리'
description: '목록에 보이는 한 줄 설명'
date: 2026-11-20
updated: 2026-11-25   # 선택
topic: serving        # 필수. 아래 "분류" 참고
tags: ['vllm', 'benchmark']  # 0~4개, 소문자 영어
series: vllm-benchmark     # 선택. 시리즈 slug
seriesOrder: 1             # 선택. 시리즈 안의 순서(series를 쓰면 필수)
featured: true             # 선택. 대표글. 목록에서 행 왼쪽에 점이 붙는다
draft: false          # 생략하면 false
cover: ./images/cover.png  # 선택. 글 위쪽에 보인다(md 파일 기준 상대 경로)
---
```

3. `npm run dev`로 확인한다.

### 분류

분류는 세 가지다. 표시 이름과 설명은 `src/data/taxonomy.ts`에 있다.

- **주제**(필수, 글마다 하나): `quantization`(양자화), `llm`(LLM), `serving`(Serving), `kubernetes`(Kubernetes),
  `open-source`(Open Source), `notes`(Notes). 주소는 `/topic/<slug>/`이다.
  글이 없는 주제는 목록에 보이지 않고 페이지도 만들어지지 않는다.
  - 주제보다 좁은 말(vLLM, AWQ, HPA)은 태그로 적는다.
  - 논문 리뷰는 주제가 아니고 글의 형식이다. 논문이 다루는 주제에 넣고 태그 `paper-review`를 붙인다.
    이어 읽는 논문은 시리즈로 묶는다.
  - 한 태그로 글이 3편 이상 모이면 주제로 올린다. 주제는 7개 이하로 둔다.
- **시리즈**(선택): 여러 편으로 이어지는 글 묶음. 시리즈는 주제 하나에 속하고, 시리즈의 글은 모두 그 주제를 쓴다
  (다르면 빌드가 멈춘다). 먼저 `src/data/taxonomy.ts`의 `SERIES`에 slug, 제목, 설명, `topic`,
  `status`(`ongoing` 또는 `complete`), `plannedTotal`(선택, 계획한 전체 편 수)을 등록한다. 그다음 글에 `series`와
  `seriesOrder`(읽는 순서)를 적는다. 주소는 `/series/`(목록)와 `/series/<slug>/`이다. 글 상세에는 제목 아래에 시리즈 이름,
  현재 편/전체 편, 편 목록이 나오고 글 끝에 이전·다음 편 링크가 나온다. `plannedTotal`이 쓴 편보다 크면 남은 편이
  "예정"으로 보인다. 등록한 시리즈에 글이 없으면 시리즈 페이지와 링크는 만들어지지 않는다.
- **태그**(선택): 주제보다 좁은 말. 규칙은 0~4개, 소문자 영어(여러 단어는 `-`로 잇는다). 예: `vllm`, `kv-cache`.
  주소는 `/tags/<tag>/`이다.

### draft

`draft: true`인 글은 빌드에 들어가지 않는다(목록, 글 페이지, RSS, 태그, sitemap 모두 제외). 쓰는 중인 글은 `draft: true`로 두고, 공개할 때 지우거나 `false`로 바꾼다.

### 목차와 각주

본문에 `##`, `###` 제목이 3개 이상이면 목차가 자동으로 생긴다(넓은 화면은 오른쪽, 좁은 화면은 접힌 상자).
각주는 GFM 문법을 쓴다: 본문에 `[^1]`, 글 끝에 `[^1]: 설명`.

### 코드 블록

언어 이름 뒤에 옵션을 붙일 수 있다(`src/lib/code-block.mjs`).

````md
```ts title="src/server.ts" {2,4-5}
const a = 1;
const b = 2; // 강조되는 줄
```
````

- `title="..."`: 코드 위에 파일명 머리줄을 보여 준다.
- `{2,4-5}`: 2번 줄과 4~5번 줄을 강조한다.
- 복사 버튼은 모든 코드 블록에 붙는다. 코드가 길어 가로로 넘치면 오른쪽에 그림자가 보인다.

### 벤치마크 표

`.mdx` 글에서 `Benchmark` 컴포넌트를 쓴다. 숫자 열은 오른쪽으로 정렬되고, `best`를 준 열은 가장 좋은 값이 진하고 굵은 글자로 보인다.
아래 숫자는 사용법을 보이는 자리 표시이다. 실제 측정값을 넣는다.

```mdx
import Benchmark from '../../components/Benchmark.astro';

<Benchmark
  caption="측정 환경과 조건을 여기에 적는다"
  columns={[
    { key: 'model', label: 'model' },
    { key: 'quant', label: 'quant' },
    { key: 'batch', label: 'batch' },
    { key: 'ttft', label: 'TTFT(ms)', best: 'min' },
    { key: 'tps', label: 'tokens/s', best: 'max', digits: 1 },
    { key: 'p95', label: 'p95(ms)', best: 'min' },
  ]}
  rows={[
    { model: 'model-a', quant: 'fp16', batch: 1, ttft: 0, tps: 0, p95: 0 },
    { model: 'model-a', quant: 'awq', batch: 8, ttft: 0, tps: 0, p95: 0 },
  ]}
/>
```

- `best: 'min'`은 낮을수록 좋은 열, `best: 'max'`는 높을수록 좋은 열이다.
- `digits`는 소수 자릿수이다.

## 홈과 목록

- 홈의 히어로 아래에는 "Writing" 목록 하나만 있다. Post와 Study를 합쳐 최신순으로 최대 10편을 보여 준다.
  편 수는 `src/pages/index.astro`의 `LIMIT`에서 바꾼다. 목록 아래의 링크로 `/writing/`에 간다.
- 행은 제목, 한 줄 부제(`description`), 오른쪽의 날짜와 주제로 이루어진다(`src/components/PostList.astro`).
  썸네일은 없다. 640px 이하에서는 날짜와 주제가 부제 아래 한 줄로 접힌다.
- `/writing/`은 전체 글을 연도별로 묶어 보여 준다(`src/components/WritingIndex.astro`).
  Post/Study 전환은 스크립트로 거르고 주소에 `?kind=post|study`를 붙인다.
  스크립트가 꺼져 있으면 전환 버튼이 숨고 전체 목록이 보인다.
- 주제 목록(Topics)은 1240px 이상에서 목록 오른쪽 열에, 그보다 좁으면 목록 위의 접이식 상자에 나온다.
  항목은 All, 글이 있는 주제와 글 수, 주제 아래에 한 단계 들여 쓴 시리즈와 "쓴 편/전체 편"이다.
  주제는 `/topic/<slug>/`, 시리즈는 `/series/<slug>/`로 가는 링크라서 스크립트 없이 동작한다.
  오른쪽 열의 자리, 폭, 라벨, 글자 크기는 글 상세의 목차와 같다. 한쪽을 바꾸면 다른 쪽도 맞춘다
  (`WritingIndex.astro`의 `.topics-*`, `ArticleLayout.astro`의 `.toc-*`).
- 예전 목록 주소 `/posts/`, `/study/`는 `/writing/`, `/writing/?kind=study`로 넘어가는 페이지이다
  (`src/layouts/RedirectLayout.astro`, meta refresh). 예전 카테고리 주소 `/category/notes/`도 같은 방식으로
  `/topic/notes/`에 넘어간다. 글 상세 주소 `/posts/<slug>/`, `/study/<slug>/`는 그대로다.

## Bookshelf

`src/data/books.ts` 배열에 책을 추가한다. 배열이 비어 있으면 Bookshelf 메뉴가 나오지 않는다.
`finished`(다 읽은 달)가 있으면 Bookshelf에서 최근 다 읽은 순으로 놓인다. 없으면 배열의 순서를 따른다.

표지는 `public/books/`에 저장한 파일만 쓴다(외부 주소를 직접 걸지 않는다). 폭 300px 안팎, 100KB 이하로 줄여 넣고
출처를 `docs/credits/books.md`에 적는다(이 문서는 사이트에 게시하지 않는다). `cover`가 없는 책은 제목을 넣은 대체 표지가 같은 크기로 그려진다.

## 홈 ASCII 아트

홈 오른쪽의 ASCII 아트는 두 가지이고, 둘 다 수식으로 직접 그린다(라이브러리 없음, 48열×28행).

- `tensor`(기본, `src/lib/tensor.ts`): 회전하는 3차 텐서(3×3×3 큐브 격자, 모서리는 선 글자). 층이 차례로 밝아지며 forward pass를 나타낸다.
- `tree`(겨울, `src/lib/tree.ts`): 회전하는 3D 트리. 세 단의 원뿔 표면을 점으로 뽑아 z-buffer와 법선 명암으로 그린다.
  전구와 가랜드는 트리와 함께 돌고 뒤로 가면 가려진다. 꼭대기 별은 정면에서 반짝인다.

두 그림 모두 마우스나 터치로 끌면 돌아가고, 놓으면 천천히 자동 회전으로 돌아온다. 첫 프레임은 빌드 때 HTML에 들어간다.
화면 밖에 있거나 탭이 숨겨지면 멈추고, `prefers-reduced-motion`이면 멈춘 그림만 보인다. 컴포넌트는 `src/components/AsciiHero.astro`이다.

### 겨울 시즌

방문자 브라우저 날짜가 11월 15일~1월 6일이면 겨울 시즌이다(`<html data-season="winter">`, `BaseLayout.astro`의 head 스크립트가 정한다).
겨울에는 홈의 ASCII가 트리로 바뀌고, 헤더와 히어로 뒤 전폭으로 ASCII 눈이 내린다(`src/components/SnowBackdrop.astro`, 캔버스).
눈 배경은 홈에만 있다. 시즌 밖에는 눈이 없고 텐서가 보인다.
확인할 때는 주소에 `?season=winter`(겨울) 또는 `?season=off`(시즌 밖)를 붙인다.

## 커버와 OG 이미지

frontmatter에 `cover`가 있으면 글 상세의 제목 아래에 그 그림이 보인다(`src/components/Cover.astro`). 목록에는 그림이 없다.
OG 이미지의 오른쪽 무늬는 글 주소(slug)의 해시로 만든 히트맵이다. 글마다 다르고 항상 같은 그림이 나온다(`src/lib/cover.ts`).

OG 이미지(1200×630 PNG)는 빌드 때 글마다 만든다(`src/pages/og/[...slug].png.ts`, satori + resvg).
결과는 `dist/og/posts/<slug>.png`, `dist/og/study/<slug>.png`, 기본 이미지는 `dist/og/default.png`이다.
글꼴 파일은 `src/assets/fonts/`의 Pretendard(OFL)를 쓴다.

## 배포

`main` 브랜치에 push하면 `.github/workflows/deploy.yml`이 빌드하고 GitHub Pages에 배포한다.
저장소 Settings → Pages → Source를 **GitHub Actions**로 설정해야 한다.
워크플로는 `withastro/action`(버전 고정)으로 Node 22에서 `npm run build`를 실행하므로 Pagefind 인덱스도 함께 만들어진다.
`public/robots.txt`는 sitemap 주소를 알린다. 404 페이지는 `noindex`이다.

## 디자인 수정

스타일은 Tailwind CSS v4 유틸리티(레이아웃·간격·반응형)와 컴포넌트 CSS(헤더, 검색, 커버, 본문 등)를 함께 쓴다.
색과 글꼴 토큰은 `src/styles/global.css`에서 바꾼다. `@theme`의 값이 기본(다크)이고, 라이트 값은 그 아래 `:root[data-theme='light']`에 있다. UI는 흑백이고 강조색이 없다. 위계와 상태는 명도, 굵기, 밑줄, 선으로 나타낸다
(현재 메뉴는 굵은 글자와 밑줄, 링크는 밑줄, 포커스는 글자색 2px 링). 색을 쓰는 곳은 겨울 트리의 금색 전구와 별, 코드 블록의 문법 색, 홈 히어로의 ezCaretech 워드마크(원본 색, 출처는 `docs/credits/brands.md`)뿐이다.
기본 테마는 다크이다. 시스템 설정과 관계없이 처음 방문은 다크이고, 스크립트가 꺼져 있어도 다크로 보인다. 헤더 토글로 라이트를 고르면 그 값을 저장한다. `?theme=light` 또는 `?theme=dark`를 주소에 붙이면 저장하지 않고 그 테마로 볼 수 있다.

글꼴은 Pretendard이다. `pretendard` npm 패키지(버전 고정)의 variable dynamic-subset CSS와 woff2를 Astro가 번들해서 사이트에서 직접 제공한다
(외부 CDN 없음, `BaseLayout.astro`의 import). 글꼴 파일이 오기 전에는 `global.css`의 `Pretendard Fallback`(폭을 맞춘 맑은 고딕)이나 시스템 글꼴이 보인다.

`public/`의 그림: 아바타는 표시 크기 52px의 2배, 3배인 `avatar-104.webp`, `avatar-156.webp`이다. favicon은 `favicon.svg`,
`favicon-32.png`, `apple-touch-icon.png`(180px)이다. 그림을 바꾸면 세 크기를 함께 다시 만든다.

페이지 전환은 Astro의 `<ClientRouter />`를 쓴다. 그래서 컴포넌트의 스크립트는 `astro:page-load` 이벤트에서 다시 준비하거나
`document`에 한 번만 건 리스너(위임)로 동작한다. 스크립트를 새로 넣을 때도 이 방식을 따른다.
