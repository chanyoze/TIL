import React, {useEffect, useRef, useState} from 'react';

// 표 — 가로로 넘치면 스크롤 상자(머리 행 · 첫 칸 고정). 넘치지 않으면 보통 표처럼 보인다. 인계서 §7
export default function WideTable(props) {
  const ref = useRef(null);
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const check = () => setWide(el.scrollWidth > el.clientWidth + 1);
    check();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(check) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, []);
  return (
    <div ref={ref} className={`til-table-scroll${wide ? ' is-wide' : ''}`} tabIndex={wide ? 0 : undefined} role={wide ? 'region' : undefined} aria-label={wide ? '가로로 넘기는 표' : undefined}>
      <table {...props} />
    </div>
  );
}
