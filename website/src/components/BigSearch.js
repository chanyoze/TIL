import React, {useEffect, useMemo, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import {useHistory} from '@docusaurus/router';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Icon from './Icon';
import Highlight from './search/Highlight';
import {isRegexQuery, loadIndex, parseQuery, runSearch} from './search/engine';

// 홈 · 404 의 검색 입력 — Ctrl K 단축키 · 실시간 프리뷰 드롭다운 · 와일드카드/정규식 지원
export default function BigSearch({autoFocus, className = ''}) {
  const history = useHistory();
  const searchPath = useBaseUrl('/search');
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
  const regex = isRegexQuery(q);

  const ensureIndex = () => {
    if (!index) loadIndex().then(setIndex);
  };
  const go = (value) => {
    setOpen(false);
    inputRef.current?.blur();
    history.push(value ? `${searchPath}?q=${encodeURIComponent(value)}` : searchPath);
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
      } else {
        go(q.trim());
      }
    }
  };

  return (
    <div className={`til-big-search ${className}`.trim()} ref={boxRef}>
      <form
        className={`til-search-input${regex ? ' is-regex' : ''}`}
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          go(q.trim());
        }}>
        <Icon name="search" size={17} className="til-search-input__icon" />
        <input
          ref={inputRef}
          type="search"
          value={q}
          autoFocus={autoFocus}
          onFocus={() => {
            ensureIndex();
            setOpen(true);
          }}
          onChange={(e) => {
            ensureIndex();
            setQ(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
          placeholder="단어 · 스위치* · /정규식/"
          aria-label="노트 검색 (Ctrl K)"
          spellCheck={false}
        />
        {regex ? <span className="til-badge">정규식</span> : <kbd className="til-search-pill__kbd">Ctrl K</kbd>}
      </form>
      {open && q.trim() && (
        <div className="til-search-pop til-search-pop--big" role="listbox">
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
