'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef } from 'react';
import { ImageActions } from './ImageActions.js';
import { isSvgSource } from './ImageExport.js';
export function withImageToolbar(Image) {
    return function DocumentImage(props) {
        const root = useRef(null);
        return (_jsxs("span", { className: "de-document-image", ref: root, children: [_jsx(Image, { ...props }), _jsx("span", { className: "de-diagram-inline-toolbar", role: "group", "aria-label": "\u56FE\u7247\u64CD\u4F5C", children: _jsx(ImageActions, { allowCopy: true, getSource: () => root.current?.querySelector('img') ?? null, svg: isSvgSource(props.src ?? ''), title: props.alt ?? '' }) })] }));
    };
}
//# sourceMappingURL=DocumentImage.js.map