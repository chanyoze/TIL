// remark-til-shape — 글 내용은 그대로 두고 모양을 잡을 표시(class)만 붙인다.
//
// TIL 글(vault/TIL/…)에서
//   ① 첫머리 「**오늘의 한 줄** — …」 문단  → .til-today-line (머리 말풍선과 겹치면 CSS 로 숨김)
//   ② 「## 1. 제목」 의 번호              → <span class="til-h-no">1.</span>
//   ③ 「- **한 일**: …」 · 얻어간 점 · 다음에 목록 → 이름 · 내용 두 칸 정의 목록
const LABELS = {'한 일': 'did', '얻어간 점': 'got', '다음에': 'next'};

function addClass(node, cls) {
  node.data = node.data || {};
  node.data.hProperties = node.data.hProperties || {};
  const prev = node.data.hProperties.className;
  node.data.hProperties.className = [...(Array.isArray(prev) ? prev : prev ? [prev] : []), cls];
}

function textOf(node) {
  if (!node) return '';
  if (node.type === 'text' || node.type === 'inlineCode') return node.value;
  return (node.children || []).map(textOf).join('');
}

function shapeDefItem(li) {
  const p = li.children && li.children[0];
  if (!p || p.type !== 'paragraph') return false;
  const [first, second] = p.children || [];
  if (!first || first.type !== 'strong') return false;
  const label = textOf(first).trim();
  const kind = LABELS[label];
  if (!kind) return false;
  const rest = p.children.slice(1);
  if (second && second.type === 'text') {
    rest[0] = {...second, value: second.value.replace(/^\s*[:：]\s*/, '')};
  }
  addClass(li, 'til-def');
  addClass(li, `til-def--${kind}`);
  const key = {type: 'paragraph', children: [{type: 'text', value: label}], data: {hName: 'span', hProperties: {className: ['til-def__k']}}};
  const val = {type: 'paragraph', children: rest, data: {hName: 'span', hProperties: {className: ['til-def__v']}}};
  li.children = [key, val, ...li.children.slice(1)];
  return true;
}

module.exports = function remarkTilShape() {
  return (tree, file) => {
    const p = String(file.path || file.history?.[0] || '').replace(/\\/g, '/');
    if (!/\/vault\/TIL\//.test(p)) return;

    const top = tree.children || [];
    // ① 오늘의 한 줄 문단(앞쪽 몇 개 안에서만 찾는다)
    for (const node of top.slice(0, 4)) {
      if (node.type === 'paragraph' && node.children?.[0]?.type === 'strong' && /오늘의 한 줄/.test(textOf(node.children[0]))) {
        addClass(node, 'til-today-line');
        break;
      }
    }
    for (const node of top) {
      // ② 제목 번호
      if (node.type === 'heading' && node.depth === 2 && node.children?.[0]?.type === 'text') {
        const t = node.children[0];
        const m = t.value.match(/^(\d+\.)\s+/);
        if (m) {
          node.children = [
            {type: 'text', value: m[1], data: {hName: 'span', hProperties: {className: ['til-h-no']}}},
            {...t, value: ' ' + t.value.slice(m[0].length)},
            ...node.children.slice(1),
          ];
        }
      }
      // ③ 한 일 · 얻어간 점 · 다음에
      if (node.type === 'list' && !node.ordered) {
        let hit = 0;
        for (const li of node.children || []) if (shapeDefItem(li)) hit++;
        if (hit) addClass(node, 'til-defs');
      }
    }
  };
};
