import React, {useEffect, useState} from 'react';

// 문서 페이지 전용 상단 2px 읽기 진행 바 (홈 · 검색 제외)
export default function ReadingProgress() {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      if (max <= 0) {
        setPct(0);
        return;
      }
      const next = Math.min(100, Math.max(0, (window.scrollY / max) * 100));
      setPct(Math.round(next * 10) / 10);
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, {passive: true});
    window.addEventListener('resize', onScroll, {passive: true});
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div className="til-reading-bar" aria-hidden="true">
      <div className="til-reading-bar__fill" style={{width: `${pct}%`}} />
    </div>
  );
}
