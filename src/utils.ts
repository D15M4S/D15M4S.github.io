import { getCollection, type CollectionEntry } from 'astro:content';
import { activities, type ActivityKind } from './data/activities';
import { books } from './data/books';

export type Kind = 'posts' | 'study';
export type Entry = CollectionEntry<'posts'> | CollectionEntry<'study'>;

/** draft가 아닌 글을 최신순으로 반환한다. */
export async function getPublished<K extends Kind>(kind: K) {
  const entries = await getCollection(kind, ({ data }) => !data.draft);
  return entries.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

const pad = (n: number) => String(n).padStart(2, '0');

export function formatDate(date: Date) {
  return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}`;
}

/** 공백을 뺀 글자 수 기준 대략적인 읽는 시간(분). 코드 블록은 제외한다. */
export function readingTime(body = '') {
  const text = body.replace(/```[\s\S]*?```/g, '').replace(/\s+/g, '');
  return Math.max(1, Math.round(text.length / 500));
}

export const kindLabel = (kind: Kind) => (kind === 'posts' ? 'POST' : 'STUDY');

export interface TimelineItem {
  /** 'YYYY.MM' 또는 'YYYY.MM.DD'. 문자열 비교로 정렬한다. */
  date: string;
  kind: ActivityKind | 'POST' | 'STUDY' | 'BOOK';
  title: string;
  detail?: string;
  href?: string;
  /** 글이면 요약, 읽는 시간, 커버용 원본 글 */
  summary?: string;
  minutes?: number;
  entry?: Entry;
}

/** posts, study, activities, 다 읽은 책을 합쳐 최신순으로 반환한다. */
export async function getTimeline(): Promise<TimelineItem[]> {
  const fromEntries = (entries: Entry[]): TimelineItem[] =>
    entries.map((e) => ({
      date: formatDate(e.data.date),
      kind: kindLabel(e.collection),
      title: e.data.title,
      href: `/${e.collection}/${e.id}/`,
      summary: e.data.description,
      minutes: readingTime(e.body),
      entry: e,
    }));
  const items = [
    ...fromEntries(await getPublished('posts')),
    ...fromEntries(await getPublished('study')),
    ...activities,
    ...books
      .filter((b) => b.status === 'read' && b.finished)
      .map((b) => ({
        date: b.finished!,
        kind: 'BOOK' as const,
        title: b.title,
        detail: b.author,
        href: b.post ? `/${b.post}/` : b.link,
      })),
  ];
  return items.sort((a, b) => b.date.localeCompare(a.date));
}

/** 태그가 겹치는 글을 겹친 수, 날짜 순으로 최대 limit개 반환한다. */
export async function getRelated(entry: Entry, limit = 3): Promise<Entry[]> {
  const tags = new Set(entry.data.tags);
  if (tags.size === 0) return [];
  const all: Entry[] = [...(await getPublished('posts')), ...(await getPublished('study'))];
  return all
    .filter((e) => !(e.collection === entry.collection && e.id === entry.id))
    .map((e) => ({ e, score: e.data.tags.filter((t) => tags.has(t)).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || b.e.data.date.valueOf() - a.e.data.date.valueOf())
    .slice(0, limit)
    .map((x) => x.e);
}

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

/** 메타 줄용 날짜. 예: NOV 20, 2026 (withYear=false면 NOV 20) */
export function metaDate(date: Date, withYear = true) {
  const s = `${MONTHS[date.getMonth()]} ${date.getDate()}`;
  return withYear ? `${s}, ${date.getFullYear()}` : s;
}

/** 'YYYY.MM' 또는 'YYYY.MM.DD' 문자열을 메타 줄용 날짜로 바꾼다. 예: MAY 또는 NOV 20 */
export function metaDateFromString(s: string) {
  const [, m, d] = s.split('.');
  return d ? `${MONTHS[Number(m) - 1]} ${Number(d)}` : MONTHS[Number(m) - 1];
}
