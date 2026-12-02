import React from 'react';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import DocPaginator from '@theme/DocPaginator';
import {useDocMeta} from '@site/src/components/useTilData';

// TIL 은 사이드바가 최신이 위라서 순서가 거꾸로다 — 「이전 TIL」 = 하루 전, 「다음 TIL」 = 하루 뒤로 맞춘다.
export default function DocItemPaginator() {
  const {metadata} = useDoc();
  const meta = useDocMeta(metadata.permalink);
  const isTilLink = (l) => l && /\/docs\/TIL\/\d{4}-\d{2}\//.test(l.permalink);
  if (meta?.isTil) {
    const older = isTilLink(metadata.next) ? {...metadata.next, title: metadata.next.title} : undefined;
    const newer = isTilLink(metadata.previous) ? metadata.previous : undefined;
    return <DocPaginator className="til-paginator til-paginator--til" previous={older} next={newer} />;
  }
  return <DocPaginator className="til-paginator" previous={metadata.previous} next={metadata.next} />;
}
