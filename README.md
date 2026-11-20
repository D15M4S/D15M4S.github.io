# D15M4S.github.io

JongBeom Park(박종범)의 기술 블로그. Astro 5로 만들고 GitHub Pages(https://d15m4s.github.io)에 배포한다.

## 로컬 실행

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # dist/ 에 정적 파일 생성 + Pagefind 검색 인덱스(dist/pagefind)
npm run preview  # 빌드 결과 미리보기 (검색은 여기서만 동작)
```

## 글 쓰기

글은 두 종류다.

| 종류 | 폴더 | 용도 | 노출 |
| --- | --- | --- | --- |
| Posts | `src/content/posts/` | 정리한 글 | 홈, `/posts`, RSS |
| Study | `src/content/study/` | 공부 기록, 짧은 글 | 홈, `/study` |

1. 해당 폴더에 `.md`(또는 `.mdx`) 파일을 만든다. 파일 이름이 URL이 된다. 예: `src/content/posts/vllm-benchmark.md` → `/posts/vllm-benchmark/`
2. 파일 맨 위에 frontmatter를 쓴다. `_template.md`를 복사하면 편하다.

```yaml
---
title: 'vLLM 벤치마크 정리'
description: '목록에 보이는 한 줄 설명'
date: 2026-11-20
updated: 2026-11-25   # 선택
tags: ['vllm', 'serving']
draft: false          # 생략하면 false
cover: ./images/cover.png  # 선택. 목록 썸네일과 글 위쪽에 보인다(md 파일 기준 상대 경로)
---
```

3. `npm run dev`로 확인한다.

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

`.mdx` 글에서 `Benchmark` 컴포넌트를 쓴다. 숫자 열은 오른쪽으로 정렬되고, `best`를 준 열은 가장 좋은 값이 강조색으로 보인다.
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

## Timeline 활동 추가

글(Posts, Study)은 자동으로 Timeline에 들어간다. 자격증, 오픈소스, 경력, 논문 같은 활동은
`src/data/activities.ts` 배열에 한 줄씩 추가한다.

```ts
{ date: '2026.12', kind: 'PAPER', title: '논문 제목', detail: '학회/저널', href: 'https://...' },
```

`kind`는 `OSS`, `CERT`, `CAREER`, `PAPER`, `SITE` 중 하나다.

## 홈 구성

- 글(Posts + Study)이 5편 이하이면 홈에 "Writing" 한 목록으로 보이고, 6편부터 Posts 목록으로 바뀐다(빌드 때 정한다).
- 아래 두 칸의 왼쪽은 글이 5편 이하이면 "Now", 6편부터 Study 목록이다. 오른쪽은 Bookshelf이다. 책이 없으면 왼쪽 칸이 전체 폭을 쓴다.
- Now의 내용은 `src/data/now.ts` 배열에서 고친다(세 줄 안팎).

## Bookshelf

`src/data/books.ts` 배열에 책을 추가한다. 배열이 비어 있으면 Bookshelf 메뉴와 홈의 Bookshelf 칸이 나오지 않는다.
`finished`(다 읽은 달)가 있는 책만 Timeline에 BOOK으로 들어간다.

표지는 `public/books/`에 저장한 파일만 쓴다(외부 주소를 직접 걸지 않는다). 폭 300px 안팎, 100KB 이하로 줄여 넣고
출처를 `public/books/SOURCES.md`에 적는다. `cover`가 없는 책은 제목을 넣은 대체 표지가 같은 크기로 그려진다.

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

frontmatter에 `cover`가 없으면 목록 썸네일에 자동 커버가 그려진다. 글 주소(slug)의 해시로 16×10 칸 히트맵을 만들기 때문에
글마다 다르고 항상 같은 그림이 나온다(`src/lib/cover.ts`, `src/components/Cover.astro`).
자동 커버는 목록 썸네일과 OG 이미지에만 쓴다. 글 상세와 Timeline에는 `cover`가 있을 때만 그림이 보인다.

OG 이미지(1200×630 PNG)는 빌드 때 글마다 만든다(`src/pages/og/[...slug].png.ts`, satori + resvg).
결과는 `dist/og/posts/<slug>.png`, `dist/og/study/<slug>.png`, 기본 이미지는 `dist/og/default.png`이다.
글꼴 파일은 `src/assets/fonts/`의 Pretendard(OFL)를 쓴다.

## 배포

`main` 브랜치에 push하면 `.github/workflows/deploy.yml`이 빌드하고 GitHub Pages에 배포한다.
저장소 Settings → Pages → Source를 **GitHub Actions**로 설정해야 한다.

## 디자인 수정

스타일은 Tailwind CSS v4 유틸리티(레이아웃·간격·반응형)와 컴포넌트 CSS(헤더, 검색, 커버, 본문 등)를 함께 쓴다.
색과 글꼴 토큰은 `src/styles/global.css`의 `@theme`에서 바꾼다. 강조색은 `--color-accent` 하나다.
다크 모드는 헤더 토글로만 켠다. 시스템이 다크 설정이어도 처음 방문은 라이트이다. `?theme=dark`를 주소에 붙이면 저장하지 않고 다크로 볼 수 있다.

페이지 전환은 Astro의 `<ClientRouter />`를 쓴다. 그래서 컴포넌트의 스크립트는 `astro:page-load` 이벤트에서 다시 준비하거나
`document`에 한 번만 건 리스너(위임)로 동작한다. 스크립트를 새로 넣을 때도 이 방식을 따른다.
