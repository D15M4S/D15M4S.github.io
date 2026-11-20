/**
 * Bookshelf 데이터.
 * 배열이 비어 있으면 Bookshelf 메뉴, 홈 섹션, Timeline의 BOOK 항목이 나오지 않는다.
 *
 * 항목 예시:
 * {
 *   title: '책 제목',
 *   author: '저자',
 *   status: 'read',            // 'reading' | 'read'
 *   finished: '2026.10',       // 다 읽은 달. 'read'일 때 Timeline에 BOOK으로 들어간다.
 *   cover: '/books/xxx.jpg',   // 선택. 이미지 URL 또는 public/ 아래 경로
 *   link: 'https://...',       // 선택. 책 정보 페이지
 *   note: '한 줄 감상',          // 선택
 *   post: 'posts/slug',        // 선택. 관련 글 경로 ('posts/slug' 또는 'study/slug')
 * }
 */
export interface Book {
  title: string;
  author: string;
  status: 'reading' | 'read';
  finished?: string;
  cover?: string;
  link?: string;
  note?: string;
  post?: string;
}

export const books: Book[] = [];
