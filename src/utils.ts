import { getCollection, type CollectionEntry } from 'astro:content';
import { TOPICS, SERIES } from './data/taxonomy';

export type Kind = 'posts' | 'study';
export type Entry = CollectionEntry<'posts'> | CollectionEntry<'study'>;

/** draft가 아닌 글을 최신순으로 반환한다. */
export async function getPublished<K extends Kind>(kind: K) {
  const entries = await getCollection(kind, ({ data }) => !data.draft);
  return entries.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** Posts와 Study를 합쳐 최신순으로 반환한다. 시리즈 정보가 잘못된 글이 있으면 빌드를 멈춘다. */
export async function getWriting(): Promise<Entry[]> {
  const all: Entry[] = [...(await getPublished('posts')), ...(await getPublished('study'))];
  for (const e of all) {
    const { series, seriesOrder } = e.data;
    if (series && !(series in SERIES)) {
      throw new Error(`${e.collection}/${e.id}: 시리즈 "${series}"가 src/data/taxonomy.ts의 SERIES에 없습니다.`);
    }
    if (series && seriesOrder === undefined) {
      throw new Error(`${e.collection}/${e.id}: series를 쓰면 seriesOrder도 적어야 합니다.`);
    }
    if (series && SERIES[series].topic !== e.data.topic) {
      throw new Error(`${e.collection}/${e.id}: 시리즈 "${series}"의 글은 topic이 "${SERIES[series].topic}"이어야 합니다.`);
    }
  }
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** 목록과 검색에 보이는 분류 이름. Study 글은 "주제 · Study"로 적는다. */
export const topicLabel = (entry: Entry) =>
  TOPICS[entry.data.topic].name + (entry.collection === 'study' ? ' · Study' : '');

/** 한 시리즈의 글을 seriesOrder 순으로 반환한다. */
export const seriesEntries = (all: Entry[], slug: string) =>
  all.filter((e) => e.data.series === slug).sort((a, b) => a.data.seriesOrder! - b.data.seriesOrder!);

/** 시리즈 진행 표시. 예: "진행 중 · 2/4", "완결 · 3편" */
export function seriesProgress(slug: string, written: number) {
  const { status, plannedTotal } = SERIES[slug];
  if (status === 'complete') return `완결 · ${written}편`;
  return `진행 중 · ${written}${plannedTotal && plannedTotal > written ? `/${plannedTotal}` : '편'}`;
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

/** 태그가 겹치는 글을 겹친 수, 날짜 순으로 최대 limit개 반환한다. */
export async function getRelated(entry: Entry, limit = 3): Promise<Entry[]> {
  const tags = new Set(entry.data.tags);
  if (tags.size === 0) return [];
  return (await getWriting())
    .filter((e) => !(e.collection === entry.collection && e.id === entry.id))
    .map((e) => ({ e, score: e.data.tags.filter((t) => tags.has(t)).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || b.e.data.date.valueOf() - a.e.data.date.valueOf())
    .slice(0, limit)
    .map((x) => x.e);
}

/** 글 상세 페이지(posts, study의 [...slug].astro)가 쓰는 getStaticPaths. 글마다 이전·다음 글과 관련 글을 붙인다. */
export async function articlePaths<K extends Kind>(kind: K) {
  const entries = await getPublished(kind);
  return Promise.all(
    entries.map(async (entry, i) => ({
      params: { slug: entry.id },
      // 최신순 정렬이므로 i+1이 더 오래된(이전) 글이다.
      props: { entry, prev: entries[i + 1], next: entries[i - 1], related: await getRelated(entry) },
    })),
  );
}
