import React from 'react';
import Original from '@theme-original/CodeBlock/Content/String';

// 4줄 이상 코드는 줄 번호를 기본으로 켠다. 메타 noLineNumbers 로 끄고, showLineNumbers 가 있으면 그것을 따른다.
export default function CodeBlockString(props) {
  const lines = String(props.children ?? '').replace(/\n$/, '').split('\n').length;
  const meta = props.metastring || '';
  const decided = /\b(noLineNumbers|showLineNumbers)\b/.test(meta);
  const showLineNumbers = props.showLineNumbers ?? (!decided && lines >= 4 ? true : undefined);
  const className = /\bnoCollapse\b/.test(meta) ? `${props.className || ''} til-no-collapse`.trim() : props.className;
  return <Original {...props} className={className} showLineNumbers={showLineNumbers} />;
}
