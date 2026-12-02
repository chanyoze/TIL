// 검색 엔진 — 빌드 때 만든 본문 색인(til-index 의 search.json)을 브라우저에서 거른다.
//   단어        : 모두 포함(대소문자 무시)
//   스위치*     : * = 공백 아닌 글자 0개 이상
//   /정규식/    : 쿼리 전체가 정규식(대소문자 무시, 뒤에 플래그 붙이면 그대로)
//   tag:자동화  : 태그로 거르기
let indexPromise = null;

export function loadIndex() {
  if (!indexPromise) {
    indexPromise = import('@generated/til-index/default/search.json').then((m) => m.default || m);
  }
  return indexPromise;
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function isRegexQuery(q) {
  return /^\s*\//.test(q || '');
}

export function parseQuery(raw) {
  const q = (raw || '').trim();
  if (!q) return {mode: 'empty', matchers: [], tags: []};
  if (q.startsWith('/')) {
    // /.../flags — 닫는 / 가 아직 없으면 친 데까지를 정규식으로 본다
    const m = q.match(/^\/(.*)\/([a-z]*)$/s);
    const src = m ? m[1] : q.slice(1);
    let flags = m ? m[2] : '';
    if (!flags.includes('i')) flags += 'i';
    flags = [...new Set((flags + 'g').split(''))].filter((f) => 'gimsuy'.includes(f)).join('');
    if (!src) return {mode: 'regex', matchers: [], tags: []};
    try {
      return {mode: 'regex', matchers: [new RegExp(src, flags)], tags: []};
    } catch (e) {
      return {mode: 'regex', matchers: [], tags: [], error: '정규식이 올바르지 않다: ' + e.message};
    }
  }
  const tags = [];
  const matchers = [];
  for (const tok of q.split(/\s+/)) {
    const t = tok.match(/^(?:tag|태그):(.+)$/i);
    if (t) {
      tags.push(t[1].replace(/^#/, '').toLowerCase());
      continue;
    }
    if (tok.includes('*')) {
      const body = tok.split('*').map(escapeRe).join('\\S*');
      if (body.replace(/\\S\*/g, '')) matchers.push(new RegExp(body, 'gi'));
    } else {
      matchers.push(new RegExp(escapeRe(tok), 'gi'));
    }
  }
  return {mode: tags.length && !matchers.length ? 'tag' : 'text', matchers, tags};
}

function* matchesOf(re, text) {
  re.lastIndex = 0;
  let m;
  let guard = 0;
  while ((m = re.exec(text)) && guard++ < 2000) {
    if (m[0].length === 0) {
      re.lastIndex++;
      continue;
    }
    yield {start: m.index, end: m.index + m[0].length};
  }
}

// 글자열을 일치 / 안 일치 조각으로 나눈다 — <mark> 그리기용
export function splitHighlights(text, matchers) {
  const ranges = [];
  for (const re of matchers) for (const r of matchesOf(re, text)) ranges.push(r);
  if (!ranges.length) return [{t: text, m: false}];
  ranges.sort((a, b) => a.start - b.start || b.end - a.end);
  const merged = [];
  for (const r of ranges) {
    const last = merged[merged.length - 1];
    if (last && r.start <= last.end) last.end = Math.max(last.end, r.end);
    else merged.push({...r});
  }
  const out = [];
  let pos = 0;
  for (const r of merged) {
    if (r.start > pos) out.push({t: text.slice(pos, r.start), m: false});
    out.push({t: text.slice(r.start, r.end), m: true});
    pos = r.end;
  }
  if (pos < text.length) out.push({t: text.slice(pos), m: false});
  return out;
}

function snippetAround(body, start, end) {
  const lineStart = body.lastIndexOf('\n', start - 1) + 1;
  let lineEnd = body.indexOf('\n', end);
  if (lineEnd < 0) lineEnd = body.length;
  const from = Math.max(lineStart, start - 42);
  const to = Math.min(lineEnd, end + 70);
  return (from > lineStart ? '… ' : '') + body.slice(from, to).trim() + (to < lineEnd ? ' …' : '');
}

export function runSearch(index, parsed, {maxSnippets = 3} = {}) {
  if (!index || parsed.mode === 'empty' || parsed.error) return {results: [], hits: 0};
  if (!parsed.matchers.length && !parsed.tags.length) return {results: [], hits: 0};
  const results = [];
  let hits = 0;
  for (const doc of index) {
    if (parsed.tags.length) {
      const g = doc.g.map((x) => x.toLowerCase());
      if (!parsed.tags.every((t) => g.some((x) => x === t || x.includes(t)))) continue;
    }
    const hay = doc.t + '\n' + doc.b;
    if (!parsed.matchers.every((re) => {
      re.lastIndex = 0;
      return re.test(hay);
    })) continue;
    const ranges = [];
    for (const re of parsed.matchers) for (const r of matchesOf(re, doc.b)) ranges.push(r);
    ranges.sort((a, b) => a.start - b.start);
    const snippets = [];
    let lastEnd = -1;
    for (const r of ranges) {
      if (snippets.length >= maxSnippets) break;
      if (r.start < lastEnd) continue;
      const s = snippetAround(doc.b, r.start, r.end);
      snippets.push(s);
      lastEnd = r.end + 70;
    }
    const count = Math.max(ranges.length, parsed.matchers.length ? 1 : 0);
    hits += count;
    results.push({doc, snippets, count});
  }
  return {results, hits};
}
