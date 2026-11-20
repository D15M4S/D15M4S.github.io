/**
 * 글 분류: 주제와 시리즈.
 * 글의 frontmatter에는 slug만 쓰고, 표시 이름과 설명은 여기서 정한다.
 */

/**
 * 주제. 글마다 하나를 반드시 고른다. 목록은 이 순서로 놓이고, 글이 없는 주제는 숨는다.
 * 논문 리뷰는 논문이 다루는 주제에 넣고 태그 `paper-review`를 붙인다.
 */
export const TOPICS = {
  quantization: { name: '양자화', description: '모델의 가중치를 적은 비트로 표현하는 방법과 논문을 다룬 글입니다.' },
  llm: { name: 'LLM', description: 'LLM의 내부 동작과 추론 원리를 다룬 글입니다.' },
  serving: { name: 'Serving', description: '서빙 엔진, 벤치마크, 추론 성능을 다룬 글입니다.' },
  kubernetes: { name: 'Kubernetes', description: '쿠버네티스와 GPU 인프라 운영을 다룬 글입니다.' },
  'open-source': { name: 'Open Source', description: '오픈소스에 기여한 과정을 적은 글입니다.' },
  notes: { name: 'Notes', description: '블로그, 회고, 그 밖의 기록입니다.' },
} as const;

export type TopicId = keyof typeof TOPICS;
export const TOPIC_IDS = Object.keys(TOPICS) as [TopicId, ...TopicId[]];

export interface Series {
  title: string;
  description: string;
  /** 시리즈가 속한 주제. 시리즈의 글은 모두 이 주제를 쓴다. */
  topic: TopicId;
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
 *   topic: 'serving',
 *   status: 'ongoing',
 *   plannedTotal: 4,
 * },
 */
export const SERIES: Record<string, Series> = {};
