import React from 'react';
import Link from '@docusaurus/Link';

// 바닥글 — 한 줄(12px, 가운데). 인계서 §6-3
export default function Footer() {
  return (
    <footer className="til-footer">
      <Link to="/">이찬호 노트</Link>
      <span aria-hidden="true"> · </span>
      <a href="https://github.com/chanyoze/TIL" target="_blank" rel="noopener noreferrer">
        GitHub
      </a>
    </footer>
  );
}
