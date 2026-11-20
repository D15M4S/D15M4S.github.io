/**
 * 홈 히어로의 ASCII 아트: 회전하는 3차 텐서(큐브 격자). 시즌 밖의 기본 그림이다.
 * 빌드 때 첫 프레임을 HTML에 넣고, 브라우저에서 같은 함수로 움직인다(라이브러리 없음).
 *
 * 그리는 방법: 글자 칸마다 화면에 수직인 광선을 쏜다(정사영). 광선을 격자 좌표계로 돌린 뒤
 * 큐브와의 교차를 slab 방식으로 구한다. 맞은 면의 법선으로 밝기를 정하고,
 * 면의 가장자리에 맞으면 모서리 글자(| - / \ +)를 써서 큐브의 윤곽을 그린다.
 * forward pass는 x축 방향 층이 차례로 밝아지는 것으로 표현한다.
 */
import { COLS, ROWS, CHAR_W, normalize, toHtml, type V3 } from './ascii-grid';

export interface TensorOptions {
  /** 한 축의 큐브 수 */
  n: number;
  /** 큐브 모서리를 선 글자로 그린다 */
  wire: boolean;
}
/** 기본 모양: 3×3×3 + 모서리 선. 4×4×4보다 큐브 하나가 커서 격자가 또렷하게 읽힌다. */
export const TENSOR: TensorOptions = { n: 3, wire: true };

const SPAN = 15.6; // 격자 한 변의 길이 (단위: 글자 한 줄 높이)
const FILL = 0.66; // 큐브 한 변 / 큐브 간격
const RAMP = '.:-=+*#%@';
const FACE_RAMP = '.:-=+*'; // wire일 때 면은 옅은 글자만 써서 모서리가 도드라지게 한다
// 면을 향한 빛의 방향(화면 좌표: x 오른쪽, y 아래, z 안쪽). 왼쪽 위 앞에서 비춘다.
const LIGHT = normalize([-0.45, -0.78, -0.44]);
const SUB = [-0.25, 0.25]; // 글자가 세로로 길어서 세로 방향으로 두 번 표본을 뽑는다

/** 기본 자세(등각 투영에 가까운 기울기)와 기본 회전 속도(rad/s) */
export const BASE_PITCH = 0.6;
export const BASE_SPIN = 0.32;
/** phase의 한 주기. 모든 층을 지난 뒤 잠깐 쉰다. */
export const phasePeriod = (opt: TensorOptions = TENSOR) => opt.n + 1.4;

/**
 * 한 프레임을 HTML 문자열로 만든다.
 * @param yaw   세로축 회전(rad)
 * @param pitch 가로축 기울기(rad)
 * @param phase forward pass 위치. 0..n-1이 각 층, 범위 밖이면 모두 어둡다.
 */
