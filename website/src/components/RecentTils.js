import React from 'react';
import Link from '@docusaurus/Link';

// 최근 TIL 행 — 날짜 | 굵은 짧은 제목 + 1~2줄 요약 + 무채색 태그
export default function RecentTils({items, showTags = true}) {
  return (
    <ul className="til-recent">
      {items.map((t) => (
        <li key={t.permalink} className="til-recent__row">
          <span className="til-recent__date til-mono">
            {t.date ? t.date.slice(5) : ''}
          </span>
          <span className="til-recent__body">
            <Link to={t.permalink} className="til-recent__title">
              {t.title}
            </Link>
            {t.summary && <p className="til-recent__summary">{t.summary}</p>}
            {showTags && t.tags?.length > 0 && (
              <span className="til-recent__tags">
                {t.tags.slice(0, 4).map((g) => (
                  <span key={g.label}>#{g.label}</span>
                ))}
              </span>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}
