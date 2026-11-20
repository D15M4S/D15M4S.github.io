import { defineCollection, z, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { CATEGORY_IDS } from './data/taxonomy';

const schema = ({ image }: SchemaContext) =>
  z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    /** 카테고리 slug. 표시 이름은 src/data/taxonomy.ts */
    category: z.enum(CATEGORY_IDS),
    /** 선택. 시리즈 slug(src/data/taxonomy.ts의 SERIES 키)와 시리즈 안의 순서(1부터) */
    series: z.string().optional(),
    seriesOrder: z.number().int().positive().optional(),
    /** 대표글. 목록에서 행 왼쪽에 점이 붙는다. */
    featured: z.boolean().default(false),
    /** 선택. 글 위쪽에 보인다. md 파일 기준 상대 경로. 예: ./images/cover.png */
    cover: image().optional(),
  });

const posts = defineCollection({
  loader: glob({ base: './src/content/posts', pattern: '**/*.{md,mdx}' }),
  schema,
});

const study = defineCollection({
  loader: glob({ base: './src/content/study', pattern: '**/*.{md,mdx}' }),
  schema,
});

export const collections = { posts, study };
