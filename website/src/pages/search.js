import React, {useEffect, useMemo, useRef, useState} from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import {useHistory, useLocation} from '@docusaurus/router';
import Icon from '@site/src/components/Icon';
import Highlight from '@site/src/components/search/Highlight';
import {isRegexQuery, loadIndex, parseQuery, runSearch} from '@site/src/components/search/engine';

function readQ(search) {
  try {
    return new URLSearchParams(search).get('q') || '';
  } catch (e) {
    return '';
  }
}

export default function SearchPage() {
  const location = useLocation();
  const history = useHistory();
  // 서버 렌더에는 쿼리가 없다 — 붙은 뒤 주소에서 읽는다(하이드레이션 어긋남 방지)
  const [q, setQ] = useState('');
  const [index, setIndex] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => {
    loadIndex().then(setIndex);
    inputRef.current?.focus();
  }, []);
  // 상단 검색창에서 다시 들어오면 쿼리를 따라간다
  useEffect(() => {
    setQ(readQ(location.search));
  }, [location.search]);

  const parsed = useMemo(() => parseQuery(q), [q]);
  const {results, hits} = useMemo(() => runSearch(index, parsed), [index, parsed]);
  const regex = isRegexQuery(q);

  const onChange = (e) => {
    const v = e.target.value;
    setQ(v);
    history.replace({pathname: location.pathname, search: v ? `?q=${encodeURIComponent(v)}` : ''});
  };

  return (
    <Layout title={q ? `검색: ${q}` : '검색'} description="단어 · 와일드카드 · 정규식으로 노트 본문을 찾는다">
      <main className="til-search-page">
        <h1 className="til-visually-hidden">검색</h1>
        <div className={`til-search-input til-search-input--active${regex ? ' is-regex' : ''}`}>
          <Icon name="search" size={18} />
          <input
            ref={inputRef}
            type="search"
            value={q}
            onChange={onChange}
            placeholder="단어 · 와일드카드 스위치* · 정규식 /CRLF|LF/"
            aria-label="검색어"
            spellCheck={false}
          />
          {regex && <span className="til-badge">정규식</span>}
        </div>
        <p className="til-search-help">
          <code>단어</code> 포함 · <code>스위치*</code> 와일드카드 · <code>/정규식/</code> 대소문자 무시 · <code>tag:자동화</code> 태그
        </p>
        {parsed.error && <p className="til-search-error">{parsed.error}</p>}

        {parsed.mode !== 'empty' && !parsed.error && (
          <section aria-live="polite">
            <div className="til-section-head til-section-head--strong">
              <h2>
                결과 {results.length}편{parsed.matchers.length ? ` · 일치 ${hits}곳` : ''}
              </h2>
              <span className="til-section-head__aside">최신순</span>
            </div>
            {!index && <p className="til-muted">색인을 불러오는 중…</p>}
            {index && results.length === 0 && <p className="til-muted">맞는 글이 없다.</p>}
            <ul className="til-results">
              {results.map((r) => (
                <li key={r.doc.p} className="til-result">
                  <div className="til-result__head">
                    <span className="til-mono til-result__date">{r.doc.d || '----------'}</span>
                    <span className="til-result__kind">{r.doc.s}</span>
                    <Link to={r.doc.p} className="til-result__title">
                      <Highlight text={r.doc.t} matchers={parsed.matchers} />
                    </Link>
                  </div>
                  {r.snippets.map((s, i) => (
                    <p key={i} className="til-result__snip">
                      <Highlight text={s} matchers={parsed.matchers} />
                    </p>
                  ))}
                  {r.doc.g.length > 0 && (
                    <p className="til-result__tags">
                      {r.doc.g.slice(0, 6).map((g) => (
                        <span key={g}>#{g}</span>
                      ))}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </Layout>
  );
}