export function tensorFrame(yaw: number, pitch: number, phase: number, opt: TensorOptions = TENSOR): string {
  const N = opt.n;
  const PITCH = SPAN / (N - 1 + FILL); // 큐브 중심 사이 거리
  const HALF = (PITCH * FILL) / 2; // 큐브 반변
  const REACH = SPAN / 2;
  const EDGE = Math.min(0.34, 0.58 / HALF); // 모서리 선의 굵기(반변 대비). 화면에서 글자 한 칸쯤 된다.

  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  // R = Rx(pitch) · Ry(yaw): 격자 좌표 → 화면 좌표. 행이 화면 축이다.
  const R: V3[] = [
    [cy, 0, sy],
    [sp * sy, cp, -sp * cy],
    [-cp * sy, sp, cp * cy],
  ];
  // 격자 좌표계에서 본 광선 방향 = R^T · (0,0,1) = R의 셋째 행
  const d = R[2];
  const inv: V3 = [1 / (d[0] || 1e-9), 1 / (d[1] || 1e-9), 1 / (d[2] || 1e-9)];
  // 축마다 보이는 면은 하나뿐이다. 그 면의 밝기를 미리 구한다.
  const face = [0, 1, 2].map((a) => {
    const s = d[a] > 0 ? -1 : 1; // 광선을 마주 보는 면의 법선 부호
    const nv = s * (R[0][a] * LIGHT[0] + R[1][a] * LIGHT[1] + R[2][a] * LIGHT[2]);
    return 0.16 + 0.84 * Math.max(0, nv);
  });
  // 격자 축 방향의 모서리가 화면에서 어느 쪽으로 기우는지에 따라 선 글자를 고른다.
  const edgeChar = [0, 1, 2].map((a) => {
    const dx = R[0][a] / CHAR_W; // 글자 칸 단위
    const dy = R[1][a];
    if (Math.abs(dy) > Math.abs(dx) * 2.2) return '|';
    if (Math.abs(dx) > Math.abs(dy) * 2.6) return '-';
    return dx * dy > 0 ? '\\' : '/';
  });
  // 층별 활성도 (x축 방향)
  const act: number[] = [];
  for (let i = 0; i < N; i++) act.push(Math.exp(-((i - phase) ** 2) / 0.42));

  const mid = (N - 1) / 2;
  const ch: string[] = new Array(COLS * ROWS).fill(' ');
  const cls: string[] = new Array(COLS * ROWS).fill('');

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const vx = (col - COLS / 2 + 0.5) * CHAR_W;
      let sum = 0;
      let hits = 0;
      let lit = 0; // 밝아진 층에 속한 정도
      let edge = ''; // 모서리에 맞았으면 그 선 글자
      for (const dy of SUB) {
        const vy = row - ROWS / 2 + 0.5 + dy;
        // 광선 시작점(화면 앞 z=-40)을 격자 좌표로: o = R^T · (vx, vy, -40)
        const o: V3 = [
          R[0][0] * vx + R[1][0] * vy - R[2][0] * 40,
          R[0][1] * vx + R[1][1] * vy - R[2][1] * 40,
          R[0][2] * vx + R[1][2] * vy - R[2][2] * 40,
        ];
        let best = Infinity;
        let axis = 0;
        let bi = 0;
        let bj = 0;
        let bk = 0;
        for (let i = 0; i < N; i++) {
          const bx = (i - mid) * PITCH;
          const tx1 = (bx - HALF - o[0]) * inv[0];
          const tx2 = (bx + HALF - o[0]) * inv[0];
          const txn = Math.min(tx1, tx2);
          const txf = Math.max(tx1, tx2);
          if (txn > best) continue;
          for (let j = 0; j < N; j++) {
            const by = (j - mid) * PITCH;
            const ty1 = (by - HALF - o[1]) * inv[1];
            const ty2 = (by + HALF - o[1]) * inv[1];
            const tyn = Math.min(ty1, ty2);
            const n2 = Math.max(txn, tyn);
            const f2 = Math.min(txf, Math.max(ty1, ty2));
            if (n2 > f2 || n2 > best) continue;
            for (let k = 0; k < N; k++) {
              const bz = (k - mid) * PITCH;
              const tz1 = (bz - HALF - o[2]) * inv[2];
              const tz2 = (bz + HALF - o[2]) * inv[2];
              const tzn = Math.min(tz1, tz2);
              const near = Math.max(n2, tzn);
              if (near > Math.min(f2, Math.max(tz1, tz2)) || near >= best) continue;
              best = near;
              axis = near === txn ? 0 : near === tyn ? 1 : 2;
              bi = i;
              bj = j;
              bk = k;
            }
          }
        }
        if (best === Infinity) continue;
        // 멀리 있는 큐브는 조금 어둡게 해서 앞뒤를 구분한다.
        const depth = Math.max(0, Math.min(1, (best - 40 + REACH * 1.5) / (REACH * 3)));
        const a = act[bi];
        sum += Math.min(1, face[axis] * (1 - 0.3 * depth) + 0.3 * a);
        lit = Math.max(lit, a);
        hits++;
        if (opt.wire) {
          // 맞은 점이 면의 어느 가장자리에 가까운지 본다(면 위의 두 좌표, -1..1).
          const center = [(bi - mid) * PITCH, (bj - mid) * PITCH, (bk - mid) * PITCH];
          const a1 = (axis + 1) % 3;
          const a2 = (axis + 2) % 3;
          const u = Math.abs(o[a1] + d[a1] * best - center[a1]) / HALF;
          const v = Math.abs(o[a2] + d[a2] * best - center[a2]) / HALF;
          const nearU = u > 1 - EDGE; // a2 방향으로 뻗은 모서리
          const nearV = v > 1 - EDGE; // a1 방향으로 뻗은 모서리
          if (nearU && nearV) edge = '+';
          else if (nearU && edge !== '+') edge = edgeChar[a2];
          else if (nearV && edge !== '+') edge = edgeChar[a1];
        }
      }
      if (hits === 0) continue;
      const i = row * COLS + col;
      const v = sum / SUB.length; // 표본 하나만 맞은 칸(큐브 가장자리)은 옅게 나온다
      const tone = sum / hits;
      if (opt.wire) {
        // 모서리는 선 글자로 진하게, 면은 옅은 글자로 채운다.
        ch[i] = edge || FACE_RAMP[Math.min(FACE_RAMP.length - 1, Math.floor(v * FACE_RAMP.length))];
        cls[i] = lit > 0.45 ? (edge ? 'a' : 'a2') : edge ? 'm' : 'd';
      } else {
        ch[i] = RAMP[Math.min(RAMP.length - 1, Math.floor(v * RAMP.length))];
        // 색: 지금 밝아진 층은 가장 진하고 굵은 글자, 나머지는 면의 밝기에 따라 회색 두 단계
        cls[i] = lit > 0.45 ? 'a' : tone >= 0.42 ? 'm' : 'd';
      }
    }
  }
  return toHtml(ch, cls);
}
