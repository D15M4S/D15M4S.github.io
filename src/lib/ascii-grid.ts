/**
 * 홈 히어로 ASCII 아트(tensor, tree)가 함께 쓰는 글자 격자.
 * 48열×28행, 8px 모노, line-height 1.0 → 실제 크기 약 211×224px.
 */
export const COLS = 48;
export const ROWS = 28;
/** 모노 글자의 폭/높이 비 */
export const CHAR_W = 0.55;

export type V3 = [number, number, number];

export function normalize(v: V3): V3 {
  const l = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / l, v[1] / l, v[2] / l];
}

/** 정수 좌표 해시 → 0..1. 항상 같은 값을 낸다. */
export function hash(x: number, y: number) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * 글자 격자를 HTML 문자열로 만든다. 같은 색 클래스가 이어지는 구간을 <i> 하나로 묶는다.
 * @param ch  칸마다 글자 하나 (행 우선, COLS×ROWS)
 * @param cls 칸마다 색 클래스. 빈 문자열이면 감싸지 않는다.
 */
export function toHtml(ch: string[], cls: string[]): string {
  let html = '';
  for (let r = 0; r < ROWS; r++) {
    let run = '';
    let runCls = '';
    for (let c = 0; c < COLS; c++) {
      const i = r * COLS + c;
      if (cls[i] !== runCls) {
        if (run) html += runCls ? `<i class="${runCls}">${run}</i>` : run;
        run = '';
        runCls = cls[i];
      }
      run += ch[i];
    }
    if (run) html += runCls ? `<i class="${runCls}">${run}</i>` : run;
    if (r < ROWS - 1) html += '\n';
  }
  return html;
}
