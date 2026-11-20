/**
 * Bookshelf 데이터.
 * 배열이 비어 있으면 Bookshelf 메뉴와 홈의 Bookshelf 칸이 나오지 않는다.
 *
 * 항목 예시:
 * {
 *   title: '책 제목',
 *   author: '저자',
 *   status: 'read',            // 'reading' | 'read'
 *   finished: '2026.10',       // 선택. 다 읽은 달. Bookshelf에서 최근 순으로 정렬할 때 쓴다.
 *   cover: '/books/xxx.jpg',   // 선택. public/books/ 아래에 저장한 파일 경로만 쓴다(외부 주소 금지).
 *   isbn: '9791100000000',     // 선택
 *   link: 'https://...',       // 선택. 출판사 또는 서점의 책 페이지
 *   note: '한 줄 감상',          // 선택
 *   post: 'posts/slug',        // 선택. 관련 글 경로 ('posts/slug' 또는 'study/slug')
 * }
 *
 * cover가 없는 책은 제목을 넣은 대체 표지가 자동으로 그려진다.
 * 표지 이미지를 추가하면 출처를 public/books/SOURCES.md에 적는다.
 */
export interface Book {
  title: string;
  author: string;
  status: 'reading' | 'read';
  finished?: string;
  cover?: string;
  isbn?: string;
  link?: string;
  note?: string;
  post?: string;
}

export const books: Book[] = [
  {
    title: '밑바닥부터 시작하는 딥러닝 1',
    author: '사이토 고키',
    status: 'read',
    cover: '/books/dl-from-scratch-1.jpg',
    isbn: '9791169213387',
    link: 'https://www.hanbit.co.kr/books/B6709291846?code=B6709291846',
  },
  {
    title: '밑바닥부터 시작하는 딥러닝 6',
    author: '사이토 고키',
    status: 'read',
    cover: '/books/dl-from-scratch-6.jpg',
    isbn: '9791175790957',
    link: 'https://www.hanbit.co.kr/books/B7716758239?code=B7716758239',
  },
];

/** 홈에 보일 책: 읽는 중인 책, 다 읽은 책(최근 다 읽은 순, 날짜가 없으면 목록 순서) */
export function recentBooks(limit = 8): Book[] {
  const read = books
    .filter((b) => b.status === 'read')
    .sort((a, b) => (b.finished ?? '').localeCompare(a.finished ?? ''));
  return [...books.filter((b) => b.status === 'reading'), ...read].slice(0, limit);
}
