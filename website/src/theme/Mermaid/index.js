import React, {useRef, useState} from 'react';
import OriginalMermaid from '@theme-original/Mermaid';
import Icon from '@site/src/components/Icon';
import ZoomDialog from '@site/src/components/ZoomDialog';

// Mermaid 그림 — 오른쪽 위 확대 · 전체 화면 버튼(올렸을 때 · 초점일 때만). 인계서 §7
export default function Mermaid(props) {
  const boxRef = useRef(null);
  const [svg, setSvg] = useState(null);

  const openZoom = () => {
    const el = boxRef.current?.querySelector('svg');
    if (el) setSvg(el.outerHTML);
  };
  const fullscreen = () => {
    const el = boxRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen?.();
  };

  return (
    <div className="til-mermaid" ref={boxRef}>
      <div className="til-mermaid__btns">
        <button type="button" className="til-icon-btn til-icon-btn--s" onClick={openZoom} aria-label="그림 크게 보기" title="크게 보기">
          <Icon name="zoom" size={16} stroke={2} />
        </button>
        <button type="button" className="til-icon-btn til-icon-btn--s" onClick={fullscreen} aria-label="전체 화면" title="전체 화면">
          <Icon name="full" size={16} stroke={2} />
        </button>
      </div>
      <OriginalMermaid {...props} />
      {svg && (
        <ZoomDialog onClose={() => setSvg(null)} label="그림 크게 보기">
          {/* eslint-disable-next-line react/no-danger */}
          <div className="til-zoom__svg" dangerouslySetInnerHTML={{__html: svg}} />
        </ZoomDialog>
      )}
    </div>
  );
}
