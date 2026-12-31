import React, {useMemo, useState} from 'react';
import {PageMetadata} from '@docusaurus/theme-common';
import {useCurrentSidebarCategory} from '@docusaurus/plugin-content-docs/client';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Link from '@docusaurus/Link';
import DocBreadcrumbs from '@theme/DocBreadcrumbs';
import Heading from '@theme/Heading';
import useTilData from '@site/src/components/useTilData';

// 카테고리 목록 — 큰 카드 대신 촘촘한 목록. TIL 은 월별, 나머지는 하위 묶음별. 인계서 §6-4
function collect(items, group, out) {
  for (const it of items) {
    if (it.type === 'link' && it.docId) out.push({href: it.href, label: it.label, group});
    else if (it.type === 'category') {
      if (it.href && !it.items.length) continue;
      collect(it.items, group || it.label, out);
    }
  }
  return out;
}

const monthLabel = (ym) => `${ym.slice(0, 4)}년 ${Number(ym.slice(5, 7))}월`;

export default function DocCategoryGeneratedIndexPage({categoryGeneratedIndex}) {
  const category = useCurrentSidebarCategory();
  const {docMeta} = useTilData();
  const [tag, setTag] = useState(null);
  const image = useBaseUrl(categoryGeneratedIndex.image);

  const rows = useMemo(
    () =>
      collect(category.items, null, []).map((r) => {
        const m = docMeta[r.href] || {};
        return {...r, ...m, title: m.isTil ? r.label.replace(/^\d{2}-\d{2}\s+/, '') : r.label, tags: m.tags || []};
      }),
    [category.items, docMeta],
  );
  const withTags = rows;

  const isTil = withTags.length > 0 && withTags.every((r) => r.isTil);
  const tagCounts = new Map();
  for (const r of withTags) for (const t of r.tags) tagCounts.set(t.label, (tagCounts.get(t.label) || 0) + 1);
  const topTags = [...tagCounts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 14);

  const visible = tag ? withTags.filter((r) => r.tags.some((t) => t.label === tag)) : withTags;
  const groups = new Map();
  const sorted = isTil ? [...visible].sort((a, b) => String(b.date).localeCompare(String(a.date))) : visible;
  for (const r of sorted) {
    const key = isTil ? (r.date || '').slice(0, 7) || '날짜 없음' : r.group || '글';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(r);
  }
  const allGroups = new Map();
  for (const r of withTags) {
    const key = isTil ? (r.date || '').slice(0, 7) || '날짜 없음' : r.group || '글';
    allGroups.set(key, (allGroups.get(key) || 0) + 1);
  }
  const groupTitle = (k) => (isTil && /^\d{4}-\d{2}$/.test(k) ? monthLabel(k) : k);

  return (
    <>
      <PageMetadata
        title={categoryGeneratedIndex.title}
        description={categoryGeneratedIndex.description}
        keywords={categoryGeneratedIndex.keywords}
        image={image}
      />
      <div className="til-list-page">
        <div className="til-list-main">
          <DocBreadcrumbs />
          <Heading as="h1" className="til-list-title">
            {categoryGeneratedIndex.title}
          </Heading>
          {categoryGeneratedIndex.description && <p className="til-list-desc">{categoryGeneratedIndex.description}</p>}
          {topTags.length > 0 && (
            <div className="til-chips" role="group" aria-label="태그로 거르기">
              <button type="button" className={`til-chip${!tag ? ' is-on' : ''}`} aria-pressed={!tag} onClick={() => setTag(null)}>
                전체
              </button>
              {topTags.slice(0, 10).map(([t]) => (
                <button
                  key={t}
                  type="button"
                  className={`til-chip${tag === t ? ' is-on' : ''}`}
                  aria-pressed={tag === t}
                  onClick={() => setTag(tag === t ? null : t)}>
                  #{t}
                </button>
              ))}
            </div>
          )}
          {[...groups.entries()].map(([k, list]) => (
            <section key={k} className="til-month">
              <div className="til-section-head til-section-head--strong">
                <h2>{groupTitle(k)}</h2>
                <span className="til-section-head__aside">{list.length}편</span>
              </div>
              <ul className={`til-rows${isTil ? '' : ' til-rows--wide-date'}`}>
                {list.map((r) => (
                  <li key={r.href} className="til-row">
                    <span className="til-mono til-row__date">{r.date ? (isTil ? r.date.slice(5) : r.date) : ''}</span>
                    <span className="til-row__body">
                      <Link to={r.href} className="til-row__title">
                        {r.title}
                      </Link>
                      {r.summary && <span className="til-row__summary">{r.summary}</span>}
                    </span>
                    <span className="til-row__tags">
                      {r.tags.slice(0, 3).map((t) => (
                        <span key={t.label}>#{t.label}</span>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <aside className="til-list-rail">
          <div className="til-rail-block">
            <div className="til-small-head">{isTil ? '월별' : '묶음'}</div>
            <ul className="til-rail-list">
              {[...allGroups.entries()].map(([k, n]) => (
                <li key={k}>
                  <span>{isTil ? k : k}</span>
                  <span className="til-mono">{n}</span>
                </li>
              ))}
            </ul>
          </div>
          {topTags.length > 0 && (
            <div className="til-rail-block">
              <div className="til-small-head">자주 쓴 태그</div>
              <div className="til-tagcloud">
                {topTags.map(([t]) => (
                  <button
                    key={t}
                    type="button"
                    className={`til-tag-chip til-tag-chip--s${tag === t ? ' is-on' : ''}`}
                    aria-pressed={tag === t}
                    onClick={() => setTag(tag === t ? null : t)}>
                    #{t}
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
