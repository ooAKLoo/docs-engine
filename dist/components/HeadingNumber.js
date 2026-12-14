import { jsx as _jsx } from "react/jsx-runtime";
import { Children } from 'react';
const LEADING_NUMBER = /^(\d{1,2}(?:\.\d{1,2})*\.?)\s+(?=\S)/;
/**
 * Wraps a leading section number written in heading text ("1. ", "2.3 ") so it
 * can take the accent colour. The text, anchors and outline stay unchanged.
 */
export function withHeadingNumber(children) {
    const items = Children.toArray(children);
    const first = items[0];
    if (typeof first !== 'string')
        return children;
    const match = LEADING_NUMBER.exec(first);
    if (!match)
        return children;
    return [
        _jsx("span", { className: "de-heading-number", children: match[1] }, "de-heading-number"),
        ' ',
        first.slice(match[0].length),
        ...items.slice(1),
    ];
}
//# sourceMappingURL=HeadingNumber.js.map