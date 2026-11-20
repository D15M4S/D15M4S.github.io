# D15M4S.github.io

JongBeom Park(박종범)의 기술 블로그. Astro 5로 만들고 GitHub Pages(https://d15m4s.github.io)에 배포한다.

## 로컬 실행

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # dist/ 에 정적 파일 생성
npm run preview  # 빌드 결과 미리보기
```

## 글 쓰기

글은 두 종류다.

| 종류 | 폴더 | 용도 | 노출 |
| --- | --- | --- | --- |
| Posts | `src/content/posts/` | 정리한 글 | 홈, `/posts`, RSS |
| Notes | `src/content/notes/` | 공부 기록, 짧은 글 | `/notes` |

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
---
```

3. `npm run dev`로 확인한다.

### draft

`draft: true`인 글은 빌드에 들어가지 않는다(목록, 글 페이지, RSS, 태그, sitemap 모두 제외). 쓰는 중인 글은 `draft: true`로 두고, 공개할 때 지우거나 `false`로 바꾼다.

## 배포

`main` 브랜치에 push하면 `.github/workflows/deploy.yml`이 빌드하고 GitHub Pages에 배포한다.
저장소 Settings → Pages → Source를 **GitHub Actions**로 설정해야 한다.

## 디자인 수정

색은 `src/styles/global.css` 맨 위의 CSS 변수에서 바꾼다. 강조색은 `--accent` 하나다(라이트/다크 각각).
