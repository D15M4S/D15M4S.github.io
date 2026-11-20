/**
 * 글 분류: 카테고리와 시리즈.
 * 글의 frontmatter에는 slug만 쓰고, 표시 이름과 설명은 여기서 정한다.
 */

/** 카테고리. 글마다 하나를 반드시 고른다. 탭은 이 순서로 놓이고, 글이 없는 카테고리는 숨는다. */
export const CATEGORIES = {
  'llm-serving': { name: 'LLM Serving', description: '서빙 엔진, 벤치마크, 추론 성능을 다룬 글입니다.' },
  'infra-k8s': { name: 'Infra & K8s', description: '쿠버네티스와 GPU 인프라 운영을 다룬 글입니다.' },
  'open-source': { name: 'Open Source', description: '오픈소스에 기여한 과정을 적은 글입니다.' },
  paper: { name: 'Paper', description: '논문을 읽고 정리한 글입니다.' },
  'deep-learning': { name: 'Deep Learning', description: '딥러닝의 원리를 공부하며 정리한 글입니다.' },
  notes: { name: 'Notes', description: '블로그, 회고, 그 밖의 기록입니다.' },
} as const;

export type CategoryId = keyof typeof CATEGORIES;
export const CATEGORY_IDS = Object.keys(CATEGORIES) as [CategoryId, ...CategoryId[]];

export interface Series {
  title: string;
  description: string;
  /** 'ongoing'은 진행 중, 'complete'는 완결 */
  status: 'ongoing' | 'complete';
  /** 선택. 계획한 전체 편 수. 쓴 편보다 크면 남은 편이 '예정'으로 보인다. */
  plannedTotal?: number;
}

/**
 * 시리즈. 키가 slug이고 주소는 /series/<slug>/ 이다.
 * 글의 frontmatter에 `series: <slug>`, `seriesOrder: 1`처럼 적는다.
 * 비어 있으면 시리즈 페이지와 링크가 만들어지지 않는다.
 *
 * 항목 예시:
 * 'vllm-benchmark': {
 *   title: 'vLLM 서빙 벤치마크',
 *   description: '목록과 시리즈 페이지에 보이는 한 줄 설명',
 *   status: 'ongoing',
 *   plannedTotal: 4,
 * },
 */
export const SERIES: Record<string, Series> = {};
