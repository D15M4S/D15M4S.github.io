/**
 * 홈 히어로의 겨울 변형: ASCII 트리. 12월 1일~1월 6일에 텐서 대신 보인다(방문자 브라우저 날짜 기준).
 * 그림은 모두 아래 수식으로 만든다. 텐서와 같은 48×28 글자 격자를 쓴다.
 *
 * 움직이는 것: 전구가 무작위로 은은하게 깜빡이고, 눈송이가 천천히 떨어지고, 꼭대기 별이 반짝인다.
 */
import { COLS, ROWS } from './tensor';

const CX = 23; // 트리 중심 열
const RAMP = '.:-=+*#%';
// 가지 층: [시작 행, 끝 행, 시작 반폭, 끝 반폭] (반폭 단위: 글자)
const TIERS = [
  [3, 7, 0.6, 6.4],
  [7, 11, 3.2, 10.4],
  [11, 16, 5.6, 15],
  [16, 21, 8.4, 19.6],
] as const;

/** 정수 좌표 해시 → 0..1 */
function hash(x: number, y: number) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** 그 칸이 가지 안이면 가장자리까지의 여유(글자 수)를, 아니면 -1을 반환한다. */
function foliage(col: number, row: number) {
  let margin = -1;
  for (const [r0, r1, w0, w1] of TIERS) {
    if (row < r0 || row > r1) continue;
    // 층의 아래쪽 끝은 들쭉날쭉하게
    const jag = row === r1 ? (hash(col, row) - 0.5) * 2.4 : 0;
    const hw = w0 + ((w1 - w0) * (row - r0)) / (r1 - r0) + jag;
    margin = Math.max(margin, hw - Math.abs(col - CX));
  }
  return margin;
}

/** 가지의 명암(0..1). 왼쪽 위가 밝고, 위층 바로 아래는 그늘이 진다. */
function leafShade(col: number, row: number) {
  let shadow = 0;
  for (const [, r1, , w1] of TIERS) {
    if (row > r1 && row <= r1 + 2 && Math.abs(col - CX) < w1 - 1) shadow = 0.28 - (row - r1 - 1) * 0.1;
  }
  const side = (CX - col) / 40; // 왼쪽이 밝다
  return 0.52 + side + (hash(col, row) - 0.5) * 0.42 - shadow;
}

interface Bulb {
  col: number;
  row: number;
  gold: boolean;
}

// 전구 자리: 가지 안쪽에서 서로 떨어진 칸을 해시로 고른다(항상 같은 자리).
const BULBS: Bulb[] = [];
for (let row = 5; row <= 21; row++) {
  for (let col = 2; col < COLS - 2; col++) {
    if (hash(col * 7 + 3, row * 13 + 5) > 0.16 || foliage(col, row) < 1.2) continue;
    if (BULBS.some((b) => Math.abs(b.col - col) < 5 && Math.abs(b.row - row) < 2)) continue;
    BULBS.push({ col, row, gold: BULBS.length % 2 === 1 });
  }
}

/** 시간에 따라 부드럽게 변하는 0..1 값(값 잡음) */
function flicker(seed: number, t: number) {
  const k = Math.floor(t);
  const f = t - k;
  const a = hash(seed, k);
  const b = hash(seed, k + 1);
  return a + (b - a) * f * f * (3 - 2 * f);
}

const FLAKES = 26;

/**
 * 한 프레임을 HTML 문자열로 만든다.
 * @param t     초 단위 시간
 * @param boost 0..1. 마우스를 올렸을 때 전구를 조금 더 밝게 한다.
 */
