/**
 * 홈 히어로의 겨울 변형: 회전하는 3D ASCII 트리.
 * 방문자 브라우저 날짜가 11월 15일~1월 6일이면 텐서 대신 보인다. 모두 아래 수식으로 그린다(라이브러리 없음).
 *
 * 모델: 세 단의 원뿔대(가지) + 원기둥(줄기) + 바닥의 눈. 표면을 촘촘한 점으로 뽑아 둔다.
 * 그리기: 점을 y축으로 돌리고, 위에서 조금 내려다보게 기울이고, 원근 투영한다.
 *        z-buffer로 가장 가까운 점만 남기고, 법선과 빛의 방향으로 밝기를 정해 글자로 바꾼다.
 * 장식:  전구와 가랜드는 표면에 붙은 점이라 트리와 함께 돌고, 뒤로 가면 z-buffer에 가려진다.
 */
import { COLS, ROWS, CHAR_W, hash, normalize, toHtml } from './ascii-grid';

const RAMP = '.,:;~=+*x#%@';
const SUBROWS = ROWS * 2; // 글자 한 칸을 세로로 둘로 나눠 그린 뒤 합친다(윤곽이 매끈해진다)
const SY = 11.2; // 세로 배율: 모델 단위 1 = 글자 줄 수
const SX = SY / CHAR_W; // 가로 배율: 글자 칸 수
const CX = COLS / 2;
const CY = 13.6; // 모델 원점이 놓이는 행
const CAM = 7; // 카메라까지의 거리(원근의 세기)
// 빛의 방향(화면 좌표: x 오른쪽, y 위, z 안쪽). 왼쪽 위 앞에서 비춘다.
const LIGHT = normalize([-0.56, 0.52, -0.64]);

/** 기본 기울기(위에서 내려다보는 각)와 기본 회전 속도(rad/s, 약 20초에 한 바퀴) */
export const TREE_PITCH = 0.34;
export const TREE_SPIN = (Math.PI * 2) / 20;

// 가지 단: [위 y, 아래 y, 위 반지름, 아래 반지름, 가지 갈래 수]
const TIERS = [
  [1.0, 0.3, 0.0, 0.46, 6],
  [0.56, -0.18, 0.0, 0.72, 7],
  [0.12, -0.62, 0.0, 0.94, 8],
] as const;
const TRUNK = { r: 0.1, top: -0.6, bottom: -0.98 };

/** 단 i의 표면 위 한 점. f: 0(위)~1(아래), th: 둘레 각. 가지 갈래만큼 반지름이 물결친다. */
function surface(i: number, f: number, th: number, out = 1) {
  const [yTop, yBot, rTop, rBot, lobes] = TIERS[i];
  const base = rTop + (rBot - rTop) * f;
  const amp = 0.04 + 0.15 * f; // 아래로 갈수록 갈래가 뚜렷하다
  const wave = Math.cos(lobes * th + i * 1.7);
  const r = base * (1 + amp * wave) * out;
  // 법선: 원뿔의 바깥·위 방향에 갈래의 기울기를 더한다.
  const slope = (rBot - rTop) / (yTop - yBot);
  const dr = -base * amp * lobes * Math.sin(lobes * th + i * 1.7); // dr/dθ
  const k = base > 1e-3 ? dr / (base * (1 + amp * wave)) : 0;
  const c = Math.cos(th);
  const s = Math.sin(th);
  const n = normalize([c + s * k, slope, s - c * k]);
  return { x: r * c, y: yTop + (yBot - yTop) * f, z: r * s, nx: n[0], ny: n[1], nz: n[2] };
}

// ---- 모델의 점들: 한 번만 만든다 ----
// 점 하나 = [x, y, z, nx, ny, nz, 밝기 배율]
const STRIDE = 7;
let mesh: Float32Array | null = null;

