import React from 'react';
import clsx from 'clsx';
import {ThemeClassNames} from '@docusaurus/theme-common';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import MDXContent from '@theme/MDXContent';

// 제목은 DocHeader 가 그린다. 본문 안에 # 제목이 있으면 CSS 로 첫 h1 을 숨긴다(내용은 그대로).
export default function DocItemContent({children}) {
  const {frontMatter, contentTitle} = useDoc();
  return (
    <div
      className={clsx(
        ThemeClassNames.docs.docMarkdown,
        'markdown',
        typeof contentTitle !== 'undefined' && 'til-has-content-title',
        frontMatter.summary && 'til-has-summary',
      )}>
      <MDXContent>{children}</MDXContent>
    </div>
  );
}
