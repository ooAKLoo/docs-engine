import {Children, type ReactNode} from 'react';

const LEADING_NUMBER = /^(\d{1,2}(?:\.\d{1,2})*\.?)\s+(?=\S)/;

/**
 * Wraps a leading section number written in heading text ("1. ", "2.3 ") so it
 * can take the accent colour. The text, anchors and outline stay unchanged.
 */
export function withHeadingNumber(children: ReactNode): ReactNode {
  const items = Children.toArray(children);
  const first = items[0];
  if (typeof first !== 'string') return children;
  const match = LEADING_NUMBER.exec(first);
  if (!match) return children;
  return [
    <span key="de-heading-number" className="de-heading-number">
      {match[1]}
    </span>,
    ' ',
    first.slice(match[0].length),
    ...items.slice(1),
  ];
}
