/**
 * 홈 히어로의 ASCII 아트. 빌드 때 첫 프레임을 HTML에 넣고, 브라우저에서 같은 함수로 천천히 움직인다.
 *
 * attention: causal attention 행렬(아래 삼각형). 대각선과 첫 열(attention sink)이 진하고,
 *            주의가 쏠리는 띠가 천천히 이동한다.
 * batch:     continuous batching. 줄마다 요청 하나가 토큰을 생성하고, 끝나면 새 요청이 들어온다.
 * wordmark:  이니셜 JB를 밝기 문자로 채우고, 밝기 물결이 천천히 지나간다.
 */
export type AsciiVariant = 'attention' | 'batch' | 'wordmark';

const RAMP = ' .:-=+*#%@';
const shade = (v: number) => RAMP[Math.max(0, Math.min(RAMP.length - 1, Math.round(v * (RAMP.length - 1))))];

function attention(t: number) {
  const N = 22;
  const lines: string[] = [];
  const focus = (Math.sin(t * 0.00045) * 0.5 + 0.5) * 0.7; // 0..0.7, 띠의 상대 위치
  for (let i = 0; i < N; i++) {
    let line = '';
    for (let j = 0; j < N; j++) {
      if (j > i) {
        line += '  ';
        continue;
      }
      const rel = i === 0 ? 0 : j / i; // 0 = 첫 토큰, 1 = 자기 자신
      const diag = j === i ? 0.95 : 0;
      const sink = j === 0 ? 0.75 : 0;
      const band = Math.exp(-((rel - focus) ** 2) / 0.012) * 0.7;
      const local = Math.exp(-((i - j) ** 2) / 3) * 0.45;
      const ripple = (Math.sin(i * 0.9 + j * 0.6 - t * 0.0012) * 0.5 + 0.5) * 0.3;
      const base = 0.3 + ripple; // 아래 삼각형 전체를 옅게 채운다
      const v = Math.max(diag, sink, band + ripple, local, base);
      line += shade(Math.min(1, v)) + ' '; // 셀 하나를 두 글자 폭으로 써서 정사각형에 가깝게
    }
    lines.push(line.replace(/\s+$/, ''));
  }
  return lines.join('\n');
}

function batch(t: number) {
  const ROWS = 14;
  const COLS = 34;
  const lines: string[] = [];
  for (let r = 0; r < ROWS; r++) {
    // 요청마다 길이와 속도가 다르다.
    const len = 12 + ((r * 7) % 21);
    const speed = 0.004 + ((r * 5) % 7) * 0.0012;
    const cycle = len + 6; // 끝난 뒤 잠깐 비어 있다가 새 요청
    const pos = (t * speed + r * 3.7) % cycle;
    let line = `r${String(r).padStart(2, '0')} `;
    for (let c = 0; c < COLS; c++) {
      if (c >= len || c > pos) line += ' ';
      else {
        const age = pos - c; // 방금 나온 토큰일수록 진하다
        line += age < 1 ? '@' : age < 3 ? '#' : age < 6 ? '+' : '-';
      }
    }
    lines.push(line.replace(/\s+$/, ''));
    if (r < ROWS - 1) lines.push('');
  }
  return lines.join('\n');
}

const GLYPH: Record<string, string[]> = {
  J: ['  ####', '    ##', '    ##', '    ##', '##  ##', '##  ##', ' #### '],
  B: ['##### ', '##  ##', '##  ##', '##### ', '##  ##', '##  ##', '##### '],
};

function wordmark(t: number) {
  const SX = 3; // 가로 배율
  const SY = 3; // 세로 배율
  const rows = 7 * SY;
  const lines: string[] = [];
  for (let y = 0; y < rows; y++) {
    let line = '';
    for (const ch of ['J', 'B']) {
      const src = GLYPH[ch][Math.floor(y / SY)];
      for (let x = 0; x < src.length * SX; x++) {
        const on = src[Math.floor(x / SX)] === '#';
        const gx = line.length;
        const wave = Math.sin(gx * 0.18 + y * 0.25 - t * 0.0016) * 0.5 + 0.5;
        line += on ? shade(0.35 + wave * 0.65) : ' ';
      }
      line += '   ';
    }
    lines.push(line.replace(/\s+$/, ''));
  }
  return lines.join('\n');
}

export function asciiFrame(variant: AsciiVariant, t: number) {
  if (variant === 'batch') return batch(t);
  if (variant === 'wordmark') return wordmark(t);
  return attention(t);
}
