import React, {useEffect, useState} from 'react';
import {useLocation} from '@docusaurus/router';
import useBaseUrl from '@docusaurus/useBaseUrl';
import BigSearch from '@site/src/components/BigSearch';
import RecentTils from '@site/src/components/RecentTils';
import useTilData from '@site/src/components/useTilData';

// 404 — 마스코트 말풍선 + 검색 + 최근 TIL 3개. 인계서 §6-8
function safeDecode(s) {
  try {
    return decodeURIComponent(s);
  } catch (e) {
    return s;
  }
}

export default function NotFoundContent() {
  const location = useLocation();
  // 정적 404.html 은 서버 렌더 때 주소를 모른다 — 붙은 뒤에 실제 주소를 보인다(하이드레이션 어긋남 방지)
  const [pathname, setPathname] = useState('');
  useEffect(() => setPathname(location.pathname), [location.pathname]);
  const mascot = useBaseUrl('/img/mascot.png');
  const {tils} = useTilData();
  return (
    <main className="til-404">
      <div className="til-bubble-row til-404__head">
        <img src={mascot} alt="손가락으로 위를 가리키는 마스코트" width="120" height="120" className="til-mascot til-mascot--404" />
        <div>
          <p className="til-404__path til-mono">404{pathname ? ` · ${safeDecode(pathname)}` : ''}</p>
          <div className="til-bubble til-bubble--title til-bubble--404">
            <h1>여긴 아직 아무것도 안 적었다.</h1>
          </div>
          <p className="til-404__desc">주소가 바뀌었거나, 비공개 보관함으로 옮긴 글일 수 있다.</p>
        </div>
      </div>
      <BigSearch />
      <section>
        <div className="til-small-head til-404__alt">대신 이건 어때</div>
        <RecentTils items={tils.slice(0, 3)} hand={false} showTags={false} />
      </section>
    </main>
  );
}
