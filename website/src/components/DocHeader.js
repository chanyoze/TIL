import React, {useCallback, useEffect, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import Icon from './Icon';
import {useDocMeta} from './useTilData';
import {buildDocMarkdown, copyToClipboard} from './docToMarkdown';

// 글 머리 — 제목 · 메타 줄(날짜 · 태그 · MD 복사 · 원문 보기) · 오늘의 한 줄 / 교훈 상자
export default function DocHeader() {
  const {metadata, frontMatter} = useDoc();
  const meta = useDocMeta(metadata.permalink) || {};
  const mascot = useBaseUrl('/img/mascot.png');
  const isTil = meta.isTil;
  const tags = metadata.tags || [];
  const summary = frontMatter.summary || meta.summary;
  const next = frontMatter.next || meta.next;
  const sourceUrl = meta.sourceUrl || metadata.editUrl;
  const title = isTil ? String(metadata.title).replace(/^\d{4}-\d{2}-\d{2}\s*\/\s*/, '') : metadata.title;

  const [copied, setCopied] = useState(false);
  const timer = useRef();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onCopyMd = useCallback(() => {
    const md = buildDocMarkdown({
      title: metadata.title,
      date: meta.date,
      tags,
      summary,
      next,
      url: typeof window !== 'undefined' ? window.location.href : '',
    });
    copyToClipboard(md).then((ok) => {
      if (!ok) return;
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1500);
    });
  }, [metadata.title, meta.date, tags, summary, next]);

  return (
    <header className={`til-doc-head${isTil ? ' til-doc-head--til' : ''}`}>
      <h1 className="til-doc-title">
        {isTil && meta.date && <span className="til-doc-title__date">{meta.date.slice(5)}</span>}
        {title}
      </h1>
      <div className="til-doc-meta">
        {meta.date && <span className="til-mono">{meta.date}</span>}
        {tags.length > 0 && (
          <span className="til-doc-meta__tags">
            {tags.map((t) => (
              <Link key={t.permalink} to={t.permalink}>
                #{t.label}
              </Link>
            ))}
          </span>
        )}
        <span className="til-doc-meta__actions">
          <button
            type="button"
            className={`til-doc-meta__btn${copied ? ' is-done' : ''}`}
            onClick={onCopyMd}
            aria-label="문서 마크다운 복사">
            <Icon name="copy" size={13} stroke={2} />
            {copied ? '복사됨' : 'MD 복사'}
          </button>
          {sourceUrl && (
            <a className="til-doc-meta__btn" href={sourceUrl} target="_blank" rel="noopener noreferrer">
              <Icon name="ext" size={13} stroke={2} />
              원문(md) 보기
            </a>
          )}
        </span>
      </div>

      {isTil && summary && (
        <div className="til-today">
          <img src={mascot} alt="" width="56" height="56" className="til-mascot til-today__mascot-desktop" />
          <div className="til-today__card">
            <div className="til-today__head">
              <img src={mascot} alt="" width="32" height="32" className="til-mascot til-today__mascot-inline" />
              <span className="til-today__k">오늘의 한 줄</span>
            </div>
            <p className="til-today__v">{summary}</p>
            {next && (
              <p className="til-today__next">
                <span>다음에</span> {next}
              </p>
            )}
          </div>
        </div>
      )}

      {!isTil && (summary || next) && (
        <dl className="til-lesson">
          {summary && (
            <div className="til-lesson__row">
              <dt className="til-lesson__k">한 줄 교훈</dt>
              <dd>{summary}</dd>
            </div>
          )}
          {next && (
            <div className="til-lesson__row">
              <dt className="til-lesson__k til-lesson__k--next">다음에</dt>
              <dd>{next}</dd>
            </div>
          )}
        </dl>
      )}
    </header>
  );
}