export function treeFrame(t: number, boost = 0): string {
  const ch: string[][] = [];
  const cls: string[][] = [];
  for (let r = 0; r < ROWS; r++) {
    ch.push(new Array(COLS).fill(' '));
    cls.push(new Array(COLS).fill(''));
  }
  const put = (col: number, row: number, c: string, k: string) => {
    if (row < 0 || row >= ROWS || col < 0 || col >= COLS) return;
    ch[row][col] = c;
    cls[row][col] = k;
  };

  // 가지
  for (let row = 3; row <= 21; row++) {
    for (let col = 0; col < COLS; col++) {
      if (foliage(col, row) < 0) continue;
      const v = Math.max(0, Math.min(0.999, leafShade(col, row)));
      put(col, row, RAMP[Math.floor(v * RAMP.length)], v > 0.5 ? 'm' : 'd');
    }
  }
  // 줄기와 받침
  for (let row = 22; row <= 23; row++) for (let col = CX - 2; col <= CX + 2; col++) put(col, row, col < CX ? '#' : '%', 'm');
  for (let col = CX - 6; col <= CX + 6; col++) put(col, 24, '=', 'm');
  for (let col = CX - 5; col <= CX + 5; col++) put(col, 25, col < CX - 1 ? '#' : '+', 'd');
  // 쌓인 눈
  for (let col = 0; col < COLS; col++) {
    const mound = Math.abs(col - CX) < 15 + hash(col, 99) * 4;
    if (mound && (col < CX - 6 || col > CX + 6)) put(col, 25, hash(col, 7) > 0.5 ? '.' : '_', 's');
    put(col, 26, hash(col, 3) > 0.35 ? ':' : '.', 's');
    put(col, 27, hash(col, 5) > 0.6 ? '.' : ' ', 's');
  }

  // 꼭대기 별: 천천히 커졌다 작아진다
  const glow = Math.sin(t * 1.3) * 0.5 + 0.5;
  put(CX, 2, glow > 0.3 ? '@' : '*', 'g');
  put(CX - 1, 2, glow > 0.55 ? '=' : '-', glow > 0.25 ? 'g' : 'g2');
  put(CX + 1, 2, glow > 0.55 ? '=' : '-', glow > 0.25 ? 'g' : 'g2');
  if (glow > 0.7) {
    put(CX - 2, 2, '-', 'g2');
    put(CX + 2, 2, '-', 'g2');
  }
  put(CX, 1, glow > 0.6 ? '|' : glow > 0.25 ? "'" : '.', glow > 0.6 ? 'g' : 'g2');
  if (glow > 0.85) put(CX, 0, '.', 'g2');

  // 전구
  BULBS.forEach((b, i) => {
    const v = flicker(i * 17 + 1, t * 0.85 + i * 0.37) + boost * 0.3;
    const hue = b.gold ? 'g' : 'a';
    if (v > 0.62) put(b.col, b.row, '@', hue);
    else if (v > 0.36) put(b.col, b.row, 'O', hue);
    else put(b.col, b.row, 'o', hue + '2');
  });

  // 눈송이: 빈 칸에만 그린다(트리 위로 겹치지 않는다)
  for (let i = 0; i < FLAKES; i++) {
    const speed = 1.1 + hash(i, 11) * 1.5; // 초당 행 수
    const y = (hash(i, 21) * ROWS + t * speed) % (ROWS - 2);
    const x = hash(i, 31) * COLS + Math.sin(t * 0.5 + i * 1.7) * 1.6;
    const col = ((Math.round(x) % COLS) + COLS) % COLS;
    const row = Math.floor(y);
    // 트리에 붙어 보이지 않게, 양옆 칸까지 비어 있을 때만 그린다.
    if (ch[row][col] !== ' ' || ch[row][col - 1] > ' ' || ch[row][col + 1] > ' ') continue;
    put(col, row, i % 5 === 0 ? '*' : i % 2 === 0 ? '·' : '.', i % 5 === 0 ? 'w' : 's');
  }

  let html = '';
  for (let r = 0; r < ROWS; r++) {
    let run = '';
    let runCls = '';
    for (let c = 0; c <= COLS; c++) {
      const k = c < COLS ? cls[r][c] : '\0';
      if (k !== runCls) {
        if (run) html += runCls ? `<i class="${runCls}">${run}</i>` : run;
        run = '';
        runCls = k;
      }
      if (c < COLS) run += ch[r][c];
    }
    if (r < ROWS - 1) html += '\n';
  }
  return html;
}
