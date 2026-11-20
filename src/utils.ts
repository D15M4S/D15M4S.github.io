import { getCollection, type CollectionEntry } from 'astro:content';

export type Kind = 'posts' | 'notes';
export type Entry = CollectionEntry<'posts'> | CollectionEntry<'notes'>;

/** draft가 아닌 글을 최신순으로 반환한다. */
export async function getPublished<K extends Kind>(kind: K) {
  const entries = await getCollection(kind, ({ data }) => !data.draft);
  return entries.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export function formatDate(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}

/** 공백을 뺀 글자 수 기준 대략적인 읽는 시간(분). 코드 블록은 제외한다. */
export function readingTime(body = '') {
  const text = body.replace(/```[\s\S]*?```/g, '').replace(/\s+/g, '');
  return Math.max(1, Math.round(text.length / 500));
}
