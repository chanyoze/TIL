// 현재 문서의 제목 · 메타 · 본문 DOM 을 깔끔한 마크다운 문자열로 직렬화한다.
// 번들 크기를 늘리지 않고(raw 전문 미포함) 코드블록 · Mermaid · 표 · 콜아웃 · 전/후 카드 · 접기까지 보존한다.

function cleanText(s) {
  return String(s || '').replace(/\u00a0/g, ' ');
}

function inlineMd(node) {
  if (!node) return '';
  if (node.nodeType === 3) return cleanText(node.nodeValue);
  if (node.nodeType !== 1) return '';
  const el = node;
  const tag = el.tagName.toLowerCase();
  if (el.classList.contains('hash-link') || el.getAttribute('aria-hidden') === 'true') return '';
  if (tag === 'br') return '  \n';
  if (tag === 'code') {
    const t = cleanText(el.textContent);
    const fence = t.includes('`') ? '``' : '`';
    return `${fence}${t}${fence}`;
  }
  if (tag === 'strong' || tag === 'b') {
    const inner = childrenInline(el).trim();
    return inner ? `**${inner}**` : '';
  }
  if (tag === 'em' || tag === 'i') {
    const inner = childrenInline(el).trim();
    return inner ? `*${inner}*` : '';
  }
  if (tag === 'del' || tag === 's') {
    const inner = childrenInline(el).trim();
    return inner ? `~~${inner}~~` : '';
  }
  if (tag === 'a') {
    const href = el.getAttribute('href') || '';
    const inner = childrenInline(el).trim() || href;
    return href ? `[${inner}](${href})` : inner;
  }
  if (tag === 'img') {
    const alt = el.getAttribute('alt') || '';
    const src = el.getAttribute('src') || '';
    return src ? `![${alt}](${src})` : '';
  }
  if (el.classList.contains('til-zoomable')) {
    const img = el.querySelector('img');
    return img ? inlineMd(img) : '';
  }
  return childrenInline(el);
}

function childrenInline(el) {
  return Array.from(el.childNodes).map(inlineMd).join('');
}

function tableToMd(table) {
  const rows = Array.from(table.querySelectorAll('tr'));
  if (!rows.length) return '';
  const matrix = rows.map((tr) =>
    Array.from(tr.children).map((cell) =>
      childrenInline(cell).replace(/\s*\n+\s*/g, ' ').replace(/\|/g, '\\|').trim(),
    ),
  );
  const cols = Math.max(...matrix.map((r) => r.length));
  if (!cols) return '';
  const pad = (r) => Array.from({length: cols}, (_, i) => r[i] || '');
  const head = pad(matrix[0]);
  const sep = Array.from({length: cols}, () => '---');
  const body = matrix.slice(1).map(pad);
  const fmt = (r) => `| ${r.join(' | ')} |`;
  return [fmt(head), fmt(sep), ...body.map(fmt)].join('\n');
}

function codeBlockToMd(box) {
  const lang = box.getAttribute('data-code-lang') || '';
  const title = box.getAttribute('data-code-title') || '';
  const info = [lang === 'text' ? '' : lang, title ? `title="${title}"` : ''].filter(Boolean).join(' ');
  const lineEls = box.querySelectorAll('.token-line');
  let code = '';
  if (lineEls.length) {
    code = Array.from(lineEls)
      .map((line) => {
        const content = line.querySelector('[class*="codeLineContent"]');
        return (content ? content.textContent : line.textContent).replace(/\n$/, '');
      })
      .join('\n');
  } else {
    const pre = box.querySelector('pre');
    code = (pre ? pre.textContent : '').replace(/\n$/, '');
  }
  const fence = code.includes('```') ? '~~~~' : '```';
  return `${fence}${info}\n${code}\n${fence}`;
}

function listToMd(listEl, depth = 0) {
  const ordered = listEl.tagName.toLowerCase() === 'ol';
  const indent = '  '.repeat(depth);
  const out = [];
  let idx = 1;
  for (const li of Array.from(listEl.children)) {
    if (li.tagName.toLowerCase() !== 'li') continue;
    const prefix = ordered ? `${idx++}. ` : '- ';
    if (li.classList.contains('til-def')) {
      const k = li.querySelector('.til-def__k')?.textContent?.trim() || '';
      const vEl = li.querySelector('.til-def__v');
      const v = vEl ? childrenInline(vEl).trim() : '';
      out.push(`${indent}- **${k}**: ${v}`);
      continue;
    }
    const parts = [];
    const nested = [];
    for (const child of Array.from(li.childNodes)) {
      if (child.nodeType === 1 && (child.tagName === 'UL' || child.tagName === 'OL')) {
        nested.push(listToMd(child, depth + 1));
      } else if (child.nodeType === 1 && child.tagName === 'P') {
        parts.push(childrenInline(child).trim());
      } else {
        const t = inlineMd(child);
        if (t.trim()) parts.push(t.trim());
      }
    }
    const head = parts.join(' ').replace(/\s+/g, ' ').trim();
    out.push(`${indent}${prefix}${head}`);
    if (nested.length) out.push(...nested);
  }
  return out.join('\n');
}

