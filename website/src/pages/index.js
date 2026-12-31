import React from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import BigSearch from '@site/src/components/BigSearch';
import RecentTils from '@site/src/components/RecentTils';
import Icon from '@site/src/components/Icon';
import useTilData from '@site/src/components/useTilData';

// 홈 — 인사 줄 · 큰 검색 · 카테고리 빠른 진입 · 최근 TIL · 최근 회고 · 노트 / 오른쪽: 태그 · 프로젝트
export default function Home() {
  const {siteConfig} = useDocusaurusContext();
  const mascot = useBaseUrl('/img/mascot.png');
  const {tils, notes, tags, sections = [], projects = []} = useTilData();
  const til = tils.length;
  const last = tils[0]?.date?.slice(5);
  const totalDocs = sections.reduce((sum, s) => sum + (s.count || 0), 0);

  return (
    <Layout title="홈" description={siteConfig.tagline} wrapperClassName="til-home-wrap">
      <main className="til-home">
        <div className="til-home__main">
          <div className="til-bubble-row til-greet">
            <img src={mascot} alt="" width="68" height="68" className="til-mascot til-mascot--greet" />
            <div className="til-greet__text">
              <div className="til-bubble til-bubble--title">
                <h1>오늘은 뭘 배웠나?</h1>
              </div>
              <p className="til-greet__sub">
                <span className="til-greet__desc">일하며 배운 것을 다시 찾으려고 적는 기술일지 · </span>
                TIL <b className="til-mono">{til}</b>편{last && (
                  <>
                    {' '}· 마지막 <b className="til-mono">{last}</b>
                  </>
                )}
              </p>
            </div>
          </div>

          <BigSearch />

          {sections.length > 0 && (
            <nav className="til-home-cats" aria-label="카테고리 빠른 이동">
              <span className="til-home-cats__total til-mono">전체 {totalDocs}편</span>
              {sections.map((s) => (
                <Link key={s.to} to={s.to} className="til-home-cat">
                  {s.icon && <Icon name={s.icon} size={14} />}
                  <span>{s.label}</span>
                  <span className="til-home-cat__cnt">{s.count}</span>
                </Link>
              ))}
            </nav>
          )}

          <section className="til-home__section">
            <div className="til-section-head til-section-head--strong">
              <h2 className="til-slashed">최근 TIL</h2>
              <Link to="/docs/TIL" className="til-section-head__aside">
                전체
              </Link>
            </div>
            <RecentTils items={tils.slice(0, 4)} />
          </section>

          <section className="til-home__section">
            <div className="til-section-head til-section-head--strong">
              <h2 className="til-slashed">최근 회고 · 노트</h2>
            </div>
            <ul className="til-notes">
              {notes.slice(0, 4).map((n) => (
                <li key={n.permalink}>
                  <Link to={n.permalink}>{n.title}</Link>
                  <span className="til-notes__kind">{n.section}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="til-home__rail">
          <div className="til-rail-block">
            <div className="til-small-head">태그</div>
            <div className="til-tagcloud">
              {tags.slice(0, 18).map((t) => (
                <Link key={t.label} to={t.permalink} className="til-tag-chip">
                  #{t.label}
                </Link>
              ))}
            </div>
          </div>
          <div className="til-rail-block">
            <div className="til-small-head">프로젝트</div>
            <ul className="til-projects">
              {projects.map((p) => (
                <li key={p.to}>
                  <Link to={p.to}>{p.label}</Link>
                  {p.desc && <span>{p.desc}</span>}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </main>
    </Layout>
  );
}
