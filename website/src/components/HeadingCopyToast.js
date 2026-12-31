import React, {useEffect, useRef, useState} from 'react';
import {copyToClipboard} from './docToMarkdown';

// 헤딩(#) 앵커 클릭 시 전체 URL 을 클립보드에 복사하고 짧은 토스트를 보여준다.
export default function HeadingCopyToast() {
  const [shown, setShown] = useState(false);
  const timer = useRef();

  useEffect(() => {
    const onClick = (e) => {
      const link = e.target?.closest?.('article .markdown a.hash-link');
      if (!link) return;
      const hash = link.getAttribute('href');
      if (!hash || !hash.startsWith('#')) return;
      const fullUrl = `${window.location.origin}${window.location.pathname}${hash}`;
      copyToClipboard(fullUrl).then((ok) => {
        if (!ok) return;
        setShown(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setShown(false), 1800);
      });
    };
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('click', onClick);
      window.clearTimeout(timer.current);
    };
  }, []);

  if (!shown) return null;
  return (
    <div className="til-toast" role="status" aria-live="polite">
      링크 복사됨
    </div>
  );
}
