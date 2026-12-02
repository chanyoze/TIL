import React, {useState} from 'react';
import {useHistory} from '@docusaurus/router';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Icon from './Icon';
import {isRegexQuery} from './search/engine';

// 홈 · 404 의 큰 검색 입력 — Enter 로 검색 화면으로
export default function BigSearch({autoFocus}) {
  const history = useHistory();
  const searchPath = useBaseUrl('/search');
  const [q, setQ] = useState('');
  const regex = isRegexQuery(q);
  return (
    <form
      className={`til-search-input${regex ? ' is-regex' : ''}`}
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        history.push(q.trim() ? `${searchPath}?q=${encodeURIComponent(q.trim())}` : searchPath);
      }}>
      <Icon name="search" size={18} />
      <input
        type="search"
        value={q}
        autoFocus={autoFocus}
        onChange={(e) => setQ(e.target.value)}
        placeholder="단어 · 와일드카드 스위치* · 정규식 /CRLF|LF/"
        aria-label="노트 검색"
        spellCheck={false}
      />
      {regex && <span className="til-badge">정규식</span>}
    </form>
  );
}
