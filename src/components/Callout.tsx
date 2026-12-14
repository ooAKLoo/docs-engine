import type {HTMLAttributes, ReactNode} from 'react';
import {joinClassNames} from '../classnames.js';
import type {CalloutVariant} from '../model.js';

export type CalloutProps = HTMLAttributes<HTMLElement> & {
  variant?: Exclude<CalloutVariant, 'annotation'>;
  /** Optional leading emoji, shown in its own column like a Feishu highlight block. */
  emoji?: string;
};

export function Callout({className, variant = 'note', emoji, children, ...props}: CalloutProps) {
  const icon = emoji?.trim();
  let body: ReactNode = children;
  if (icon) {
    body = (
      <>
        <span className="de-callout__icon" aria-hidden="true">
          {icon}
        </span>
        <div className="de-callout__body">{children}</div>
      </>
    );
  }
  return (
    <aside
      className={joinClassNames('de-callout', className)}
      data-variant={variant}
      data-icon={icon ? 'true' : undefined}
      {...props}
    >
      {body}
    </aside>
  );
}
