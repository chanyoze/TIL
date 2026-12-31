import React from 'react';
import clsx from 'clsx';
import {useWindowSize} from '@docusaurus/theme-common';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import DocItemPaginator from '@theme/DocItem/Paginator';
import DocVersionBanner from '@theme/DocVersionBanner';
import DocVersionBadge from '@theme/DocVersionBadge';
import DocItemFooter from '@theme/DocItem/Footer';
import DocItemTOCMobile from '@theme/DocItem/TOC/Mobile';
import DocItemTOCDesktop from '@theme/DocItem/TOC/Desktop';
import DocItemContent from '@theme/DocItem/Content';
import DocBreadcrumbs from '@theme/DocBreadcrumbs';
import ContentVisibility from '@theme/ContentVisibility';
import DocHeader from '@site/src/components/DocHeader';
import ReadingProgress from '@site/src/components/ReadingProgress';
import HeadingCopyToast from '@site/src/components/HeadingCopyToast';
import {useDocMeta} from '@site/src/components/useTilData';

// theme-classic DocItem/Layout — 상단 2px 읽기 진행 바 · 헤딩 링크 복사 토스트 · DocHeader 배치
function useDocTOC() {
  const {frontMatter, toc} = useDoc();
  const windowSize = useWindowSize();
  const hidden = frontMatter.hide_table_of_contents;
  const canRender = !hidden && toc.length > 0;
  const mobile = canRender ? <DocItemTOCMobile /> : undefined;
  const desktop = canRender && (windowSize === 'desktop' || windowSize === 'ssr') ? <DocItemTOCDesktop /> : undefined;
  return {hidden, mobile, desktop};
}

export default function DocItemLayout({children}) {
  const docTOC = useDocTOC();
  const {metadata} = useDoc();
  const meta = useDocMeta(metadata.permalink);
  return (
    <>
      <ReadingProgress />
      <HeadingCopyToast />
      <div className={clsx('row til-doc-row', meta?.isTil && 'til-doc-row--til')}>
        <div className={clsx('col til-doc-col', !docTOC.hidden && 'til-doc-col--toc')}>
          <ContentVisibility metadata={metadata} />
          <DocVersionBanner />
          <div className="til-doc-container">
            <article>
              <DocBreadcrumbs />
              <DocVersionBadge />
              <DocHeader />
              {docTOC.mobile}
              <DocItemContent>{children}</DocItemContent>
              <DocItemFooter />
            </article>
            <DocItemPaginator />
          </div>
        </div>
        {docTOC.desktop && <div className="col col--3 til-toc-col">{docTOC.desktop}</div>}
      </div>
    </>
  );
}
