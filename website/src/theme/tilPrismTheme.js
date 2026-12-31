// 코드 색 — 값은 CSS 토큰(--til-sx-*)이라 라이트 · 다크가 한 테마로 바뀐다.
const v = (name) => `var(--til-sx-${name})`;

const tilPrismTheme = {
  plain: {color: v('plain'), backgroundColor: 'var(--til-bg-code)'},
  styles: [
    {types: ['comment', 'prolog', 'doctype', 'cdata'], style: {color: v('comment'), fontStyle: 'italic'}},
    {types: ['keyword', 'important', 'atrule', 'rule', 'selector'], style: {color: v('keyword')}},
    {types: ['string', 'char', 'attr-value', 'regex', 'url'], style: {color: v('string')}},
    {types: ['class-name', 'builtin', 'namespace', 'maybe-class-name'], style: {color: v('type')}},
    {types: ['number', 'boolean', 'constant', 'symbol'], style: {color: v('number')}},
    {types: ['tag', 'entity'], style: {color: v('tag')}},
    {types: ['attr-name', 'property', 'parameter', 'annotation', 'decorator'], style: {color: v('attr')}},
    {types: ['variable', 'function-variable'], style: {color: v('var')}},
    {types: ['function'], style: {color: v('type')}},
    {types: ['inserted', 'inserted-sign'], style: {color: 'var(--til-text)'}},
    {types: ['prefix'], style: {fontWeight: '600'}},
    {types: ['deleted', 'deleted-sign'], style: {color: 'var(--til-text-3)'}},
    {types: ['punctuation', 'operator'], style: {color: 'var(--til-text-2)'}},
    {types: ['bold'], style: {fontWeight: '700'}},
    {types: ['italic'], style: {fontStyle: 'italic'}},
  ],
};

export default tilPrismTheme;
