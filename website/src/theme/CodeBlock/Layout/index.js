import React, {useCallback, useEffect, useRef, useState} from 'react';
import clsx from 'clsx';
import {useCodeBlockContext} from '@docusaurus/theme-common/internal';
import Container from '@theme/CodeBlock/Container';
import Content from '@theme/CodeBlock/Content';
import Icon from '@site/src/components/Icon';

// 코드 블록 — 제목 줄(파일명 · 언어 · 강조 범위 · 줄바꿈 · 복사) + 30줄 넘으면 접기. 인계서 §7
const COLLAPSE_LINES = 30;
const LANG_NAMES = {
  js: 'javascript', jsx: 'jsx', ts: 'typescript', tsx: 'tsx', sh: 'bash', shell: 'bash', ps1: 'powershell',
  yml: 'yaml', md: 'markdown', text: 'text', txt: 'text',
};

function highlightRanges(lineClassNames) {
  const nums = Object.entries(lineClassNames || {})
    .filter(([, cls]) => (cls || []).includes('theme-code-block-highlighted-line'))
    .map(([i]) => Number(i) + 1)
    .sort((a, b) => a - b);
  if (!nums.length) return null;
  const out = [];
  let s = nums[0];
  let p = nums[0];
  for (const n of nums.slice(1).concat(Infinity)) {
    if (n === p + 1) {
      p = n;
      continue;
    }
    out.push(s === p ? `${s}` : `${s}–${p}`);
    s = n;
    p = n;
  }
  return out.join(', ') + '행 강조';
}

async function copyText(text) {
  if (navigator.clipboard) return navigator.clipboard.writeText(text);
  const {default: copy} = await import('copy-text-to-clipboard');
  return copy(text);
}

export default function CodeBlockLayout({className}) {
  const {metadata, wordWrap} = useCodeBlockContext();
  const {title, language, code, lineClassNames} = metadata;
  const lineCount = code.split('\n').length;
  const collapsible = lineCount > COLLAPSE_LINES && !/\btil-no-collapse\b/.test(metadata.className || '');
  const [collapsed, setCollapsed] = useState(true);
  const [copied, setCopied] = useState(false);
  const [mounted, setMounted] = useState(false);
  const timer = useRef();
  useEffect(() => {
    setMounted(true);
    return () => window.clearTimeout(timer.current);
  }, []);

  const onCopy = useCallback(() => {
    copyText(code).then(() => {
      setCopied(true);
      timer.current = window.setTimeout(() => setCopied(false), 1200);
    });
  }, [code]);

  const lang = LANG_NAMES[language] || language || 'text';
  const range = highlightRanges(lineClassNames);
  const info = [lang, range].filter(Boolean).join(' · ');

  return (
    <Container
      as="div"
      className={clsx(className, metadata.className, 'til-code', collapsible && collapsed && 'is-collapsed')}
      data-lines={lineCount}
      data-code-lang={lang}
      data-code-title={title || ''}>
      <div className="til-code__bar">
        <Icon name="file" size={14} stroke={2} className="til-code__file-icon" />
        {title ? <span className="til-code__name">{title}</span> : null}
        <span className="til-code__info">{info}</span>
        <span className="til-code__btns">
          {mounted && (
            <>
              <button
                type="button"
                className={clsx('til-text-btn', wordWrap.isEnabled && 'is-on')}
                aria-pressed={wordWrap.isEnabled}
                onClick={() => wordWrap.toggle()}>
                <Icon name="wrap" size={14} stroke={2} />
                줄바꿈 {wordWrap.isEnabled ? '켬' : '끔'}
              </button>
              <button type="button" className="til-text-btn" onClick={onCopy} aria-label="코드 복사">
                <Icon name="copy" size={14} stroke={2} />
                {copied ? '복사됨' : '복사'}
              </button>
            </>
          )}
        </span>
      </div>
      <div className="til-code__body">
        <Content />
      </div>
      {collapsible && (
        <button type="button" className="til-code__more" aria-expanded={!collapsed} onClick={() => setCollapsed((c) => !c)}>
          <Icon name="expand" size={14} stroke={2} style={collapsed ? undefined : {transform: 'rotate(180deg)'}} />
          {collapsed ? `펼치기 (${lineCount}줄)` : '접기'}
        </button>
      )}
    </Container>
  );
}
