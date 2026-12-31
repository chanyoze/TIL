import React from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import BigSearch from '@site/src/components/BigSearch';
import Icon from '@site/src/components/Icon';
import useTilData from '@site/src/components/useTilData';

const CAT_ORDER = ['TIL', '프로젝트', '회고', '개발노트', 'AI 공부'];

// 홈 안 3 — Editorial 3열 한 화면 (v23)
// Row 1: 콤팩트 상단 허브 바(마스코트 · 제목 · 카테고리 빠른 진입 칩 | 우측 검색창)
// Row 2: 최신 TIL 1편 풀폭 스포트라이트 카드
// Row 3: 3열 균등 Bento 카드(최근 TIL 4편 · 최근 회고/노트 5편 · 주요 프로젝트 4개)
export default function Home() {
  const {siteConfig} = useDocusaurusContext();
  const mascot = useBaseUrl('/img/mascot.png');
  const {tils = [], notes = [], sections = [], projects = []} = useTilData();

  const orderedSections = [...sections].sort((a, b) => {
    const ia = CAT_ORDER.indexOf(a.label);
    const ib = CAT_ORDER.indexOf(b.label);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });
  const totalDocs = sections.reduce((sum, s) => sum + (s.count || 0), 0);
  const spotlight = tils[0] || null;
  const recentTils = tils.slice(1, 5);
  const recentNotes = notes.slice(0, 5);
  const featuredProjects = projects.slice(0, 4);

  return (
    <Layout title="홈" description={siteConfig.tagline} wrapperClassName="til-home-wrap">
      <main className="til-home-shell">
        <div className="til-home-canvas">
          {/* Row 1: 콤팩트 상단 허브 바 */}
          <header className="til-hub">
            <div className="til-hub__left">
              <img src={mascot} alt="" width="48" height="48" className="til-mascot til-hub__mascot" />
              <div className="til-hub__info">
                <div className="til-hub__title-row">
                  <h1 className="til-hub__title">다시 찾으려고 적는 기술 일지</h1>
                  <span className="til-hub__total til-mono">전체 {totalDocs}편</span>
                </div>
                {orderedSections.length > 0 && (
                  <nav className="til-hub__cats" aria-label="카테고리 빠른 이동">
                    {orderedSections.map((s) => (
                      <Link key={s.to} to={s.to} className="til-home-cat">
                        {s.icon && <Icon name={s.icon} size={13} />}
                        <span>{s.label}</span>
                        <span className="til-home-cat__cnt">{s.count}</span>
                      </Link>
                    ))}
                  </nav>
                )}
              </div>
            </div>
            <div className="til-hub__search">
              <BigSearch />
            </div>
          </header>

          {/* Row 2: 최신 TIL 1편 풀폭 스포트라이트 카드 */}
          {spotlight && (
            <Link to={spotlight.permalink} className="til-spot">
              <div className="til-spot__body">
                <div className="til-spot__meta">
                  <span className="til-spot__badge til-mono">최신 TIL · {spotlight.date}</span>
                  {spotlight.tags?.length > 0 && (
                    <span className="til-spot__tags">
                      {spotlight.tags.slice(0, 4).map((g) => (
                        <span key={g.label} className="til-spot__tag">
                          #{g.label}
                        </span>
                      ))}
                    </span>
                  )}
                </div>
                <h2 className="til-spot__title">{spotlight.title}</h2>
                {spotlight.summary && <p className="til-spot__summary">{spotlight.summary}</p>}
              </div>
              <span className="til-spot__cta">
                바로 읽기 <span aria-hidden="true">→</span>
              </span>
            </Link>
          )}

          {/* Row 3: 3열 균등 Bento 카드 */}
          <div className="til-bento">
            {/* 1열: 최근 TIL */}
            <section className="til-bento__card">
              <div className="til-bento__head">
                <h2 className="til-bento__title">최근 TIL</h2>
                <Link to="/docs/TIL" className="til-bento__more">
                  전체 {tils.length}편 →
                </Link>
              </div>
              <ul className="til-bento__list til-bento__list--til">
                {recentTils.map((t) => (
                  <li key={t.permalink} className="til-bento__til-item">
                    <Link to={t.permalink} className="til-bento__til-link">
                      <div className="til-bento__til-top">
                        <span className="til-bento__date til-mono">{t.date ? t.date.slice(5) : ''}</span>
                        <span className="til-bento__item-title">{t.title}</span>
                      </div>
                      {t.summary && <p className="til-bento__item-sub">{t.summary}</p>}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            {/* 2열: 최근 회고 · 노트 */}
            <section className="til-bento__card">
              <div className="til-bento__head">
                <h2 className="til-bento__title">최근 회고 · 노트</h2>
                <Link to="/docs/company" className="til-bento__more">
                  전체 →
                </Link>
              </div>
              <ul className="til-bento__list til-bento__list--notes">
                {recentNotes.map((n) => (
                  <li key={n.permalink} className="til-bento__note-item">
                    <Link to={n.permalink} className="til-bento__note-link">
                      <span className="til-bento__note-main">
                        <span className="til-bento__note-title">{n.title}</span>
                        {n.date && <span className="til-bento__note-date til-mono">{n.date}</span>}
                      </span>
                      <span className="til-bento__kind">{n.section}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            {/* 3열: 주요 프로젝트 */}
            <section className="til-bento__card">
              <div className="til-bento__head">
                <h2 className="til-bento__title">주요 프로젝트</h2>
                <Link to="/docs/toy" className="til-bento__more">
                  전체 {projects.length}개 →
                </Link>
              </div>
              <ul className="til-bento__list til-bento__list--projects">
                {featuredProjects.map((p) => (
                  <li key={p.to} className="til-bento__proj-item">
                    <Link to={p.to} className="til-bento__proj-card">
                      <span className="til-bento__proj-title">{p.label}</span>
                      {p.desc && <span className="til-bento__proj-desc">{p.desc}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </main>
    </Layout>
  );
}
