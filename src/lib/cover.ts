/**
 * 자동 커버 패턴. 글 slug의 해시로 16×10 셀 attention 히트맵을 만든다.
 * 같은 slug는 항상 같은 그림이 나온다. 홈 썸네일(Cover.astro), OG 이미지, 책 대체 표지가 함께 쓴다.
 */
export const COVER_COLS = 16;
export const COVER_ROWS = 10;

/** FNV-1a 32비트 해시 */
export function hashString(s: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** mulberry32: 시드가 같으면 같은 수열을 내는 난수 */
function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * 0..4 단계의 셀 값을 행 우선으로 반환한다.
 * attention 지도처럼 보이게 비스듬한 띠 하나, 뭉친 점 두세 개, 세로 줄 하나, 옅은 잡음을 섞는다.
 */
export function coverCells(slug: string, cols = COVER_COLS, rows = COVER_ROWS): number[] {
  const rand = rng(hashString(slug));
  const slope = (0.35 + rand() * 0.75) * (rand() < 0.5 ? 1 : -1);
  const offset = rand() * rows;
  const width = 0.9 + rand() * 1.1;
  const spots = Array.from({ length: 2 + Math.floor(rand() * 2) }, () => ({
    x: rand() * cols,
    y: rand() * rows,
    r: 1.2 + rand() * 1.8,
    w: 0.5 + rand() * 0.5,
  }));
  const sink = Math.floor(rand() * cols);
  const cells: number[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const line = slope > 0 ? offset + (x - cols / 2) * slope : offset + (cols / 2 - x) * -slope;
      const band = Math.exp(-((y - (((line % rows) + rows) % rows)) ** 2) / width) * 0.85;
      let v = band;
      for (const s of spots) v = Math.max(v, Math.exp(-((x - s.x) ** 2 + (y - s.y) ** 2) / s.r) * s.w);
      if (x === sink) v = Math.max(v, 0.3 + rand() * 0.25);
      v += rand() * 0.22;
      cells.push(Math.max(0, Math.min(4, Math.floor(v * 4.2))));
    }
  }
  return cells;
}

/** 단계별 불투명도 */
export const COVER_ALPHA = [0.05, 0.16, 0.34, 0.6, 0.92];

/**
 * 패턴을 SVG 문자열로 만든다(OG 이미지용). 셀은 1×1 단위이고 사이에 좁은 틈을 둔다.
 */
export function coverSvg(
  slug: string,
  opts: { cols?: number; rows?: number; color?: string; background?: string; cell?: number } = {},
) {
  const { cols = COVER_COLS, rows = COVER_ROWS, color = '#9b1c1c', background = '#f6efec', cell = 1 } = opts;
  const cells = coverCells(slug, cols, rows);
  const gap = cell * 0.09;
  let rects = '';
  cells.forEach((level, i) => {
    const x = (i % cols) * cell + gap / 2;
    const y = Math.floor(i / cols) * cell + gap / 2;
    rects += `<rect x="${x}" y="${y}" width="${cell - gap}" height="${cell - gap}" rx="${cell * 0.08}" fill="${color}" fill-opacity="${COVER_ALPHA[level]}"/>`;
  });
  const w = cols * cell;
  const h = rows * cell;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${background}"/>${rects}</svg>`;
}
