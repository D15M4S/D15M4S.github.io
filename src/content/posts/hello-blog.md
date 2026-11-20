---
title: '블로그를 시작합니다'
description: '이 블로그의 구조와 Posts, Study, Timeline을 나눈 이유'
date: 2026-11-20
tags: ['blog']
---

이 블로그에는 일하면서 다루는 LLM 서빙과 추론 인프라에 관한 내용을 기록합니다. 글은 두 종류로 나누고, 그 밖의 활동은 Timeline에 모읍니다.

## Posts

정리한 글입니다. 문제, 시도한 방법, 결과를 한 편으로 묶어 다른 사람이 읽어도 따라올 수 있게 씁니다. 홈 화면과 RSS에는 Posts가 나옵니다.

## Study

공부하면서 남기는 짧은 기록입니다. 정리가 덜 되어도 올립니다. 메뉴의 Study에서 날짜와 제목만 있는 목록으로 볼 수 있습니다.

## Timeline

Posts, Study 글과 함께 자격증, 오픈소스 기여, 경력 같은 활동을 연도별로 한 줄씩 보여 줍니다.[^1] 글마다 태그를 붙이고, 태그 페이지에서는 Posts와 Study를 함께 모아 봅니다.

## 글 형식

각 글은 아래와 같은 frontmatter로 시작합니다.

```yaml
---
title: '블로그를 시작합니다'
description: '이 블로그의 구조와 Posts, Study, Timeline을 나눈 이유'
date: 2026-11-20
tags: ['blog']
draft: false
---
```

사이트는 Astro로 만들었고 GitHub Pages에서 정적 파일로 제공합니다. 검색은 빌드할 때 만든 Pagefind 인덱스를 씁니다.

[^1]: 활동 목록은 `src/data/activities.ts` 파일 하나에서 관리합니다.
