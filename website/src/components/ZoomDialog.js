import React, {useEffect, useRef, useState} from 'react';
import Icon from './Icon';

// 크게 보기 창(<dialog>) — 그림 · Mermaid 공통. 휠로 확대, 끌어서 이동, Esc 로 닫기
export default function ZoomDialog({children, onClose, label}) {
  const ref = useRef(null);
  const [scale, setScale] = useState(1);
  const [pos, setPos] = useState({x: 0, y: 0});
  const drag = useRef(null);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal?.();
    const onCancel = (e) => {
      e.preventDefault();
      onClose();
    };
    d?.addEventListener('cancel', onCancel);
    return () => d?.removeEventListener('cancel', onCancel);
  }, [onClose]);

  const onWheel = (e) => {
    e.preventDefault();
    setScale((s) => Math.min(6, Math.max(0.5, s * (e.deltaY < 0 ? 1.15 : 1 / 1.15))));
  };
  const onDown = (e) => {
    drag.current = {x: e.clientX - pos.x, y: e.clientY - pos.y};
  };
  const onMove = (e) => {
    if (drag.current) setPos({x: e.clientX - drag.current.x, y: e.clientY - drag.current.y});
  };
  const onUp = () => {
    drag.current = null;
  };

  return (
    <dialog
      ref={ref}
      className="til-zoom"
      aria-label={label}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}>
      <div className="til-zoom__bar">
        <button type="button" className="til-text-btn" onClick={() => setScale((s) => Math.max(0.5, s / 1.25))} aria-label="작게">
          <Icon name="zoomOut" size={14} stroke={2} />
        </button>
        <span className="til-mono til-zoom__pct">{Math.round(scale * 100)}%</span>
        <button type="button" className="til-text-btn" onClick={() => setScale((s) => Math.min(6, s * 1.25))} aria-label="크게">
          <Icon name="zoom" size={14} stroke={2} />
        </button>
        <button
          type="button"
          className="til-text-btn"
          onClick={() => {
            setScale(1);
            setPos({x: 0, y: 0});
          }}>
          원래대로
        </button>
        <button type="button" className="til-text-btn til-zoom__close" onClick={onClose} aria-label="닫기">
          <Icon name="close" size={14} stroke={2} />
          닫기
        </button>
      </div>
      <div
        className="til-zoom__stage"
        onWheel={onWheel}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerLeave={onUp}>
        <div className="til-zoom__inner" style={{transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})`}}>
          {children}
        </div>
      </div>
    </dialog>
  );
}
