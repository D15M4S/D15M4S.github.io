/**
 * 홈 히어로의 ASCII 아트: 회전하는 3차 텐서(4×4×4 큐브 격자).
 * 빌드 때 첫 프레임을 HTML에 넣고, 브라우저에서 같은 함수로 움직인다(라이브러리 없음).
 *
 * 그리는 방법: 글자 칸마다 화면에 수직인 광선을 쏜다(정사영). 광선을 격자 좌표계로 돌린 뒤
 * 64개 큐브와의 교차를 slab 방식으로 구하고, 가장 가까운 면의 법선으로 밝기를 정한다.
 * forward pass는 x축 방향 층이 차례로 밝아지는 것으로 표현한다.
 */
export const COLS = 48;
export const ROWS = 28;

const N = 4; // 한 축의 큐브 수
const PITCH = 4.5; // 큐브 중심 사이 거리 (단위: 글자 한 줄 높이)
const HALF = PITCH * 0.34; // 큐브 반변
const REACH = PITCH * 1.5 + HALF; // 격자 중심에서 가장 바깥 면까지
const CHAR_W = 0.55; // 모노 글자의 폭/높이 비
const RAMP = '.:-=+*#%@';
// 면을 향한 빛의 방향(화면 좌표: x 오른쪽, y 아래, z 안쪽). 왼쪽 위 앞에서 비춘다.
const LIGHT = normalize([-0.45, -0.78, -0.44]);
const SUB = [-0.25, 0.25]; // 글자가 세로로 길어서 세로 방향으로 두 번 표본을 뽑는다

/** 기본 자세(등각 투영에 가까운 기울기)와 기본 회전 속도(rad/s) */
export const BASE_PITCH = 0.6;
export const BASE_SPIN = 0.32;
/** phase의 한 주기. 층 4개를 지난 뒤 잠깐 쉰다. */
export const PHASE_PERIOD = N + 1.4;

type V3 = [number, number, number];

function normalize(v: V3): V3 {
  const l = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / l, v[1] / l, v[2] / l];
}

/**
 * 한 프레임을 HTML 문자열로 만든다.
 * @param yaw   세로축 회전(rad)
 * @param pitch 가로축 기울기(rad)
 * @param phase forward pass 위치. 0..N-1이 각 층, 범위 밖이면 모두 어둡다.
 */
export function tensorFrame(yaw: number, pitch: number, phase: number): string {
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
  // 축마다 보이는 면은 하나뿐이다. 그 면의 밝기를 미리 구한다.
  const face: number[] = [0, 1, 2].map((a) => {
    const s = d[a] > 0 ? -1 : 1; // 광선을 마주 보는 면의 법선 부호
    const nv = s * (R[0][a] * LIGHT[0] + R[1][a] * LIGHT[1] + R[2][a] * LIGHT[2]);
    return 0.16 + 0.84 * Math.max(0, nv);
  });
  const inv: V3 = [1 / (d[0] || 1e-9), 1 / (d[1] || 1e-9), 1 / (d[2] || 1e-9)];
  // 층별 활성도 (x축 방향)
  const act: number[] = [];
  for (let i = 0; i < N; i++) act.push(Math.exp(-((i - phase) ** 2) / 0.42));

  const mid = (N - 1) / 2;
  let html = '';
  let run = '';
  let runCls = '';
  const flush = () => {
    if (run) html += runCls ? `<i class="${runCls}">${run}</i>` : run;
    run = '';
  };

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const vx = (col - COLS / 2 + 0.5) * CHAR_W;
      let sum = 0;
      let hits = 0;
      let lit = 0; // 밝아진 층에 속한 정도
      for (const dy of SUB) {
        const vy = row - ROWS / 2 + 0.5 + dy;
        // 광선 시작점(화면 앞 z=-40)을 격자 좌표로: o = R^T · (vx, vy, -40)
        const ox = R[0][0] * vx + R[1][0] * vy - R[2][0] * 40;
        const oy = R[0][1] * vx + R[1][1] * vy - R[2][1] * 40;
        const oz = R[0][2] * vx + R[1][2] * vy - R[2][2] * 40;
        let best = Infinity;
        let v = 0;
        let a = 0;
        for (let i = 0; i < N; i++) {
          const bx = (i - mid) * PITCH;
          const tx1 = (bx - HALF - ox) * inv[0];
          const tx2 = (bx + HALF - ox) * inv[0];
          const txn = Math.min(tx1, tx2);
          const txf = Math.max(tx1, tx2);
          if (txn > best) continue;
          for (let j = 0; j < N; j++) {
            const by = (j - mid) * PITCH;
            const ty1 = (by - HALF - oy) * inv[1];
            const ty2 = (by + HALF - oy) * inv[1];
            const tyn = Math.min(ty1, ty2);
            const tyf = Math.max(ty1, ty2);
            const n2 = Math.max(txn, tyn);
            const f2 = Math.min(txf, tyf);
            if (n2 > f2 || n2 > best) continue;
            for (let k = 0; k < N; k++) {
              const bz = (k - mid) * PITCH;
              const tz1 = (bz - HALF - oz) * inv[2];
              const tz2 = (bz + HALF - oz) * inv[2];
              const tzn = Math.min(tz1, tz2);
              const tzf = Math.max(tz1, tz2);
              const near = Math.max(n2, tzn);
              if (near > Math.min(f2, tzf) || near >= best) continue;
              best = near;
              const axis = near === txn ? 0 : near === tyn ? 1 : 2;
              v = face[axis];
              a = act[i];
            }
          }
        }
        if (best === Infinity) continue;
        // 멀리 있는 큐브는 조금 어둡게 해서 앞뒤를 구분한다.
        const depth = Math.max(0, Math.min(1, (best - 40 + REACH * 1.5) / (REACH * 3)));
        sum += Math.min(1, v * (1 - 0.3 * depth) + 0.3 * a);
        lit = Math.max(lit, a);
        hits++;
      }
      let ch = ' ';
      let cls = '';
      if (hits > 0) {
        // 표본 하나만 맞은 칸(큐브 가장자리)은 옅게 나온다.
        const v = sum / SUB.length;
        ch = RAMP[Math.min(RAMP.length - 1, Math.floor(v * RAMP.length))];
        // 색: 지금 밝아진 층은 강조색, 나머지는 면의 밝기에 따라 회색 두 단계
        cls = lit > 0.45 ? 'a' : sum / hits >= 0.42 ? 'm' : 'd';
      }
      if (cls !== runCls) {
        flush();
        runCls = cls;
      }
      run += ch;
    }
    flush();
    runCls = '';
    if (row < ROWS - 1) html += '\n';
  }
  return html;
}
