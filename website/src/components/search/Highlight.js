import React from 'react';
import {splitHighlights} from './engine';

export default function Highlight({text, matchers}) {
  const parts = splitHighlights(text, matchers);
  return (
    <>
      {parts.map((p, i) => (p.m ? <mark key={i}>{p.t}</mark> : <React.Fragment key={i}>{p.t}</React.Fragment>))}
    </>
  );
}
