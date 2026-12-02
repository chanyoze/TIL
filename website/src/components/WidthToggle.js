import React, {useEffect, useState} from 'react';
import {useLocation} from '@docusaurus/router';
import Icon from './Icon';

// 본문 폭 전환(넓게 ↔ 좁게 720px) — 글 · TIL 화면에서만. <html data-width> + localStorage
export default function WidthToggle({mobile}) {
  const {pathname} = useLocation();
  const [width, setWidth] = useState('wide');
  // 정적 HTML(404 등)은 서버 렌더 때 주소가 다르다 — 붙은 뒤에만 그린다
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setWidth(document.documentElement.getAttribute('data-width') === 'narrow' ? 'narrow' : 'wide');
    setMounted(true);
  }, []);

  if (!mounted || mobile || !/\/docs\/./.test(pathname)) return null;

  const toggle = () => {
    const nextW = width === 'wide' ? 'narrow' : 'wide';
    setWidth(nextW);
    document.documentElement.setAttribute('data-width', nextW);
    try {
      localStorage.setItem('til-width', nextW);
    } catch (e) {
      // 저장이 막혀도 이번 화면에서는 바뀐다
    }
  };
  const label = width === 'wide' ? '넓게' : '좁게';
  return (
    <button
      type="button"
      className={`til-icon-btn til-width-toggle${width === 'wide' ? ' is-on' : ''}`}
      onClick={toggle}
      aria-label={`본문 폭 전환 (지금: ${label})`}
      title={`본문 폭 전환 (지금: ${label})`}>
      <Icon name="width" size={18} />
    </button>
  );
}
