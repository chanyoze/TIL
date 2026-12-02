import React from 'react';
import Link from '@docusaurus/Link';
import {Hand} from './Icon';

// 최근 TIL 행 — 날짜 | 한 줄 교훈(없으면 제목) + 태그. 맨 위 한 줄만 ☝
export default function RecentTils({items, hand = true, showTags = true}) {
  return (
    <ul className="til-recent">
      {items.map((t, i) => (
        <li key={t.permalink} className="til-recent__row">
          <span className="til-recent__date til-mono">
            {hand && i === 0 && <Hand />}
            {t.date ? t.date.slice(5) : ''}
          </span>
          <span className="til-recent__body">
            <Link to={t.permalink} className="til-recent__lesson">
              {t.summary || t.title}
            </Link>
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
