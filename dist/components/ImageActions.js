'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Copy, Download } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { downloadOriginal, exportPng } from './ImageExport.js';
export function ImageActions({ getSource, title, svg, allowCopy }) {
    const root = useRef(null);
    const trigger = useRef(null);
    const [open, setOpen] = useState(false);
    const [message, setMessage] = useState('');
    useEffect(() => {
        if (!open)
            return;
        const dismiss = (event) => {
            if (!root.current?.contains(event.target))
                setOpen(false);
        };
        document.addEventListener('pointerdown', dismiss);
        return () => document.removeEventListener('pointerdown', dismiss);
    }, [open]);
    useEffect(() => {
        if (!message)
            return;
        const timer = setTimeout(() => setMessage(''), 3500);
        return () => clearTimeout(timer);
    }, [message]);
    async function run(action) {
        if (open)
            trigger.current?.focus({ preventScroll: true });
        setOpen(false);
        setMessage('');
        try {
            const source = getSource();
            if (!source)
                throw new Error('Image unavailable');
            const result = action === 'original'
                ? await downloadOriginal(source, title)
                : await exportPng(source, title, action === 'copy');
            setMessage(result ?? '');
        }
        catch {
            setMessage(action === 'copy' ? '复制失败，请尝试下载图片' : '图片下载失败');
        }
    }
    return (_jsxs("span", { ref: root, className: "de-image-actions", "data-de-copy-ignore": true, onClick: (event) => {
            // A Markdown image may be wrapped in a link.
            event.preventDefault();
            event.stopPropagation();
        }, onBlur: (event) => {
            if (!event.currentTarget.contains(event.relatedTarget))
                setOpen(false);
        }, onKeyDown: (event) => {
            if (open && event.key === 'Escape') {
                event.stopPropagation();
                setOpen(false);
                trigger.current?.focus();
            }
        }, children: [allowCopy && (_jsx("button", { type: "button", "aria-label": "\u590D\u5236\u56FE\u7247", title: "\u590D\u5236\u56FE\u7247", onClick: () => run('copy'), children: _jsx(Copy, { "aria-hidden": "true", size: 18, strokeWidth: 1.9 }) })), _jsx("button", { ref: trigger, type: "button", "aria-label": "\u4E0B\u8F7D", title: "\u4E0B\u8F7D", "aria-expanded": svg ? open : undefined, onClick: () => {
                    setMessage('');
                    if (svg)
                        setOpen(!open);
                    else
                        void run('original');
                }, children: _jsx(Download, { "aria-hidden": "true", size: 18, strokeWidth: 1.9 }) }), open && (_jsxs("span", { className: "de-image-download-options", role: "group", "aria-label": "\u4E0B\u8F7D\u683C\u5F0F", children: [_jsx("button", { type: "button", onClick: () => run('original'), children: "\u4E0B\u8F7D SVG" }), _jsx("button", { type: "button", onClick: () => run('png'), children: "\u4E0B\u8F7D PNG" })] })), _jsx("span", { role: "status", className: "de-image-feedback", children: message })] }));
}
//# sourceMappingURL=ImageActions.js.map