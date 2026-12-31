import React from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';

// 워드마크 「이찬호 노트」 — 모바일 서랍 머리도 이 부품을 쓴다.
export default function NavbarLogo() {
  const mascot = useBaseUrl('/img/mascot.png');
  return (
    <Link className="til-wordmark navbar__brand" to="/" aria-label="이찬호 노트 홈">
      <img src={mascot} alt="" width="28" height="28" />
      <span className="til-wordmark__name">이찬호</span>
      <span className="til-wordmark__sub">노트</span>
    </Link>
  );
}
