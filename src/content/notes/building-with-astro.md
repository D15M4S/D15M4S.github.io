---
title: '이 블로그를 Astro로 만든 과정'
description: 'Astro 5로 블로그 골격을 만들며 한 작업 기록'
date: 2026-11-20
tags: ['astro', 'blog']
---

Astro 5.18로 이 블로그의 골격을 만들었다. 한 일을 순서대로 적는다.

1. `astro`, `@astrojs/mdx`, `@astrojs/rss`, `@astrojs/sitemap`만 설치했다. UI 프레임워크와 Tailwind는 쓰지 않았다.
2. `src/content.config.ts`에 `posts`, `notes` 두 컬렉션을 정의했다. 두 컬렉션은 같은 zod 스키마(title, description, date, updated, tags, draft)를 쓴다.
3. `draft: true`인 글은 `getCollection`의 필터로 빌드에서 뺐다.
4. 코드 블록은 Astro 내장 Shiki의 dual theme(`github-light`, `github-dark`)을 쓰고, 다크 모드일 때 CSS 변수 `--shiki-dark`로 바꾼다.
5. 배포는 `withastro/action`과 `actions/deploy-pages`를 쓰는 GitHub Actions 워크플로로 준비했다.

```js
// astro.config.mjs
export default defineConfig({
  site: 'https://d15m4s.github.io',
  integrations: [mdx(), sitemap()],
  markdown: {
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' } },
  },
});
```
