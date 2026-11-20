// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

import tailwindcss from '@tailwindcss/vite';
import { codeBlock } from './src/lib/code-block.mjs';

export default defineConfig({
  site: 'https://d15m4s.github.io',
  // 예전 주소(/posts/, /study/, /category/...)는 새 주소로 넘기는 페이지라서 sitemap에서 뺀다.
  integrations: [mdx(), sitemap({ filter: (page) => !/\/(posts|study)\/$|\/category\//.test(page) })],

  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      wrap: false,
      transformers: [codeBlock()],
    },
    // 각주 제목을 한국어로 바꾼다. 모양은 global.css의 .footnote-label
    remarkRehype: {
      footnoteLabel: '각주',
      footnoteLabelProperties: { className: ['footnote-label'] },
      footnoteBackLabel: '본문으로 돌아가기',
    },
  },

  vite: {
    plugins: [tailwindcss()],
    // OG 이미지를 만드는 resvg는 네이티브 모듈이라 번들에 넣지 않는다.
    ssr: { external: ['@resvg/resvg-js'] },
    optimizeDeps: { exclude: ['@resvg/resvg-js'] },
  },
});
