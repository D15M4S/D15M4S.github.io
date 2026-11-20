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
cover: ./images/cover.png  # 선택. 목록에 작은 썸네일로 보인다(md 파일 기준 상대 경로)
---
```

3. `npm run dev`로 확인한다.

### draft

`draft: true`인 글은 빌드에 들어가지 않는다(목록, 글 페이지, RSS, 태그, sitemap 모두 제외). 쓰는 중인 글은 `draft: true`로 두고, 공개할 때 지우거나 `false`로 바꾼다.

### 목차와 각주

본문에 `##`, `###` 제목이 3개 이상이면 글 위에 목차가 자동으로 생긴다.
각주는 GFM 문법을 쓴다: 본문에 `[^1]`, 글 끝에 `[^1]: 설명`.

## Timeline 활동 추가

글(Posts, Study)은 자동으로 Timeline에 들어간다. 자격증, 오픈소스, 경력, 논문 같은 활동은
`src/data/activities.ts` 배열에 한 줄씩 추가한다.

```ts
{ date: '2026.12', kind: 'PAPER', title: '논문 제목', detail: '학회/저널', href: 'https://...' },
```

`kind`는 `OSS`, `CERT`, `CAREER`, `PAPER`, `SITE` 중 하나다.

## Bookshelf

`src/data/books.ts` 배열에 책을 추가한다. 배열이 비어 있으면 Bookshelf 메뉴와 홈 섹션이 나오지 않는다.
`status: 'read'`이고 `finished`가 있으면 Timeline에 BOOK으로 들어간다.

## 홈 ASCII 아트

홈 오른쪽의 ASCII 아트는 `src/lib/ascii.ts`가 그린다(라이브러리 없음). 첫 프레임은 빌드 때 HTML에 들어가고,
브라우저에서 천천히 움직인다. `prefers-reduced-motion`이면 멈춘 그림만 보인다.
후보는 `attention`(기본, causal attention 행렬), `batch`(continuous batching), `wordmark`(이니셜 JB)이고,
`src/pages/index.astro`의 `<AsciiHero variant="..." />`에서 바꾼다.

## 커버 이미지

frontmatter에 `cover`가 없으면 제목을 넣은 단색 커버가 자동으로 만들어진다(`src/components/Cover.astro`).

## 배포

`main` 브랜치에 push하면 `.github/workflows/deploy.yml`이 빌드하고 GitHub Pages에 배포한다.
저장소 Settings → Pages → Source를 **GitHub Actions**로 설정해야 한다.

## 디자인 수정

스타일은 Tailwind CSS v4 유틸리티(레이아웃·간격·반응형)와 컴포넌트 CSS(헤더, 검색, 커버, 본문 등)를 함께 쓴다.
색과 글꼴 토큰은 `src/styles/global.css`의 `@theme`에서 바꾼다. 강조색은 `--color-accent` 하나다.
다크 모드는 헤더 토글로만 켠다(기본 라이트). `?theme=dark`를 주소에 붙이면 저장하지 않고 다크로 볼 수 있다.
