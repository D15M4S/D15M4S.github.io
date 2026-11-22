/**
 * Shiki transformer: 코드 블록에 파일명 머리줄, 복사 버튼, 줄 강조를 붙인다.
 *
 *   ```ts title="src/x.ts" {2,4-5}
 *
 * title="..."  머리줄에 파일명을 보여 준다.
 * {2,4-5}      2번 줄과 4~5번 줄을 강조한다.
 * 복사 버튼의 동작은 BaseLayout의 스크립트가 맡는다.
 *
 * 라이트 테마(github-light)의 문법 색 가운데 코드 바탕(#f6f7f8)과 강조 줄 바탕 위에서
 * 대비가 4.5:1에 못 미치는 색은 같은 색상의 더 어두운 값으로 바꾼다. 다크 색은 그대로 둔다.
 */
const LIGHT_FIX = {
  '#22863A': '#18753A', // 문자열, 태그 (4.3 → 5.4)
  '#D73A49': '#B62A3A', // 키워드 (4.3 → 5.8)
  '#E36209': '#953800', // 변수, 매개변수 (2.9 → 6.9)
  '#6A737D': '#59636E', // 주석 (4.5 → 5.7)
};
function parseMeta(raw = '') {
  const title = raw.match(/title=(?:"([^"]*)"|'([^']*)'|(\S+))/);
  const lines = new Set();
  const range = raw.match(/\{([\d,\s-]+)\}/);
  if (range) {
    for (const part of range[1].split(',')) {
      const [a, b = a] = part.trim().split('-').map(Number);
      for (let n = a; n <= b; n++) lines.add(n);
    }
  }
  return { title: title ? (title[1] ?? title[2] ?? title[3]) : undefined, lines };
}

const h = (tagName, properties, children) => ({ type: 'element', tagName, properties, children });
const text = (value) => ({ type: 'text', value });

/** @returns {import('shiki').ShikiTransformer} */
export function codeBlock() {
  return {
    name: 'code-block',
    span(node) {
      const style = node.properties.style;
      if (typeof style === 'string') {
        node.properties.style = style.replace(/^color:(#[0-9A-Fa-f]{6})/, (_, c) => 'color:' + (LIGHT_FIX[c.toUpperCase()] ?? c));
      }
    },
    line(node, line) {
      if (parseMeta(this.options.meta?.__raw).lines.has(line)) this.addClassToHast(node, 'hl');
    },
    root(root) {
      const { title } = parseMeta(this.options.meta?.__raw);
      root.children = [
        h('figure', { class: title ? 'code-block titled' : 'code-block' }, [
          ...(title ? [h('figcaption', { class: 'code-title' }, [text(title)])] : []),
          h('button', { type: 'button', class: 'code-copy', 'aria-label': '코드 복사' }, [text('복사')]),
          ...root.children,
        ]),
      ];
    },
  };
}
