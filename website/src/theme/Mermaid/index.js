import React, {useRef, useState} from 'react';
import OriginalMermaid from '@theme-original/Mermaid';
import Icon from '@site/src/components/Icon';
import ZoomDialog from '@site/src/components/ZoomDialog';

// Mermaid 그림 — 상단 독립 툴바 헤더(Diagram · 확대 · 전체 화면) + 가로 스크롤 본문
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
    <div className="til-mermaid" ref={boxRef} data-mermaid-src={props.value || ''}>
      <div className="til-mermaid__bar">
        <span className="til-mermaid__label">
          <Icon name="screen" size={13} stroke={2} />
          Diagram
        </span>
        <span className="til-mermaid__btns">
          <button type="button" className="til-text-btn" onClick={openZoom} aria-label="그림 크게 보기" title="크게 보기">
            <Icon name="zoom" size={14} stroke={2} />
            확대
          </button>
          <button type="button" className="til-text-btn" onClick={fullscreen} aria-label="전체 화면" title="전체 화면">
            <Icon name="full" size={14} stroke={2} />
            전체 화면
          </button>
        </span>
      </div>
      <div className="til-mermaid__body">
        <OriginalMermaid {...props} />
      </div>
      {svg && (
        <ZoomDialog onClose={() => setSvg(null)} label="그림 크게 보기">
          {/* eslint-disable-next-line react/no-danger */}
          <div className="til-zoom__svg" dangerouslySetInnerHTML={{__html: svg}} />
        </ZoomDialog>
      )}
    </div>
  );
}
