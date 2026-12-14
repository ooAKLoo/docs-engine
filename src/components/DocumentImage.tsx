'use client';

import {useRef, type ComponentType, type ImgHTMLAttributes} from 'react';
import {ImageActions} from './ImageActions.js';
import {isSvgSource} from './ImageExport.js';

export function withImageToolbar(Image: ComponentType<Record<string, unknown>>) {
  return function DocumentImage(props: ImgHTMLAttributes<HTMLImageElement>) {
    const root = useRef<HTMLSpanElement>(null);
    return (
      <span className="de-document-image" ref={root}>
        <Image {...props} />
        <span className="de-diagram-inline-toolbar" role="group" aria-label="图片操作">
          <ImageActions
            allowCopy
            getSource={() => root.current?.querySelector('img') ?? null}
            svg={isSvgSource(props.src ?? '')}
            title={props.alt ?? ''}
          />
        </span>
      </span>
    );
  };
}
