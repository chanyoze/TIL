import React from 'react';

// 선 아이콘(24×24, 선 1.8 · 둥근 끝) — 인계서 §7 · §8
export const ICONS = {
  clock: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM12 7v5l3 2',
  user: 'M20 21a8 8 0 0 0-16 0M12 3a4 4 0 1 0 0 8a4 4 0 1 0 0-8z',
  cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  hist: 'M3 12a9 9 0 1 0 3-6.7M3 4v5h5M12 8v4l3 2',
  code: 'M9 8l-4 4 4 4M15 8l4 4-4 4',
  folder: 'M3 6h6l2 2h10v11H3z',
  book: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11',
  search: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14zM20 20l-3.5-3.5',
  moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
  menu: 'M4 6h16M4 12h16M4 18h16',
  chevron: 'M9 6l6 6-6 6',
  file: 'M6 3h8l4 4v14H6zM14 3v4h4',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  wrap: 'M4 6h16M4 12h13a3 3 0 0 1 0 6h-4M15 16l-2 2 2 2M4 18h5',
  full: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  ext: 'M14 3h7v7M21 3l-9 9M19 14v6H4V5h6',
  download: 'M12 4v11M7 10l5 5 5-5M5 20h14',
  zoom: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14zM20 20l-3.5-3.5M11 8v6M8 11h6',
  zoomOut: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14zM20 20l-3.5-3.5M8 11h6',
  screen: 'M3 4h18v12H3zM12 16v4M8 20h8',
  expand: 'M6 9l6 6 6-6',
  width: 'M8 7l-5 5 5 5M16 7l5 5-5 5M3 12h18',
  prev: 'M15 6l-6 6 6 6',
  next: 'M9 6l6 6-6 6',
  close: 'M6 6l12 12M18 6L6 18',
  github:
    'M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21',
};

export default function Icon({name, size = 16, stroke = 1.8, className, style, title}) {
  const d = ICONS[name];
  if (!d) return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden={title ? undefined : 'true'}
      role={title ? 'img' : undefined}>
      {title && <title>{title}</title>}
      <path d={d} />
    </svg>
  );
}

// ☝ 손 표시 — 손가락이 오른쪽을 가리킨다(인계서 §4). 드물게만 쓴다.
export function Hand({size = 14, className}) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" className={className} style={{transform: 'rotate(90deg)', flex: 'none'}}>
      <rect x="5" y="1" width="3.2" height="9" rx="1.6" fill="#F5C431" stroke="#3B2F1C" strokeWidth="1" />
      <rect x="3" y="7" width="9.5" height="7.5" rx="2.4" fill="#F5C431" stroke="#3B2F1C" strokeWidth="1" />
    </svg>
  );
}
