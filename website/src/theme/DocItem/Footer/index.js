import React from 'react';
import Link from '@docusaurus/Link';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import {useDocMeta} from '@site/src/components/useTilData';

// 글 끝 — 관련 글(같은 태그) · 이 글을 가리키는 글. 태그 · 원문 링크는 글 머리로 옮겼다.
export default function DocItemFooter() {
  const {metadata} = useDoc();
  const meta = useDocMeta(metadata.permalink);
  const related = meta?.related || [];
  const backlinks = meta?.backlinks || [];
  if (!related.length && !backlinks.length) return null;
  return (
    <footer className="til-doc-foot">
      {related.length > 0 && (
        <nav aria-label="관련 글">
          <div className="til-small-head">관련 글 · 같은 태그</div>
          <ul>
            {related.map((r) => (
              <li key={r.permalink}>
                <Link to={r.permalink}>{r.title}</Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      {backlinks.length > 0 && (
        <nav aria-label="이 글을 가리키는 글">
          <div className="til-small-head">이 글을 가리키는 글</div>
          <ul>
            {backlinks.map((r) => (
              <li key={r.permalink}>
                <Link to={r.permalink}>{r.title}</Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </footer>
  );
}
