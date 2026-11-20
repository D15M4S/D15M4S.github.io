/**
 * Timeline 활동 데이터.
 * posts, study 글은 자동으로 Timeline에 들어간다. 여기에는 그 밖의 활동만 적는다.
 *
 * 새 항목 추가 방법: 아래 배열에 객체 하나를 넣는다. 순서는 상관없다(날짜로 정렬한다).
 *   date   'YYYY.MM' 또는 'YYYY.MM.DD'
 *   kind   ActivityKind 중 하나
 *   title  한 줄 제목
 *   detail 제목 뒤에 회색으로 붙는 짧은 정보 (선택)
 *   href   제목에 걸 링크 (선택)
 */
export type ActivityKind = 'OSS' | 'CERT' | 'CAREER' | 'PAPER' | 'SITE';

export interface Activity {
  date: string;
  kind: ActivityKind;
  title: string;
  detail?: string;
  href?: string;
}

export const activities: Activity[] = [
  {
    date: '2024.04',
    kind: 'CERT',
    title: '정보처리기사 (Engineer Information Processing)',
    detail: 'HRD Korea',
  },
  { date: '2024.09', kind: 'CERT', title: 'SQLD (SQL Developer)', detail: 'Korea Data Agency' },
  {
    date: '2024.12',
    kind: 'CAREER',
    title: 'ezCaretech AI Team 합류',
    detail: 'AI Platform Engineer',
  },
  {
    date: '2025.07',
    kind: 'OSS',
    title: 'huggingface/transformers 한국어 문서 번역 merged',
    href: 'https://github.com/huggingface/transformers/pull/39552',
  },
  {
    date: '2026.05',
    kind: 'CERT',
    title: 'CKA (Certified Kubernetes Administrator)',
    detail: 'The Linux Foundation',
    href: 'https://www.credly.com/badges/29458e4e-3319-45d6-bcc9-c375d8b284b3/public_url',
  },
  { date: '2026.06', kind: 'CERT', title: 'AICE Associate', detail: 'KT' },
  {
    date: '2026.07',
    kind: 'CERT',
    title: '빅데이터분석기사 (Bigdata Analysis Engineer)',
    detail: 'Korea Data Agency',
  },
  { date: '2026.09', kind: 'CERT', title: 'OPIc IH', detail: 'ACTFL' },
  { date: '2026.11', kind: 'SITE', title: '블로그 v1 공개' },
];
