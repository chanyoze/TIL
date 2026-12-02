import React from 'react';
import clsx from 'clsx';
import TOCItems from '@theme/TOCItems';
import {useLocation} from '@docusaurus/router';

// 오른쪽 목차 — 머리 「// 이 글」(TIL 은 「// 오늘 항목」), 지금 위치엔 ☝ 손(CSS). 인계서 §6-5
const LINK_CLASS_NAME = 'table-of-contents__link toc-highlight';
const LINK_ACTIVE_CLASS_NAME = 'table-of-contents__link--active';

export default function TOC({className, ...props}) {
  const {pathname} = useLocation();
  const isTil = /\/docs\/TIL\/\d{4}-\d{2}\//.test(pathname);
  return (
    <div className={clsx('til-toc thin-scrollbar', className)}>
      <div className="til-small-head">{isTil ? '오늘 항목' : '이 글'}</div>
      <TOCItems {...props} linkClassName={LINK_CLASS_NAME} linkActiveClassName={LINK_ACTIVE_CLASS_NAME} />
    </div>
  );
}