function build(): Float32Array {
  const pts: number[] = [];
  TIERS.forEach(([yTop, yBot, , rBot], i) => {
    const rings = Math.round((yTop - yBot) * 62);
    const around = Math.round(rBot * 250);
    for (let a = 0; a <= rings; a++) {
      const f = a / rings;
      for (let b = 0; b < around; b++) {
        const p = surface(i, f, (b / around) * Math.PI * 2);
        // 위 단의 치맛자락 바로 아래는 그늘이 진다 → 단과 단 사이가 갈라져 보인다.
        let shade = 1;
        if (i > 0) {
          const under = TIERS[i - 1][1] - p.y; // 위 단의 아래 끝보다 얼마나 아래인가
          if (under < 0.3) shade = 0.08 + 0.92 * Math.max(0, under / 0.3) ** 1.6;
        }
        // 치맛자락 끝은 조금 밝게, 잎의 결은 표면에 붙은 잡음으로
        shade *= 0.82 + 0.18 * f + (f > 0.86 ? 0.14 : 0) + (hash(a * 31 + i, b) - 0.5) * 0.12;
        pts.push(p.x, p.y, p.z, p.nx, p.ny, p.nz, shade);
      }
    }
  });
  // 줄기
  for (let a = 0; a <= 22; a++) {
    for (let b = 0; b < 44; b++) {
      const th = (b / 44) * Math.PI * 2;
      const y = TRUNK.top + ((TRUNK.bottom - TRUNK.top) * a) / 22;
      pts.push(TRUNK.r * Math.cos(th), y, TRUNK.r * Math.sin(th), Math.cos(th), 0, Math.sin(th), 0.7);
    }
  }
  return new Float32Array(pts);
}

// 전구: 단마다 황금각으로 둘러 가며 놓는다. [단, f, 각, 금색인가]
const BULBS: [number, number, number, boolean][] = [];
[5, 8, 11].forEach((count, i) => {
  for (let b = 0; b < count; b++) {
    const f = 0.34 + 0.6 * hash(i * 13 + 5, b * 7 + 1);
    BULBS.push([i, f, b * 2.39996 + i * 0.9, BULBS.length % 2 === 1]);
  }
});
// 바닥에 쌓인 눈: 줄기 둘레의 낮은 원판에 드문드문
const SNOW: [number, number, number][] = [];
for (let b = 0; b < 150; b++) {
  const r = 0.16 + 0.86 * Math.sqrt(hash(b, 41));
  const th = hash(b, 43) * Math.PI * 2;
  SNOW.push([r * Math.cos(th), TRUNK.bottom, r * Math.sin(th)]);
}

/** 시간에 따라 부드럽게 변하는 0..1 값(값 잡음) */
function flicker(seed: number, t: number) {
  const k = Math.floor(t);
  const f = t - k;
  const a = hash(seed, k);
  const b = hash(seed, k + 1);
  return a + (b - a) * f * f * (3 - 2 * f);
}

// 프레임마다 다시 쓰는 버퍼
const zbuf = new Float32Array(COLS * SUBROWS);
const lbuf = new Float32Array(COLS * SUBROWS);

/**
 * 한 프레임을 HTML 문자열로 만든다.
 * @param yaw   세로축 회전(rad)
 * @param pitch 내려다보는 각(rad)
 * @param t     초 단위 시간(전구와 별의 반짝임)
 * @param boost 0..1. 마우스를 올렸을 때 전구를 조금 더 밝게 한다.
 */
