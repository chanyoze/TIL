import React, {useRef} from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Icon from './Icon';

// HTML 슬라이드 끼워 넣기 — <SlideEmbed src="/decks/x/deck.html" title="…" />  (.mdx 글에서)
// 파일은 website/static/ 아래에 둔다. 인계서 §7
export default function SlideEmbed({src, title = 'HTML 슬라이드', ratio = '16 / 9'}) {
  const url = useBaseUrl(src);
  const frameRef = useRef(null);
  const fullscreen = () => {
    const f = frameRef.current;
    if (!f) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else f.requestFullscreen?.();
  };
  return (
    <figure className="til-embed til-slide">
      <div className="til-embed__bar">
        <Icon name="screen" size={14} stroke={2} />
        <span className="til-embed__kind">HTML 슬라이드</span>
        <span className="til-embed__path til-mono">{src}</span>
        <span className="til-embed__btns">
          <button type="button" className="til-text-btn" onClick={fullscreen}>
            <Icon name="full" size={14} stroke={2} />
            전체 화면
          </button>
          <a className="til-text-btn" href={url} target="_blank" rel="noopener noreferrer">
            <Icon name="ext" size={14} stroke={2} />새 창
          </a>
        </span>
      </div>
      <iframe ref={frameRef} src={url} title={title} loading="lazy" allowFullScreen style={{aspectRatio: ratio}} />
    </figure>
  );
}
