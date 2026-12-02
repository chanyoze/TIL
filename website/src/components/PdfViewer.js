import React, {useCallback, useEffect, useRef, useState} from 'react';
import BrowserOnly from '@docusaurus/BrowserOnly';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Icon from './Icon';

// PDF 뷰어 — <PdfViewer src="/files/x.pdf" /> (.mdx 글에서). 파일은 website/static/ 아래.
// pdf.js 를 사이트 번들에 넣어 쓴다(외부 CDN 없음). 쪽 이동 · 확대 · 다운로드 · 전체 화면. 인계서 §7
function Viewer({url, name}) {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const [doc, setDoc] = useState(null);
  const [page, setPage] = useState(1);
  const [pageInput, setPageInput] = useState('1');
  const [zoom, setZoom] = useState(1);
  const [error, setError] = useState(null);
  const renderTask = useRef(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
        pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/legacy/build/pdf.worker.min.mjs', import.meta.url).toString();
        const loaded = await pdfjs.getDocument({url}).promise;
        if (!cancelled) setDoc(loaded);
      } catch (e) {
        if (!cancelled) setError(String(e?.message || e));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [url]);

  const draw = useCallback(async () => {
    if (!doc || !canvasRef.current) return;
    const p = await doc.getPage(page);
    const holder = canvasRef.current.parentElement;
    const base = p.getViewport({scale: 1});
    const fit = Math.min(720, holder.clientWidth || 720) / base.width;
    const dpr = window.devicePixelRatio || 1;
    const vp = p.getViewport({scale: fit * zoom * dpr});
    const c = canvasRef.current;
    c.width = Math.floor(vp.width);
    c.height = Math.floor(vp.height);
    c.style.width = `${Math.floor(vp.width / dpr)}px`;
    c.style.height = `${Math.floor(vp.height / dpr)}px`;
    renderTask.current?.cancel?.();
    renderTask.current = p.render({canvasContext: c.getContext('2d'), viewport: vp});
    try {
      await renderTask.current.promise;
    } catch (e) {
      // 다음 그리기로 취소된 경우
    }
  }, [doc, page, zoom]);

  useEffect(() => {
    draw();
  }, [draw]);
  useEffect(() => {
    const onResize = () => draw();
    window.addEventListener('resize', onResize);
    document.addEventListener('fullscreenchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      document.removeEventListener('fullscreenchange', onResize);
    };
  }, [draw]);
  useEffect(() => setPageInput(String(page)), [page]);

  const total = doc?.numPages || 0;
  const goto = (n) => setPage(Math.min(Math.max(1, n), total || 1));
  const fullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else rootRef.current?.requestFullscreen?.();
  };

  return (
    <figure className="til-embed til-pdf" ref={rootRef}>
      <div className="til-embed__bar til-pdf__bar">
        <Icon name="file" size={14} stroke={2} />
        <span className="til-embed__path til-mono">{name}</span>
        <span className="til-pdf__group">
          <button type="button" className="til-text-btn" onClick={() => goto(page - 1)} disabled={page <= 1} aria-label="이전 쪽">
            <Icon name="prev" size={14} stroke={2} />
          </button>
          <input
            className="til-pdf__page til-mono"
            value={pageInput}
            inputMode="numeric"
            aria-label="쪽 번호"
            onChange={(e) => setPageInput(e.target.value.replace(/\D/g, ''))}
            onKeyDown={(e) => {
              if (e.key === 'Enter') goto(Number(pageInput) || 1);
            }}
            onBlur={() => goto(Number(pageInput) || 1)}
          />
          <span className="til-mono til-pdf__total">/ {total || '–'}</span>
          <button type="button" className="til-text-btn" onClick={() => goto(page + 1)} disabled={!total || page >= total} aria-label="다음 쪽">
            <Icon name="next" size={14} stroke={2} />
          </button>
        </span>
        <span className="til-pdf__group">
          <button type="button" className="til-text-btn" onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.25).toFixed(2)))} aria-label="축소">
            −
          </button>
          <span className="til-mono til-pdf__zoom">{Math.round(zoom * 100)}%</span>
          <button type="button" className="til-text-btn" onClick={() => setZoom((z) => Math.min(3, +(z + 0.25).toFixed(2)))} aria-label="확대">
            +
          </button>
        </span>
        <span className="til-embed__btns">
          <a className="til-text-btn" href={url} download>
            <Icon name="download" size={14} stroke={2} />
            다운로드
          </a>
          <button type="button" className="til-text-btn" onClick={fullscreen}>
            <Icon name="full" size={14} stroke={2} />
            전체 화면
          </button>
        </span>
      </div>
      <div className="til-pdf__desk">
        {error ? (
          <p className="til-pdf__error">
            PDF 를 열지 못했다 ({error}). <a href={url}>파일 직접 열기</a>
          </p>
        ) : (
          <div className="til-pdf__sheet">
            <canvas ref={canvasRef} aria-label={`${name} ${page}쪽`} />
          </div>
        )}
      </div>
    </figure>
  );
}

export default function PdfViewer({src, name}) {
  const url = useBaseUrl(src);
  const fileName = name || decodeURIComponent(String(src).split('/').pop());
  return (
    <BrowserOnly
      fallback={
        <p>
          <a href={url}>{fileName} (PDF)</a>
        </p>
      }>
      {() => <Viewer url={url} name={fileName} />}
    </BrowserOnly>
  );
}
