'use client';

import {Copy, Download} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {downloadOriginal, exportPng} from './ImageExport.js';

type ImageActionsProps = {
  getSource: () => HTMLImageElement | SVGSVGElement | null;
  title: string;
  svg: boolean;
  allowCopy?: boolean;
};

export function ImageActions({getSource, title, svg, allowCopy}: ImageActionsProps) {
  const root = useRef<HTMLSpanElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [open]);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(''), 3500);
    return () => clearTimeout(timer);
  }, [message]);

  async function run(action: 'copy' | 'original' | 'png') {
    if (open) trigger.current?.focus({preventScroll: true});
    setOpen(false);
    setMessage('');
    try {
      const source = getSource();
      if (!source) throw new Error('Image unavailable');
      const result = action === 'original'
        ? await downloadOriginal(source, title)
        : await exportPng(source, title, action === 'copy');
      setMessage(result ?? '');
    } catch {
      setMessage(action === 'copy' ? '复制失败，请尝试下载图片' : '图片下载失败');
    }
  }

  return (
    <span
      ref={root}
      className="de-image-actions"
      data-de-copy-ignore
      onClick={(event) => {
        // A Markdown image may be wrapped in a link.
        event.preventDefault();
        event.stopPropagation();
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          event.stopPropagation();
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      {allowCopy && (
        <button type="button" aria-label="复制图片" title="复制图片" onClick={() => run('copy')}>
          <Copy aria-hidden="true" size={18} strokeWidth={1.9} />
        </button>
      )}
      <button
        ref={trigger}
        type="button"
        aria-label="下载"
        title="下载"
        aria-expanded={svg ? open : undefined}
        onClick={() => {
          setMessage('');
          if (svg) setOpen(!open);
          else void run('original');
        }}
      >
        <Download aria-hidden="true" size={18} strokeWidth={1.9} />
      </button>
      {open && (
        <span className="de-image-download-options" role="group" aria-label="下载格式">
          <button type="button" onClick={() => run('original')}>下载 SVG</button>
          <button type="button" onClick={() => run('png')}>下载 PNG</button>
        </span>
      )}
      <span role="status" className="de-image-feedback">{message}</span>
    </span>
  );
}