export function treeFrame(yaw: number, pitch: number, t: number, boost = 0): string {
  mesh ??= build();
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  zbuf.fill(Infinity);

  /** 모델 좌표 → [열(실수), 반 줄 단위 행(실수), 깊이] */
  const project = (x: number, y: number, z: number): [number, number, number] => {
    const rx = x * cy + z * sy;
    const rz = -x * sy + z * cy;
    const vy = y * cp + rz * sp; // 가까운 쪽(rz<0)이 화면 아래로 내려간다 = 위에서 본다
    const vz = -y * sp + rz * cp;
    const w = CAM / (CAM + vz);
    return [CX + rx * SX * w, (CY - vy * SY * w) * 2, vz];
  };

  // 1) 표면: z-buffer에 가장 가까운 점의 밝기를 남긴다.
  const m = mesh;
  for (let p = 0; p < m.length; p += STRIDE) {
    // 법선을 같은 방식으로 돌린다.
    const nrx = m[p + 3] * cy + m[p + 5] * sy;
    const nrz = -m[p + 3] * sy + m[p + 5] * cy;
    const nvy = m[p + 4] * cp + nrz * sp;
    const nvz = -m[p + 4] * sp + nrz * cp;
    if (nvz > 0.35) continue; // 뒤를 향한 면
    const [sx, sy2, vz] = project(m[p], m[p + 1], m[p + 2]);
    const col = Math.floor(sx);
    const sub = Math.floor(sy2);
    if (col < 0 || col >= COLS || sub < 0 || sub >= SUBROWS) continue;
    const i = sub * COLS + col;
    if (vz >= zbuf[i]) continue;
    zbuf[i] = vz;
    const diffuse = Math.max(0, nrx * LIGHT[0] + nvy * LIGHT[1] + nvz * LIGHT[2]);
    lbuf[i] = Math.min(1, (0.1 + 0.9 * diffuse) * m[p + 6]);
  }

  // 2) 글자로 바꾼다. 반 줄 두 개를 합친다. 한쪽만 맞은 칸은 옅어진다.
  const ch: string[] = new Array(COLS * ROWS).fill(' ');
  const cls: string[] = new Array(COLS * ROWS).fill('');
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const a = row * 2 * COLS + col;
      const b = a + COLS;
      const ha = zbuf[a] !== Infinity;
      const hb = zbuf[b] !== Infinity;
      if (!ha && !hb) continue;
      const v = ((ha ? lbuf[a] : 0) + (hb ? lbuf[b] : 0)) / 2;
      const i = row * COLS + col;
      ch[i] = RAMP[Math.min(RAMP.length - 1, Math.floor(v * RAMP.length))];
      cls[i] = v > 0.56 ? 'h' : v > 0.27 ? 'm' : 'd';
    }
  }

  /** 표면에 붙은 점이 앞에서 보이면 그 칸의 번호를, 가려졌으면 -1을 반환한다. */
  const visible = (x: number, y: number, z: number) => {
    const [sx, sy2, vz] = project(x, y, z);
    const col = Math.floor(sx);
    const sub = Math.floor(sy2);
    if (col < 0 || col >= COLS || sub < 0 || sub >= SUBROWS) return -1;
    return vz <= zbuf[sub * COLS + col] + 0.05 ? (sub >> 1) * COLS + col : -1;
  };

  // 3) 바닥의 눈: 트리와 함께 돈다. 빈 칸에만 찍는다.
  SNOW.forEach(([x, y, z], k) => {
    const [sx, sy2] = project(x, y, z);
    const col = Math.floor(sx);
    const row = Math.floor(sy2 / 2);
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return;
    const i = row * COLS + col;
    if (ch[i] !== ' ') return;
    ch[i] = k % 3 === 0 ? ':' : '.';
    cls[i] = 's';
  });

  // 4) 가랜드: 단마다 표면을 따라 비스듬히 감긴 줄
  TIERS.forEach((_, tier) => {
    for (let k = 0; k < 90; k++) {
      const u = k / 90;
      const p = surface(tier, 0.42 + 0.5 * u, u * Math.PI * 1.7 + tier * 2.1, 1.02);
      const i = visible(p.x, p.y, p.z);
      if (i < 0) continue;
      ch[i] = '~';
      cls[i] = 'w';
    }
  });

  // 5) 전구: 무작위로 은은하게 깜빡인다.
  BULBS.forEach(([tier, f, th, gold], k) => {
    const p = surface(tier, f, th, 1.05);
    const i = visible(p.x, p.y, p.z);
    if (i < 0) return;
    const v = flicker(k * 17 + 1, t * 0.9 + k * 0.37) + boost * 0.3;
    const hue = gold ? 'g' : 'l';
    ch[i] = v > 0.6 ? '@' : v > 0.34 ? 'O' : 'o';
    cls[i] = v > 0.34 ? hue : hue + '2';
  });

  // 6) 꼭대기 별: 회전과 무관하게 정면을 보고 천천히 반짝인다.
  const [ax, ay] = project(0, TIERS[0][0], 0);
  const sc = Math.floor(ax);
  const sr = Math.floor(ay / 2) - 1;
  const put = (col: number, row: number, c: string, k: string) => {
    if (row < 0 || row >= ROWS || col < 0 || col >= COLS) return;
    ch[row * COLS + col] = c;
    cls[row * COLS + col] = k;
  };
  const glow = Math.sin(t * 1.3) * 0.5 + 0.5;
  put(sc, sr, glow > 0.3 ? '@' : '*', 'g');
  put(sc - 1, sr, glow > 0.55 ? '=' : '-', glow > 0.25 ? 'g' : 'g2');
  put(sc + 1, sr, glow > 0.55 ? '=' : '-', glow > 0.25 ? 'g' : 'g2');
  if (glow > 0.7) {
    put(sc - 2, sr, '-', 'g2');
    put(sc + 2, sr, '-', 'g2');
  }
  put(sc, sr - 1, glow > 0.6 ? '|' : glow > 0.25 ? "'" : '.', glow > 0.6 ? 'g' : 'g2');
  put(sc, sr + 1, glow > 0.6 ? '|' : "'", glow > 0.6 ? 'g' : 'g2');
  if (glow > 0.85) put(sc, sr - 2, '.', 'g2');

  return toHtml(ch, cls);
}
