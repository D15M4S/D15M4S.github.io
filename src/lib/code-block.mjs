/**
 * Shiki transformer: 코드 블록에 파일명 머리줄, 복사 버튼, 줄 강조를 붙인다.
 *
 *   ```ts title="src/x.ts" {2,4-5}
 *
 * title="..."  머리줄에 파일명을 보여 준다.
 * {2,4-5}      2번 줄과 4~5번 줄을 강조한다.
 * 복사 버튼의 동작은 BaseLayout의 스크립트가 맡는다.
 */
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
