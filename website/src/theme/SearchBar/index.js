import React, {useEffect, useMemo, useRef, useState} from 'react';
import {useHistory, useLocation} from '@docusaurus/router';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Icon from '@site/src/components/Icon';
import Highlight from '@site/src/components/search/Highlight';
import {isRegexQuery, loadIndex, parseQuery, runSearch} from '@site/src/components/search/engine';

// 상단 검색 알약 — 치는 동안 몇 편 미리 보이고, Enter 로 검색 화면(/search)으로. `/` 로 시작하면 정규식.
export default function SearchBar() {
  const history = useHistory();
  const {pathname} = useLocation();
  const searchPath = useBaseUrl('/search');
  const homePath = useBaseUrl('/');
  const [q, setQ] = useState('');
  const [index, setIndex] = useState(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const boxRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const onDown = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const parsed = useMemo(() => parseQuery(q), [q]);
  const {results} = useMemo(() => runSearch(index, parsed, {maxSnippets: 1}), [index, parsed]);
  const top = results.slice(0, 6);

  // 홈(큰 검색창 있음)과 검색 화면에서는 상단 알약을 숨겨 이중 검색창을 없앤다
  const normPath = pathname.replace(/\/$/, '');
  if (normPath === searchPath.replace(/\/$/, '') || normPath === homePath.replace(/\/$/, '')) return null;

  const ensureIndex = () => {
    if (!index) loadIndex().then(setIndex);
  };
  const go = (value) => {
    setOpen(false);
    inputRef.current?.blur();
    history.push(`${searchPath}?q=${encodeURIComponent(value)}`);
  };
  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      setOpen(false);
      inputRef.current?.blur();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, top.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (active > 0 && top[active - 1]) {
        setOpen(false);
        history.push(top[active - 1].doc.p);
      } else if (q.trim()) {
        go(q.trim());
      }
    }
  };
  const regex = isRegexQuery(q);

  return (
    <div className={`til-search-pill${regex ? ' is-regex' : ''}`} ref={boxRef}>
      <Icon name="search" size={14} className="til-search-pill__icon" />
      <input
        ref={inputRef}
        type="search"
        value={q}
        placeholder="검색"
        aria-label="검색 (Ctrl K, / 로 시작하면 정규식)"
        onFocus={() => {
          ensureIndex();
          setOpen(true);
        }}
        onChange={(e) => {
          setQ(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onKeyDown={onKeyDown}
      />
      {regex ? <span className="til-badge">정규식</span> : <kbd className="til-search-pill__kbd">Ctrl K</kbd>}
      {open && q.trim() && (
        <div className="til-search-pop" role="listbox">
          {parsed.error && <div className="til-search-pop__msg">{parsed.error}</div>}
          {!parsed.error && index && top.length === 0 && <div className="til-search-pop__msg">맞는 글이 없다</div>}
          {!index && <div className="til-search-pop__msg">색인을 불러오는 중…</div>}
          {top.map((r, i) => (
            <Link
              key={r.doc.p}
              to={r.doc.p}
              className={`til-search-pop__item${active === i + 1 ? ' is-active' : ''}`}
              onClick={() => setOpen(false)}>
              <span className="til-search-pop__meta">
                <span className="til-mono">{r.doc.d ? r.doc.d.slice(5) : ''}</span> {r.doc.s}
              </span>
              <span className="til-search-pop__title">
                <Highlight text={r.doc.t} matchers={parsed.matchers} />
              </span>
              {r.snippets[0] && (
                <span className="til-search-pop__snip">
                  <Highlight text={r.snippets[0]} matchers={parsed.matchers} />
                </span>
              )}
            </Link>
          ))}
          {index && q.trim() && (
            <button type="button" className={`til-search-pop__all${active === 0 ? ' is-active' : ''}`} onClick={() => go(q.trim())}>
              「{q.trim()}」 전체 결과 보기 ({results.length}편) ↵
            </button>
          )}
        </div>
      )}
    </div>
  );
}
