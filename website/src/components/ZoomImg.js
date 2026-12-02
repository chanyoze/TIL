import React, {useState} from 'react';
import ZoomDialog from './ZoomDialog';

// 글 안 그림 — 누르면 크게(인계서 §7 이미지 확대). 링크 안 그림 · 아주 작은 그림은 그대로 둔다.
export default function ZoomImg(props) {
  const [open, setOpen] = useState(false);
  const {className, ...rest} = props;
  return (
    <>
      <span
        className="til-zoomable"
        role="button"
        tabIndex={0}
        aria-label={`${props.alt || '그림'} 크게 보기`}
        onClick={(e) => {
          if (e.target.closest('a')) return;
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setOpen(true);
          }
        }}>
        <img {...rest} className={className} loading={props.loading || 'lazy'} />
        <span className="til-zoomable__badge" aria-hidden="true">
          ⊕ 클릭하면 크게
        </span>
      </span>
      {open && (
        <ZoomDialog onClose={() => setOpen(false)} label={props.alt || '그림 크게 보기'}>
          <img src={props.src} alt={props.alt || ''} className="til-zoom__img" />
        </ZoomDialog>
      )}
    </>
  );
}
