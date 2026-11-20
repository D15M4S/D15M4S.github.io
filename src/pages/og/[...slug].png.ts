// 빌드 때 OG 이미지(1200×630 PNG)를 만든다: /og/default.png, /og/posts/<slug>.png, /og/study/<slug>.png
import type { APIRoute, GetStaticPaths } from 'astro';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { getPublished, kindLabel, type Entry } from '../../utils';
import { coverSvg } from '../../lib/cover';
import { SITE_TITLE, AUTHOR, ROLE } from '../../consts';

// interface가 아니라 type으로 둔다. Astro의 GetStaticPaths는 props에 인덱스 시그니처를 요구한다.
type Props = {
  slug: string;
  title: string;
  label: string;
  tag?: string;
};

export const getStaticPaths: GetStaticPaths = async () => {
  const entries: Entry[] = [...(await getPublished('posts')), ...(await getPublished('study'))];
  const pages: Props[] = [
    { slug: 'default', title: SITE_TITLE, label: 'BLOG' },
    ...entries.map((e) => ({
      slug: `${e.collection}/${e.id}`,
      title: e.data.title,
      label: kindLabel(e.collection),
      tag: e.data.tags[0],
    })),
  ];
  return pages.map((props) => ({ params: { slug: props.slug }, props }));
};

const font = (file: string) => readFile(join(process.cwd(), 'src/assets/fonts', file));
const fonts = Promise.all([font('Pretendard-Bold.otf'), font('Pretendard-Medium.otf')]);

// 흑백: 글자와 무늬는 같은 먹색, 바탕은 옅은 회색
const INK = '#20262d';
const PAPER = '#f1f2f4';

type Node = { type: string; props: Record<string, unknown> };
const el = (type: string, style: Record<string, unknown>, children?: unknown, extra = {}): Node => ({
  type,
  props: { style, children, ...extra },
});

export const GET: APIRoute<Props> = async ({ props }) => {
  const [bold, medium] = await fonts;
  // 오른쪽 520px에 8×9 셀 패턴을 놓는다(셀 한 변 70px).
  const pattern = coverSvg(props.slug, { cols: 8, rows: 9, cell: 70, color: INK, background: PAPER });
  const isDefault = props.slug === 'default';
  const label = el('div', { fontSize: 22, fontWeight: 700, letterSpacing: 5, color: INK }, props.label);

  const tree = el('div', { display: 'flex', width: 1200, height: 630, background: PAPER, fontFamily: 'Pretendard' }, [
    el(
      'div',
      { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 640, padding: '64px 0 60px 72px' },
      [
        label,
        el('div', { display: 'flex', flexDirection: 'column' }, [
          el(
            'div',
            {
              fontSize: props.title.length > 28 ? 50 : 60,
              fontWeight: 700,
              lineHeight: 1.28,
              letterSpacing: -1.8,
              color: '#20262d',
              wordBreak: 'keep-all',
            },
            props.title,
          ),
          isDefault && el('div', { marginTop: 18, fontSize: 27, fontWeight: 500, color: '#4a5560' }, ROLE),
        ]),
        el('div', { display: 'flex', alignItems: 'center', fontSize: 24, fontWeight: 500, color: '#4a5560' }, [
          el('div', { width: 10, height: 10, marginRight: 14, background: INK }),
          `${isDefault ? AUTHOR : SITE_TITLE} · d15m4s.github.io`,
        ]),
      ],
    ),
    el('div', { display: 'flex', position: 'relative', width: 560, height: 630 }, [
      el('img', { width: 560, height: 630 }, undefined, {
        src: `data:image/svg+xml;base64,${Buffer.from(pattern).toString('base64')}`,
        width: 560,
        height: 630,
      }),
      props.tag &&
        el(
          'div',
          {
            position: 'absolute',
            right: 32,
            bottom: 30,
            padding: '4px 14px',
            background: PAPER,
            fontSize: 22,
            fontWeight: 500,
            color: INK,
          },
          props.tag,
        ),
    ]),
  ]);

  const svg = await satori(tree as never, {
    width: 1200,
    height: 630,
    fonts: [
      { name: 'Pretendard', data: bold, weight: 700, style: 'normal' },
      { name: 'Pretendard', data: medium, weight: 500, style: 'normal' },
    ],
  });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
