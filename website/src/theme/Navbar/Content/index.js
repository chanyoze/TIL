import React from 'react';
import clsx from 'clsx';
import {useThemeConfig, ErrorCauseBoundary, ThemeClassNames} from '@docusaurus/theme-common';
import {splitNavbarItems, useNavbarMobileSidebar} from '@docusaurus/theme-common/internal';
import {useLocation} from '@docusaurus/router';
import useBaseUrl from '@docusaurus/useBaseUrl';
import NavbarItem from '@theme/NavbarItem';
import NavbarColorModeToggle from '@theme/Navbar/ColorModeToggle';
import NavbarMobileSidebarToggle from '@theme/Navbar/MobileSidebar/Toggle';
import NavbarLogo from '@theme/Navbar/Logo';
import Icon from '@site/src/components/Icon';

// 상단 바 — 왼쪽: 워드마크 · 메뉴 / 오른쪽: 검색 알약 → 폭 전환 → 다크 → (홈만) GitHub. 인계서 §6-1
function NavbarItems({items}) {
  return (
    <>
      {items.map((item, i) => (
        <ErrorCauseBoundary
          key={i}
          onError={(error) =>
            new Error(`A theme navbar item failed to render.\n${JSON.stringify(item, null, 2)}`, {cause: error})
          }>
          <NavbarItem {...item} />
        </ErrorCauseBoundary>
      ))}
    </>
  );
}

export default function NavbarContent() {
  const mobileSidebar = useNavbarMobileSidebar();
  const items = useThemeConfig().navbar.items;
  const [leftItems, rightItems] = splitNavbarItems(items);
  const {pathname} = useLocation();
  const home = useBaseUrl('/');
  const isHome = pathname === home || pathname === home.replace(/\/$/, '');
  return (
    <div className="navbar__inner">
      <div className={clsx(ThemeClassNames.layout.navbar.containerLeft, 'navbar__items')}>
        {!mobileSidebar.disabled && <NavbarMobileSidebarToggle />}
        <NavbarLogo />
        <div className="til-nav-links">
          <NavbarItems items={leftItems} />
        </div>
      </div>
      <div className={clsx(ThemeClassNames.layout.navbar.containerRight, 'navbar__items navbar__items--right')}>
        <NavbarItems items={rightItems} />
        <NavbarColorModeToggle className="til-color-toggle" />
        {isHome && (
          <a className="til-icon-btn til-github" href="https://github.com/chanyoze/TIL" target="_blank" rel="noopener noreferrer" aria-label="GitHub 저장소">
            <Icon name="github" size={18} />
          </a>
        )}
      </div>
    </div>
  );
}
