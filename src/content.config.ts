import { defineCollection, z, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';

const schema = ({ image }: SchemaContext) =>
  z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    /** 선택. 목록에 작은 썸네일로 보인다. md 파일 기준 상대 경로. 예: ./images/cover.png */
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