function blockToMd(node, hasSummary) {
  if (!node || node.nodeType !== 1) return '';
  const el = node;
  const tag = el.tagName.toLowerCase();
  const cs = typeof window !== 'undefined' ? window.getComputedStyle(el) : null;
  if (cs && cs.display === 'none') return '';
  if (hasSummary && el.classList.contains('til-today-line')) return '';

  if (/^h[1-6]$/.test(tag)) {
    const level = Number(tag.slice(1));
    const text = childrenInline(el).replace(/\s+/g, ' ').trim();
    return text ? `${'#'.repeat(level)} ${text}` : '';
  }
  if (tag === 'p') {
    const text = childrenInline(el).trim();
    return text;
  }
  if (tag === 'hr') return '---';
  if (tag === 'ul' || tag === 'ol') return listToMd(el, 0);
  if (tag === 'blockquote') {
    const inner = childrenBlocks(el, hasSummary);
    return inner
      ? inner
          .split('\n')
          .map((l) => (l ? `> ${l}` : '>'))
          .join('\n')
      : '';
  }
  if (el.classList.contains('til-code')) return codeBlockToMd(el);
  if (el.classList.contains('til-mermaid')) {
    const src = (el.getAttribute('data-mermaid-src') || '').trim();
    return src ? `\`\`\`mermaid\n${src}\n\`\`\`` : '';
  }
  if (el.classList.contains('til-table-scroll')) {
    const t = el.querySelector('table');
    return t ? tableToMd(t) : '';
  }
  if (tag === 'table') return tableToMd(el);
  if (el.classList.contains('til-ba')) {
    return Array.from(el.querySelectorAll('.til-ba__card'))
      .map((card) => {
        const label = card.querySelector('.til-ba__label')?.textContent?.trim() || '';
        const dts = Array.from(card.querySelectorAll('dt'));
        const dds = Array.from(card.querySelectorAll('dd'));
        const lines = dts.map((dt, i) => `- **${dt.textContent.trim()}**: ${dds[i] ? childrenInline(dds[i]).trim() : ''}`);
        return [`### ${label}`, ...lines].join('\n');
      })
      .join('\n\n');
  }
  if (el.classList.contains('til-boxes')) {
    return Array.from(el.querySelectorAll('.alert'))
      .map((a) => blockToMd(a, hasSummary))
      .filter(Boolean)
      .join('\n\n');
  }
  if (el.classList.contains('alert')) {
    const heading = el.querySelector('[class*="admonitionHeading"]')?.textContent?.trim() || '';
    const contentEl = el.querySelector('[class*="admonitionContent"]') || el;
    const body = childrenBlocks(contentEl, hasSummary);
    const lines = [heading ? `**${heading}**` : '', body].filter(Boolean).join('\n');
    return lines
      .split('\n')
      .map((l) => (l ? `> ${l}` : '>'))
      .join('\n');
  }
  if (tag === 'details') {
    const summary = el.querySelector('summary')?.textContent?.trim() || '자세히';
    const bodyNodes = Array.from(el.children).filter((c) => c.tagName.toLowerCase() !== 'summary');
    const body = bodyNodes.map((c) => childrenBlocks(c, hasSummary)).filter(Boolean).join('\n\n');
    return `<details>\n<summary>${summary}</summary>\n\n${body}\n</details>`;
  }
  if (tag === 'figure' && el.classList.contains('til-embed')) {
    const pathText = el.querySelector('.til-embed__path')?.textContent?.trim() || '';
    const kind = el.querySelector('.til-embed__kind')?.textContent?.trim() || '첨부';
    return pathText ? `[${kind}: ${pathText}]` : '';
  }
  if (tag === 'pre') {
    return `\`\`\`\n${el.textContent.replace(/\n$/, '')}\n\`\`\``;
  }
  return childrenBlocks(el, hasSummary);
}

function childrenBlocks(container, hasSummary) {
  return Array.from(container.children)
    .map((child) => blockToMd(child, hasSummary))
    .filter(Boolean)
    .join('\n\n');
}

export function buildDocMarkdown({title, date, tags = [], summary, next, url}) {
  const parts = [`# ${title}`];
  const meta = [];
  if (date) meta.push(`- 날짜: ${date}`);
  if (tags.length) meta.push(`- 태그: ${tags.map((t) => `#${t.label}`).join(' ')}`);
  if (url) meta.push(`- 주소: ${url}`);
  if (meta.length) parts.push(meta.join('\n'));
  if (summary) {
    const sumLines = [`> **오늘의 한 줄** — ${summary}`];
    if (next) sumLines.push(`> **다음에** — ${next}`);
    parts.push(sumLines.join('\n'));
  }
  const mdEl = typeof document !== 'undefined' ? document.querySelector('article .markdown') : null;
  if (mdEl) {
    const body = childrenBlocks(mdEl, Boolean(summary));
    if (body) parts.push(body);
  }
  return parts.join('\n\n').trim() + '\n';
}

export async function copyToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      // 권한 제한 시 textarea 폴백
    }
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch (e) {
    ok = false;
  }
  document.body.removeChild(ta);
  return ok;
}
