import React from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import Icon from './Icon';
import {useDocMeta} from './useTilData';

// 글 머리 — 제목 · 메타 줄(날짜 · 읽는 시간 · 태그 · 원문 보기) · 교훈 상자. 인계서 §6-5 · §6-6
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

  return (
    <header className={`til-doc-head${isTil ? ' til-doc-head--til' : ''}`}>
      <h1 className="til-doc-title">
        {isTil && meta.date && <span className="til-doc-title__date">{meta.date.slice(5)}</span>}
        {title}
      </h1>
      <div className="til-doc-meta">
        {meta.date && <span className="til-mono">{meta.date}</span>}
        {meta.readMin && <span>{meta.readMin}분</span>}
        {tags.length > 0 && (
          <span className="til-doc-meta__tags">
            {tags.map((t) => (
              <Link key={t.permalink} to={t.permalink}>
                #{t.label}
              </Link>
            ))}
          </span>
        )}
        {sourceUrl && (
          <a className="til-doc-meta__src" href={sourceUrl} target="_blank" rel="noopener noreferrer">
            <Icon name="ext" size={14} stroke={2} />
            원문(md) 보기
          </a>
        )}
      </div>

      {isTil && summary && (
        <div className="til-bubble-row til-today">
          <img src={mascot} alt="" width="64" height="64" className="til-mascot" />
          <div className="til-bubble">
            <div className="til-today__k">오늘의 한 줄</div>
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
